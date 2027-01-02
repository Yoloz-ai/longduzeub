// Débris célestes G2. Coordonnées exprimées sur un cadre 1000 x 745.
const TAU=Math.PI*2,{sin,cos}=Math
function filaments(c,time,front,stars=true){
 const p=TAU*((time%12+12)%12)/12
 c.save()
 if(front){
  c.beginPath();c.rect(-50,-50,1100,845);c.moveTo(500,479);c.ellipse(406,479,94,96,0,0,TAU);c.clip('evenodd')
 }
 const soft=t=>Math.max(0,Math.min(1,t))
 const paths=[
  [368,93, .108,2,0.64,'#ff9947',1.95,2],
  [350,105,-.229,3,2.88,'#ffbb7a',1.41,1],
  [379,75,.215,2,4.27,'#ff6385',1.29,1],
  [326,68,-.105,1,1.63,'#ffcf89',.90,1]
 ]
 function spark(x,y,r,hue,a){
  c.save();c.translate(x,y)
  let halo=c.createRadialGradient(0,0,0,0,0,r*2.35)
  halo.addColorStop(0,hue+'bb');halo.addColorStop(.35,hue+'42');halo.addColorStop(1,hue+'00')
  c.globalAlpha=a;c.fillStyle=halo;c.fillRect(-2.4*r,-2.4*r,4.8*r,4.8*r)
  c.beginPath();c.moveTo(0,-r)
  for(const [u,v] of [[.62,0],[0,1],[-.62,0],[0,-1]])c.quadraticCurveTo(0,0,u*r,v*r)
  c.fillStyle='#ffedbd';c.fill()
  c.fillStyle='#fff9e6';c.beginPath();c.arc(0,0,.197*r,0,TAU);c.fill();c.restore()
 }
 paths.forEach(([rx,ry,slope,speed,start,color,w,count],k)=>{
  function point(t){
   const depth=sin(t),r=rx+12*cos(t*3-p+k)
   let x=r*cos(t),y=441+depth*ry+slope*x+14*sin(2*t-2*p+k)+9*sin(p+k)
   return [448+x,y,depth]
  }
  let head=start+p*speed+.105*sin(p*2+k)
  for(let j=0;j<count;j++){
   let angle=head+TAU*j/count
   let length=count===2?2.36:3.88
   let N=96
   for(let i=0;i<N;i++){
    let f=i/N,t=angle-length+length*f
    let [x,y,z]=point(t)
    if((z>=0)!==front)continue
    let [X,Y]=point(t+length/N)
    let weight=Math.pow(f,1.34)*(.63+.37*Math.abs(z))
    let op=(front?.93:.64)*(.21+.79*weight)
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineCap='round'
    c.strokeStyle=color;c.globalAlpha=op*.195;c.lineWidth=5*w;c.stroke()
    c.globalAlpha=op;c.lineWidth=.83+weight*w*1.13;c.stroke()
    if(f>.72){c.globalAlpha=op*(f-.72)*2.5;c.strokeStyle='#ffedbb';c.lineWidth=1.16;c.stroke()}
   }
   if(stars){
    let [x,y,z]=point(angle)
    if((z>=0)===front)spark(x,y,(k===3?8:13)*(1+.155*cos(7*p+k))*(.8+.2*Math.abs(z)),color,1)
    for(let i=0;i<13;i++){
     let u=(i+1)/14,t=angle-.89*u-.03*sin(p*4+i)
     let [x,y,z]=point(t)
     if((z>=0)!==front)continue
     c.fillStyle=i%3?'#ffe3a7':color;c.globalAlpha=(1-u)*.93
     c.beginPath();c.arc(x+5*sin(71*i+k),y+(3+12*u)*sin(i*112+p*2),1.2+1.23*(1-u),0,TAU);c.fill()
    }
   }
  }
 })
 if(stars)for(let i=0;i<46;i++){
  const t=i*2.4+p, z=sin(t)
  if((z>=0)!==front)continue
  let x=448+(271+92*sin(i*7.9))*cos(t),y=442+z*104+72*sin(i*13.9)+6*cos(3*p+i)
  let a=.53+.42*sin(p*(3+i%5)+i*33)
  if(i%6===0)spark(x,y,5+5*a,'#ffa64c',a)
  else{c.globalAlpha=a;c.fillStyle='#ffcb85';c.beginPath();c.arc(x,y,.86+1.46*a,0,TAU);c.fill()}
 }
 c.restore()
}


const $=s=>document.querySelector(s),cv=$('canvas'),ctx=cv.getContext('2d'),imgs=["tank.png", "precedent.png"].map(src=>{let im=new Image;im.src=src;return im})
let t=0,last=0,ready=false,photo=null,run=!matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(t,back=false){
 let c=ctx,mode=$('#mode').selectedIndex
 c.setTransform(cv.width/1000,0,0,cv.height/745,0,0);c.clearRect(0,0,1000,745)
 if(back){
 let g=c.createRadialGradient(420,448,1,420,448,546);g.addColorStop(0,'#522e47');g.addColorStop(1,'#15182c');c.fillStyle=g;c.fillRect(0,0,1000,745)
 }
 if(mode!==2)filaments(c,t,false,mode===0)
 c.drawImage(imgs[mode===2?1:0],0,0,1000,745)
 if(mode!==2)filaments(c,t,true,mode===0)
 if(photo){let d=Math.min(photo.width,photo.height);c.save();c.beginPath();c.ellipse(406,479,71,72,0,0,TAU);c.clip();c.drawImage(photo,(photo.width-d)/2,(photo.height-d)/2,d,d,334,407,144,144);c.restore()}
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
