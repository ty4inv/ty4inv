// Computers, Discord and Bjarte
const bjarteSprite=loadSprite('bjarte','auto')
function pcHardware(x,y,z,gaming){
 local(x,y,z,()=>{
  if(!gaming){
    // A scuffed silver laptop with a blue desktop.
    pill(-71,-83,142,77,'#0c1728',6);box(-68,-80,136,72,'#263345','#a6b1c1',3)
    R(-61,-74,122,60,'#588cbd');D(31,-56,13,'#fff0aa')
    for(let i=-61;i<61;i+=3){
      const h=10+Math.sin(i*.071)*7+Math.cos(i*.16)*4
      R(i,-18-h,3,h+4,'#376b74')
    }
    for(let i=0;i<3;i++)R(-57,-71+i*13,7,8,[gold,white,mint][i])
    R(-61,-19,122,5,'#153472')
    R(-21,-9,42,4,steel);pill(-78,-7,156,11,steel,3)
    for(let i=0;i<14;i++)R(-66+i*10,-6,8,4,ink)
    R(-17,-2,34,5,'#74869e');R(61,0,6,2,mint)
    return
  }
  box(-91,-86,122,72,'#111833','#070c1e',4)
  for(let i=0;i<16;i++)R(-85,-81+i*3,110,3,'hsl('+(253+i*3)+',62%,'+(22+i*2)+'%)')
  D(-30,-59,16,'#ff9977')
  for(let i=0;i<9;i++)R(-85,-52+4*i,110,2,'#1a143c')
  for(let i=0;i<18;i++)R(-85+i*6,-36-Math.abs(14*Math.sin(i*5)),6,16+Math.abs(14*Math.sin(i*5)),ink)
  R(-36,-15,12,10,ink);R(-66,-7,72,6,steel)
  box(37,-85,53,87,'#232539',ink,4)
  for(let j=0;j<2;j++){
    D(63,-62+j*38,18,'hsl('+((t*48+j*85)%360)+',90%,64%)')
    D(63,-62+j*38,15,ink)
    local(63,-62+j*38,1,()=>{
      c.rotate(t*3)
      for(let k=0;k<6;k++){c.rotate(Math.PI/3);R(-2,-12,6,10,'#59628d')}
      D(0,0,5,mint)
    })
  }
  R(41,-79,2,75,'#9d87ff')
  box(-92,-6,85,11,'#8187ae',ink,2)
  for(let j=0;j<14;j++)R(-89+j*6,-4,4,5,j%2?mint:'#bf7aff')
  pill(7,-7,17,12,ink,5);R(12,-6,3,6,mint)
 })
}
function desktop46(discord){
 const game=s.pc===2,accent=game?'#c99cff':'#83ecff',bg='#10152a'
 const time=Math.floor((s.clock*1.2+480)%1440)
 const hh=String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0')
 const text=(v,x,y,z=17,k=white,max=550)=>T(v,x,y,z,k,'left',max)
 function tile(x,y,w,h,fn,color,hover){
   pill(x,y,w,h,hit(x,y,w,h)?hover:color,12)
   buttons.push([x,y,w,h,fn])
 }
 function pad(x,y,color){
   pill(x-24,y-15,48,30,color,12)
   D(x-17,y+10,9,color);D(x+17,y+10,9,color)
   R(x-18,y-2,12,4,bg);R(x-14,y-6,4,12,bg)
   D(x+8,y+2,3,bg);D(x+15,y-4,3,bg)
 }
 const avatar=(x,y,name,k)=>{
   D(x,y,21,k);T(name[0],x,y,21,white)
   D(x+15,y+15,7,bg);D(x+15,y+15,5,mint)
 }
 R(0,0,960,540,'#0a1020')
 for(let i=0;i<90;i++)R(0,i*6,960,6,'hsl('+(game?247+i*.6:211-i*.19)+',55%,'+(16+i*.38)+'%)')
 for(let i=0;i<70;i++)R(i*233%960,i*53%268,2,2,'#ffffff88')
 D(710,185,89,game?'#ff816d':'#ffedba')
 for(let j=0;j<3;j++)for(let i=0;i<960;i+=6){
   const y=288+j*55+Math.sin(i/58+j*2)*41+Math.sin(i*.05)*9-Math.abs(Math.cos(i*.019+j))*34
   R(i,y,6,550-y,(game?['#683882','#402669','#211845']:['#3e7896','#24546c','#133b50'])[j])
 }
 if(game)for(let i=0;i<10;i++)R(0,390+i*i*1.7,960,2,'#bd63ff44')
 R(0,0,960,46,'#080e20e8');text('ØT OS',24,23,19,accent);text(pcItems[s.pc-1],117,23,17)
 T(hh,784,23,18,white)
 tile(842,5,109,36,discord?()=>openScene('pc'):leave,'#2b3452','#44547b')
 T(discord?'Lukk':'Logg av',896,23,16)
 if(!discord){
   text('Hei, ØT!',60,121,38)
   text('Dag '+day()+'   /   '+s.money+' kr på konto',62,165,18,accent)
   for(let i=0;i<2;i++){
     const y=216+i*107
     tile(56,y,437,91,()=>openScene(i?'bill':'discord'),'#0b1428eb','#263558')
     pill(72,y+13,66,65,i?'#188664':'#5865f2',14)
     if(!i)pad(105,y+45,white)
     else{box(88,y+24,34,41,white,mint,2);for(let j=0;j<4;j++)R(94,y+32+j*8,22,3,'#188664')}
     text(i?'Føre timer og dritt':'Discord',157,y+33,22)
     text(i?s.bills.length+' uførte jobber hos Jakob':'Kristian er pålogget',157,y+61,16,i?steel:mint)
     T('›',463,y+45,33,accent)
   }
   pill(48,465,864,52,bg,12)
   D(76,491,6,mint);text('Tilkoblet    •    Knarvik',96,491,16)
   text(game?'Gaming-PC   /   Spillmodus':'Ronketoppen   /   På batteri',591,491,16,accent,294)
   return
 }
 pill(32,61,896,460,'#141622',16)
 R(99,61,201,460,'#1e2030');R(300,61,611,460,'#292c3e')
 D(66,99,24,'#5865f2');T('D',66,99,24)
 D(66,167,23,'#16876d');T('K',66,167,22);R(33,152,5,31,white)
 text('Knarvik',117,94,22);text('TEKSTKANALER',118,148,14,steel)
 pill(108,166,182,42,'#40455e',8);text('#  gaming',121,187,18)
 text('TALEKANAL',118,252,14,steel);text('◖  Gjengen',120,284,18)
 avatar(141,338,'Kristian','#8b54cf');text('Kristian',173,338)
 avatar(141,396,'Fredrik','#247da1');text('Fredrik',173,396)
 R(99,450,201,71,bg);avatar(135,483,'ØT','#109569');text('ØT',169,477,18);text('Pålogget',169,497,14,mint)
 text('#  gaming',326,94,22);text('Discord',799,94,16,steel)
 R(300,122,611,2,bg)
 avatar(348,166,'Kristian','#8b54cf');text('Kristian',382,154,18,'#d4a0ff')
 text('Skal vi ta en runde? Jeg er klar!',382,180,17)
 if(!game){
   pill(322,223,568,217,bg);pad(604,285,accent)
   T('Spill krever gaming-PC',604,346,23)
   T('Du finner den hos POWER på Knarvik Senter.',604,387,16,steel)
   return
 }
 tile(323,208,565,109,arena.start,'#131534','#353566')
 for(let i=0;i<14;i++)R(339+i*7,225+(i*13%30),6,66-(i*13%30),i%3?'#554290':'#a44276')
 D(389,254,19,'#fe886f');R(340,274,96,17,bg)
 text('WARFORK',455,244,25,mint);text('Kristian  •  Ekspert  •  Først til 5',455,277,15,white,292)
 pill(760,238,108,49,'#5865f2');T(s.beatKristian?'✓ Spill':'Spill  ▸',814,262,18)
 ;['Pong mot Kristian','På lag med Kristian','WARFORK • Fredriks lag (7–12)'].forEach((name,i)=>{
   const y=331+i*59
   tile(323,y,565,52,()=>i===2?arena.start(true):openScene(['vs','coop'][i]),'#1b1e2f','#444b75')
   local(359,y+25,.67,()=>pad(0,0,[mint,gold,'#a58aff'][i]))
   text(name,397,y+26,18)
   T(i===2&&s.beatFredrik?'✓ Spill':'Spill  ›',822,y+26,16,i===2&&s.beatFredrik?mint:steel)
 })
}

