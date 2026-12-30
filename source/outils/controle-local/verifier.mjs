import { nouveauDossier, racine, verifierCible } from './local.mjs'
import { Rapport } from './rapport.mjs'
import { parcours } from './parcours.mjs'

const args = process.argv.slice(2)
const [mode, a, b] = args
const abort = new AbortController()
for (const nom of ['SIGINT','SIGTERM']) process.once(nom,()=>abort.abort(Error('Interruption du contrôle')))
const délai = setTimeout(()=>abort.abort(Error('Durée maximale dépassée')), 15*60*1000)
let journal
try {
  const cible = verifierCible()
  journal = new Rapport(nouveauDossier(),args)
  journal.projet = cible
  journal.actuel.valide = true
  if (mode === '--autotest' && args.length === 1) {
    const { autotest } = await import('./autotest.mjs')
    await autotest(journal,abort.signal)
  } else if (mode === '--comparer' && args.length === 3) {
    const { comparer } = await import('./png.mjs')
    const ligne = journal.ajouter('captures','comparaison')
    await journal.faire(ligne,()=>{
      ligne.preuve = comparer(a,b,journal.dir)
      console.log('Planche vérifiée :',ligne.preuve.planche)
    })
    journal.limites='Deux images fixes ne valident pas une animation.'
  } else if ((mode === '--jeu' && args.length === 2 && a) || (mode === '--tous' && args.length === 1)) {
    await parcours(journal,racine,abort.signal,a)
    const fin=verifierCible()
    if (fin.head !== cible.head) journal.manque('HEAD a changé pendant le contrôle')
  } else throw Error('Utilisation : --jeu identifiant | --tous | --autotest | --comparer avant.png apres.png')
} catch(e) {
  if (journal) journal.incident(e)
  else { console.error('Cible ou environnement invalide :',e.message); process.exitCode=2 }
} finally {
  clearTimeout(délai)
  if (journal) {
    try { process.exitCode=journal.terminer() }
    catch (e) { console.error('Rapport indisponible :',e.message); process.exitCode=journal.code===1?1:2 }
  }
}
