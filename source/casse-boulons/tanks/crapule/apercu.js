const TAU=Math.PI*2,{sin,cos}=Math
let seed=71
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const caps=[
 [192,301,-1,167,0,[[181,280],[218,235],[247,231],[294,263],[310,215],[363,239]]],
 [157,397,-1,137,1.3,[[155,358],[199,352],[198,326]]],
 [406,314,1,125,2.1,[[399,302],[413,276],[377,278]]],
 [667,391,1,156,3,[[646,377],[629,343],[665,362]]],
 [510,210,-1,104,.63,[[533,187],[518,186]]],
 [581,190,-1,98,.93,[[594,171]]],
 [717,121,-1,87,1.19,[[731,109]]]]
const dust=[]
caps.forEach(([x,y,side,h,phase],k)=>{
 for(let j=0;j<3;j++)for(let i=0;i<(k===0?20:k<4?12:5);i++){
 let a=rand(),b=rand(),r=rand(),lead=i===0
 dust.push({x:x+side*(a-.6)*21,y:y+b*10,side,h:h*(.66+.48*rand()),start:phase+j*4+rand()*.83,life:2.6+rand()*1.97,drift:(k<4?52:26)*(1.08+rand()),wiggle:12+rand()*24,w:rand()*TAU,r:lead?4.6:r**2*3+.75,col:rand()<.72?'105,255,214':k===3?'209,160,255':'255,186,153',front:i%3===0})
 }
})
function halo(c,x,y,r,col,a){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(.31,'rgba('+col+','+a*.48+')');g.addColorStop(1,'rgba('+col+',0)')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function spores(c,t,front){
 t=t%12;c.save();c.globalCompositeOperation='lighter'
 if(front)for(let [x,y,s,h,p,spots] of caps){
 let v=Math.pow(.5+.5*cos(TAU*(t-p-.12)/4),7)
 halo(c,x,y,h*.34,'79,251,210',v*.42)
 for(let [a,b] of spots)halo(c,a,b,h*.155,'161,252,238',.045+.38*v)
 }
 for(let d of dust){
 if(d.front!==front)continue
 let u=(t-d.start+12)%12/d.life
 if(u>=1)continue
 let z=sin(Math.PI*u),x=d.x+d.side*(d.drift*(1-Math.exp(-7*u))*.82+d.wiggle*z*sin(6*u+d.w)+u*u*27),y=d.y-d.h*(.45*u+.55*u*u)+z*7*cos(d.w+8*u)
 let a=Math.min(1,9*u)*Math.min(1,3*(1-u))*(.79+.21*sin(14*u+d.w)),r=d.r*(.65+.43*z)
 c.globalAlpha=a;halo(c,x,y,r*5.7,d.col,.52);halo(c,x,y,r*2,d.col,.61)
 c.fillStyle='rgba(251,255,222,.95)';c.beginPath();c.ellipse(x,y,r*.77,r, .56*sin(d.w+u*9),0,TAU);c.fill()
 }
 c.restore()
}

const tank=document.createElement('canvas'),m=tank.getContext('2d')
tank.width=1800;tank.height=1341
function respire(t){
 t%=12
 let a=.046*(1-Math.cos(t*Math.PI))
 for(let [start,peak,hold,end,h] of [[.1,.73,.93,2.38,.83],[3.48,4.14,4.38,5.86,1],[6.03,6.42,6.49,7.36,.52],[8.64,9.42,9.67,11.46,.92]]){
 if(t>start&&t<end){
 let u=t<peak?(t-start)/(peak-start):t>hold?(end-t)/(end-hold):1
 a+=(h-a)*(.5-.5*Math.cos(u*Math.PI))
 }}
 let i=Math.min(23,Math.floor(a*24)),f=a*24-i
 if(!tank.init){m.drawImage(imgs[0],0,0);tank.init=true}
 m.save();m.clearRect(396,900,738,360);m.globalAlpha=1-f;m.drawImage(imgs[i+1],396,900)
 m.globalCompositeOperation="lighter";m.globalAlpha=f;m.drawImage(imgs[i+2],396,900);m.restore()
 return tank
}

const $=s=>document.querySelector(s),cv=$('canvas'),ctx=cv.getContext('2d'),imgs=["tank.png", "poses/00.png", "poses/01.png", "poses/02.png", "poses/03.png", "poses/04.png", "poses/05.png", "poses/06.png", "poses/07.png", "poses/08.png", "poses/09.png", "poses/10.png", "poses/11.png", "poses/12.png", "poses/13.png", "poses/14.png", "poses/15.png", "poses/16.png", "poses/17.png", "poses/18.png", "poses/19.png", "poses/20.png", "poses/21.png", "poses/22.png", "poses/23.png", "poses/24.png"].map(src=>{let im=new Image;im.src=src;return im})
let t=0,last=0,ready=false,photo=null,run=!matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(t,back=false){
 let c=ctx,mode=$('#mode').selectedIndex
 c.setTransform(cv.width/1000,0,0,cv.height/745,0,0);c.clearRect(0,0,1000,745)
 if(back){
 let g=c.createRadialGradient(420,448,1,420,448,546);g.addColorStop(0,'#24474a');g.addColorStop(1,'#151429');c.fillStyle=g;c.fillRect(0,0,1000,745)
 }
 if(mode===0)spores(c,t,false)
 c.drawImage(respire(mode===2?0:t),0,0,1000,745)
 if(mode===0)spores(c,t,true)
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