function bjarteCall(row){
  if(bjarteSprite.naturalWidth){
    c.save();c.beginPath();c.rect(641,131,89,136);c.clip()
    c.drawImage(bjarteSprite,642,130,88,218);c.restore()
  }
  T('Bjarte',814,154,23,white);T('Elektriker',814,184,16,mint)
  T('Kan du hjelpe',814,225,17);T('meg litt?',814,247,17)
  ;['Riv veggen','Skift dekk','Flytt sofaen'].forEach((name,i)=>row(3+i,name,()=>{
    s.bjarteTrip=i;phone='';save();say('Velg Bjarte i Åsane på reisekartet')
  },mint))
}
function toast46(dt){
  roomArt()
  R(0,0,960,540,'#0b173144');R(0,0,960,96,ink)
  T('Hos Bjarte   /   Åsane',480,30,23,gold)
  T(g.n?'Skål! Dra glasset til munnen og hold det der.':'Dra glasset til ØT bort til glasset til Bjarte.',480,68,18)
  face=1;trackPose(0,dt,5.5,false);ot(166,472,5.5)
  if(bjarteSprite.naturalWidth)c.drawImage(bjarteSprite,676,159,133,323)
  const bob=9*Math.sin(g.time*3)
  const tx=g.n?190:506,ty=g.n?210:302+bob
  if(!down)g.drag=false
  if(!g.drag&&!paused)buttons.push([g.n?358:217,258,157,190,()=>g.drag=true])
  const x=g.drag?mx:g.n?437:292,y=g.drag?my:353
  const close=g.drag&&Math.hypot(tx-x,ty-y)<68
  D(tx,ty,51,'#70ffe845');D(tx,ty,36,'#70ffe839')
  if(!g.n)T('→',399,289,42,mint)
  local(598,302+bob,1,()=>{c.scale(-1,1);drawStein(0,0,'#ee9c2d')})
  if(close&&dt>0){
    if(!g.n){g.n=1;g.clink=g.time;g.drink=0;beep(1100,.16)}
    else g.drink=Math.min(1,g.drink+dt*1.25)
  }
  local(x,y,1,()=>{c.rotate(-(g.drink||0)*1.15);drawStein(0,0,gold,1-(g.drink||0))})
  if(g.n){
    if(g.time-g.clink<1.1)T('SKÅL!',547,195,36,gold)
    bar(291,477,383,g.drink)
    if(g.drink>=1)bjarteReward()
  }
}

