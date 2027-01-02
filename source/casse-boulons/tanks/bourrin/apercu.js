const tank=document.createElement('canvas'),m=tank.getContext('2d')
tank.width=1630;tank.height=1214
function vent(t){
 let f=t%4*12,i=Math.floor(f);f-=i
 if(!tank.init){m.drawImage(imgs[0],0,0);tank.init=true}
 m.save();m.clearRect(24,110,410,414);m.globalAlpha=1-f;m.drawImage(imgs[i+1],24,110)
 m.globalCompositeOperation="lighter";m.globalAlpha=f;m.drawImage(imgs[1+(i+1)%48],24,110);m.restore()
 return tank
}
let seed=690
const rand=()=>((seed=seed*16807%2147483647)/2147483647),{sin,cos,PI}=Math
const fleurs=Array.from({length:34},(_,i)=>[rand()*12,rand(),rand(),rand(),rand(),rand(),i%3===0])
function sakura(c,t,front){
 t%=12
 for(let [start,b,d,h,k,j,near] of fleurs){
 if(front!==near)continue
 let u=(t-start+12)%12/(5.7+2.2*b)
 if(u>=1)continue
 let a=u*2*PI,w=t*PI/2-1.6
 let x=1018-1040*u-37*sin(w)+27*sin(2*a+k*6)
 let y=5+410*d+u*(238+h*126)+39*sin(2*a+6*j)+16*cos(w)
 let r=(near?9:5)+k*6
 let fade=Math.min(1,Math.max(0,(Math.hypot((x-411)*.81,y-470)-102)/57))
 c.save();c.globalAlpha=Math.min(1,12*u,(1-u)*12)*(near?fade:.72)
 c.translate(x,y);c.rotate(2*a+j*6+sin(w+j));c.scale(r,r*(.14+.68*Math.abs(cos(3*a+k*6))))
 let g=c.createLinearGradient(-1,-.4,1,.6)
 g.addColorStop(0,'#ffecdb');g.addColorStop(.52,'#ffa6b7');g.addColorStop(1,'#be294c')
 c.fillStyle=g;c.beginPath();c.moveTo(1,.1);c.bezierCurveTo(.25,-.9,-1.1,-.88,-1,-.14);c.lineTo(-.72,.02);c.lineTo(-1,.16);c.bezierCurveTo(-.79,.96,.35,.68,1,.1);c.fill()
 c.fillStyle='#ffeff077';c.beginPath();c.moveTo(-.88,-.14);c.quadraticCurveTo(-.33,-.28,.88,.09);c.quadraticCurveTo(-.46,-.14,-.88,-.14);c.fill();c.restore()
 }
}

const cloud=Array.from({length:6},()=>{
 const el=document.createElement('canvas');el.width=el.height=128
 let ctx=el.getContext('2d'),im=ctx.createImageData(128,128),n=Float32Array.from({length:65536},rand)
 function noise(x,y){
 let a=Math.floor(x)+256*Math.floor(y),u=x%1,v=y%1
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 return (n[a]*(1-u)+n[a+1]*u)*(1-v)+(n[a+256]*(1-u)+n[a+257]*u)*v
 }
 for(let i=0;i<16384;i++){
 let x=i%128,y=i>>7,r=Math.hypot(x-64,y-64)/64
 let nx=x+noise(x/33,y/33)*27,ny=y+noise(y/29,x/29)*26
 let q=noise(nx/28,ny/28)*.55+noise(nx/13,ny/13)*.27+noise(nx/6,ny/6)*.13+noise(nx/3,ny/3)*.05
 im.data.set([232+20*q,213+32*q,207+31*q,255*Math.max(0,1-r*r)**2*Math.max(0,(q-.26)*2.1)],i*4)
 }
 ctx.putImageData(im,0,0);return el
})

