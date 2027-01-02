import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
let root=process.argv[2],lib=pathToFileURL(root+'/source/outils/controle-local/').href
const {servir}=await import(lib+'local.mjs'),{session,attendre}=await import(lib+'chrome.mjs')
const server=await servir(root,[{id:'casse-boulons'}],console.log),dir=fs.mkdtempSync(process.cwd()+'/chrome-'),journal={manque:console.log,avertir:console.log,echec:console.log,actuel:{manques:[],avertissements:[]}}
const wait=n=>new Promise(r=>setTimeout(r,n))
try{await session({dir,origine:server.origine,journal,signal:AbortSignal.timeout(90000)},async({js,cdp,aller,photo})=>{
let shot=async n=>{await photo(n);fs.copyFileSync(dir+'/'+n+'.png',n+'.png')},click=async re=>{console.log(await js("Array.from(document.querySelectorAll('button')).find(b=>b.offsetWidth&&/"+re+"/i.test(b.textContent))?.click();document.body.innerText.slice(-130)"));await wait(800)}
await aller('casse-boulons/?essai=1')
await cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true})
await js("new Promise(r=>Dessin.pret(()=>r(true)))")
await js("Dessin.decor('lac');true")
await wait(600)
await js(`(()=>{
const c=document.createElement('canvas'),d=Dessin.creer(c)
const E=Moteur.creer([{id:'a',type:'fournaise'},{id:'b',type:'givral'},{id:'c',type:'bourrin'},{id:'d',type:'crapule'}],"lac",123)
const spots=[[887,432],[483,233],[379,646],[1250,612]]
E.bots.forEach((b,i)=>{b.x=spots[i][0];b.y=spots[i][1]-30;b.s=i%2?-1:1})
window.vueJardins=(w,h,x,y,l,niveau,dt)=>{
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 E.eau=niveau
 d.peindre({E,cam:{x,y,l},coul:{a:'#ffb834',b:'#318bc4',c:'#ec3850',d:'#8ccc57'},etiquettes:false,dt})
 return c.toDataURL('image/jpeg',.965).split(',')[1]
}
return true})()`)
for (let [name,args] of [['jardins-vue','1600,900,800,450,1600,838,.48'],['jardins-detail','1410,820,1000,549,1100,838,.6'],['jardins-haute','1200,675,800,450,1600,686,.11']])fs.writeFileSync(name+'.jpg',Buffer.from(await js('vueJardins('+args+')'),'base64'))
const {spawn}=await import("node:child_process")
const ff=process.argv[3] || 'ffmpeg'
const proc=spawn(ff,['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-vcodec','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','jardins.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
const done=new Promise(res=>proc.on('close',res))
for(let i=0;i<144;i++){
 const y=838-Math.min(4,Math.max(0,Math.floor((i-24)/24)))*38
 const b=Buffer.from(await js('vueJardins(1280,720,800,450,1600,'+y+',1/24)'),'base64')
 if(!proc.stdin.write(b))await new Promise(r=>proc.stdin.once('drain',r))
}
proc.stdin.end();console.log(await done)
})}finally{await server.fermer()}