// Project progress lives on each part. Old saves keep the fitted and bolt flags.
function repair46(p,q,dt){
 const live=!phone&&!paused&&!ringing()
 const kind=/plugg|spole|regulator|motor/i.test(q.name)?'wire':
   /reim|kjede|slange|snor/i.test(q.name)?'belt':
   /hjul|drev|propell|impeller|knivsett|aksel/i.test(q.name)?'wheel':'bracket'
 const x=292,y=317
 const bolted=q.bolts===1||q.bolts===2
 const stage=q.fitted?'tighten':!q.polished?'clean':!q.seated?'seat':'connect'
 const colors=['#f8685e','#51c7ff','#ffd552']
 const drag=salvBenchDrag
 function grab(l,h,w,b,id){
   if(live&&!drag)buttons.push([l-w/2,h-b/2,w,b,()=>{salvBenchDrag=id}])
 }
 function complete(){
   salvBenchDrag='';save();beep(685,.09)
 }
 function line(x1,y1,x2,y2,color,w){
   c.save();c.strokeStyle=color;c.lineWidth=w;c.lineCap='round'
   c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore()
 }
 function gear(cx,cy,r,a=0){
   local(cx,cy,r/50,()=>{
     c.rotate(a)
     for(let i=0;i<12;i++){c.rotate(Math.PI/6);box(-8,-53,16,18,steel,ink,2)}
     D(0,0,44,ink);D(0,0,40,'#adbdd2');D(0,0,35,'#384860')
     for(let i=0;i<6;i++){c.rotate(Math.PI/3);R(-4,11,8,24,steel)}
     D(0,0,18,ink);hex(0,0,14,gold);D(0,0,7,navy)
   })
 }
 function part(cx,cy,z){
   local(cx,cy,z,()=>{
     pill(-128,-29,256,58,ink,16);pill(-125,-25,250,50,'#8798ae',14);R(-111,-21,222,7,white)
     pill(-91,-65,182,130,'#101926',19);pill(-85,-59,170,118,'#38455b',14)
     for(let i=-68;i<=68;i+=17)R(i,-51,7,102,'#233249')
     if(kind==='wheel')gear(0,0,58,q.angle||0)
     if(kind==='wire'){
       for(let j=-1;j<=1;j++){
         box(-49,j*35-12,98,24,'#b36036',ink,3)
         for(let i=-39;i<40;i+=7)R(i,j*35-9,3,17,'#ffb65a')
         box(-66,j*35-10,17,20,colors[j+1],ink,3)
         box(50,j*35-10,17,20,colors[1-j],ink,3)
       }
     }
     if(kind==='belt'){gear(-51,16,32);gear(0,-33,24);gear(51,16,32)}
     if(kind==='bracket'){
       box(-27,-67,54,134,'#9caec0')
       for(let i=0;i<9;i++){R(-35,-51+i*12,70,8,ink);R(-33,-50+i*12,66,4,'#f4a041')}
     }
     for(let i of [-109,109]){D(i,0,17,steel);D(i,0,12,ink)}
   })
 }
 function guide(title,line1,line2){
   T(title,757,324,19,gold,'center',312)
   T(line1,757,360,17,white,'center',309)
   T(line2,757,386,16,steel,'center',309)
 }
 function near(a,b,r=36){return Math.hypot(mx-a,my-b)<r}
 pill(40,163,509,334,'#091325',13)
 for(let j=0;j<12;j++)R(55,181+j*27,479,1,'#1d2a3b')
 for(let j=0;j<18;j++)R(55+j*28,180,1,300,'#1d2a3b')
 pill(71,208,442,224,'#3d5064',29);pill(78,215,428,210,'#202f40',23)
 for(let i of [98,487])for(let j of [234,407])hex(i,j,10,steel)
 for(let j of [-1,1]){
   for(let i=0;i<5;i++)R(104,246+i*33,379,6,'#43596c')
   D(x+109*j,y,36,ink);D(x+109*j,y,28,steel);D(x+109*j,y,15,'#071020')
 }
 const phases=['Rens','Monter','Tilpass','Stram']
 phases.forEach((label,i)=>{
   const idx=['clean','seat','connect','tighten'].indexOf(stage)
   T(label,110+i*120,186,16,i===idx?gold:i<idx?mint:steel)
 })
 findPic(p,883,454,92)
 T(q.name,605,452,17,mint,'left',222)
 if(!live){salvBenchDrag='';return}
 if(stage==='clean'){
   guide('Fjern rust','Dra børsten over rustflekkene.','Rens alle seks før montering.')
   q.rust??=0
   const spots=[[151,274],[229,354],[277,257],[347,373],[414,267],[453,335]]
   let total=0
   for(const [i,[l,h]] of spots.entries()){
     if(drag==='brush'&&down&&near(l,h,43)&&!(q.rust&(1<<i))){q.rust|=1<<i;noise=1;beep(130,.04)}
     if(q.rust&(1<<i)){total++;continue}
     D(l,h,23,'#793f27')
     for(let j=0;j<14;j++)D(l+Math.cos(j*4)*17,h+Math.sin(j*7)*17,4+j%6,j%2?'#b25629':'#e78337')
   }
   grab(267,457,174,70,'brush')
   local(drag?mx:258,drag?my:456,1,()=>{
     for(let i=0;i<19;i++)R(-41+i*4,-7,3,21,steel)
     pill(-52,-22,140,20,'#bb6e34',7);R(-43,-19,120,5,'#ffb762')
   })
   T(total+' / 6',454,463,18,mint)
   if(total===6){q.polished=true;complete()}
   else if(!down)salvBenchDrag=''
   return
 }
 if(stage==='seat'){
   guide('Sett inn delen','Dra delen fra benken','til festet midt på motoren.')
   D(x,y,69,'#153f47');D(x,y,55,'#266462');T('+',x,y,41,mint)
   grab(292,449,245,92,'seat')
   part(drag?mx:292,drag?my:448,drag?.78:.6)
   if(drag&&!down){if(near(x,y,73)){q.seated=true;complete()}else salvBenchDrag=''}
   return
 }
 part(x,y,1)
 if(stage==='connect'){
   if(kind==='wire'){
     guide('Koble til strøm','Dra fra venstre mot høyre.','Koble like tall og farger.')
     q.wires??=0
     for(let i=0;i<3;i++){
       const a=247+i*72,b=247+(2-i)*72
       const on=drag==='lead'+i,linked=q.wires&(1<<i)
       if(linked||on){
         line(140,a,linked?444:mx,linked?b:my,ink,13)
         line(140,a,linked?444:mx,linked?b:my,colors[i],7)
       }
       for(const [l,h] of [[140,a],[444,b]]){
         D(l,h,25,ink);D(l,h,20,colors[i]);T(i+1,l,h,19,ink)
       }
       if(!linked)grab(140,a,64,65,'lead'+i)
       if(on&&!down){
         if(near(444,b,40)){q.wires|=1<<i;beep()}
         salvBenchDrag=''
       }
     }
     if(q.wires===7)q.fitted=true
   }else if(kind==='belt'){
     const chain=/reim|kjede/i.test(q.name)
     guide(chain?'Legg på drivverket':'Tre gjennom føringene','Dra fra den grønne ringen','via tallene i rekkefølge.')
     const path=[[210,365],[225,279],[292,234],[368,280],[380,367],[292,394],[210,365]]
     q.route??=0
     let [l,h]=path[q.route]
     grab(l,h,73,73,'belt')
     if(drag&&down&&near(...path[q.route+1],35)){q.route++;beep(300+q.route*45,.05)}
     for(let i=0;i<=q.route;i++){
       if(i)line(...path[i-1],...path[i],mint,10)
     }
     if(drag)line(...path[q.route],mx,my,gold,6)
     if(q.route<6){
       for(let i=5;i>q.route;i--){D(...path[i],17,navy);T(i,...path[i],17,gold)}
       D(...path[q.route],18,mint);T('→',...path[q.route],20,ink)
       const target=path[q.route+1];D(...target,20,gold);T(q.route+1,...target,18,ink)
     }else q.fitted=true
     if(!down)salvBenchDrag=''
   }else if(kind==='wheel'){
     guide('Still inn drevet','Dra det gule merket rundt','til det treffer den grønne pila.')
     q.angle??=0
     const target=2.2+p.id*.31
     const dot=a=>[x+85*Math.cos(a),y+85*Math.sin(a)]
     D(...dot(target),24,mint);T('▼',...dot(target),20,ink)
     grab(x,y,229,220,'rotate')
     if(drag&&Math.hypot(my-y,mx-x)>22)q.angle=Math.atan2(my-y,mx-x)
     line(x,y,...dot(q.angle),gold,7);D(...dot(q.angle),16,gold)
     if(drag&&!down){if(Math.cos(q.angle-target)>.94)q.fitted=true;salvBenchDrag=''}
   }else{
     guide('Juster braketten','Dra låsepinnen til grønt felt.','Slipp når merkene står overfor.')
     const goal=237+(p.id*31)%147
     q.pin??=152
     if(drag)q.pin=clamp(mx,152,435)
     R(144,373,303,20,ink);R(goal-22,370,44,26,mint)
     grab(q.pin,383,74,70,'pin')
     hex(q.pin,383,25,gold);hex(q.pin,383,13,navy)
     if(drag&&!down){if(Math.abs(q.pin-goal)<24)q.fitted=true;salvBenchDrag=''}
   }
   T('Tilpass '+q.name.toLowerCase(),292,463,18,white)
   if(q.fitted)complete()
   return
 }
 // Two tracked fasteners; swing the ratchet down, then back up.
 const id=q.bolts===1?1:0,l=id?401:183
 for(let i=0;i<2;i++)if(q.bolts&(1<<i)){hex(183+i*218,y,19,mint);hex(183+i*218,y,11,ink)}
 D(l,y,25,gold);D(l,y,17,ink)
 if(!q.threaded){
   guide('Bolt '+(bolted?2:1)+' av 2','Dra bolten fra benken','til det gule festet.')
   grab(288,459,164,75,'bolt')
   const u=drag?mx:288,v=drag?my:453
   stud(u,v);hex(u,v,22,steel);hex(u,v,13,navy)
   if(drag&&!down){if(near(l,y,44)){q.threaded=true;q.turns=0;complete()}else salvBenchDrag=''}
   return
 }
 guide('Stram med skralle','Dra håndtaket ned og opp.','To hele tak per bolt.')
 q.turns??=0
 const downstroke=q.turns%2===0
 const dir=id?-1:1
 const angle=drag?clamp(Math.atan2(my-y,Math.max(1,(mx-l)*dir)),-.88,.88):downstroke?-.78:.78
 local(l,y,1,()=>{c.scale(dir,1);wrench(0,0,angle)})
 grab(l+dir*94,y+Math.sin(angle)*90,133,120,'ratchet')
 T(downstroke?'↓ NED':'↑ OPP',l+dir*115,y+(downstroke?86:-86),20,gold)
 bar(107,452,370,q.turns/4)
 if(drag&&down&&(downstroke?angle>.58:angle<-.58)){
   q.turns++;beep(168,.045);noise=1
   if(q.turns===4){q.bolts|=1<<id;q.threaded=false;q.turns=0;complete()}
 }
 if(!down)salvBenchDrag=''
}

