// node source/casse-boulons/arenes/jardins.mjs FFMPEG DESTINATION
import {execFileSync} from "node:child_process";
import {writeFileSync} from "node:fs";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {encoder} from "../../outils/controle-local/png.mjs";
const [ff,dest]=process.argv.slice(2);
const W=1536,H=2048;
function lire(n,filtre,fmt){
 const p=fileURLToPath(new URL("./textures/"+n,import.meta.url));
 return execFileSync(ff,["-loglevel","error","-i",p,"-vf",filtre,"-f","rawvideo","-pix_fmt",fmt,"-"],{maxBuffer:12e6});
}
const masque=Buffer.alloc(W*H*4),couleur=Buffer.alloc(W*H*3,26);
lire("lac-sol.jpg","null","rgb24").copy(couleur);
lire("lac-masque.png","null","rgba").copy(masque);
function ajouter(n,cadre,x,y,w,h){
 const data=lire(n+".png","crop="+cadre+",scale="+w+":"+h+":flags=lanczos","rgba");
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const p=(j*w+i)*4,k=(y+j)*W+x+i,a=data[p+3];
  if(a<55)continue;
  masque[k*4+3]=Math.min(255,Math.round((a-55)*1.5));
  for(let c=0;c<3;c++)couleur[k*3+c]=data[p+c];
 }
}
ajouter("jardins","1140:316:54:52",8,1032,1140,316);
ajouter("jardins","864:440:196:438",8,1352,864,440);
ajouter("jardins","1146:256:54:940",8,1792,1146,256);
writeFileSync(join(dest,"lac-masque.png"),encoder(W,H,4,masque));
execFileSync(ff,["-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",W+"x"+H,"-i","-","-q:v","2",join(dest,"lac-sol.jpg")],{input:couleur});

