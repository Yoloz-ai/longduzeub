import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { Rapport } from './rapport.mjs'
import { catalogue, servir, verifierCible, nouveauDossier, exiger, empreinte } from './local.mjs'
import { parcours } from './parcours.mjs'
import { comparer, decoder, encoder } from './png.mjs'
import { session, attendre } from './chrome.mjs'

const ici=fileURLToPath(import.meta.url)
const temoin={nom:'Témoin',page:'temoin/'}
const liste=[temoin]
const cas=[
  // Code constaté par un processus parent, avec motif attendu pour éviter les faux positifs.
  ['positif',0,''],
  ['commentaire',0,''],
  ['ajout',0,''],
  ['racine',2,'Mauvaise racine'],
  ['provenance',2,'Provenance non conforme'],
  ['vide',1,'Catalogue vide'],
  ['doublon',1,'Doublon de jeu'],
  ['inconnu',2,'Identifiant inconnu'],
  ['sansNavigateur',2,'Chrome indisponible'],
  ['interruption',2,'Délai témoin'],
  ['aucunControle',2,''],
  ['pageVide',1,'Titre ou accueil absent'],
  ['exception',1,'EXCEPTION_TEMOIN'],
  ['image404',1,'HTTP 404 /temoin/introuvable.png'],
  ['menuIncorrect',1,'Liens du menu différents'],
  ['debordement',1,'Débordement mobile'],
  ['sansCommande',1,'Aucune commande de jeu active'],
  ['essaiIncertain',2,'Prise en charge Essai à confirmer'],
  ['tvRequise',1,'TV obligatoire manquante'],
  ['cumul',1,'TV obligatoire manquante'],
  ['pixels',0,''],
  ['dimensions',1,'Dimensions incompatibles'],
  ['profil',1,'Profils colorimétriques incompatibles']
]

const depot = (d,nom,data) => {
  const fichier=path.join(d,nom)
  fs.writeFileSync(fichier,data,{flag:'wx'})
  return fichier
}

function images(d,nom) {
  const gauche=Buffer.from([255,0,0, 7,135,0, 0,0,0, 18,55,1])
  const droite=Buffer.from([255,0,0,0, 2,255,0,64, 0,0,255,128, 9,6,0,255])
  const a=depot(d,'avant.png',encoder(2,2,3,gauche))
  const profil=nom==='profil'?new Map([['sRGB',Buffer.from([0])]]):new Map()
  const b=depot(d,'apres.png',encoder(nom==='dimensions'?1:2,nom==='dimensions'?4:2,4,droite,profil))
  const preuve=comparer(a,b,d)
  const {rgba}=decoder(fs.readFileSync(preuve.planche))
  const attendu=Buffer.from([255,0,0,255, 7,135,0,255, 255,0,0,0, 2,255,0,64,
    0,0,0,255, 18,55,1,255, 0,0,255,128, 9,6,0,255])
  exiger(rgba.equals(attendu),'Couleur ou alpha altéré')
  let refuse=false
  try { comparer(b,a,d) } catch(e) { refuse=e.code==='EEXIST' }
  exiger(refuse && empreinte(fs.readFileSync(preuve.planche))===preuve.sortie,'Écrasement de planche')
  return preuve
}

async function verifierOrigine(dir,journal) {
  const copie=path.join(dir,'longduzeub-structure')
  fs.mkdirSync(copie)
  const data='const JEUX='+JSON.stringify(liste)
  depot(dir,'jeux.js',data)
  depot(copie,'jeux.js',data)
  const srv=await servir(copie,liste,msg=>journal.echec(msg))
  try {
    journal.origine=srv.origine
    await srv.confirmer(copie,'jeux.js')
    await srv.confirmer(dir,'jeux.js')
  } finally { await srv.fermer(); journal.serveurFerme=true }
}

