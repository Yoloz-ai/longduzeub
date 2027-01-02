// node source/casse-boulons/arenes/fjord.mjs FFMPEG DESTINATION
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
lire("corniches.jpg","null","rgb24").copy(couleur);
lire("banquise-masque.png","null","rgba").copy(masque);
function ajouter(n,cadre,x,y,w,h){
 const data=lire(n+".png","crop="+cadre+",scale="+w+":"+h+":flags=lanczos","rgba");
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const p=(j*w+i)*4,k=(y+j)*W+x+i,a=data[p+3];
  if(a<55)continue;
  masque[k*4+3]=Math.min(255,Math.round((a-55)*1.5));
  for(let c=0;c<3;c++)couleur[k*3+c]=data[p+c];
 }
}
ajouter("fenrir","1856:624:12:114",8,1032,1180,396);
ajouter("reliques","1248:310:4:86",8,1440,952,236);
ajouter("reliques","614:398:320:456",976,1440,552,358);
ajouter("reliques","1224:306:16:890",8,1800,952,238);
writeFileSync(join(dest,"banquise-masque.png"),encoder(W,H,4,masque));
execFileSync(ff,["-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",W+"x"+H,"-i","-","-q:v","2",join(dest,"banquise-sol.jpg")],{input:couleur});