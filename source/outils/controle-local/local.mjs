import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import vm from 'node:vm'
import { once } from 'node:events'
import { createHash, randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const racine = fs.realpathSync.native(fileURLToPath(new URL('../../../', import.meta.url)))
export const empreinte = b => createHash('sha256').update(b).digest('hex')
export const chemin = f => path.resolve(f).toLowerCase()
export class Anomalie extends Error {}
export function exiger(condition, message) {
  if (!condition) throw new Anomalie(message)
}

export function nouveauDossier() {
  const local = process.env.LOCALAPPDATA
  if (!local || !path.isAbsolute(local)) throw Error('LOCALAPPDATA indisponible')
  const base = path.join(local, 'Longduzeub', 'controles')
  const protégé = [racine, process.env.OneDrive, process.env.OneDriveCommercial, process.env.OneDriveConsumer].filter(Boolean)
  const verifier = dir => {
    if (/onedrive/i.test(dir) || protégé.some(x => (chemin(dir) + path.sep).startsWith(chemin(x) + path.sep)))
      throw Error('Dossier de preuves non isolé')
  }
  verifier(base)
  for (const dir of [local, path.dirname(base), base]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir)
    verifier(fs.realpathSync.native(dir))
  }
  return fs.mkdtempSync(path.join(base, new Date().toISOString().replace(/[:.]/g, '-') + '-'))
}

function git(cwd, ...args) {
  const env = { ...process.env }
  for (const key of Object.keys(env)) if (/^GIT_(DIR|WORK_TREE|INDEX_FILE|COMMON_DIR)$/i.test(key)) delete env[key]
  return execFileSync('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', ...args],
    { cwd, env, windowsHide: true, timeout: 10000, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }).trimEnd()
}

export function verifierCible(dir = racine) {
  const bureau = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
    "[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false); [Environment]::GetFolderPath('DesktopDirectory')"],
    { encoding: 'utf8', windowsHide: true, timeout: 10000 }).trim()
  const attendu = path.join(bureau, 'claude', 'longduzeub-structure')
  if (!bureau || chemin(dir) !== chemin(attendu) || chemin(fs.realpathSync.native(dir)) !== chemin(attendu))
    throw Error('Mauvaise racine de travail')
  if (chemin(git(dir, 'rev-parse', '--show-toplevel')) !== chemin(attendu) ||
      chemin(git(dir, 'rev-parse', '--absolute-git-dir')) !== chemin(path.join(attendu, '.git')))
    throw Error('Worktree inattendu')
  if (!/(?:^|[@/])github\.com[:/]Yoloz-ai\/longduzeub(?:\.git)?$/i.test(git(dir, 'remote', 'get-url', 'origin')))
    throw Error('Dépôt inattendu')
  const branche = git(dir, 'branch', '--show-current')
  if (branche !== 'codex/optimisation-claude') throw Error('Branche inattendue')
  git(dir, 'merge-base', '--is-ancestor', '3044e54', 'HEAD')
  return { racine: dir, branche, head: git(dir, 'rev-parse', 'HEAD') }
}

// JEUX est une constante du script de données, pas une liste de lignes à extraire.
export function catalogue(source) {
  let lignes
  try {
    const json = vm.runInNewContext(source + '\n;JSON.stringify(JEUX)', Object.create(null),
      { timeout: 1500, microtaskMode: 'afterEvaluate', contextCodeGeneration: { strings: false, wasm: false } })
    lignes = JSON.parse(json)
  } catch { throw new Anomalie('Déclaration JEUX illisible') }
  exiger(Array.isArray(lignes), 'JEUX doit être une liste')
  const ids = new Set(), jeux = [], exclus = []
  for (const j of lignes) {
    exiger(typeof j?.nom === 'string' && j.nom.trim(), 'Nom de jeu absent')
    if (!j.page) { exclus.push(j.nom); continue }
    exiger(typeof j.page === 'string' && /^[a-z0-9][a-z0-9-]*\/$/.test(j.page), 'Lien de jeu invalide')
    const id = j.page.slice(0, -1)
    exiger(!ids.has(id), 'Doublon de jeu : ' + id)
    ids.add(id)
    jeux.push({ id, page: j.page, nom: j.nom, obligatoire: j.tv === true })
  }
  exiger(jeux.length, 'Catalogue vide')
  return { jeux, exclus }
}

