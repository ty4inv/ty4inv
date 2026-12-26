// Warfork – duel in the Knarvik freight yard. Coordinates are in floor tiles.
const arena=(()=>{
  const map=[
    '111111222111111',
    '1.............1',
    '1..22.....33..1',
    '2..11.....11..2',
    '1......3......1',
    '1.3..1...1..2.1',
    '1.1..2...3..1.1',
    '3.............3',
    '1.1..3...2..1.1',
    '1.2..1...1..3.1',
    '1......2......1',
    '2..11.....11..2',
    '1..33.....22..1',
    '1.............1',
    '111111222111111'
  ]
  const size=map.length,wall=(x,y)=>map[Math.floor(y)]?.[Math.floor(x)]!=='.'
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const TAU=Math.PI*2,cyan='#54f4ff',pink='#ff4161',night='#070d20',amber='#ffc64c'
  const mobile=()=>document.body.classList.contains('touch')
  const active=()=>mode==='extra'&&scene==='arena'&&!paused&&!ringing()&&!waking
  let player,bot,shots,items,phase,timer,score,damage,kick,hitTime,flash,bonus,clock,step,aim,stick,fireTap,streak
  function release(){stick=aim=null;fireTap=false}
  function spawn(){
    const swap=(score[0]+score[1])%2
    player={x:swap?12.5:2.5,y:7.5,a:swap?Math.PI:0,hp:100,delay:0}
    bot={x:swap?2.5:12.5,y:7.5,hp:100,delay:.8,side:1,dodge:.5,seen:0}
    shots=[]
    items=[[7.5,2.5],[7.5,12.5],[4.5,7.5],[10.5,7.5]].map(([x,y],i)=>({x,y,boost:i<2,wait:0}))
    damage=kick=hitTime=flash=bonus=step=0
    release()
  }
  function start(){
    if(s.pc!==2)return
    openScene('arena')
    buttons=[];keys={};down=false
    score=[0,0];phase='intro';timer=clock=0;spawn()
  }
  function exit(){release();down=false;keys={};buttons=[];openScene('discord')}
  function ready(){release();down=false;phase='ready';timer=1.6;beep(360)}
  function floorFree(x,y){
    const r=.21
    return !wall(x-r,y-r)&&!wall(x+r,y-r)&&!wall(x-r,y+r)&&!wall(x+r,y+r)
  }
  function slide(p,dx,dy,other){
    const safe=(x,y)=>floorFree(x,y)&&Math.hypot(x-other.x,y-other.y)>.58
    if(safe(p.x+dx,p.y))p.x+=dx
    if(safe(p.x,p.y+dy))p.y+=dy
  }
  function visible(p,q){
    const n=Math.ceil(dist(p,q)*14)
    for(let i=1;i<n;i++)if(wall(p.x+(q.x-p.x)*i/n,p.y+(q.y-p.y)*i/n))return false
    return true
  }
  // Flood from the player so the bot can round solid corners without crossing them.
  function chase(){
    const cell=p=>Math.floor(p.y)*size+Math.floor(p.x)
    const from=cell(player),to=cell(bot),queue=[from],parent=[]
    parent[from]=from
    for(let k=0;k<queue.length;k++){
      const v=queue[k]
      if(v===to)break
      for(const n of [v+1,v-1,v+size,v-size]){
        if(parent[n]!=null||wall(n%size,Math.floor(n/size)))continue
        parent[n]=v;queue.push(n)
      }
    }
    const n=parent[to]??from
    return Math.atan2(Math.floor(n/size)+.5-bot.y,n%size+.5-bot.x)
  }
  function botMove(dt,vx,vy){
    const sees=visible(bot,player),d=dist(bot,player)
    bot.delay-=dt;bot.dodge-=dt
    if(bot.dodge<=0){bot.side=-bot.side;bot.dodge=.38+Math.random()*.6}
    bot.seen=sees?bot.seen+dt:0
    const angle=sees?Math.atan2(player.y-bot.y,player.x-bot.x):chase()
    const forward=sees?clamp((d-4.1)*.84,-1.7,2.7):3.3
    const strafe=sees?bot.side*2.38:0
    const oldX=bot.x,oldY=bot.y
    slide(bot,(forward*Math.cos(angle)-strafe*Math.sin(angle))*dt,
      (forward*Math.sin(angle)+strafe*Math.cos(angle))*dt,player)
    if(Math.hypot(bot.x-oldX,bot.y-oldY)<dt*.6)bot.side=-bot.side
    if(bot.seen>.25&&bot.delay<=0){
      const lead=d/13*.76
      const dir=Math.atan2(player.y+vy*lead-bot.y,player.x+vx*lead-bot.x)+(Math.random()-.5)*.084
      shots.push({x:bot.x,y:bot.y,dx:Math.cos(dir)*13,dy:Math.sin(dir)*13})
      bot.delay=.46+Math.random()*.14;flash=.12;beep(129,.045)
    }
  }
  function linedUp(){
    const dx=bot.x-player.x,dy=bot.y-player.y
    return dx*Math.cos(player.a)+dy*Math.sin(player.a)>0&&
      Math.abs(dy*Math.cos(player.a)-dx*Math.sin(player.a))<.34&&visible(player,bot)
  }
  function simulate(dt){
    clock+=dt
    if(phase!=='play'){
      if(phase==='ready'||phase==='point'){
        timer-=dt
        if(timer<=0){
          if(phase==='point'){spawn();ready()}
          else{phase='play';beep(800)}
        }
      }
      return
    }
    const held=k=>keys[k]?1:0
    player.a+=dt*2.65*(held('arrowright')-held('arrowleft'))
    const f=held('w')-held('s')+held('arrowup')-held('arrowdown')-(stick?.dy||0)
    const h=held('d')-held('a')+(stick?.dx||0)
    const speed=4.15/Math.max(1,Math.hypot(f,h)),x=player.x,y=player.y
    slide(player,(Math.cos(player.a)*f-Math.sin(player.a)*h)*speed*dt,
      (Math.sin(player.a)*f+Math.cos(player.a)*h)*speed*dt,bot)
    const vx=(player.x-x)/dt,vy=(player.y-y)/dt
    step+=Math.hypot(vx,vy)*dt*2.8
    player.delay-=dt;damage-=dt;hitTime-=dt;kick-=dt;flash-=dt;bonus-=dt
    for(const item of items){
      item.wait-=dt
      if(item.wait>0||dist(player,item)>.53||(!item.boost&&player.hp===100))continue
      if(item.boost)bonus=5
      else player.hp=Math.min(100,player.hp+35)
      item.wait=12;beep(970,.1)
    }
    if((aim||fireTap||held(' '))&&player.delay<=0){
      fireTap=false;player.delay=bonus>0?.095:.18;kick=.105;beep(74,.065)
      if(linedUp()){bot.hp=Math.max(0,bot.hp-15);hitTime=.12;beep(590,.035)}
    }
    if(bot.hp>0)botMove(dt,vx,vy)
    shots=shots.filter(p=>{
      const steps=Math.ceil(dt*130)
      for(let i=0;i<steps;i++){
        p.x+=p.dx*dt/steps;p.y+=p.dy*dt/steps
        if(wall(p.x,p.y))return false
        if(dist(player,p)<.27){
          player.hp=Math.max(0,player.hp-20);damage=.26;beep(50,.11);return false
        }
      }
      return true
    })
    if(!bot.hp||!player.hp){
      streak=bot.hp===0?0:1
      phase=++score[streak]===5?'end':'point'
      timer=1.25;release();keys={};beep(streak?95:860,.22)
    }
  }

  // Movement and aiming have independent pointer IDs, including on touch screens.
  const position=e=>{
    const r=el.getBoundingClientRect()
    return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*540/r.height}
  }
  el.addEventListener('pointerdown',e=>{
    if(!active()||phase!=='play')return
    const p=position(e)
    if(p.y<85)return
    if(e.pointerType==='touch'&&p.x<405){
      if(!stick)stick={...p,id:e.pointerId,dx:0,dy:0}
    }else if(!aim){
      aim={id:e.pointerId,x:p.x};fireTap=true
    }
    el.setPointerCapture(e.pointerId)
  },true)
  el.addEventListener('pointermove',e=>{
    if(!active()||phase!=='play')return
    const p=position(e)
    if(e.pointerId===stick?.id){
      stick.dx=clamp((p.x-stick.x)/59,-1,1);stick.dy=clamp((p.y-stick.y)/59,-1,1)
    }
    if(e.pointerId===aim?.id){player.a+=(p.x-aim.x)*.0052;aim.x=p.x}
  },true)
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    el.addEventListener(type,e=>{
      if(e.pointerId===stick?.id)stick=null
      if(e.pointerId===aim?.id)aim=null
    },true)
  }
  window.addEventListener('blur',release)
  const width=320,height=180,horizon=90,focal=177
  const screen=document.createElement('canvas')
  screen.width=width;screen.height=height
  const paint=screen.getContext('2d'),picture=paint.createImageData(width,height)
  const pixels=new Uint32Array(picture.data.buffer),depth=new Float32Array(width)
  function rgb(r,g,b){return (255<<24)|((b|0)<<16)|((g|0)<<8)|(r|0)}
  function renderMap(){
    const ca=Math.cos(player.a),sa=Math.sin(player.a)
    for(let y=0;y<horizon;y++){
      const sky=rgb(17+y*.95,12+y*.45,53+y*1.06)
      pixels.fill(sky,y*width,(y+1)*width)
    }
    for(let j=0;j<111;j++){
      let x=Math.floor((j*113-player.a*focal)%width+width)%width
      pixels[(j*j%67)*width+x]=rgb(175,200,246)
    }
    const moonX=160+Math.sin(.4-player.a)*210
    for(let x=0;x<width;x++){
      const ray=(x-width/2)/focal,dx=ca-sa*ray,dy=sa+ca*ray
      const peak=77+Math.floor(6*Math.sin(player.a*9+ray*8)+3*Math.cos(ray*30))
      for(let y=peak;y<horizon;y++)pixels[y*width+x]=rgb(42,30,84)
      if(Math.abs(x-moonX)<18){
        const r=Math.sqrt(324-(x-moonX)**2)
        for(let y=Math.floor(41-r);y<41+r;y++)if(y<43||y%4!==0)pixels[y*width+x]=rgb(255,188-y,130)
      }
      let col=Math.floor(player.x),row=Math.floor(player.y)
      const sx=dx<0?-1:1,sy=dy<0?-1:1,ix=1/Math.max(.00001,Math.abs(dx)),iy=1/Math.max(.00001,Math.abs(dy))
      let tx=(dx<0?player.x-col:col+1-player.x)*ix,ty=(dy<0?player.y-row:row+1-player.y)*iy
      let side,d
      do{
        side=tx>ty
        if(side){row+=sy;d=ty;ty+=iy}else{col+=sx;d=tx;tx+=ix}
      }while(map[row][col]==='.')
      depth[x]=d
      const type=map[row][col]
      const u=Math.floor(64*(side?player.x+d*dx:player.y+d*dy))&63
      const scale=focal/d,top=horizon-scale*.99,bottom=horizon+scale*.61
      const light=(side?.77:1)*Math.max(.26,1-d*.059)
      const neon=type==='2'?rgb(52,233,255):type==='3'?rgb(255,67,95):rgb(170,175,224)
      for(let y=Math.max(0,Math.floor(top));y<Math.min(height,bottom);y++){
        const v=Math.floor((y-top)*64/scale)
        const trim=u<3||u>60||v<4||v>94||v===22||v===76
        let l=(trim?28:u===3||u===59||v===5?119:66+((u*31^v*17)&7)+(v<22?15:0))*light
        if(v>27&&v<68&&u>10&&u<54){
          if(type==='1'&&v%5<2)l*=.55
          if(type!=='1'&&(Math.abs(u-v+16)<3||Math.abs(64-u-v+16)<3))l*=.5
        }
        let color=rgb(l*.81,l,l*1.26+12)
        if((v>=8&&v<=11&&u>6&&u<57)||(type!=='1'&&(u===6||u===57)&&v>14&&v<78))color=neon
        if(v>82&&v<91&&type!=='1')color=((u+v)&15)<8?rgb(211*light,145*light,47*light):rgb(27,26,38)
        if((u===6||u===56)&&(v===19||v===74))color=rgb(180,178,198)
        pixels[y*width+x]=color
      }
      for(let y=Math.max(horizon+1,Math.ceil(bottom));y<height;y++){
        const z=focal*.61/(y-horizon)
        const fx=Math.floor((player.x+z*dx)*64),fy=Math.floor((player.y+z*dy)*64)
        let l=(fx%64===0||fy%64===0?21:43+((fx^fy)&7))*(1-z*.044)
        if((fx&63)===1||(fy&63)===1)l+=10
        let color=rgb(l,l*1.17,l*1.46+7)
        if(Math.abs(fy-480)<3&&fx%48>12)color=rgb(203,155,67)
        if(z>d-.12&&type!=='1')color=neon
        pixels[y*width+x]=color
      }
    }
    c.save();c.imageSmoothingEnabled=false
    paint.putImageData(picture,0,0);c.drawImage(screen,0,0,960,540)
    const visibleObjects=[]
    for(const p of [bot,...items,...shots]){
      if(p.wait>0)continue
      const x=p.x-player.x,y=p.y-player.y,z=x*ca+y*sa
      if(z<.15)continue
      const scale=focal*3/z,left=480+(y*ca-x*sa)*scale
      if(left< -scale||left>960+scale)continue
      visibleObjects.push({p,z,left,scale})
    }
    for(const {p,z,left,scale} of visibleObjects.sort((a,b)=>b.z-a.z)){
      const extent=scale*(p===bot?.47:.23)
      let lo=Math.max(0,Math.floor((left-extent)/3)),hi=Math.min(width-1,Math.ceil((left+extent)/3))
      while(lo<=hi&&depth[lo]<z)lo++
      while(hi>=lo&&depth[hi]<z)hi--
      if(lo>hi)continue
      c.save();c.beginPath();c.rect(lo*3,0,(hi-lo+1)*3,540);c.clip()
      if(p===bot){
        local(left,270+.61*scale,scale/54,drawKristian)
      }else if(p.dx!==undefined){
        const radius=Math.min(44,scale*.061)
        D(left,270,radius*2.3,'#ff2c5533');D(left,270,radius,pink);D(left,270,radius*.54,white)
      }else local(left,270+scale*(.36+.025*Math.sin(clock*4)),scale/65,()=>{
        const color=p.boost?amber:cyan
        box(-13,-12,26,24,night,color,2)
        if(p.boost){for(let i=-1;i<2;i++)R(i*6-2,-7,4,14,color)}
        else{R(-8,-3,16,6,color);R(-3,-8,6,16,color)}
      })
      c.restore()
    }
    c.restore()
  }
  function drawKristian(){
    const armor=hitTime>0?white:'#e13a55'
    R(-18,-2,36,3,'#07091e80')
    for(let j of [-1,1]){
      const x=j*8,y=Math.round(Math.sin(clock*14)*j*2)
      box(x-6,-25,12,24+y,'#3c4663',night,2)
      box(x-6,-14+y,12,8,armor,night,1)
      R(x-7,-5+y,14,5,night)
      box(14*j-6,-45,12,19,armor,night,2);R(14*j-4,-42,8,3,'#ff9b67')
    }
    box(-13,-44,26,26,'#70213f',night,2)
    box(-11,-40,22,12,armor,night,1);R(-6,-38,12,3,amber)
    box(-11,-61,22,20,armor,night,2);R(-13,-58,26,5,night)
    R(-8,-55,16,10,night);R(-8,-54,16,4,amber);R(-6,-54,9,2,white)
    R(-4,-47,8,3,'#717698')
    box(-7,-36,18,14,'#56627e',night,2);box(-5,-35,11,11,flash>0?amber:night,steel,2)
    if(flash>0){R(-12,-31,24,4,amber);R(-2,-42,4,25,amber);D(0,-30,4,white)}
    R(-20,-72,40,4,night);R(-19,-71,38*bot.hp/100,2,pink)
  }
  function weapon(){
    local(480+Math.sin(step)*8,546+Math.sin(step*2)*4+Math.max(0,kick)*165,3,()=>{
      if(kick>.044){
        D(0,-57,22,'#5cfaff50');R(-4,-83,8,31,cyan);R(-25,-65,50,6,cyan);D(0,-59,10,white)
      }
      box(-11,-59,22,28,'#394c69',night,3)
      for(let i=0;i<4;i++)R(-10,-55+i*4,20,2,'#91a5bd')
      for(let j of [-1,1]){
        for(let i=0;i<7;i++){
          const x=(12+i*3)*j
          box(x-6,-49+i*6,12,20,i<5?'#38526c':'#e6b334',night,2)
          R(x-3,-47+i*6,6,3,i<5?'#8cade0':white)
        }
        R(15*j-2,-40,4,31,bonus>0?amber:cyan)
      }
      box(-14,-46,28,55,'#485b7a',night,3)
      R(-10,-43,20,4,'#93a6c0')
      box(-10,-34,20,22,night,'#273952',2)
      for(let i=0;i<4;i++)R(-6,-30+i*4,12,2,bonus>0?amber:cyan)
      R(-7,-53,14,6,night);R(-2,-53,4,3,pink)
    })
  }
  function hud(){
    if(damage>0){
      R(0,0,960,540,'rgba(230,16,40,'+damage*.66+')')
      R(0,0,960,7,pink)
    }
    const aimColor=hitTime>0?amber:linedUp()?pink:white
    for(let j of [-1,1]){
      R(480+j*14-5,268,10,4,aimColor);R(478,270+j*14-5,4,10,aimColor)
    }
    D(480,270,2,white)
    pill(291,15,378,56,night,10)
    T('ØT',332,43,20,cyan);T(score[0],407,43,33,white)
    T('AV 5',480,43,15,steel);T(score[1],553,43,33,white)
    T('KRISTIAN',610,43,17,pink)
    btn(18,17,148,48,'‹ Discord',exit,navy,18)
    btn(690,17,101,48,'Pause',()=>{keys={};release();paused=true},navy,16)
    pill(21,469,216,53,night,8)
    T('+ '+player.hp,75,496,25,player.hp<=35?pink:cyan)
    R(123,490,94,12,'#37415b');R(123,490,94*player.hp/100,12,player.hp<=35?pink:cyan)
    if(bonus>0){pill(704,472,230,44,night);T('HURTIGILD  '+Math.ceil(bonus)+' s',819,494,19,amber)}
    // A compass cue still works behind cover without revealing the opponent's distance.
    const angle=Math.atan2(bot.y-player.y,bot.x-player.x)-player.a
    if(Math.cos(angle)<.8){
      const side=Math.sin(angle)>0?1:-1
      T(side<0?'◀':'▶',480+side*177,268,28,pink)
    }
    if(mobile()){
      const x=stick?.x??118,y=stick?.y??367
      D(x,y,64,'#08112c8f');D(x+(stick?.dx||0)*38,y+(stick?.dy||0)*38,26,'#badeffab')
      if(!aim&&!bonus)T('Dra for å sikte og skyte',782,498,17,white)
    }
  }
  function frame(dt){
    if(paused||ringing()){release();dt=0}
    if(dt>0)simulate(dt)
    renderMap();weapon()
    if(phase==='play'){hud();return}
    if(phase==='ready'||phase==='point'){
      pill(270,156,420,113,'#091028ec',9)
      T(phase==='ready'?'Gjør deg klar  '+Math.ceil(timer):streak?'Kristian tok deg!':'Du traff Kristian!',480,193,25,white)
      T(score[0]+'   –   '+score[1],480,238,30,cyan)
      return
    }
    R(0,0,960,540,'#05092583')
    pill(157,67,646,412,'#080d20f5',15)
    R(186,92,47,6,cyan);R(726,92,47,6,pink)
    T('KNARVIK   /   TERMINAL 01',480,106,18,cyan)
    T(phase==='end'?(score[0]===5?'DU VANT!':'KRISTIAN VANT'):'WARFORK',480,164,49,white)
    T(phase==='end'?score[0]+'   –   '+score[1]:'ØT   mot   KRISTIAN     •     Først til 5',480,216,23,pink)
    T(mobile()?'Venstre tommel beveger ØT.':'WASD for å gå  •  ← og → for å snu',480,275,20,white)
    T(mobile()?'Hold og dra på høyre side for å sikte og skyte.':'Hold og dra med musa for å skyte, eller bruk mellomrom.',480,306,18,white)
    T('Blått kors gir helse   •   Gult gir hurtigild',480,348,17,amber)
    btn(205,389,212,58,'‹ Discord',exit,navy,19)
    btn(431,389,321,58,phase==='end'?'Spill igjen':'Start duellen',()=>{
      if(phase==='end'){score=[0,0];spawn()}
      ready()
    },mint,21)
  }
  return {start,frame}
})()

