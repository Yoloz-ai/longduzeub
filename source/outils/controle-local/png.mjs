// PNG 8 bits RVB/RVBA sans entrelacement. Aucun passage par Canvas (alpha prémultiplié).
import fs from 'node:fs'
import path from 'node:path'
import { crc32, inflateSync, deflateSync } from 'node:zlib'
import { exiger, empreinte } from './local.mjs'

const signature = Buffer.from('89504e470d0a1a0a','hex')
const couleurs = ['cHRM','gAMA','iCCP','sRGB','cICP','mDCV','cLLI','sBIT']
function entier(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function bloc(type, valeur) {
  const corps = Buffer.concat([Buffer.from(type,'ascii'),valeur])
  return Buffer.concat([entier(valeur.length),corps,entier(crc32(corps))])
}

export function encoder(w,h,canaux,pixels,profils = new Map()) {
  exiger(w>0 && h>0 && [3,4].includes(canaux) && pixels.length===w*h*canaux,'Dimensions PNG invalides')
  const entete = Buffer.concat([entier(w),entier(h),Buffer.from([8,canaux===3?2:6,0,0,0])])
  const taille = w*canaux
  const brut = Buffer.alloc((taille+1)*h)
  for (let y=0;y<h;y++) pixels.copy(brut,y*(taille+1)+1,y*taille,(y+1)*taille)
  return Buffer.concat([signature,bloc('IHDR',entete),...[...profils].map(([k,v])=>bloc(k,v)),
    bloc('IDAT',deflateSync(brut)),bloc('IEND',Buffer.alloc(0))])
}
function paeth(a,b,c) {
  const p=a+b-c, x=Math.abs(p-a), y=Math.abs(p-b), z=Math.abs(p-c)
  return x<=y && x<=z ? a : y<=z ? b : c
}
export function decoder(buf) {
  exiger(buf.subarray(0,8).equals(signature),'PNG requis')
  const donnees=[], profils=new Map()
  let w,h,n,fin=false
  for (let pos=8;pos<buf.length;) {
    exiger(pos+12<=buf.length,'Bloc PNG tronqué')
    const taille=buf.readUInt32BE(pos), type=buf.toString('ascii',pos+4,pos+8)
    const stop=pos+8+taille
    exiger(stop+4<=buf.length && buf.readUInt32BE(stop)===crc32(buf.subarray(pos+4,stop)),'CRC PNG invalide : '+type)
    const b=buf.subarray(pos+8,stop)
    if (pos===8) exiger(type==='IHDR','En-tête PNG absent')
    if (type==='IHDR') {
      exiger(pos===8 && taille===13,'En-tête PNG invalide')
      w=b.readUInt32BE(0); h=b.readUInt32BE(4)
      if (b[8]!==8 || ![2,6].includes(b[9]) || b[10] || b[11] || b[12])
        throw Error('Seuls les PNG RVB et RVBA 8 bits non entrelacés sont pris en charge')
      n=b[9]===2 ? 3 : 4
      exiger(w>0 && h>0 && w*h<=25000000,'Dimensions PNG hors limites')
    } else if (couleurs.includes(type)) {
      exiger(!profils.has(type) && !donnees.length,'Profil PNG irrégulier')
      profils.set(type,b)
    } else if (type==='IDAT') donnees.push(b)
    else if (type==='IEND') { exiger(!taille && stop+4===buf.length,'Fin PNG invalide'); fin=true }
    else if (['tRNS','acTL'].includes(type) || (/^[A-Z]/.test(type) && type!=='PLTE'))
      throw Error('Variante PNG non prise en charge : '+type)
    pos=stop+4
  }
  exiger(fin && donnees.length,'PNG incomplet')
  exiger(!(profils.has('sRGB')&&profils.has('iCCP')),'Profils contradictoires dans le PNG')
  const stride=w*n, longueur=h*(stride+1)
  const flux=inflateSync(Buffer.concat(donnees),{maxOutputLength:longueur})
  exiger(flux.length===longueur,'Pixels PNG incomplets')
  const rgba=Buffer.alloc(w*h*4,255), ligne=Buffer.alloc(stride)
  let i=0, j=0
  for(let y=0;y<h;y++){
    const filtre=flux[i++]
    exiger(filtre<=4,'Filtre PNG inconnu')
    const hautGauche=new Uint8Array(n)
    for(let x=0;x<stride;x++){
      const a=x<n?0:ligne[x-n], b=ligne[x], c=hautGauche[x%n]
      hautGauche[x%n]=b
      const pred=filtre===0?0:filtre===1?a:filtre===2?b:filtre===3?(a+b)>>1:paeth(a,b,c)
      ligne[x]=flux[i++]+pred
      rgba[j++]=ligne[x]
      if(n===3 && x%3===2) j++
    }
  }
  return {w,h,rgba,profils}
}

export function comparer(avant,apres,dir) {
  const lire = nom => {
    const b=fs.readFileSync(nom)
    return {...decoder(b),sha256:empreinte(b)}
  }
  const a=lire(avant), b=lire(apres)
  exiger(a.w===b.w && a.h===b.h,'Dimensions incompatibles : '+a.w+'×'+a.h+' et '+b.w+'×'+b.h)
  exiger(a.w*a.h<=12500000,'Planche trop grande pour la vérification')
  for(const type of couleurs) {
    const v=a.profils.get(type), autre=b.profils.get(type)
    exiger((!v&&!autre) || (v && autre && v.equals(autre)),'Profils colorimétriques incompatibles ou non identiques : '+type)
  }
  const profils=new Map(a.profils)
  if (profils.get('sBIT')?.length===3) profils.set('sBIT',Buffer.concat([profils.get('sBIT'),Buffer.from([8])]))
  const largeur=a.w*4, pixels=Buffer.alloc(largeur*2*a.h)
  for(let y=0;y<a.h;y++){
    a.rgba.copy(pixels,2*y*largeur,y*largeur,(y+1)*largeur)
    b.rgba.copy(pixels,(2*y+1)*largeur,y*largeur,(y+1)*largeur)
  }
  const planche=path.join(dir,'avant-apres.png')
  fs.writeFileSync(planche,encoder(a.w*2,a.h,4,pixels,profils),{flag:'wx'})
  const sortie=lire(planche)
  exiger(sortie.w===2*a.w && sortie.h===a.h,'Dimensions de sortie incorrectes')
  for (const [type,v] of profils) exiger(sortie.profils.get(type)?.equals(v),'Profil perdu : '+type)
  for (let y=0;y<a.h;y++) for (const [index,source] of [a,b].entries()) {
    const debut=(2*y+index)*largeur
    exiger(sortie.rgba.subarray(debut,debut+largeur).equals(source.rgba.subarray(y*largeur,(y+1)*largeur)),
      'Écart de pixels dans la moitié '+index+' ligne '+y)
  }
  exiger(empreinte(fs.readFileSync(avant))===a.sha256 && empreinte(fs.readFileSync(apres))===b.sha256,
    'Un original a changé pendant le contrôle')
  return { planche,taille:[sortie.w,sortie.h],avant:a.sha256,apres:b.sha256,sortie:sortie.sha256,
    profils:[...profils.keys()],pixelsVerifies:sortie.w*sortie.h }
}