const mime = new Map(Object.entries({
  html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml',
  ico: 'image/x-icon', gif: 'image/gif', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf',
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', webm: 'video/webm', mp4: 'video/mp4',
  m4a: 'audio/mp4', avif: 'image/avif'
}))
const publics = new Set(['index.html','jeux.js','reglages.js','compte.js','partage.js','manifest.json',
  'icone-180.png','icone-192.png','icone-512.png','favicon.ico'])

// Uniquement fichiers statiques de la copie, jamais les notes, outils ou fichiers cachés.
export function fichier(dir, relatif) {
  if (!relatif || relatif.includes('\\') || relatif.includes(':') || relatif.split('/').some(s => !s || s.startsWith('.')))
    throw Error('Chemin refusé')
  const f = path.join(dir, relatif)
  if (chemin(fs.realpathSync.native(f)) !== chemin(f) || !fs.statSync(f).isFile()) throw Error('Fichier non local')
  return f
}

export async function servir(dir, jeux, signaler) {
  const dossiers = new Set(['commun','styles','tele','tv','classement', ...jeux.map(j => j.id)])
  const preuve = randomUUID()
  let origine
  const serveur = http.createServer((req, res) => {
    let rel
    try {
      if (!['GET','HEAD'].includes(req.method) || req.headers.host !== new URL(origine).host) throw Error()
      const url = new URL(req.url, origine)
      if (url.origin !== origine) throw Error()
      rel = decodeURIComponent(url.pathname.slice(1))
      if (!rel || rel.endsWith('/')) rel += 'index.html'
      const type = mime.get(path.extname(rel).slice(1).toLowerCase())
      if (!type || (!publics.has(rel) && !dossiers.has(rel.split('/')[0]))) throw Error()
      const f = fichier(dir, rel)
      const taille = fs.statSync(f).size
      res.setHeader('Content-Security-Policy', "default-src 'self' data: blob: 'unsafe-inline' 'unsafe-eval'; connect-src 'self' data: blob:; frame-src 'self'; worker-src 'none'; form-action 'none'; object-src 'none'; base-uri 'self'")
      res.setHeader('Cross-Origin-Resource-Policy','same-origin')
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Content-Type', type)
      res.setHeader('X-Controle', empreinte(preuve + '\n' + f))
      res.setHeader('Accept-Ranges', 'bytes')
      let debut = 0, fin = taille - 1
      const plage = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
      if (plage) {
        debut = Number(plage[1])
        if (plage[2]) fin = Math.min(fin, Number(plage[2]))
        if (debut > fin) { res.writeHead(416); res.end(); return }
        res.statusCode = 206
        res.setHeader('Content-Range', 'bytes ' + debut + '-' + fin + '/' + taille)
      }
      res.setHeader('Content-Length', fin - debut + 1)
      if (req.method === 'HEAD' || !taille) return res.end()
      const flux = fs.createReadStream(f, { start: debut, end: fin })
      flux.on('error', () => { signaler('Lecture impossible : ' + rel); res.destroy() })
      res.on('close', () => flux.destroy())
      flux.pipe(res)
    } catch {
      res.writeHead(404)
      res.end()
    }
  })
  serveur.listen(0, '127.0.0.1')
  await once(serveur, 'listening')
  origine = 'http://127.0.0.1:' + serveur.address().port
  return {
    origine,
    async confirmer(attendu, rel) {
      const rep = await fetch(origine + '/' + rel, { signal: AbortSignal.timeout(6000), redirect:'error' })
      const ref = fichier(attendu, rel)
      if (rep.status !== 200 || rep.headers.get('x-controle') !== empreinte(preuve + '\n' + ref))
        throw Error('Provenance non conforme : ' + rel)
      const sha = empreinte(Buffer.from(await rep.arrayBuffer()))
      if (sha !== empreinte(fs.readFileSync(ref))) throw Error('Contenu servi différent : ' + rel)
      return sha
    },
    async fermer() {
      const fin = once(serveur, 'close')
      serveur.close()
      serveur.closeAllConnections()
      await fin
    }
  }
}
