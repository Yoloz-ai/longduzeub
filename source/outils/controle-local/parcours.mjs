import fs from 'node:fs'
import path from 'node:path'
import { setTimeout as pause } from 'node:timers/promises'
import { catalogue, empreinte, exiger, fichier, servir, Anomalie } from './local.mjs'
import { session, attendre } from './chrome.mjs'

const normaliser = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'')
function identifier(nom, texte) {
  const mot = normaliser(nom)
  return mot.length > 0 && normaliser(texte).includes(mot)
}

async function accueil(page, g, ligne) {
  await page.aller(g.page)
  ligne.ouvert = true
  const etat = await page.js(`({
    url:location.pathname, titre:document.title, texte:document.body.innerText.trim().slice(0,200),
    // Chrome mobile peut élargir innerWidth pour loger un contenu débordant.
    taille:[innerWidth,innerHeight], exces:document.documentElement.scrollWidth-390,
    actions:[...document.querySelectorAll('button.ac-btn')].filter(e=>e.getClientRects().length &&
      !e.disabled && typeof e.onclick==='function').map(e=>e.innerText.trim()).filter(Boolean)
  })`)
  ligne.accueil = etat
  exiger(etat.url === '/'+g.page,'Destination mobile incorrecte')
  exiger(etat.exces <= 1, 'Débordement mobile de '+etat.exces+' px')
  exiger(etat.taille.join('x') === '390x844','Format mobile incorrect')
  exiger(identifier(g.nom,etat.titre) && identifier(g.nom,etat.texte),'Titre ou accueil absent/inattendu')
  exiger(etat.actions.some(t=>/^(Jouer|Un téléphone chacun|Créer|Commencer)/i.test(t)), 'Aucune commande de jeu active')
}

async function imageTV(page, g, fictive = false) {
  const fenetre = fictive ? 'window' : "document.querySelector('#tele iframe')?.contentWindow"
  const v = await page.js(`(()=>{
    const w=${fenetre}
    if (!w) return null
    const d=w.document
    return {chemin:w.location.pathname, charge:d.readyState, taille:[w.innerWidth,w.innerHeight],
      exces:d.documentElement.scrollWidth-w.innerWidth, texte:d.body.innerText.trim().replace(/\\s+/g,' '),
      temoin:w.__controleTV}
  })()`)
  exiger(v && v.chemin === '/'+g.page+'tv.html' && v.charge === 'complete','Mauvaise page TV ou vue absente')
  exiger(v.taille.join('x') === '1280x720','Format TV inattendu')
  exiger(v.exces <= 1,'Débordement TV de '+v.exces+' px')
  exiger(v.texte.length > 0,'TV vide')
  return v
}

