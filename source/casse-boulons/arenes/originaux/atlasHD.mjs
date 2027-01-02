import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
const {encoder}=await import(pathToFileURL(process.argv[2]+'/source/outils/controle-local/png.mjs'))
const ff=process.argv[3]
for(const key of process.argv.slice(4)){
 let W=1536,H=1024
 let data=execFileSync(ff,['-loglevel','error','-i','atlas/'+key+'.png','-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:12e6})
 if(['canyon','casse'].includes(key)){
  const extra=execFileSync(ff,['-loglevel','error','-i','atlas/hd'+key+'.png','-vf','crop=1400:900:0:110,pad=1536:900:0:0:color=black@0','-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:12e6})
  for(let y=0;y<512;y++)data.fill(0,y*W*4,(y*W+768)*4)
  data=Buffer.concat([data,extra]); H+=900
 }
 const mask=Buffer.alloc(W*H*4),color=Buffer.alloc(W*H*3)
 for(let i=0;i<W*H;i++){
  const [r,g,b,a]=data.subarray(4*i,4*i+4)
  let m=a
  if(key==='lac'||key==='toits'){
   const brightness=Math.min(r,g,b)
   m=Math.min((a-135)*3.2,(key==='lac'?222:196)-brightness>0?255:0)
   if(brightness>158&&Math.max(r,g,b)-brightness<24&&a<244)m=0
   if(a>243&&brightness<248&&Math.max(r,g,b)-brightness>14)m=255
  }
  m=Math.max(0,Math.min(255,m))
  mask[4*i+3]=Math.min(255,Math.round(m/8)*8)
  for(let k=0;k<3;k++)color[3*i+k]=m>10?data[4*i+k]:[29,23,41][k]
 }
 if(key==='lac'||key==='toits'){
  const seen=new Uint8Array(W*H),q=new Int32Array(W*H);let count=1;seen[0]=1
  for(let j=0;j<count;j++){let i=q[j];for(let k of [i-1,i+1,i-W,i+W])if(k>=0&&k<W*H&&!seen[k]&&mask[k*4+3]<80){q[count++]=k;seen[k]=1}}
  for(let i=0;i<W*H;i++)if(!seen[i]&&mask[4*i+3]<80){mask[i*4+3]=255;for(let k=0;k<3;k++)color[i*3+k]=data[i*4+k]}
 }
 const path='version/'+key
 fs.writeFileSync(path+'-masque.png',encoder(W,H,4,mask))
 execFileSync(ff,['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,'-i','-','-q:v','3',path+'-sol.jpg'],{input:color})
 console.log(key,fs.statSync(path+'-sol.jpg').size,fs.statSync(path+'-masque.png').size)
}