async function scenario(nom) {
  const dir=nouveauDossier()
  const j=new Rapport(dir,[nom])
  const signal=AbortSignal.timeout(45000)
  try {
    j.actuel.valide=true
    const test=async fn=>j.faire(j.ajouter('témoin',nom),fn)
    if (nom==='racine') {
      const rep=path.join(dir,'longduzeub-structure')
      fs.mkdirSync(rep)
      await test(()=>verifierCible(rep))
    } else if (nom==='provenance') await test(()=>verifierOrigine(dir,j))
    else if (nom==='aucunControle') { /* la seule initialisation ne peut pas suffire */ }
    else if (['pixels','dimensions','profil'].includes(nom)) await test(()=>{ j.image=images(dir,nom) })
    else if (nom==='interruption') {
      await test(async()=>{
        const srv=await servir(dir,liste,msg=>j.echec(msg))
        j.origine=srv.origine
        try {
          await session({dir,origine:srv.origine,journal:j,signal},async()=>{
            await attendre(()=>false,80,'Délai témoin')
          })
        } finally { await srv.fermer(); j.serveurFerme=true }
      })
    } else {
      const jeux=nom==='vide'?[]:nom==='doublon'?[temoin,temoin]:nom==='ajout'?
        [...liste,{nom:'Autre',page:'autre/'}]:[{...temoin,tv:['tvRequise','cumul'].includes(nom)}]
      const source='const JEUX='+JSON.stringify(jeux)+';'+(nom==='commentaire'?'\n// { nom:"Inactif", page: "inactif/" }':'')
      depot(dir,'jeux.js',source)
      const pages=catalogue(source).jeux
      exiger(pages.length===jeux.length,'Comptage incorrect')
      const head='<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,">'
      const liens=nom==='menuIncorrect'?'':jeux.map(g=>'<a class="tuile" href="'+g.page+'">'+g.nom+'</a>').join('')
      depot(dir,'index.html',head+'<script src="jeux.js"></script><ul id="liste">'+liens+'</ul>')
      for (const g of jeux) {
        fs.mkdirSync(path.join(dir,g.page))
        const body='<title>'+g.nom+'</title><h1>'+g.nom+'</h1><button class="ac-btn" onclick="return true">Jouer</button>'
        if (nom==='essaiIncertain') depot(dir,g.page+'bots.js','// Témoin de mode Essai incomplet')
        const defaut=nom==='debordement'?'<div style="width:700px">Large</div>':
          nom==='sansCommande'?'<style>.ac-btn { display:none }</style>':
          nom==='exception'?'<script>throw Error("EXCEPTION_TEMOIN")</script>':
          nom==='image404'?'<img src="introuvable.png">':''
        depot(dir,g.page+'index.html',head+(nom==='pageVide'?'':body)+defaut)
      }
      const absent=['sansNavigateur','cumul'].includes(nom)?path.join(dir,'absent.exe'):undefined
      await parcours(j,dir,signal,nom==='inconnu'?'absent':undefined,absent)
    }
  } catch(e) { j.incident(e) }
  process.exitCode=j.terminer()
}

export async function autotest(journal,signal) {
  const prevus=cas.map(([nom])=>journal.ajouter(nom,'autotest'))
  for (const [i,[nom,code,motif]] of cas.entries()) {
    signal.throwIfAborted()
    const c=prevus[i]
    await journal.faire(c,async()=>{
      const enfant=spawn(process.execPath,[ici,nom],{cwd:journal.dir,windowsHide:true,stdio:['ignore','pipe','pipe']})
      let out='',err=''
      enfant.stdout.setEncoding('utf8').on('data',s=>out+=s)
      enfant.stderr.setEncoding('utf8').on('data',s=>err+=s)
      const [sortie]=await once(enfant,'close')
      c.attendu=code
      c.recu=sortie
      c.detail=err.slice(0,600)
      const fichier=out.match(/Code \d+ · (.+rapport\.json)/)?.[1]
      exiger(fichier,'Rapport enfant absent : '+c.detail)
      c.rapport=fichier
      const r=JSON.parse(fs.readFileSync(fichier,'utf8'))
      exiger(sortie===code && r.code===code,'Code '+sortie+' au lieu de '+code)
      exiger(r.controles.some(l=>[...l.erreurs,...l.manques].some(msg=>msg.includes(motif))) || !motif,
        'Motif manquant : '+motif)
      if (nom==='cumul') exiger(r.controles.some(l=>l.manques.includes('Chrome indisponible')),'Manque masqué')
      if (nom==='ajout') exiger(r.bilan.mobile.reussis===2,'Second accueil non vérifié')
      if (nom==='commentaire') exiger(r.bilan.mobile.reussis===1,'Exemple compté')
      if (nom==='pageVide') exiger(r.bilan.mobile.ouverts===1,'Réponse 200 non ouverte')
      if (r.pid) {
        let vivant=true
        try { process.kill(r.pid,0) } catch(e) { vivant=e.code!=='ESRCH' }
        exiger(r.chromeFerme && !vivant,'Chrome resté actif')
      }
      if (r.origine) {
        const encore=await fetch(r.origine,{signal:AbortSignal.timeout(800)}).then(()=>true,()=>false)
        exiger(r.serveurFerme && !encore,'Serveur resté actif')
      }
    })
  }
}

// L'entrée enfant ne peut créer que les témoins prédéfinis dans un dossier temporaire neuf.
if (process.argv[1] && path.resolve(process.argv[1])===ici) {
  const nom=process.argv[2]
  if (!cas.some(([id])=>id===nom)) throw Error('Témoin inconnu')
  verifierCible()
  await scenario(nom)
}