const air=Array.from({length:74},()=>[rand(),rand(),rand(),rand(),rand()])
function souffle(c,t){
 t%=12
 let beats=[[.58,.53,.98],[1.68,.37,.71],[4.28,.69,1.04],[7.63,.43,.83],[8.49,.62,1.06]]
 for(let side of [1,0]){
 let X=side?761:732,Y=side?511:524
 let dilate=0
 for(let [b,l,h] of beats){
 let age=(t-b+12.52)%12-.52
 dilate=Math.max(dilate,h*Math.exp(-(((age-.11)/(l*.75))**2)))
 }
 c.save();c.translate(X,Y);c.rotate(-.53);c.scale(side?.77:1,1+.19*dilate)
 let rim=c.createLinearGradient(0,-9,0,9)
 rim.addColorStop(0,'#2f1209');rim.addColorStop(.52,'#632806');rim.addColorStop(1,'#e28d42')
 for(let [x,y,a,b,col] of [[0,0,8.5,9.1,rim],[.4,-.6,6.45,7.4,'#200f0c'],[1,-1.7,5.3,5.8,'#0e090e']]){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()
 }
 c.restore()
 for(let [b,l,h] of beats){
 let age=(t-b+12)%12
 if(age>l+2.35)continue
 for(let i=0;i<air.length;i++){
 let [a,d,e,g,k]=air[(i+side*23)%74],p=i/74,dt=age-p*l
 if(dt<=0)continue
 let u=dt/(1.52+.74*e)
 if(u>=1)continue
 let w=1-Math.exp(-dt*2.85),v=1-Math.exp(-dt*3.1)
 let dist=w*(.76+.24*cos(p*PI))*(.87+.22*d)*h
 let x=X+(side?186:153)*dist-36*u*u+v*(12+u*24)*sin(9*u+g*6)
 let y=Y+(side?17:91)*dist-(side?136:114)*u*u+(16+u*19)*v*cos(8*u+g*6)+v*19*(k-.5)
 let r=13+w*(39+29*a)+u*(46+47*k)
 c.save();c.translate(x,y);c.rotate((side?.09:.54)+v*(g-.5)*4+u*3*(k-.5))
 c.globalAlpha=Math.min(1,dt*34)*Math.pow(1-u,2.65)*(.30+.34*sin(p*PI))*(side?.83:1)*(.27+.73*Math.exp(-dt*3.1))
 c.drawImage(cloud[i%6],-r*.65,-r*.49,r*1.3,r*.98)
 c.restore()
 }
 }
 }
}


const $=s=>document.querySelector(s),cv=$('canvas'),ctx=cv.getContext('2d'),imgs=["tank.png", "poses/00.png", "poses/01.png", "poses/02.png", "poses/03.png", "poses/04.png", "poses/05.png", "poses/06.png", "poses/07.png", "poses/08.png", "poses/09.png", "poses/10.png", "poses/11.png", "poses/12.png", "poses/13.png", "poses/14.png", "poses/15.png", "poses/16.png", "poses/17.png", "poses/18.png", "poses/19.png", "poses/20.png", "poses/21.png", "poses/22.png", "poses/23.png", "poses/24.png", "poses/25.png", "poses/26.png", "poses/27.png", "poses/28.png", "poses/29.png", "poses/30.png", "poses/31.png", "poses/32.png", "poses/33.png", "poses/34.png", "poses/35.png", "poses/36.png", "poses/37.png", "poses/38.png", "poses/39.png", "poses/40.png", "poses/41.png", "poses/42.png", "poses/43.png", "poses/44.png", "poses/45.png", "poses/46.png", "poses/47.png"].map(src=>{let im=new Image;im.src=src;return im})
let t=0,last=0,ready=false,photo=null,run=!matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(t,back=false){
 let c=ctx,mode=$('#mode').selectedIndex
 c.setTransform(cv.width/1000,0,0,cv.height/745,0,0);c.clearRect(0,0,1000,745)
 if(back){
 let g=c.createRadialGradient(420,448,1,420,448,546);g.addColorStop(0,'#593343');g.addColorStop(1,'#171424');c.fillStyle=g;c.fillRect(0,0,1000,745)
 }
 if(mode!==2)sakura(c,t,false)
 c.drawImage(vent(mode===2?0:t),0,0,1000,745)
 if(mode===0)souffle(c,t);if(mode!==2)sakura(c,t,true)
 if(photo){let d=Math.min(photo.width,photo.height);c.save();c.translate(412,469);c.transform(.98,.048,0,1,0,0);c.beginPath();c.roundRect(-65,-52.46,130,104.92,7);c.clip();c.drawImage(photo,(photo.width-d)/2,(photo.height-d)/2,d,d,-65,-65,130,130);c.restore()}
}
function frame(ms){
 if(run&&!document.hidden){if(last)t=(t+(ms-last)/1000)%12;$('#seek').value=t;draw(t)}
 last=ms;requestAnimationFrame(frame)
}
function play(on){run=on;last=0;$('#play').textContent=run?'Pause':'Lecture'}
$('#play').onclick=()=>play(!run)
$('#mode').onchange=()=>draw(t)
$('#seek').oninput=e=>{play(false);draw(t=Number(e.target.value))}
$('#size').onclick=()=>$('#size').textContent=$('#stage').classList.toggle('small')?'Agrandir':'Vue miniature'
$('#file').onchange=async e=>{if(!e.target.files[0])return;photo=await createImageBitmap(e.target.files[0]);e.target.value='';$('#reset').hidden=false;draw(t)}
$('#reset').onclick=()=>{photo?.close();photo=null;$('#reset').hidden=true;draw(t)}
document.onvisibilitychange=()=>last=0
Promise.all(imgs.map(i=>i.decode())).then(()=>{play(run);ready=true;draw(t);requestAnimationFrame(frame)})
