let seed=4721
const rand=()=>((seed=seed*16807%2147483647)/2147483647),{sin,cos,PI,exp}=Math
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
 im.data.set([165,227,255,255*Math.max(0,1-r*r)**2*Math.max(0,(q-.26)*2.1)],i*4)
 }
 ctx.putImageData(im,0,0);return el
})
let flakes=Array.from({length:68},(_,i)=>[rand()*1.37,rand(),rand(),rand(),rand(),rand()])
function givre(c,t){
 t%=12
 c.save();c.globalCompositeOperation='lighter'
 function light(x,y,r,a){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(118,228,255,1)');g.addColorStop(.38,'rgba(42,177,255,.52)');g.addColorStop(1,'rgba(3,110,255,0)')
 c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 for(let start of [0,6.42]){
 let s=(t-start+12)%12
 let pulse=(p,b)=>exp(-(((s-p)/b)**2))
 let a=pulse(.91,.42)
 light(418,323,83,.68*a)
 c.strokeStyle='#a1faff';c.lineJoin='round';c.lineCap='round'
 function rune(p,b){
 c.globalAlpha=b;c.lineWidth=5;c.shadowBlur=14;c.shadowColor='#36dfff'
 c.beginPath();for(let [x,y] of p)c.lineTo(x,y);c.stroke();c.shadowBlur=0
 }
 rune([[417,297],[417,352],[417,338],[403,321],[418,304],[433,322],[418,338]],a)
 ;[[604,255],[641,237],[677,222],[713,204]].forEach(([x,y],i)=>{
 let b=pulse(1.37+i*.19,.237)
 light(x,y,45,.8*b);rune([[x-10,y-4],[x+5,y+8],[x+7,y-11]],b)
 })
 let e=pulse(2.48,.67)
 light(794,139,92,.42*e);light(852,135,81,.57*e)
 for(let [x,y] of [[793,100],[819,181],[871,211],[550,227],[590,300]])light(x,y,50,pulse(x>700?2.16:1.28,.45)*.38)
 for(let i=0;i<flakes.length;i++){
 let [delay,b,d,h,k,j]=flakes[i],mist=i<27
 let u=(s-1.96-delay)/(mist?1.58+.58*b:1.24+1.57*b)
 if(u<=0||u>=1)continue
 let m=1-exp(-3.5*u),strength=sin(PI*Math.min(1,u*2)*.5)*(1-u)**1.28
 let x=852+(.5-d)*21+m*(68+47*h)+u*16+sin(7*u+6*j)*u*24
 let y=135+(d-.5)*68-m*42+(mist?(-50+83*k):(-125+330*k))*u*u+sin(j*6+6*u)*u*21
 strength*=Math.min(1,(1000-x)/43,y/38)
 if(strength<=0)continue
 if(mist){
 let w=33+u*(118+h*51)
 c.save();c.translate(x,y);c.rotate(k*6+u*(j-.5)*4);c.globalAlpha=.34*strength;c.drawImage(cloud[i%6],-w/2,-w*.46,w,w*.92);c.restore()
 }else{
 let r=(i%7===0?4.7:1+2*j)*(.69+.31*sin(u*13+d*6))
 light(x,y,r*4,strength*.52)
 c.save();c.translate(x,y);c.rotate(u*3+j*3);c.globalAlpha=Math.min(1,strength*2);c.fillStyle='#cef7ff'
 c.beginPath();c.moveTo(0,-r*1.6);c.lineTo(r*.62,0);c.lineTo(0,r*1.6);c.lineTo(-r*.62,0);c.fill();c.restore()
 }
 }
 }
 c.restore()
}

const $=s=>document.querySelector(s),cv=$('canvas'),ctx=cv.getContext('2d'),imgs=["tank.png"].map(src=>{let im=new Image;im.src=src;return im})
let t=0,last=0,ready=false,photo=null,run=!matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(t,back=false){
 let c=ctx,mode=$('#mode').selectedIndex
 c.setTransform(cv.width/1000,0,0,cv.height/745,0,0);c.clearRect(0,0,1000,745)
 if(back){
 let g=c.createRadialGradient(420,448,1,420,448,546);g.addColorStop(0,'#293d59');g.addColorStop(1,'#111325');c.fillStyle=g;c.fillRect(0,0,1000,745)
 }
 
 c.drawImage(imgs[0],0,0,1000,745)
 if(mode===0)givre(c,t)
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
