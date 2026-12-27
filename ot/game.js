
const el=document.querySelector('canvas'),c=el.getContext('2d'),pics=['assets/000.png','assets/001.png'].map(src=>{let a=new Image;a.src=src;return a})
c.imageSmoothingEnabled=false
const dailyWages=[500,800,1200,1500,2000]
const ink='#101932',navy='#203353',white='#fff6d9',gold='#ffcf41',mint='#6bf3bd',red='#ff7064',steel='#a6c3ce',wood='#c5783e',jobs=['Postmann','Bilmekaniker','Brønnborer','Tokle Eiendomsdrift AS','Lastebilsjåfør'],steps=['Grunnmur','Kledning','Tak','Vinduer','Innredning'],prices=[450,700,850,600,900],parts=['Dynamo','Bremser','Starter'],colors=['#f9e8c9','#756158','#d84343','#2c9290','#436cc4','#f6ac36','#fd8caf','#474657'],key='ot.knarvik.v1'
let s={money:1000,job:0,level:0,stock:false,car:1,home:0,hp:3,shifts:0,up:[],spares:[0,0,0],b:0,clock:0,lk:0,pc:0,online:false,order:-1,bills:[],serial:100,ready:false},failed=false
Object.assign(s,{cargo:[],drops:[],bag:'',installed:[],leak:false,trips:0,hitch:false,first:true})
let unreadableSave=false
try{
  const raw=localStorage.getItem(key)
  if(raw!==null){
    const data=JSON.parse(raw)
    if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Ugyldig lagring')
    Object.assign(s,data)
  }
}catch{unreadableSave=true}
if(!Number.isInteger(s.home)||!colors[s.home])s.home=0
if(!Number.isInteger(s.car)||!colors[s.car])s.car=1
if(!s.ownsScania){
  s.truck=false
  if(s.job===4){
    s.job=0
    if(s.duty)s.duty.job=0
    s.jobDay=0
  }
}
let mode=s.ready?'world':'setup',inside=true,phone='',buttons=[],t=0,x=355,y=480,v=0,face=1,walk=0,keys={},m={},mx=0,my=0,down=false,note='',until=0,ac,cam=0,paused=false
let resetting=false,newGamePrompt=false,fadeTime=0
function resetGame(){if(!paused&&(!s.fuseMounted||mode!=='rest'||s.lives!==0||phone))return;newGamePrompt=true;buttons=[];down=false;keys={}}
function restartScreen(dt){
 buttons=[];R(0,0,960,540,'#060f21d9')
 if(resetting){
 fadeTime+=dt
 let u=Math.min(1,fadeTime/1.8)
 if(fadeTime<.65){home();R(0,0,960,540,'rgba(0,0,0,'+Math.min(1,fadeTime*3)+')');return}background();R(0,0,960,540,'rgba(5,12,38,'+(.94-u*.85)+')')
 D(640,374-u*243,36,gold)
 trailer(82,421,1.06,colors[s.home]);van(553,420,1.08,colors[s.car])
 pill(282,54,396,62,ink);T('En ny dag i Knarvik',480,86,24,white)
 R(0,0,960,540,'rgba(0,0,0,'+clamp((fadeTime-1.45)*2,0,1)+')')
 if(fadeTime>=2){
 try{localStorage.removeItem(key);location.reload()}
 catch{resetting=newGamePrompt=false;fadeTime=0;say('Nettleseren blokkerer sletting')}}
 return}
 pill(161,135,638,265,navy,20)
 T('Starte helt på nytt?',480,193,30,white)
 T('Du mister all fremgang i denne lagringen.',480,251,19,gold)
 btn(199,306,257,59,'Avbryt',()=>newGamePrompt=false,mint)
 btn(479,306,280,59,'Slett og start på nytt',()=>{resetting=true;fadeTime=0},'#a22d44')
}
function save(){if(resetting||unreadableSave)return;if(s.fuelDebt && s.money>0){let n=Math.min(s.money,s.fuelDebt);s.money-=n;s.fuelDebt-=n;say('Nødfylling • '+n+' kr trukket')}try{localStorage.setItem(key,JSON.stringify(s));failed=false}catch{failed=true}}
function beep(f=560,d=.09){if(s.silent)return;try{ac??=new AudioContext;ac.resume();let o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.value=.035;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)}catch{}}
function say(a){note=a;until=t+2.5;beep(740)}
const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)},box=(x,y,w,h,k=navy,b=ink,n=4)=>{R(x,y,w,h,b);R(x+n,y+n,w-n*2,h-n*2,k)},T=(a,x,y,z=20,k=white,align='center',max=940)=>{c.fillStyle=k;c.font='bold '+z+'px Consolas,monospace';c.textAlign=align;c.textBaseline='middle';c.fillText(a,x,y,max)},D=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()},hit=(x,y,w,h)=>mx>=x&&mx<x+w&&my>=y&&my<y+h,clamp=(a,l,h)=>Math.max(l,Math.min(h,a))
function btn(x,y,w,h,a,f,k=navy,z=18){box(x,y,w,h,k,hit(x,y,w,h)?white:ink,3);R(x+4,y+3,w-8,3,'#ffffff40');T(a,x+w/2,y+h/2+2,z,[gold,mint,white].includes(k)?ink:white,'center',w-12);buttons.push([x,y,w,h,f])}
function local(x,y,z,f){c.save();c.translate(Math.round(x),Math.round(y));c.scale(z,z);f();c.restore()}
function wheel(x,y,r){for(let [a,b] of [[1,ink],[.83,'#303344'],[.63,steel],[.48,'#65718b'],[.24,white]])D(x,y,r*a,b);for(let i=0;i<8;i++)D(x+Math.sin(i*.785)*r*.43,y+Math.cos(i*.785)*r*.43,r*.085,white)}
function background(n=0){R(0,0,960,540,navy);if(pics[n].naturalWidth)c.drawImage(pics[n],0,0,960,540)}
function setup(){background();trailer(40,421,1.08,colors[s.home]);van(602,421,1.12,colors[s.car]);ot(482,421,3)
for(let [j,k] of [[9,ink],[4,ink],[0,gold]]){c.lineWidth=10;c.strokeStyle=ink;c.font='1000 68px Consolas,monospace';c.textAlign='center';c.textBaseline='middle';c.strokeText('ØT SITT LIV',480,66+j);T('ØT SITT LIV',480,66+j,68,k)}
for(let [i,id,a] of [[22,'home','Campingvogn'],[600,'car','Mercedes']]){box(i,438,338,92);T(a,i+169,461);colors.forEach((k,j)=>{let l=i+12+j*40;btn(l,480,36,37,'',()=>s[id]=j,k);if(s[id]==j){D(l+18,498,9,ink);D(l+18,498,5,white)}})}
btn(375,454,210,61,'Start livet  ›',()=>{s.ready=true;mode='world';save()},gold,22)}

const fault=()=>s.broken??0,apps=['NAV.no','FINN.no','Kontakter','Biltema','Butikker','Utstyr','Huset','Garasje','Internett']
function purchase(cost,f){if(s.money<cost)return say('Mangler '+(cost-s.money)+' kr');s.money-=cost;f();save();say('Kjøpt for '+cost+' kr')}

if(!s.migrated){s.fixed=s.pc?3:Math.min(3,s.level);s.migrated=true;if(s.stock)s.cargo.push(['Takplater','Isolasjon','Ytterdør'][s.fixed]||'Matpose');save()}
let room=false,pace=0,panel='',trip={},task={},tile={},sky=new Image
sky.src='assets/002.png'
// Sprites are already cut out, including transparency and vehicle colours.
// No canvas readback is required on the player's device.
const spriteLoads=new Map()
function loadSprite(name,priority='low'){
  const img=new Image()
  img.fetchPriority=priority
  const path='sprites/'+name+'.png'
  const ready=new Promise(resolve=>{
    let attempts=0
    img.onload=()=>resolve(true)
    img.onerror=()=>{
      if(++attempts<3)setTimeout(()=>img.src=path+'?retry='+attempts,attempts*450)
      else resolve(false)
    }
    img.src=path
  })
  spriteLoads.set(img,ready)
  return img
}
const playerSprite=loadSprite('post2','high')
const carColors=colors.concat('#ffd219','#358daa','#e2a338','#347ca0')
for(const [i,palette,name,selected] of [[0,carColors,'car',s.car],[1,colors,'camper',s.home]]){
  palette.forEach((col,j)=>tile[i+'-'+col]=loadSprite(name+j,j===selected?'high':'auto'))
}
tile['2-undefined']=loadSprite('kia0')
function sprite(i,l,b,w,h,col){
  const image=tile[i+'-'+col]||tile[i+'-'+colors[0]]
  if(image?.naturalWidth)c.drawImage(image,l,b-h,w,h)
}
function rims(i,l,b,z,col,d){
let q=tile[i+'-'+col];if(!q)return
let k=i?349/739:306*z/858,h=i?152/322:126*z/328,r=i?54:51
for(let x of i?[122,590]:[171,702]){
let y=i?263:266
local(l+x*k,b-(q.height-y)*h,1,()=>{c.scale(k,h);c.rotate(d/(k*60));c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();c.drawImage(q,-x,-y);R(-3,-r+1,6,5,'#cdc4ac')})
}}
function van(l,b,z,col,d){sprite(0,l,b,306*z,126*z,col);if(d!=null)rims(0,l,b,z,col,d);if(col===colors[s.car]){lights(l,b,z);kVan(l,b,z)}}
function trailer(l,b,z,col){sprite(1,l,b,348*z,160*z,col);kTrailer(l,b,z)}
function limb(a,b,angle,leg){local(a,b,1,()=>{c.rotate(angle)
box(-4,-2,9,leg?19:16,leg?'#334266':'#dfff16',ink,1);R(-3,5,7,2,steel);R(-3,8,7,1,white)
if(leg){box(-4,13,12,6,'#303044',ink,1);R(-2,14,5,1,steel);R(-3,1,5,3,navy)}
else box(-3,11,7,6,'#f4a16c',ink,1)})}

const mailTiles=Array.from({length:12},(_,i)=>i===2?playerSprite:loadSprite('post'+i))
function postalArt(i,x,y,w){let q=mailTiles[i];if(q)c.drawImage(q,x-w/2,y-w*q.height/(2*q.width),w,w*q.height/q.width)}
function person(i,x,y,h){let q=mailTiles[2+i];if(q){let w=h*q.width/q.height;c.drawImage(q,x-w/2,y-h+Math.sin(t*2+i)*1.2,w,h)}}
const postMark=new Image()
postMark.src='assets/998.png'
function postLogo(x,y,h,symbol=false){
  if(!postMark.naturalWidth)return
  c.save()
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  if(symbol)c.drawImage(postMark,361,76,478,478,x-h/2,y-h/2,h,h)
  else c.drawImage(postMark,338,54,524,692,x-h*.379,y-h*.5,h*.758,h)
  c.restore()
}
function postVan(l,b,w,d=0){let q=mailTiles[0];if(!q)return
local(l,b,w/643,()=>{c.drawImage(q,0,-309);postLogo(201,-138,58);if(d)for(let x of [103,501])local(x,-52,1,()=>{c.rotate(d/(w/643*50));c.beginPath();c.arc(0,0,40,0,7);c.clip();c.drawImage(q,-x,-257)})})}
// Pose coordinates are measured in source pixels from the soles.
const pose={cycle:.25,speed:0,run:0,amount:0,jump:0,land:0,wasUp:false,space:'',step:148}
const ease11=u=>u*u*(3-2*u)
function trackPose(dx,dt,z,air){
if(!dt)return
let p=pose,space=mode+':'+z
if(space!==p.space)Object.assign(p,{cycle:.25,amount:0,space,run:0,jump:0,land:0,wasUp:false})
let speed=Math.abs(dx)/dt,scale=z*54/365
if(speed>12)face=Math.sign(dx)
p.speed=speed
let target=clamp((speed-258)/100,0,1)
p.run+=(target-p.run)*Math.min(1,dt*10)
p.amount=clamp(p.amount+(speed>14?1:-1)*dt*8,0,1)
p.step=clamp(65/scale,116,138)+p.run*45
if(!air){
if(p.wasUp){p.land=.19;p.cycle=.04;p.jump=0}
else p.land=Math.max(0,p.land-dt)
p.cycle=(p.cycle+Math.abs(dx)/(2*p.step*scale))%1
}
p.jump=clamp(p.jump+(air?1:-1)*dt*(air?9:15),0,1)
p.wasUp=air}
function foot11(j,p){
let f=(p.cycle+(j>0?.5:0))%1,duty=.5-p.run*.114,w=p.step*duty
let xx=w-f*p.step*2,yy=0,roll=0
if(f>duty){
let q=(f-duty)/(1-duty),h=Math.sin(Math.PI*q)
xx=w*(2*ease11(q)-1)-2*p.step*(1-duty)*q*(1-q)*(1-2*q)
yy=h*h*(31+29*p.run)*(1.32-.64*q)
roll=h*h*(.42+.66*p.run)*(1.7-2*q)}
let blend=p.amount,jump=p.jump,ascent=clamp((260-v)/700,0,1)
let footX=j*(29-15*blend)+xx*blend,footY=yy*blend
if(jump){footX+=(j*(42+13*ascent)-footX)*jump
footY+=(15+(j>0?37*ascent:25*(1-ascent))-footY)*jump
roll+=(j<0?.62:.08)*jump}
return {x:footX,y:-26-footY,a:roll*Math.max(blend,jump),j}}
function link11(x,y,u,b,width,base,light){
c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,b)
for(let [w,k] of [[width+7,'#0c0d1b'],[width,base],[width*.67,light]]){c.lineWidth=w;c.strokeStyle=k;c.stroke()}}
function leg11(q,p,hip){
let {x,y,a,j}=p,back=j>0,hx=j*17,hy=hip
let angle=Math.atan2(y-hy,x-hx),d=Math.hypot(x-hx,y-hy)
let bend=Math.sqrt(Math.max(0,65*65-d*d*.25)+6)
let kx=(hx+x)*.5+Math.sin(angle)*bend,ky=(hy+y)*.5-Math.cos(angle)*bend
let dark=back?'#161e32':'#202943',blue=back?'#242e49':'#334264'
link11(hx,hy,kx,ky,37,dark,blue)
local(hx,hy,1,()=>{c.rotate(Math.atan2(hx-kx,ky-hy))
if(!back){box(-24,11,35,32,'#2e3955','#101326',3);R(-21,15,29,8,'#47577b');R(-21,23,29,3,ink);R(-15,27,3,11,'#47577b');R(1,17,4,4,steel)}})
link11(kx,ky,x,y,32,dark,blue)
D(kx,ky,17,dark);R(kx-9,ky-9,18,4,blue)
local(x,y,1,()=>{c.rotate(Math.atan2(kx-x,y-ky))
box(-20,-36,40,32,'#d7ce21','#111528',3);R(-17,-32,34,6,'#fff852');R(-17,-25,34,10,'#9096a5');R(-11,-25,23,8,'#e6e1d9');R(-12,-14,24,6,'#f1e62a')})
local(x,y,1,()=>{c.rotate(a)
pill(-17,-6,33,26,'#141729',5)
c.drawImage(q,79,328,64,32,-19,-6,64,32)
if(back){pill(-17,7,56,17,'#09102442',6)}})}
function arm11(j,swing,run,carry,air){
let back=j>0,sx=back?40:-38,sy=128
let a=j*swing*(.58+.25*run)+(back?-.15:.14)
let elbowX=sx+Math.sin(a)*49,elbowY=sy+Math.cos(a)*49
let bend=a+.26+run*.63+air*.6
let handX=elbowX+Math.sin(bend)*45,handY=elbowY+Math.cos(bend)*45
let relax=1-clamp(pose.amount+air,0,1)
elbowX+=((back?50:-51)-elbowX)*relax;elbowY+=(169-elbowY)*relax
handX+=((back?42:-28)-handX)*relax;handY+=(194-handY)*relax
if(carry){elbowX=back?64:-38;elbowY=185;handX=back?98:26;handY=208}
let shade=back?'#a09b1d':'#d0b712',yellow=back?'#d1bc25':'#fff531'
link11(sx,sy,elbowX,elbowY,31,shade,yellow)
local(sx,sy,1,()=>{c.rotate(Math.atan2(sx-elbowX,elbowY-sy));R(-16,20,32,12,'#91959e');R(-10,20,20,10,'#e5e2d4')})
link11(elbowX,elbowY,handX,handY,26,shade,yellow)
local(handX,handY,1,()=>{c.rotate(Math.atan2(elbowX-handX,handY-elbowY))
R(-14,-31,28,10,'#aaaeb8');R(-8,-31,17,8,'#eeece0')
pill(-15,-12,30,19,'#15172a',5);pill(-12,1,25,25,'#15111c',9);pill(-9,4,19,18,'#d88b52',7);R(-6,5,14,10,'#ffbf80')})}
function ot(l,b,z){
let carry=mode=='world'?s.bag:mode=='mall'||mode=='shop'?s.paid[0]||(mode=='shop'&&cart.length?goods[trip.shop][cart[0]]:''):'',q=playerSprite
let p=pose,scale=z*54/365,air=p.jump,move=p.amount,run=p.run
let feet=[foot11(1,p),foot11(-1,p)]
let compress=Math.sin(Math.PI*p.land/.19)*19
let hip=-154+compress+move*(12+(2.3+run*2)*Math.cos(4*Math.PI*p.cycle))+air*6
for(let f of feet){let dx=f.x-17*f.j;hip=Math.max(hip,f.y-Math.sqrt(Math.max(1,138*138-dx*dx)))}
let swing=move*Math.cos(2*Math.PI*p.cycle)*(1-air)+air*.55
let floor=mode=='world'?floorY():b
local(l,floor,1,()=>{let w=scale*94*clamp(1-(floor-b)/215,.4,1);c.beginPath();c.ellipse(0,0,w,4,0,0,7);c.fillStyle='#0c172c55';c.fill()})
local(l,b,scale,()=>{
c.scale(face,1)
for(let f of feet)leg11(q,f,hip)
local(0,hip,1,()=>{
c.rotate((run*.105+.025)*move+compress*.004+(carry?.042:0))
c.translate(0,-215)
let sipNow=mode=='world'&&sipEnd>t,active=move>.035||carry||air||compress||sipNow
if(active)arm11(1,swing,run,carry,air)
c.save()
if(active){c.beginPath();for(let [u,h] of [[-74,0],[74,0],[74,103],[41,105],[48,190],[47,224],[-37,224],[-37,145],[-44,108],[-74,95]])c.lineTo(u,h);c.closePath();c.clip()}
if(mode==='accident'){
  const time=accident.time
  const shake=Math.sin(time*8)*clamp((time-.4)*3,0,1)*clamp(3.8-time,0,1)
  c.drawImage(q,0,92,148,133,-74,92,148,133)
  c.save();c.translate(0,94);c.rotate(.14+shake*.135)
  c.translate(shake*12,Math.abs(shake)*4)
  c.drawImage(q,0,0,148,96,-74,-94,148,96)
  R(-2,-27,30,12,'#b77042')
  R(1,-26,25,10,'#e69964')
  R(4,-25,19,4,'#562c22')
  R(1,-22,5,4,'#562c22');R(22,-22,5,4,'#562c22')
  R(-6,-47,13,4,'#713d25');R(19,-47,10,4,'#713d25')
  c.restore()
}else c.drawImage(q,0,0,148,225,-74,0,148,225)
if(mode!=='accident'&&t%4.4>4.26){R(-6,47,12,11,'#efaa70');R(19,47,9,11,'#f2b782');R(-5,52,11,3,'#643522');R(19,52,8,3,'#643522')}
c.restore()
if(active){
pill(-37,197,84,29,'#121526',7);R(-33,203,76,18,'#27334c');R(-30,205,68,3,'#38486a');R(6,204,4,17,ink);R(-36,197,82,6,'#111226');R(12,196,17,7,'#687087')
}
if(sipNow)local(49,176,1,()=>{c.rotate(-1.9*Math.sin((sipEnd-t)/1.35*Math.PI));bottle(sip,0,-32,1.55)})
else if(carry){if(heldLK()&&mode=='world')local(68,222,1.92,()=>drawGift(gifts.indexOf(carry),0,0));else if(isBottle(carry))bottle(carry,62,192,1.58);else if(carry===fuseName)cabinet(72,184,.42);else if(auto.includes(carry))carArt(carry,76,190,156);else postalArt(10,76,190,126)}
if(active)arm11(-1,swing,run,carry||sipNow,air)
if(mode=='world'&&smokeEnd>t){R(21,79,41,6,ink);R(22,79,13,5,'#dc964a');R(35,79,23,5,white);R(58,79,5,5,'#ff5639')
for(let j=0;j<6;j++){let f=((smokeEnd-t)*.68+j/6)%1;D(63+20*(1-f)+8*Math.sin(8*f+t*5),78-96*(1-f),4+10*(1-f),'rgba(239,247,255,'+(.8*f)+')')}}
})})}


const jula=new Image();jula.src='assets/005.png'
const gearNames=['Håndskanner','Muttertrekker','Hydraulikkpumpe','Kappsag']
const advantages=['Post • dobbelt så rask skanning','Verksted • doblet bolttempo','Riggen • raskere mating','Tokle Eiendomsdrift AS • dobbelt så rask saging']
const fx=['assets/006.wav','assets/007.wav','assets/008.wav','assets/009.wav','assets/010.wav'].map((source,i)=>{
let sound=new Audio(source)
sound.volume=[.37,.54,.55,.47,.55][i];sound.loop=i!=4;return sound})
let sounding=-1,noise=-1
function snap(){if(s.silent)return;fx[4].currentTime=0;fx[4].play().catch(()=>{})}
function soundFrame(){
if(mode=='travel'&&trip.on&&trip.gear){noise=0;fx[0].playbackRate=.75+trip.vel/720}

if(mode=='extra'&&scene=='drive'&&Math.abs(g.speed)>2||mode=='nafRide'){noise=0;fx[0].playbackRate=.85}
if(paused||s.silent||document.hidden)noise=-1
motor.muted=!!s.silent||paused||document.hidden
if(sounding!==noise){
if(sounding>=0){fx[sounding].pause();fx[sounding].currentTime=0}
sounding=noise
if(noise>=0)fx[noise].play().catch(()=>{sounding=-1})}
noise=-1}
function julaTool(i,l){
local(l,358,1,()=>{
if(i===1)local(39,-5,.67,()=>tool(0,0))
if(i===0){box(-13,-1,26,39,navy);box(-43,-23,78,34,gold);R(22,-17,10,22,red);R(-32,-15,30,12,ink)}
if(i===2){box(-50,-12,100,46,'#ed8729');box(-36,-27,44,25,steel);for(let k=0;k<4;k++)R(-39+12*k,-4,6,27,navy);D(27,9,18,ink);D(27,9,12,white);R(25,0,3,11,red)}
if(i===3){box(-53,24,106,12,navy);D(0,0,32,ink);D(0,0,27,steel);D(0,0,6,ink);box(-37,-29,77,22,red)}
})}
function unloadTools(){let active=[]
for(let item of s.paid){let i=gearNames.indexOf(item);if(houseTools.includes(item)){s.houseKit[houseTools.indexOf(item)]=true;active.push(item)}else if(i<0)s.cargo.push(item);else{s.up[i]=true;active.push(item)}}
s.paid=[];save();say(active.length?'Utstyr klart • '+active.join(' + '):'Lastet i '+(s.hitch?'hengeren':'bilen'))}
function needsHelp(){return s.first||!s.hp||s.leak||s.roadFault}
let naf={}
function callNAF(row,info){
if(!needsHelp()){info(1,'Bilen er i orden, ØT!');row(5,'Legg på',()=>phone=apps[2]);return}
info(0,'Reparasjon og skyss • 300 kr')
row(1,'Hjem til campingvogna',()=>rescue(-3),mint)
row(2,'Knarvik Senter',()=>rescue(4))
row(3,'På jobb • '+jobs[s.job],()=>rescue(-1))
if(s.order>=0&&(s.order!==0||s.license))row(4,'Til Jakob',()=>rescue(-2))
row(5,'Legg på',()=>phone=apps[2])}
function rescue(dest){if(mode==='shop')return say('Gå ut av butikken før du ber om skyss');if(!allowedTrip(dest))return;if(dest==-1&&needsTrailer(s.job))return trailerNotice();if(s.duty&&(!s.duty.answered||dest==-2))return say('Svar og dra på jobb først');
if(!needsHelp())return
if(s.money<300)return say('NAF • Du mangler '+(300-s.money)+' kr')
if(s.paid.length)return say('Last de betalte varene i bilen først')
s.money-=300;s.wear.fill(100);s.first=false;s.hp=3;s.roadFault=false;s.leak=false;s.safeTrip=true;s.repairs=(s.repairs||0)+1
s.plaza=dest==4?180:0;save();phone=panel='';inside=room=false;x=697;y=420;v=pace=0;mode='nafRide';naf={dest,time:0}}
function nafRide(dt){
naf.time+=dt;let u=clamp((naf.time-1.2)/2.6,0,1),l=340+u*u*900
background();R(0,396,960,46,'#435064')
van(l-274,415,.89,colors[s.car],l-340);R(l-6,390,44,5,steel)
van(l+25,415,1.12,'#ffd219',l-340);box(l+99,341,124,39,gold);T('NAF',l+161,362,26,ink)
R(l+149,268,64,12,Math.floor(t*7)%2?gold:red)
box(84,53,792,103);T('NAF • Bilen er reparert!',480,86,26,gold)
T('Betalt 300 kr   /   Til '+(naf.dest==4?'Knarvik Senter':naf.dest==-3?'campingvogna':naf.dest==-1?jobs[s.job]:'Jakob'),480,126,19)
if(u>=1){advanceTime(travelCost(naf.dest)/1.2);if(naf.dest==4)mallEnter();else if(naf.dest==-1)shiftStart(s.job);else if(naf.dest==-2){if(s.order)openScene('crane');else if(s.hitch)openScene('drive');else beginHook('jakob')}else mode='world'}}
const hydraulicLabels=['P • Trykk','T • Retur','A • Løft','B • Senk','L • Lekkasje'],hoseColors=['#ff6557','#5db5ff','#ffcb3c','#7de19a','#d5a1ff']
function hoseY(i){return 167+i*70}
function grabHose(){
let a=task
for(let i=0;i<5;i++)if(!a.linked[i]&&hit(178,hoseY(i)-29,110,58)){a.active=i;a.drag=true;a.x=236;a.y=hoseY(i);a.vx=a.vy=0;return}}
function releaseHose(){
let a=task,i=a.active
if(i==null)return
if(Math.hypot(mx-727,my-hoseY(a.ports.indexOf(i)))<40){a.linked[i]=true;a.n++;snap()}
else if(mx>660)jobError('Feil port • se etter '+hydraulicLabels[i])
a.active=null;a.drag=false}
function manifold(dt){
let a=task
a.linked??=Array(5).fill(false);a.ports??=shuffle([2,0,4,1,3])
if(a.drag)spring(a,dt,479)
box(17,105,926,420,'#172c40',ink,5)
box(30,116,254,381,'#304964',steel)
box(672,116,255,381,'#304964',steel)
for(let l of [44,269,687,912])for(let b of [128,485]){D(l,b,6,ink);R(l-3,b-1,6,2,steel)}
for(let j=0;j<5;j++){
let h=hoseY(j),i=a.ports[j],active=a.active===i
box(44,h-26,211,52,ink);T(hydraulicLabels[j],56,h,16,hoseColors[j],'left',116)
D(190,h,18,steel);D(190,h,12,ink)
box(704,h-26,207,52,active?'#215873':ink,active?white:ink,3)
T(hydraulicLabels[i],780,h,17,hoseColors[i],'left',122)
D(727,h,active?32:25,active?white:steel);D(727,h,21,hoseColors[i]);D(727,h,15,ink);T(hydraulicLabels[i][0],727,h,20,white)
if(active&&Math.hypot(mx-727,my-h)<40){T('SLIPP',607,h,18,mint)}
if(a.linked[i])T('✓',762,h,18,mint)}
function wire(i){
let h=hoseY(i),end=hoseY(a.ports.indexOf(i)),held=a.active===i
let l=held?a.x:a.linked[i]?727:242,b=held?a.y:a.linked[i]?end:h
for(let [width,color] of [[20,ink],[11,hoseColors[i]],[3,'#ffffff66']]){
c.beginPath();c.moveTo(190,h);c.bezierCurveTo(395,h+46,485,b+36,l,b);if(!held&&!a.linked[i]){c.beginPath();c.moveTo(190,h);c.lineTo(l,b)}c.strokeStyle=color;c.lineWidth=width;c.stroke()}
box(l-27,b-16,54,32,hoseColors[i],ink,3);R(l-21,b-13,6,26,steel);R(l+16,b-13,6,26,steel);T(hydraulicLabels[i][0],l,b+1,19,ink)}
for(let i=0;i<5;i++)if(a.active!==i)wire(i)
if(a.active!=null)wire(a.active)
if(a.n==5)btn(311,450,335,55,'Trykktest og start boring',()=>{snap();endTask()},mint)
else{bar(311,489,335,a.n/5);T(a.n+' / 5 koblet',479,467,18)}
}


const krArt=new Image;krArt.src='assets/011.png'
const houseTools=['Takdrill','Isolasjonskniv','Vater','Rørtang'],kitName='Sparkel og maling'
s.houseKit??=[false,false,false,false];s.sparesK??=[0,0,0,0];s.kStage??=''
let job12={}
function site(kind){
mode='site';buttons=[];phone=panel='';down=false;scene=''
job12={kind,n:0,p:0,time:0,x:136,y:273,vx:0,vy:0,drag:false,marks:new Set(),bolts:[],turns:[1,0,1,0,2,1,3,0],angle:.17,goal:[65,90,75,110],toast:0}
if(kind=='roof')job12.pieces=Array.from({length:6},(_,i)=>[331+i%3*176,287-Math.floor(i/3)*124])
if(kind=='seal')job12.points=[[196,334],[284,298],[397,276],[471,348],[555,288],[644,336]]
if(kind=='filler')job12.points=[[282,181],[475,238],[722,198],[616,352],[319,366],[735,314]]
}
function restartWorld(){buttons=[];mode='world';scene='';phone=panel='';pace=v=0;down=false;save()}
function houseDone(){
let i=houseJobs.indexOf(job12.kind)
if(i<0||s.repaired[i])return
s.repaired[i]=true;s.fixed=s.repaired.filter(Boolean).length;s.level=s.fixed===4?5:s.fixed;s.bag='';restartWorld();say(houseNames[i]+' ferdig! '+(s.fixed===4?'Huset er klart.':'Se Huset på mobilen • '+s.fixed+'/4'))}
function siteHeader(title,tip,sub=''){
pill(14,11,932,84,'#101d32f7');label(title,34,37,23,gold,'left',538);label(sub,771,38,17,mint,'right',201)
label(tip,34,71,17,white,'left',735)
btn(800,29,124,48,'Avbryt',restartWorld)}
function shelfBox(title,desc){
pill(25,131,219,303,'#0e1e32ee');label(title,134,167,20,gold,'center',202);label(desc,134,398,16,white,'center',200)}
function toolDrag(o,dt){if(o.drag){spring(o,dt,478)}else{o.x=136;o.y=273;o.vx=o.vy=0}}
function siteDown(){let o=job12;if(o.kind=='mount')return grabMount(o)
if(o.kind=='pipes'){if(o.testing)return;
for(let i=0;i<8;i++){let [l,y]=pipeCenter(i);if(i!==4&&hit(l-64,y-64,128,128)){o.turns[i]=(o.turns[i]+1)%4;beep(250);break}}return}
if(o.kind=='door'&&o.n==1){if(hit(335,350,490,100))o.drag=true;return}
if(o.kind=='insulate'&&o.n<4&&!o.cut){
if(hit(309,188,575,145)){
if(Math.abs(mx-(321+o.goal[o.n]*5))<13){o.cut=true;snap()}else say('Kutt ved '+o.goal[o.n]+' cm')}return}
if(o.kind=='beer'){if(hit(o.x-70,o.y-100,140,200))o.drag=true;return}
if(['seal','filler'].includes(o.kind)?hit(19,390,172,129):hit(20,182,223,201)){o.drag=true;o.vx=o.vy=0}else say('Grip verktøyet eller delen på venstre side')}
function siteUp(){let o=job12;if(o.kind=='mount')return dropMount(o);if(!o.drag)return;o.drag=false
let near=(x,y,r)=>Math.hypot(o.x-x,o.y-y)<r
if(o.kind=='roof'&&o.n<6){let [x,y]=o.pieces[o.n];if(near(x+87,y+62,73)){o.n++;snap()}}
else if(o.kind=='insulate'&&o.cut&&near(390+o.n*126,274,66)){o.cut=false;o.n++;snap();if(o.n==4)houseDone()}
else if(o.kind=='door'&&!o.n&&near(569,281,100)){o.n=1;snap()}
else if(o.kind=='oil'&&!o.n&&near(575,274,84)){o.n=1;snap()}
if(o.kind!='beer'){o.x=136;o.y=273;o.vx=o.vy=0}}
function tighten12(o,points,dt,done){
let active=points[o.bolts.length]
points.forEach(([l,y],i)=>{let now=i==o.bolts.length
if(now)D(l,y,19+2*Math.sin(t*6),gold)
hex(l,y,now?16:12,i<o.bolts.length?mint:steel,now?o.p*9:0)})
if(active&&o.drag&&Math.hypot(o.x-active[0],o.y-active[1])<28){noise=1;o.p+=dt*2.5*(t<boostEnd?2:1);if(o.p>=1){o.p=0;beep(180);o.bolts.push(1);if(o.bolts.length==points.length){done();return}}}
if(o.kind=='oil')tool(o.drag?o.x:199,o.drag?o.y:231)
else icon(9,o.drag?o.x-82:134,o.drag?o.y+42:276,182)
bar(46,355,176,o.p)}
function houseScene(o,dt){
roomArt();let k=o.kind,n=o.n
toolDrag(o,dt)
if(k=='roof'){
let fixing=n==6
siteHeader('Taket   /   '+(fixing?'Fest takplatene':'Tett hullet'),fixing?'Grip takdrillen og hold spissen på hver gule skrue.':'Dra alle platene til markeringene. Begynn nederst.',fixing?o.bolts.length+' / 12 skruer':n+' / 6 plater')
shelfBox(fixing?'Takdrill':'Takplater',fixing?'Hold over skruen':'Dra og slipp')
R(327,158,536,259,'#83c8ed');for(let j=0;j<4;j++)board(323+j*176,154,18,269)
for(let [i,[l,y]] of o.pieces.entries()){if(i<n)board(l,y,176,124,true)
else if(i==n){box(l,y,176,124,'#533d3288',gold);T('+',l+88,y+62,32,gold)}}
if(!fixing)board(o.x-88,o.y-62,176,124,true)
else tighten12(o,o.pieces.flatMap(([l,y])=>[[l+17,y+25],[l+159,y+25]]),dt,houseDone)}
if(k=='insulate'){
siteHeader('Isolasjon   /   '+o.goal[n]+' cm',o.cut?'Dra isolasjonen fra venstre inn i det merkede feltet.':'Klikk på riktig mål på linjalen for å skjære til isolasjonen.',n+' / 4 felt')
shelfBox('Isolasjonskniv',o.goal[n]+' cm')
for(let i=0;i<4;i++){
let x=330+i*126;box(x,138,124,280,'#152331',i==n?gold:wood,6);if(i<n)wool(x+6,144,112,268)}
if(!o.cut){pill(294,180,618,160,ink);wool(321,238,550,85);R(321,205,550,37,'#fdda5c')
for(let j=0;j<=22;j++){R(321+j*25,231,2,11,ink);if(!(j%2))label(j*5,321+j*25,216,13,ink)}
if(hit(309,188,575,145)){R(mx,231,4,92,red);T(Math.round((mx-321)/5)+' cm',mx,361,17,white)}
local(139,268,1,()=>{c.rotate(-.7);box(-80,-11,91,22,gold);box(9,-7,66,14,steel)})}
else wool(o.x-45,o.y-80,90,160)}
if(k=='door'){
siteHeader('Ytterdør   /   '+['Sett inn døra','Rett opp karmen','Fest hengslene'][n],['Dra døra inn i karmen og slipp.','Dra skyveknappen til boblen er midt i vateret. Hold den der.','Grip drillen og fest hengslene fra toppen og ned.'][n])
shelfBox(['Ytterdør','Vater','Drill'][n],['Dra og slipp','Hold i grønt felt','Tre festepunkter'][n])
box(452,107,234,355,'#183240',wood,13)
local(n?569:o.x,n?281:o.y,n?1:.66,()=>{c.rotate(n?o.angle:0);box(-100,-158,200,316,'#297571');for(let d of [-135,11])box(-75,d,150,120,'#29615f','#1b4849',5);D(73,0,12,gold)})
if(n==1){if(o.drag)o.angle=clamp((mx-580)*.001,-.19,.19)
let good=Math.abs(o.angle)<.012
pill(344,371,473,63,'#f5c432');pill(367,382,425,40,ink);R(561,382,38,40,'#348068');D(580+o.angle*1000,402,16,good?mint:white)
o.p=good?o.p+dt:0;bar(45,335,178,o.p*1.5);if(o.p>.67){o.angle=0;o.p=0;o.n++;o.drag=false;snap()}}
if(n==2)tighten12(o,[[474,167],[474,282],[474,398]],dt,houseDone)}
if(k=='pipes')drainPuzzle(o,dt)}
function wool(x,y,w,h){box(x,y,w,h,'#edb943','#975632',3);for(let j=0;j<90;j++)R(x+5+(j*47)%(w-18),y+4+(j*21)%(h-11),9,3,j%2?'#ffdc76':'#d49935')}
const pipeCenter=i=>[317+134*(i%4),209+134*Math.floor(i/4)]
function drainPuzzle(o,dt){
siteHeader('Drite rør   /   Legg avløpet','Klikk på rørdelene for å vri dem. Koble toalettet til avløpet og test vannet.')
pill(222,119,593,323,'#132033eb');pill(42,295,153,95,ink);label('Rørtang',119,368,16,white);local(169,321,.74,()=>wrench(0,0,2.97))
let want=[0,1,0,1,0,3,2,3],straight=[0],layout=[0,1,5,6,2,3,7],flow=0
// Entry from the left, down at 1, up at 6, then down at 3 to exit on the right.

let ok=i=>straight.includes(i)?o.turns[i]%2==0:o.turns[i]==want[i]
for(let i of layout){if(!ok(i))break;flow++}
for(let i=0;i<8;i++){
let [x,y]=pipeCenter(i),good=layout.slice(0,flow).includes(i)
pill(x-64,y-64,128,128,hit(x-56,y-56,112,112)?'#405b70':'#273d50')
if(i==4){label('Betong',x,y,16,steel);continue}
local(x,y,1,()=>{c.rotate(o.turns[i]*Math.PI/2);for(let offset of [0,straight.includes(i)?2:1])local(0,0,1,()=>{c.rotate(offset*Math.PI/2);R(0,-19,67,38,ink);R(0,-16,67,32,steel);R(0,-13,67,6,white);box(40,-22,16,44,steel,ink,2);if(good)R(0,-5,67,10,mint)});D(0,0,18,steel);if(good)D(0,0,6,mint)})}
pill(41,177,207,62,ink);label('Toalett   →',140,209,20,mint)
pill(789,314,145,57,ink);label('→  Avløp',862,343,18,white)
btn(326,456,310,62,o.testing?'Vannet renner …':'Test avløpet',()=>{if(flow!=7)return say('Følg det grønne røret og vri neste skjøt');o.testing=true},mint)
if(o.testing){o.p+=dt;if(flow!=7){o.testing=false;o.p=0}else if(o.p>1.1)houseDone();bar(646,478,235,o.p/1.1)}}



const kLoot=['Blå grilllys','Bilstereo','Lyslenke ute','Taklys inne']
const kris13=loadSprite('kris0')
function kristoffer(x,y,h){if(!kris13)return
local(x,y,h/1912,()=>{c.scale(-1,1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(kris13,-400,-1945)})}
function kCall(row,info){
if(kris13){pill(844,58,68,55,'#21425b');c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(kris13,146,16,502,502,851,59,54,54);c.restore()}

if(!s.kStage){info(0,'BMW-en lekker som en sil!');info(1,'Vi kan ikke loke. Hjelper du?')
row(2,'Tett BMW-en',()=>{s.kStage='seal';save()},mint)
row(3,s.license?'Sparkle og male':'Sparkle • krever førerprøve',()=>{if(!s.license)return say('Ta hengerprøven under Internett først');s.kStage='park';save()},gold)
info(4,'Belønning • bildeler eller lys')}
else if(s.kStage=='park'){info(0,'Vi trenger henger fra Byggmax.');info(1,(s.hitch?'✓ ':'')+'Lån henger uten oljelekkasje');info(2,(s.cargo.includes(kitName)?'✓ ':'')+'Last «Sparkel og maling»');info(3,'Velg meg på reisekartet.')}
else{info(0,({seal:'Tett alle vannlekkasjene',oil:'Fiks oljelekkasjen',filler:'Sparkle hullene',roller:'Mal stua',beer:'Vi må skåle!'})[s.kStage]);info(1,'Velg Kristoffer på kartet.')}
if(s.kStage)row(4,'Avbestill oppdrag',()=>{s.kStage='';save()})
row(5,'Legg på',()=>phone=apps[2],'#943347')}
function advanceK(k){s.kStage=k;save();site(k)}
function kStart(){
if(s.kStage=='park'){
if(!s.license||!s.hitch)return say('Du trenger henger fra Byggmax')
if(!s.cargo.includes(kitName))return say('Kjøp Sparkel og maling hos Byggmax og last inn')
if(s.leak)return say('Fiks oljelekkasjen før avreise')}
depart(-5)}
function kFinished(){
let pool=kLoot.map((_,i)=>i).filter(i=>!s.sparesK[i]),id=pool.length?pool[pick(pool.length)]:pick(4)
s.sparesK[id] ||= 1;restoreLives('Øl');s.kStage='';save();site('gift');job12.id=id}
function drawStein(x,y,k=gold,level=1){
local(x,y,1,()=>{pill(13,-13,48,67,'#d9ecfb');pill(22,-2,28,46,ink);pill(-41,-52,83,121,'#c1d7e6');pill(-35,-46,71,103,'#73869b');R(-34,54-93*level,69,93*level,k);R(-24,53-92*level,9,92*level,'#fff1a380')
if(level>.02)for(let i=0;i<6;i++)D(-30+12*i,53-91*level,12,white)})}
function kScene(o,dt){
let k=o.kind,car=['seal','oil'].includes(k),img=krArt
if(img.naturalWidth){let h=img.naturalHeight/2;c.drawImage(img,0,car?0:h,img.naturalWidth,h,0,61,960,479)}else roomArt()
R(0,0,960,80,ink)
if(k=='gift'){
R(0,0,960,540,'#0e1726b0');pill(167,79,626,387,ink);kristoffer(281,416,278)
label('Takk for hjelpen, ØT!',549,156,27);label('Du fikk '+kLoot[o.id].toLowerCase(),549,221,25,gold,'center',408)
label('Monter i Garasje → Fra Kristoffer',549,269,18,white,'center',390);label('Liv etter besøket  •  '+s.lives+' / 8',549,312,17,red,'center',405)
btn(394,364,318,58,'Hjem til campingvogna',restartWorld,mint);return}
if(k=='beer'){
kristoffer(730,482,303);ot(204,475,5)
siteHeader('Kristoffer   /   Skål!',o.n?'Dra ølglasset til munnen på ØT og hold det der.':'Grip ølglasset ved ØT og skål med Kristoffer.')
if(!o.time||!o.drag){o.x=o.n?443:303;o.y=358}
if(o.drag){o.x=mx;o.y=my}
let tx=o.n?220:506,ty=o.n?242:306+22*Math.sin(t*2)
D(tx,ty,39,'#ffe97b66');drawStein(594,306+22*Math.sin(t*2))
if(o.drag&&Math.hypot(o.x-tx,o.y-ty)<58){if(!o.n){o.n=1;beep(880)}else o.p+=dt*.64}
local(o.x,o.y,1,()=>{if(o.n&&o.p)c.rotate(-Math.min(1.1,o.p*2));drawStein(0,0,gold,1-o.p)})
bar(287,478,380,o.p);if(o.p>=1)kFinished();return}
toolDrag(o,dt)
if(k=='seal'||k=='filler'){
let seal=k=='seal'
siteHeader(seal?'BMW   /   Vannlekkasjer':'Kristoffers stue   /   Sparkling',seal?'Grip fugesprøyta. Hold tuppen mot alle punktene der det drypper.':'Grip sparkelspaden og stryk fram og tilbake over hvert hull.',o.marks.size+' / 6')
pill(19,390,172,129,'#142338ee');label(seal?'Fugesprøyte':'Sparkelspade',105,502,16,gold)
if(!o.drag){o.x=seal?145:105;o.y=seal?419:400}
for(let [j,[l,y]] of o.points.entries()){
if(o.marks.has(j)){if(!seal){for(let z=0;z<5;z++)pill(l-44+z%2*6,y-23+z*9,82,13,'#ece0cc')}else{D(l,y,13,'#263743');T('✓',l,y,19,mint)}continue}
if(seal){for(let z=0;z<3;z++){let b=y+(t*116+z*37)%111;R(l-2,b,4,11,'#70dcff');D(l,b+10,4,'#5abadf')}}
else{for(let z=0;z<6;z++)D(l+Math.sin(z*5)*13,y+Math.cos(z*3)*7,10,'#734537');D(l,y,13,'#402822')}
c.beginPath();c.arc(l,y,28,0,7);c.strokeStyle=gold;c.lineWidth=3;c.stroke()
if(o.drag&&Math.hypot(o.x-l,o.y-y)<44){if(o.focus!==j){o.focus=j;o.p=0}
o.p+=seal?dt*1.44:Math.min(18,Math.abs(o.x-(o.prev??o.x)))/142
bar(l-38,y-44,76,o.p);if(o.p>=1){o.marks.add(j);o.p=0;beep(370)}}
}
o.prev=o.x
if(seal){local(o.x,o.y,1,()=>{c.rotate(-.35);box(-118,-13,89,26,'#d45336',ink,3);box(-115,8,17,34,steel);R(-108,-8,66,5,white);R(-33,-5,32,10,steel);R(-133,-3,15,6,steel);D(0,0,6,mint)})}
else{box(o.x-29,o.y,59,38,steel);box(o.x-10,o.y+34,21,41,wood);R(o.x-26,o.y,52,7,white)}
if(o.marks.size==6)advanceK(seal?'oil':'roller')}
if(k=='oil'){
R(0,98,960,442,'#081528a0')
siteHeader('BMW   /   Oljelekkasje',o.n?'Grip muttertrekkeren og stram boltene i kryss.':'Legg ny pakning i sporet på bunnpanna.')
shelfBox(o.n?'Muttertrekker':'Ny pakning',o.n?'Følg gule bolter':'Dra til bunnpanna')
pill(362,135,427,284,ink,56);pill(374,144,403,266,steel,52);pill(399,168,351,220,ink,40);pill(433,188,285,174,'#39434c',31)
for(let i=0;i<5;i++){pill(455,204+i*28,240,17,'#1c2936');pill(455,205+i*28,240,10,'#667786');R(461,205+i*28,220,3,steel)}hex(676,336,16,steel);if(!o.n){c.strokeStyle=gold;c.setLineDash([9,6]);c.lineWidth=4;c.beginPath();c.roundRect(393,163,365,229,35);c.stroke();c.setLineDash([])}
if(!o.n){D(582,416+t*105%103,9,'#302319');pill(o.x-96,o.y-61,192,122,'#cf643e',23);pill(o.x-83,o.y-48,166,96,ink,17)}
else{c.strokeStyle='#ca5632';c.lineWidth=10;c.beginPath();c.roundRect(393,163,365,229,35);c.stroke()
tighten12(o,[[407,172],[742,382],[408,382],[742,172],[574,163],[574,393]],dt,()=>advanceK('beer'))}}
if(k=='roller'){
siteHeader('Kristoffers stue   /   Maling','Grip rullen og dekk veggen fra kant til kant med sjøgrønn maling.',Math.floor(o.marks.size/240*100)+' %')
for(let i=0;i<240;i++){
let l=164+i%20*32,y=118+Math.floor(i/20)*29
if(o.drag&&Math.abs(o.x-l-16)<58&&Math.abs(o.y-y-14)<41)o.marks.add(i)
R(l,y,32,29,o.marks.has(i)?i%2?'#34776d':'#397b72':'#e0d6c57a')}
box(o.x-5,o.y,11,64,steel);box(o.x-9,o.y+50,18,46,red);box(o.x-60,o.y-20,120,40,'#206357',ink,3);R(o.x-53,o.y-12,106,5,'#74b69c')
if(o.marks.size>=240)advanceK('beer')}}
function siteFrame(dt){let o=job12;o.time+=dt;if(o.kind=='mount')return mountFrame(o,dt)
if(['roof','insulate','door','pipes'].includes(o.kind))houseScene(o,dt);else kScene(o,dt)}
function caravanLoot(){
if(s.sparesK[3]==2){R(283,112,350,8,s.kPower[3]?white:'#636973');if(s.kPower[3])R(283,120,350,56,'#ffec9a35')}
}

// 0 = locked, 1 = loose, 2 = mounted. Power is independent of ownership.
s.kPower??=s.sparesK.map(v=>v===2)
const mounts=[
{title:'Grill',units:[[445,285],[625,285],[805,285]],holes:[[388,285],[502,285],[568,285],[682,285],[748,285],[862,285]],pins:['+','−','S']},
{title:'Dashbord',units:[[627,284]],holes:[[453,223],[801,345],[801,223],[453,345]],pins:['+','−','ACC','V','H']},
{title:'Fortelt',units:[[395,247],[548,247],[701,247],[854,247]],holes:[[395,229],[548,229],[701,229],[854,229]],pins:['+','−']},
{title:'Tak i vogna',units:[[622,281]],holes:[[442,246],[805,310],[805,246],[442,310]],pins:['+','−','S']}]
function giftApp(item){
kLoot.forEach((name,i)=>{
let owned=s.sparesK[i],on=s.kPower[i]
item(126+i*67,60,name+'   '+(!owned?'Låst':owned==1?'Monter':on?'På':'Av'),()=>{
if(!owned)return say('Hjelp Kristoffer for å få denne delen')
if(owned==1)return atCentre()?say('Monteres hjemme på tunet'):startMount(i)
s.kPower[i]=!on;save()
},owned==2&&on?mint:navy,owned==2?'Trykk for å slå '+(on?'av':'på'):i<2?'Mercedes':'Campingvogn')})
if(s.sparesK.includes(2))item(400,54,'Demonter en del',()=>phone='Demontering');else label('Gaver fra Kristoffer',779,436,15,steel)}
function startMount(id){
let origin=mode;site('mount')
let o=job12,m=mounts[id];Object.assign(o,{id,origin,phase:0,slot:-1,grab:-1,power:false,wireMap:shuffle(m.pins.map((_,i)=>i))})
if(o.wireMap.every((v,i)=>v===i))o.wireMap.push(o.wireMap.shift())}
function endMount(o,done){
if(done){s.sparesK[o.id]=2;s.kPower[o.id]=true}
mode=o.origin;buttons=[];phone='Fra Kristoffer';down=false;pace=0;save()
say(done?kLoot[o.id]+' montert og slått på':'Montering avbrutt. Du har fortsatt delen.')}
function plugY(m,i){return 299+(i-(m.pins.length-1)/2)*64}
function grabMount(o){
if(o.phase<2){if(hit(32,180,226,208)){o.drag=true;o.x=mx;o.y=my}else say(o.phase?'Grip drillen på venstre side':'Grip delen på venstre side');return}
let m=mounts[o.id]
o.grab=m.pins.findIndex((_,i)=>!o.marks.has(i)&&Math.hypot(mx-362,my-plugY(m,i))<33)}
function dropMount(o){
let m=mounts[o.id]
if(o.phase==0&&o.drag){
let [u,v]=m.units[o.n]
if(Math.hypot(mx-u,my-v)<65){snap();if(++o.n==m.units.length){o.phase=1;o.n=0}}
else say('Slipp delen i den gule markeringen')}
if(o.phase==2&&o.grab>=0){
let j=m.pins.findIndex((_,i)=>Math.hypot(mx-721,my-plugY(m,i))<34)
if(j>=0&&mIndex(o,j)==o.grab){o.marks.add(o.grab);snap()}
else say('Finn kontakten med samme symbol og farge')}
o.grab=-1;o.drag=false;o.x=134;o.y=272}
function mIndex(o,j){return o.wireMap[j]}
function accessory(id,l,b,lit,z=1){
local(l,b,z,()=>{
if(id===0){pill(-77,-18,154,40,'#080f1b');D(0,0,57,ink);D(0,0,51,steel);D(0,0,46,'#151e2b')
for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){D(j*23,k*23,10,lit?'#3cadff':'#314a67');D(j*23,k*23,6,lit?'#d4faff':'#8292a9')}
if(lit)D(0,0,64,'#36caff40')}
if(id===1){
pill(-198,-85,396,170,ink);pill(-193,-80,386,160,'#718196');pill(-188,-74,376,148,'#10141f')
box(-103,-51,206,76,lit?'#083739':'#212835',steel,2)
if(lit){T('ØT  •  STEREO',0,-29,18,mint);for(let j=0;j<22;j++)R(-87+j*8,16,6,-6-18*Math.abs(Math.sin(j*2+t*6)),mint)}
for(let j of [-139,139]){D(j,-6,32,steel);D(j,-6,27,'#212838');R(j-2,-31,4,12,lit?mint:white)}
for(let i=0;i<6;i++)box(-111+i*38,35,34,20,lit?'#3c8086':'#41475d',ink,2)}
if(id===2){pill(-20,-35,40,54,ink);R(-14,-30,28,42,steel);D(0,22,9,ink)
for(let i=0;i<4;i++){R(-11,19+i*6,22,5,'#b5a079')}
D(0,59,24,lit?'#fff4b0':'#97b1c3');if(lit)D(0,59,39,'#ffcf5040')}
if(id===3){pill(-211,-58,422,116,'#364758');pill(-207,-53,414,106,steel);pill(-166,-45,332,90,'#303c4c')
for(let i=0;i<3;i++)pill(-152,-34+25*i,304,19,lit?'#fff7bb':'#bdcdd1',7)
if(lit)pill(-173,-50,346,100,'#ffe48352')}
})}
function mountFrame(o,dt){
let id=o.id,m=mounts[id],p=o.phase,count=o.marks.size,all=count==m.pins.length
roomArt();R(0,0,960,540,'#08102260')
pill(13,10,934,86,ink);label(kLoot[id]+'   /   '+['Plasser','Skru fast','Koble ledninger'][p],34,38,23,gold,'left',538)
label(['Dra delen fra venstre til det merkede festet.','Grip drillen. Hold spissen på hvert gule skruehode.','Dra hver plugg til samme symbol og farge på høyre side.'][p],34,70,18,white,'left',739)
label('Trinn '+(p+1)+' / 3',746,38,16,mint,'right');btn(800,28,125,50,'Avbryt',()=>endMount(o,false))
if(p==2){drawHarness(o,m);return}
pill(283,127,656,311,'#131e2a',17)
for(let j=0;j<10;j++){
let l=300+j*63
if(id===0){R(l,147,54,266,'#273447');R(l+2,147,5,266,'#47566e')}
else if(id===1){for(let i=0;i<4;i++)pill(l,147+i*16,59,8,'#465665');R(l,371,57,35,'#243144')}
else board(l,141,65,282)}
if(!id)for(let i=0;i<8;i++)pill(302,159+33*i,618,13,'#0d141d')
if(id==2)for(let i=0;i<3;i++){c.beginPath();c.moveTo(395+i*153,248);c.quadraticCurveTo(471+i*153,320,548+i*153,248);c.lineWidth=6;c.strokeStyle=ink;c.stroke()}
shelfBox(p?'Drill':m.title,p?'Hold til den er grønn':'Dra og slipp')
m.units.forEach(([u,v],j)=>{if(p||j<o.n)accessory(id,u,v,false)
else if(j==o.n){c.save();c.globalAlpha=.46;accessory(id,u,v,false);c.restore();D(u,v,25,gold);T('+',u,v,29,ink)}})
if(p===0){accessory(id,o.drag?mx:133,o.drag?my:270,false,o.drag?1:[1,.46,1,.44][id])}
else{
let closest=-1,dist=30
m.holes.forEach(([u,v],j)=>{let d=Math.hypot(mx-u,my-v);if(d<dist&&!o.bolts.includes(j)){closest=j;dist=d}})
if(o.drag&&closest>=0){if(closest!==o.slot){o.slot=closest;o.p=0}noise=1;o.p+=dt*(t<boostEnd?3.6:1.8)
if(o.p>=1){o.bolts.push(closest);beep(170);o.p=0;if(o.bolts.length==m.holes.length){o.phase=2;o.drag=false;o.grab=-1;down=false}}}
m.holes.forEach(([u,v],j)=>{let ok=o.bolts.includes(j);D(u,v,16,ok?mint:gold);hex(u,v,13,ok?mint:white,o.slot==j?o.p*8:0)})
icon(9,o.drag?mx-82:136,o.drag?my+43:267,182);bar(43,354,181,o.p)}
pill(284,456,655,59,ink);let now=p?o.bolts.length:o.n,total=p?m.holes.length:m.units.length
label((p?'Skruer':'Deler')+'   '+now+' / '+total,311,485,18,mint,'left');bar(490,476,411,now/total)}
function drawHarness(o,m){
let colors=['#fd655a','#a3c7eb','#ffcb43','#69edb1','#be9aff'],n=m.pins.length,all=o.marks.size==n
pill(22,114,914,406,'#0e192ced')
pill(40,137,220,353,'#213251')
label('Koblingstest',150,168,19,white)
accessory(o.id,149,262,o.power,[1,.48,1,.45][o.id])
label(o.marks.size+' / '+n+' koblet',149,363,18,all?mint:steel)
if(all)btn(55,400,189,61,o.power?'Fullfør':'Test utstyret',()=>{if(o.power)endMount(o,true);else{o.power=true;beep(850)}},o.power?mint:gold)
else label('Match symbolene',149,425,16,gold)
pill(281,132,133,338,'#2b3950');pill(673,132,245,338,'#2b3950')
for(let j=0;j<n;j++){
let y=plugY(m,j),ix=mIndex(o,j),k=colors[ix]
D(721,y,25,k);D(721,y,20,ink);T(m.pins[ix],721,y,16,k)
label(({'+':'Strøm','−':'Jord','S':'Bryter','ACC':'Tenning','V':'Venstre','H':'Høyre'})[m.pins[ix]],767,y,17,white,'left')
}
for(let i=0;i<n;i++){
let y=plugY(m,i),ok=o.marks.has(i),drag=o.grab===i,l=ok?721:drag?mx:362,b=ok?plugY(m,o.wireMap.indexOf(i)):drag?my:y,k=colors[i]
for(let [w,clr] of [[15,'#071024'],[9,k],[2,'#ffffff60']]){
c.beginPath();c.moveTo(285,y);c.bezierCurveTo(464,y+16,l-116,b+26,l,b);c.strokeStyle=clr;c.lineWidth=w;c.stroke()}
pill(l-28,b-21,56,42,ink);pill(l-24,b-17,48,34,k);label(ok?'✓':m.pins[i],l,b,17,ink)}
label(o.power?'Test godkjent. Trykk Fullfør.':all?'Alle pluggene er på plass. Test utstyret.':'Grip en plugg til venstre og slipp på kontakten.',595,495,16,mint,'center',577)}


function kVan(l,b,z){local(l,b,z,()=>{
if(s.sparesK[0]==2)for(let i=0;i<3;i++){D(294,-36-i*5,3,ink);if(s.kPower[0])D(294,-36-i*5,8,'#68d6ff44');D(294,-36-i*5,2,s.kPower[0]?'#b4f4ff':'#53596d')}
if(s.sparesK[1]==2){box(46,-85,64,25,ink,steel,2);for(let u of [59,97]){D(u,-73,9,steel);D(u,-73,5+(s.kPower[1]?1.6*Math.sin(t*10):0),ink)}if(s.kPower[1])for(let i=0;i<4;i++)R(70+4*i,-67,2,-(4+9*Math.abs(Math.sin(t*6+i))),mint)}
})}
function kTrailer(l,b,z){if(s.sparesK[2]==2)local(l,b,z,()=>{for(let i=0;i<13;i++){let h=-143+Math.abs(Math.sin(i*.53))*9;if(s.kPower[2])D(28+i*23,h,11,'#ffef9736');D(28+i*23,h,4,s.kPower[2]?i%2?gold:white:'#566273')}})}


const repairs=['Takplater','Isolasjon','Ytterdør','Drite rør'],pcItems=['Ronketoppen','Gaming-PC'],furn=['Sofa','Stereo','TV'],auto=['Startbatteri','Oljesett',...parts,'Markise','Vinterhjul','Automat gir'],food=['Matpose','Eplemost'],stores=['Byggmax','POWER','MENY','Vinmonopolet','Jula'],goods=[[...repairs,kitName,'Sikringsboks'],pcItems,['Gorbis','Frossenpizza','Matpose','Eplemost'],['Prosecco','Minttu','Sprit','Vin'],[...gearNames,...houseTools]],costs=[[350,400,450,260,175,250],[650,950],[35,59,85,29],[159,249,319,145],[250,400,450,350,230,90,125,170]]
const loc=()=>room?2:inside?1:0,floorY=()=>room?474:inside?482:420

// Husets fire reparasjoner lagres hver for seg.
s.repaired??=repairs.map((_,i)=>i<s.fixed)
const houseJobs=['roof','insulate','door','pipes'],houseNames=['Tak','Vegger','Inngang','Avløp']
function supplyStatus(name){
 if(s.bag===name)return 'Bæres'
 if(s.cargo.includes(name))return 'I bilen'
 if(s.paid.includes(name))return 'Betalt'
 if(s.drops.some(d=>d.a===name))return 'På bakken'
 if(mode==='shop'&&cart.some(i=>goods[trip.shop][i]===name))return 'I kurven'
 return ''}
function houseChecklist(){
 label(s.fixed+' / 4',902,93,18,mint,'right')
 repairs.forEach((material,i)=>{
 let top=124+i*77,tool=houseTools[i],done=s.repaired[i],hasTool=s.houseKit[i],mat=supplyStatus(material),eq=supplyStatus(tool)
 pill(634,top,290,71,done?'#164739':'#233651',10)
 label(houseNames[i],647,top+15,17,white,'left')
 label(done?'✓ Ferdig':mat&&hasTool?'Klar til montering':'Mangler',911,top+15,14,done||mat&&hasTool?mint:gold,'right')
 ;[material,tool].forEach((n,j)=>{
 let status=done?'✓':j?hasTool?'Eies':eq:mat,y=top+37+20*j
 label(n,647,y,14,steel,'left',126)
 label(status||(j?'Jula • '+costs[4][i+4]:'Byggmax • '+costs[0][i]*(s.up[5]?.8:1))+' kr',911,y,14,status?mint:white,'right',136)})})
 label('Bær materialet inn i huset og trykk E',779,447,14,steel,'center',284)}

function atCentre(){return mode==='mall'||mode==='shop'}
function sendItem(a,cost){if(atCentre())return purchase(cost,()=>{phone='';s.drops.push({a,l:0,x:585+pick(260),y:-40,v:0})});purchase(cost,()=>{phone='';s.drops.push({a,l:loc(),x:clamp(x+face*74,42,loc()?908:2060),y:-40,v:0})})}

function pill(x,y,w,h,k,r=12){c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function label(a,x,y,z=16,k='#fff',align='center',w=295){c.fillStyle=k;c.font='600 '+z+'px "Segoe UI",Arial';c.textAlign=align;c.textBaseline='middle';c.fillText(a,x,y,w)}

let workpiece={}
const woodJobs=['Legge tak','Sette opp vegg','Kappe plank','Bygge gjerde','Bygge benk','Pusse og male'],tones=['#b54236','#266790','#328560','#e6b041'],tints=['Låverød','Havblå','Skoggrønn','Solgul']
function blueprint(i){
let p=[],add=(x,y,w,h)=>p.push([x,y,w,h])
if(!i){for(let j=0;j<3;j++)for(let k=0;k<4;k++)add(380+k*125,347-j*70,126,70)}
if(i==1){add(348,398,539,32);for(let k=0;k<5;k++)add(348+k*126,181,35,217);add(348,148,539,33);add(383,281,91,30);add(761,281,91,30)}
if(i==3){for(let x of [360,828])add(x,173,42,262);for(let y of [230,353])add(354,y,524,35);for(let j=0;j<6;j++)add(415+j*68,194,46,217)}
if(i==4){for(let x of [403,786])add(x,169,38,264);add(441,369,345,26);for(let y of [180,224,268])add(370,y,490,38);add(351,311,525,43)}
return p}
function buildMenu(i=-1,small=true){
mode='craft';buttons=[];down=false;workpiece={i,small:i==4&&small,p:blueprint(i),n:0,step:i<0?'menu':i==2?'measure':i==5?'sand':'place',goal:pick(4),len:80+pick(11)*10,cuts:[],progress:0,cells:new Set(),x:157,y:294,vx:0,vy:0}}
function buildStep(z){let a=workpiece;a.step=z;a.drag=false;a.x=157;a.y=294;a.vx=a.vy=a.progress=0;buttons=[];down=false;beep(395)}
function buildDone(){
  if(workpiece.step!=='end')return
  if(!workpiece.small && shift.toklePart===1){
    shift.toklePart=2
    buildMenu([1,5,4,5,5,3][workpiece.i],false)
    say('Del 2 av 2 • '+woodJobs[workpiece.i])
    return
  }
  m={id:workpiece.small?5:3,pay:workpiece.small?300:dailyWages[3]}
  finish()
}
function buildDown(){let a=workpiece
if(a.step=='measure'&&hit(262,212,650,136)){
let cm=Math.round((mx-284)/3);if(Math.abs(cm-a.len)>3)return jobError('Mål fra 0 til '+a.len+' cm')
buildStep('saw');return}
if(['menu','color','end'].includes(a.step))return
if(hit(38,185,237,222)){a.drag=true;a.prevX=mx;a.prevY=my}
else say('Grip '+({place:'delen',fasten:'drillen',saw:'saga',sand:'sliperen',paint:'penselen'}[a.step])+' på venstre side')}
function buildUp(){let a=workpiece;if(!a.drag)return
if(a.step=='place'){let [x,y,w,h]=a.p[a.n]
if(Math.abs(a.x-x-w/2)<Math.max(w*.46,43)&&Math.abs(a.y-y-h/2)<Math.max(h*.46,43)){snap();if(++a.n==a.p.length){a.doneS=new Set();buildStep('fasten')}else buildStep('place');return}
jobError('Flytt midten av delen til krysset')}
a.x=157;a.y=294;a.vx=a.vy=0;a.drag=false}
function board(x,y,w,h,tile=false,point=false){
let col=tile?'#b64627':'#d48b46',rim=tile?'#67281a':'#6f361f'
R(x+3,y+4,w,h,'#00000064');box(x,y,w,h,col,rim,2);R(x+3,y+2,w-6,3,tile?'#ff9766':'#ffcf8a');R(x+2,y+h-6,w-4,4,'#4a160943')
if(tile){for(let i=0;i<4;i++){let l=x+6+i*w/4;R(l,y+6,14,h-10,'#893822');R(l+4,y+4,13,h-12,'#d95d30');R(l+6,y+4,4,h-10,'#ff945f')}}
else{let u=w>h;for(let j=0;j<9;j++){let r=4+j*7%(Math.min(w,h)-9),b=5+j*31%Math.floor(Math.max(w,h)*.67),z=Math.max(w,h)*.22;R(x+(u?b:r),y+(u?r:b),u?z:2,u?2:z,j%2?'#72331e57':'#ffdda36e')}
D(x+w*.43,y+h*.55,4,'#9b532c');D(x+w*.43,y+h*.55,2,'#673b22')
if(point)for(let i=0;i<11;i++)R(x+i*2,y-i*2,w-i*4,3,col)}}
function buildFrame(dt){
let a=workpiece,{i,step:z,n,p}=a
roomArt()
if(i<0){
pill(45,29,870,72,'#101a29ed');label('Tokle Eiendomsdrift AS  /  Velg oppdrag',75,65,26,white,'left',632)
btn(759,40,138,49,'Dra hjem',()=>mode='world')
woodJobs.forEach((v,j)=>{let x=54+j%3*289,y=122+Math.floor(j/3)*194
pill(x,y,272,177,hit(x,y,272,177)?'#345169':'#122033f5');label(v,x+136,y+25,21)
if(j==2||j==5)icon(j==2?8:10,x+136,y+85,105)
else local(x+136-616*.34,y+87-294*.34,.34,()=>blueprint(j).forEach((v,k)=>board(...v,!j,j==3&&k>=4)))
label('To oppdrag • 1 500 kr',x+136,y+153,18,mint)
buttons.push([x,y,272,177,()=>buildMenu(j,false)])});return}
let speed=(t<boostEnd?2:1)*(s.up[3]&&['saw','fasten'].includes(z)?1.7:1)
let tip={place:'Legg alle delene først. Dra til krysset og slipp når feltet er grønt.',fasten:'Grip drillen. Fest alle gule skruer i valgfri rekkefølge.',measure:'Klikk på linjalen ved riktig lengde for å merke planken.',saw:'Grip saga og dra den fram og tilbake langs kuttmerket.',sand:'Grip sliperen og puss hele flaten med jevne strøk.',color:'Velg malingen som matcher fargeprøven.',paint:'Grip penselen og dekk hele panelet med riktig farge.',end:!a.small&&shift.toklePart===1?'Første del ferdig. Fortsett til neste oppdrag.':'Ferdig! Kontroller resultatet og hent lønnen.'}[z]
if(a.small&&z==='paint')tip='Mal hele benken, også beina og tverrbordet.'
pill(14,12,932,84,'#101c2aed');label((a.small?'':shift.toklePart+'/2  ')+woodJobs[i],36,38,24,gold,'left');label((a.small?'FINN.no':'Tokle Eiendomsdrift AS')+'   /   '+(a.small?300:dailyWages[3])+' kr',775,39,16,mint,'right',365);label(tip,36,71,18,white,'left',725)
btn(811,28,116,47,'Avbryt',()=>mode='world')
pill(28,139,232,303,'#132033ef')
if(a.drag){spring(a,dt,472);if(z!='place'){a.x=mx;a.y=my}}
let u=a.x,b=a.y
if(p.length&&(!a.small||z==='place'||z==='fasten')){
if(!i){board(369,405,523,28);for(let j=0;j<5;j++)board(388+j*116,182,21,237)}
p.forEach(([x,y,w,h],j)=>{
if(j>n){R(x,y,w,h,'#b9dfff24');c.strokeStyle='#bddef77a';c.lineWidth=1;c.strokeRect(x,y,w,h);return}
if(j==n&&z=='place'){let k=Math.abs(u-x-w/2)<Math.max(w*.46,43)&&Math.abs(b-y-h/2)<Math.max(h*.46,43)?mint:gold
R(x,y,w,h,k+'44');c.strokeStyle=k;c.lineWidth=3;c.strokeRect(x,y,w,h);T('+',x+w/2,y+h/2,26,k);return}
board(x,y,w,h,!i,i==3&&j>=4)
})
if(z=='fasten'||z=='end'){
let screws=p.flatMap(([x,y,w,h])=>!i?[[x+w/2,y+h/2]]:w>h?[[x+19,y+h/2],[x+w-19,y+h/2]]:[[x+w/2,y+22],[x+w/2,y+h-22]])
let hover=-1,dist=30
screws.forEach(([l,r],j)=>{let d=Math.hypot(u-l,b-r);if(!a.doneS.has(j)&&d<dist){dist=d;hover=j}})
if(a.drag&&hover>=0){if(a.focus!=hover){a.focus=hover;a.progress=0}
noise=1;a.progress+=dt*speed*2.6;if(a.progress>=1){a.doneS.add(hover);a.progress=0;beep(190);if(a.doneS.size==screws.length)buildStep(a.small?'sand':'end')}}
screws.forEach(([l,r],j)=>{let done=a.doneS.has(j);if(!done)D(l,r,12,j==hover?white:gold);hex(l,r,done?8:10,done?mint:gold,j==hover?a.progress*8:0)})
label(a.doneS.size+' / '+screws.length+' skruer',145,168,18,mint)
}else label('Del '+(n+1)+' / '+p.length,145,168,19,mint)
if(z=='place'){let [x,y,w,h]=p[n],scale=a.drag?1:Math.min(1,190/w,164/h)
local(u,b,scale,()=>board(-w/2,-h/2,w,h,!i,i==3&&n>=4));label('Dra på plass',145,412)}
if(z=='fasten'){icon(9,a.drag?u-82:150,a.drag?b+43:288,182);bar(54,394,181,a.progress)}
}else if(i==2){
label('Plank '+Math.min(n+1,3)+' / 3',144,172,20,mint)
board(284,267,600,85);R(284,214,601,51,'#ffcf51')
for(let j=0;j<=100;j++){let x=284+j*6;R(x,253-(j%5?0:7),2,j%5?12:19,ink);if(j%5==0)label(j*2,x,230,12,ink)}
if(z!='end')label(a.len+' cm',144,219,28,gold)
if(z=='measure'){icon(8,145,322,175);if(hit(283,210,605,140)){R(mx,246,3,109,mint);pill(mx-38,169,76,34,ink);label(Math.round((mx-284)/3)+' cm',mx,186)}}
if(z=='saw'){let l=284+a.len*3;R(l,265,4,86,gold);R(l,265,5,a.progress*86,ink)
if(a.drag&&Math.abs(u-l)<77&&Math.abs(b-306)<71){let delta=Math.abs(mx-a.prevX);if(delta>1){noise=3;a.progress+=Math.min(32,delta)*speed/600}}
a.prevX=mx;icon(8,u,b,203);bar(46,401,194,a.progress)
if(a.progress>=1){a.cuts.push(a.len);a.len=80+pick(11)*10;buildStep(++a.n==3?'end':'measure')}}
for(let j=0;j<n;j++){board(300,373+j*25,a.cuts[j]*3,24);label(a.cuts[j]+' cm',340,385+j*25,14,ink)}
}else{
let k=tones[a.goal];label('Fargeprøve',143,169,18);pill(51,192,186,38,k);label(tints[a.goal],144,211,17,ink==k?white:'#fff')
// Keep the original bench silhouette through sanding and painting.
let area=0
const surface=a.small?p:Array.from({length:5},(_,j)=>[322,163+j*53,560,53])
for(const [x,y,w,h] of surface){
 board(x,y,w,h)
 const cols=Math.ceil(w/28),rows=Math.ceil(h/28),cw=w/cols,ch=h/rows
 for(let j=0;j<rows;j++)for(let q=0;q<cols;q++){
   const l=x+q*cw,r=y+j*ch
   if(a.small&&h>w&&p.some(([bx,by,bw,bh])=>bw>bh&&l>=bx&&l+cw<=bx+bw&&r>=by&&r+ch<=by+bh))continue
   const id=area++
   const centerX=l+cw/2,centerY=r+ch/2
   if(a.drag&&Math.hypot(u-centerX,b-centerY)<(speed>1?59:42)){
     a.cells.add(id);if(z==='sand')noise=3
   }
   const rough=z==='sand'&&!a.cells.has(id)
   if(rough||z==='paint'&&a.cells.has(id)||z==='end'){
     R(l,r,Math.ceil(cw),Math.ceil(ch),rough?'#4026119e':k+'db')
   }
 }
}
if(a.small){
 for(const [x,y,w,h] of p){
   const ends=w>h?[[x+19,y+h/2],[x+w-19,y+h/2]]:[[x+w/2,y+22],[x+w/2,y+h-22]]
   for(const [l,r] of ends)hex(l,r,5,steel)
 }
}
if(z=='sand'||z=='paint'){
let sander=z=='sand';icon(sander?10:11,a.drag?u:145,a.drag?b+(sander?-31:43):311,125)
bar(53,398,181,a.cells.size/area);if(a.cells.size===area){a.cells.clear();buildStep(sander?'color':'end')}}
if(z=='color')tones.forEach((v,j)=>{let x=302+j*158;pill(x,444,148,46,v);label(tints[j],x+74,467,16);buttons.push([x,444,148,46,()=>v==k?buildStep('paint'):jobError('Se på fargeprøven til venstre')])})
}
if(z=='end'){label('Godt jobbet!',143,273,21,mint);btn(42,319,202,59,!a.small&&shift.toklePart===1?'Neste oppdrag →':'Hent '+(a.small?300:dailyWages[3])+' kr',buildDone,gold)}
else btn(28,465,232,45,t<boostEnd?'Bann  ×2':'B   Bann',swear,navy)
}



const loft=new Image
const cutouts=Array.from({length:12},(_,i)=>loadSprite('tools'+i))
loft.src='assets/014.png'
function icon(i,x,y,w){let q=cutouts[i];if(q)c.drawImage(q,x-w/2,y-w*q.height/768,w,w*q.height/384)}
function roomArt(){if(loft.naturalWidth)c.drawImage(loft,0,0,960,540);else background();R(0,0,960,540,'#05122a48')}
function hex(x,y,r,k,rot=0){
local(x,y,r/20,()=>{c.rotate(rot)
for(let [z,col] of [[20,'#0b1221'],[18,k],[14,'#42506a'],[12,'#dde6eb'],[9,'#8395aa']]){
c.beginPath();for(let j=0;j<6;j++)c.lineTo(z*Math.cos(j*Math.PI/3),z*Math.sin(j*Math.PI/3));c.closePath();c.fillStyle=col;c.fill()}
R(-7,-1,14,3,ink);R(-1,-7,3,14,ink)})}
function stud(l,b){R(l-7,b,14,34,'#8e9cac');for(let j=0;j<7;j++){R(l-8,b+j*5,16,2,'#344659');R(l-6,b+j*5+2,8,2,white)}hex(l,b,18,steel)}
function wrench(l,h,theta){
local(l,h,1,()=>{c.rotate(theta);pill(-10,-13,148,26,ink);pill(0,-10,132,20,'#889ab4');R(8,-9,111,5,'#edf6ff');R(24,1,90,4,'#404e67')
pill(70,-14,68,28,ink);pill(74,-10,60,20,'#137d74');for(let i=0;i<8;i++)R(80+i*6,-8,3,15,'#0e5758');R(78,-9,51,3,mint)
D(0,0,31,ink);D(0,0,28,steel);D(0,0,24,'#435067');hex(0,0,21,gold);D(121,0,6,mint)})}
function installArt(a){
roomArt();pill(354,120,556,333,'#0c1626ee',20)
for(let j=0;j<11;j++){R(375+j*50,135,12,303,'#1e2d42');R(375+j*50,135,2,303,'#35445b')}
for(let y of [162,411]){pill(370,y,523,23,'#57647a');R(378,y+3,504,4,steel);for(let x of [394,870])hex(x,y+12,13,steel)}
let id=({'Startbatteri':0,'Automat gir':1,Dynamo:2,Starter:3,Oljesett:4,Bremser:5,Vinterhjul:6,Hjulnav:5})[a.label]??1
if(!a.stage){c.save();c.globalAlpha=.33;icon(id,632,305,261);c.restore();c.strokeStyle=gold;c.lineWidth=3;c.setLineDash([10,8]);c.strokeRect(499,202,266,201);c.setLineDash([]);T('↓',632,303,37,gold)
icon(id,a.x,a.y,208);pill(37,122,258,45,ink);label('1   /   Plasser delen',166,144,19,gold)}
else{icon(id,632,295,276);pill(511,302,238,38,'#212935');R(516,305,226,4,steel);for(let j=0;j<2;j++)hex(563+j*134,321,26,j<a.n?mint:steel)
pill(36,122,272,178,ink);label('2   /   Stram boltene',170,154,20,gold);label('Bolt '+(a.n+1)+' av 2',170,201,21);bar(59,240,222,(a.progress||0)/5)}}
function component(i,j,x,y){
if(i==1){for(let k of [-14,14])box(x+k-6,y,13,26,steel,ink,2)
pill(x-32,y-24,64,36,['#bd342d','#327cd0','#dea628','#e8e6ce'][j%4],5);R(x-26,y-21,52,4,'#ffffff77');T([10,15,20,25][j%4],x,y-4,17,ink)}
else{for(let [w,k] of [[23,ink],[17,'#49566c'],[8,'#253749']]){c.beginPath();c.moveTo(x-35,y+10);c.bezierCurveTo(x-6,y+16,x-8,y-13,x+37,y-10);c.strokeStyle=k;c.lineWidth=w;c.stroke()}for(let d of [-1,1]){R(x+d*28-4,y-d*10-11,9,22,steel);R(x+d*28,y-d*10-11,2,22,white)}}}



let mailPage=0,letter=null
const mailX=358,unread=()=>s.inbox.filter(o=>!o.read).length
function initLife(){
if(!s.inbox){
s.inbox=[];s.intro=s.ready?2:0;s.mailDay=1+Math.floor((s.clock+100)/1200)
if(!s.ready){s.money=1000;s.inbox=[{title:'Velkommen til Knarvik',from:'En hilsen til ØT',day:1,kind:'guide'},{title:'Skatt på startkapital',from:'Jonas Gahr Støre',day:1,kind:'opening',due:900}]}
s.wear=[100,100,100,s.first?0:100,s.leak?0:100]
if(s.hp===0)s.wear[fault()]=0
else if(s.hp<3)s.wear[(s.repairs||0)%3]=s.hp*33
s.mods=[0,0,0,0];s.pantry=[0,0];save()}}
function mailTick(){
checkRental()
if(!s.ready||s.intro<2||s.mailDay>=day())return
let n=s.inbox.length
while(s.mailDay<day()){
let d=++s.mailDay
if(d%5==0){let base=s.money,due=Math.round(base/2);s.money-=due
s.inbox.unshift({kind:'tax',title:'Skatteoppgjør',from:'Jonas Gahr Støre',base,due,day:d,paid:true})}
if(d%4==3)s.inbox.unshift({kind:'bill',title:'Strømregning',from:'Knarvik Kraft',day:d,due:65})
if(d%3===0 && s.tolls){
  s.inbox.unshift({kind:'bill',title:'Bompenger',from:'Nordhordland Bom',day:d,due:s.tolls*24,crossings:s.tolls})
  s.tolls=0
}
if(d%7==0)s.inbox.unshift({kind:'bill',title:'Veiavgift',from:'Avgiftskontoret',day:d,due:120})}
if(s.inbox.length>n){let tax=s.inbox.slice(0,s.inbox.length-n).find(o=>o.kind=='tax');say(tax?'Skatt trukket • '+tax.due+' kr. Se postkassen.':'Ny regning i postkassen') }
save()}
function mailbox(){
let n=unread()
box(444,355,16,65,'#a16338',ink,2);R(447,356,4,60,'#f6b873')
box(416,307,73,58,'#af2730',ink,3);R(422,311,57,50,'#dc4040');R(422,311,6,50,'#ed634d')
box(410,298,84,15,'#ef5550',ink,3);R(415,301,70,3,'#ffc49d');R(427,317,47,6,ink)
R(433,334,36,17,white);T('ØT',451,343,14,ink)
if(n){R(484,277,5,54,ink);R(489,278,21,15,red);pill(418,260,61,30,ink);label('✉  '+n,448,275,17,gold)}
}
function openMailbox(){panel='mail';mailPage=0;letter=null;pace=0}
function readLetter(o){
if(s.intro==0&&o.kind!='guide')return say('Les velkomstbrevet først')
if(!o.read){if(o.kind=='guide')s.intro=1
if(o.kind=='opening'){s.money-=900;s.intro=2;o.paid=true}
o.read=true;save()}
letter=o}
function mailPanel(){
buttons=[];R(0,0,960,540,'#091327a8');pill(78,36,804,466,ink,19)
label('Postkassen',111,79,28,white,'left');label('Saldo   '+s.money+' kr',726,79,19,mint,'right');btn(764,55,96,46,'Lukk',()=>panel='')
if(!letter){
label(unread()+' uleste    /    '+s.inbox.filter(o=>o.kind=='bill'&&!o.paid).length+' ubetalte regninger',112,128,17,steel,'left',660)
s.inbox.slice(mailPage*4,mailPage*4+4).forEach((o,i)=>{
let y=152+i*69;let locked=s.intro==0&&o.kind=='opening'
pill(108,y,744,62,locked?'#22293c':hit(108,y,744,62)?'#39536c':'#203653')
label(o.read?'✓':'✉',143,y+30,24,o.read?mint:gold)
label(o.title,177,y+20,19,white,'left')
label(o.from+'   •   Dag '+o.day,177,y+44,15,steel,'left',366)
label(locked?'Les brev 1 først':o.paid?'Betalt   '+o.due+' kr':unpaidBill(o)?'Før dag '+(o.day+3)+'   •   '+o.due+' kr':o.due?o.due+' kr':o.read?'Åpne':'Les brevet   ›',825,y+31,17,o.paid?mint:gold,'right')
buttons.push([108,y,744,62,()=>readLetter(o)])})
if(!s.inbox.length)label('Ingen brev ennå. Neste skatt kommer på dag '+(Math.floor(day()/5)*5+5)+'.',480,250,19,steel,'center',708)
if(mailPage)btn(110,440,142,43,'‹ Nyere',()=>mailPage--)
if((mailPage+1)*4<s.inbox.length)btn(706,440,142,43,'Eldre ›',()=>mailPage++)
label('Side '+(mailPage+1)+' / '+Math.max(1,Math.ceil(s.inbox.length/4)),480,461,16,steel);return}
let o=letter
pill(106,119,748,292,'#fff3d9',8);R(106,119,8,292,'#da5641')
label(o.from+'   /   Dag '+o.day,144,154,16,'#805744','left',582)
label(o.title,144,194,27,ink,'left',640)
let lines=o.kind=='guide'?['Hei ØT! Du har 1 000 kr, ei campingvogn og et hus som trenger litt hjelp.','Målet er å bygge ferdig huset og oppgradere alt arbeidsutstyret.','Fiks taket, isoler veggene og sett inn en dør. Jula selger verktøy.','Velg jobb på NAV under Internett. Startbatteriet er gratis hos Biltema.','Men først må du lese det andre brevet …']:
o.kind=='opening'?['Kjære Øyvind,','Gratulerer med 1 000 kr på konto. Fellesskapet trenger 900 av dem.','Jeg har trukket beløpet. Du har 100 kr igjen av startkapitalen.','Fra dag 5 trekker vi 50 % av saldoen hver femte dag.','Med vennlig hilsen Jonas Gahr Støre']:
o.kind=='tax'?['Kjære Øyvind,','Saldo før skatt var '+o.base+' kr. Skattesatsen er 50 %.','Vi har trukket '+o.due+' kr, avrundet til nærmeste krone.','Saldo rett etter trekket var '+(o.base-o.due)+' kr.','Neste skatteoppgjør kommer på dag '+(o.day+5)+'.']:
['Til Øyvind i Knarvik',o.breath?'Positiv prøve under promillekontroll på lastebilruten.':o.rental?'Hengeren ble hentet etter 48 timer. Utlån sperret i tre døgn.':o.speed?'Fotoboksen målte '+o.speed+' km/t i en 60-sone.':o.title==='Egenandel etter ulykke'?'Egenandel for skader på kjøretøy.':o.title==='Bompenger'?o.crossings+' passeringer × 24 kr':o.title=='Veiavgift'?'Veiavgift for bilen din.':'Strøm til campingvogna og huset.','Beløp   '+o.due+' kr',o.paid?'Betalt. Takk for innbetalingen!':'Betal før dag '+(o.day+3)+'. Ellers henter politiet deg.',o.paid?'':'Straffen er ett døgn i fengsel og trekk i saldo og lønn.']
lines.forEach((l,i)=>label(l,144,240+i*33,18,navy,'left',674))
btn(110,433,165,49,'‹ Alle brev',()=>letter=null)
if(o.kind=='guide'&&s.intro==1)btn(543,433,307,49,'Åpne brev 2   ›',()=>readLetter(s.inbox[1]),gold)
if(o.kind=='bill'&&!o.paid)btn(568,433,282,49,'Betal '+o.due+' kr',()=>{if(o.paid)return;if(s.money<o.due)return say('Du mangler '+(o.due-s.money)+' kr');s.money-=o.due;o.paid=true;save();say('Regningen er betalt')},mint)
if(o.kind=='opening')btn(543,433,307,49,'Tilbake til Knarvik',()=>panel='',mint)}
function introUse(){
if(inside){if(x>733){leaveCamper()}else say('Gå til døra helt til høyre')}
else if(Math.abs(x-mailX)<80)openMailbox();else say('Gå til den røde postkassen ved hagen')}
const pitch14={left:-94,base:385,zoom:1.27,door:175}
function byDoor(){return Math.abs(x-pitch14.door)<60}
function leaveCamper(){inside=false;x=pitch14.door;y=420;pace=v=0;face=1}
function plant14(l,b,h,i){
let col=['#ffac22','#ffc6b2','#e34b45','#f5f3d9','#ab8bec'][i%5]
R(l-2,b-h,4,h,'#214d36');R(l-7,b-h*.57,7,4,'#3a7429');R(l+1,b-h*.68,7,4,'#417f31');R(l+3,b-h*.68-2,6,2,'#b2d851')
for(let [u,y] of [[-6,-2],[2,-2],[-2,-6],[-2,2]])R(l+u,b-h+y,5,5,col)
R(l-2,b-h-2,5,5,'#f6d341')}
function bush14(l,b,r,i){
for(let j=0;j<3;j++){
let k=['#214834','#37733c','#70a533'][j]
for(let n=0;n<6;n++){
let w=r*(1-n*.092),h=r*.18
R(l-w-j*2,b-r*.12-n*h-j*4,2*w-j*4,h+2,k)}}
for(let j=0;j<13;j++){let u=l+Math.sin(j*37+i)*r*.72,y=b-r*.4-(j%4)*r*.24;R(u,y,6,4,j%3?'#47882c':'#a9cf48')}}
function rail14(l,b,n){
for(let j of [21,45]){R(l,b-j,n*19,7,'#684832');R(l,b-j,n*19,4,'#f1d597')}
for(let i=0;i<n;i++){
let u=l+i*19
R(u,b-55,14,55,'#6b4735');R(u+2,b-54,10,52,'#ffe7b4');R(u+3,b-52,5,46,'#fff6d8')
for(let j=0;j<3;j++)R(u+2+j*2,b-55-j*2,10-4*j,3,'#fff2c6')
R(u+6,b-40,3,3,'#945b43');R(u+6,b-18,3,3,'#945b43')}}
function garden14(){
let p=pitch14
R(-119,366,432,55,'#77ae38')
for(let i=0;i<132;i++){
let u=-116+i*83%424,h=373+i*17%46
R(u,h,4+i%7,3,['#97c43c','#5c9334','#b3d148'][i%3])}
R(-96,375,361,13,'#416d2d')
trailer(p.left,p.base,p.zoom,colors[s.home])
if(s.installed.includes('Markise')){R(-25,224,180,8,ink);for(let j=0;j<9;j++){let k=j%2?'#f8e2aa':'#bc3e30';R(-25+j*20,231,20,15,k);R(-22+j*20,246,14,5,k)}}
for(let j=0;j<6;j++){
let l=[161,157,174,208,247,287][j],b=[376,391,406,408,405,409][j]
R(l-4,b+3,37,10,'#45642c');R(l-5,b,37,10,'#766e5b');R(l-3,b-1,32,8,'#c5bfa3');R(l+2,b-2,22,3,'#f1dfb1')}
for(let i=0;i<9;i++)bush14(-104+i*27,405,26+i%3*5,i)
for(let i=0;i<20;i++)plant14(-104+i*12,410,19+i*11%26,i)
rail14(-114,427,13)
for(let i=0;i<18;i++)plant14(-115+i*14,430,10+i*13%14,i+1)
for(let i=0;i<4;i++)bush14(272+i*26,389,20+(i%2)*6,i)
for(let i=0;i<8;i++)plant14(254+i*12,390,16+i*7%18,i+2)
rail14(310,396,3)
for(let [u,b] of [[130,402],[249,383]]){
box(u-14,b-24,28,24,'#b35330','#5c3026',2);R(u-16,b-24,32,7,'#f58c52')
for(let i=0;i<3;i++)plant14(u-8+i*8,b-22,15+i%2*7,i+2)}
R(308,395,9,29,'#8e5739');R(310,394,5,27,'#ffedc8')
let openness=clamp((110-Math.abs(x-302))/65,0,1)
local(312,405,1,()=>{c.scale(1-openness*.84,1);rail14(-73,17,4)})
}
function firstGoal(){
if(inside?x>733:Math.abs(x-mailX)<80)btn(clamp(x-cam-126,20,676),145,256,46,inside?'E   Gå ut':'E   Sjekk postkassen',introUse,mint)
else {let l=inside?832:mailX-cam,b=inside?188:228
pill(l-52,b-38,104,32,ink);label(inside?'Utgang':'Post',l,b-22,17,gold);T('▼',l,b+7+Math.sin(t*4)*4,20,gold)}}


const mechanisms=['Dynamo','Bremser','Starter','Batteri','Olje'],extras=['LED-bar','Ekstralys','Neonlys','Varsellys'],upgradePrices=[250,180,220,290],garagePages=['Vedlikehold','Oppgrader bil','Ny farge','Fra Kristoffer']
let paintTarget='car',paintIndex=0
function health(){return Math.round(s.wear.reduce((a,b)=>a+b,0)/5)}
function updateMotor(){let j=s.wear.slice(0,3).findIndex(v=>v<=0);s.hp=j<0?Math.max(1,Math.ceil(Math.min(...s.wear.slice(0,3))*3/100)):0;if(j>=0)s.broken=j
s.leak=s.wear[4]<=0;s.first=s.wear[3]<=0}
const serviceTrips=3, serviceParts=[...parts,'Startbatteri','Oljesett']
s.protection??=mechanisms.map(()=>0)
function weakestPart(){return s.wear.indexOf(Math.min(...s.wear.slice(0,3)))}
function useCar(w){
  const rate=s.up[4]?.45:.9
  s.wear=s.wear.map((n,i)=>{
    if(s.protection[i]>0&&n>0){
      if(mode==='travel')s.protection[i]--
      return n
    }
    const floor=n&&mode==='travel'&&[4,-8,-9].includes(trip.dest)?1:0
    // Keep fractional wear so even short trips benefit from the reduction.
    return Math.max(floor,Math.round((n-w[i]*rate)*100)/100)
  })
  updateMotor()
}
function serviceGuide(i){
  const part=serviceParts[i]
  if(s.bag===part)return say('Gå til bilen på tunet og trykk E for å montere')
  if(s.drops.some(d=>d.a===part))return say('Plukk opp '+part+' og ta delen med til bilen')
  phone=apps[3]
  say('Bestill '+part+' og monter ved bilen på tunet')
}
function paintStart(k){paintTarget=k;paintIndex=s[k];phone='Ny farge'}
function garageApp(item,row,info,tap){
let percent=health()
label(s.money+' kr',914,94,15,mint,'right')
if(phone=='Fra Kristoffer')giftApp(item);if(phone=='Garasje'){
pill(635,126,288,125,'#233752')
van(646,228,.68,colors[s.car]);label(percent+' %',883,169,20,percent<35?red:mint)
label(condition(),779,236,15,white)
label('Last '+s.cargo.length+'   •   '+(hasRental()?'Lån '+loanHours()+' t':s.hitch?'Egen henger':'Uten henger')+'   •   '+(automaticTransmission()?'Automat':'Manuell'),779,268,14,steel)
item(282,35,'Vedlikehold',()=>phone=garagePages[0],s.wear.some(v=>v<=25)?gold:navy)
item(319,35,'Oppgrader bil',()=>phone=garagePages[1])
item(356,34,'Lakker bilen   •   200 kr',()=>paintStart('car'))
item(392,34,'Mal vogna   •   200 kr',()=>paintStart('home'));item(428,34,'Fra Kristoffer',()=>phone='Fra Kristoffer')}
if(phone=='Vedlikehold'){
label('Tilstand',652,137,14,steel,'left');label('Reservedel',908,137,14,steel,'right')
s.wear.forEach((val,i)=>{
 const y=153+i*54,k=val>55?mint:val>25?gold:red,trips=s.protection[i]
 pill(635,y,288,50,hit(635,y,288,50)?'#314b6b':'#21324c')
 label(mechanisms[i],648,y+16,16,white,'left')
 label(Math.ceil(val)+' %',788,y+16,15,k,'right')
 R(648,y+33,140,6,ink);R(648,y+33,1.4*val,6,k)
 label(serviceParts[i]+' ›',913,y+15,15,white,'right',113)
 label(!val?'Må byttes':trips?'Vern • '+trips+(trips===1?' tur':' turer'):'Biltema',913,y+34,13,!val?red:trips?mint:steel,'right')
 tap(635,y,288,50,()=>serviceGuide(i))
})
label('Monter ved bilen • også ved 100 %',779,439,14,white)
label('Forebyggende bytte gir vern i 3 turer',779,457,13,mint)}
if(phone=='Oppgrader bil'){
van(660,235,.78,colors[s.car])
extras.forEach((l,i)=>item(249+i*53,47,l+'   '+(!s.mods[i]?upgradePrices[i]+' kr':s.mods[i]==1?'På':'Av'),()=>{if(!s.mods[i])purchase(upgradePrices[i],()=>s.mods[i]=1);else{s.mods[i]=s.mods[i]==1?2:1;save()}},s.mods[i]==1?mint:navy))}
if(phone=='Ny farge'){
let car=paintTarget=='car';label(car?'Mercedes':'Campingvogn',779,142,18,steel)
if(car)van(649,278,.85,colors[paintIndex]);else trailer(652,280,.73,colors[paintIndex])
colors.forEach((k,j)=>{let l=649+j%4*67,y=293+Math.floor(j/4)*49;pill(l,y,59,43,j==paintIndex?mint:ink,9);pill(l+3,y+3,53,37,k,7);if(j==paintIndex){D(l+29,y+21,11,ink);label('✓',l+29,y+21,16,mint)}tap(l,y,59,43,()=>paintIndex=j)})
let changed=paintIndex!=s[paintTarget];item(400,54,changed?'Bekreft farge   •   200 kr':'Nåværende farge',()=>{if(changed)purchase(200,()=>{s[paintTarget]=paintIndex;phone='Garasje'})},changed?mint:navy)}
}
function lights(l,b,z){
if(!s.mods)return
local(l,b,z,()=>{
if(s.mods[2]==1){for(let i=0;i<5;i++)R(82-i*3,-12-i,133+i*6,3+i*2,'#44ecfc36');R(87,-15,124,3,'#8efaff')}
if(s.mods[0]==1){box(141,-130,48,10,'#cdfcff',ink,2);for(let i=0;i<6;i++)R(145+i*7,-128,2,6,'#4da5cb')}
if(s.mods[3]==1){box(89,-133,28,12,'#e87d1d',ink,2);if(Math.floor(t*5)%2){D(103,-129,19,'#ffac3538');R(93,-131,20,6,'#fff59c')}}
if(s.mods[1]==1){for(let y of [-52,-39]){D(298,y,7,ink);D(298,y,5,'#fffcb2')}}
if(phone!='Oppgrader bil'&&phone!='Garasje'&&phone!='Ny farge')for(let [i,y] of [[0,-124],[1,-46]])if(s.mods[i]==1){let x=i?302:187;c.beginPath();c.moveTo(x,y);c.lineTo(x+186,y+(i?-32:10));c.lineTo(x+186,y+(i?46:87));c.closePath();c.fillStyle=i?'#ffffaf39':'#b3ffff35';c.fill()}
})}


function mobile(){
buttons=[]
let home=phone=='main'&&s.lives>0,web='Internett',back=mode==='workbay'?'':phone==='Prosjektdeler'?apps[3]:['Møbler','Mine annonser','Salgslogg'].includes(phone)?apps[1]:phone=='Demontering'?'Fra Kristoffer':garagePages.includes(phone)?apps[7]:[apps[0],apps[1],apps[4],'Statens vegvesen'].includes(phone)?web:people.includes(phone)?apps[2]:'main'
let time=Math.floor((480+s.clock*1.2)%1440),clock=[Math.floor(time/60),time%60].map(v=>String(v).padStart(2,'0')).join(':'),night=time<360||time>=1200
let tap=(x,y,w,h,f)=>buttons.push([x,y,w,h,f])
pill(610,20,340,516,'#03071666',36);pill(610,13,338,516,'#8797ad',36);pill(612,15,334,512,'#090e1a',34);pill(619,22,320,498,'#101b30',28)
c.save();c.clip()
if(home){
for(let i=0;i<12;i++)R(619,22+i*18,320,19,(night?['#142046','#182750','#202f60','#28376b','#334077','#424b85','#4c5797','#5e66a8','#7678ad','#8788bb','#959aca','#bfc7e8']:['#103761','#154571','#1c5784','#276894','#327ca3','#5297af','#77b7bd','#aacebf','#ffdf9e','#ffbf82','#f88d72','#f97866'])[i])
D(885,134,31,night?'#effbff':'#fff6bc')
if(night)D(873,124,27,'#424b85')
for(let j=0;j<3;j++)for(let i=0;i<82;i++){let h=161+j*32+Math.round((Math.sin(i*.115+j)+Math.cos(i*.19+j*.65))*5)*4,k=['#466393','#264171','#101b30'][j];R(618+i*4,h,4,320-h,k)
if(j==2&&i%3==0)for(let n=0;n<5;n++)R(618+i*4-2*n,h-21-(i%7)*3+5*n,4+4*n,26,k)}
}
label(home?'ØT':clock,658,43,14);pill(742,34,74,17,'#060b15',12)
for(let i=0;i<4;i++)R(872+5*i,47-i*3,3,3+i*3,'#fff')
pill(898,38,22,12,'#fff',3);R(900,40,18,8,'#17243c');R(901,41,14,6,mint)
if(home){
label(clock,779,98,49);label('Knarvik  •  Dag '+day(),779,139,16)
let tiles=[2,8,3,7,6,5]
tiles.forEach((v,j)=>{
let l=677+j%3*102,y=257+Math.floor(j/3)*100,k=['#1fc182','#3d8af7','#1750a8','#9561e7','#f77b48','#e2ad3a'][[2,8,3,7,6,5].indexOf(v)]
if(hit(l-47,y-37,94,93))pill(l-46,y-36,92,92,'#ffffff25',17)
pill(l-28,y-28,56,56,k,16);pill(l-26,y-26,52,25,'#ffffff18',14)
let w='#fff'
if(v==2){D(l,y-8,9,w);pill(l-16,y+4,32,12,w,8)}
if(v==8){D(l,y,18,w);D(l,y,15,k);c.strokeStyle=w;c.lineWidth=2;c.beginPath();c.ellipse(l,y,8,16,0,0,7);c.stroke();for(let i of [-6,5])R(l-15,y+i,30,2,w)}
if(v==3){label('BILTEMA',l,y,14,w,'center',49);R(l-21,y+9,42,2,w)}
if(v==7){pill(l-14,y-12,28,20,w,6);R(l-10,y-9,20,8,k);pill(l-19,y-1,38,13,w,4);for(let i of [-12,12]){D(l+i,y+5,3,k);R(l+i-3,y+11,6,5,w)}}
if(v==6){for(let i=0;i<8;i++)R(l-2-i*2,y-17+i*2,4+i*4,3,w);R(l-12,y-1,24,16,w);R(l-4,y+4,8,11,k)}
if(v==5)local(l,y,1,()=>{c.rotate(.76);pill(-4,-12,8,32,w,4);pill(-15,-14,28,11,w,3);R(-15,-10,6,6,w)})
label(apps[v],l,y+43,15);tap(l-47,y-37,94,93,()=>phone=apps[v])})
pill(635,422,288,42,'#233650')
label(jobs[s.job],647,443,15,mint,'left',173);label(s.money+' kr',911,443,16,'#fff','right',81)
}else{
label(phone==='main'?'Mobil':phone,640,91,26,'#fff','left',280)
R(639,115,280,1,'#314459')
}
function item(y,h,a,f,k=navy,sub=''){
let bright=[mint,gold,white].includes(k),fg=bright?ink:'#ffffff'
pill(635,y,288,h,k==navy?'#21324c':k,10)
if(hit(635,y,288,h))pill(635,y,288,h,'#ffffff24',10)
let pict=phone===apps[3]&&h===30;label(a,pict?680:649,y+h/2-(sub?10:0),h<39?15:17,fg,'left',pict?214:245)
if(sub)label(sub,649,y+h/2+12,14,bright?navy:'#b2cce5','left',246)
label('›',905,y+h/2,22,bright?ink:'#99b9dd')
tap(635,y,288,h,f)}
let row=(i,a,f,k=navy)=>item(130+i*55,49,a,f,k),info=(i,a)=>label(a,779,155+i*55,17,'#cfdfef')
if(!s.lives){restPhone(item,row,info);c.restore();return}
if(phone==web){
let links=[[0,'Bytt jobb'],[1,'Henger, annonser og møbler'],[4,'Se butikkoversikt'],[9,'Henger og lastebil']]
links.forEach(([i,b],j)=>{let name=apps[i]||'Statens vegvesen';item(129+84*j,76,i==4?'Knarvik Senter':name,()=>phone=name,['#9b3548','#145594','#23615d','#85432e'][j],b)})}


if(phone=='Statens vegvesen'){
  info(0,'Klasse BE • Henger')
  row(1,s.license?'Bestått • øv gratis':'Ta prøven • 900 kr',()=>startLicence(false),gold)
  info(2,'Klasse C • 6 øvelser')
  row(3,!s.ownTrailer?'Krever egen tilhenger':s.truckLicence?'Bestått • øv igjen':'Lastebil • 5 000 kr',()=>startLicence(true),mint)
  info(4,'Dobbel henger')
  row(5,!s.ownTrailer?'Krever egen tilhenger':s.doubleLicence?'Bestått • øv igjen':s.truckLicence?'Ta prøven • 1 500 kr':'Krever klasse C',doubleTest,gold)
}
contacts(row,info)
if(phone===apps[0]){
  jobs.forEach((name,i)=>{
    const locked=needsTrailer(i)||(i===4&&(!s.truckLicence||!s.ownsScania))
    item(126+i*55,51,(locked?'🔒 ':s.job===i?'✓ ':'')+name,()=>{
      if(i===4&&s.truckLicence&&!s.ownsScania){phone=apps[1];return say('Kjøp Scania på FINN.no først')}
      if(locked){phone='Statens vegvesen';return say(i===4?'Du trenger klasse C':'Du trenger klasse BE')}
      if(i===s.job)return
      if(s.duty)return say('Fullfør morgenvakten først')
      if(s.jobDay===day())return say('Du kan bytte jobb igjen i morgen')
      s.job=i;s.jobDay=day();save();say('Ny jobb • '+name)
    },s.job===i?mint:navy)
  })
  info(5,s.jobDay===day()?'Nytt bytte i morgen':'Ett jobbskifte per dag')
}
if(phone=='Møbler')furn.forEach((a,i)=>row(i,a+' • '+(150+i*50)+' kr',()=>sendItem(a,150+i*50)))
if(['Mine annonser','Prosjektdeler','Salgslogg'].includes(phone))projectApp(item,row,info)
if(phone==apps[1]){
row(0,'Mine annonser  •  '+saleList(true).length,()=>openMarket(null,true),mint)
row(1,'Salgslogg',()=>{marketPage=0;phone='Salgslogg'})
if(atCentre()){
 row(2,'Møbler  •  leveres hjemme',()=>phone='Møbler')
 info(4,'Kjøretøy og småjobber')
 info(5,'er tilgjengelige hjemme')
}
else{
row(2,s.ownTrailer&&hasRental()?'Lever lånehenger hos Byggmax':s.ownTrailer?s.hitch?'Koble fra egen henger':'Koble til egen henger':'Kjøp tilhenger  •  1 200 kr',trailerTrade,gold)
row(3,s.ownsScania?'Scania • Kjøpt':s.truckLicence?'Scania • 2 000 kr':'Scania • krever klasse C',purchaseScania)
row(4,'Møbler',()=>phone='Møbler')
row(5,finnLabel(),()=>start(5))}}
if(phone==apps[3])label(atCentre()?'Til tunet':s.money+' kr',913,94,16,mint,'right');if(phone==apps[3])extraGoods(item,true);if(phone==apps[3])item(437,28,'Prosjektdeler',()=>openMarket(null,false),gold);if(phone==apps[3])auto.forEach((v,i)=>{
let cost=[0,80,150,150,150,120,180,500][i],owned=i==7&&(s.installed.includes(v)||s.drops.some(d=>d.a==v)||s.bag==v)
item(122+i*32,30,v+'   '+(owned?s.installed.includes(v)?'✓ Montert':'Bestilt':cost+' kr'),()=>{if(!owned)sendItem(v,cost);else say(s.installed.includes(v)?'Automatgir er montert':'Ta pakken med til bilen og trykk E')},i==7?mint:navy);carArt(v,655,137+i*32,31)})
if(phone===apps[4])stores.forEach((a,j)=>item(128+66*j,61,a,()=>visitShop(j),navy,['Husmaterialer og tilhenger','Ronketoppen og gaming-PC','Mat og drikke','Vin og brennevin','Jobbutstyr og husverktøy'][j]))
if(phone==apps[5]){
gearNames.forEach((a,i)=>info(i,(s.up[i]?'✓ ':'Jula • ')+a))
;['Bil • halvert slitasje','Hus • 20 % rabatt'].forEach((a,j)=>{let i=j+4;row(i,a+(s.up[i]?' ✓':' • 300'),()=>{if(!s.up[i])purchase(300,()=>s.up[i]=true)},s.up[i]?mint:navy)})}
if(phone===apps[6])houseChecklist()
if(phone=='Demontering'){kLoot.forEach((l,i)=>{if(s.sparesK[i]==2)row(i,'Ta av '+l,()=>{s.sparesK[i]=1;s.kPower[i]=false;save();phone='Fra Kristoffer'})});info(5,'Må monteres på nytt etterpå')}if(phone==apps[7]||garagePages.includes(phone))garageApp(item,row,info,tap)
if(!home){label('‹  Tilbake',685,486,16,mint);tap(625,467,122,43,()=>phone=mode=='breakdown'&&phone==apps[2]?'':back)}
label('Lukk  ×',home?779:879,486,16);tap(home?625:815,467,home?305:110,43,()=>phone='')
if(!home)label(mode==='workbay'?'Verksted':'Hjem',779,486,15,steel);pill(738,509,82,4,'#e7efff');tap(741,470,74,48,()=>phone=home||mode==='workbay'||mode=='breakdown'?'':'main')
c.restore()}
function condition(){return s.first?'Mangler startbatteri':!s.hp?'Defekt • '+parts[fault()]:s.leak?'Oljelekkasje':'Klar til å kjøre'}
function near(){let n=-1,best=86;s.drops.forEach((d,i)=>{let dist=Math.abs(x-d.x);if(d.l==loc()&&dist<best&&d.y>=floorY()-1){best=dist;n=i}});return n}
function action(){if(!loc()&&Math.abs(x-mailX)<65&&near()<0)return 'Sjekk postkassen';if(!s.bag&&near()>=0)return 'Ta '+s.drops[near()].a
if(room){
  if(x<183)return 'Gå ut'
  if(s.bag===kitName)return 'Ta materialene ut'
  if(s.bag&&!heldLK())return (repairs.includes(s.bag)?'Fiks • ':'Installer ')+s.bag
  if(s.pc&&Math.abs(x-584)<100)return 'Bruk '+pcItems[s.pc-1]
  return ''
}
if(inside)return x>733?'Gå ut':x<313?'Sov':x>496?'Bruk mikroen':''
if(byDoor())return s.bag=='Markise'?'Monter markise':'Gå inn'
if(x>1590)return 'Inn i garasjen';if(x>1170)return 'Inn i huset'
if(x>535&&x<900)return s.bag==kitName?'Last materialer':s.bag&&!heldLK()?'Monter del':'Åpne bilen'
return ''}
function use(){if(panel)return;if(s.intro<2)return introUse();if(near()>=0&&takeGift(near()))return;if(!loc()&&Math.abs(x-mailX)<65&&near()<0)return openMailbox()
if(!s.bag&&near()>=0){s.bag=s.drops.splice(near(),1)[0].a;save();return}
if(inside&&x<=733){if(x<313)panel='bed';else if(x>496)panel='micro';return}
if(room){
  if(x<183||s.bag===kitName){room=false;x=1310;y=420;v=pace=0;return}
  if(s.bag&&!heldLK())return install()
  else if(s.pc&&Math.abs(x-584)<100)computer()
  return
}
if(!inside&&byDoor()&&s.bag=='Markise'){s.installed.push(s.bag);s.bag='';save();return}
if(inside&&x>733)return leaveCamper();if(!inside&&byDoor()){inside=true;x=830;y=floorY();v=pace=0;return}
if(!inside&&x>1590){mode='workbay';salvBench=null;garagePage=0;return}if(!inside&&x>1170){room=true;x=102;y=474;v=0;return}
if(!inside&&x>535&&x<900){if(s.bag==kitName&&roomLeft()>0){s.cargo.push(s.bag);s.bag='';save();return}if(s.bag&&auto.includes(s.bag)&&s.bag!='Markise')return fitCar();panel='car'}}
function drop(){if(s.bag){s.drops.push({x,l:loc(),outsideSince:s.clock,a:s.bag,y:floorY(),v:0,left:s.lkLeft});s.lkLeft=0;s.bag='';save()}}
const fuseName='Sikringsboks'
let fitting
function cabinet(l,h,z=1,on=[]){
 local(l,h,z,()=>{
 box(-147,-144,300,298,ink)
 box(-150,-150,300,296,'#8495a7',ink,5)
 box(-142,-143,284,279,'#dae5e7',white,3)
 box(-113,-116,226,43,navy)
 T('ØT   /   230 V',0,-94,22,gold)
 for(let i=0;i<4;i++){
 let u=-81+54*i
 box(u-25,-52,50,122,'#a3b5bd',ink,3)
 box(u-17,-40,34,69,ink)
 let y=on[i]?-34:1
 box(u-20,y,40,22,on[i]?mint:red,ink,3);R(u-14,y+4,28,4,white)
 T(i+1,u,50,19,ink)}
 for(let j=0;j<4;j++)R(-96,83+j*9,192,4,'#56647a')
 }) }
const fuseBolts=[[418,163],[682,163],[418,421],[682,421]]
function fuseFrame(dt){
 let f=fitting
 home();R(0,0,960,540,'#0a1731bb')
 pill(18,12,924,81,ink)
 T('Sikringsboks   /   '+(f.stage+1)+' av 3',40,38,22,gold,'left')
 T(['Dra boksen til veggfestet.','Dra drillen til hvert hjørne og hold inne til skruen er grønn.','Klikk på bryterne til de matcher kontrollkortet.'][f.stage],40,69,16,white,'left')
 btn(799,28,118,46,'Avbryt',restartWorld)
 if(!f.stage){
 box(400,142,300,296,'#11243dbb',mint,4);T('Veggfestet',550,290,22,mint)
 buttons.push([39,155,280,270,()=>f.drag=true])
 cabinet(f.drag?mx:179,f.drag?my:290,f.drag?1:.88)
 if(f.drag&&!down&&!paused){f.drag=false;if(Math.hypot(mx-550,my-290)<85){f.stage=1;beep()}}
 }else{
 cabinet(550,290,1,f.on)
 fuseBolts.forEach(([l,h],i)=>{
 let active=f.drag&&down&&!paused&&Math.hypot(mx-l,my-h)<31
 if(active&&f.screws[i]<1){f.screws[i]+=dt*1.9;if(f.screws[i]>=1)beep(520)}
 D(l,h,17,f.screws[i]>=1?mint:gold);hex(l,h,12,navy,f.screws[i]*9);D(l,h,5,steel)
 if(active)bar(l-43,h+25,86,Math.min(f.screws[i],1))})
 if(f.stage===1){
 if(!down)f.drag=false
 pill(46,203,266,180,navy);T('Drill',179,231,21,white)
 buttons.push([46,203,266,180,()=>f.drag=true])
 icon(7,f.drag?mx-75:180,f.drag?my+44:309,190)
 if(f.screws.every(n=>n>=1)){f.drag=false;f.stage=2}
 }else{
 pill(45,193,278,190,navy);T('KONTROLLKORT',184,224,19,gold)
 f.goal.forEach((up,i)=>{
 let l=94+60*i
 T(i+1,l,264,17,white);T(up?'↑':'↓',l,307,34,up?mint:red);T(up?'PÅ':'AV',l,347,15,white)
 buttons.push([444+i*54,236,50,127,()=>f.on[i]=!f.on[i]])})
 btn(392,463,316,52,'Test og monter',()=>{
 if(f.goal.some((b,i)=>b!==f.on[i]))return say('Sjekk bryterne mot kontrollkortet')
 s.fuseMounted=true;s.bag='';restartWorld();say('Sikringsboksen er montert!')},mint)
 }}
}
function install(){let a=s.bag
if(a===fuseName){mode='fuse';down=false;fitting={stage:0,screws:[0,0,0,0],on:[false,false,false,false],goal:shuffle([true,true,false,false])};return}
let i=repairs.indexOf(a)
if(i>=0){
if(s.repaired[i])return say(houseNames[i]+' er allerede ferdig')
if(!s.houseKit[i])return say('Kjøp '+houseTools[i]+' hos Jula → Husverktøy først')
return site(houseJobs[i])}
else if(pcItems.includes(a)&&pcItems[s.pc]==a)s.pc++
else if(furn.includes(a)||food.includes(a)){s.installed.push(a)}
else return say('Denne pakken kan ikke monteres her ennå')
s.bag='';panel='';save();say(a+' montert!')}

const junk=['Rustent bilskilt','Bulkete felg','Gammel radio','Sliten veggklokke','Skjev verktøykasse','Falmet elgskilt']
s.junk??=junk.map(()=>0);s.wall??=Array(6).fill(-1)
let chosen=-1
function relic(i,x,y,z=1){local(x,y,z,()=>{
if(i==0){box(-42,-16,84,32,white,wood);R(-38,-12,9,24,'#347eb6');T('ØT 1985',4,1,14,ink);R(21,-13,13,5,wood)}
if(i==1){wheel(0,0,30);R(13,-19,9,6,wood);R(-21,8,8,6,wood)}
if(i==2){box(-35,-21,70,45,'#975034');box(-29,-15,36,33,navy);for(let j=-11;j<16;j+=6)R(-25,j,28,2,steel);box(10,-13,18,11,gold,ink,2);D(19,10,7,steel);for(let j=0;j<14;j++)R(j+7,-20-j,3,3,steel)}
if(i==3){D(0,0,30,ink);D(0,0,26,white);for(let j=0;j<12;j++)D(21*Math.cos(j*.524),21*Math.sin(j*.524),2,wood);R(-2,-15,4,17,ink);R(0,0,14,4,ink);D(0,0,4,red)}
if(i==4){box(-14,-25,28,18,steel);box(-34,-15,68,38,'#ad3334');R(-31,0,62,4,ink);box(-7,-4,14,14,steel,ink,2);R(-27,9,13,4,wood)}
if(i==5){c.rotate(.785);box(-22,-22,44,44,gold,red);c.rotate(-.785);R(-11,-4,19,10,ink);R(6,-10,6,13,ink);R(8,-11,10,5,ink);for(let j of [-10,4])R(j,3,4,10,ink);R(5,-16,3,8,ink);R(1,-16,8,3,ink)}
})}
function hang(j){let old=s.wall[j];if(old>=0)s.junk[old]++
s.wall[j]=chosen;if(chosen>=0)s.junk[chosen]--;chosen=-1;save();beep()}
function decorations(edit){
s.wall.forEach((i,j)=>{let l=210+j*116
if(edit){box(l-53,234,106,83,'#1b253dbe',hit(l-53,234,106,83)?white:gold,3);buttons.push([l-53,234,106,83,()=>hang(j)]);if(i<0)T('+',l,273,28)}
if(i>=0){R(l-42,304,84,7,wood);relic(i,l,275)}})
if(!edit)return
box(14,338,932,190);T(chosen<0?'Velg skrot, eller klikk på en opphengt ting for å ta den ned.':'Klikk på plassen der du vil henge opp '+junk[chosen].toLowerCase()+'.',411,365,17,white,'center',760)
btn(810,347,123,40,'Ferdig',()=>{panel='';chosen=-1},mint)
junk.forEach((a,i)=>{let l=27+152*i;btn(l,395,145,120,'',()=>{if(s.junk[i])chosen=i;else say('Flere småjobber hos Bjarte gir mer skrot')},chosen==i?'#287260':navy);relic(i,l+72,436);T(a,l+72,479,14,white,'center',133);T('× '+s.junk[i],l+72,500,15,gold)})
}

const roomImage=new Image()
roomImage.src='assets/022.png'
const ruin=new Image()
ruin.src='assets/024.png'
function home(){
  if(roomImage.naturalWidth)c.drawImage(roomImage,0,0,960,540)
  else background(1)
  if(ruin.naturalWidth&&s.fixed<4){
    c.save()
    c.beginPath()
    if(!s.repaired[0])c.rect(0,0,960,139)
    if(!s.repaired[1]){c.rect(0,139,960,38);c.rect(0,177,38,238);c.rect(196,177,764,238)}
    if(!s.repaired[2])c.rect(38,177,158,238)
    if(!s.repaired[3])c.rect(0,415,960,125)
    c.clip()
    c.drawImage(ruin,0,0,960,540)
    c.restore()
    if(!s.repaired[0])for(let i=0;i<12;i++){
      let y=105+((i*49+t*295)%347)
      R(389+i*21,y,2,9,'#c6e7ffba')
    }
  }
  if(s.pc){
    for(let j of [505,653])box(j,379,14,58,wood)
    box(492,372,190,15,'#b87a49')
    pcHardware(584,374,1,s.pc===2)
  }
  if(s.installed.includes('Sofa')){
    for(let j of [716,889])box(j,421,15,19,wood)
    pill(697,348,221,84,'#572936',15)
    for(let j of [710,809]){
      pill(j,350,97,53,'#af5646',10)
      pill(j,395,97,22,'#dd8258',7)
      R(j+7,398,81,4,'#f4ad78')
    }
    for(let j of [690,899])pill(j,378,26,53,'#82383a',7)
  }
  if(s.installed.includes('TV')){
    box(730,239,152,87,ink,navy,5)
    if(pics[0].naturalWidth)c.drawImage(pics[0],738,247,136,71)
  }
  if(s.installed.includes('Stereo'))for(let j of [689,887]){
    box(j,248,34,74,'#47322e')
    for(let h of [266,300]){D(j+17,h,12,ink);D(j+17,h,6,steel)}
  }
  if(s.installed.some(a=>food.includes(a)))parcel(391,420,44,39);houseExtras();if(s.fuseMounted)cabinet(255,271,.24)
}

// Bossdyngen
const finds=[
 ['Vannskuter',580,'Impeller','Tennplugg','Drivaksel'],
 ['Båtmotor',340,'Propell','Bensinslange','Tennspole'],
 ['Moped',430,'Drev','Kjede','Forgasser'],
 ['Plentraktor',420,'Klippereim','Knivsett','Startmotor'],
 ['Snøfreser',250,'Brytebolter','Drivreim','Friksjonshjul'],
 ['ATV',520,'Bremsekloss','Kuleledd','Støtdemper'],
 ['Aggregat',190,'Luftfilter','Spenningsregulator','Startsnor'],
 ['Snøscooter',490,'Variatorreim','Tennplugg','Boggiehjul']]
const scrapyardArt=new Image,findArt=[loadSprite('scrap0'),loadSprite('scrap1')]
scrapyardArt.src='assets/027.png'
s.projects??=[];s.sales??=[]
let salvBench=null,garagePage=0,marketPage=0,salvBenchDrag=''
const findName=p=>finds[p.id][0],outlay=p=>p.cost+p.parts.reduce((v,q)=>v+(q.bought?q.cost:0),0),
netText=v=>(v>0?'+':'')+v+' kr',finished=p=>p.parts.every(q=>q.bolts===3)
function findPic(p,l,h,w){
 let img=findArt[p.id>>2];if(!img.naturalWidth)return
 let a=p.id%4,b=img.width/2,split=p.id<4?b:b*.955
 c.save();c.imageSmoothingEnabled=false
 if(!finished(p))c.filter='saturate(.54) brightness(.84)'
 c.drawImage(img,a%2?split:0,a<2?0:b,a%2?2*b-split:split,b,l-w/2,h-w/2,w,w);c.restore()}
function dailyLot(){
 if(s.lotDay===day())return
 s.lotDay=day()
 s.lot=shuffle(finds.map((_,i)=>i)).slice(0,3).map(id=>{
 let [,base,...names]=finds[id],cost=base-60+pick(13)*10
 return {id,cost,parts:shuffle(names).slice(0,2+pick(2)).map(name=>({name,cost:50+pick(15)*10,bolts:0})),value:Math.round((base+300)*(.58+Math.random()*1.04)/10)*10}
 });save()}
function buyFind(p){
 if(p.sold||s.salvageLoad)return
 if(!s.license||!s.hitch)return say('Koble til henger via FINN eller lån en hos Byggmax')
 if(s.cargo.length>2)return say('Tøm hengeren hjemme først')
 purchase(p.cost,()=>{p.sold=true;s.salvageLoad=p})}
function unloadFind(){
 if(!s.salvageLoad)return
 s.projects.unshift(s.salvageLoad);s.salvageLoad=null;save();say('Losset i garasjen til høyre for huset')}
function trailerTrade(){
 if(s.ownTrailer&&hasRental())return say('Lever lånehengeren hos Byggmax først')
 if(!s.license)return say('Ta hengerlappen hos Statens vegvesen først')
 if(s.ownTrailer){
 if(s.hitch){if(s.salvageLoad||s.cargo.length>2)return say('Tøm hengeren først');s.hitch=false;save();return}
 if(s.leak)return say('Fiks oljelekkasjen først')
 return beginHook('own')}
 purchase(1200,()=>{s.ownTrailer=true;if(!s.hitch&&!s.leak)beginHook('own')})}
const garage24=new Image;garage24.src='assets/028.png'
function garageFront(){
if(garage24.naturalWidth){
local(1615,135,1,()=>{
 c.save();c.beginPath();for(let [l,h] of [[2,94],[42,34],[196,34],[256,13],[314,34],[468,34],[510,94],[507,95],[507,284],[3,284],[3,94]])c.lineTo(l,h);c.closePath();c.clip()
 c.drawImage(garage24,0,0,512,337);c.restore()
 box(177,56,158,38,ink,gold,3);T('GARASJE',256,76,21,gold)
});return}

function stroke(points,color,width,fill){
c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
c.strokeStyle=color;c.lineJoin='round';c.lineWidth=width;c.stroke()
if(fill){c.fillStyle=fill;c.fill()}}
 local(1632,0,1,()=>{
 R(-10,410,480,11,ink);box(0,221,450,195,'#82382e')
 for(let i=5;i<442;i+=12){R(i,226,8,184,'#bc5840');R(i,226,2,184,'#db7755')}
 stroke([-16,226,225,155,466,226,-16,226],ink,8,'#433640')
 stroke([-16,214,225,143,466,214],ink,14);stroke([-16,212,225,141,466,212],steel,6)
 box(138,179,176,40,ink,gold,3);T('GARASJE',226,200,22,gold)
 box(39,239,302,181,white);box(50,250,280,170,ink)
 for(let i=0;i<7;i++){R(55,255+i*22,270,20,'#687e90');R(55,255+i*22,270,4,steel)}
 for(let i=0;i<4;i++){box(63+i*66,275,58,25,'#18334c');R(69+i*66,280,44,3,'#80bada')}
 R(163,389,50,8,ink);box(355,267,74,151,'#33455b',white);box(366,279,52,55,'#ffcf73');R(398,358,17,6,gold)
 for(let l of [27,344]){box(l-9,242,18,26,gold);D(l,255,22,'#ffb72522')}
 }) }
function garageExit(){phone='';if(salvBench){salvBench=null;salvBenchDrag='';return}mode='world';pace=0}
function stockScene(dt){
 let lot=mode==='scrapLot'
 if(lot)dailyLot()
 if(!lot&&garage24.naturalWidth)c.drawImage(garage24,0,68,960,471);else if(scrapyardArt.naturalWidth){let w=scrapyardArt.width;c.drawImage(scrapyardArt,0,lot?w/2:0,w,w/2,0,0,960,540)}
 else background()
 R(0,0,960,78,'#09152af2');T(lot?'Bossdyngen':'ØTs garasje',30,32,29,white,'left')
 T(lot?'Dagens funn  /  Dag '+day()+'  •  Nytt utvalg hver dag':'Verksted  /  '+s.projects.length+' prosjekter  •  '+s.sales.length+' solgt',31,59,16,mint,'left')
 T(s.money+' kr',715,39,22,gold,'right')
 btn(742,15,192,48,lot?'Kjør hjem':salvBench?'‹  Prosjekter':'Gå ut  [Esc]',lot?()=>depart(-3):garageExit)
 if(!lot&&salvBench)salvBenchScene(dt)
 else{
 let list=lot?s.lot:s.projects
 garagePage=lot?0:clamp(garagePage,0,Math.max(0,Math.ceil(list.length/3)-1))
 list.slice(garagePage*3,garagePage*3+3).forEach((p,i)=>{
 let l=24+i*308,k=p.sold&&lot?steel:gold
 if(lot)pill(l,166,296,289,'#0a1831ee',14);else{pill(l+8,333,280,119,'#0a1831f5',14);pill(l+37,169,222,42,ink,10)}
 T(findName(p),l+148,192,22,k)
 pill(l+25,311,246,14,'#030919',8);findPic(p,l+148,lot?265:272,lot?145:161)
 T(lot?p.parts.length+' feil  •  '+p.cost+' kr':p.bids?'På FINN  •  '+bidCount(p)+' bud':finished(p)?'Ferdig reparert':p.parts.filter(q=>q.bolts===3).length+' / '+p.parts.length+' deler montert',l+148,348,17,white)
 T(lot?p.parts.map(q=>q.name).join('  ·  '):'Kostnad hittil  '+outlay(p)+' kr',l+148,373,15,steel,'center',274)
 btn(l+15,392,266,48,lot?p.sold?'Lastet':s.salvageLoad?'Henger full':'Kjøp og last':finished(p)?'Åpne FINN':'På arbeidsbenken',()=>{
 if(lot)return buyFind(p)
 if(finished(p))return openMarket(p,true)
 salvBench=p;salvBenchDrag=''},lot&&s.salvageLoad?navy:mint)})
 if(!list.length){pill(145,205,670,110,'#09152aee');T('Her er det plass til ditt første prosjekt',480,240,24,gold);T('Koble til en henger og kjør til Bossdyngen.',480,280,19)}
 R(0,469,960,71,'#09152af0')
 if(lot)T(s.salvageLoad?findName(s.salvageLoad)+' på hengeren  •  Kjør hjem for å losse i garasjen':s.hitch?'Plass til ett funn per tur  •  Deler selges hos Biltema':'Du trenger henger  •  Kjøp på FINN eller lån hos Byggmax',480,504,19,gold)
 else{
 btn(22,482,202,44,'Biltema  /  Deler',()=>openMarket(null,false))
 btn(235,482,180,44,'FINN  /  Salg',()=>openMarket(null,true))
 btn(426,482,179,44,'Salgslogg',()=>{marketPage=0;phone='Salgslogg'})
 if(garagePage)btn(670,482,62,44,'‹',()=>garagePage--)
 T((garagePage+1)+' / '+Math.max(1,Math.ceil(list.length/3)),790,504,18)
 if(list.length>(garagePage+1)*3)btn(850,482,80,44,'›',()=>garagePage++)}}
 if(phone)mobile()}

function salvBenchScene(dt){
 let p=salvBench,q=p.parts.find(q=>q.bolts<3)
 pill(22,99,545,417,'#101d34ed');pill(580,99,358,417,'#101d34fa')
 T(findName(p),48,134,26,gold,'left');T(outlay(p)+' kr brukt',542,134,17,white,'right')
 if(!q||!q.bought)findPic(p,292,307,354)
 T('ARBEIDSORDRE',608,135,19,mint,'left')
 p.parts.forEach((a,i)=>{
 let y=177+i*43
 pill(599,y-19,320,37,a===q?'#354e69':navy)
 T(a.name,610,y,17,white,'left',196);T(a.bolts===3?'Ferdig':a.bought?'På lager':a.cost+' kr',905,y,16,a.bought?mint:gold,'right')})
 if(!q){T('Klar for salg!',755,346,23,mint);btn(603,412,313,68,'Selg på FINN',()=>openMarket(p,true),mint);return}
 if(!q.bought){T('Mangler '+q.name.toLowerCase(),758,350,18,gold);btn(603,409,313,66,'Kjøp deler hos Biltema',()=>openMarket(p,false),gold);return}
 repair46(p,q,dt)
}

// FINN viser ferdige prosjekter. Biltema viser dem som fortsatt trenger reparasjon.
const saleList=ads=>s.projects.filter(p=>finished(p)===ads)
function openMarket(p,ads){salvBenchDrag='';marketPage=Math.max(0,saleList(ads).indexOf(p));phone=ads?'Mine annonser':'Prosjektdeler'}
function bidCount(p){return clamp(Math.floor((s.clock-p.posted)/8),0,3)}
function advertise(p){
 if(p.bids||!finished(p))return
 p.posted=s.clock
 p.bids=shuffle(['Eirik','Hanne','Rune','Siv','Terje','Ali','Tonje','Sondre']).slice(0,3).map((name,i)=>({name,amount:Math.round(p.value*[.63,.81,1][i]/10)*10}))
 save()}
function acceptOffer(p,b){
 if(!s.projects.includes(p)||!p.bids.slice(0,bidCount(p)).includes(b))return
 s.money+=b.amount;s.sales.unshift({name:findName(p),cost:outlay(p),amount:b.amount,buyer:b.name})
 s.projects.splice(s.projects.indexOf(p),1);if(salvBench===p)salvBench=null
 marketPage=0;phone='Salgslogg';save();say('Solgt til '+b.name+'  •  Resultat '+netText(b.amount-outlay(p)))}
function projectApp(item,row,info){
 let history=phone==='Salgslogg',ads=phone==='Mine annonser',list=history?s.sales:saleList(ads)
 if(!list.length){info(1,history?'Ingen salg ennå':ads?'Ingen ferdige prosjekter':'Ingen pågående prosjekter');info(2,ads?'Reparer funn i garasjen':'Besøk Bossdyngen på kartet');return}
 marketPage=clamp(marketPage,0,list.length-1)
 let p=list[marketPage]
 if(list.length>1){
 pill(635,410,141,50,navy);T('‹   Forrige',705,436,16);buttons.push([635,410,141,50,()=>marketPage=(marketPage+list.length-1)%list.length])
 pill(782,410,141,50,'#305673');T('Neste   ›',849,436,16);buttons.push([782,410,141,50,()=>marketPage=(marketPage+1)%list.length])}
 label((marketPage+1)+'/'+list.length,913,94,14,mint,'right')
 if(history){info(0,p.name+'  •  '+p.buyer);info(1,'Utgifter  '+p.cost+' kr');info(2,'Solgt for  '+p.amount+' kr');info(3,'Resultat  '+netText(p.amount-p.cost));info(4,'Totalt  '+netText(list.reduce((n,r)=>n+r.amount-r.cost,0)));return}
 info(0,findName(p)+'  •  brukt '+outlay(p)+' kr')
 if(!ads){
 p.parts.forEach((q,i)=>row(1+i,q.name+'  '+(q.bought?'✓':q.cost+' kr'),()=>{if(!q.bought)purchase(q.cost,()=>{q.bought=true})},q.bought?navy:gold))
 info(4,'Leveres direkte til garasjen');return}
 if(!p.bids){info(1,'Du velger om du vil selge.');row(2,'Legg ut på FINN',()=>advertise(p),mint);return}
 let n=bidCount(p)
 info(1,n===3?'Budrunden er ferdig':'Neste bud om '+Math.ceil(p.posted+8*(n+1)-s.clock)+' s')
 p.bids.slice(0,n).forEach((b,i)=>item(237+i*55,52,b.name+'  •  '+b.amount+' kr',()=>acceptOffer(p,b),b.amount>=outlay(p)?mint:gold,'Godta   /   '+netText(b.amount-outlay(p))))}


s.lives=Number.isInteger(s.lives)?clamp(s.lives,0,8):8
delete s.slowUntil
s.shedItems??=[]
function lifeRing(l=907,h=50){
 D(l,h,40,'#10182c');D(l,h,36,'#541e32')
 for(let j=0;j<8;j++){
 let a=j*Math.PI/4-Math.PI/2
 c.beginPath();c.arc(l,h,32,a+.045,a+Math.PI/4-.045)
 c.strokeStyle=j<s.lives?'#ff4454':'#8e384a';c.lineWidth=7;c.stroke()}
 D(l,h,27,ink)
 T(s.lives,l,h-5,24,white);T('LIV',l,h+14,11,'#ff959a')
}
function restoreLives(name){
 recordDrink()
 let old=s.lives;s.lives=Math.min(8,old+(name==='Prosecco'?5:3));return s.lives===old?'Fullt liv':'+'+(s.lives-old)+' liv'}
function carArt(name,l,h,w){
 if(name==='Markise'){
 local(l,h,w/120,()=>{box(-52,-28,104,16,steel);for(let i=0;i<8;i++)R(-48+i*12,-14,12,28,i%2?white:red)
 for(let k of [-48,45])R(k,14,4,21,steel)})
 }else icon([0,4,2,5,3,0,6,1][auto.indexOf(name)],l,h,w)}
function openRest(){
 mode='rest';inside=false;room=false;x=720;y=420;v=pace=0;phone=panel=''
 s.duty=null;s.plaza=0;redialAt=0;cart=[];save()}
function wineTrip(){
 if(!centreOpen()||!centreOpen(s.clock+10))s.clock=1200*(Math.floor(s.clock/1200)+1)
 else s.clock+=10
 phone='';mode='shop';trip={shop:3,walkTo:null};cart=[];aisle=58;pace=0;save()}
function homeSupplies(){
 let choices=[]
 if(isBottle(s.bag)||s.bag===gifts[0])choices.push({name:s.bag,held:true})
 for(let list of [s.paid,s.cargo,s.drops]){
 list.forEach((item,i)=>{let name=item.a||item;if(isBottle(name)||name===gifts[0])choices.push({name,list,i,item})})}
 return choices}
function restDrink(choice){
 if(!choice.held){
 if(s.bag)drop()
 choice.list.splice(choice.i,1);s.bag=choice.name
 if(s.bag===gifts[0])s.lkLeft=choice.item.left||24
 }
 mode='world';phone='';sipEnd=smokeEnd=0
 if(isBottle(s.bag))drink();else useLK()
 save()}
function restScene(dt){
 background(1);trackPose(0,dt,4,false);ot(238,478,5.2)
 R(0,0,960,540,'#0e172977');pill(24,24,432,108,ink)
 T('ØT er deprimert',47,60,28,white,'left')
 T('Ingen liv igjen  •  Vanlig jobb er låst',47,101,16,steel,'left')
 pill(631,22,210,52,ink);T(s.money+' kr',736,49,22,gold);lifeRing()
 let choices=homeSupplies()
 if(phone){mobile();return}
 pill(445,147,491,369,'#091629f2',19)
 T('Hva vil du gjøre?',476,183,23,white,'left')
 btn(470,213,440,57,centreOpen()&&centreOpen(s.clock+10)?'Dra til Vinmonopolet':'Vent til åpning og dra til Vinmonopolet',wineTrip,mint,17)
 btn(470,280,440,56,'FINN.no  /  '+finnLabel(),()=>start(5),navy,16)
 btn(470,347,440,55,'Q   Mobil',()=>phone='main',navy)
 if(s.lives===0&&s.fuseMounted)btn(37,166,346,53,'Nå er det faen meg nok',resetGame,'#973a39',17)
 if(!choices.length){T('Prosecco +5 liv   •   Annen alkohol +3 liv',690,451,17,steel);return}
 let types=[...new Set(choices.map(o=>o.name))],w=440/types.length
 types.forEach((name,i)=>{let l=470+w*i
 btn(l,416,w-3,80,'',()=>restDrink(choices.find(o=>o.name===name)),navy)
 T(name===gifts[0]?'Øl':name,l+w/2,440,15,white,'center',w-9)
 T(name==='Prosecco'?'+5 liv':'+3 liv',l+w/2,472,16,mint)})
}
function restPhone(item,row,info){
 if(phone===apps[3]){extraGoods(item,false)
 }else if(phone===apps[1]&&mode==='rest')row(1,finnLabel(),()=>start(5),mint)
 else{if(mode==='rest')row(1,'FINN.no  /  Småjobb',()=>phone=apps[1],mint);row(2,'Biltema',()=>phone=apps[3])}
 row(5,'Lukk',()=>phone='')
}
function houseExtras(){
 if(s.shedItems.includes('Krakk')){
 local(552,452,1,()=>{
 for(let j of [-25,16]){box(j,-45,12,46,'#ad5638',ink,2);R(j+3,-40,3,36,'#f1ae6b')}
 box(-21,-20,43,8,wood,ink,2)
 box(-35,-54,70,15,'#dd9153',ink,3);R(-31,-51,62,4,'#fad084')})}
 if(s.shedItems.includes('Tau')){
 local(270,386,1,()=>{
 for(let i=0;i<7;i++){let l=(i-3)*8,h=-46-Math.cos(i*2)*12
 R(l-2,h,5,-h, '#3f7944');D(l,h,13,'#1f603a');D(l+2,h-3,8,'#88bc45')}
 box(-31,-23,62,48,wood)
 for(let j=0;j<6;j++){pill(-33,-24+j*8,66,10,'#82482c');pill(-30,-23+j*8,60,6,'#edbd75')
 for(let i=-24;i<29;i+=9)R(i,-22+j*8,3,4,'#ca8c4a')}
 })}}
function extraGoods(item,compact){
 ;[['Tau',49,'Pottepynt'],['Krakk',99,'Ved skrivebordet']].forEach(([name,cost,desc],i)=>{
 let owned=s.shedItems.includes(name)
 item(compact?379+i*29:135+i*72,compact?27:62,name+(owned?'  ✓':'  •  '+cost+' kr')+(compact?'  /  '+desc:''),()=>{if(!owned)purchase(cost,()=>s.shedItems.push(name))},owned?mint:navy,compact?'':owned?'I huset':desc+' • Leveres hjem')})}
function world(dt){let floor=floorY(),before=x
if(!phone&&!panel&&!paused){walk=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));
pace+=(walk*(s.ill>s.clock?112:keys.shift?370:225)*(s.bag?.72:1)-pace)*Math.min(1,dt*14)
x=clamp(x+pace*dt,40,loc()?911:2070);v+=1480*dt;y+=v*dt;if(y>=floor){v=0;y=floor}}
trackPose(x-before,dt,inside?4.55:room?3:2.55,y<floor)
cam=loc()?0:x<175?-.82*(175-x):clamp(x-524,0,1160);background(+inside);if(inside){caravan();caravanLoot()}
if(room){home();if(panel!='decor')decorations(false)}
else if(!inside)local(-cam,0,1,()=>{garden14();s.truck?lorry(558,420,1,0):van(558,420,1.18,colors[s.car]);local(1366,420,1.14,()=>{c.translate(-1366,-420);house()});local(1630,420,1,()=>{c.scale(.84,1);c.translate(-1615,-420);garageFront()})
if(s.leak)R(797,416,73,7,ink)
if(s.hitch)hitch(406,420);local(mailX-452,0,1,mailbox)})
let minutes=Math.floor((s.clock*1.2+480)%1440),dark=clamp((Math.cos(minutes*Math.PI/720)+.1)*1.45,0,1)
R(0,0,960,540,'rgba(7,13,57,'+dark*(loc()?.25:.65)+')')
visitFrame(dt);if(inside)pantry();for(let d of s.drops)if(d.l==loc()){d.v+=900*dt;d.y=Math.min(floor,d.y+d.v*dt);gifts.includes(d.a)?drawGift(gifts.indexOf(d.a),d.x-cam,d.y):isBottle(d.a)?bottle(d.a,d.x-cam,d.y-28,.7):d.a===fuseName?cabinet(d.x-cam,d.y-28,.18):auto.includes(d.a)?carArt(d.a,d.x-cam,d.y-29,74):parcel(d.x-cam-25,d.y-43,50,43)}
ot(x-cam,y,inside?4.55:room?3:2.55)
const goal=currentGoal(),goalWidth=s.job===3||goal.length>18?354:290
box(12,12,goalWidth,77)
T('Jobb: '+jobs[s.job],26,35,19,gold,'left',goalWidth-26)
T('Mål: '+goal,26,65,goal.length>26?16:18,white,'left',goalWidth-26)
box(641,12,213,50);T('Saldo: '+s.money+' kr',748,38,19,gold);lifeRing()
box(382,14,196,43);T('Dag '+day()+'  '+String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0'),480,36,17,mint)
if(s.ill>s.clock)symptoms();if(nap>t){R(0,0,960,540,'#101932df');T('Z z z …',480,269,46,mint);return}
if(panel=='mail')return mailPanel();if(s.intro<2)return firstGoal();if(phone)return mobile()
if(panel=='bed'||panel=='micro')return cabinPanel(dt)
if(panel=='decor')return decorations(true)
if(panel)return menu()
if(room&&s.fixed<4&&!s.bag){pill(14,104,335,40,ink);T('Q  Huset  •  '+s.fixed+' av 4 ferdige',182,124,16,gold,'center',320)}
if(room)btn(658,73,188,43,'Pynt huset',()=>{chosen=-1;panel='decor'},gold)
if(heldLK()){let edge=x-cam<480?616:16;btn(edge,365,328,46,'F  '+(s.bag==gifts[0]?'Ta en øl':'Ta en røyk')+'  •  '+s.lkLeft+' igjen',useLK,gold);btn(edge,417,328,43,'X  Legg ned '+s.bag,drop)}
if(meals.includes(s.bag))btn(640,122,307,49,'G  '+(s.bag=='Eplemost'?'Drikk ':'Spis ')+s.bag,eat,gold);if(isBottle(s.bag))btn(694,123,248,48,'G  Drikk '+s.bag,drink,gold);let a=action();if(a)btn(clamp(x-cam-123,12,700),room?141:inside?149:114,246,43,'E  '+a,use,mint)

if(!document.body.classList.contains('touch'))btn(768,484,180,48,'Q  Mobil',()=>phone='main',gold)}


function centreOpen(clock=s.clock){
  const minute=(clock*1.2+480)%1440
  return minute>=480 && minute<1260
}
function travelCost(dest){
  return dest===4||dest===-3?10:dest===-1?25:20
}
function shiftEndToday(){return (day()-1)*1200+350}
function reconcileDuty(){
  if(!s.duty)return
  if(s.workDay===day()||s.clock>=shiftEndToday()||s.duty.end<shiftEndToday()){
    s.duty=null;redialAt=waking=0;callBackdrop=null;workRing.pause();save()
  }
}
function allowedTrip(dest){
  reconcileDuty()
  if(dest===-1 && (s.workDay===day()||(!s.duty&&s.clock>=shiftEndToday()-25))){
    say('Dagens vakt er over • Ny vakt kl. 06:00')
    return false
  }
  if(dest===4 && (!centreOpen()||!centreOpen(s.clock+travelCost(dest)/1.2))){
    say('Knarvik Senter • Åpent 08–21. Du må rekke fram før stenging.')
    return false
  }
  return true
}
function transportLogo(x,y,z){
  local(x,y,z,()=>{
    pill(0,0,150,42,'#093237',5)
    for(let i=0;i<3;i++){
      for(let j=0;j<5;j++)R(5+i*8+4-j,7+j*5,6,5,i===2?white:gold)
    }
    label('Tokle',36,12,22,white,'left',136)
    label('Transport AS',36,31,16,gold,'left',139)
  })
}
function jobError(reason){
  if(!onRegularShift||shift.penalty>=50||workpiece?.small&&mode==='craft')return say(reason)
  shift.penalty=(shift.penalty||0)+5
  say(reason+'  •  −5 kr')
}
function purchaseScania(){
  if(!s.truckLicence)return say('Ta klasse C hos Statens vegvesen først')
  if(s.ownsScania)return
  purchase(2000,()=>{s.ownsScania=true;s.truck=true})
}
function doubleTest(){if(!s.ownTrailer)return say('Kjøp egen tilhenger på FINN.no først')
  if(atCentre())return say('Start oppkjøringen hjemme');
  if(!s.truckLicence)return say('Bestå klasse C først')
  if(!s.doubleLicence){
    if(s.money<1500)return say('Du trenger 1 500 kr')
    s.money-=1500;save()
  }
  phone=panel=''
  beginYard('double','road',2)
}
let yard
function beginYard(reason,step,count=1){
  mode='yard';buttons=[];down=false
  yard={reason,step,count,checks:[],fork:75,lift:0,pressure:0,secured:0,
    x:730,y:279,speed:0,angle:0,steer:0,angles:[0,0],park:0}
  if(step==='reverse'){
    yard.side=pick(2)?1:-1
    // Start partway through a forward turn out of the bay.
    yard.dock=279-yard.side*26
    yard.x=720
    yard.y=yard.dock+yard.side*52.44
    yard.angle=yard.side*.692
    yard.angles=[yard.side*.19406,-yard.side*.00327]
  }
}
function yardComplete(){
  const a=yard
  if(a.reason==='exam'&&a.step==='reverse'&&a.count===0)return beginYard('exam','lights',0)
  if(a.reason==='exam'&&a.step==='lights')return beginYard('exam','fork')
  if(a.reason==='exam'&&a.step==='lift')return beginYard('exam','reverse')
  if(a.reason==='exam'||a.reason==='double'){
    if(a.reason==='double')s.doubleLicence=true
    else s.truckLicence=true
    save();cancelExam()
    say(a.reason==='double'?'Bestått • Dobbel henger er tilgjengelig':'Klasse C bestått • Kjøp Scania på FINN.no')
    return
  }
  if(a.step==='lift'){
    shift.loaded+=a.unload?-1:1
    if(shift.loaded===3)return beginYard('shift','secure',a.count)
    if(shift.loaded===0){
      buttons=[];down=false;m={id:8};finish();return
    }
    beginYard('shift','fork',a.count)
    yard.unload=a.unload
    return
  }
  if(a.step==='reverse'){
    beginYard('shift','release',a.count)
    return
  }
  if(a.step==='release'){
    beginYard('shift','fork',a.count)
    yard.unload=true
    return
  }
  if(a.step==='secure'){
    mode='travel'
    trip={freight:true,automatic:true,gear:0,pos:0,vel:0,turn:0,distance:0}
    buttons=[];down=false
  }
}
function yardFrame(dt){
  const a=yard
  if(a.step==='breath')return breathTest(a,dt)
  if(a.step==='road')return haulRoad(dt)
  const practice=a.reason!=='shift'
  const titles={release:'Løsne stroppene',lights:'3/6   Lyskontroll',fork:'4/6   Pallejekk',lift:'5/6   Bakløfter',reverse:'6/6   Rygg med henger',secure:'Sikre lasten',choose:'Velg transport'}
  const tips={release:'Dra spennene opp fra festene. Start med nummer 3.',lights:'Klikk på de tre merkede lyspunktene for å teste dem.',fork:'Dra jekken under pallen. Pump håndtaket tre ganger og dra pallen til heisen.',lift:'Hold inne HEV til plattformen står i flukt med gulvet. Skyv så pallen inn.',reverse:'S rygg • W fram • A/D styr. Stopp med bakerste henger i det grønne feltet.',secure:'Dra hver oransje stropp ned til festet med samme nummer.',choose:'Velg vogntoget du skal kjøre på dette skiftet.'}
  background()
  R(0,350,960,190,'#3c4958')
  for(let i=0;i<12;i++)R(i*88,435,54,5,'#82939e')
  if(a.step==='reverse'){reverseRig(a,dt);if(yard!==a||mode!=='yard')return}
  else if(a.step==='lights'||a.step==='choose'){
    lorry(145,424,1.78,0)
    if(a.step==='lights'){
      ;[[158,362],[736,141],[794,371]].forEach(([l,b],i)=>{
        let ok=a.checks.includes(i)
        D(l,b,27+Math.sin(t*6)*3,ok?'#fff0aa88':'#ffc82266')
        D(l,b,16,ok?mint:gold);T(ok?'✓':String(i+1),l,b,18,ink)
        buttons.push([l-27,b-27,54,54,()=>{if(!ok)a.checks.push(i)}])
      })
      if(a.checks.length===3)btn(333,459,294,56,'Godkjenn lys',yardComplete,mint)
    }else{
      btn(90,459,360,56,'Én henger',()=>chooseLoad(1),mint)
      btn(510,459,360,56,'Dobbel henger',()=>chooseLoad(2),gold)
    }
  }else if(a.step==='secure'||a.step==='release'){
    const releasing=a.step==='release'
    box(155,124,650,303,'#243746',steel,6)
    for(let i=0;i<3;i++){
      const l=270+i*210
      box(l-93,178,186,209,'#bf824e')
      for(let j=0;j<6;j++)R(l-87,188+j*31,174,4,'#825436')
      box(l-88,380,176,23,wood)
      T('↑↑',l+54,223,26,white)
      const done=releasing?i>=3-a.secured:i<a.secured
      const y=a.pull===i?clamp(my,147,404):done!==releasing?404:160
      R(l-9,134,18,y-124,'#f2821a');R(l-5,134,3,y-124,gold)
      hex(l,408,16,done?mint:gold)
      box(l-21,y-17,42,34,done?mint:gold);T(String(i+1),l,y,16,ink)
      if(i===(releasing?2-a.secured:a.secured))buttons.push([l-35,releasing?369:125,70,68,()=>a.pull=i])
      if(a.pull===i&&!down&&!paused){
        if((releasing?y<=185:y>=380)&&Math.abs(mx-l)<42){a.secured++;beep(210)}
        else jobError('Stroppen glapp')
        a.pull=null
      }
    }
    if(a.secured===3)btn(287,458,386,56,releasing?'Start lossing':'Kjør til '+shift.delivery,yardComplete,mint)
  }else{tailLift(a,dt);if(yard!==a||mode!=='yard')return}
  box(12,12,936,86)
  let title=a.reason==='double'?'Sertifikat   /   Rygg med dobbel henger':titles[a.step]
  if(a.unload)title='Loss med bakløfter'
  if(a.step==='reverse'&&!a.count){a.tip='S rygg • W fram • A/D styr. Stans med bakenden ved gul strek.'}
  if(a.step==='reverse'&&!a.count)title='2/6  Rygg lastebilen til rampen'
  if(!practice)title='Tokle Transport AS   /   '+(a.step==='fork'?'Pall '+(a.unload?4-shift.loaded:shift.loaded+1)+' av 3   /   ':'')+title.replace(/^\d\/6 +/,'')
  T(title,32,40,22,gold,'left',735);T(a.tip||tips[a.step],32,72,16,white,'left',748)
  btn(807,29,120,49,'Avbryt',practice?cancelExam:leave)
}
function chooseLoad(count){
  shift.trailers=count
  beginYard('shift','fork',count)
}
function tailLift(a,dt){
  const unloading=a.unload
  const steps=unloading?['Grip jekken og dra den under pallen på planet.','Pump håndtaket ned og opp tre ganger.','Trekk pallen ut på bakløfteren.','Dra spaken ned og hold til heisen er nede.','Dra pallen til det grønne feltet på bakken.','Dra utløseren ned for å senke gaflene.','Trekk jekken ut mot venstre.']:['Dra jekken under pallen.','Pump håndtaket ned og opp tre ganger.','Skyv pallen ut på bakløfteren.','Dra spaken opp og hold til heisen er oppe.','Skyv pallen inn på lasteplanet.','Dra utløseren ned for å senke gaflene.','Trekk jekken ut mot venstre.']
  if(a.phase==null){
    a.phase=0
    a.fork=unloading?478:75
    a.lift=unloading?1:0
    a.pump=0
  }
  const floor=405-108*a.lift
  const target=[unloading?738:218,0,475,0,unloading?218:738,0,unloading?57:477][a.phase]
  a.tip=steps[a.phase]
  if(a.phase===3&&a.reason==='exam')a.step='lift'
  if(!paused&&a.grip){
    if(a.phase===1){
      a.pump=clamp((my-(floor-114))/73,0,1)
      if(a.pump>.85)a.pushed=true
      if(a.pushed&&a.pump<.18){
        a.pushed=false;a.pressure++;beep(165)
        if(a.pressure===3){a.phase++;a.grip=false}
      }
    }else if(a.phase===3){
      const lever=clamp((my-218)/52,-1,1)
      a.lift=clamp(a.lift-lever*dt*.63,0,1)
      if(Math.abs(lever)>.1)noise=1
      if(a.lift===(unloading?0:1)){a.phase++;a.grip=false;beep()}
    }else if(a.phase===5){
      a.pressure=clamp(3-(my-floor+33)/15,0,3)
      if(!a.pressure){a.phase++;a.grip=false;beep(215)}
    }else{
      a.fork+=clamp(mx-a.offset-a.fork,-320*dt,320*dt)
      a.fork=clamp(a.fork,45,770)
      if(Math.abs(a.fork-target)<20){
        a.fork=target;a.phase++;a.grip=false;beep()
        if(a.phase===7){a.step='lift';return yardComplete()}
      }
    }
    if(!down){a.grip=false;a.pump=0;a.pushed=false}
  }
  const x=a.fork
  const y=floor
  const cargo=a.phase<2?(unloading?798:278):a.phase===6?(unloading?278:798):x+60
  const base=y-13-a.pressure*4
  box(678,116,295,191,'#17484b',ink,6)
  for(let j=0;j<17;j++)R(690+j*16,123,5,164,'#245857')
  transportLogo(721,155,1.12)
  box(681,299,285,72,navy);wheel(842,379,43);wheel(931,379,43)
  for(let j=0;j<2;j++)local(699,341+j*19,1,()=>{
    c.rotate(Math.atan2(floor-341-j*19,-189))
    box(0,-7,202,14,steel,ink,2);R(16,-4,83,8,gold)
  })
  box(393,floor,295,20,steel,ink,3)
  for(let i=0;i<14;i++)R(399+i*20,floor+4,9,12,ink)
  if(target)R(target-16,y+3,158,8,mint)
  box(cargo-65,base-107,130,93,'#c3854b')
  for(let j=0;j<5;j++)R(cargo-59,base-100+j*17,118,3,'#965733')
  for(let j of [-46,39])R(cargo+j,base-103,8,89,navy)
  box(cargo-69,base-15,138,16,wood);box(cargo-27,base-87,54,45,white)
  T('↑↑',cargo,base-65,22,ink)
  box(x-15,y-36,40,31,'#e8a424')
  R(x,y-14-a.pressure*4,131,8,gold)
  for(let offset of [0,116]){D(x+offset,y-7,8,ink);D(x+offset,y-7,4,steel)}
  local(x,y-30,1,()=>{
    c.rotate(-.28-a.pump*1.19)
    box(-6,-82,12,88,steel,ink,2);pill(-26,-94,52,23,ink);R(-17,-90,34,6,mint)
  })
  function grip(){a.grip=true;a.offset=mx-x}
  if(a.phase===3){
    box(68,116,140,196,navy,steel)
    pill(124,153,28,130,ink)
    T('▲',138,137,19,unloading?steel:mint);T('▼',138,293,19,unloading?mint:steel)
    const h=a.grip?clamp(my,166,270):218
    D(138,h,23,ink);D(138,h,18,gold);D(132,h-6,6,white)
    buttons.push([100,185,76,66,grip])
    bar(238,195,193,a.lift)
  }else if(a.phase===5){
    pill(x-23,y-48,33,64,ink);D(x-7,y-33+(3-a.pressure)*15,13,red)
    buttons.push([x-40,y-62,72,90,grip])
  }else{
    buttons.push([x-107,y-149,240,156,grip])
    if(a.phase===1)T('Pump  '+a.pressure+' / 3',480,185,22,gold)
  }
  T(['Hent pall','Løft gaflene','På plattformen','Bakløfter','Flytt pallen','Senk gaflene','Trekk ut jekken'][a.phase],480,484,20,white)
  bar(240,511,480,a.phase/7)
}

function reverseRig(a,dt){
  const wrap=r=>Math.atan2(Math.sin(r),Math.cos(r))
  let steering=Number(!!keys.d)-Number(!!keys.a)
  let pedal=Number(!!keys.w)-Number(!!keys.s)
  if(down&&my>106&&my<446){steering=clamp((mx-480)/250,-1,1);pedal=clamp((275-my)/125,-1,1)}
  a.speed+=(pedal*(keys.shift?36:92)-a.speed)*Math.min(1,dt*7)
  a.steer+=(steering*.52-a.steer)*Math.min(1,dt*8)
  let travel=a.speed*dt
  let yaw=travel*Math.tan(a.steer)/123
  let cab=wrap(a.angle+yaw)
  let px=a.x+travel*Math.cos(cab),py=a.y+travel*Math.sin(cab)
  let hx=px-36*Math.cos(cab),hy=py-36*Math.sin(cab)
  let prevX=a.x-36*Math.cos(a.angle),prevY=a.y-36*Math.sin(a.angle)
  let rig=[],blocked=px>770||py<152||py>402
  for(let i=0;i<a.count;i++){
    const old=a.angles[i]
    let angle=Math.atan2(hy-prevY+121*Math.sin(old),hx-prevX+121*Math.cos(old))
    // Steerable axles help the trailers track straight at parking speed.
    if(keys.shift&&travel<0&&Math.abs(cab)<.08&&Math.abs(angle)<.18)
      angle*=Math.exp(travel/38)
    if(Math.abs(wrap(angle-(i?rig[0].angle:cab)))>1.12&&travel<0)blocked=true
    rig.push({hx,hy,angle})
    prevX-=160*Math.cos(old);prevY-=160*Math.sin(old)
    hx-=160*Math.cos(angle);hy-=160*Math.sin(angle)
    if(hx<17||hy<145||hy>407)blocked=true
  }
  // Check both ends of the rearmost unit as it passes the dock posts.
  const rearAngle=rig.at(-1)?.angle??cab
  for(const post of [52,249]){
    for(const edge of [a.dock-62,a.dock+62]){
      const dx=post-hx,dy=edge-hy
      const along=dx*Math.cos(rearAngle)+dy*Math.sin(rearAngle)
      const lateral=dy*Math.cos(rearAngle)-dx*Math.sin(rearAngle)
      if(travel<0&&along>-9&&along<(a.count?141:205)&&Math.abs(lateral)<(a.count?42:46))blocked=true
    }
  }
  if(blocked){
    if(!a.blocked&&a.reason==='shift')jobError('Utenfor feltet')
    a.speed=0
  }else{
    a.x=px;a.y=py;a.angle=cab;a.angles=rig.map(v=>v.angle)
  }
  a.blocked=blocked
  if(Math.abs(a.speed)>3)noise=0
  R(0,100,960,440,'#425261')
  for(let i=0;i<14;i++)R(i*76,277,37,4,'#a0a9b5')
  const dock=a.dock
  box(58,dock-55,185,110,'#26564e',mint,4)
  for(let x of [52,249])for(let y of [dock-62,dock+62]){D(x,y,11,ink);D(x,y,8,'#f2792c');D(x,y,4,white)}
  T('RAMPE',151,dock,20,mint)
  R(78,dock-44,4,88,gold)
  for(let u=250;u<400;u+=22)R(u,dock,12,3,mint)
  for(let [i,v] of rig.entries())local(v.hx,v.hy,1,()=>{
    c.rotate(v.angle);R(-35,-5,36,10,steel)
    for(let k of [-38,26])box(-133,k,33,12,ink)
    box(-160,-34,134,68,'#155453',ink)
    R(-155,-27,124,5,gold);T('Tokle Transport AS',-93,-6,13,white,'center',119);T('Henger '+(i+1),-93,13,12,gold)
    for(let k of [-29,20])R(-161,k,6,10,red)
  })
  local(a.x,a.y,1,()=>{
    c.rotate(a.angle)
    box(-35,-38,130,76,'#1c5555');box(95,-38,69,76,'#bf2b28')
    box(136,-32,19,64,'#4e748f')
    R(-30,-30,120,6,gold);T('SCANIA',30,4,17,white)
    for(let k of [-40,40])local(115,k,1,()=>{c.rotate(a.steer);box(-14,-6,28,12,ink)})
  })
  const parked=!blocked&&Math.abs(hx-80)<15&&Math.abs(hy-dock)<15&&Math.abs(cab)<.27&&rig.every(v=>Math.abs(v.angle)<.23)&&Math.abs(a.speed)<4
  a.park=parked?a.park+dt:0
  T(a.count===2?'DOBBEL HENGER':a.count?'ÉN HENGER':'LASTEBIL',148,135,18,gold)
  T('Bakende til strek   '+Math.round(hx-80)+'   /   '+Math.round(hy-dock)+' sideveis',480,449,17,gold)
  bar(340,122,285,Math.min(1,a.park/.8))
  btn(756,473,174,47,'Prøv igjen',()=>beginYard(a.reason,'reverse',a.count))
  T(blocked?'Rett opp ved å kjøre framover':'Hold Shift for styrehjelp • Stans ved gul strek',389,495,18,white)
  if(a.park>=.8)yardComplete()
}
function startLicence(truck){if(truck&&!s.ownTrailer)return say('Kjøp egen tilhenger på FINN.no først')
  if(atCentre())return say('Start oppkjøringen hjemme');
  if(truck&&!s.truckLicence){
    if(s.money<5000)return say('Du trenger 5 000 kr til klasse C')
    s.money-=5000
    save()
  }
  if(!truck&&!s.license){
    if(s.money<900)return say('Du trenger 900 kr til hengerprøven')
    s.money-=900
    save()
  }
  if(!truck)return beginHook('test')
  phone=panel=''
  beginYard('exam','road',0)
}
const scania=new Image()
scania.src='assets/023.png'
function lorry(l,b,z,d){
  if(!scania.naturalWidth)return
  local(l,b,z,()=>{
    c.drawImage(scania,0,-185,378,189)
    transportLogo(39,-134,1)
    for(let axle of [77,127,304]){
      local(axle,-24,1,()=>{
        c.beginPath()
        c.arc(0,0,20,0,Math.PI*2)
        c.clip()
        c.rotate(d/24)
        c.drawImage(scania,-axle,-161,378,189)
      })
    }
  })
}
function startFreight(){
  if(!s.ownsScania){mode='world';return say('Kjøp Scania på FINN.no')}
  shift.delivery=['Åsane terminal','Bergen havn','Mongstad base'][pick(3)]
  shift.loaded=0
  shift.trailers=1
  beginYard('shift',s.doubleLicence?'choose':'fork')
  buttons=[]
  down=false
}
const haulRoutes={
 'Åsane terminal':[[277,414,'Bergen'],[304,389,'E39 Åsane'],[289,355,'Sandviken'],[276,317,'Åsane'],[315,307,'Terminal']],
 'Bergen havn':[[277,414,'Bergen'],[269,426,'Sentrum'],[250,416,'Nøstet'],[237,427,'Dokken'],[237,449,'Havneport']],
 'Mongstad base':[[277,414,'Bergen'],[304,389,'E39 Åsane'],[289,355,'Sandviken'],[276,317,'Åsane'],[266,276,'Nordhordlandsbrua'],[293,247,'Knarvik'],[316,210,'Fv 57'],[296,175,'Isdalstø'],[323,137,'Lindås'],[313,104,'Mongstad']]
}
function routeTurn(route,index){
  if(index+2>=route.length)return 0
  const [u,v]=route[index], [x,y]=route[index+1], [l,h]=route[index+2]
  const change=Math.sin(Math.atan2(h-y,l-x)-Math.atan2(y-v,x-u))
  return Math.abs(change)<.39?0:Math.sign(change)
}
function planControl(a,practice,total){
  if(a.camera!=null)return
  const truck=a.reason==='shift'&&!a.postal
  a.police=truck&&pick(2)===0
  a.camera=!practice&&(truck||pick(3)===0)?total*(.42+pick(27)/100):0
}
function recordDrink(){s.drinkUntil=s.clock+150} // Three in-game hours.
function breathTest(a,dt){
  if(!down)a.blow=false
  const blowing=!paused&&(a.blow||keys[' '])
  if(!paused&&!a.result){
    if(blowing&&a.sample<2.5)a.sample=Math.min(2.5,a.sample+dt)
    if(!blowing&&a.sample>0&&a.sample<2.5){a.sample=0;a.retry=true;beep(175)}
    if(a.sample>=2.5){
      a.analysis+=dt
      if(a.analysis>=1){
        const positive=s.clock<s.drinkUntil
        a.result=positive?'POSITIV':'NEGATIV'
        beep(positive?140:850,.24)
        if(positive){
          s.inbox.unshift({kind:'bill',title:'Promillekontroll',from:'Politiet',day:day(),due:500,breath:true})
          save()
        }
      }
    }
  }
  background();R(0,0,960,540,'#0a1b36a6')
  R(0,301,960,239,'#414e5e')
  for(let i=0;i<10;i++)R(i*111,401,76,6,steel)
  patrolCar(37,354,t)
  for(let x of [65,386]){
    for(let i=0;i<12;i++)R(x-5-i*1.6,355+i*6,10+i*3.2,6,i===4||i===5||i===9?white:'#ff702b')
    box(x-30,426,60,10,ink)
  }
  pill(28,25,904,91,'#08162ff5')
  T('POLITI   /   Promillekontroll',54,54,23,gold,'left')
  const testing=a.sample>=2.5,positive=a.result==='POSITIV'
  T(a.result?positive?'Positiv prøve • 500 kr i bot i postkassen':'Negativ prøve • God tur videre!':testing?'Prøven analyseres …':a.retry&&!blowing?'For kort utblåsing. Prøv igjen og hold til måleren er full.':'Hold inne BLÅS eller mellomrom i 2,5 sekunder uten å slippe.',54,87,18,white,'left',848)
  // Mouthpiece, ventilated housing and backlit LCD.
  pill(523,164,330,315,ink,32);pill(529,169,318,300,'#455571',27)
  pill(538,175,300,281,'#1b2941',22)
  box(578,133,49,51,steel);box(455,126,182,28,white,steel,3)
  for(let i=0;i<4;i++)R(461+i*7,129,3,22,steel)
  for(let i=0;i<13;i++)R(694+9*i,188,5,17,ink)
  T('ALKOMETER',608,198,16,white)
  pill(552,222,272,120,ink);pill(558,228,260,108,positive?'#ffa492':'#acf5d9')
  T(a.result||(testing?'ANALYSE':blowing?'BLÅS …':'KLAR'),688,264,30,ink)
  for(let i=0;i<20;i++)R(573+i*11.6,298,9,21,i<a.sample*8?ink:'#548d86')
  if(blowing&&!testing)for(let i=0;i<4;i++)R(359+(t*124+23*i)%90,136+Math.sin(i+t*9)*9,15,4,mint)
  if(a.result)btn(565,370,246,62,'Fortsett turen',()=>{
    a.step='road';a.gripping=a.braking=false;down=false;keys={};buttons=[]
  },mint)
  else if(!testing)btn(565,370,246,62,blowing?'Hold …':'BLÅS',()=>a.blow=true,blowing?gold:mint,22)
  else T('Vent …',688,401,22,gold)
}
function cameraIcon(x,y,z=1,police=false){
  local(x,y,z,()=>{
    pill(-16,-16,32,32,white,8);pill(-14,-14,28,28,'#1167ce',6)
    if(police){T('P',0,0,21,white);return}
    R(-10,-6,20,13,white);R(-6,-9,10,4,white)
    D(0,0,5,'#084397');D(0,0,2,'#9adcff')
  })
}
function checkCamera(a,dt){
  if(a.flash>0)a.flash-=dt
  if(!a.camera||a.distance<a.camera)return
  a.camera=0
  if(a.police){
    Object.assign(a,{step:'breath',speed:0,gripping:false,braking:false,blow:false,sample:0,analysis:0})
    keys={};down=false;buttons=[];beep(470,.16);return
  }
  const speed=Math.round(a.speed*3.6)
  if(speed<=60)return
  a.flash=2.5
  s.inbox.unshift({kind:'bill',title:'Fartsbot',from:'Politiet',day:day(),due:500,speed})
  beep(1250,.12);save()
}
function cameraPanel(a){
  if(a.flash>0){
    if(a.flash>2.3)R(0,0,960,540,'rgba(255,255,245,'+((a.flash-2.3)*4)+')')
    pill(303,170,354,38,'#871d30',8);T('Fartsbot • 500 kr i postkassen',480,189,18,white)
  }else if(a.camera){
    c.save()
    if(document.body.classList.contains('touch'))c.translate(157,0)
    pill(102,165,147,46,'#091e38ed',9)
    if(a.police)T('POLITI',135,188,15,white)
    else{D(126,188,19,red);D(126,188,15,white);T('60',126,188,17,ink)
    }
    cameraIcon(a.police?175:169,188,.88,a.police)
    T(Math.ceil(a.camera-a.distance)+' m',214,188,15,white,'center',57)
    c.restore()
  }
}
function gpsPanel(route,index,progress,camera,length,police){
  const [u,v]=route[index], [x,y]=route[index+1]
  const px=u+(x-u)*progress,py=v+(y-v)*progress
  const zoom=route[1][2]==='Knarvik'?4:route[1][2]==='Sentrum'?2.5:1.2
  box(658,319,285,210,ink,steel,3)
  c.save();c.beginPath();c.rect(666,351,269,170);c.clip()
  c.translate(797,445);c.scale(zoom,zoom);c.translate(-px,-py)
  R(-300,-300,1300,1300,'#275d84');bergenTerrain()
  c.beginPath()
  route.forEach(([l,h],i)=>i?c.lineTo(l,h):c.moveTo(l,h))
  c.lineWidth=8/zoom;c.strokeStyle=ink;c.stroke()
  c.lineWidth=5/zoom;c.strokeStyle=mint;c.stroke()
  D(x,y,6/zoom,gold)
  D(...route.at(-1).slice(0,2),8/zoom,red)
  local(px,py,1/zoom,()=>{c.rotate(Math.atan2(y-v,x-u));c.beginPath();c.moveTo(14,0);c.lineTo(-9,-9);c.lineTo(-9,9);c.closePath();c.fillStyle=white;c.fill()})
  c.restore()
  if(camera){
    const k=Math.floor(camera/length),f=camera/length-k
    const [a,b]=route[k],[l,h]=route[k+1]
    cameraIcon(clamp(797+zoom*(a+(l-a)*f-px),683,911),clamp(445+zoom*(b+(h-b)*f-py),370,502),.86,police)
  }
  T(route.at(-1)[2]+'   •   '+(index+1)+' / '+(route.length-1),800,336,16,mint)
  T('N ↑',910,365,14,white)
}
const cockpitArt=loadSprite('cab0')
const vitoArt=loadSprite('cab1')
const rimX=457,rimY=420,rimRadius=108
function onRim(){
  return Math.abs(Math.hypot(mx-rimX,my-rimY)-rimRadius)<31
}
function gripWheel(a){
  if(!onRim()||paused)return
  a.gripping=true
  a.mouseAngle=Math.atan2(my-rimY,mx-rimX)
  a.targetAngle=a.rotation
  a.handAngle=a.mouseAngle-a.rotation
  a.velocity=0
}
function steerWheel(a,dt){
  if(!down||paused||ringing())a.gripping=false
  if(a.gripping&&Math.hypot(mx-rimX,my-rimY)>36){
    const angle=Math.atan2(my-rimY,mx-rimX)
    const change=angle-a.mouseAngle
    a.targetAngle=clamp(a.targetAngle+Math.atan2(Math.sin(change),Math.cos(change)),-2.3,2.3)
    a.mouseAngle=angle
  }
  const keyboard=Number(!!keys.d)-Number(!!keys.a)
  if(keyboard&&!paused)a.targetAngle=keyboard*(a.vito?.77:1.24)
  else if(!a.gripping||a.keyboard)a.targetAngle=0
  a.keyboard=keyboard
  const spring=a.gripping?270:39+a.speed*1.45
  const damping=a.gripping?26:1.65*Math.sqrt(spring)
  for(let i=0;i<4;i++){
    const torque=spring*(a.targetAngle-a.rotation)-damping*a.velocity
    a.velocity+=torque*dt/4
    a.rotation=clamp(a.rotation+a.velocity*dt/4,-2.3,2.3)
  }
  return Math.tanh(a.rotation*.92)
}
function driverArm(a){
  const angle=a.handAngle+a.rotation
  const x=rimX+rimRadius*Math.cos(angle),y=rimY+rimRadius*Math.sin(angle)
  const baseX=284+Math.max(0,x-rimX)*.65
  const reach=Math.hypot(x-baseX,y-613)
  local(x,y,1,()=>{
    c.rotate(Math.atan2(613-y,baseX-x)-Math.PI/2)
    pill(-22,0,44,84,ink)
    pill(-18,2,36,76,'#c17a51')
    R(-10,8,23,58,'#eea16c')
    pill(-33,47,66,reach,ink)
    pill(-28,53,56,reach,'#cc7709')
    R(-19,53,41,reach,'#ffcc12')
    R(11,56,8,reach,'#fff150')
    for(let h of [79,108]){
      R(-28,h,56,18,'#8ea0a6');R(-19,h,41,18,'#e3ecee')
    }
    box(-25,36,50,19,'#263449',ink,3)
    box(-11,32,25,26,'#586676',ink,3);R(-6,38,15,13,ink);R(-3,43,9,3,mint)
    pill(-23,-16,46,52,ink)
    pill(-19,-13,38,45,'#df895b')
    for(let j=0;j<4;j++){
      let l=-26+j*12,h=-24+Math.abs(j-1.5)*4
      pill(l,h,17,32,ink,7);pill(l+3,h+3,11,25,'#ffb57b',5)
      R(l+4,h+6,8,6,'#ffd29a');R(l+4,h+19,9,3,'#bd6743')
    }
    pill(6,-1,25,29,ink);pill(9,2,19,22,'#ffc187')
  })
}
function steeringRim(a){
  local(rimX,rimY,1,()=>{
    c.rotate(a.rotation)
    for(let j of [-1,1]){
      box(j<0?-106:26,-15,80,34,'#52515a',ink,4)
      R(j<0?-99:32,-10,67,4,'#bbbdbe')
      for(let i=0;i<3;i++)box(j*(58+i*11)-4,-3,9,10,'#e33e28',ink,2)
    }
    box(-18,27,36,79,'#494954');R(-10,37,6,62,steel)
    function arc(radius,width,color,start=0,end=Math.PI*2){
      c.beginPath();c.arc(0,0,radius,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    arc(108,31,'#070c18');arc(108,24,'#332833');arc(110,16,'#161724')
    arc(117,3,'#826268');arc(102,2,'#b63530')
    for(let i=0;i<72;i++)arc(106,2,'#df6751',i*.0873,i*.0873+.042)
    arc(108,24,gold,-1.632,-1.51)
    D(0,0,51,ink);D(0,0,46,'#787787');D(0,0,42,'#1d2029')
    if(a.vito||a.reason==='trailer')mercedesStar();else if(a.postal){postLogo(0,0,38,true)}else T(a.reason==='trailer'?'VITO':'SCANIA',0,2,17,white);R(-18,15,36,3,red)
  })
  if(!a.gripping)a.handAngle=-2.74-a.rotation
  driverArm(a)
}

function roadShape(route,length,short){
  const bends=route.slice(1,-1).map((_,i)=>routeTurn(route,i))
  return d=>{
    let x=short?.17*Math.sin(d/37)+.08*Math.sin(d/17):.56*Math.sin(d/68)+.22*Math.sin(d/28)
    for(let i=0;i<bends.length;i++){
      x+=bends[i]*(short?.32:.54)*(1+Math.tanh((d-length*(i+1))/(short?12:22)))
    }
    return x
  }
}
function drawRoadView(a,curve,toEnd){
  background()
  c.save();c.translate(0,28);c.scale(1,.84)
  R(0,175,960,219,'#476c45')
  for(let i=0;i<174;i++){
    const depth=(i+4)/178,dist=11/depth-11
    const center=480+depth*314*(curve(a.distance+dist)-curve(a.distance)-a.offset)
    const w=(a.vito?174:345)*depth,y=175+i,mark=Math.floor((a.distance+dist)/6)%2===0
    R(center-w-9,y,w*2+18,2,mark?'#969795':'#b2ad97')
    R(center-w,y,w*2,2,mark?'#464f5a':'#49525c')
    R(center-w*(a.vito?2.83:1.54),y,w*(a.vito?1.93:.62)+1,2,mark?'#444d59':'#47505c')
    R(center-w*(a.vito?2.82:1.53),y,Math.max(1,5*depth),2,white)
    R(center-w*.9,y,Math.max(2,9*depth),2,'#ffc526')
    R(center+w*.96,y,Math.max(2,6*depth),2,white)
    for(let side of [-1,1]){
      if(mark&&!a.vito)R(center+side*w/3,y,Math.max(1,6*depth),2,white)
    }
    if(dist<=toEnd&&toEnd-dist<9){
      for(const side of [-1,1])R(center+side*w*.54,y,6*depth,2,mint)
    }
  }
  for(let j=12;j>=0;j--){
    const d=j*14+14-a.distance%14,z=11/(d+11)
    for(let side of [-1,1]){
      let l=480+z*((side<0?-580:a.vito?227:435)+314*(curve(a.distance+d)-curve(a.distance)-a.offset))
      let h=175+z*174
      R(l-6*z,h-83*z,12*z,83*z,white);R(l-6*z,h-77*z,12*z,15*z,red)
      for(let k=0;k<8;k++)R(l+side*139*z-13*k*z,h-(260-24*k)*z,(k*26+17)*z,27*z,'#214c3e')
    }
  }
  if(a.traffic> -2){
    const d=Math.max(0,a.traffic),z=11/(11+d)
    const l=480+z*314*(curve(a.distance+d)-curve(a.distance)-a.offset-(a.vito?1.04:1.3))
    trafficCar(l,175+174*z,z*1.28,a.trafficColor)
  }
  if(a.camera>a.distance&&a.camera-a.distance<100){
    const d=a.camera-a.distance,z=11/(11+d)
    local(480+z*((a.vito?252:462)+314*(curve(a.camera)-curve(a.distance)-a.offset)),175+174*z,z,()=>{
      if(a.police){patrolCar(-196,0,t);return}
      R(-7,-168,14,168,steel);R(2,-168,5,168,ink)
      box(-38,-221,76,102,'#bfcad1',ink,5)
      box(-28,-213,56,48,ink);D(0,-189,17,'#31639a');D(0,-189,11,ink);D(-5,-195,4,white)
      R(-21,-153,42,20,gold);cameraIcon(0,-78,2)
    })
  }
  if(toEnd<90){
    const z=11/(toEnd+17)
    const x=480+z*((a.vito?235:403)+314*(curve(a.distance+toEnd)-curve(a.distance)-a.offset))
    local(x,175+174*z,z,()=>{
      R(-5,-142,10,142,steel)
      box(-55,-210,110,115,'#145aab',white,5)
      T('P',0,-153,87,white)
    })
  }
  c.restore()
  if(a.postal){
    R(0,0,960,48,ink)
    for(let j=0;j<317;j++){
      const w=80-j*.18
      R(0,j,w,2,ink);R(960-w,j,w,2,ink)
    }
    R(0,313,960,230,'#242939')
    R(0,321,960,8,a.postal?'#de2932':steel)
    pill(288,332,341,145,ink)
    for(let x of [387,530]){
      D(x,394,57,steel);D(x,394,54,ink)
      for(let j=0;j<20;j++)local(x,394,1,()=>{c.rotate(j*.25-.85);R(-48,0,7,2,white)})
      local(x,394,1,()=>{c.rotate(a.speed*.11-.65);R(-44,-2,44,4,red)})
    }
    if(a.postal)postLogo(103,25,42,true)
  }else if((a.vito||a.reason==='trailer')&&vitoArt.naturalWidth)c.drawImage(vitoArt,0,0)
  else if(cockpitArt.naturalWidth)c.drawImage(cockpitArt,0,0)
  else R(0,320,960,220,ink)
}
function haulRoad(dt){
  const a=yard, mapDrive=a.reason==='map', practice=!mapDrive&&a.reason!=='shift'
  const route=a.route||haulRoutes[practice?(a.count===2?'Mongstad base':'Åsane terminal'):shift.delivery]
  if(a.segment==null)Object.assign(a,{segment:0,offset:0,distance:0,speed:0,errors:0,rotation:0,targetAngle:0,velocity:0})
  if(a.traffic==null){
    a.traffic=62+pick(45)
    a.trafficColor=colors[pick(colors.length)]
  }
  const length=mapDrive?144/(route.length-1):330
  const total=length*(route.length-1)
  planControl(a,practice,total)
  const steering=steerWheel(a,dt)
  const brake=keys.s||keys.arrowdown||keys[' ']||a.braking&&down
  const gas=keys.w||keys.arrowup
  const curve=roadShape(route,length,mapDrive)
  const limit=a.manual&&!a.cruised?total-32:total
  if(!paused){
    const cruise=16
    const acceleration=brake?-42:a.shifting?-1:gas?14:a.gripping?clamp((cruise-a.speed)*2,-9,11):-5
    const safe=limit<total?Math.max(0,(limit-a.distance)*.55):Math.sqrt(11*Math.max(0,limit-a.distance))
    a.speed=clamp(a.speed+dt*acceleration,0,Math.min(safe,a.manual?gearLimit[a.gear]:36))
    if(mapDrive&&a.departure.fail&&a.distance>10){
      a.departure.fail=false
      s.broken=weakestPart()
      s.wear[s.broken]=0;updateMotor();s.roadFault=true;s.safeTrip=true
      motor.pause();mode='breakdown';save();return
    }
    const travel=Math.min(a.speed*dt,limit-a.distance)
    a.offset+=steering*travel*.066-(curve(a.distance+travel)-curve(a.distance))
    a.distance+=travel
    checkCamera(a,dt)
    if(a.step==="breath")return breathTest(a,0)
    a.traffic-=travel+dt*15
    if(a.traffic< -5){
      a.traffic=108+pick(85)
      a.trafficColor=colors[pick(colors.length)]
    }
    if(a.speed>2){noise=0;fx[0].playbackRate=.73+a.speed/55}
  }
  if(!paused){
    if(a.vito?(a.offset>.62||a.offset< -1.52):(a.offset>1.04||a.offset< -1.62))return roadAccident(a,false)
    if(a.traffic<3&&a.traffic> -2&&Math.abs(a.offset+(a.vito?1.04:1.3))<.42)return roadAccident(a,true)
  }
  if(!paused&&a.segment<route.length-2&&a.distance>=(a.segment+1)*length){
    const expected=routeTurn(route,a.segment)
    const lane=Math.abs(a.offset)<.34?0:Math.sign(a.offset)
    if(!mapDrive&&(lane!==expected||practice&&a.speed*3.6>80&&expected)){
      const msg=lane!==expected?'Feil felt i krysset':'For høy fart i svingen'
      if(practice&&++a.errors>=3){say('Tre feil • Kjør prøveruten på nytt');return beginYard(a.reason,'road',a.count)}
      if(practice)say(msg);else jobError(msg)
    }
    a.segment++
    beep()
  }
  const turn=routeTurn(route,a.segment),last=a.segment===route.length-2
  const remaining=(a.segment+1)*length-a.distance
  const parked=total-a.distance<3&&a.speed<.5
  function park(){
      down=false;buttons=[]
      if(mapDrive)return arriveByRoad(a.departure)
      if(a.postal){
        begin('post','Posten')
        task.load=shift.load
        return doorstep()
      }
      if(a.reason==='trailer'){
        exam.reason='parking'
        return openScene('drive')
      }
      if(!practice)return freightDock()
      return beginYard(a.reason,'reverse',a.count)
  }
  const target=route[a.segment+1][2]
  const direction=last?'Parkering':turn<0?'← Venstre':turn>0?'Høyre →':'↑ Rett fram'
  const next=last?target:route[a.segment+2][2]
  drawRoadView(a,curve,total-a.distance)
  if(!mapDrive&&!last&&remaining<145){
    for(let i=-1;i<=1;i++){
      let x=480+i*226
      box(x-109,95,218,64,'#14554c',i===turn?mint:white,2)
      T(i===turn?next:['Sentrum','Gjennomgang','Lokalvei'][i+1],x,114,17,white,'center',202)
      T(['↖','↑','↗'][i+1],x,142,22,white)
    }
  }
  pill(89,55,712,36,'#071222ed',8)
  T(mapDrive?route.at(-1)[2]:practice?'Prøve • '+a.errors+'/3 feil':a.postal?'Posten  '+(shift.stop+1)+'/3':shift.delivery,102,73,16,gold,'left',161)
  T(direction+'  '+next+'   '+Math.ceil(remaining)+' m',435,73,17,mint,'center',342)
  T(parked?'Fremme':limit<total&&limit-a.distance<26?'Gir opp til 4.':total-a.distance<26?'Bremsehjelp':mapDrive?'Følg veien':turn?(practice?'Maks 80 km/t':'Følg GPS-en'):'Hold midtfeltet',788,73,15,white,'right',164)
  btn(811,54,85,37,'Avbryt',mapDrive?cancelMapDrive:practice?cancelExam:leave,navy,14)
  if(!a.manual){
  pill(81,346,193,75,'#080e18f5',8)
  T(Math.round(a.speed*3.6)+' km/t',176,370,26,white)
  T('D    •    '+(brake?'BREMS':gas?'GASS':a.gripping?'CRUISE':'FRIRULL'),176,402,15,brake?red:mint)
  if(!a.vito)for(let i=-1;i<=1;i++){
    const lane=Math.abs(a.offset)<.34?0:Math.sign(a.offset)
    const active=i===lane
    pill(108+i*47+47,432,40,30,active?(lane===turn?mint:gold):ink,6)
    T(['↖','↑','↗'][i+1],175+i*47,447,20,active?ink:white)
  }
  }else mapStick(a)
  if(!a.gripping&&!paused)buttons.push([rimX-139,rimY-139,278,278,()=>gripWheel(a)])
  steeringRim(a)
  if(!down)a.braking=false
  if(!document.body.classList.contains('touch'))btn(a.manual?569:34,480,a.manual?82:120,43,'Brems',()=>a.braking=true,'#8b292e',17)
  if(parked){
    btn(307,224,346,53,'Parker • '+target,park,'#126351',19)
  }else if(!a.gripping&&!a.shifting&&a.speed<1){
    pill(239,239,482,45,ink)
    const touch=document.body.classList.contains('touch')
    const hint=touch?'Styr med pilene eller rattet • Hold Gass'+(a.manual?' • Dra girkula':''):
      a.manual?'Mus eller A/D styrer • W/S gass og brems • Dra girkula':'Mus eller A/D styrer  •  W gass  /  S brems'
    T(hint,480,262,16,white,'center',464)
  }
  gpsPanel(route,a.segment,clamp(a.distance/length-a.segment,0,1),a.camera,length,a.police)
  cameraPanel(a)
}
function freightDock(){beginYard('shift','reverse',shift.trailers)}
let waking=0
function wakeScene(dt){
  waking=Math.max(0,waking-dt)
  const phase=1-waking/2.6
  const rise=clamp((phase-.25)*2,0,1)
  background(1);caravan()
  local(169,349,1,()=>{
    c.rotate((rise-1)*1.42)
    let img=mailTiles[2]
    if(img)c.drawImage(img,0,0,148,215,-47,-122,94,137)
  })
  R(110,356,230,45,'#337686')
  for(let j=0;j<8;j++)R(120+j*28,359,6,40,'#77a695')
  if(phase<.43)T('Z z z',99,239-phase*60,26,white)
  R(0,0,960,540,'rgba(13,19,60,'+(.7*(1-phase))+')')
  pill(322,43,316,72,ink);T('06:00   /   Dag '+day(),480,80,26,gold)
  let shutter=270*Math.pow(1-clamp(phase*3,0,1),2)
  R(0,0,960,shutter,ink);R(0,540-shutter,960,shutter,ink)
}
function forecourt(){
  R(0,86,960,13,'#164b50');R(0,99,960,5,mint)
  for(let x of [11,927]){R(x,104,22,238,'#566679');R(x+3,104,6,230,steel)}
  for(let x=52;x<950;x+=150){R(x,105,80,4,white);R(x-8,109,96,4,'#fff9c848')}
  for(let i=0;i<18;i++)R(12+i*54,363,30,3,'#202d37')
}

const tankSize=55, tripLitres=5,dieselPrice=()=>[20,19,21,22,20,18,19,20,21,19][(day()-1)%10]
s.fuel ??= tankSize
let pump=null
function fuelMeter(x,y,litres){
  let low=litres<=2*tripLitres, color=low?gold:mint
  pill(x,y,238,39,ink,7)
  T('DIESEL',x+40,y+20,15,color)
  const segments=tankSize/tripLitres,step=88/segments
  for(let i=0;i<segments;i++){
    R(x+72+i*step,y+11,step-2,17,'#415269')
    R(x+72+i*step,y+11,(step-2)*clamp(litres/tripLitres-i,0,1),17,color)
  }
  T(Math.ceil(litres)+'/'+tankSize+' L',x+198,y+20,16,color,'center',72)
}
function fuelDrive(a){
  if(a.postal||a.freight)return
  let remaining=s.fuel-tripLitres*clamp(a.pos/908,0,1)
  fuelMeter(16,79,remaining)
  if(s.fuel-tripLitres<=10){
    let left=Math.floor(s.fuel/tripLitres)-1
    pill(267,79,677,39,ink,7)
    T(left?'Lite diesel! Etter turen har du nok til '+left+(left==1?' tur':' turer')+'.':'Siste tur! Velg Bensinstasjon på kartet før neste tur.',605,99,18,left?gold:red)
  }
}
function visitPump(){
  if(s.fuel>=tankSize)return say('Tanken er allerede full')
  if(s.money<dieselPrice() && s.fuel>=tripLitres)return say('Du har diesel til en tur, men mangler penger til å fylle')
  pump={price:dieselPrice(),from:mode,stage:0,litres:0,drag:false,flow:false};advanceTime(5)
  mode='fuel';panel='';buttons=[]
}
function leavePump(){
  mode=pump.from;panel='car';pump=null;buttons=[]
}
function pumpRelease(){
  let p=pump
  if(p.drag && !paused && !ringing()){
    if(p.stage===0 && Math.hypot(mx-447,my-269)<52)p.stage=1
    else if(p.stage===2 && mx>=752 && Math.abs(my-340)<58){
      let bill=p.litres*p.price
      if(bill>s.money && s.fuel+p.litres>tripLitres)return say('For lav saldo')
      let paid=Math.min(bill,Math.max(0,s.money))
      s.money-=paid
      s.fuel+=p.litres
      s.fuelDebt=(s.fuelDebt||0)+bill-paid
      p.stage=3
      save()
    }
  }
  p.flow=p.drag=false
}
function pumpFrame(dt){
  let p=pump, limit=Math.min(tankSize-s.fuel,Math.max(tripLitres-s.fuel,Math.floor(s.money/p.price)))
  if(!down||paused)p.flow=p.drag=false
  if(p.flow && p.stage===1){
    p.litres=Math.min(limit,p.litres+dt*6)
    if(p.litres>=limit){p.flow=false;p.stage=2}
  }
  let litres=Math.floor(p.litres),bill=litres*p.price
  background()
  R(0,310,960,230,'#414e60');forecourt()
  for(let i=0;i<10;i++)R(i*105,378,64,6,'#8891a0')
  box(16,14,928,65,ink)
  T('KNARVIK  /  DIESEL',40,47,23,gold,'left')
  T(p.price+' kr/L',360,47,19)
  T('Saldo  '+s.money+' kr',577,47,19,mint)
  fuelMeter(690,27,s.fuel+litres)
  if(p.stage<2){
    s.truck?lorry(386,355,1.34,0):van(386,355,1.52,colors[s.car],0)
    R(72,127,232,234,'#142535');R(63,118,229,245,ink);R(70,125,215,230,'#178678')
    R(76,131,203,105,ink)
    T('DIESEL   01',177,152,17,mint)
    T(litres+' L',177,184,28,white)
    T(bill+' kr',177,216,21,gold)
    for(let j=0;j<6;j++)R(81,264+j*8,36,4,ink)
    box(232,248,40,72,navy,ink,2);T('D',252,274,24,mint)
    D(252,301,6,p.flow?mint:gold)
    R(128,243,91,100,ink);R(46,355,266,16,steel)
    D(447,269,22+3*Math.sin(t*5),gold);D(447,269,15,ink)
    let u=p.stage?447:p.drag?mx:178,h=p.stage?269:p.drag?my:284
    c.beginPath();c.moveTo(94,298);c.bezierCurveTo(62,433,u-55,410,u-20,h+28)
    c.lineWidth=16;c.strokeStyle=ink;c.stroke();c.lineWidth=6;c.strokeStyle='#475368';c.stroke()
    if(p.flow){c.save();c.setLineDash([8,24]);c.lineDashOffset=-t*90;c.strokeStyle=mint;c.stroke();c.restore()}
    c.lineWidth=1
    R(u-8,h-15,43,10,steel);R(u+28,h-11,10,13,steel)
    R(u-34,h-11,40,18,mint);R(u-34,h+5,12,32,mint)
    R(u-22,h+26,30,8,mint);R(u+1,h+4,7,24,mint)
    R(u-15,h+7,6,12,steel);R(u-28,h-7,25,4,white)
    if(!p.stage)buttons.push([123,241,111,107,()=>p.drag=true])
  }else{
    pill(143,118,684,272,ink,20);pill(138,108,684,272,'#485975',20)
    pill(152,120,655,249,navy,15);pill(167,128,626,88,'#0b262e')
    for(let j=0;j<5;j++)D(744+j*9,142,3,p.stage===3||j<=Math.floor(t*5)%5?mint:ink)
    T(p.stage===3?'Betaling godkjent':'Kortterminal',480,146,25,mint)
    T(litres+' L   ×   '+p.price+' kr     =     '+bill+' kr',480,194,26,white)
    if(p.stage===2){
      T(bill>s.money?'Nødfylling • '+(bill-s.money)+' kr trekkes fra neste inntekt':'Dra kortet helt til høyre →',480,234,18,gold)
      R(163,322,633,25,ink);R(181,331,594,5,steel)
      T('▶   ▶   ▶',493,303,20,mint)
      R(747,314,37,41,mint)
      let u=p.drag?clamp(mx,207,765):207
      R(172,328,Math.max(0,u-172),8,mint)
      pill(u-69,271,138,86,'#f5bd42',9);R(u-69,322,138,15,ink)
      box(u-60,284,27,22,'#ffde8b',wood,2);R(u-49,284,3,22,wood);T('ØYVIND',u+14,298,16,ink);D(u+43,347,7,red);D(u+51,347,7,white)
      buttons.push([138,271,138,86,()=>p.drag=true])
    }else{
      T('På tanken   '+s.fuel+' / '+tankSize+' L',480,252,23,mint)
      T('Nok til '+Math.floor(s.fuel/tripLitres)+' turer',480,300,20)
      if(s.fuelDebt)T('Til trekk ved inntekt   '+s.fuelDebt+' kr',480,343,17,gold)
    }
  }
  box(16,399,928,125,ink)
  T(['Dra den grønne pistolen til tanklokket og slipp', 'Hold inne for å fylle • Slipp ved ønsket antall liter', 'Dra kortet til det grønne feltet og slipp','God tur, Øyvind!'][p.stage],480,428,20,white)
  if(p.stage<3)btn(38,459,162,47,'Avbryt',leavePump,navy)
  if(p.stage===1){
    btn(239,459,276,47,p.flow?'Fyller …':'Hold inne • Fyll',()=>p.flow=true,mint)
    if(litres)btn(547,459,360,47,'Betal '+bill+' kr',()=>{p.litres=litres;p.stage=2},gold)
  }
  if(p.stage===3)btn(307,459,346,47,'Tilbake til kartet',leavePump,gold)
}


function bergenTerrain(){
R(46,91,564,405,'#275d84')
for(let j=0;j<110;j++)R(46+j*137%562,95+j*j*29%398,6+j%10,2,'#39769a')
function stroke(points,color,width,fill){
c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
c.strokeStyle=color;c.lineJoin='round';c.lineWidth=width;c.stroke()
if(fill){c.fillStyle=fill;c.fill()}}
let island=p=>stroke(p,'#78bcb4',7,'#659971')
island([60,90,193,62,256,91,221,126,199,128,186,152,158,154,127,188,103,178,135,138,82,150,60,90])
island([106,250,159,189,190,159,220,133,246,130,307,91,363,92,311,141,300,174,256,198,217,212,185,240,142,243,106,250])
island([249,213,304,187,331,142,395,94,456,56,489,90,470,133,425,158,408,203,356,204,319,226,284,221,249,213])
island([454,214,480,169,518,143,551,70,640,69,619,221,586,205,550,219,517,195,454,214])
island([58,351,83,306,90,268,124,256,117,306,86,349,86,404,49,435,58,351])
island([121,422,129,355,171,279,203,269,197,309,218,325,184,361,175,403,121,422])
island([191,516,197,481,221,455,231,427,259,415,279,375,267,350,245,345,240,304,272,258,309,271,345,325,371,315,392,351,435,368,465,406,531,401,641,333,649,531,254,503])
island([357,238,428,225,471,249,504,234,548,255,586,236,615,254,614,306,574,293,520,340,467,356,415,320,384,285,357,238])
for(let [u,b] of [[121,119],[189,203],[305,176],[411,124],[529,173],[448,292],[525,288],[393,413],[434,448],[313,453],[156,344]]){
for(let j=0;j<3;j++){let h=b-j%2*8,l=u+j*12;R(l-2,h,4,6,'#405f49');for(let k=0;k<5;k++)R(l-2-k,h-15+k*3,4+2*k,4,'#316c54')}}
let main=[277,414,304,389,289,355,276,317,266,276,293,247,316,210,369,187,386,148,441,92]
for(let p of [...Object.values(haulRoutes).map(route=>route.flatMap(([x,y])=>[x,y])),[386,148,419,126,427,159],[369,187,381,196],[304,389,328,443,342,491],[293,247,383,260,467,284,523,301],[277,414,244,450,222,482],[304,389,377,361,422,394],main]){
stroke(p,'#354954',8);stroke(p,p==main?'#ffe593':'#ede5cc',4)}
}
const mapPoints=[[-3,427,159,'Hjem'],[4,316,210,'Knarvik Senter'],[-1,277,414,'Jobb'],[-2,381,196,'Jakob'],[-5,342,491,'Kristoffer'],[-6,276,317,'Bjarte'],[-7,422,394,'Bensinstasjon'],[-8,523,301,'Bossdyngen'],[-9,222,482,'LK']]

function drivingRoute(from,to){
  const junctions={
    north:[386,148,'E39'],east:[369,187,'Knarvik øst'],
    bridge:[293,247,'Nordhordlandsbrua'],valley:[266,276,'Vågsbotn'],
    south:[304,389,'Bergen'],hub:[289,355,'Sandviken']
  }
  const nodes=new Map(mapPoints.map(([id,l,h,name])=>[id,[l,h,name]]))
  for(const [id,point] of Object.entries(junctions))nodes.set(id,point)
  const roads=[[-3,'north','east',4,'bridge','valley',-6,'hub','south',-1],[-2,'east'],[-8,'bridge'],[-5,'south'],[-7,'south']]
  const queue=[[from]],seen=new Set([from])
  for(const path of queue){
    const node=path.at(-1)
    if(node===to){
      const points=path.map(id=>nodes.get(id))
      return points.filter((point,i)=>i===0||i===points.length-1||routeTurn(points,i-1)!==0)
    }
    for(const road of roads){
      const index=road.indexOf(node)
      if(index<0)continue
      for(const id of [road[index-1],road[index+1]]){
        if(id==null||seen.has(id))continue
        queue.push([...path,id])
        seen.add(id)
      }
    }
  }
  return [nodes.get(from),nodes.get(to)]
}
function startMapDrive(a){
  beginYard('map','road',0)
  yard.route=drivingRoute(a.origin,a.dest)
  yard.vito=!s.truck
  yard.manual=!a.automatic
  yard.gear=a.automatic?0:1
  yard.destination=a.dest
  yard.departure=a
  yard.cruised=a.automatic
}
function cancelMapDrive(){
  buttons=[]
  down=false
  mode=yard.departure.from
  if(mode!=='scrapLot')panel='car'
}
const stickSlots=[[0,0],[68,386],[68,490],[150,386],[150,490],[232,386],[232,490]]
const gearLimit=[0,5,9,13,19,26,36]
function shiftAdvice(a){
  if(a.manual&&!a.cruised&&a.distance>91)return a.gear+1
  if(a.gear<6&&a.speed>=gearLimit[a.gear]*.72)return a.gear+1
  return 0
}
function changeGear(a,n){
  if(n<1||n>6||Math.abs(n-a.gear)!==1)return say('Velg nabogiret')
  if(n>a.gear&&n!==shiftAdvice(a))return say('Gi mer gass før du girer opp')
  if(n<a.gear&&a.speed>gearLimit[n]+1)return say('Brems før du girer ned')
  a.gear=n
  if(n>=4)a.cruised=true
  beep(195,.09)
}
function gearTarget(current,advice){
  // A wide gate, with a small neutral band. Prefer the suggested gear on a close call.
  if(mx<0||mx>319||my<309||my>560||Math.abs(my-438)<11)return 0
  const row=my<438?1:0
  const choices=[current,advice,current-1,current+1].filter(i=>i>=1&&i<=6&&i%2===row)
  let best=0,score=Infinity
  for(const n of choices){
    const dx=Math.abs(mx-stickSlots[n][0])
    const cost=dx-(n===advice?16:0)
    if(dx<=68&&cost<score){score=cost;best=n}
  }
  return best
}
function mapStick(a){
  const [l,h]=stickSlots[a.gear]
  const advised=shiftAdvice(a)
  pill(23,327,258,203,'#080f19f5',14)
  T(Math.round(a.speed*3.6)+' km/t',39,349,17,white,'left')
  T(advised?'↑ Gir '+advised:!a.cruised?'Opp til 4. gir':'Manuell',264,349,16,advised?mint:gold,'right')
  for(let x of [68,150,232]){
    pill(x-10,375,20,126,'#6e7885')
    pill(x-7,377,14,122,'#000309')
  }
  R(64,431,174,14,ink)
  for(let i=1;i<=6;i++){
    const [x,y]=stickSlots[i]
    if(i===advised)D(x,y,20,mint)
    T(i,x,y,17,i===advised?ink:white)
  }
  const target=gearTarget(a.gear,advised)
  if(a.shifting&&!paused){
    if(Math.abs(my-438)<25||Math.abs(mx-l)>28||(my-438)*(h-438)<0)a.neutral=true
    if(!down){
      a.shifting=false
      if(target&&target!==a.gear)changeGear(a,target)
    }
  }
  const spot=stickSlots[a.shifting?target||a.gear:a.gear]
  const x=a.shifting&&!target?clamp(mx,68,232):spot[0]
  const y=a.shifting&&!target?clamp(my,386,490):spot[1]
  if(a.shifting&&target&&target!==a.gear)D(x,y,31,mint)
  D(x+3,y+4,26,ink);D(x,y,24,steel);D(x,y,20,'#263441')
  R(x-10,y-14,20,3,'#627685');T(a.shifting&&target?target:a.gear,x,y,18)
  buttons.push([l-43,h-43,86,86,()=>{a.gripping=false;a.shifting=true;a.neutral=false}])
}
function mercedesStar(){
  D(0,0,33,steel);D(0,0,29,ink)
  for(let i=0;i<3;i++){
    c.rotate(Math.PI*2/3);c.beginPath();c.moveTo(-5,2);c.lineTo(0,-31);c.lineTo(5,2);c.closePath();c.fillStyle=white;c.fill()
  }
}
function roadMap(){
buttons=[]
let mallHere=mode=='mall',here=mallHere?4:-3
R(0,0,960,540,'#07152bd9');box(26,22,908,498,'#13253b','#071122',5)
T('Nordhordland  /  Bergen',53,60,22,white,'left',298)
if(s.ownsScania)btn(365,39,175,39,s.truck?'Bytt til Vito':'Bytt til lastebil',()=>{
if(s.truck&&!s.hitch&&s.cargo.length>2)return say('Last ut først')
s.truck=!s.truck;save()
},gold,15)
fuelMeter(554,39,s.fuel);btn(826,40,88,37,'Lukk',()=>panel='',navy,16)
c.save();c.beginPath();c.rect(46,91,564,405);c.clip()
bergenTerrain()
function stroke(points,color,width,fill){
c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
c.strokeStyle=color;c.lineJoin='round';c.lineWidth=width;c.stroke()
if(fill){c.fillStyle=fill;c.fill()}}
for(const route of Object.values(haulRoutes)){
  const [l,h]=route.at(-1)
  box(l-6,h-6,12,12,red,ink,2)
}
let points=mapPoints
let active=d=>d===-9?false:s.duty&&[-2,-5,-6].includes(d)?false:d==-6?s.bjarteTrip!=null:d!=-2&&d!=-5||(d==-2?s.order>=0:!!s.kStage)
let hover=points.find(([d,l,b,n],i)=>hit(l-22,b-49,44,58)||hit(625,123+34*i,286,33))
function go(d){if(d===-9)return say('LK tar ikke imot besøk ennå');if(d===-7&&s.fuel>=tankSize)return say('Tanken er full');if(d===-7&&s.fuel<tripLitres)return visitPump();if(here==d)return say('Du er allerede her')
if(!active(d)&&s.duty)return say('Fullfør morgenvakten først');if(!active(d))return say('Ring '+(d==-2?'Jakob':d==-6?'Bjarte':'Kristoffer')+' for å avtale en jobb')
if(d==-5)kStart();else depart(d)}
T('Radøy',144,190,15);T('Åsane',342,319,16);T('Bergen',342,416,18);T('Osterøy',466,316,17);T('Meland',186,236,14)
pill(345,251,45,23,'#17664f');T('E39',367,263,14)
T('N',73,116,17);stroke([64,146,73,124,82,146,73,140,64,146],white,1,white)
for(let [i,p] of points.entries()){
let [d,l,b,n]=p,k=d==here?mint:active(d)?gold:'#adc1cd'
if(hover==p||d==here)D(l,b,13+Math.sin(t*4)*2,'#ffffff55')
stroke([l-10,b-15,l,b,l+10,b-15],ink,5,k);D(l,b-23,19,ink);D(l,b-23,16,k);T(String(i+1),l,b-22,19,ink)
let w=n.length*8+20,tx=d===4?l-28:l;pill(tx-w/2,b-67,w,23,ink);T(n,tx,b-55,14,k)
buttons.push([tx-w/2,b-69,w,24,()=>go(d)],[l-21,b-45,42,49,()=>go(d)])}
c.restore()
T(s.duty?'MORGENVAKT  /  VELG JOBB':'VELG REISEMÅL',632,109,17,mint,'left')
points.forEach(([d,l,b,n],i)=>{
let top=123+i*34,k=d==here?mint:active(d)?gold:'#9db1c1'
pill(626,top,286,33,hover==points[i]?'#3b5771':'#213750',7)
D(652,top+18,14,k);T(String(i+1),652,top+18,16,ink)
T(n,678,top+11,15,k,'left')
T(d===-9?'Besøk kommer senere':d===-8?'Osterøy • Krever henger':d===4&&!centreOpen()?'Stengt • 08–21':d===-1&&s.workDay===day()?'Skift fullført':d==-7?'Diesel • '+dieselPrice()+' kr/L':d==here?'Du er her':!active(d)?s.duty?'Etter morgenvakten':'Ingen avtalt jobb':d==-1?(needsTrailer(s.job)?'Krever hengerlappen':jobs[s.job]):d==4?'Butikker og parkering':d==-3?'Campingvogn og hus':d==-6?['Riv veggen','Skift dekk','Flytt sofaen'][s.bjarteTrip]:d==-2?tasks[s.order]:({seal:'BMW',oil:'Oljelekkasje',park:'Rygg med henger',filler:'Sparkling',roller:'Maling',beer:'Skål'})[s.kStage],678,top+24,12,white,'left',222)
buttons.push([626,top,286,33,()=>go(d)])})
if(!mallHere){btn(626,438,150,53,'Last ut ('+s.cargo.length+')',()=>panel='load',navy,16);btn(782,438,130,53,'Bildeler',()=>{panel='';phone=apps[3]},navy,16)}
else T('Velg et punkt på kartet',769,467,17,white)
}
function menu(){
if(panel=='car')return roadMap()
box(166,67,628,408);
T('Lasterom',480,104,24,gold)
btn(700,81,75,41,'Lukk',()=>panel='')
if(panel=='load'){s.cargo.forEach((a,i)=>btn(214,139+i*49,520,46,a,()=>{if(s.bag)return say('Legg ned pakken med F');s.bag=s.cargo.splice(i,1)[0];save();panel=''}));if(!s.cargo.length)T('Tomt lasterom',480,268)}
}
function hitch(l,b,d=0){box(l,b-77,141,54,steel);for(let i=0;i<4;i++)R(l+14+i*32,b-72,5,44,navy);local(l+67,b-21,1,()=>{c.rotate(d/21);wheel(0,0,21);R(-2,-17,4,6,steel)});R(l+140,b-32,24,7,ink)}
function automaticTransmission(){
  return Boolean(s.truck || s.installed.includes('Automat gir'))
}
function depart(dest){if(dest===-9)return say('LK tar ikke imot besøk ennå');if([-8,-9].includes(dest)&&s.fuel<2*tripLitres)return say('Fyll diesel først • Du trenger 10 L tur-retur');if(!allowedTrip(dest))return;if(dest==-1&&needsTrailer(s.job))return trailerNotice();if(s.duty&&!s.duty.answered)return say('Svar på telefonen først');if(s.duty&&[-2,-5,-6].includes(dest))return say('Du må på jobb først');if(s.bag)return say('Legg fra deg pakken først')
if(dest==-2&&s.order===0&&!s.license)return say('Ta oppkjøring først');if(s.paid.length)return say('Last inn først');if(s.first||!s.hp)return say(condition()+' • bestill hos Biltema')
if(s.leak&&s.hitch&&dest!=-3)return say('Fiks lekkasjen med oljesett fra Biltema')
if(s.fuel<tripLitres)return say('For lite diesel • Velg Bensinstasjon på kartet');const from=mode;panel='';mode='travel';trip={dest,from,origin:s.atLot?-8:s.plaza?4:-3,automatic:automaticTransmission(),gear:0,pos:0,vel:0,turn:0,distance:0,fail:!s.atLK&&!s.atLot&&s.trips>0&&!s.safeTrip&&!s.protection[weakestPart()]&&Math.random()<(s.up[4]?.5:1)*(.025+.002*(100-health()))}}


const plaza=new Image;plaza.src='assets/015.png'
let shopper=130,doors=[180,504,828,1151,1545],heat=0,nap=0

const interiors=new Image()
interiors.src='assets/016.png'

s.paid??=[]
if(s.pending){s.paid.push(s.pending[1]);s.plaza=doors[s.pending[0]];s.pending=null}
// Older saves may contain a purchased PC in transit.
for(const list of [s.paid,s.cargo])list.forEach((v,i)=>{if(v==='PC')list[i]=pcItems[0]})
if(s.bag==='PC')s.bag=pcItems[0]
for(const item of s.drops)if(item.a==='PC')item.a=pcItems[0]
if(!s.license){if(s.order===0)s.order=-1;if(s.hitch){s.hitch=false;if(s.cargo.length>2)s.drops.push(...s.cargo.splice(2).map((a,i)=>({l:0,x:933+i*62,y:420,v:0,a})))}}
const gameDaySeconds=1200
// Old saves have no checkout time. Give existing borrowers a full rental period.
if(s.hitch&&!s.ownTrailer&&s.rentalStart==null)s.rentalStart=s.clock
if(!s.hitch)s.rentalStart=null
const hasRental=()=>s.hitch&&s.rentalStart!=null
const loanHours=()=>Math.max(0,Math.ceil((s.rentalStart+2*gameDaySeconds-s.clock)*24/gameDaySeconds))
const blockedHours=()=>Math.max(0,Math.ceil(((s.rentalBanUntil||0)-s.clock)*24/gameDaySeconds))
function checkRental(){
 if(!hasRental()||s.clock<=s.rentalStart+2*gameDaySeconds)return
 s.rentalBanUntil=s.rentalStart+5*gameDaySeconds
 s.rentalStart=null;s.hitch=false
 // Don't delete paid goods when the trailer disappears.
 const capacity=s.truck?8:2
 const overflow=s.cargo.splice(capacity)
 overflow.push(...s.paid.splice(capacity-s.cargo.length))
 overflow.forEach((a,i)=>s.drops.push({a,l:0,x:930+i*64,y:420,v:0}))
 if(s.salvageLoad){s.projects.unshift(s.salvageLoad);s.salvageLoad=null}
 s.inbox.unshift({kind:'bill',title:'For sen levering av henger',from:'Byggmax',due:500,day:day(),rental:true})
 save();say('Byggmax hentet hengeren • 500 kr i posten • 3 døgn uten lån')
}
let aisle=72,cart=[],exam=null
const roomLeft=()=> (s.truck?8:s.hitch?6:2)-s.cargo.length-s.paid.length
function stepShop(pos,dt,min,max){
let dir=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))

pace+=(dir*(keys.shift?432:246)-pace)*Math.min(1,dt*14)
let next=clamp(pos+pace*dt,min,max);trackPose(next-pos,dt,mode=='mall'?2.64:2.61,false);return next}
let mallTarget=null
function mallEnter(){mallTarget=null;mode='mall';phone='';shopper=s.plaza??180;if(!shopper)shopper=180;pace=0;face=1;trip={};s.plaza=shopper;save()}
function visitShop(j){
 if(!centreOpen())return say('Knarvik Senter er stengt • Åpent 08–21')
 if(!atCentre())return say('Kjør til Knarvik Senter for å besøke '+stores[j])
 if(mode==='shop'&&trip.shop===j){phone='';return}
 if(s.paid.length)return say('Last de betalte varene i bilen først')
 if(mode==='shop'){
   if(cart.length)return say('Betal eller tøm kurven før du bytter butikk')
   mallEnter()
 }
 phone='';mallTarget=doors[j]
}
function mallDoor(){return doors.findIndex(l=>Math.abs(l-shopper)<108)}
function browse(){mallTarget=null;
if(shopper< -100){if(s.paid.length){unloadTools()}else panel='car';return}
if(s.paid.length)return say('Gå til parkeringen til venstre og last inn varene')
if(!centreOpen())return say('Stengt • Åpner kl. 08:00');let j=mallDoor();if(j<0)return say('Gå nærmere en inngang')
s.plaza=shopper;trip={shop:j};cart=[];aisle=72;pace=0;mode='shop';save()}
const shopLogos=['assets/018.svg','PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz48c3ZnIGlkPSJiIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMjMuNzYzIDUwIj48ZGVmcz48c3R5bGU+LmR7ZmlsbDojZjk2NzAwO30uZXtmaWxsOiNmZmY7fTwvc3R5bGU+PC9kZWZzPjxnIGlkPSJjIj48cG9seWdvbiBjbGFzcz0iZCIgcG9pbnRzPSIxNDMuNzAzIDI2LjU3IDEzOC43NDggNDkuOTggMTM4Ljc0OCA0OS45ODUgMTM4Ljc0NCA1MCAxNzcuNTgxIDUwIDE3OC40ODQgNDUuODI3IDE1Mi40MTMgNDUuODIxIDE1My41OSA0MC4zNTQgMTY4LjU1MiA0MC4zNTQgMTY5LjM4NyAzNi4yMTQgMTU0LjQ3MiAzNi4yMTQgMTU1LjYwNSAzMC43MDcgMTU1LjYwNyAzMC43MDcgMTgxLjAyIDMwLjY1OCAxODEuODg2IDI2LjU3NyAxNDMuNzAzIDI2LjU3Ii8+PHBhdGggY2xhc3M9ImQiIGQ9Ik0yOC44NzIsMzAuNzA3aC0xMi4wMTFsLTEuOCw4LjU3NGgxMi4wMTJsMS43OTktOC41NzRaTTQxLjM2NCwzMS4yMjRjMCwuNTE3LS4wNjQsMS4wNzMtLjE4NSwxLjY2M2wtLjg4MSw0LjIxNWMtLjU2NSwyLjYxMS0xLjk5OCw0LjQ0Ni00LjI5OSw1LjUwNC0uOTU0LjQ0My0yLjA1Ny43MTctMy4zMDUuODE1SDE0LjE4bC0xLjM5Nyw2LjU3OUgwbDQuOTYtMjMuNDNoMzEuMjk2YzMuNDAzLjIxOCw1LjEwNywxLjc3Miw1LjEwNyw0LjY1NSIvPjxwYXRoIGNsYXNzPSJkIiBkPSJNNTkuMjgzLDMwLjcwN2wtMy4xOTMsMTUuMTUzaDExLjE2NWwzLjE5NS0xNS4xNTNoLTExLjE2N1pNNzcuODM1LDI2LjU3YzMuNDAyLjIxOCw1LjEwNSwxLjc3Miw1LjEwNSw0LjY1NSwwLC41MTctLjA2MSwxLjA3My0uMTgzLDEuNjYzbC0yLjI3OCwxMC43OTFjLS41MzgsMi42MzgtMS45NzEsNC40ODgtNC4yOTksNS41NDQtLjk1NS40NDQtMi4wNTYuNzA2LTMuMzA1Ljc3OGgtMjQuMTcyYy0zLjQyOS0uMTk3LTUuMTQxLTEuNzQ5LTUuMTQxLTQuNjU5LDAtLjUxNi4wNjEtMS4wNy4xODUtMS42NjNsMi4yNzctMTAuNzkxYy41NjEtMi42MzYsMS45OTYtNC40NzIsNC4yOTUtNS41MDUuOTgyLS40NDQsMi4wODItLjcxNywzLjMxMS0uODEyaDI0LjIwNVoiLz48cGF0aCBjbGFzcz0iZCIgZD0iTTEyNi42MTUsNTBoLTQxLjY1N2w0Ljk1OS0yMy40M2gxMi43ODNsLTQuMDc3LDE5LjM2NWg0Ljc3N2w0LjExMy0xOS4zNjVoMTIuNzQ0bC00LjA3NSwxOS4zNjVoNC44MWw0LjA3OC0xOS4zNjVoMTIuNzgzbC0zLjU5OSwxNy4xMDhjLS41NjMsMi42MTQtMi4wMDgsNC40NS00LjMzNCw1LjUwOC0uOTU3LjQ0NC0yLjA1Ny43MTYtMy4zMDYuODE1Ii8+PHBhdGggY2xhc3M9ImQiIGQ9Ik0yMDUuNzY0LDM5LjI4MWgtOC4yOTlsMS42NjgtNy45NjMuMTI4LS42MTFoMTIuMDE1bC0xLjgsOC41NzRoLTMuNzExWk0yMjEuMTM5LDI3LjA5M2MtLjAxMi0uMDA0LS4wMjYtLjAwOS0uMDM5LS4wMTUtLjEzMy0uMDU5LS4yODktLjEwNy0uNDM4LS4xNTQtLjIxLS4wNjYtLjQyOS0uMTI1LS42Ni0uMTcyLS4wOC0uMDE2LS4xNTItLjAzNS0uMjM0LS4wNDktLjM0NC0uMDYxLS43MS0uMTA5LTEuMTE0LS4xMzNoLTMxLjI5NWwtNC45NTksMjMuNDNoMTIuNzg1bDEuMzk0LTYuNTc5aDkuOTc5bDEuMjY0LDYuNTc5aDEyLjk2NmwtMS42MDktNy44MDJjMS44NDYtMS4wOTYsMy4wMi0yLjc5NSwzLjUxNi01LjA5NmwuODgzLTQuMjE1Yy4xMjEtLjU5LjE4My0xLjE0Ni4xODMtMS42NjMsMC0yLjA2LS44ODUtMy40MjctMi42MjQtNC4xMzEiLz48cG9seWdvbiBjbGFzcz0iZSIgcG9pbnRzPSI5MC44MDMgMjIuNDAyIDEzOC43NCAyMi40MDIgODMuOCAwIDEwMC4yNDkgMTYuMDA0IDkwLjgwMyAyMi40MDIiLz48L2c+PC9zdmc+','assets/019.svg','PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAyNjEgMjAiPjxwYXRoIGZpbGw9IiMwOTI1MjkiIGQ9Im03Ljk0IDEwLjQ0LS43Ny0xLjZoLTQuOWwtLjggMS42SDBMNS4yIDBsNS40NyAxMC40NHpNNC43IDMuOCAyLjg3IDcuNTdoMy42N3pNMTcuNS4zOSA3Ljc4IDE5LjcyaDEuOEwxOS4zMy40em0yMS4xMyAxMi45OEwzMi4yNC4zOWgtNS41OUwzNy4xNiAyMCA0Ny4xOC4zOUg0NS4xem0tMTcuNzkuMzljLTEuODYtLjQ1LTIuNDMtLjkyLTIuNDMtMS42NiAwLS43Mi43NC0xLjIyIDEuODYtMS4yMi45IDAgMS45NC4zNCAyLjc5Ljc1bC40NC0xLjMzYTggOCAwIDAgMC0zLjM3LS43NGMtMi43NCAwLTQuMTYgMS40Ni00LjE2IDMgMCAxLjU4IDEuMDcgMi4zOCAzLjE4IDIuOTQgMS43LjQ0IDIuMzUuOTQgMi4zNSAxLjg4IDAgLjg1LS44IDEuMy0yLjIyIDEuMy0xLjIgMC0yLjI3LS4yNi0zLjQtLjg5bC0uNDMgMS4zM2E5IDkgMCAwIDAgNC4wNS44OGMyLjYzIDAgNC41Mi0xLjEgNC41Mi0zLjE1IDAtMS42Ni0xLjIzLTIuNjItMy4xOC0zLjFNNDkuNjQuMzloNC41NHYxOS4zM2gtNC41NHptMTIxLjE3IDBoOS4xN2M0LjE5IDAgNi45OCAyLjEyIDYuOTggNS42NiAwIDMuNjItMi44IDUuODMtNi45OCA1LjgzaC00LjU3djcuODRoLTQuNnptNC42IDkuODloMy44YzIuMjIgMCAzLjE4LTEuMDUgMy4xOC00LjE3cy0uOTYtNC4xMi0zLjItNC4xMmgtMy43OHptNjkuMTItOS45djEuNzhoNS45MXYxNy41Nmg0LjZWMi4xNWg1LjkxVi40ek03NC4wOCAxMi41NSA1OC4yMy4xMXYxOS42MWgxLjg2VjcuMzJMNzUuOTQgMjBWLjM5aC0xLjg2em03My4yLTIuNDljMC01LjMzIDQuNjUtOS45NCAxMC4wNy05Ljk0czEwLjA3IDQuNTggMTAuMDcgOS45NFMxNjIuNzkgMjAgMTU3LjM1IDIwYy01LjQyIDAtMTAuMDctNC41OS0xMC4wNy05Ljk1bTQuNyAwYzAgNS45NCAxLjkgOC4zIDUuMzcgOC4zczUuMzYtMi4zNiA1LjM2LTguMy0xLjkxLTguMjgtNS4zNi04LjI4LTUuMzcgMi4zNC01LjM3IDguMjhNMjE3LjA3LjRoLTQuNnYxOS4zM2gxMy42OHYtMS43NmgtOS4wOHptLTI4LjEzIDkuNjZjMC01LjMzIDQuNjUtOS45NCAxMC4wNy05Ljk0czEwLjA3IDQuNTkgMTAuMDcgOS45NVMyMDQuNDQgMjAgMTk5IDIwYy01LjQyIDAtMTAuMDctNC41OS0xMC4wNy05Ljk0bTQuNyAwYzAgNS45NCAxLjkgOC4zIDUuMzcgOC4zczUuMzYtMi4zNiA1LjM2LTguM2MwLTUuOTMtMS45MS04LjI4LTUuMzYtOC4yOHMtNS4zNyAyLjM1LTUuMzcgOC4yOU04MCAuMTJ2MTkuNjFoMS44NlY3LjY1bDcuNzcgNy4xMyA3Ljc3LTcuMXYxMi4wNGgxLjg2Vi4xMWwtOS42MyA4Ljk4em0xNjAuNDQgMTAuN2gtNy4wNnY3LjE1aDkuNzR2MS43NmgtMTQuMzRWLjRoMTQuMDd2MS43N2gtOS40N1Y5LjFoNy4wNnptLTk4LjQgMS43M0wxMjYuMTcuMTF2MTkuNjFoMS44NlY3LjMyTDE0My45IDIwVi4zOWgtMS44N3ptLTM5LjM4LTIuNDhjMC01LjM0IDQuNjUtOS45NSAxMC4wNy05Ljk1czEwLjA3IDQuNTkgMTAuMDcgOS45NVMxMTguMTYgMjAgMTEyLjcyIDIwYy01LjQyIDAtMTAuMDctNC41OS0xMC4wNy05Ljk0bTQuNyAwYzAgNS45NCAxLjkgOC4yOCA1LjM3IDguMjhzNS4zNi0yLjM0IDUuMzYtOC4yOC0xLjkyLTguMy01LjM2LTguMy01LjM3IDIuMzYtNS4zNyA4LjMiLz48L3N2Zz4='].map(data=>{const img=new Image();img.src=data.startsWith('assets/')?data:'data:image/svg+xml;base64,'+data;return img})
function storeSign(i,l,h,scale=1){
let img=shopLogos[i],w=[139,164,92,192][i],height=[42,37,46,15][i]
local(l,h,scale,()=>{
box(-109,-26,218,52,['#fffdf5','#13151a','#bc1029','#fff9ea'][i],ink,3)
if(img.naturalWidth){c.save();c.imageSmoothingEnabled=true;c.drawImage(img,-w/2,-height/2,w,height);c.restore()}
else T(stores[i],0,0,21,i==0||i==3?ink:white)
})}
function mallSign(){
for(let l of [316,632]){box(l,118,12,51,steel);R(l+6,122,3,46,'#546078')}
box(240,63,480,76,ink);box(245,68,470,65,'#134156','#ffda74',3)
for(let l of [258,700])for(let h of [80,120])D(l,h,3,white)
T('Knarvik Senter',480,103,43,ink);T('Knarvik Senter',480,99,43,white)
}

function mall(dt){
if(keys.a||keys.d||keys.arrowleft||keys.arrowright)mallTarget=null
if(!phone&&!panel&&!paused){
 if(mallTarget!=null){
 let dx=mallTarget-shopper,step=clamp(dx,-470*dt,470*dt)
 pace=0;shopper+=step;trackPose(step,dt,2.64,false)
 if(Math.abs(dx)<3)mallTarget=null
 }else shopper=stepShop(shopper,dt,-504,1722)
}else trackPose(0,dt,2.64,false)
let off=clamp(shopper-475,-546,800),j=mallDoor()
background();R(0,366,960,174,'#646f7c')
if(plaza.naturalWidth)c.drawImage(plaza,-off,0,1330,540)
if(jula.naturalWidth){if(plaza.naturalWidth)c.drawImage(plaza,300,0,560,260,1330-off,0,431,165);c.drawImage(jula,0,Math.floor(jula.naturalHeight*.675),jula.naturalWidth,Math.floor(jula.naturalHeight*.324),1329-off,163,431,303);R(1329-off,466,431,16,'#b3a499')}
doors.forEach((l,i)=>{if(i<4)storeSign(i,l-off,208)
if(centreOpen()&&i==j&&!s.paid.length){if(i!=4)R(l-off-68,411,136,5,gold);btn(clamp(l-off-(i==4?269:104),6,746),i==4?321:246,i==4?164:208,44,'E  Gå inn',browse,mint)}})
local(-off,0,1,()=>{box(-380,192,112,54,'#165aa7',white);T('P',-324,220,36);R(-329,245,10,153,steel)
if(s.hitch)hitch(-534,431);s.truck?lorry(-377,431,.94,0):van(-377,431,1.13,colors[s.car])})
ot(shopper-off,452,2.64)
local(-110,-40,.82,mallSign);if(!centreOpen()){R(0,166,960,239,'#09133099');pill(291,252,378,60,ink);T('STENGT   /   08:00–21:00',480,282,22,gold)}
box(548,14,306,56);T('Saldo '+s.money+' kr   •   Last '+s.cargo.length+'/'+(s.truck?8:s.hitch?6:2),701,42,17,white,'center',290);lifeRing()
if(s.paid.length){btn(14,93,269,44,'Gå til bilen med varene',()=>mallTarget=-260,mint,17);pill(294,93,647,44,ink);T(s.paid.join('  •  '),618,115,16,white,'center',618)}
else ['Parkering',...stores].forEach((name,i)=>{
 let target=i?doors[i-1]:-260
 btn(15+i*156,92,150,43,name,()=>mallTarget=target,mallTarget===target?gold:(i?j===i-1:shopper< -100)?mint:navy,16)
})
if(shopper< -100)btn(650,481,289,46,s.paid.length?'E  Last inn':'E  Reisekart',browse,gold)
else if(s.paid.length)T('← Bilen',820,504,19,gold)
btn(16,480,147,46,'Q  Mobil',()=>phone='main');if(panel=='car')return roadMap();if(phone){buttons=[];mobile()}}
function shelf(i){
let j=trip.shop,page=trip.more?1:0
if(Math.floor(i/4)!==page)return -4000
let n=Math.min(4,goods[j].length-page*4)
return 405+(i%4-(n-1)/2)*168}
function ownTool(i){return i>=4?s.houseKit[i-4]:s.up[i]}
function total(){return cart.reduce((v,i)=>v+price(i),0)}
function price(i){return costs[trip.shop][i]*(trip.shop==0&&s.up[5]?.8:1)}
function shopExit(){if(!s.lives){for(let a of s.paid)s.drops.push({l:0,x:620+pick(200),y:420,a,v:0});s.paid=[];return openRest()}if(cart.length)return say('Betal i kassen eller tøm kurven først');mallEnter()}
function shopAction(){if(!centreOpen())return;
let j=trip.shop
trip.walkTo=null;if(s.paid.length||aisle<83)return shopExit()
if(aisle>=752){
if(!cart.length)return say('Handlekurven er tom')
if(cart.length>roomLeft()&&s.lives)return say('Ikke nok plass. Fjern varer fra kurven.')
if(total()>s.money)return say('Mangler '+(total()-s.money)+' kr')
s.money-=total();s.paid=cart.map(i=>goods[j][i]);cart=[];save();beep(910);say('Betalt! Velg Bær ut');return}
if(s.paid.length)return say('Gå ut og last inn posene først')
let i=goods[j].findIndex((_,k)=>Math.abs(aisle-shelf(k))<=81)
if(i<0)return say('Gå nærmere varen')
if(cart.length>=(s.lives?roomLeft():2))return say('Ikke mer plass i bilen')
let item=goods[j][i]
if(item===fuseName&&(s.fuseMounted||supplyStatus(item)))return say(s.fuseMounted?'Allerede montert':supplyStatus(item))
if(j===0&&i<4&&(s.repaired[i]||supplyStatus(item)))return say(s.repaired[i]?'Allerede ferdig':item+' • '+supplyStatus(item));if(j==4&&(ownTool(i)||cart.includes(i)))return say('Du har allerede valgt dette utstyret');if(item==kitName&&(s.cargo.includes(item)||cart.includes(i)))return say('Materialpakken ligger i bilen eller kurven');if(j==1){let owned=[...s.cargo,...s.drops.map(d=>d.a),...cart.map(k=>goods[j][k]),s.bag]
if(s.pc>i||owned.includes(item))return say('PC-en er allerede kjøpt eller i kurven')
if(i==1&&!s.pc&&!owned.includes(pcItems[0]))return say('Velg Ronketoppen først')}
cart.push(i);beep()}
function hire(){
 if(s.hitch){
   if(s.salvageLoad||s.cargo.length+cart.length+s.paid.length>2)return say('Tøm hengeren først')
   s.hitch=false;s.rentalStart=null;save();return
 }
 if(!s.ownTrailer&&blockedHours())return say('Byggmax • Du kan låne igjen om '+blockedHours()+' timer')
 if(!s.license)return say('Ta prøven via Q → Internett → Statens vegvesen')
 if(s.leak)return say('Fiks oljelekkasjen først')
 if(cart.length||s.paid.length)return say('Tøm kurven og last betalte varer først')
 beginHook('rent')
}

function shop(dt){
 if(!centreOpen()){cart=[];if(!s.lives)return shopExit();mallEnter();say('Senteret har stengt • Betalte varer følger med');return}
 let j=trip.shop,paid=s.paid.length>0
 if(!phone&&!paused){
 if(keys.a||keys.d||keys.arrowleft||keys.arrowright)trip.walkTo=null
 if(trip.walkTo!=null){
 let dx=trip.walkTo-aisle,step=clamp(dx,-dt*465,dt*465)
 aisle+=step;pace=0;trackPose(step,dt,2.61,false)
 if(Math.abs(dx)<3){trip.walkTo=null;shopAction()}
 }else aisle=stepShop(aisle,dt,31,903)}
 if(mode!=='shop')return
 R(0,0,960,540,navy)
 if(j===4&&jula.naturalWidth)c.drawImage(jula,0,0,jula.naturalWidth,Math.floor(jula.naturalHeight*.553),0,0,960,540)
 else if(interiors.naturalWidth){let w=interiors.naturalWidth/2,h=interiors.naturalHeight/2;c.drawImage(interiors,j%2*w+2,Math.floor(j/2)*h+2,w-4,h-4,0,0,960,540)}
 R(0,0,960,540,'#09152952')
 R(0,0,960,78,'#0b1a31f7')
 if(j<4)storeSign(j,112,38,.84)
 else{box(25,14,166,47,'#d52330',white,2);T('JULA',108,39,30)}
 let go=l=>{trip.walkTo=l}
 if(j===0||j===4){
 ;(j?['Jobbutstyr','Husverktøy']:['Husmaterialer','Maling og strøm']).forEach((name,k)=>btn(225+170*k,17,164,43,name,()=>{trip.walkTo=null;trip.more=!!k},!!trip.more===!!k?mint:navy,15))}
 else T(['','Data og gaming','Mat og drikke','Flasker'][j],244,38,20,white,'left')
 T(s.money+' kr',861,39,17,gold,'right',97);local(910,39,.85,()=>lifeRing(0,0))
 if(!j){
   const text=hasRental()?'Lever • '+loanHours()+' t igjen':s.ownTrailer?s.hitch?'Koble fra':'Koble til':blockedHours()?'Sperret • '+blockedHours()+' t':'Lån henger • 48 t'
   btn(574,17,184,43,text,hire,navy,16)
   if(!s.ownTrailer||hasRental())label('For sent? 500 kr og 3 døgn uten lån',666,69,12,gold)
 }
 let ix=goods[j].findIndex((_,i)=>Math.abs(aisle-shelf(i))<=81&&aisle>=83&&aisle<752)
 goods[j].forEach((name,i)=>{
 let l=shelf(i);if(l<0)return
 let count=cart.filter(k=>i===k).length,done=name===fuseName&&s.fuseMounted||j===4&&ownTool(i)||!j&&s.repaired[i]||j===1&&s.pc>i,stock=(j===0||j===1)&&!count?supplyStatus(name):''
 let active=hit(l-79,157,158,196)||ix===i||trip.walkTo===l
 pill(l-80,157,160,196,active?gold:'#101e35',12)
 pill(l-77,160,154,190,active?'#2a4561':'#142a43',10)
 T(j===3?name+(i?' +3':' +5'):name,l,184,17,white,'center',147)
 local(l,242,.86,()=>{local(-l,-365,1,()=>{
 if(j==4&&i>=4){if(i==4)icon(9,l,363,85);if(i==5){box(l-54,357,55,20,gold);box(l,360,50,13,steel)}if(i==6){box(l-63,351,126,24,gold);D(l,363,9,mint)}if(i==7)local(l+40,367,.75,()=>wrench(0,0,3.3))}else if(j==4)julaTool(i,l);else if(j==0&&i==3){for(let z=-1;z<=1;z++){D(l+z*38,367,21,steel);D(l+z*38,367,13,ink)}}else if(j===0&&i===5)cabinet(l,365,.29);else if(j==0&&i==4){box(l-52,340,58,53,white);box(l-56,338,66,13,steel);icon(11,l+30,362,71)}else if(j==3)bottle(name,l,362,.85)
else if(j==1)pcHardware(l,401,.84,i===1)
else if(j==2){box(l-46,345,92,50,[red,wood,mint,gold][i]);T(['GORBIS','PIZZA','MAT','EPLE'][i],l,371,16,ink)}
else if(!i){for(let k=0;k<3;k++)box(l-59,350+k*15,118,15,steel)}
else if(i==1){D(l,363,33,gold);D(l,363,19,wood);D(l,363,12,gold)}
else{box(l-25,333,50,64,wood);D(l+14,369,4,gold)}
 })})
 R(l-69,277,138,7,wood);R(l-69,277,138,2,gold)
 let k=done?steel:count?gold:mint
 pill(l-68,296,136,39,k,8)
 T(done?j===0?'Ferdig':'Eies':stock|| (count?count+' i kurven':'+ '+price(i)+' kr'),l,316,16,ink)
 if(!paid)buttons.push([l-80,157,160,196,()=>go(l)])})
 pill(753,100,196,300,'#0b1a31f5',13)
 T(paid?'BETALT':'KASSE',851,128,20,paid?mint:white)
 let names=paid?s.paid:cart.map(i=>goods[j][i])
 if(!names.length)T('Tom kurv',851,194,16,steel)
 names.forEach((n,k)=>{T(n,766,158+18*k,14,white,'left',paid?163:115);if(!paid)T(price(cart[k]),936,158+18*k,13,steel,'right')})
 if(!paid){
 T(total()+' kr',851,311,20,gold)
 btn(765,336,172,49,'Betal',()=>go(853),cart.length?mint:navy)
 if(cart.length)btn(764,408,174,39,'Angre siste',()=>{trip.walkTo=null;cart.pop()},navy,15)}
 else btn(765,332,172,52,'Bær ut →',shopExit,mint)
 ot(aisle,467,2.26)
 R(0,471,960,69,'#09182df9')
 btn(14,483,122,44,paid?'Bær ut':'← Utgang',shopExit,paid?mint:navy,16)
 btn(147,483,125,44,'Q  Mobil',()=>phone='main',navy,16)
 let action=paid?'Bær ut varene':aisle<83?'Utgang':aisle>=752?'Betal '+total()+' kr':ix>=0?'Ta '+goods[j][ix]:''
 T(paid?!s.lives?'Bær varene hjem':'Gå til bilen og last inn':j===4&&ix>=0?ix<4?advantages[ix]:'Huset  /  '+houseNames[ix-4]:'Klikk på en vare eller gå bort med A / D',470,506,15,white,'center',376)
 if(action)btn(670,483,274,44,'E  '+action,shopAction,mint,16)
 if(phone)mobile()
}
function beginHook(reason){
phone='';panel='';mode='hook';exam={reason,x:337,y:403,vx:0,vy:0,lifted:false};down=false
}
function cancelExam(){if(exam?.reason=='rent'){mode='shop';exam=null;return}
if(exam?.reason=='jakob'){mode='world';exam=null;return}
exam=null;if(s.plaza)mallEnter();else mode='world'}
function linked(){
let why=exam.reason
if(why==='own'){s.hitch=true;save();exam=null;mode='world';say('Egen henger tilkoblet')}else if(why=='rent'){
  s.hitch=true;s.rentalStart=s.ownTrailer?null:s.clock;save();exam=null;mode='shop'
  say(s.ownTrailer?'Egen henger tilkoblet':'Lever innen 48 timer • Ellers 500 kr og tre døgn uten lån')
}
else if(why=='jakob'){exam=null;openScene('drive')}
else beginYard('trailer','road',1)}
function hookGame(dt){
background();R(0,425,960,115,'#525b64')
let p=exam;van(547,427,1.28,colors[s.car])
R(489,362,88,13,ink);R(490,335,15,38,steel);D(497,331,17,ink);D(497,331,12,gold)
if(p.drag){spring(p,dt,408);p.x=clamp(p.x,313,532);p.y=clamp(p.y,268,407);if(p.y<302)p.lifted=true
if(!p.lifted||p.y>354&&p.x<456)p.x=Math.min(p.x,436)}
else {p.x=337;p.y=403;p.vx=p.vy=0;p.lifted=false}
let l=p.x-337
box(l+2,288,202,91,steel);for(let j=0;j<5;j++)R(l+11+j*39,295,7,78,navy)
wheel(l+90,389,42)
let angle=Math.atan2(p.y-353,143)
local(l+193,353,1,()=>{c.rotate(angle);box(0,-9,Math.hypot(144,p.y-353),19,steel)})
box(p.x-31,p.y-26,60,27,p.lifted?mint:gold);box(p.x-20,p.y-45,43,23,red)
box(12,10,936,95);T(exam.reason=='test'?'Oppkjøring • 1/3   Koble til':'Koble hengeren på bilen',35,39,22,gold,'left')
T('Grip det røde håndtaket. Løft over kula, dra mot høyre og senk før du slipper.',35,76,16,white,'left',746)
btn(805,31,126,48,'Avbryt',cancelExam)
T(p.lifted?'Senk koblingen på den gule kula':'Løft håndtaket opp ↑',480,486,21)
if(p.drag&&Math.hypot(p.x-497,p.y-331)<29&&p.lifted){D(497,332,10,mint);T('Slipp!',497,232,24,mint)}}

function passTest(){s.license=true;save();mode='passed';scene='';beep(950,.4)}
function passed(){background();box(118,125,724,300);T('Oppkjøring bestått!',480,190,34,mint)
T('Byggmax kan låne deg henger.',480,247,21);T('Du kan jobbe som brønnborer og hos Tokle.',480,286,21);btn(303,332,354,60,'Fortsett',cancelExam,gold)}

let garage={},cars=[0,1,2].map(i=>loadSprite('garage'+i))
const vehicleNames=['Rød stasjonsvogn','Blå kombi','Gul pickup']
function client(l,b,w){
let i=garage.car??0
if(!cars[i].naturalWidth)return
let h=w*cars[i].height/cars[i].width;c.drawImage(cars[i],l,b-h,w,h)}
const issues=[['Bilen trekker til høyre','Hjul','Trykk','2,5 bar','0,6 bar'],['Ett lys virker ikke','Lys','Spenning','12 V','0 V'],['Motoren går varm','Kjøling','Trykk','1,2 bar','0 bar']]
const systems=[['Venstre foran','Høyre foran','Venstre bak','Høyre bak'],['Nærlys','Baklys','Bremselys','Blinklys'],['Øvre slange','Returslange','Nedre slange','Varmeapparat']]
function serviceStart(bjarte=false){garage={bjarte,cars:shuffle([0,1,2]),idx:0,types:bjarte?[0]:[0,...shuffle([1,2])]};serviceNext()}
function serviceNext(){
let r=garage;r.car=r.cars[r.idx];r.issue=r.types[r.idx];r.bad=pick(4);r.read=[0,0,0,0];r.taken=[];r.bolts=[0,0,0,0,0];r.done=0;r.p=0
if(r.bjarte)r.car=0
servicePhase(r.bjarte?'off':'diagnosis')}
function servicePhase(k){mode='service';garage.phase=k;garage.grab='';garage.drop=false;garage.p=0;down=false;buttons=[];beep()}
function boltPos(i){let f=i*Math.PI*.4;return [652+86*Math.sin(f),302-86*Math.cos(f)]}
function tool(l,h){icon(7,l-61,h+42,158);D(l,h,9,gold);hex(l,h,7,steel)}
function servicePress(){
let r=garage,k=r.phase
if(k=='off'||k=='tighten'){if(hit(82,276,175,126))r.grab='tool'}
if(k=='remove'||k=='mount'){if(Math.hypot(mx-(k=='remove'?652:230),my-302)<139)r.grab='wheel'}
if(k=='bolts'){let i=Math.round((mx-71)/77);if(i>=0&&i<5&&!r.taken[i]&&hit(46+i*77,329,54,80)){r.grab='bolt';r.slot=i}}
if(k=='part'){let i=Math.floor((my-233)/79);if(i>=0&&i<3&&hit(42,233+i*79,316,71)){r.grab='part';r.slot=i}}
if(k=='hose'&&hit(130,268,104,105))r.grab='hose'
if(r.grab){r.x=mx;r.y=my;r.vx=r.vy=0;r.drag=true}}
function service(dt){
let r=garage,k=r.phase,i=r.issue,order=issues[i],part=systems[i][r.bad],label='',tip='',rate=boostEnd>t?2:1
R(0,0,960,540,'#182a3d');for(let j=0;j<11;j++)R(0,101+j*29,960,3,'#273d54')
R(0,410,960,130,'#3a4753');for(let j=0;j<16;j++)R(j*66,422,34,5,gold)
if(r.grab&&r.drag)spring(r,dt,483)
if(k=='diagnosis'){
label='Feilsøking';tip='Hold musa inne på hvert målepunkt. Velg deretter komponenten med feil verdi.'
client(26,344,442)
box(23,360,450,105);T(order[0],248,387,21,gold);T('Normalverdi • '+(i===0?'over 2 bar':order[3]),248,429,18)
for(let j=0;j<4;j++){let l=501+(j%2)*220,b=134+Math.floor(j/2)*169
box(l,b,208,154,navy);D(l+104,b+41,28,ink);D(l+104,b+41,17,r.read[j]>=1?mint:gold)
if(down&&Math.hypot(mx-l-104,my-b-41)<34)r.read[j]+=dt*rate
bar(l+22,b+76,164,r.read[j]);btn(l+6,b+103,196,46,systems[i][j]+(r.read[j]>=1?' '+(j==r.bad?order[4]:i===0?((shift.psi+(j>=2?2:0))/10).toFixed(1)+' bar':order[3]):''),()=>{
if(r.read.some(z=>z<1))return say('Mål alle fire punktene først')
if(j!=r.bad)return jobError('Verdien er normal. Prøv igjen.')
if(i===0)stage('jack');else servicePhase('part')},ink,15)}
}else if(['part','hose','secure'].includes(k)){
label=part+' • '+(i==1?'Skift sikring':'Reparer kjølesystemet')
tip=k=='part'?'Dra riktig reservedel til det gule feltet.':k=='hose'?'Dra slangen fra venstre til gul kobling.':'Hold inne på hvert festepunkt og fullfør monteringen.'
client(443,300,465);pill(401,310,510,161,ink);for(let u=0;u<22;u++){R(418+u*22,324,13,132,'#313e52');R(418+u*22,324,3,132,'#536077')}pill(416,348,476,72,'#192137')
if(k=='part'){
let amp=[10,15,20,25][r.bad],correct=i==1?amp+' A sikring':part
let list=i==1?[amp+' A sikring',(amp+5)+' A sikring',(amp+10)+' A sikring']:[part,systems[2][(r.bad+1)%4],systems[2][(r.bad+2)%4]]
r.choices??=shuffle(list)
T('Behov • '+correct,197,183,19,gold)
r.choices.forEach((v,j)=>{pill(42,233+j*79,316,71,navy);component(i,parseInt(v)/5-2,97,268+j*79);T(v,239,268+j*79,18,white,'center',195)})
box(558,336,192,107,ink,gold);component(i,r.bad,654,376);T('MONTER',654,421,16,gold)
if(r.grab){component(i,parseInt(r.choices[r.slot])/5-2,r.x,r.y)}
if(r.drop&&Math.hypot(r.x-654,r.y-390)<94){if(r.choices[r.slot]==correct){r.choices=null;servicePhase(i==2?'hose':'secure')}else jobError('Sjekk delen mot behovet')}
}else if(k=='hose'){
D(643,380,33,gold);let l=r.grab?r.x:182,b=r.grab?r.y:320
c.beginPath();c.moveTo(75,415);c.bezierCurveTo(300,510,l-90,b+90,l,b);c.lineWidth=24;c.strokeStyle=ink;c.stroke();for(let z=0;z<3;z++)pill(l-18+z*7,b-18,6,38,steel);hex(l+13,b,21,gold)
if(r.drop&&Math.hypot(l-643,b-380)<44)servicePhase('secure')
}else{
T(i==1?'Fest dekselet':'Stram slangeklemmene',205,276,21,gold)
for(let j=0;j<3;j++){let l=512+j*137;D(l,383,38,ink);hex(l,383,33,j<r.done?mint:j==r.done?gold:steel,j==r.done?r.p*7:0);if(j==r.done&&down&&Math.hypot(mx-l,my-383)<38){noise=1;tool(l,383)}
if(j==r.done&&down&&Math.hypot(mx-l,my-383)<38){r.p+=dt*rate;if(r.p>=1){r.done++;r.p=0;beep()}}}
bar(92,353,228,r.p);if(r.done>=3)servicePhase('check')}
}else if(k=='check'){
label='Sluttkontroll';tip='Hold inne testknappen for å kontrollere den reparerte bilen.'
client(186,352,582);box(204,365,552,112)
if(down&&hit(229,383,501,51))r.p+=dt*.55*rate
box(229,383,501,51,gold);T(r.p>=1?part+' • '+(i===0?((shift.psi+(r.bad>=2?2:0))/10).toFixed(1)+' bar':order[3])+' • OK':'Kjør test',480,409,20,ink)
bar(229,445,501,r.p)
if(r.p>=1)btn(627,108,308,49,r.idx<2?'Neste kunde →':'Fullfør skift',()=>{if(++r.idx<3)serviceNext();else{m={id:1,pay:dailyWages[1]};finish()}},mint)
}else{
let on=k!='mount'
label=part+' • Hjulskift'
tip=({off:'Grip muttertrekkeren. Hold den gule tuppen over hver bolt for å løsne den.',remove:'Dra det gamle hjulet fra navet til returfeltet.',mount:'Løft det nye dekket på navet og slipp.',bolts:'Dra alle fem hjulboltene fra brettet til ledige hull i felgen.',tighten:'Ta muttertrekkeren igjen. Hold tuppen på gul bolt. Stram i kryss.'})[k]
client(35,243,369)
box(444,111,472,377,navy);D(652,302,142,ink);D(652,302,86,steel);icon(5,652,302,305)
if(on&&r.grab!='wheel')icon(6,656,302,414)
if(k=='remove'||k=='mount'){
box(68,260,315,191,navy,k=='remove'?mint:steel)
if(k=='remove')T('RETUR',225,351,22,mint)
else if(!r.grab)icon(6,233,354,211)
if(r.grab)icon(6,r.x,r.y,262)
if(r.drop){if(k=='remove'&&r.x<389&&r.y>255)servicePhase('mount')
if(k=='mount'&&Math.hypot(r.x-652,r.y-302)<83){r.bolts.fill(0);servicePhase('bolts')}}
}else{
let next=[0,2,4,1,3][r.done]
if(k=='bolts'){box(25,317,397,110,navy)
for(let j=0;j<5;j++)if(!r.taken[j]&&(!r.grab||r.slot!=j)){stud(71+77*j,356)}}
for(let j=0;j<5;j++){let [l,b]=boltPos(j),done=r.bolts[j]==2
D(l,b,24,ink);D(l,b,17,k=='off'?done?navy:gold:k=='bolts'?r.bolts[j]?steel:gold:done?mint:j==next?gold:steel)
if(!done&&k!='bolts'||k=='bolts'&&r.bolts[j])hex(l,b,15,steel,r.last===j?r.p*8:0)
if(r.grab=='bolt'&&r.drop&&!r.bolts[j]&&Math.hypot(r.x-l,r.y-b)<37){r.bolts[j]=1;r.taken[r.slot]=true;beep();r.drop=false;if(r.bolts.every(Boolean)){r.done=0;servicePhase('tighten')}}
if(r.grab=='tool'&&!done&&(k=='off'||j==next)&&Math.hypot(r.x-l,r.y-b)<32&&down){
noise=1;if(r.last!==j){r.p=0;r.last=j}r.p+=dt*1.5*rate*(s.up[1]?2:1)
if(r.p>=1){r.bolts[j]=2;r.done++;r.p=0;beep(169);if(r.done==5){r.done=0;if(k=='off')servicePhase('remove');else if(r.bjarte){scene='tire';stage('cleanup')}else stage('pump');return}}}}
if(k=='bolts'){if(r.grab){stud(r.x,r.y)}}
else {if(r.grab)tool(r.x,r.y);else tool(224,315);bar(43,422,340,r.p)}
T(k=='bolts'?r.bolts.filter(Boolean).length+' / 5 bolter':r.done+' / 5',225,467,18)}
}
if(r.drop){r.grab='';r.drop=false}
box(12,10,936,87);T((r.bjarte?'Bjarte':(r.idx+1)+'/3 • '+vehicleNames[r.car])+'   /   '+label,31,37,21,gold,'left',742)
T(tip,31,69,17,white,'left',745);btn(808,25,125,52,'Avbryt',()=>{mode='world';scene=''})
}
function simpleFace(){
let pal={'#':ink,b:'#80502c',y:'#d3913e',w:'#ffca69',s:'#ffc08b',p:'#e99363',r:'#ad5839',t:white}
let hair=['       ######  ##','    ###wwwwww##y#','  ##ywwwyywwwwyy#',' ##yyybbyyyyyyb#','#bybbbyyybbbbbyy#','#byyybbbssssssby#','#bybbssssssssssb#','#bbbssbbsssssbbs#',' #bsssssssssssss#',' #bsss##ssss##ss#','#pssspsssssp ssps#','#pssssss ssppspps#',' #bppss#tttttt#s#','  #bppss#tttt#sp#','   #bppss####spr#','    #brppsssspr#','     ##brrpprb#','       #######']
hair.forEach((row,j)=>[...row].forEach((k,i)=>R(i-8,j-53,1,1,pal[k]||pal.s)))}
const meals=['Gorbis','Frossenpizza','Varm Gorbis','Varm pizza','Matpose','Eplemost']
s.ill??=0
function eat(){let i=meals.indexOf(s.bag);if(i<0)return
s.bag='';if(i<2){s.ill=s.clock+45;say('Å nei! ØT spyr og driter på seg!')}else{say('Det smakte!');s.ill=0}save()}
function caravan(){
box(20,330,328,120,'#84472c');box(22,330,325,83,'#a23634');box(28,308,114,54,white);box(107,322,237,86,'#337686')
for(let j=0;j<8;j++)R(119+j*28,330,6,70,'#77a695')
R(113,349,224,6,'#f6e6c2');R(113,379,224,6,'#f6e6c2');for(let l of [31,321])box(l,443,18,23,wood)
box(574,231,153,91,steel);box(581,238,103,76,heat?'#ea9942':navy);R(591,248,78,10,'#ffffff44')
box(690,241,29,23,ink);T(heat?Math.ceil(heat):'00',705,252,14,mint)
D(705,282,10,ink);D(705,282,5,white);D(705,303,5,red)}
function cabinPanel(dt){
box(194,124,572,313);T(panel=='bed'?'Hvor lenge vil du sove?':'Mikrobølgeovn',480,167,24,gold)
if(panel=='bed'){[1,4,8].forEach((h,i)=>btn(234+i*168,218,154,62,h+' t',()=>sleepFor(h*50),mint))
btn(235,299,490,54,'Sov til kl. 06:00',()=>sleepFor(nextMorning()-s.clock),gold)}
else if(heat){heat=Math.max(0,heat-dt);T('Varmer '+s.bag+' …',480,242,22);bar(258,302,444,1-heat/4)
if(!heat){s.bag=meals[meals.indexOf(s.bag)+2];save();panel='';say('Pling! '+s.bag+' er klar.')}return}
else if(['Gorbis','Frossenpizza'].includes(s.bag))btn(235,242,490,62,'Varm '+s.bag,()=>heat=4,mint)
else{T('Hold en Gorbis eller frossenpizza.',480,254,20);T('Begge selges hos MENY på Knarvik Senter.',480,299,17)}
btn(236,371,489,44,'Tilbake',()=>panel='')}
function symptoms(){
let l=x-cam,h=y
if(t%4<1.35)for(let i=0;i<12;i++){let u=(t*1.9+i/12)%1
R(l+face*(19+u*69),h-(inside?160:105)*(1-u*u),8,7,i%2?'#9dbb37':'#779529')}
for(let i=0;i<6;i++)R(l-face*(7+4*i),h-7-i%3*4,10,9,'#69402b')
box(16,142,266,40);T('Dårlig mage • '+Math.ceil(s.ill-s.clock)+' s',149,162,17,gold)}

const motor=new Audio('assets/020.wav')
const drinks=['Prosecco','Minttu','Sprit','Vin'],isBottle=a=>drinks.includes(a)

function bottle(name,l,h,z=1){
let i=name=='Øl'?0:drinks.indexOf(name),glass=['#106550','#caf9ff','#91cdec','#512239'][i],cap=[gold,mint,steel,red][i]
local(l,h,z,()=>{box(-7,-42,14,30,glass,ink,2);box(-9,-44,18,8,cap,ink,2)
box(-13,-20,26,15,glass,ink,2);box(-18,-14,36,54,glass,ink,3)
R(-13,-16,5,49,'#ffffff70');R(-14,0,28,26,white);R(-14,0,28,5,cap);T(name=='Øl'?'ØL':['P','M','S','V'][i],0,15,14,ink);R(-13,33,26,3,'#00000055')})}
let sip='',sipEnd=0
function drink(){if(!isBottle(s.bag))return
let name=s.bag;sip=name;sipEnd=t+1.35;let gain=restoreLives(name);s.bag='';save();say(name+' • '+gain)}
function working(){return mode==='yard'&&yard.reason==='shift'||mode==='travel'&&trip.freight||mode=='site'&&!['gift','beer'].includes(job12.kind)||mode=='craft'||mode=='service'||mode=='desk'||mode=='game'||mode=='task'&&task.kind!='fit'||mode=='extra'&&['crane','drive','wall','tire','sofa'].includes(scene)}
const gate=[[753,405],[651,349],[651,461],[753,349],[753,461],[855,349],[855,461]]
function keyStar(turn){
local(181,405,1,()=>{
c.rotate(turn)
pill(-10,-32,20,65,'#080d17',4);R(-7,-20,14,51,steel);R(-5,-20,4,49,white)
for(let j=0;j<4;j++)R(4,5+j*7,5,4,ink)
pill(-34,-76,68,72,'#060b13',20);pill(-31,-73,62,66,'#dce5ed',17);pill(-27,-70,54,60,'#181e2a',15)
D(0,-40,24,'#050913');D(0,-40,22,'#e7ecf6');D(0,-40,19,'#0c1522')
local(0,-40,1,()=>{
for(let i=0;i<3;i++){
c.rotate(2*Math.PI/3);c.fillStyle='#f9fcff';c.beginPath();c.moveTo(0,-21);c.lineTo(3,1);c.lineTo(-3,1);c.fill()
c.fillStyle='#98a9b9';c.beginPath();c.moveTo(0,-21);c.lineTo(3,1);c.lineTo(0,1);c.fill()
}D(0,0,2,white)})})}
function readyGear(a){return a.gear<6&&a.vel>=[0,57,135,206,270,344][a.gear]}
function turn(){
let a=trip
if(a.turning&&!a.on){a.turn=clamp(Math.atan2(mx-181,405-my),0,1.84)
if(a.turn>1.44){a.on=true;a.turning=false;a.turn=.86;motor.currentTime=0;motor.play().catch(()=>say('Nettleseren blokkerte motorlyden'))}}
if(!a.drag)return
if(a.automatic){a.slider=my>=421?475:clamp(my,337,475);return}
if(Math.abs(mx-651)<=83&&my<=397&&my>=273){a.knob=gate[1];return}
let [x,y]=gate[a.gear],lane=clamp(Math.round((mx-651)/102),0,2)*102+651
if(!a.neutral&&(Math.abs(my-405)<24||Math.abs(mx-x)>38||(my-405)*(y-405)<0))a.neutral=true
a.knob=a.neutral?[clamp(mx,651,855),405]:[x,clamp(my,349,461)]
if(a.neutral&&Math.abs(mx-lane)<40)a.knob=[lane,clamp(my,349,461)]}
function grip(){
let a=trip
if(!a.on){if(Math.hypot(mx-181,my-374)<78)a.turning=true;else say('Vri nøkkelen med klokka først');return}
if(a.gear>=6||a.automatic&&a.gear)return
let [x,y]=a.automatic?[748,337]:gate[a.gear]
if(Math.hypot(mx-x,my-y)<60){a.drag=true;a.knob=[x,y];a.neutral=!a.gear;a.slider=337}
else say('Grip girspaken og dra den til det markerte giret')}
function releaseGear(){let a=trip;turn()
if(a.turning&&!a.on)say('Vri helt til START')
if(a.drag&&a.automatic){if(my>=421&&Math.abs(mx-748)<145){a.gear=4;beep(157)}else say('Dra spaken helt ned til D')}
else if(a.drag){let [l,h]=gate[a.gear+1];if(Math.abs(mx-l)>83||Math.abs(my-h)>76||my>397)say('Velg '+(a.gear+1)+'. gir')
else if(!readyGear(a))say('Vent på grønt før du girer opp')
else{a.gear++;beep(157)}}
a.turning=a.drag=false;if(!a.on)a.turn=0}
function breakdown(){
background();van(325,435,1.3,colors[s.car]);box(85,40,790,201);T('MOTORSTOPP',480,86,29,red)
T(parts[fault()]+' er ødelagt. Bilen må repareres.',480,132)
if(phone){mobile();return}
btn(236,252,488,56,'Q  Kontakter • NAF 300 kr',()=>phone=apps[2],mint)
if(s.plaza)btn(220,163,520,55,'Bruk reservedel fra veihjelp',()=>{begin('fit',parts[fault()]);task.road=true},gold)
else btn(211,163,538,55,'Tilbake til bilen • åpne Biltema',()=>{s.roadFault=false;mode='world';phone=apps[3];save()},gold)}
function travel(dt){
let a=trip
if(a.gear){
  if(a.from)return startMapDrive(a)
  advanceTime((a.postal?4:travelCost(a.dest))/1.2)
  if(a.postal)return nextRoute()
  return beginYard('shift','road',shift.trailers)
}
const route=a.from?drivingRoute(a.origin,a.dest):a.freight?haulRoutes[shift.delivery]:[[277,414],[276,317],[293,247]]
drawRoadView({distance:0,speed:0,offset:0,postal:a.postal,vito:a.from&&!s.truck},roadShape(route,a.from?144/(route.length-1):330,!!a.from),Infinity)
box(15,12,930,58);T('Til '+(a.freight?shift.delivery:a.postal?shift.route[0]:a.dest===-7?'Bensinstasjon':a.dest===-9?'LK':a.dest===-8?'Bossdyngen':a.dest==-6?'Bjarte i Åsane':a.dest==-3?'Hjem til campingvogna':a.dest==-5?'Kristoffer':a.dest==4?'Knarvik Senter':stores[a.dest]|| (a.dest==-1?jobs[s.job]:a.dest==-2?'Jakob':'Knarvik')),38,42,22,white,'left',351)
let tip=!a.on?'Grip nøkkelen og vri med klokka til START':a.automatic?'Dra girspaken fra P ned til D':'Dra girspaken opp til venstre i 1. gir'
label(tip,915,42,20,a.on?mint:gold,'right',506)
R(0,278,960,262,'#0b111e');R(0,278,960,6,steel)
for(let j=0;j<16;j++)R(0,288+j*16,960,2,'#141e2e')
for(let [radius,col] of [[109,'#536077'],[105,ink],[73,'#5f7387'],[68,steel],[63,'#1c2436'],[43,'#0e1828']])D(181,405,radius,col)
for(let i=0;i<=14;i++){let u=i*.11;D(181+78*Math.sin(u),405-78*Math.cos(u),3,a.turn>=u?mint:'#587088')}
label('AV',181,312,15);label('PÅ',248,342,15);label('START',278,410,14,a.on?mint:gold)
keyStar(a.turn)
label(a.on?'Motor i gang':'Vri nøkkelen',181,488,16,a.on?mint:steel)

D(418,405,108,'#455068');D(418,405,103,ink)
for(let j=0;j<=24;j++){let f=-2.35+j*4.7/24;D(418+88*Math.sin(f),405-88*Math.cos(f),j%3?2:4,j>19?red:white)}
local(418,405,1,()=>{c.rotate(-2.35+clamp(a.vel/460,0,1)*4.7);R(-2,-78,4,79,red)})
D(418,405,39,navy);T(Math.round(a.vel/5),418,401,26);T('km/t',418,424,13);T(a.on?'MOTOR PÅ':'MOTOR AV',418,473,16,a.on?mint:steel)
pill(565,292,374,227,'#8499af',24);pill(569,296,366,219,'#263448',21)
if(a.automatic){
box(580,307,345,198,'#172239','#526278',2)
T('AUTO',643,376,23,white);T(a.gear?'KJØR':'PARK',643,430,17,a.gear?mint:steel)
box(733,315,30,181,'#070d1e','#506079',3)
let h=a.drag?a.slider??337:a.gear?475:337
;['P','R','N','D'].forEach((v,i)=>{let y=337+i*46,k=i==3&&a.on?mint:i==0&&!a.gear?gold:steel;R(770,y-2,19,4,k);T(v,816,y,24,k)})
D(748,h,30,ink);D(748,h-2,26,steel);D(748,h-4,22,navy);for(let i=-1;i<=1;i++)R(736,h+i*6-4,24,2,steel)
if(a.on&&!a.gear){T('↓',876,405+6*Math.sin(t*5),39,mint);T('DRA',876,454,15,mint)}
}else{
for(let u of [651,753,855]){pill(u-14,333,28,144,'#55677e');pill(u-11,336,22,138,'#070f1b')}
R(642,396,222,18,ink)
gate.forEach(([u,h],i)=>{if(i&&i!=a.gear)T(i,u,h+(i%2?-30:31),20,i==a.gear+1&&a.on&&a.gear<6?gold:white);if(i==a.gear+1&&a.on&&a.gear<6){D(u,h,17+Math.sin(t*6)*2,readyGear(a)?mint:gold);T(i,u,h,18,ink)}})
T('N',604,406,17,steel);if(a.gear==6)label('✓',902,405,23,mint)
let [u,h]=a.drag&&a.knob?a.knob:gate[a.gear];D(u+3,h+6,31,'#040a12aa');D(u,h,30,ink);D(u,h-2,26,steel);D(u,h-4,22,'#263345');T(a.gear||'N',u,h-4,22);R(u-10,h-21,18,3,white)
}
fuelDrive(a)
}
function arriveByRoad(a){
  mode='travel'
  if(a.dest===-7){
    mode=a.from
    s.fuel-=tripLitres
    save()
    return visitPump()
  }
  advanceTime(travelCost(a.dest)/1.2)
  if([-1,-5,-6].includes(a.dest))s.tolls=(s.tolls||0)+1;s.fuel-=tripLitres;s.safeTrip=false;s.trips++;useCar([5,s.installed.includes('Vinterhjul')?4:7,6,4,10]);if(a.dest==4&&!s.hp){s.plaza=180;s.roadFault=true;mode='breakdown';save();return}
if(a.dest!=4&&s.plaza){s.plaza=0;x=735;y=420;v=pace=0}save();if(a.dest===-8){mode='scrapLot';s.atLot=true;save()}else if(a.dest==-6){if(s.bjarteTrip===1)serviceStart(true);else openScene(s.bjarteTrip===0?'wall':'sofa')}else if(a.dest==-5){if(s.kStage=='park'){openScene('drive');g.kristoffer=true}else site(s.kStage)}else if(a.dest==-1){shiftStart(s.job)}else if(a.dest==-2){if(s.order)openScene('crane');else if(s.hitch)openScene('drive');else beginHook('jakob')}else if(a.dest==-3){mode='world';x=735;s.plaza=0;s.atLot=false;s.atLK=false;unloadFind();save()}else mallEnter()}
function spring(p,dt,floor=437){for(let j=0;j<4;j++){let h=dt/4
if(p.drag){p.vx+=((mx-p.x)*105-p.vx*15)*h;p.vy+=((my-p.y)*105-p.vy*15)*h}else{p.vx*=Math.exp(-6*h);p.vy+=810*h}
p.x=clamp(p.x+p.vx*h,40,919);p.y=clamp(p.y+p.vy*h,128,floor);if(p.y>=floor)p.vy*=-.18}}
function fitCar(){
  const part=s.bag, i=serviceParts.indexOf(part)
  if(i<0&&!['Vinterhjul','Automat gir'].includes(part))return
  begin('fit',part)
  task.preventive=i>=0&&s.wear[i]>0
}
function begin(kind,label){mode='task';task={kind,label,x:141,y:323,vx:0,vy:0,n:0,stage:0,clock:0,load:6,dist:0,vel:0,ob:[],next:0,angle:0}}
function endTask(){let a=task
if(a.kind=='fit'&&a.label=='Startbatteri'&&a.stage==1){a.stage=2;a.n=0;a.x=230;a.y=285;a.vx=a.vy=0;return}
if(a.kind=='fit'){const id=serviceParts.indexOf(a.label)
if(id>=0){
  s.wear[id]=100
  s.protection[id]=a.preventive?serviceTrips:0
}
if(a.label=='Startbatteri')s.first=false;else if(a.label=='Oljesett')s.leak=false;else if(['Vinterhjul','Automat gir'].includes(a.label))s.installed.push(a.label);else{s.hp=3;s.repairs=(s.repairs||0)+1}
updateMotor();if(a.road){s.roadFault=false;mallEnter()}else{s.bag='';mode='world'}save();say(a.preventive?a.label+' • Beskyttet i '+serviceTrips+' turer':'Montert • '+a.label)}
else if(a.kind=='cut')start(3)
else if(a.kind=='rig')start(2)
else if(a.kind=='lift')stage('pump')
else finish()}
function stationGame(dt){
let a=task;a.clock+=dt;background();R(0,0,960,540,'#0d1c38aa')
let tip='Dra delen til den gule rammen og slipp.',title=a.preventive?'Forebyggende vedlikehold • '+a.label:a.label
if(a.kind=='post')return delivery(dt)
if(a.kind=='fit'&&a.stage==2){
tip='Dra først rød kabel til pluss, så svart til minus. Slipp på polen.'
roomArt();local(620,317,1,()=>{c.scale(-1,1);icon(0,0,0,410)})
spring(a,dt)
for(let j=0;j<2;j++){let l=505+j*230,h=235,k=j?ink:'#dd3637'
D(l,h,33,steel);D(l,h,25,k);T(j?'−':'+',l,h,33)
let u=a.n>j?l:a.n==j?a.x:207,b=a.n>j?h:a.n==j?a.y:396
c.beginPath();c.moveTo(60,295+j*100);c.bezierCurveTo(178,532,277,486,u,b);c.lineWidth=12;c.strokeStyle=k;c.stroke()
pill(u-38,b-11,39,22,k);D(u,b,21,steel);D(u,b,14,k);hex(u,b,11,j===a.n?gold:steel)}
if(!a.drag&&Math.hypot(a.x-505-a.n*230,a.y-235)<47){beep();a.x=207;a.y=385;a.vx=a.vy=0;if(++a.n==2)endTask()}
}else if(a.kind=='fit'||a.kind=='lift'){
if(!a.stage)spring(a,dt,390);installArt(a)
if(!a.stage){
if(!a.drag&&Math.hypot(a.x-632,a.y-313)<58){a.stage++;a.x=171;a.y=320;a.vx=a.vy=0}}
else{tip='Hold nøkkelen på gul bolt og dra i sirkler rundt bolten.'
let l=563+a.n*134,theta=a.angle||0;wrench(l,321,theta)
if(a.drag){noise=1;let f=Math.atan2(my-321,mx-l);a.progress=(a.progress||0)+Math.abs(Math.atan2(Math.sin(f-theta),Math.cos(f-theta)))*(working()&&t<boostEnd?2:1);a.angle=f
if(a.progress>5){beep();a.angle=a.progress=0;a.drag=false;if(++a.n==2)endTask()}}
pill(204,452,552,43,ink);label('Dra det grønne håndtaket rundt • '+Math.floor((a.progress||0)*20)+' %',480,474,18,mint,'center',505)}
}else if(a.kind=='cut'){
tip='Grip saga og dra frem og tilbake over den gule streken.'
plank(123,314,713,103);let l=340+a.n*240;R(l,315,7,99,gold);spring(a,dt,414)
if(a.drag&&Math.abs(a.x-l)<112&&Math.abs(a.y-319)<67){noise=3;a.cut=(a.cut||0)+Math.abs(a.vx)*dt*effort()*(s.up[3]?2:1);if(a.cut>670){beep();a.cut=0;if(++a.n==2)endTask()}}
R(l,316,7,(a.cut||0)*.14,ink);box(a.x-114,a.y-22,230,46,steel);for(let i=0;i<15;i++)R(a.x-108+i*14,a.y+20,7,9,steel);box(a.x-120,a.y-35,54,58,wood)
}else if(a.kind=='rig'){
tip='Dra slangene fra venstre til samme bokstav og farge på høyre side.'
manifold(dt)}
box(14,13,932,87);T(title,35,39,23,gold,'left');T(tip,35,71,17,white,'left',755);btn(809,31,118,48,'Avbryt',()=>mode=task.road?'breakdown':'world')}



let accident=null
function roadAccident(a,collision){
  if(mode!=='yard'||accident)return
  const work=a.reason==='shift'
  const privateCar=a.vito||a.reason==='trailer'
  if(privateCar){s.wear=s.wear.map((n,i)=>{if(n<=8)s.protection[i]=0;return Math.max(0,n-8)});updateMotor()}
  accident={due:privateCar?300:1000,time:0,collision,work,postal:a.postal,mapDrive:a.reason==='map',trailer:a.vito||a.reason==='trailer',color:a.trafficColor}
  if(work){
    m={id:a.postal?0:8,pay:0}
    workReturn()
  }
  if(s.atLot){s.atLot=false;unloadFind()}
  s.inbox.unshift({kind:'bill',title:'Egenandel etter ulykke',from:'Knarvik Forsikring',day:day(),due:accident.due})
  exam=null
  s.plaza=0
  inside=room=false
  phone=panel=scene=''
  x=720;y=420;v=pace=0
  face=1;down=false;keys={};buttons=[]
  mode='accident'
  motor.pause()
  beep(78,.45)
  save()
}
function accidentFrame(dt){
  const a=accident
  a.time+=dt
  const u=a.time
  background()
  R(0,315,960,225,'#444e59')
  R(0,329,960,6,white)
  for(let i=0;i<10;i++)R(i*110,399,73,6,gold)
  for(let h of [349,370])R(0,h,353,5,'#242d39')
  local(130,366,1,()=>{
    c.rotate(a.collision?.045:.14)
    if(a.postal)postVan(0,0,394)
    else if(a.trailer)van(0,0,1.3,colors[s.car])
    else lorry(-60,0,1.22,0)
  })
  if(a.collision)local(831,400,1,()=>{c.scale(-1,1);van(0,0,1.08,a.color)})
  else{
    for(let j=0;j<4;j++)box(549+j*117,303,13,85,steel)
    local(490,340,1,()=>{c.rotate(-.12);box(0,0,511,27,steel);R(6,5,500,4,white)})
  }
  for(let j=0;j<14;j++){
    const age=(u*.53+j/14)%1
    D(503+Math.sin(j*3+u)*19+age*45,329-age*178,9+27*age,'rgba(54,61,71,'+(.55*(1-age))+')')
    R(432+j*11,402+j*47%28,6+j%7,4,j%2?steel:ink)
  }
  for(let j of [318,751]){
    box(j-21,462,42,9,ink)
    for(let k=0;k<8;k++)R(j-16+k*2,456-k*6,32-k*4,6,k===3||k===4?white:'#ff731d')
  }
  face=-1;trackPose(0,dt,4.35,false);ot(661,475,4.35)
  R(0,0,960,65,ink);R(0,481,960,59,ink)
  T(a.collision?'Kollisjon':'Utforkjøring',480,34,26,gold)
  T((a.mapDrive?'Turen er avbrutt':a.work?'Ingen lønn':'Prøven er avbrutt')+'   •   '+a.due+' kr i postkassen'+(a.trailer?'   •   Slitasje på alle deler':''),480,512,19)
  if(u<.22)R(0,0,960,540,'rgba(255,221,165,'+(1-u/.22)+')')
  if(u>4)R(0,0,960,540,'rgba(0,0,0,'+clamp((u-4)*2,0,1)+')')
  if(u>=4.5){accident=null;mode='world';face=1;say('Ny regning • Sjekk postkassen')}
}
function trafficCar(l,h,z,color){
  local(l,h,z,()=>{
    D(0,-17,48,'#00000022')
    for(let x of [-65,41])pill(x,-42,24,44,ink,5)
    pill(-59,-106,118,82,ink,21)
    pill(-55,-102,110,70,color,17)
    pill(-48,-96,96,41,'#1b344b',9)
    R(-41,-91,73,6,'#87afc4');R(17,-84,8,27,'#617587')
    for(let x of [-78,56])box(x,-67,22,13,color,ink,2)
    pill(-72,-61,144,47,ink,9);pill(-68,-57,136,37,color,7)
    R(-55,-54,110,5,'#ffffff77')
    for(let x of [-64,35]){box(x,-44,29,14,white,ink,2);R(x+3,-42,22,5,'#fff')}
    box(-33,-45,66,22,ink)
    for(let i=0;i<3;i++)R(-27,-42+i*6,54,2,steel)
    box(-23,-26,46,10,white,ink,2)
  })
}
function nextRoute(){
  const streets=['Knarvikvegen 8','Myrane 12','Kvassnesvegen 4','Kvernhusmyrane 7','Lonsvegen 21']
  const points=[[316,210],[344,193],[334,211],[355,207],[361,183]]
  const stop=shift.stop
  const point=name=>[...points[streets.indexOf(name)],name]
  beginYard('shift','road',0)
  yard.postal=true
  yard.route=stop?[point(shift.route[stop-1]),[339,201,'Knarvik'],point(shift.route[stop])]:
    [[277,414,'Bergen'],[276,317,'Åsane'],[293,247,'E39 Knarvik'],point(shift.route[0])]
}
function doorstep(){
let a=task,n=shift.counts[shift.stop]
let pool=shift.ids.map((stop,i)=>({stop,id:481+i})),now=pool.filter(o=>o.stop==shift.stop),others=shuffle(pool.filter(o=>o.stop!=shift.stop))
Object.assign(a,{stage:1,scanning:false,boxes:shuffle(now.concat(others.slice(0,3-n))),read:0,correct:n,recipient:1+pick(5)})
shift.load=a.load;down=false}
function scanDown(){let a=task
if(hit(49,282,164,178)&&a.read<3){a.scanning=true;return}
for(let j=0;j<3;j++)if(hit(271+j*225,162,214,258)){
if(a.read<3)return say('Skann alle tre før du velger')
let p=a.boxes[j];p.chosen=!p.chosen;beep(470);return}}
function confirmDrop(){
let a=task
if(a.boxes.some(o=>o.chosen&&o.stop!=shift.stop))return jobError('Feil adresse. Fjern pakken som ikke skal hit.')
if(a.boxes.filter(o=>o.chosen).length<a.correct)return say('Det er flere pakker til denne adressen.')
a.stage=2;a.receipt=0;beep(803)}
function delivery(dt){
let a=task,addr=shift.route[shift.stop],chosen=a.boxes.filter(o=>o.chosen).length
if(a.stage==2){
background();R(0,386,960,154,'#64697a');postVan(18,426,450);person(a.recipient,769,411,140)
pill(200,35,560,86,ink);label(addr,480,63,25);label(a.correct+' '+(a.correct==1?'pakke levert':'pakker levert'),480,96,20,mint)
a.receipt+=dt
for(let j=0;j<a.correct;j++){let u=clamp((a.receipt-j*.28)*1.6,0,1);postalArt(10,363+296*u,340+(38-55*j)*u-80*Math.sin(u*Math.PI),90)}
if(a.receipt>1.9){if(++shift.stop==3){finish()}else nextRoute()}return}
R(0,0,960,540,'#102237');for(let j=0;j<10;j++)R(0,136+j*36,960,3,'#192f46')
pill(15,15,930,97,'#203b55');postLogo(98,63,84)
label(a.read<3?'Dra skanneren fra venstre til hver strekkode. Hold den i ro.':'Velg alle pakkene med samme adresse som på kortet.',195,48,20,white,'left',578)
label('Stopp '+(shift.stop+1)+' av 3    /    '+a.read+' av 3 skannet',195,81,17,mint,'left',530)
btn(807,36,118,50,'Avbryt',()=>mode='world')
pill(15,143,239,317,'#e8edf1');label('LEVERES TIL',134,174,16,'#5a6673');label(addr,134,209,21,ink,'center',218);label('5914 Knarvik',134,237,17,navy)
let px=a.scanning?mx:132,py=a.scanning?my:316
a.boxes.forEach((o,i)=>{
let x=378+i*225,over=a.scanning&&Math.abs(px-x)<89&&Math.abs(py-277)<55
if(over&&!o.done){o.progress=(o.progress||0)+dt*(s.up[0]?3.9:1.95)*(t<boostEnd?2:1)
if(o.progress>=1){o.done=true;a.read++;beep(1000);if(a.read==3)a.scanning=false}}
pill(x-106,161,212,262,o.chosen?mint:over?gold:'#3b536b',15);pill(x-103,164,206,256,'#1a3046',13)
label('PK  •  '+o.id,x,188,16,steel);postalArt(10,x,266,180);R(x-63,254,126,46,'#fff')
for(let q=0;q<39;q++)R(x-57+q*3,260,1+(q*o.id%5)%3,33,ink)
if(over){R(x-69,260+Math.sin(t*14)*15+17,138,3,red);bar(x-74,309,148,o.progress||0)}
label(o.done?shift.route[o.stop]:'Ukjent adresse',x,353,17,o.done?white:steel,'center',197)
label(o.chosen?'✓  Valgt':!o.done?'Skann kode':a.read==3?'Velg pakke':'✓  Skannet',x,391,16,o.chosen||o.done?mint:gold)})
if(a.read==3){label('Valgt',134,307,17,navy);label(chosen+' / '+a.correct,134,359,42,ink);label('pakker',134,402,16,navy)
btn(614,454,320,62,'Lever valgte pakker',confirmDrop,mint)}
else{label('Håndskanner',134,286,16,navy);postalArt(9,px,py+60,69);if(a.scanning){R(px-53,py,106,3,red);D(px,py,4,white)}}
label('Rute '+(shift.stop+1)+'   /   '+addr,273,483,18,steel,'left',330)}
function rig(){
R(0,425,960,115,'#513337')
box(346,350,416,77,'#8a5720');box(341,395,433,42,ink)
for(let i=0;i<12;i++)wheel(362+i*35,414,16)
box(366,240,164,132,'#ec9c22');box(378,251,91,72,navy)
for(let j=0;j<6;j++)R(480,250+j*11,36,6,ink)
for(let j=0;j<3;j++){D(390+j*28,343,10,ink);D(390+j*28,343,6,[red,mint,gold][j])}
for(let l of [573,699]){box(l,117,32,298,'#bd832b');R(l+6,123,6,285,gold);for(let j=0;j<17;j++)R(l+16,125+j*16,10,7,ink)}
for(let j=0;j<5;j++){c.beginPath();c.moveTo(467+j*9,368);c.bezierCurveTo(597+j*5,457,471+j*9,96,615+j*6,132);c.lineWidth=7;c.strokeStyle=j%2?steel:ink;c.stroke()}
box(565,112,184,33,steel);wheel(592,129,17);wheel(714,129,17)
box(785,116,159,405,ink);T('Borehull',865,142,18,gold);for(let j=0;j<12;j++)R(794,165+j*28,141,27,['#76513d','#533732','#885c43'][j%3])
let seg=301/Math.ceil(shift.target/3);let depth=shift.depth/3
for(let j=0;j<Math.ceil(depth);j++){let h=162+seg*(depth-j);let size=Math.min(seg,h-162);box(851,h-size,30,size,steel);R(857,h-size,6,size,white);R(846,h-7,41,7,gold)}
T((depth*3).toFixed(1)+' m',866,493,19)
}
function vpress(){
let p=mode=='shop'?trip:task
if(mode=='travel'){grip();return}
if(mode=='task'&&p.kind=='rig')return grabHose();if(mode=='task'&&p.kind=='post'){if(p.stage==1)scanDown();return}
if(p.stage==1&&['fit','lift'].includes(p.kind)){p.drag=hit(490,211,390,215);return}
if(hit(p.x-86,p.y-63,172,126))p.drag=true}
if(s.plaza)mallEnter()
if(s.roadFault)mode='breakdown';if(s.atLK){s.atLK=false;mode='world';inside=false;x=720;y=420;save()}if(s.atLot){mode='scrapLot';inside=false;y=420}
function house(){let a=s.level,[roof,walls,door,pipes]=s.repaired;box(1190,213,352,206,walls?'#bf4336':'#846954')
for(let j=1200;j<1540;j+=16)R(j,219,3,189,'#00000033')
for(let j=0;j<27;j++){let w=12+7*j;R(1366-w,115+j*4,w*2,5,roof?navy:'#483639');if(!roof&&j%6==0)R(1366-w,115+j*4,w,5,'#755542')}
for(let l of [1220,1425]){box(l,260,85,83,walls?'#a8e2f5':ink,white);R(l+39,261,6,79,white);R(l,299,84,5,white);if(!walls)R(l-4,283,93,14,wood)}
if(!roof){
  for(let i=0;i<8;i++)R(1322+i*4,146+i*8,63-i*3,10,'#201b1b')
}
if(!walls){
  for(let l of [1245,1458])local(l,301,1,()=>{c.rotate(-.6);board(-54,-8,110,18)})
}
box(1332,230,68,35,navy,white,2);T('551',1366,248,22,white);box(1326,275,80,140,door?'#1b7770':wood,white);D(1390,344,5,gold);R(1189,401,355,19,pipes?steel:'#554438');if(a==5)for(let i=0;i<9;i++)D(1228+i*10,351,6,i%2?red:gold)}

const finnLimit=3
function finnDone(){return s.finnDay===day()?s.finnCount:0}
function finnLabel(){
  const n=finnDone()
  return n>=finnLimit?'Dagsgrense nådd • 3/3':'Bygg en benk • 300 kr • '+n+'/'+finnLimit
}
function start(id){if(id===5){
  if(finnDone()>=finnLimit)return say('Tre småjobber utført. Prøv igjen i morgen!')
  phone='';buildMenu(4);return
}

phone='';mode='game';m={id,type:[0,1,2,3,3,3,1,3][id],pay:[...dailyWages.slice(0,4),0,300,340,0][id],n:0,p:0,boost:0,time:0,lane:1,ob:[],next:0,jam:id==2&&s.feedJam,pipe:sparePipe(),vehicle:s.shifts%3};down=false}
function finish(){if(mode==='reward')return
if(m.id===5){
  if(finnDone()>=finnLimit)return restartWorld()
  s.finnCount=finnDone()+1
  s.finnDay=day()
}
if(m.id===8||m.id>=0&&m.id<4){
  m.deduction=shift?.penalty||0
  m.pay=dailyWages[m.id===8?4:m.id]-m.deduction
}
workReturn();mode='reward';m.withheld=payWage(m.pay||0);m.pay=(m.pay||0)-m.withheld
if(m.id==7){s.level++;s.stock=false}else{if(m.id==4)s.b++;s.shifts++;if(m.id<4)useCar([9,7,5,6,4])}
save();beep(920,.35)}

function parcel(x,y,w=90,h=65){box(x,y,w,h,'#d98c46');R(x+5,y+5,w-10,5,'#ffc986');R(x+w/2-7,y+4,14,h-8,'#f5bd73');R(x+9,y+18,21,13,white)}
function game(dt){background();R(0,0,960,540,'#08153688');m.time+=dt
let {id,type,n}=m,tip='',title=jobs[id]||['Hos Bjarte','Benk til salgs','Hjulskift hos Liv',steps[s.level]][id-4]
if(type==0&&!m.drive){
tip='Dra pakkene inn bak i bilen. Stable fra bunnen av.'
postVan(523,290,391);pill(350,295,305,153,ink);R(350,445,305,5,steel);postLogo(791,387,134)
for(let i=0;i<6;i++){let a=363+i%3*93,b=370-Math.floor(i/3)*65
if(i<n)postalArt(10,a+45,b+32,80);else if(i==n){box(a,b,90,65,navy,gold);T('↓',a+45,b+30,30,gold)}}
for(let i=n;i<6;i++)if(i!=m.pick||!m.drag)postalArt(10,100+i%2*103,402-Math.floor(i/2)*68,80)
if(m.drag){spring(m.box,dt);postalArt(10,m.box.x,m.box.y,80)}
pill(335,148,160,53,ink);T('Lastet '+n+'/6',415,175,20);pill(40,154,226,51,ink);T('Velg en pakke',153,180,18)
}else if(type==0){
tip='A/D eller piltaster • Ta 5 pakker og unngå kjeglene'
R(292,0,376,540,'#364159');for(let a of [294,661])R(a,0,6,540,white)
for(let a of [420,540])for(let j=-1;j<6;j++)R(a,m.time*245%96+j*96,6,46,white)
if(m.time>=m.next){m.next=m.time+.95;m.ob.push({lane:Math.floor(Math.random()*3),good:m.seq++%3!=2,y:40})}
for(let o of m.ob){o.y+=dt*205;let a=360+120*o.lane
if(o.good)parcel(a-31,o.y-24,62,48);else{for(let i=0;i<9;i++)R(a-4-i*3,o.y-30+i*7,8+6*i,7,i==4?white:'#ff631e');R(a-37,o.y+30,74,8,ink)}
if(o.y>357&&!o.hit){o.hit=true;if(m.lane==o.lane||(o.good&&s.up[0]&&Math.abs(m.lane-o.lane)==1)){m.n=Math.max(0,m.n+(o.good?1:-1));beep(o.good?800:110);if(m.n>=5)finish()}}}
m.ob=m.ob.filter(o=>o.y<540)
let l=326+120*m.lane;box(l,354,68,114,'#d83b39');box(l+6,365,56,29,steel);R(l+7,403,54,41,red);T('POST',l+34,424,17);box(40,203,190,65);T(m.n+' / 5 pakker',135,235)
for(let i of [-1,1])btn(i<0?99:755,360,100,70,i<0?'←':'→',()=>move(i),gold,34)
}else if(type==1){
tip='Hold på gul mutter for å skru. B gir dobbelt tempo i fire sekunder.'
let k=id==6?0:m.vehicle
van(32,357,1.18,[colors[s.car],'#358daa','#e2a338'][k]);if(k==1)box(36,155,210,160,steel);if(k==2){R(40,207,203,88,'#17283a');T('SKOLEBUSS',142,250,24,gold)}
T(['Varebil','Lastebil','Minibuss'][k],210,393,25);wheel(655,293,179)
for(let i=0;i<5;i++){let [a,b]=nut(i);D(a,b,28,ink);D(a,b,21,i<n?mint:i==n?gold:steel);D(a,b,9,navy)}
box(43,422,320,32);R(48,427,m.p*3.1,22,gold)
if(down&&Math.hypot(mx-nut(n)[0],my-nut(n)[1])<39){m.p+=dt*(n%2?37:75)*(s.up[1]?2:1)*(boostEnd>t?2:1);if(m.p>=100){m.p=0;beep();if(++m.n==5)stage('wheel')}}
T(n%2?'Rust på gjengene':'Løsne mutter '+(n+1),211,143,21,gold)

}else if(type==2){
let p=m.pipe,q=shift,end=Math.min((m.n+1)*3,q.target)
if(m.drill&&!m.jam){
q.depth=Math.min(end,q.depth+dt*(s.up[2]?1.65:1.05)*(boostEnd>t?2:1))
if(q.depth>=q.target){m.stop=(m.stop||0)+dt;if(m.stop>=1){finish();return}}
else if(q.depth>=end){m.n++;m.drill=false;beep(770)}
else noise=2}
rig()
if(m.jam){title='Havari   /   Rørklemme';tip='Røret kom for tidlig! Dra det grønne skrallehåndtaket rundt begge boltene.'
fixClamp(dt)}
else{
tip=m.stop?'Måldybde nådd.':m.drill?'Du kan hente neste rør nå. Vent med å slippe til lyset er grønt!':'Dra røret mellom skinnene og slipp når det står på plass.'
let light=m.drill&&!m.stop?red:mint
box(144,149,198,154);D(171,177,11,light);T(m.stop?'FERDIG':m.drill?'VENT':'KLAR',244,178,22,light)
T(m.drill?'Rør '+(m.n+1)+' mates':'Slipp røret',243,215,17)
bar(161,236,164,(q.depth-m.n*3)/(end-m.n*3))
T(m.stop?'Mål nådd':m.drill?'Ikke slipp ennå':'Grønt lys',243,278,16,light)
box(609,145,94,250,'#10243366',light,3)
if(m.drill){c.save();c.beginPath();c.rect(615,140,82,285);c.clip();steelRod(656,282+276*(q.depth-m.n*3)/3);c.restore()}
box(598,344,116,81,navy,light,6);D(656,384,16,light)
for(let h of [617,695])hex(h,384,11,steel)
box(29,403,101,22,steel);box(42,157,74,242,'#12203980',steel,3)
if(!m.stop){
for(let i=0;i<4;i++){let h=dt/4;if(m.drag){p.vx+=((mx-p.x)*74-p.vx*14)*h;p.vy+=((my-m.off-p.y)*74-p.vy*14+220)*h}else{p.vy+=900*h;p.vx*=Math.exp(-6*h)}
p.x=clamp(p.x+p.vx*h,43,915);p.y=clamp(p.y+p.vy*h,241,287)}
steelRod(p.x,p.y)
if(m.drag&&canDrop()){pill(583,111,146,32,light);T(m.drill?'VENT!':'SLIPP',656,128,18,ink)}
}
box(35,445,406,40);T('Boredybde  '+q.depth.toFixed(1)+' / '+q.target+' m',237,465)}
}else{
let style=id==7?s.level:id==4?1:id==5?2:shift.variant
title+=' • '+['Gjerde','Vegg','Benk','Ramme','Hylle'][style]
tip=m.p?'Klikk på den gule spikeren for å feste bordet.':'Dra et bord fra venstre til den gule markeringen.'
let boards=layout();for(let j of [195,365])box(398,j,430,26,'#69402f')
for(let i=0;i<boards.length;i++){let [a,b,w,h]=boards[i];if(i<n||i==n&&m.p){plank(a,b,w,h);for(let [j,[u,v]] of nails(boards[i]).entries()){D(u,v,13,ink);D(u,v,9,i<n||j<m.p-1?steel:j==m.p-1?gold:navy)}}else box(a,b,w,h,'#18233d88',i==n?gold:'#ffffff44',3)}
let [a,b,w,h]=boards[n];if(!m.p){plank(65,245,224,53);if(m.drag)plank(mx-w/2,my-h/2,w,h)}
box(58,371,240,50);T('Bord '+(n+1)+' / '+boards.length,178,396)
}
box(13,12,934,84);T(title,34,39,24,gold,'left',720);T(tip,34,71,17,white,'left',750);btn(806,28,124,51,'Avbryt',()=>mode='world')
}
function move(i){m.lane=clamp(m.lane+i,0,2)}
function nut(i){return [655+85*Math.sin(i*1.257),293-85*Math.cos(i*1.257)]}

let shift={},desk={},boostEnd=0
const pick=n=>Math.floor(Math.random()*n),shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function swear(){boostEnd=t+4;beep(137,.17)}
const effort=()=> (t<boostEnd?2:1)
function needsTrailer(id){return !s.license&&(id===2||id===3)}
function trailerNotice(){say('Ta hengerlappen • Internett → Statens vegvesen')}
let onRegularShift=false
function shiftStart(id){onRegularShift=true;if(s.workDay===day()){mode='world';return say('Dagens skift er ferdig')}
if(needsTrailer(id)){mode='world';return trailerNotice()}
if(!s.lives)return openRest()
if(id===4&&(!s.truckLicence||!s.ownsScania)){mode='world';return say('Du trenger klasse C og lastebil')}
s.lives--;save()
boostEnd=0
shift={id,route:shuffle(['Knarvikvegen 8','Myrane 12','Kvassnesvegen 4','Kvernhusmyrane 7','Lonsvegen 21']).slice(0,3),stop:0,load:6,variant:pick(3),sizes:[70+pick(9)*5,115+pick(8)*5,155+pick(7)*5],psi:22+pick(6),target:[8,10.5,13,16.5][pick(4)],order:[100+pick(6)*10,40+pick(5)*10,2+pick(4)],settings:[80,30,1],depth:0}
if(id==0){shift.counts=shuffle([1,2,3]);shift.ids=shuffle(shift.counts.flatMap((n,i)=>Array(n).fill(i)));stage('sort');desk.ids=shift.ids}
if(id==1)serviceStart()
if(id==2){openScene('drive');g.pipes=true}
if(id==3){shift.toklePart=1;buildMenu()}
if(id===4){if(!s.truckLicence){mode='world';return say('Ta klasse C først')}startFreight()}
}
function stage(name){mode='desk';down=false;buttons=[];desk={name,n:0,v:0,x:165,y:352,vx:0,vy:0,time:0,drag:false,ids:shuffle([0,1,2,0,1,2]),p:0,angle:0,marks:new Set()}}
function bar(l,b,w,p){box(l,b,w,18,ink,steel,2);R(l+4,b+4,Math.round((w-8)*clamp(p,0,1)),10,p>=1?mint:gold)}
function sheet(l,b,w,h){box(l,b,w,h,'#fff4d5','#a48458',5);for(let i=54;i<h-15;i+=36)R(l+12,b+i,w-24,1,'#d6c7a6');box(l+w/2-36,b-7,72,19,steel)}
function bench(dt){
const a=desk,q=shift,name=a.name
a.time+=dt
background();R(0,0,960,540,'#0e1b35db')
for(let i=0;i<8;i++)R(0,142+i*58,960,2,'#ffffff0a')
let title='',tip='',n=a.n
if(name=='cleanup'){
let lists={wall:['Murstein','Treverk','Metall'],tire:['Gummi','Metall','Plast'],sofa:['Puter','Tepper','Lamper']},list=lists[scene],i=a.ids[n]
title='Bjarte   /   '+(scene=='sofa'?'Innred stua':'Rydd opp etter jobben')
tip='Dra hver ting til riktig felt. Slipp når den er innenfor rammen.'
for(let j=0;j<3;j++){let l=323+j*207;box(l,164,184,285,navy,steel);T(list[j],l+92,199,19)
for(let k=0;k<a.ids.slice(0,n).filter(r=>r==j).length;k++)box(l+13,373-k*62,158,58,[wood,steel,mint][j])}
if(a.drag||a.drop)spring(a,dt);else Object.assign(a,{x:158,y:295,vx:0,vy:0})
let l=a.x,h=a.y
if(scene=='wall'){if(i==0)box(l-50,h-21,100,42,'#bd6747');if(i==1)plank(l-77,h-18,154,36);if(i==2)relic(1,l,h,1.5)}
if(scene=='tire'){if(!i){D(l,h,47,ink);D(l,h,25,navy)}else if(i==1)relic(1,l,h,1.4);else{box(l-27,h-35,54,70,mint);box(l-15,h-49,30,16,steel)}}
if(scene=='sofa'){if(!i)box(l-43,h-31,86,62,red);if(i==1){for(let j=0;j<6;j++)R(l-61,h-28+j*10,122,10,j%2?red:white)}if(i==2){R(l-4,h,8,54,steel);box(l-38,h-35,76,45,gold);box(l-34,h+44,68,12,ink)}}
T(list[i]+'   '+(n+1)+'/6',155,162,21,gold)
if(a.drop){a.drop=false;if(Math.abs(l-415-i*207)<96&&h>184){beep();if(++a.n==6)doneJob()}else say('Prøv et annet felt')}
}else if(name=='sort'){
title='Postterminalen   /   Sorter etter adresse'
tip='Grip pakken på vekta. Slipp den i riktig bur etter at strekkoden er lest.'
box(44,320,312,113,navy);box(72,294,258,35,steel)
for(let i=0;i<3;i++){let h=122+i*127;box(424,h,490,111,navy,a.pick==i?mint:steel);T(q.route[i],446,h+34,21,white,'left');T('Rute '+(i+1),447,h+76,17,gold,'left')
for(let j=0;j<a.ids.slice(0,n).filter(k=>k==i).length;j++)parcel(682+j*74,h+26,68,52)}
a.p=Math.min(1,a.p+dt*(s.up[0]?2.5:1.25)*(boostEnd>t?2:1));bar(82,372,232,a.p);T(a.p<1?'Skanner …':'Pakkekode '+(n+1)+' / 6',198,349,16)
if(!a.drag&&!a.drop){a.x=198;a.y=235;a.vx=a.vy=0}else spring(a,dt,480)
a.pick=a.x>405?Math.floor((a.y-114)/127):-1
parcel(a.x-111,a.y-57,222,114);R(a.x-99,a.y-30,198,60,white);T(a.p>=1?q.route[a.ids[n]]:'•••••',a.x,a.y-12,16,ink,'center',190)
for(let i=0;i<52;i++)R(a.x-76+i*3,a.y+4,i%3+1,19,ink)
if(a.p<1)R(a.x-100,a.y-24+a.p*51,200,4,red)
if(a.drop){if(a.pick==a.ids[n]){beep();a.p=0;if(++a.n==6)start(0)}else jobError('Sjekk adressen på pakken');a.drop=false}

}else if(name=='inspect'||name=='fault'){
let repair=name=='fault';title=repair?'Havari   /   Finn bruddet i styreskapet':'Verksted   /   Mål spenningen'
tip='Hold målepinnen på hvert kontaktpunkt. Velg kretsen som viser null.'
sheet(42,136,305,327);T(repair?'FEILMELDING':'ARBEIDSORDRE',195,176,23,ink);T(repair?'Riggen stanset':[['Varebil','Lastebil','Minibuss'][q.variant]][0],195,219,20,ink)
T('Sjekk alle fire kretser',195,263,17,ink);T('Normal verdi 12 V',195,300,18,ink);T('Brudd 0 V',195,336,18,ink)
box(400,128,510,330,'#142f3e',steel)
a.bad??=pick(4);a.read??=[0,0,0,0]
for(let i=0;i<4;i++){let l=473+i*119;R(l-8,157,16,102,[red,gold,mint,steel][i]);box(l-24,194,48,70,navy,steel);D(l,277,29,ink);D(l,277,19,a.read[i]>=1?mint:gold)
if(down&&Math.hypot(mx-l,my-277)<32)a.read[i]+=dt*(boostEnd>t?2:1)
bar(l-42,318,84,a.read[i]);btn(l-49,351,98,65,a.read[i]<1?'K'+(i+1):i==a.bad?'0 V':'12 V',()=>{if(a.read.some(v=>v<1))return say('Mål alle fire først');if(i!=a.bad)return jobError('Den kretsen virker');stage(repair?'patch':'jack')})}
if(down){R(mx-3,my,6,40,steel);box(mx-10,my+30,20,70,red)}
}else if(name=='jack'){
title='Verksted   /   Løft bilen';tip='Grip det røde håndtaket og pump opp og ned. Sett deretter inn støttebukken.'
let h=394-119*a.p
client(199,h,535);box(423,h,80,446-h,steel);box(359,440,197,34,red)
let ang=a.drag?clamp(Math.atan2(my-425,mx-535),-1.16,.12):a.angle
if(a.drag&&a.angle<ang)a.p=Math.min(1,a.p+(ang-a.angle)*.167*effort())
a.angle=ang;local(535,425,1,()=>{c.rotate(ang);box(0,-8,240,16,steel);box(189,-14,62,28,red)})
bar(226,475,500,a.p);if(a.p>=1)btn(60,358,251,56,'Sett inn støttebukk',()=>servicePhase('off'),mint)
}else if(name=='wheel'){
title='Verksted   /   Hjulbytte';tip=n?'Grip det nye hjulet og slipp det på navet.':'Trekk av det gamle hjulet og legg det i stativet til høyre.'
van(46,414,2.05,colors[s.car]);box(674,204,250,234,navy,steel);T('RETUR',799,235,17)
D(562,363,60,ink);D(562,363,32,gold)
if(n)wheel(793,351,73)
if(!a.drag&&!a.drop){a.x=n?159:562;a.y=363;a.vx=a.vy=0}else spring(a,dt,437)
wheel(a.x,a.y,77);D(a.x,a.y,17,n?mint:red)
if(a.drop){if(!n&&a.x>683&&a.y>225)a.n++;else if(n&&Math.hypot(a.x-562,a.y-363)<64)begin('lift','Hjulnav');a.drop=false}
}else if(name=='pump'){
title='Sluttkontroll   /   Dekktrykk';tip='Hold inne luft eller slipp ut. Kontroller alle fire dekkene mot ordren.'
a.press??=13+pick(6);let target=q.psi+(n>=2?2:0)
wheel(220,310,137);box(405,126,500,335)
T(['Venstre foran','Høyre foran','Venstre bak','Høyre bak'][n],655,165,23)
T('Mål  '+(target/10).toFixed(1)+' bar',655,207,20,gold)
a.press=clamp(a.press+dt*(boostEnd>t?2:1)*(down&&hit(435,319,205,56)?4:down&&hit(661,319,213,56)?-3:0),0,40)
T((a.press/10).toFixed(1)+' bar',655,259,29,mint);bar(444,284,422,a.press/40);R(448+414*target/40,280,4,26,red)
btn(435,319,205,56,'+ Luft',()=>{},mint);btn(661,319,213,56,'− Slipp ut',()=>{})
btn(435,392,439,48,'Godkjenn dekk '+(n+1)+' / 4',()=>{if(Math.round(a.press)!=target)return jobError('Finjuster trykket');a.press=null;if(++a.n==4)servicePhase('check')},gold)
}else if(name=='measure'){
title='Tokle Eiendomsdrift AS   /   '+['Hagegjerde','Bodvegg','Hagebenk'][q.variant]
tip='Trekk målebåndet fra venstre kant. Slipp ved målet på kapplista.'
sheet(67,132,321,153);T('KAPPLISTE',228,159,22,ink);q.sizes.forEach((v,i)=>T((i<n?'✓ ':i==n?'→ ':'  ')+v+' cm',219,192+i*31,20,ink))
plank(80,338,800,112);let length=a.drag||a.drop?clamp(Math.round((mx-80)/4),0,200):0
R(80,339,length*4,62,gold);for(let i=0;i<=200;i+=5){R(80+i*4,340,2,i%10?12:22,ink);if(i%20==0)T(i,80+4*i,382,17,ink)}
box(50+length*4,298,60,43,'#ff982c');T(length,80+length*4,319,20,ink)
if(a.drop){if(Math.abs(length-q.sizes[n])<=1){beep();if(++a.n==3)begin('cut','Kapp bord')}else say('Trekk til '+q.sizes[n]+' cm');a.drop=false}
}else if(name=='paint'){
title='Tokle Eiendomsdrift AS   /   '+(n?'Beis treverket':'Puss overflaten');tip=n?'Velg en farge og dra penselen over treverket.':'Hold musa inne og puss bort mørke flekker på alle bordene.'
a.color??='#bd463a'
for(let i=0;i<3;i++){let col=['#bd463a','#368579','#cc9042'][i];btn(44,164+i*87,156,68,a.color==col?'✓':'',()=>a.color=col,col)}
for(let j=0;j<5;j++){plank(247,123+j*72,657,69)
for(let i=0;i<24;i++){let l=254+i*27,h=129+j*72,id=j*24+i
if(down&&Math.abs(mx-l-13)<39&&Math.abs(my-h-28)<43)a.marks.add(id)
if(n&&a.marks.has(id))R(l,h,27,56,a.color)
else if(!n&&!a.marks.has(id))R(l+4,h+9+(i*17+j*3)%33,16,8,'#764627')}}
bar(251,491,647,a.marks.size/120)
if(down){box(mx-30,my-16,60,32,n?a.color:steel);box(mx-8,my+12,16,36,wood)}
if(a.marks.size>=120){if(n)finish();else{a.n=1;a.marks.clear();beep()}}
}else if(name=='sheet'){
title='Brønnboring   /   Still inn riggen';tip='Les ordren og still inn de tre verdiene. Feil innstilling gir havari.'
sheet(49,139,347,334);T('BOREORDRE  #'+(s.shifts+101),220,177,23,ink)
let labels=['Trykk','Rotasjon','Mating'],units=[' bar',' o/min','']
T('Dybde  '+q.target+' m',220,232,24,ink)
box(424,133,491,339)
for(let i=0;i<3;i++){let h=266+i*48;T(labels[i]+'   '+q.order[i]+units[i],221,h+18,18,ink)
let b=153+i*72;btn(447,b,62,55,'−',()=>q.settings[i]=Math.max([80,30,1][i],q.settings[i]-[10,10,1][i]));btn(832,b,62,55,'+',()=>q.settings[i]=Math.min([160,100,6][i],q.settings[i]+[10,10,1][i]))
T(labels[i]+'  '+q.settings[i]+units[i],670,b+28,18)}
btn(450,387,441,61,'Start aggregatet',()=>{if(q.settings.some((v,i)=>v!=q.order[i])){jobError('Feil rigginnstillinger');s.rigBroken=true;save();beep(75,.5);stage('fault')}else begin('rig','Koble hydraulikk')},gold)
}else if(name=='patch'){
title='Havari   /   Skift sikringer';tip='Dra hver sikring inn i sporet med samme amperetall.'
a.sequence??=shuffle([5,10,20]);for(let i=0;i<3;i++){let l=428+i*176;box(l,181,142,233,ink,steel);T([5,10,20][i]+' A',l+71,219)
if(a.sequence.slice(0,n).includes([5,10,20][i]))box(l+27,255,88,106,mint)}
if(a.drag||a.drop)spring(a,dt);else Object.assign(a,{x:179,y:308,vx:0,vy:0})
box(a.x-45,a.y-51,90,102,gold);T(a.sequence[n]+' A',a.x,a.y,21,ink)
if(a.drop){let target=499+176*[5,10,20].indexOf(a.sequence[n]);if(Math.hypot(a.x-target,a.y-308)<68){beep();if(++a.n==3){s.rigBroken=false;save();stage('sheet')}}else jobError('Kontroller sikringen');a.drop=false}
}
box(12,10,936,87);T(title,33,37,23,gold,'left');T(tip,33,70,17,white,'left',763);btn(809,28,122,50,'Avbryt',()=>mode='world')
}

function deskPress(){let a=desk
if(a.name=='jack')a.drag=Math.hypot(mx-535-220*Math.cos(a.angle),my-425-220*Math.sin(a.angle))<54
else if(a.name=='measure')a.drag=hit(37,285,91,83)
else if(a.name=='sort')a.drag=a.p>=1&&hit(85,175,230,120)
else if(['wheel','patch','cleanup'].includes(a.name))a.drag=Math.hypot(mx-a.x,my-a.y)<86}

function resetTow(){Object.assign(g,{x:698,y:258,car:0,tail:0,speed:0,steer:0,park:0})}
function towStep(dt,dir,pedal){
let wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
g.steer+=(dir*.57-g.steer)*Math.min(1,dt*7)
g.speed+=((pedal*(keys.shift?44:91))-g.speed)*Math.min(1,dt*(pedal?4:8))
let hitchX=g.x-37*Math.cos(g.car),hitchY=g.y-37*Math.sin(g.car)
let omega=g.speed*Math.tan(g.steer)/94
let ca=g.car+omega*dt,nx=g.x+g.speed*Math.cos(g.car)*dt,ny=g.y+g.speed*Math.sin(g.car)*dt
let hx=nx-37*Math.cos(ca),hy=ny-37*Math.sin(ca)
let ta=Math.atan2(hy-hitchY+116*Math.sin(g.tail),hx-hitchX+116*Math.cos(g.tail))
if(Math.abs(wrap(ca-ta))>1.22&&pedal<0){g.speed=0;return}
let points=[[nx,ny,ca,-32,122,33],[hx,hy,ta,-181,-56,34]]
for(let [x,y,r,l,h,w] of points)for(let offset of [l,h])for(let side of [-w,w]){
let a=x+offset*Math.cos(r)-side*Math.sin(r),b=y+offset*Math.sin(r)+side*Math.cos(r)
if(a<8||a>952||b<104||b>485){g.speed=0;return}}
Object.assign(g,{x:nx,y:ny,car:wrap(ca),tail:ta})}
function tow(dt,dir,vert){
if(g.car===undefined)resetTow()
if(down&&my>112&&my<480){dir=clamp((mx-480)/250,-1,1);vert=clamp((my-290)/140,-1,1)}
towStep(dt,dir,-vert)
let a=g.car,b=g.tail,hx=g.x-37*Math.cos(a),hy=g.y-37*Math.sin(a),tx=hx-116*Math.cos(b),ty=hy-116*Math.sin(b)
R(0,97,960,443,'#465361')
for(let i=0;i<14;i++)R(i*77,292,46,4,'#ffffff50')
box(45,297,204,135,'#275952',mint,4);T(g.pipes?'RØRLOSSING':'PARKER',147,364,21,mint);if(g.pipes){box(49,200,199,58,'#2a3343',steel,3);for(let i=0;i<4;i++){let y=206+i*12;R(61,y,175,9,steel);R(63,y+1,170,3,white);R(232,y,5,9,ink)}for(let i of [86,193])R(i,201,8,55,gold)}
for(let j of [280,449])for(let i of [56,233]){box(i-13,j-12,26,24,'#ee712e');D(i,j,7,white)}
let angle=Math.atan2(Math.sin(a-b),Math.cos(a-b))
local(hx,hy,1,()=>{c.rotate(b)
for(let i=0;i<8;i++)R(-195-i*19,-1,9,3,gold)
for(let k of [-1,1]){local(0,0,1,()=>{c.rotate(k*.41);box(-77,-4,78,8,steel,ink,1)});box(-132,k*36-7,32,15,ink)}
box(-181,-34,125,68,wood,steel)
for(let i=0;i<6;i++)R(-177,-27+i*10,117,3,'#834725')
if(g.pipes){for(let j=-25;j<=15;j+=10){
box(-175,j,114,11,'#627587',ink,1);R(-173,j+2,109,4,steel);R(-172,j+2,105,2,white);R(-173,j+1,5,9,navy);R(-70,j+1,5,9,steel)}
for(let i of [-153,-91]){R(i,-30,7,60,'#e47429');R(i+2,-30,3,60,gold);box(i-1,9,10,11,steel,ink,2)}}
else for(let i of [-157,-92])R(i,-30,5,60,navy)
for(let j of [-28,19])R(-183,j,6,11,red)
D(0,0,7,white)})
local(g.x,g.y,1,()=>{c.rotate(a)
for(let j of [-34,34]){box(-17,j-7,32,14,ink);local(94,j,1,()=>{c.rotate(g.steer);box(-16,-7,32,14,ink);R(-8,-1,19,2,gold)})}
box(-32,-34,154,68,colors[s.car]);box(-24,-30,20,60,'#38536e');box(60,-30,32,60,'#668992')
for(let j of [-30,24]){R(117,j,5,9,white);R(-31,j,6,9,g.speed<0?white:red);R(0,j,54,6,navy)}
R(9,-15,37,3,'#ffffff44');R(9,12,37,3,'#ffffff44')})
let ok=Math.abs(tx-148)<31&&Math.abs(ty-365)<29&&Math.abs(b)<.24&&Math.abs(g.speed)<6
g.park=ok?g.park+dt:0
if(g.park>.65){if(g.pipes){scene='';stage(s.rigBroken?'fault':'sheet');return}if(g.kristoffer){const kit=s.cargo.indexOf(kitName);if(kit<0){leave();return say('Hent materialene på tunet og last på nytt')}s.cargo.splice(kit,1);advanceK('filler')}else if(exam?.reason=='parking')passTest();else doneJob();return}
box(16,113,311,78);T('Knekk '+Math.round(Math.abs(angle)*57.3)+'°   •   '+(g.speed< -2?'R':g.speed>2?'D':'N'),171,136,18,Math.abs(angle)>1?red:white)
T(ok?'Parkert!':Math.abs(angle)>1?'Kjør fram og rett opp':'Shift • presisjonskjøring',171,168,16,gold)
btn(776,111,167,44,'Start på nytt',resetTow)
box(0,486,960,54);T('W/S fram og rygg   A/D styr   •   Gul linje viser retningen bakover. Stopp i feltet.',480,513,16)
}
function sparePipe(){return {x:79,y:282,vx:0,vy:0}}
function steelRod(x,y){local(x,y,1,()=>{
box(-17,-138,34,276,'#52667c',ink,2);R(-12,-135,19,270,steel);R(-9,-134,5,268,white);R(9,-134,3,268,'#8494aa')
for(let h of [-137,113]){box(-21,h,42,24,steel,ink,2);for(let j=4;j<22;j+=5)R(-18,h+j,36,2,navy)}
R(-15,-105,30,9,gold);R(-15,94,30,9,gold)})}
function fixClamp(dt){
m.bolt??=0;m.turn??=0;m.rot??=0
let x=335+m.bolt*284,y=299
pill(105,111,750,376,ink)
T('Stram bolt '+(m.bolt+1)+' av 2  •  Dybden er beholdt',480,143,21,gold)
for(let j=0;j<8;j++)R(122+j*92,170,80,248,'#213650')
box(416,163,128,267,steel);R(442,167,33,258,white)
box(181,228,598,142,'#bd651f',ink,6);R(189,236,582,16,gold)
for(let l of [335,619]){D(l,y,49,ink);D(l,y,42,l<x?mint:steel);hex(l,y,34,navy)}
if(!down)m.grip=false
let angle=Math.atan2(my-y,mx-x)
if(down&&!m.grip&&Math.hypot(mx-x-108*Math.cos(m.rot),my-y-108*Math.sin(m.rot))<42){m.grip=true;m.prev=angle}
if(m.grip&&dt&&Math.hypot(mx-x,my-y)>39){
let d=Math.atan2(Math.sin(angle-m.prev),Math.cos(angle-m.prev));m.prev=angle;m.rot+=d
if(Math.abs(d)>.006){noise=1;m.turn+=Math.abs(d)*(boostEnd>t?2:1)}}
wrench(x,y,m.rot);bar(249,448,462,Math.min(1,m.turn/6))
if(m.turn>=6){m.rot=m.turn=0;m.grip=false;beep(510)
if(++m.bolt==2){m.bolt=0;s.feedJam=m.jam=false;save();say('Rørklemmen er reparert • Riggen fortsetter')}}}
function canDrop(){return Math.abs(m.pipe.x-656)<42&&Math.abs(m.pipe.y-282)<53}
function plank(x,y,w,h){box(x,y,w,h,wood);R(x+4,y+4,w-8,5,'#f5bd75');R(x+6,y+9,4,h-15,'#96502b');D(x+w*.55,y+h*.55,5,'#96502b')}
function layout(){let style=m.id==7?s.level:m.id==4?1:m.id==5?2:shift.variant
return [Array.from({length:5},(_,i)=>[415+i*86,144,57,281]),Array.from({length:5},(_,i)=>[410,145+i*55,410,55]),[[450,292,52,145],[724,292,52,145],[389,250,450,49],[389,180,450,52]],[[421,151,46,282],[752,151,46,282],[468,151,284,46],[468,388,284,46]],[[409,129,45,316],[793,129,45,316],...[160,269,380].map(y=>[454,y,339,43])]][style]}
function nails([x,y,w,h]){return w>h?[[x+25,y+h/2],[x+w-25,y+h/2]]:[[x+w/2,y+27],[x+w/2,y+h-27]]}

function point(e){let r=el.getBoundingClientRect();mx=(e.clientX-r.left)*960/r.width;my=(e.clientY-r.top)*540/r.height}
el.onpointermove=e=>{point(e);if(!ringing()&&mode=='travel'&&!paused)turn()}
el.onpointerdown=e=>{point(e);if(s.inCustody||paused||finale||newGamePrompt){for(let [l,h,w,b,f] of buttons)if(hit(l,h,w,b)){buttons=[];f();break}return}el.setPointerCapture(e.pointerId);if(ringing()){if(callBackdrop)for(let [u,h,w,b,f] of buttons)if(hit(u,h,w,b)){f();break}return}down=true
for(let [a,b,w,h,f]of buttons.slice().reverse())if(hit(a,b,w,h)){buttons=[];beep();f();return}
if(!paused&&mode=='site')return siteDown();if(!paused&&mode=='craft')return buildDown();if(!paused&&mode=='service')return servicePress();if(!paused&&mode=='hook'){exam.drag=hit(exam.x-46,exam.y-65,92,82);return}if(!paused&&mode=='desk')return deskPress();if(!paused&&['travel','task'].includes(mode))return vpress();if(!paused&&mode=='extra')return extraPress();if(mode!='game'||paused)return
let {type,n,pipe:p}=m
if(type==0&&!m.drive){for(let i=n;i<6;i++)if(hit(55+i%2*103,370-Math.floor(i/2)*68,90,65)){m.drag=true;m.pick=i;m.box={x:mx,y:my,vx:0,vy:0,drag:true}}}

if(type==2&&!m.jam&&!m.stop&&hit(p.x-34,p.y-138,68,276)){m.drag=true;m.off=my-p.y}
if(type==3){if(!m.p)m.drag=hit(65,245,224,53)
else{let h=nails(layout()[n]);if(h.some(([a,b],i)=>i>=m.p-1&&Math.hypot(mx-a,my-b)<26)){if(m.p==1&&Math.hypot(mx-h[1][0],my-h[1][1])<26&&!s.up[3])return say('Ta øverste eller venstre først');beep(190);if(++m.p==3||s.up[3]){m.p=0;if(++m.n==layout().length){if(m.id==3||m.id==5)stage('paint');else finish()}}}}}
}
function cancelGesture(){
  down=false
  if(pump)pump.drag=pump.flow=false
  if(mode==='craft'&&workpiece.drag){workpiece.drag=false;workpiece.x=157;workpiece.y=294}
  if(mode==='site'){job12.drag=false;job12.grab=-1}
  if(mode==='yard'&&yard){
    yard.gripping=yard.braking=yard.shifting=false
    yard.targetAngle=0
  }
  if(exam)exam.drag=false
  m.drag=g.drag=task.scanning=task.drag=trip.drag=trip.turning=desk.drag=garage.drag=false
  garage.grab=''
}
el.onpointercancel=cancelGesture
el.onpointerup=e=>{if(paused||newGamePrompt){down=false;return}if(mode=="fuel"){point(e);down=false;pumpRelease();return}if(ringing())return;point(e);down=false;task.scanning=false;if(mode==='extra'&&scene==='wall'&&g.drag&&g.n<3)pullBoard(g.wall);if(mode=='site'&&!paused)siteUp();if(mode=='craft'&&!paused)buildUp();if(mode=='task'&&task.kind=='rig'&&task.drag&&!paused)releaseHose();if(mode=='service'&&garage.drag){garage.drag=false;garage.drop=true}if(mode=='hook'&&exam.drag){exam.drag=false;if(exam.lifted&&Math.hypot(exam.x-497,exam.y-331)<29)linked();else say('Løft først, senk så på kula')}if(mode=='desk'&&desk.drag){desk.drag=false;desk.drop=true}g.drag=false;task.drag=false;if(mode=='travel'&&!paused)releaseGear();trip.drag=false;if(mode!='game'||!m.drag)return;m.drag=false;let n=m.n
if(m.type==0&&Math.abs(m.box.x-408-n%3*93)<69&&Math.abs(m.box.y-402+Math.floor(n/3)*65)<55){beep();if(++m.n==6){mode='travel';trip={postal:true,dest:-4,automatic:true,gear:0,pos:0,vel:0,turn:0,distance:0}}}
if(m.type==2&&!paused&&!m.jam&&!m.stop&&canDrop()){
m.pipe=sparePipe()
if(m.drill){jobError('Rørklemmen skadet');s.feedJam=m.jam=true;save();beep(75,.5)}
else{snap();m.drill=true;beep(95,.6)}}
if(m.type==3){let [a,b,w,h]=layout()[n];if(hit(a-24,b-24,w+48,h+48)){m.p=1;beep()}}}
let adminEntry=null
function closeAdmin(){
  adminEntry=null
  buttons=[]
}
function applyAdmin(){
  if(!adminEntry)return
  if(adminEntry.code!=='admin123'){
    adminEntry.code=''
    adminEntry.error=true
    return
  }
  // Cover any outstanding emergency fuel charge collected by save().
  s.money=1_000_000_000+(s.fuelDebt||0)
  save()
  closeAdmin()
  paused=false
  say('Saldo satt til 1 000 000 000 kr')
}
function adminKey(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return
  e.preventDefault()
  if(e.key==='Escape')return closeAdmin()
  if(e.key==='Enter')return applyAdmin()
  if(e.key==='Backspace')adminEntry.code=adminEntry.code.slice(0,-1)
  else if(e.key.length===1&&adminEntry.code.length<24)adminEntry.code+=e.key
  adminEntry.error=false
}
function pauseMenu(){
  buttons=[]
  R(0,0,960,540,'#071129db')
  if(adminEntry){
    pill(225,112,510,316,navy,18)
    T('Admin',480,154,28,gold)
    T('Skriv inn koden',480,203,19,white)
    box(276,230,408,57,ink,adminEntry.error?red:mint,2)
    T('•'.repeat(adminEntry.code.length)+'│',480,258,21,white)
    T(adminEntry.error?'Feil kode. Prøv igjen.':'',480,315,17,red)
    btn(276,345,194,52,'Avbryt',closeAdmin)
    btn(490,345,194,52,'Bekreft',applyAdmin,mint)
    return
  }
  btn(805,20,133,48,'Admin',()=>{
    keys={}
    down=false
    adminEntry={code:'',error:false}
  },mint)
  T('M  •  Lydeffekter '+(s.silent?'av':'på'),480,343,19)
  btn(335,236,290,68,'Fortsett  [Esc]',()=>paused=false,gold)
  btn(335,382,290,54,'Start på nytt',resetGame,'#973a39')
}
window.onkeydown=e=>{
if(s.inCustody)return
if(adminEntry)return adminKey(e)
if(finale){if(!e.repeat&&e.key==='Enter')continueLife();return}if(newGamePrompt){if(!resetting&&e.key==='Escape')newGamePrompt=false;return}if(ringing())return;let k=e.key.toLowerCase();keys[k]=true;if(e.repeat)return;
if(mode==='rest'&&!paused&&(k==='q'||k==='escape'&&phone)){phone=phone?'':'main';return}if(k=='m'){s.silent=!s.silent;fx[4].muted=s.silent;save();say(s.silent?'Effekter av':'Effekter på');return}if(mode=='breakdown'&&k=='q'){phone=phone?'':apps[2];return}if(mode==='workbay'&&!paused){if(phone){if(k==='q'||k==='escape')phone=''}else if(k==='escape')garageExit();else if(k==='q')openMarket(salvBench,salvBench?finished(salvBench):true);return}if(mode==='shop'&&!paused&&(k==='q'||phone)){if(k==='q'||k==='escape')phone=phone?'':'main';return}if(k=='escape'){if(mode=='world'&&room&&!phone&&!paused){panel='';room=false;x=1330;y=420;v=0;pace=0;return}if(mode=='shop'&&!paused){shopExit();return}if(panel=='micro')heat=0;if(panel)panel="";else if(phone)phone="";else paused=!paused;return}
if(paused)return
if(mode=='mall'){if(panel)return;if(k=='q')phone=phone?'':'main';if(!phone&&k=='e')browse();return}
if(mode=='shop'&&k=='e'){shopAction();return}
if(k=='b'&&working()&&!(mode=='extra'&&scene=='drive'))swear();if(mode=='extra'&&scene=='bill'){if(k=='tab'||k=='enter'){e.preventDefault();g.field=(g.field+1)%4}if(k=='backspace')g.values[g.field]=g.values[g.field].slice(0,-1);if(/^\d$/.test(k)&&g.values[g.field].length<7)g.values[g.field]+=k;return}
if(mode=='world'&&!s.lives)return openRest();if(mode=='world'){if(s.intro<2){if(!panel&&k=='e')introUse();return}if(k=='q'&&!panel)phone=phone?'':'main';if(phone||panel)return
if(k=='f'){if(heldLK())useLK();else drop()}if(k=='x'&&heldLK())drop();if(k=='g'){if(isBottle(s.bag))drink();else eat()}
if(k=='r'&&room){room=false;x=1330;y=420;v=0}
if(k=='e')use();if([' ','w','arrowup'].includes(k)&&v==0){v=-575;beep(420)}}
else if(mode=='game'){if(m.drive&&['a','d','arrowleft','arrowright'].includes(k))move(k=='a'||k=='arrowleft'?-1:1);if(k=='b'&&m.type==1)swear()}
else if(mode=='reward'&&k=='enter')mode='world'}
window.onkeyup=e=>keys[e.key.toLowerCase()]=false
function suspendGame(){
  cancelGesture()
  keys={}
  if(sounding>=0)fx[sounding].pause()
  sounding=-1;motor.pause()
  if(['site','craft','hook','slalom','service','shop','mall','desk','game','extra','task','travel','yard','fuel'].includes(mode))paused=true
}
window.addEventListener('blur',suspendGame)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){suspendGame();save()}
  else last=0
})

const people=['Kristoffer','Bjarte','Kristian','LK','Fredrik','Henrik','Jostien','Jakob','Moren til Øyvind','Faren til Øyvind','Laksen','NAF'], tasks=['Rygg med henger','Kjør kran'],day=()=>1+Math.floor((s.clock+100)/1200)
let callText='',scene='',g={},prev=-1
function call(i){phone=people[i];beep(440,.26)
if(i===5){let j;do{j=Math.floor(Math.random()*100)}while(j===prev);prev=j
callText='Hei jeg er i '+['Nepal','Costa Rica','Namibia','Indonesia','Peru','Botswana','Mongolia','Brasil','Madagaskar','New Zealand'][j%10]+' og '+['skal hoppe i fallskjerm','flyr luftballong','klatrer i en foss','skal prøve strikkhopp','er på grottejakt','kjører rally','tester en jetpack','flyr paraglider','skal rafte','filmer en ekspedisjon'][Math.floor(j/10)]+', har ikke tid til å snakke, sorry'}}
function contacts(row,info){
if(phone=='NAF')return callNAF(row,info);if(phone===apps[2]){if(mode=='breakdown')row(0,'NAF • Veihjelp',()=>call(11),gold);else people.forEach((a,i)=>{let y=126+i*28;pill(635,y,288,26,i==11?'#f5c740':hit(635,y,288,26)?'#365776':'#20324b',7);label(a,649,y+13,15,i==11?ink:'#fff','left');label('Ring',892,y+13,14,i==11?ink:mint);buttons.push([635,y,288,26,()=>call(i)])})}
let i=people.indexOf(phone)
if(i<0)return
if(i===0)return kCall(row,info)
if(i===1)return bjarteCall(row)
let dialogue=['Bilen min er ødelagt igjen, ØT. Vi kan ikke loke i kveld.','Blir du med hjem til meg og tar et tak? Du får litt skrot til huset!','kom på discord!',s.lk===day()?'Har allerede vært innom i dag!':'Jeg svinger innom med litt forsyninger.',s.pc===2&&s.online?'Warfork? Jeg har samlet gjengen på Discord!':'Låst til du har gaming-PC og har vært på Discord.',callText,'',s.order>=0?'Sett deg i Mercedesen. Jeg venter!':'Du jeg trenger deg på en jobb, gidder du?'][i]||'Du har kommet til telefonsvareren. Legg igjen en beskjed etter pipetonen.'
let lines=[''];for(let w of dialogue.split(' ')){if((lines.at(-1)+w).length>25)lines.push('');lines[lines.length-1]+=w+' '}
lines.forEach((a,j)=>T(a,780,155+j*24,17,white,'center',273))
if(i==1)['Riv veggen','Skift dekk','Flytt sofaen'].forEach((a,j)=>row(3+j,a,()=>{s.bjarteTrip=j;phone='';save();say('Velg Bjarte i Åsane på reisekartet')},mint))
if(i==2){info(3,s.pc?'Bruk PC-en i huset':'Kjøp PC hos POWER');info(4,'Gaming-PC gir spill')}
if(i==3)info(3,'Mottatt • '+(s.deliveries||0)+' leveringer')
if(i==3&&s.lk!==day())row(4,atCentre()?'Lever hjemme':'Kom innom!',invite,gold)
if(i==7&&s.order<0)tasks.forEach((a,j)=>{if(j===0&&!s.license)return info(3,'Henger • krever oppkjøring');row(3+j,a,()=>{s.order=j;phone='';save();say('Gå til bilen og trykk E')},mint)})
if(i==7&&s.order>=0)row(4,'Avbestill',()=>{s.order=-1;save();phone='main'})
row(5,'Legg på',()=>phone=apps[2],'#903446')
}
function openScene(a){phone='';scene=a;mode='extra';g={time:0,x:162,y:357,vx:0,vy:0,rot:0,drag:false,n:0,bits:[],hits:[],score:0,other:0,field:0,values:['','','',''],u:520,z:258,dx:305,dy:179,bot:250,player:250}
if(a==='drive'){g.x=734;g.y=215;g.angle=0}
if(a==='crane'){g.x=180;g.y=375;g.delivered=0}
if(a==='discord'){s.online=true;save()}
if(a==='lk')walk=0
}
function leave(){if(exam?.reason=='parking'){scene='';cancelExam();return}mode='world';scene='';keys={};buttons=[];save()}
function computer(){if(!s.pc)return say('Kjøp PC hos POWER');openScene('pc')}
function pcUI(){
if(scene==='pc'||scene==='discord')return desktop46(scene==='discord')
background(1);R(0,0,960,540,'#0c162cbf');box(70,26,820,484,navy,ink,10);R(85,42,790,47,ink)
T('Føre timer og dritt',103,65,23,mint,'left')
btn(735,48,130,36,'Tilbake',()=>openScene('pc'))
let b=s.bills[0]
if(!b){T('Ingen ubetalte jobber hos Jakob.',480,270);return}
box(113,118,316,334,white);T('ARBEIDSSEDDEL',271,152,24,ink);T(tasks[b.job],271,190,18,ink)
let labels=['Jobbnr.','Timer','Kr per time','Utlegg'],vals=[b.id,b.hours,b.rate,b.cost]
labels.forEach((a,i)=>{T(a+'   '+vals[i],137,243+i*41,19,ink,'left');T(a,457,163+i*60,18,white,'left');btn(603,140+i*60,222,43,g.values[i]+(i==g.field?'_':''),()=>g.field=i,g.field==i?mint:ink)})
T('Skriv tall og bruk Tab for å bytte felt',641,394,15)
btn(459,416,366,52,'Lever timeliste',()=>{let i=vals.findIndex((a,j)=>String(a)!==g.values[j]);if(i>=0){g.field=i;return say('Kontroller feltet «'+labels[i]+'»')}let sum=b.hours*b.rate+b.cost,withheld=payWage(b.hours*b.rate);s.money+=b.cost;sum-=withheld;s.bills.shift();save();openScene('bill');say('Jakob har betalt '+sum+' kr'+(withheld?' • Trekk '+withheld+' kr':''))},gold)
}

const gifts=['Ølkasse','Marlboro Rød','200 kr']
function lkDelivery(){
 if(s.lk===day())return
 s.lk=day();s.deliveries=(s.deliveries||0)+1;phone=''
 gifts.forEach((a,i)=>s.drops.push({a,outsideSince:s.clock,x:610+i*105,l:0,y:420,v:0}))
 save();say('LK leverer ved bilen hjemme')}
function invite(){
if(atCentre())return lkDelivery()

if(s.lk==day())return
s.lk=day();s.deliveries=(s.deliveries||0)+1;phone=''
let l=loc(),edge=l?910:2060
s.visit={l,x:clamp(x,152,edge-140),time:0,thrown:0}
save()}
function drawGift(i,h,b){
if(i==0){for(let j=0;j<4;j++){box(h-28+j*14,b-39,13,31,'#326749',ink,2);R(h-25+j*14,b-40,7,5,gold)}
box(h-34,b-27,68,27,'#903b22',ink,2);T('ØL',h,b-13,16)}
if(i==1){box(h-15,b-42,30,42,white,ink,2);R(h-13,b-40,26,14,'#c6332b');T('M',h,b-15,15,ink)}
if(i==2){box(h-26,b-29,52,29,'#8cdbdc',ink,2);R(h-19,b-27,5,25,'#4476a2');T('200',h+4,b-14,15,ink)}}
function visitFrame(dt){
let a=s.visit;if(!a)return;if(a.l!=loc()){for(let i=a.thrown;i<3;i++)s.drops.push({a:gifts[i],outsideSince:s.clock,x:a.x+(i-1)*100,y:a.l==1?482:a.l?474:420,v:0,l:a.l});s.visit=null;save();return}
a.time+=dt;let u=a.time,l=a.x+16+Math.pow(Math.max(0,1-u/1.55),2)*1000-Math.pow(Math.max(0,u-3.5),2)*580,h=floorY()
local(l+349-cam,h,1,()=>{c.scale(-1,1);sprite(2,0,0,349,152);rims(2,0,0,1,undefined,a.x-l)})
for(let i=0;i<3;i++){
let f=clamp((u-1.46-i*.42)/1,0,1),end=a.x+(i-1)*100
if(!f||a.thrown>i)continue
if(f==1){s.drops.push({a:gifts[i],outsideSince:s.clock,x:end,y:h,v:0,l:a.l});a.thrown++;save()}
else drawGift(i,a.x+134+(end-a.x-134)*f-cam,h-91*(1-f)-128*Math.sin(Math.PI*f))}
if(u>5.3){s.visit=null;save()}}
let smokeEnd=0
function heldLK(){return s.bag===gifts[0]||s.bag===gifts[1]}
function takeGift(i){
let d=s.drops[i],id=gifts.indexOf(d.a)
if(id<0||id!=2&&s.bag)return false
s.drops.splice(i,1)
if(id==2){s.money+=200;say('+200 kr fra LK')}
else{s.bag=d.a;s.lkLeft=d.left||(id?20:24)}
save();return true}
function useLK(){
if(!heldLK()||sipEnd>t||smokeEnd>t)return
let beer=s.bag===gifts[0]
let gain='';if(beer){sip='Øl';sipEnd=t+1.35;gain=restoreLives('Øl')}
else smokeEnd=t+4
let empty=--s.lkLeft<=0
if(empty)s.bag=''
save();say((beer?'Øl • '+gain:'ØT tar en røyk')+(empty?' • Tomt!':''))}
function pantry(){
if(!s.pantry?.some(Boolean))return
s.pantry.forEach((n,i)=>{for(let j=0;j<n;j++)s.drops.push({a:gifts[i],l:1,x:365+i*100,y:482,v:0})})
s.pantry=[0,0];save()}



function doneJob(){if(scene=='drive'||scene=='crane'){s.bills.push({id:++s.serial,job:s.order,hours:2+s.serial%4,rate:190,cost:25*(1+s.serial%6)});s.order=-1;save();openScene('receipt')}
else{
  s.toastJob=scene;save();openScene('toast')
}}
function bjarteReward(){
 if(!s.toastJob)return
 recordDrink()
 const sceneId=s.toastJob
 s.toastJob=null;s.bjarteTrip=null;let j=({wall:0,tire:1,sofa:2})[sceneId]+3*(Math.floor(s.b/3)%2);if(s.junk[j]+s.wall.filter(k=>k==j).length>s.junk[(j+3)%6]+s.wall.filter(k=>k==(j+3)%6).length)j=(j+3)%6;s.junk[j]++;s.b++;m={id:4,pay:0,j};mode='reward';scene='';save();beep(820,.25)}
function extraPress(){
if(scene==='wall')return grabWall()
if(scene=='sofa'||scene=='tire'){
let w=scene=='sofa'?126:scene=='tire'&&g.n>=4?52:43
if(hit(g.x-w,g.y-58,w*2,116)){g.drag=true;g.ox=mx-g.x;g.oy=my-g.y}}
}
function workshop(dt){
let sofa=scene=='sofa',tire=scene=='tire',r=sofa?Math.abs(Math.sin(g.rot))*121+Math.abs(Math.cos(g.rot))*43:47
let w=sofa?Math.abs(Math.cos(g.rot))*121+Math.abs(Math.sin(g.rot))*43:39
if(sofa&&g.drag&&g.x<390){g.rot=clamp(g.rot+((keys.d?1:0)-(keys.a?1:0))*dt*2,0,Math.PI/2)}
for(let i=0;i<4;i++){
let h=dt/4
if(g.drag){g.vx+=((mx-g.ox-g.x)*87-13*g.vx)*h;g.vy+=((my-g.oy-g.y)*87-13*g.vy+380)*h}
else{g.vy+=920*h;g.vx*=Math.exp(-5*h)}
g.x=clamp(g.x+g.vx*h,w+12,948-w);g.y=clamp(g.y+g.vy*h,102+r,476-r)
if(g.y>=476-r)g.vy*=-.25
if(sofa&&g.x+w>520&&g.x-w<563&&(g.y-r<191||g.y+r>418)){if(g.x<520&&g.x+w<545){g.x=520-w;g.vx=0}else{g.y=clamp(g.y,191+r,418-r);g.vy=0}}
}
if(sofa){
box(520,418,43,60,wood);box(520,92,43,99,wood);R(520,190,43,7,gold);box(676,279,260,193,'#276752',mint);T('SOFA',806,366,26)
local(g.x,g.y,1,()=>{c.rotate(g.rot);box(-120,-41,240,82,'#8d394a');for(let j=0;j<3;j++)box(-103+j*69,-32,69,49,'#df6b61');for(let l of [-120,94])box(l,-14,26,55,'#a93948');R(-96,19,192,8,red)})
if(g.x>732&&!g.drag)stage('cleanup')
}else if(tire){
van(365,414,1.72,'#347ca0');let a=769,b=373
if(g.n<4){wheel(a,b,75);for(let i=0;i<4;i++){let l=a+Math.cos(i*1.57)*41,h=b+Math.sin(i*1.57)*41;D(l,h,15,ink);D(l,h,10,i==g.n?gold:i<g.n?mint:steel)
if(i==g.n&&g.drag&&Math.hypot(g.x-l,g.y-h)<25){g.progress=(g.progress||0)+dt*(boostEnd>t?2:1);D(l,h,Math.min(10,g.progress*24),mint);if(g.progress>.4){g.n++;g.progress=0;beep();if(g.n==4)Object.assign(g,{x:153,y:394,vx:0,vy:0,drag:false})}}}
if(g.n<4){box(g.x-8,g.y,17,67,steel);D(g.x,g.y,22,ink);D(g.x,g.y,17,steel);D(g.x,g.y,9,ink)}}
else{D(a,b,58,ink);D(a,b,36,gold);wheel(g.x,g.y,53);if(!g.drag&&Math.hypot(g.x-a,g.y-b)<50)stage('cleanup')}
}
}
function vehicle(dt){
let dir=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),vert=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
if(scene=='drive'){tow(dt,dir,vert)
}else{
let src=[180,294,148][g.delivered],dest=[794,602,741][g.delivered]
if(down&&my>145&&my<445){dir=clamp((mx-g.x)/85,-1,1);vert=clamp((my-g.y)/55,-1,1)}
box(104,108,762,24,wood);box(dest-83,404,166,76,'#28604a',mint);T('LAST',dest,450)
box(326,309,153,145,navy);for(let j=0;j<5;j++)R(335,318+j*27,135,9,wood)
T('Løft '+(g.delivered+1)+' / 3',402,194,21,gold)
let prior=g.x
g.vx+=(dir*230-g.vx)*dt*5;g.x=clamp(g.x+g.vx*dt,104,857);g.y=clamp(g.y+vert*dt*155,202,393)
if(g.n&&g.y>246&&g.x>280&&g.x<528){g.x=prior;g.vx=0;g.y=246}
g.vy+=(-g.rot*14-g.vy*2-dir*1.6)*dt;g.rot+=g.vy*dt
let l=g.x+Math.sin(g.rot)*(g.y-128),h=g.y
box(g.x-34,110,68,40,gold);c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.moveTo(g.x,134);c.lineTo(l,h);c.stroke();D(l,h,13,gold)
if(g.n)parcel(l-43,h,86,59);else parcel(src-43,388,86,59)
btn(297,471,363,51,g.n?'Slipp lasten':'Fest kroken',()=>{if(!g.n&&Math.hypot(l-src,h-388)<44)g.n=1;else if(g.n&&Math.abs(l-dest)<53&&h>322){beep();g.n=0;if(++g.delivered==3)doneJob()}else say('Senk kroken nærmere målet')},gold)
}}
function pong(dt){
let team=scene==='coop'
R(25,101,910,420,'#142846');for(let j=0;j<15;j++)R(479,109+j*27,4,13,steel)
g.player=clamp(my,151,470);g.bot+=clamp(g.z-g.bot,-dt*237,dt*237)
g.u+=g.dx*dt;g.z+=g.dy*dt
if(g.z<115||g.z>506){g.dy*=-1;g.z=clamp(g.z,115,506)}
R(54,g.player-51,14,102,mint);R(891,g.bot-51,14,102,red);D(g.u,g.z,10,gold)
if((g.dx<0&&g.u<=78&&Math.abs(g.player-g.z)<62)||(g.dx>0&&g.u>=882&&Math.abs(g.bot-g.z)<62)){g.dy=clamp((g.z-(g.dx<0?g.player:g.bot))*6+90,-357,357);g.dx*=-1;g.n++;beep()}
if(g.u<35||g.u>925){if(g.u<35)g.other++;else g.score++;g.u=480;g.z=300;g.n=0;g.dx=-305;g.dy=180}
T(team?'Pasninger '+g.n+'/8':g.score+' – '+g.other,480,144,26)
if(team?g.n>=8:Math.max(g.score,g.other)>=3){g.result=team?'Dere klarte det!':g.score>g.other?'Du vant!':'Du tapte!';scene='result'}
}
function extra(dt){g.time+=dt
if(scene==='arena')return arena.frame(dt)
if(scene==='toast')return toast46(dt)
if(scene==='wall')return demolish(dt)
if(['pc','bill','discord'].includes(scene))return pcUI()

background();R(0,0,960,540,'#091a37aa')
if(scene=='receipt'||scene=='result'){box(98,142,764,262);T(g.result||'Jakob',480,195,32,gold);T(g.result?'Ny runde?':'Legg inn timene dine på PCen din også får du betalt senere.',480,264,19)
btn(315,315,330,60,'Fortsett',()=>g.result?openScene('discord'):leave(),mint);return}
let [title,tip]=({sofa:['Bjarte • Sofa gjennom døra','Løft sofaen over terskelen. A/D roterer. Slipp i grønt felt.'],tire:['Bjarte • Dekkskift',g.n<4?'Dra nøkkelen og hold den på hver gule mutter.':'Dra det nye hjulet til navet og slipp.'],drive:[g.pipes?'Brønnboring   /   Rygg stålrørene til riggen':g.kristoffer?'Kristoffer • Rygg til garasjen':'Jakob • Rygg med henger','Rygg hengeren inn i grønt felt. Motstyr for å rette opp. Mus eller WASD.'],crane:['Jakob • Kranfører','Dra med musa eller bruk WASD. Løft lasten over stabelen til grønt felt.'],vs:['Mot Kristian','Flytt musa opp og ned. Først til tre.'],coop:['På lag med Kristian','Flytt musa opp og ned. Hold ballen i spill i åtte slag.']})[scene]
box(12,10,936,83);T(title,32,37,22,gold,'left');T(tip,32,68,17,white,'left',740);btn(804,28,128,46,'Avslutt',leave)
if(['sofa','tire'].includes(scene))workshop(dt)
else if(['drive','crane'].includes(scene))vehicle(dt)
else pong(dt)
}

initLife();window.addEventListener('pagehide',save)
let last=0
const workRing=new Audio('assets/021.wav')
workRing.loop=true
let callBackdrop=null,redialAt=0
function nextMorning(){return day()*1200-100}
function advanceTime(seconds){
if(!s.lives&&!onRegularShift){s.clock+=seconds;return}
if(s.duty){
if(!s.duty.answered||s.duty.talking)return
s.clock=Math.min(shiftEndToday()-.5,s.clock+seconds)
return}
if(s.clock<(day()-1)*1200+350 && (mode=='travel'&&trip.dest===-1||mode==='yard'&&yard.destination===-1||mode=='nafRide'&&naf.dest===-1||onRegularShift&&working())){
  s.clock=Math.min((day()-1)*1200+350,s.clock+seconds)
  return
}
let at=nextMorning()
if(s.clock+seconds<at){s.clock+=seconds;return}
waking=2.6;down=false;keys={};s.clock=at;s.duty={job:s.job,end:at+450,answered:false};nap=0;redialAt=0;save()
}
function sleepFor(seconds){reconcileDuty();if(s.duty)return say('Du må fullføre skiftet før du kan sove')
panel='';nap=t+1;advanceTime(seconds);save()}
function ringing(){return s.duty&&(!s.duty.answered||s.duty.talking)&&!redialAt}
function hangUp(retry){
workRing.pause();workRing.currentTime=0;buttons=[];down=false
if(retry)redialAt=performance.now()+5000
else if(!s.duty.answered){s.duty.answered=true;s.duty.talking=true}
else{s.duty.talking=false;if(mode=='world'||mode=='mall'){phone=panel='';say('Velg Jobb på reisekartet i bilen')}}
if(!ringing())callBackdrop=null
save()}
function morningCall(now){
if(!callBackdrop){
callBackdrop=document.createElement('canvas');callBackdrop.width=960;callBackdrop.height=540;callBackdrop.getContext('2d').drawImage(el,0,0)
down=false;keys={};motor.pause();if(sounding>=0)fx[sounding].pause();sounding=-1
if(!s.silent&&!s.duty.answered)workRing.play().catch(()=>{})
}
buttons=[];c.drawImage(callBackdrop,0,0);R(0,0,960,540,'#061027a8')
let answered=s.duty.answered,j=s.duty.job,who=j==3?'Jakob':'SJEFEN'
pill(294,25,372,490,'#040b18',36);pill(302,33,356,474,'#16324b',30)
pill(436,43,88,12,'#040b18',6)
T('06:00   •   '+(answered?'I samtale':'Innkommende anrop'),480,87,17,mint)
let pulse=answered?0:Math.sin(now/120)*5
D(480,178,67+pulse,'#275570');D(480,178,56,'#397794');D(480,162,20,white);pill(443,188,74,27,white,14)
T(who,480,276,33,white);T(jobs[j],480,310,17,mint)
if(!answered){
T('Morgenvakt',480,364,19,white)
btn(320,414,149,60,'Avvis',()=>hangUp(true),'#b52e47',21)
btn(490,414,149,60,'Svar',()=>hangUp(false),mint,21)
}else{
T('KOM DEG PÅ JOBB PÅ FAEN!',480,365,21,gold)
btn(333,414,294,60,'Greit, jeg kommer!',()=>hangUp(false),gold,19)}
el.style.cursor=buttons.some(b=>hit(...b))?'pointer':'default'
}
function workReturn(){
if(m.id===8||m.id>=0&&m.id<4){
onRegularShift=false
s.workDay=day()
s.clock=(day()-1)*1200+350;s.duty=null;redialAt=0;m.shiftCompleted=true
s.plaza=0;room=inside=false;phone=panel='';x=720;y=420;pace=v=0
}}

let finale=false
function allLicences(){return s.license&&s.truckLicence&&s.doubleLicence}
function warforkWon(){return s.beatKristian&&s.beatFredrik}
function currentGoal(){
  if(s.duty)return 'Dra på jobb'
  if(s.intro<2)return 'Sjekk postkassen'
  if(s.fixed<4)return 'Fiks huset'
  if(!allLicences())return 'Ta Alle sertifikatene'
  if(warforkWon())return 'Kos deg i Knarvik!'
  const opponent=s.beatKristian?'Fredrik':s.beatFredrik?'Kristian':'Kristian og Fredrik'
  return 'Slå '+opponent+' i Warfork'
}
function continueLife(){
 finale=false;s.storyComplete=true;s.warforkFinaleSeen=true;buttons=[];save()
}
function victory(now){
 buttons=[];home();R(0,0,960,540,'#07183299')
 pill(129,73,702,396,gold,22);pill(133,77,694,388,ink,20)
 for(let j=0;j<58;j++){
 let l=(j*137+Math.sin(now/600+j)*14+20)%960,h=(now*.078+j*67)%540
 if(l<120||l>840||h<66||h>475)R(l,h,6,10,[gold,mint,red,white][j%4])}
 T('ØT SITT LIV',480,124,20,mint)
 T('Du har fullført spillet!',480,180,40,gold)
 T('Huset er ferdig, og du har tatt alle sertifikatene.',480,239,21,white)
 T('Warfork   •   Kristian   ✓     Fredriks lag   ✓',480,282,18,mint)
 T('Nå kan du kose deg og prøve alt du vil i Knarvik.',480,339,20,white)
 btn(280,381,400,57,'Fortsett å spille',continueLife,gold,21)
}
function expireOutdoorGifts(){
  for(let i=s.drops.length-1;i>=0;i--){
    const d=s.drops[i]
    if(d.l!==0||(d.a!==gifts[0]&&d.a!==gifts[1]))continue
    d.outsideSince??=s.clock
    if(s.clock-d.outsideSince>=1200)s.drops.splice(i,1)
  }
}
const unpaidBill=o=>o.kind==='bill'&&!o.paid
let jailTime=0
function policePickup(){
  mode='jail';s.duty=null;redialAt=waking=0;callBackdrop=null
  motor.pause();workRing.pause();onRegularShift=false
  down=paused=room=inside=finale=false;phone=panel=scene='';letter=null;mailPage=0
  keys={};buttons=[];cart=[];accident=exam=null
  if(s.atLot){s.atLot=false;unloadFind()}
  s.plaza=0;s.atLK=false;s.roadFault=false
  x=400;y=420;pace=v=0;face=1
  s.inCustody=true;jailTime=0;save()
}
function releaseFromJail(){
  if(!s.inCustody)return
  s.inCustody=false
  s.money-=Math.round(s.money*.8)
  s.garnish=true
  s.clock+=1200;s.mailDay=day()
  s.inbox=s.inbox.filter(o=>!unpaidBill(o))
  s.wear[0]=s.wear[3]=0;s.protection[0]=s.protection[3]=0;updateMotor()
  s.safeTrip=true
  mode='world';down=false;buttons=[];keys={};face=1
  save();say('Bestill dynamo og startbatteri på Biltema')
}
function payWage(amount){
  const withheld=s.garnish&&amount>0?Math.round(amount*.8):0
  if(withheld)s.garnish=false
  s.money+=amount-withheld
  return withheld
}
function patrolCar(l,b,u){
  const dark='#101920',rubber='#242d35',silver='#abbac2',lime='#e1ee24',glass='#192a38'
  const shape=(color,...pts)=>{
    c.fillStyle=color;c.beginPath();c.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.closePath();c.fill()
  }
  local(l,b-151,1.02,()=>{
    pill(4,138,393,12,'#00000070',6)
    shape(dark,0,102,4,57,31,27,53,18,91,14,209,14,239,20,307,57,378,68,398,79,401,114,390,127,349,132,28,132,1,119)
    shape('#e6ecec',4,100,7,57,34,29,57,20,91,17,207,17,236,23,304,60,375,71,394,79,396,108,362,117,99,121,8,113)
    shape('#fafcfc',8,60,304,60,374,71,254,72,9,68)
    shape('#c6d1d5',10,106,308,102,370,113,248,116,16,118)
    shape(lime,12,58,37,30,56,21,93,17,208,17,230,22,220,26,66,26,43,32)
    shape(dark,17,58,45,31,65,23,204,21,230,26,291,60,36,60)
    shape(glass,32,55,51,34,69,27,105,26,102,56)
    shape('#233441',113,27,174,26,173,57,109,57)
    shape('#345061',182,26,220,28,240,35,277,57,185,57)
    shape('#7292a0',236,28,287,56,301,58,253,32)
    shape('#4c6a7e',123,28,143,28,123,56,113,56)
    shape('#607e8d',192,27,212,28,193,56,185,56)
    shape('#263946',199,57,218,43,228,43,235,57)
    R(103,61,1,49,silver);R(176,61,1,57,silver);R(257,61,1,55,silver)
    shape(lime,7,63,79,63,103,94,77,107,5,99)
    shape(lime,261,70,307,70,355,76,371,92,346,101,258,103)
    shape(dark,285,57,308,59,369,69,317,66)
    shape('#ce2230',6,55,38,25,25,50,18,59,15,88,6,88)
    R(7,72,7,9,'#ff7370')
    for(let i=0;i<3;i++){
      let k=181+i*23
      shape(lime,k,66,k+10,66,k+32,107,k+22,107)
      shape(dark,k-4,83,k+4,83,k+22,116,k+13,116)
    }
    R(90,118,178,5,rubber);R(90,124,178,3,silver)
    for(const x of [116,186]){pill(x,69,17,4,'#788894',2);R(x+1,68,14,2,white)}
    pill(233,48,28,13,dark,6);pill(234,47,26,9,white,5);R(238,55,20,2,lime)
    shape('#c69835',136,72,146,72,145,80,141,83,137,80)
    R(138,73,6,6,'#b33329');R(137,69,8,2,gold)
    c.save();c.font='900 19px Arial';c.textAlign='center';c.fillStyle=dark;c.textBaseline='middle';c.fillText('POLITI',141,95,63);c.restore()
    T('Hundepatrulje',70,47,7,white,'center',60)
    shape(dark,337,78,367,77,378,85,365,92,350,88)
    shape(white,342,80,367,80,371,84,349,84)
    R(354,82,3,6,white)
    box(374,78,23,23,dark,silver,2)
    for(let j=0;j<5;j++)R(377+4*j,81,1,17,'#58636c')
    shape(silver,376,96,393,80,395,82,378,98)
    D(385,89,6,silver);D(385,89,4,glass);R(382,88,7,2,white)
    pill(348,103,49,13,dark,4);R(374,103,21,9,white)
    R(350,111,16,3,steel);R(360,120,30,3,silver)
    for(const x of [59,306]){
      D(x,116,40,rubber);D(x,116,37,dark)
      D(x,119,34,'#090e14');D(x,119,30,rubber);D(x,119,24,silver);D(x,119,21,dark)
      local(x,119,1,()=>{
        c.rotate(l/34)
        for(let i=0;i<5;i++){
          c.rotate(Math.PI*.4)
          shape(silver,-4,-3,-6,-21,-2,-21,0,-10,4,-21,8,-20,4,-4)
          R(-5,-19,2,13,white)
        }
        D(0,0,8,silver);D(0,0,5,glass);R(-3,-1,6,2,white)
      })
    }
    R(65,12,113,4,rubber);R(139,9,72,7,silver)
    for(let i=0;i<2;i++){
      const x=153+42*i,on=Math.floor(u*8)%2===i
      box(x-15,3,31,10,on?'#aefaff':'#0269af','#123b5a',2)
      if(on){D(x,6,43,'#218aff35');D(x,6,21,'#31acff65');R(x-10,5,19,4,white)}
    }
  })
}
function jailScene(dt){
  buttons=[]
  jailTime+=dt
  const u=jailTime,p=(start,span)=>clamp((u-start)/span,0,1)
  if(u<4){
    background();garden14();van(558,420,1.18,colors[s.car])
    R(0,0,960,540,'#10274d66')
    const l=490-920*(1-p(0,1.6))**2+615*p(2.9,1.1)**2
    if(u<2.87){
      const dx=185*p(1.7,1.16)
      trackPose(dx>0?dt*160:0,dt,2.85,false)
      ot(409+dx,438,2.85)
    }
    patrolCar(l,477,u)
    R(0,0,960,540,'rgba(0,0,0,'+p(3.65,.35)+')')
  }else{
    R(0,0,960,540,'#172138')
    for(let j=0;j<9;j++)for(let i=-1;i<10;i++)
      R(i*101+j%2*50,64+j*43,98,40,['#425065','#354559','#39485b'][(j*3+i+13)%3])
    R(0,407,960,133,'#222e41')
    const light=.5+.5*Math.cos((u-4)*2.2)
    box(359,92,242,120,ink,steel,5);R(368,101,224,102,'#203b61')
    R(368,101,224,102,'rgba(136,204,254,'+light+')')
    D(391+176*p(4,3),158-33*Math.sin(p(4,3)*Math.PI),17,light>.5?gold:white)
    for(let i=384;i<592;i+=39)R(i,97,8,111,ink)
    box(55,338,273,35,steel,ink);R(62,332,73,13,white);R(149,338,173,31,'#487d91')
    for(let i of [67,305])R(i,372,13,68,ink)
    trackPose(0,dt,3.65,false);ot(480,442,3.65)
    const slide=(1-p(4,.61)+p(6.6,.7))*524
    for(let side of [-1,1])local(480+side*slide,0,1,()=>{
      for(let i=0;i<7;i++){let l=side*(45+i*77);R(l-8,60,16,421,ink);R(l-6,60,4,421,'#64788c')}
      for(let h of [73,451])R(side<0?-481:0,h,482,23,ink)
    })
  }
  R(0,0,960,66,ink);R(0,479,960,61,ink)
  T(u<4?'Politiet henter Øyvind':'Bergen fengsel',480,34,26,white)
  T(u<4?'En regning har stått ubetalt i tre dager.':'Ett døgn bak murene',480,509,19,gold)
  if(u>=7.35){
    pill(137,92,686,354,'#081527f7',18)
    T('Løslatelse  •  Dag '+(day()+1),480,136,25,mint)
    const fine=Math.round(s.money*.8)
    T('Kontotrekk på 80 %     −'+fine+' kr',480,188,21,gold)
    T('Ny saldo   '+(s.money-fine)+' kr   •   Ubetalte regninger slettes',480,226,18,white)
    T('Politiet trekker også 80 % av neste lønn.',480,266,18,white)
    T('Bilen trenger ny dynamo og nytt startbatteri.',480,315,19,gold)
    btn(323,364,314,54,'Tilbake til tunet',releaseFromJail,mint,20)
  }
}
function frame(now){
reconcileDuty()
expireOutdoorGifts()
if(!s.warforkFinaleSeen&&s.fixed===4&&allLicences()&&warforkWon()&&['world','rest','mall'].includes(mode)&&!paused&&!phone&&!panel&&!newGamePrompt&&!waking&&!ringing()){
 if(!finale){finale=true;keys={};down=false;beep(880,.38)}
 last=now;victory(now);requestAnimationFrame(frame);return}
if(newGamePrompt){restartScreen(clamp((now-last)/1000,0,.05));last=now;requestAnimationFrame(frame);return}if(mode=='world'||mode=='mall'){onRegularShift=false;if(!s.lives)openRest()}if(redialAt&&now>=redialAt){redialAt=0;paused=false}let dt=clamp((now-last)/1000,0,.04);if(!s.inCustody&&mode!=='accident'&&mode!='setup'&&s.intro==2&&!paused&&last&&!document.hidden&&!(mode=='reward'&&m.shiftCompleted)){let old=s.clock;advanceTime(Math.min(1,(now-last)/1000));if(Math.floor(old/10)!=Math.floor(s.clock/10))save()}
if(s.inCustody||s.ready&&s.intro===2&&mode!=='accident'&&s.inbox.some(o=>unpaidBill(o)&&day()-o.day>=3)){
  if(mode!=='jail')policePickup()
  last=now;jailScene(dt);requestAnimationFrame(frame);return
}
mailTick();last=now;if(waking>0){buttons=[];wakeScene(dt);requestAnimationFrame(frame);return}if(ringing()){morningCall(now);requestAnimationFrame(frame);return}buttons=[];if(paused)dt=0;t+=dt
let atWork=working()
if(s.ill>s.clock&&atWork)dt*=.65
if(atWork&&boostEnd>t&&mode=='extra'&&scene!='drive')dt=Math.min(.055,dt*1.55)
if(mode==='rest')restScene(dt);else if(mode==='fuse')fuseFrame(dt);else if(mode=='site')siteFrame(dt);else if(mode=='craft')buildFrame(dt);else if(mode=='nafRide')nafRide(dt)
else if(mode=='hook')hookGame(dt)
else if(mode=='breakdown')breakdown()
else if(mode==='accident')accidentFrame(dt)
else if(mode=='passed')passed()
else if(mode=='service')service(dt)
else if(mode=='desk')bench(dt)
else if(mode=='setup')setup()
else if(mode=='world')world(dt)
else if(mode=='game')game(dt)
else if(mode=='extra')extra(dt)
else if(mode=='task')stationGame(dt)
else if(mode==='yard')yardFrame(dt);else if(mode==='freight')freightFrame(dt);else if(mode=='fuel')pumpFrame(dt)
else if(mode=='travel')travel(dt)

else if(mode=='workbay'||mode=='scrapLot')stockScene(dt)
else if(mode=='mall')mall(dt)
else if(mode=='shop')shop(dt)
else{background();box(150,115,660,310);T(m.id==7?s.level==5?'Du har pusset opp hele huset!':steps[s.level-1]+' ferdig!':'Jobb fullført!',480,175,31,gold)
if(m.id==4){relic(m.j,480,225);T('Bjarte ga deg '+junk[m.j].toLowerCase()+'!',480,274,21,gold);T('Gå inn i huset og velg «Pynt huset».',480,310,18)}else{T(m.pay?'+'+m.pay+' kr    Saldo '+s.money+' kr':'Huset • '+s.level+' av 5',480,242,28,mint)
T(m.withheld?'Trekk etter fengsel   −'+m.withheld+' kr':!s.lives?(m.shiftCompleted?'Siste liv brukt • Hjemme kl. 15:00':'Småjobb ferdig • '+s.money+' kr på konto'):m.deduction?'Lønnstrekk '+m.deduction+' kr • Hjemme kl. 15:00':m.shiftCompleted?'Skiftet er ferdig • Hjemme kl. 15:00':!s.hp?'Bilen står! Q → Internett → FINN for en betalt småjobb.':m.id==7?'Knarvik blir litt finere.':'Biltilstand '+health()+' %   •   Kjør til Byggmax',480,300,18)
}
btn(310,343,340,56,'Fortsett  [Enter]',()=>mode='world',gold)}
if(working()&&(mode=='service'||mode=='extra'&&scene!='drive'||mode=='desk'&&['sort','jack','fault','inspect','pump'].includes(desk.name)||mode=='task'&&['lift','cut'].includes(task.kind)||mode=='game'&&[1,2].includes(m.type)))btn(17,495,193,38,t<boostEnd?'FAEN! ×2  '+Math.ceil(boostEnd-t)+' s':'B  Bann • ×2',swear,t<boostEnd?red:navy,16)
if(until>t){if(panel=='car'){pill(48,447,560,46,ink);T(note,328,471,16,gold,'center',535)}else if(phone){pill(25,111,561,47,ink);label(note,305,135,17,gold,'center',535)}else{box(120,104,720,45);T(note,480,127,18,gold)}}
soundFrame();if(failed||unreadableSave){R(0,0,960,19,ink);T(unreadableSave?'Kan ikke lese lagringen. Fremgangen lagres ikke nå.':'Lagring er blokkert av nettleseren',480,10,14,red)}
if(paused)pauseMenu()

el.style.cursor=mode==='yard'&&yard.step==='road'&&!paused&&yard.gripping?'none':mode==='yard'&&yard.step==='road'&&!paused&&onRim()?'grab':buttons.some(b=>hit(...b))||(mode=='game'||mode=='extra')?'pointer':'default';requestAnimationFrame(frame)}
if(!s.lives&&s.ready)openRest()
else if(s.toastJob&&s.ready)openScene('toast')
// naturalWidth can be present before the sheet has any drawable pixels.
async function startGame(){
  const status=document.getElementById('loading')
  try {
    const essential=[playerSprite,tile['0-'+colors[s.car]],tile['1-'+colors[s.home]]]
    if(mode==='setup')essential.push(...colors.flatMap(col=>[tile['0-'+col],tile['1-'+col]]))
    const loaded=await Promise.all(essential.map(img=>spriteLoads.get(img)))
    if(loaded.includes(false))throw Error('Mangler spillbilder')
    await Promise.all([...essential,...pics].map(img=>img.decode()))
  } catch {
    status.textContent='Kunne ikke laste spillbildene. Trykk for å prøve igjen.'
    status.onclick=()=>location.reload()
    return
  }
  // Keep the character visible if a browser discards graphics buffers.
  el.addEventListener('contextrestored',()=>{c.imageSmoothingEnabled=false})
  status.remove()
  requestAnimationFrame(frame)
}
startGame()
