// node donnees.js prairie (a faire avant circuit.py) : la piste et la place des objets, lues dans le moteur du jeu
const fs=require('fs'),M=new Function(fs.readFileSync(__dirname+'/../../../course/moteur.js','utf8')+';return Moteur')(),id=process.argv[2],p=M.piste(id),c=M.course({circuit:id,joueurs:[{id:'r',robot:true}],folies:false});
fs.writeFileSync(`${__dirname}/${id}.json`,JSON.stringify({p:p.p,demi:p.demi,tableau:p.tableau,accels:c.accels,huiles:c.huiles,sauts:c.sauts,racc:p.racc.map(r=>({p:r.p,demi:r.demi})),caisses:c.caisses}));console.log(p.n,c.accels,c.huiles,c.caisses.length);
