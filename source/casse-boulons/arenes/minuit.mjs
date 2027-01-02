// node source/casse-boulons/arenes/minuit.mjs FFMPEG DESTINATION
import {execFileSync} from "node:child_process";
import {writeFileSync} from "node:fs";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {encoder} from "../../outils/controle-local/png.mjs";
const [ff,dest]=process.argv.slice(2);
const W=1536,H=2160;
function lire(n,filtre,fmt){
 const p=fileURLToPath(new URL("./textures/"+n,import.meta.url));
 return execFileSync(ff,["-loglevel","error","-i",p,"-vf",filtre,"-f","rawvideo","-pix_fmt",fmt,"-"],{maxBuffer:12e6});
}
const masque=Buffer.alloc(W*H*4),couleur=Buffer.alloc(W*H*3,26);
lire("toits-sol.jpg","null","rgb24").copy(couleur);
lire("toits-masque.png","null","rgba").copy(masque);
function ajouter(n,cadre,x,y,w,h){
 const data=lire(n+".png","crop="+cadre+",scale="+w+":"+h+":flags=lanczos","rgba");
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const p=(j*w+i)*4,k=(y+j)*W+x+i,a=data[p+3];
  if(a<55)continue;
  masque[k*4+3]=Math.min(255,Math.round((a-55)*1.5));
  for(let c=0;c<3;c++)couleur[k*3+c]=data[p+c];
 }
}
ajouter("minuit","380:770:124:24",8,1032,380,770);
ajouter("minuit","390:770:738:24",402,1032,390,770);
ajouter("minuit","1254:152:0:850",8,1810,1254,152);
ajouter("minuit","1254:168:0:1044",8,1976,1254,168);
writeFileSync(join(dest,"toits-masque.png"),encoder(W,H,4,masque));
execFileSync(ff,["-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",W+"x"+H,"-i","-","-q:v","2",join(dest,"toits-sol.jpg")],{input:couleur});

