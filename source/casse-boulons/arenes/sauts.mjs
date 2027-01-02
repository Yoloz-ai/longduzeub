// Sauts isolés au départ des nids, sans adversaire sur la trajectoire.
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
const lire = nom => readFileSync(new URL("../../../casse-boulons/"+nom+".js",import.meta.url),"utf8");
const {Cartes,Moteur:M} = runInNewContext(lire("cartes")+lire("moteur")+";({Cartes,Moteur})");
const nom = process.argv[2] || "banquise"; const arene = Cartes[nom];
for (const type of ["bourrin","givral","crapule","neant","fournaise"]) {
  const etat = M.creer([{id:1,type},{id:2,type:"fournaise"}],nom,3);
  const [tank,temoin] = etat.bots;
  temoin.x = -600;
  temoin.y = -1400;
  const sorties = arene.sols.map(()=>new Set());
  const permanentes = arene.sols.flatMap((sol,i)=>sol.casse ? [] : [i]);
  for (const [x,y] of arene.nids) {
    tank.x=x;
    tank.y=y-32;
    const origine=M.contact(etat,x,y-32,34)?.i;
    assert(origine !== undefined && !M.contact(etat,x,y-32,30), "Départ invalide "+x+","+y);
    for(let angle=-76;angle<=76;angle+=2) for(const force of [100,94,87,79,70,62]) {
      const t=angle*Math.PI/180;
      const arrivee=M.resoudre(etat,{1:{a:0,x:Math.round(Math.sin(t)*force),y:-Math.round(Math.cos(t)*force)}}).etat;
      const b=arrivee.bots[0], cible=M.contact(arrivee,b.x,b.y,34)?.i;
      if (b.vif && permanentes.includes(cible) && cible!==origine) sorties[origine].add(cible);
    }
  }
  console.log(type,permanentes.map(i=>sorties[i].size));
  for (const i of permanentes) {
    const accessibles=new Set([i]);
    for(const j of accessibles) for(const k of sorties[j]) accessibles.add(k);
    assert.equal(accessibles.size,permanentes.length,type+" depuis la plateforme "+i);
  }
}
