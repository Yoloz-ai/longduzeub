// Génère la surface de lave en perspective, sans texture externe.
import {execFileSync} from "node:child_process";
const [ff,dest]=process.argv.slice(2);
const w=2400,h=576, image=Buffer.alloc(w*h*3);
function hash(i,j){
 let n=Math.imul(i,1720413743)^Math.imul(j,1123678971);
 n=Math.imul(n^(n>>>16),73244475);
 return ((n^(n>>>15))>>>0)/4294967296;
}
const mix=(x,y,t)=>x+(y-x)*t;
const smooth=t=>t*t*(3-2*t);
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),t=smooth(x-i);
 return mix(mix(hash(i,j),hash(i+1,j),t),mix(hash(i,j+1),hash(i+1,j+1),t),smooth(y-j));
}
// Distance à la limite des plaques refroidies, puis nuance de chaque plaque.
function plaques(x,y){
 let a=9,b=9,t=0;
 const i=Math.floor(x),j=Math.floor(y);
 for(let l=j-1;l<=j+1;l++)for(let k=i-1;k<=i+1;k++){
  const d=(x-k-.18-.64*hash(k,l))**2+(y-l-.18-.64*hash(k+23,l))**2;
  if(d<a){b=a;a=d;t=hash(k,l+71)}
  else if(d<b)b=d;
 }
 return [Math.sqrt(b)-Math.sqrt(a),t];
}
const palette=["ffe78d","ffb234","ff7716","ee440e","b52518","721928","471929","2c182c","211527"].map(hex=>Buffer.from(hex,"hex"));
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const y=j/1.5,x=i/1.5;
 const l=noise(x/157,y/24),s=noise(x/47,y/9),t=noise(x/14,y/3);
 const [d,k]=plaques(x/97+l*.72+s*.19+t*.033,Math.log1p(y/32)*3.25+l*.73+s*.23+t*.067+y*.013);
 const field=1.65*l+1.12*s+.43*t;
 const cut=d+.34*(field-1.6)+.25*(k-.5);
 const cold=Math.min(1,Math.max(0,(cut-.08)*7));
 const glow=1.83+1.14*Math.sin(field*4.5)+.6*s;
 const c=Math.min(7.99,Math.max(0,mix(glow,4.92+field*.82+k+.42*t,cold*Math.min(1,.03*y))-.95*Math.exp(-y/12)+.25*noise(x*.33,y*.58)));
 const p=Math.floor(c);
 for(let q=0;q<3;q++)image[(j*w+i)*3+q]=mix(palette[p][q],palette[p+1][q],c-p);
}
execFileSync(ff,["-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",w+"x"+h,"-i","-","-q:v","2",dest],{input:image});
