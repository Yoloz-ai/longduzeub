import fs from 'node:fs'
import path from 'node:path'
import { Anomalie } from './local.mjs'

const statut = c => c.na ? 'sansObjet' : c.erreurs.length ? 'echecs'
  : c.valide && !c.manques.length ? 'reussis' : 'nonVerifies'

export class Rapport {
  constructor(dir, args) {
    this.dir = dir
    this.commande = args
    this.debut = new Date().toISOString()
    this.controles = []
    this.actuel = this.ajouter('outil','initialisation')
  }
  ajouter(jeu, vue, na = '') {
    const ligne = { jeu, vue, na, ouvert:false, valide:false, erreurs:[], manques:[], avertissements:[] }
    this.controles.push(ligne)
    return ligne
  }
  echec(msg) { this.actuel.erreurs.push(msg) }
  manque(msg) { this.actuel.manques.push(msg) }
  avertir(msg) { this.actuel.avertissements.push(msg) }
  incident(e) {
    if (e instanceof Anomalie) this.echec(e.message)
    else this.manque(e.message || String(e))
  }
  async faire(ligne, fn) {
    this.actuel = ligne
    try { await fn(); ligne.valide = true }
    catch (e) { this.incident(e) }
  }
  terminer() {
    this.fin = new Date().toISOString()
    const groupes = new Map(), bilan = {}
    for (const c of this.controles) {
      c.statut = statut(c)
      const b = bilan[c.vue] ??= { prevus:0, ouverts:0, reussis:0, echecs:0, nonVerifies:0, sansObjet:0 }
      if (!c.na) b.prevus++
      if (c.ouvert) b.ouverts++
      b[c.statut]++
      if (c.statut === 'nonVerifies' && !c.manques.length) c.manques.push('Non exécuté')
      for (const type of ['erreurs','manques','avertissements']) for (const msg of c[type]) {
        const cle = type + ' · ' + msg.split('\n')[0]
        const g = groupes.get(cle) ?? { nombre:0, vues:new Set() }
        g.nombre++
        g.vues.add(c.jeu + '/' + c.vue)
        groupes.set(cle,g)
      }
    }
    const tests = this.controles.filter(c => !c.na && c.vue !== 'initialisation')
    this.code = this.controles.some(c => c.erreurs.length) ? 1 :
      !tests.length || this.controles.some(c => !c.na && (!c.valide || c.manques.length)) ? 2 : 0
    this.bilan = bilan
    delete this.actuel
    const fichier = path.join(this.dir,'rapport.json')
    fs.writeFileSync(fichier,JSON.stringify(this,null,2),{flag:'wx'})
    if (this.catalogue) console.log(this.catalogue.length+' jeux au catalogue · '+this.selection.length+' ciblé(s)')
    for (const [vue,b] of Object.entries(bilan)) {
      if (vue === 'initialisation') continue
      console.log(vue + ' : ' + b.reussis + '/' + b.prevus + ' réussis, ' +
        (['mobile','TV','Essai','TV-fictive'].includes(vue) ? b.ouverts + ' ouverts, ' : '') +
        b.echecs + ' échecs, ' + b.nonVerifies + ' non vérifiés, ' + b.sansObjet + ' sans objet')
    }
    let avertissements = 0
    for (const [msg,g] of groupes) {
      if (msg.startsWith('avertissements')) avertissements += g.nombre
      else console.log(g.nombre+'× '+[...g.vues].join(', ')+' · '+msg)
    }
    if (avertissements) console.log(avertissements+' avertissements détaillés dans le rapport')
    const vues = this.controles.filter(c => c.exigence && !c.na)
    if (vues.length) {
      const n = vues.filter(c=>c.exigence==='obligatoire').length
      console.log('TV : '+n+' obligatoire(s), '+(vues.length-n)+' facultative(s)'+
        (vues.some(c=>c.vue==='TV-fictive') ? ' · fictive = attente seule, sans liaison' : ''))
    }
    const na = this.controles.filter(c=>c.na)
    if (na.length) console.log('Sans objet : '+na.map(c=>c.jeu+'/'+c.vue).join(', '))
    if (this.limites) console.log(this.limites)
    console.log('Code '+this.code+' · '+fichier)
    return this.code
  }
}