// Le seul contrôle de cette vue sans simulateur est l'attente, jamais la synchronisation.
async function attenteFictive(page,g,ligne) {
  const script = await page.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.essaiTV = o => {
      window.__controleTV=o.jeu
      return {phase:'attente',etat:{},gens:[],code:'ESSAI',maintenant:Date.now,envoyer(){},vif(){},fermer(){}}
    }`})
  try {
    await page.aller(g.page+'tv.html?essai=1',true)
    ligne.ouvert = true
    const v = ligne.attente = await imageTV(page,g,true)
    exiger(v.temoin === g.id && identifier(g.nom,v.texte),'Attente TV fictive non confirmée')
  } finally { await page.cdp('Page.removeScriptToEvaluateOnNewDocument',script) }
}

async function essai(page, g, journal, capter) {
  const avecTV = g.tvPresente
  const tel = avecTV ? "document.querySelector('#telephone').contentWindow" : 'window'
  const lire = expression => page.js(`(()=>{const w=${tel}; return ${expression}})()`)
  const etat = () => lire('w.essaiEtat?.()?.phase')
  const clic = motif => lire(`(()=> {
    if (!w.essaiEtat || w.location.pathname!==${JSON.stringify('/'+g.page)} ||
        new URLSearchParams(w.location.search).get('essai')!=='1') return false
    const b=[...w.document.querySelectorAll('button')].find(e=>!e.disabled &&
      e.getClientRects().length && new RegExp(${JSON.stringify(motif)},'i').test(e.innerText.trim()))
    if (b) b.click()
    return !!b
  })()`)
  const ligne = g.essai
  let avant
  await journal.faire(ligne, async () => {
    await page.aller(avecTV ? 'commun/essai.html?jeu='+g.id : g.page+'?essai=1',avecTV)
    ligne.ouvert = true
    if (!await etat()) await clic('^(Jouer|Créer|Ouvrir la salle)')
    await attendre(async()=>await etat()==='attente',4000,'Salon d’essai non confirmé')
    ligne.avant = 'attente'
    await pause(750)
    if (avecTV) {
      journal.actuel = g.tele
      try {
        avant = await imageTV(page,g)
        g.tele.ouvert = true
        g.tele.attente = avant
        exiger(identifier(g.nom,avant.texte),'Titre de la salle TV inattendu')
      } catch(e) { journal.incident(e) }
      journal.actuel = ligne
    }
    const lance = await clic("^(Lancer|Commencer|C'est parti|Au combat|Démarrer)")
    exiger(lance,'Commande de lancement absente ou désactivée')
    await attendre(async()=>await etat()==='jeu',6000,'Passage en phase de jeu non confirmé')
    await pause(1100)
    ligne.apres = await lire(`({phase:w.essaiEtat()?.phase,chemin:w.location.pathname,
      texte:w.document.body.innerText.length, exces:w.document.documentElement.scrollWidth-w.innerWidth,
      participants:w.eval('Essai.salle.gens.length'), partie:w.eval('Essai.salle.partie')})`)
    const s = ligne.apres
    exiger(s.phase==='jeu' && s.partie>0 && s.participants>0 && s.texte>0 && s.chemin==='/'+g.page,'Partie non confirmée')
    exiger(s.exces<=1,'Débordement en jeu de '+s.exces+' px')
  })
  if (!ligne.valide || ligne.erreurs.length || ligne.manques.length) await capter(ligne)
  if (avecTV) {
    await journal.faire(g.tele,async()=>{
      if (!ligne.valide || !avant) throw Error('Transition TV non démontrée')
      await pause(1000)
      let apres = await imageTV(page,g)
      if (apres.texte===avant.texte) { await pause(1400); apres=await imageTV(page,g) }
      g.tele.apres=apres
      exiger(apres.texte!==avant.texte,'TV restée sur le même texte après lancement')
    })
  }
}

// Les résultats sont planifiés avant de démarrer Chrome. Un arrêt ne peut pas transformer
// les jeux restants en contrôles réussis ou sans objet.
export async function parcours(journal, dir, signal, cible, binaire) {
  journal.limites = 'Simulation locale. Hors périmètre : parties complètes, qualité du mouvement, appareils et vrai réseau.'
  const source = fs.readFileSync(fichier(dir,'jeux.js'))
  const {jeux,exclus}=catalogue(new TextDecoder('utf-8',{fatal:true}).decode(source))
  journal.catalogue = jeux.map(g=>g.id)
  journal.exclus = exclus
  const selection=jeux.filter(g=>!cible || g.id===cible)
  journal.selection=selection.map(g=>g.id)
  if (!selection.length) throw Error('Identifiant inconnu : '+cible)
  const menu=journal.ajouter('catalogue','menu')
  for (const g of selection) {
    g.mobile=journal.ajouter(g.id,'mobile')
    const html = g.page+'index.html'
    const present = fs.existsSync(path.join(dir,html))
    const texte = present ? fs.readFileSync(fichier(dir,html),'utf8') : ''
    g.mobile.jeuJS = fs.existsSync(path.join(dir,g.id,'jeu.js'))
    if (!present) g.mobile.erreurs.push('Entrée absente : '+html)
    const essai=/<script\b[^>]*\bsrc\s*=\s*["'][^"']*commun\/essai\.js(?:\?[^"']*)?["']/i.test(texte.replace(/<!--[\s\S]*?-->/g,''))
    const indiceEssai = fs.existsSync(path.join(dir,g.id,'bots.js')) || /essai=1|Essai\./.test(texte)
    g.essai=journal.ajouter(g.id,'Essai',essai ? '' : 'Pas de mode Essai déclaré')
    if (!essai && indiceEssai) {
      g.essai.na=''
      g.essai.manques.push('Prise en charge Essai à confirmer')
    }
    g.tvPresente=fs.existsSync(path.join(dir,g.page,'tv.html'))
    g.tele=journal.ajouter(g.id, g.tvPresente && !essai ? 'TV-fictive':'TV',
      !g.tvPresente && !g.obligatoire ? 'Pas de TV dédiée' : '')
    g.tele.exigence=g.obligatoire?'obligatoire':'facultative'
    if (g.obligatoire&&!g.tvPresente) g.tele.erreurs.push('TV obligatoire manquante')
    else if (!g.tvPresente && fs.existsSync(path.join(dir,g.id,'tv.js'))) {
      g.tele.na=''
      g.tele.manques.push('Script TV présent mais vue introuvable')
    }
    g.simulateur=essai
  }
  const srv=await servir(dir,jeux,msg=>journal.echec(msg))
  try {
    journal.origine=srv.origine
    journal.sha256=await srv.confirmer(dir,'jeux.js')
    if (journal.sha256!==empreinte(source)) throw Error('Catalogue modifié pendant la lecture')
    journal.indexSHA256=await srv.confirmer(dir,'index.html')
    await session({dir:journal.dir, origine:srv.origine,journal,binaire,signal},async page=>{
      const capter = async ligne=>{
        if (ligne.capture) return
        const nom=ligne.jeu+'-'+ligne.vue
        try { await page.photo(nom); ligne.capture=nom+'.png' }
        catch(e) { ligne.manques.push('Capture impossible : '+e.message) }
      }
      const anomalie = c => c.erreurs.length || c.manques.length
      await journal.faire(menu,async()=>{
        await page.aller('')
        menu.ouvert=true
        menu.liens=await page.js("[...document.querySelectorAll('#liste a.tuile')].map(e=>e.getAttribute('href'))")
        exiger(JSON.stringify(menu.liens)===JSON.stringify(jeux.map(g=>g.page)),'Liens du menu différents du catalogue')
        for (const g of jeux) exiger(fs.existsSync(path.join(dir,g.page,'index.html')),'Lien absent : '+g.page)
      })
      if (anomalie(menu)) await capter(menu)
      for (const g of selection) {
        signal.throwIfAborted()
        await journal.faire(g.mobile,async()=>{
          if (g.mobile.erreurs.length) throw new Anomalie('Page indisponible')
          await accueil(page,g,g.mobile)
        })
        if (cible || anomalie(g.mobile)) await capter(g.mobile)
        if (g.simulateur) await essai(page,g,journal,capter)
        else if (g.tvPresente) await journal.faire(g.tele,()=>attenteFictive(page,g,g.tele))
        if (g.tvPresente && (cible || anomalie(g.tele))) {
          if (g.simulateur && g.tele.ouvert) {
            await page.js("document.querySelector('#agrandir')?.click()")
            await pause(300)
          }
          await capter(g.tele)
        }
      }
    })
    if (journal.sha256!==await srv.confirmer(dir,'jeux.js')) throw Error('Catalogue modifié en cours de test')
  } finally {
    await srv.fermer()
    journal.serveurFerme=true
  }
}