// Bjarte's living room. Rows are stored bottom first so support propagates upward.
function prepareWall(){
  const bricks=[]
  for(let row=0;row<5;row++){
    for(let l=316-row%2*57;l<886;l+=114){
      const x=Math.max(l,316),w=Math.min(886,l+114)-x
      bricks.push({x,w,row,y:396-row*68,hp:2,tone:bricks.length%4})
    }
  }
  g.wall={bricks,boards:[0,0,0],held:-1,wait:0,shake:0,slow:0}
  g.x=150;g.y=287
}
function grabWall(){
  if(!g.wall)prepareWall()
  const a=g.wall
  if(a.end)return
  if(g.n<3){
    a.held=a.boards.findIndex((p,i)=>p<1&&hit(317,152+i*102,568,83))
    if(a.held<0)return
    a.start=my
  }else if(!hit(g.x-71,g.y-54,142,155))return
  g.drag=true;g.ox=mx-g.x;g.oy=my-g.y
}
function wallBurst(x,y,color,n){
  for(let i=0;i<n;i++){
    const dust=i%3===0
    g.bits.push({x,y,vx:Math.random()*440-220,vy:-Math.random()*300,
      size:4+Math.random()*13,angle:0,dust,life:dust?.45:1.45,color:i%2?color:'#efb688'})
  }
}
function breakBrick(b){
  b.hp=0
  wallBurst(b.x+b.w/2,b.y+32,'#a34a36',13)
}
function swingHammer(a,dt){
  a.wait-=dt;a.slow-=dt
  if(!g.drag){g.vx=g.vy=0;return}
  // Substeps keep fast swipes from skipping thin end bricks on slow devices.
  const steps=Math.max(1,Math.ceil(dt*150)),h=dt/steps
  for(let j=0;j<steps;j++){
    const dx=clamp(mx-g.ox,55,905)-g.x,dy=clamp(my-g.oy,136,446)-g.y
    g.vx+=(dx*320-g.vx*30)*h;g.vy+=(dy*320-g.vy*30)*h
    g.x+=g.vx*h;g.y+=g.vy*h
    if(a.wait>0)continue
    const b=a.bricks.find(b=>b.hp&&g.x>=b.x&&g.x<b.x+b.w&&g.y>=b.y&&g.y<b.y+68)
    if(!b)continue
    const speed=Math.hypot(g.vx,g.vy)*(boostEnd>t?2:1)
    if(speed<265){if(speed>65)a.slow=.7;continue}
    a.slow=0;a.wait=.16;a.shake=1
    g.vx*=-.2;g.vy*=-.2
    if(b.hp===2&&speed<1100){
      b.hp=1;wallBurst(g.x,g.y,'#ce7353',7);beep(134,.07)
    }else{
      breakBrick(b);beep(78,.15)
      for(const u of a.bricks){
        if(u.hp&&u.row&&!a.bricks.some(v=>v.hp&&v.row===u.row-1&&v.x<u.x+u.w&&v.x+v.w>u.x))breakBrick(u)
      }
      if(!a.bricks.some(b=>b.hp)){a.end=.8;g.drag=false;return}
    }
  }
}
function brickFace(b){
  const {x,y,w,tone}=b
  R(x,y,w,68,'#c9ab8a')
  box(x+2,y+2,w-4,64,['#c35f43','#bd5538','#d27a50','#b85743'][tone],'#813c32',3)
  R(x+6,y+5,w-12,4,'#f59b69');R(x+6,y+56,w-12,6,'#923e31')
  for(let i=0;i<8;i++){
    const u=x+9+(i*23+y)% (w-24),v=y+14+(i*17+x)%37
    R(u,v,4+i%5,3,i%2?'#ffe29e40':'#46253344')
  }
  if(b.hp===1){
    for(let i=0;i<16;i++){
      const u=x+w/2+Math.round(Math.sin(i*.73)*2)*4
      R(u-2,y+i*4,9,5,'#532725');R(u+6,y+i*4,3,5,'#f69967')
      if(i<7)R(x+w/2-i*4,y+24+i*3,6,4,'#532725')
    }
  }
}
function wallRoom(){
  R(0,0,960,540,'#224450')
  for(let x=0;x<960;x+=32)R(x,93,28,378,'#305460')
  R(0,453,960,20,'#c0a882')
  for(let i=0;i<5;i++){
    R(0,473+i*15,960,14,i%2?'#76503e':'#865e49')
    for(let j=i*49;j<960;j+=188)R(j,473+i*15,3,15,'#52382f')
  }
  box(295,104,612,369,'#436e73','#172c35',21)
  R(316,124,570,12,'#284753')
  box(374,166,206,174,'#92d6df','#efdbb7',9)
  R(383,253,188,78,'#6ba9a4')
  for(let j=0;j<9;j++){
    for(let k=0;k<6;k++)R(399+j*19-k*3,228+Math.sin(j*2)*16+11*k,6+k*6,14,'#377b70')
  }
  R(473,170,8,166,'#efdbb7');R(382,232,191,8,'#efdbb7');R(366,335,223,9,'#dfc295')
  R(316,414,570,52,'#895e45');R(316,404,570,10,'#eacaa3')
  box(550,320,235,104,'#b66a38',ink,5)
  for(let x of [564,667]){box(x,330,99,55,'#e39c53','#8a422d');box(x,382,99,29,'#ffc270','#8a422d')}
  for(let x of [531,758])box(x,359,42,71,'#cd763b')
  R(825,203,6,226,ink);R(807,424,43,7,ink);D(828,237,20,'#ffd680')
  for(let i=0;i<8;i++)R(804-i*3,187+i*7,48+i*6,7,i%2?'#f2b356':'#ffd284')
  box(628,162,111,120,'#213c4a','#ce965c',7);D(681,205,21,'#f19458')
  T('ÅSANE',683,251,19,'#f7dfad')
  for(let x of [297,886]){R(x,108,18,359,'#ae7148');R(x,110,4,358,'#eab471')}
  R(296,106,608,18,'#c48a58');R(296,106,608,4,'#efbc84')
}
function pullBoard(a){
  if(g.drag&&a.held>=0){
    const i=a.held
    a.boards[i]=clamp((my-a.start)/(boostEnd>t?45:78),0,1)
    if(a.boards[i]===1){
      g.drag=false;g.n++;a.shake=.55;beep(192,.09)
      wallBurst(598,196+i*102,'#c88a4e',15)
      g.bits.push({x:598,y:215+i*102,vx:80,vy:-45,angle:0,board:true,life:.73})
    }
  }else if(a.held>=0&&a.boards[a.held]<1)a.boards[a.held]=0
}
function demolish(dt){
  if(!g.wall)prepareWall()
  const a=g.wall
  if(a.end){
    a.end-=dt
    if(a.end<=0)return stage('cleanup')
  }else if(g.n===3)swingHammer(a,dt)
  else pullBoard(a)
  const hammer=g.n===3,left=a.bricks.filter(b=>b.hp).length
  a.shake=Math.max(0,a.shake-dt*5)
  c.save();c.translate(Math.round(Math.sin(g.time*104)*a.shake*4),0)
  wallRoom()
  for(const b of a.bricks)if(b.hp)brickFace(b)
  a.boards.forEach((p,i)=>{
    if(p===1)return
    local(601,193+i*102+p*35,1,()=>{
      c.rotate(p*(i===1?-.09:.09))
      R(-285,-26,574,73,'#30170e7a');plank(-285,-34,570,68)
      for(let j=0;j<26;j++)R(-270+(j*97+i*61)%465,-25+(j*13)%49,22+j%5*12,2,j%2?"#7b351449":"#ffd89260")
      for(const u of [-248,248]){D(u,0,10,ink);D(u,0,7,steel);R(u-5,-4,8,3,white)}
      box(-84,-23,168,46,ink,p?mint:gold,2)
      T('↓  DRA NED',0,0,19,p?mint:gold)
      R(-82,16,164*p,5,mint)
    })
  })
  for(const b of g.bits){
    b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.angle+=dt*b.vx*.018
    if(b.dust){c.save();c.globalAlpha=clamp(b.life*.6,0,1);D(b.x,b.y,b.size+(.45-b.life)*60,'#ffe4ba');c.restore();continue}
    b.vy+=1180*dt
    if(!b.board&&b.y>492){b.y=492;b.vy*=-.24;b.vx*=.58}
    local(b.x,b.y,1,()=>{
      c.rotate(b.angle)
      if(b.board)plank(-285,-34,570,68)
      else box(0,0,b.size+4,b.size,b.color,'#6b392b',2)
    })
  }
  g.bits=g.bits.filter(b=>b.life>0)
  c.restore()
  box(12,10,936,83)
  T('Bjarte   /   Riv veggen',32,37,22,gold,'left')
  T(!hammer?'Dra hvert bord ned til det løsner.':left?'Grip slegga og sving raskt. Slå ut de nederste steinene for å få et ras.':'Veggen er nede! Nå må vi rydde.',32,68,17,white,'left',740)
  btn(804,28,128,46,'Avslutt',leave)
  box(22,121,250,338,'#132b39',ink,4)
  T(hammer?'02   /   MURSTEIN':'01   /   TREVERK',147,153,19,mint)
  const count=hammer?a.bricks.length-left:g.n,total=hammer?a.bricks.length:3
  T(count+' / '+total,147,195,29,white)
  R(46,221,202,8,ink);R(46,221,202*count/total,8,mint)
  if(!hammer&&bjarteSprite.naturalWidth){
    c.save();c.beginPath();c.rect(33,239,228,168);c.clip()
    c.drawImage(bjarteSprite,65,244,164,400);c.restore()
  }
  T(!hammer?'«Pass på sofaen!»':a.slow>0?'Mer fart!':g.drag?'Sving fram og tilbake':'Grip slegga',147,430,17,gold)
  if(hammer&&left){
    local(g.x,g.y,1,()=>{
      c.rotate(clamp(-g.vx*.00036,-.95,.95)+(g.drag?0:.18))
      box(-12,0,24,96,'#d58438',ink,3);R(-7,15,5,70,'#ffc35f')
      box(-14,62,28,40,'#263b4b',ink,3)
      for(let y=67;y<100;y+=8)R(-10,y,20,3,'#587183')
      box(-49,-23,98,46,'#61768b',ink,4)
      R(-44,-18,88,8,'#cfdde5');R(-44,10,88,8,'#38485b')
      for(let x of [-51,36])box(x,-24,15,48,'#aabac6',ink,3)
      box(-17,-20,34,40,'#ec952d',ink,3);R(-12,-16,24,7,gold)
    })
  }
}
