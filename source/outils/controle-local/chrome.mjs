// Pilotage CDP de Chrome local, adapté du pilote de l'ancien banc. Aucune dépendance externe.
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { setTimeout as pause } from 'node:timers/promises'

export function executable() {
  for (const base of [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]) {
    const f = base && path.join(base,'Google','Chrome','Application','chrome.exe')
    if (f && fs.existsSync(f)) return f
  }
  throw Error('Chrome indisponible')
}

export async function attendre(condition, ms, message) {
  const fin = Date.now() + ms
  do {
    const retour = await condition()
    if (retour) return retour
    await pause(120)
  } while (Date.now() < fin)
  throw Error(message)
}

export async function session({ dir, origine, journal, binaire, signal }, tester) {
  const exe = binaire ?? executable()
  if (!fs.existsSync(exe)) throw Error('Chrome indisponible')
  const profil = path.join(dir,'profil')
  fs.mkdirSync(profil)
  const chrome = spawn(exe, [
    '--headless=new','--remote-debugging-port=0','--user-data-dir=' + profil,
    '--no-first-run','--disable-sync','--disable-extensions','--disable-background-networking',
    '--disable-background-mode','--disable-component-update','--disable-quic','--no-default-browser-check',
    '--mute-audio','--hide-scrollbars','--proxy-server=http://127.0.0.1:1',
    '--proxy-bypass-list=<-loopback>;' + new URL(origine).host,
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
    '--force-webrtc-ip-handling-policy=disable_non_proxied_udp','about:blank'
  ], { windowsHide:true, stdio:'ignore' })
  let fermeture = false, ws, prochain = 0, termine = false, erreur
  const fin = new Promise(resolve => {
    chrome.once('error', e => { erreur = e; if (!chrome.pid) { termine = true; resolve() } })
    chrome.once('exit', () => { termine = true; resolve() })
  })
  const requetes = new Map(), urls = new Map(), icones = new Set()
  const annulees = new Set(), interceptions = []
  const court = u => String(u || '').replace(origine,'').split('?')[0].slice(0,200)
  const sansReponse = () => {
    for (const rep of requetes.values()) rep({ error: { message:'Canal Chrome fermé' } })
    requetes.clear()
  }
  function cdp(method, params = {}, delai = 10000) {
    return new Promise((resolve,reject) => {
      if (ws?.readyState !== WebSocket.OPEN) return reject(Error('Chrome déconnecté'))
      const id = ++prochain
      const timer = setTimeout(() => {
        requetes.delete(id)
        reject(Error('Délai CDP dépassé : ' + method))
      }, delai)
      requetes.set(id, m => {
        clearTimeout(timer)
        requetes.delete(id)
        if (m.error) reject(Error(method + ' : ' + m.error.message))
        else resolve(m.result)
      })
      ws.send(JSON.stringify({ id, method, params }))
    })
  }
  const interruption = () => { sansReponse() }
  signal.addEventListener('abort', interruption, { once:true })
  const finBrutale = () => { if (!termine && chrome.pid) chrome.kill() }
  process.once('exit', finBrutale)
  try {
    journal.pid = chrome.pid
    const portFile = path.join(profil,'DevToolsActivePort')
    const port = await attendre(() => {
      signal.throwIfAborted()
      if (erreur || termine) throw erreur || Error('Chrome arrêté au démarrage')
      if (fs.existsSync(portFile)) return Number(fs.readFileSync(portFile,'utf8').split(/\s/)[0])
    },15000,'Chrome indisponible au démarrage')
    const rep = await fetch('http://127.0.0.1:' + port + '/json', {signal:AbortSignal.timeout(6000)})
    const cible = (await rep.json()).find(t => t.type === 'page' && t.url === 'about:blank')
    if (!cible) throw Error('Onglet isolé absent')
    ws = new WebSocket(cible.webSocketDebuggerUrl)
    ws.onerror = sansReponse
    ws.onclose = sansReponse
    await attendre(() => ws.readyState === WebSocket.OPEN, 5000, 'Canal Chrome indisponible')
    ws.onmessage = ({ data }) => {
      const m = JSON.parse(data), p = m.params
      if (m.id) return requetes.get(m.id)?.(m)
      switch (m.method) {
        case 'Fetch.requestPaused': {
          const u = p.request.url
          const permis = u.startsWith(origine + '/') || /^(data:|blob:|about:blank$)/.test(u)
          if (!permis) journal.manque('Ressource externe bloquée : ' + court(u))
          const appel = permis ? cdp('Fetch.continueRequest',{requestId:p.requestId})
            : cdp('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'})
          // Une navigation peut annuler une requête locale entre sa pause et sa reprise.
          // Conserver le doute sauf si Network confirme l'annulation du même identifiant.
          const ligne = journal.actuel
          appel.catch(e => {
            if (permis && p.networkId && e.message.includes('Invalid InterceptionId')) {
              interceptions.push({ligne,id:p.networkId,detail:e.message+' '+court(u)})
            } else if (!fermeture) ligne.manques.push(e.message+' '+court(u))
          })
          break
        }
        case 'Network.requestWillBeSent':
          urls.set(p.requestId, court(p.request.url))
          if (p.request.url === origine+'/favicon.ico' && p.type === 'Other' && p.initiator.type === 'other') icones.add(p.requestId)
          break
        case 'Network.responseReceived':
          if (icones.delete(p.requestId) && p.response.status===404) journal.avertir('Icône implicite de Chrome absente /favicon.ico')
          else if (p.response.status >= 400) journal.echec('HTTP ' + p.response.status + ' ' + court(p.response.url))
          break
        case 'Network.loadingFinished': urls.delete(p.requestId); break
        case 'Network.loadingFailed':
          if (p.canceled) annulees.add(p.requestId)
          else journal.echec((urls.get(p.requestId) || '') + ' ' + p.errorText)
          urls.delete(p.requestId)
          break
        case 'Runtime.exceptionThrown': {
          const d = p.exceptionDetails
          journal.echec('JS ' + court(d.url) + ':' + (d.lineNumber+1) + ' ' + (d.exception?.description || d.text))
          break
        }
        case 'Runtime.consoleAPICalled': {
          const f = p.stackTrace?.callFrames[0]
          const msg = court(f?.url) + ':' + ((f?.lineNumber ?? 0)+1) + ' ' + p.args.map(x => x.value ?? x.description).join(' ')
          if (p.type === 'error' || p.type === 'assert') journal.echec(msg)
          if (p.type === 'warning') journal.avertir(msg)
          break
        }
        case 'Log.entryAdded': {
          const e = p.entry
          if (e.level === 'error' && !/Failed to load resource: the server responded with a status of [45]\d\d/.test(e.text))
            journal.echec(court(e.url) + ' ' + e.text)
          if (e.level === 'warning') journal.avertir(e.text)
        }
      }
    }
    for (const nom of ['Page','Runtime','Log','Network','Fetch']) await cdp(nom + '.enable')
    await cdp('Network.setCacheDisabled',{cacheDisabled:true})
    await cdp('Network.setBypassServiceWorker',{bypass:true})
    await cdp('Page.addScriptToEvaluateOnNewDocument',{source:'delete Navigator.prototype.serviceWorker'})
    const js = async expression => {
      signal.throwIfAborted()
      const v = await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
      if (v.exceptionDetails) throw Error(v.exceptionDetails.exception?.description || v.exceptionDetails.text)
      return v.result.value
    }
    const aller = async (rel, tv = false) => {
      signal.throwIfAborted()
      await cdp('Emulation.setDeviceMetricsOverride',{width:tv?1280:390,height:tv?720:844,deviceScaleFactor:1,mobile:!tv})
      await cdp('Emulation.setTouchEmulationEnabled',{enabled:!tv})
      const url = origine + '/' + rel
      const nav = await cdp('Page.navigate',{url})
      if (nav.errorText) throw Error('Navigation ' + rel + ' : ' + nav.errorText)
      await attendre(async () => {
        signal.throwIfAborted()
        return js('location.href===' + JSON.stringify(url) + ' && document.readyState==="complete"').catch(()=>false)
      },9000,'Destination non chargée : ' + rel)
      await pause(600)
    }
    const photo = async nom => {
      const r = await cdp('Page.captureScreenshot',{format:'png'})
      fs.writeFileSync(path.join(dir,nom+'.png'),Buffer.from(r.data,'base64'),{flag:'wx'})
    }
    await tester({cdp, js, aller, photo})
    signal.throwIfAborted()
    if (termine || ws.readyState !== WebSocket.OPEN) throw Error('Chrome arrêté avant la fin des contrôles')
  } finally {
    fermeture = true
    signal.removeEventListener('abort', interruption)
    if (!termine && ws?.readyState === WebSocket.OPEN) await cdp('Browser.close',{},1800).catch(()=>{})
    ws?.close()
    sansReponse()
    await Promise.race([fin,pause(1800,undefined,{ref:false})])
    if (!termine) {
      journal.avertir('Fermeture de secours du processus Chrome isolé')
      finBrutale()
      await Promise.race([fin,pause(3000,undefined,{ref:false})])
    }
    for (const {ligne,id,detail} of interceptions) {
      if (annulees.has(id)) ligne.avertissements.push('Annulation confirmée par Chrome : '+detail)
      else ligne.manques.push(detail)
    }
    journal.chromeFerme = termine
    if (!termine) journal.manque('Fermeture de Chrome non confirmée')
    else process.off('exit', finBrutale)
  }
}
