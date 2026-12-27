const fs = require('node:fs')
const assert = require('node:assert/strict')
// Run from the repository root with node .github/check-ot.cjs.
// Stub browser drawing, audio and storage. Interactions use the game pointer handlers.
const mock = "let noop=()=>{},canvasMock={addEventListener:noop,getContext:()=>new Proxy({},{get:()=>noop}),style:{},getBoundingClientRect:()=>({width:960,height:540,left:0,top:0}),setPointerCapture:noop},window={addEventListener:noop},document={querySelector:()=>canvasMock,body:{classList:{contains:()=>false}},addEventListener:noop,createElement:()=>el},Image=class{},localStorage={getItem:()=>raw,setItem:(key,value)=>{raw=value}},requestAnimationFrame=noop;class Audio{play(){return Promise.resolve()}pause(){}};"
const read = file => fs.readFileSync('ot/'+file+'.js','utf8')
const code = read('game').split('async function startGame()')[0]+'\n'+read('studio')
function checkMarket(){
  s.intro=2;s.ready=true;s.lives=8;s.duty=null;s.money=1e6;s.clock=20
  mode='world';inside=room=false;panel=phone=''
  function tick(n=1){while(n--)frame((last||1)+20)}
  function tapAt(x,y){
    tick()
    const event={clientX:x,clientY:y}
    el.onpointerdown(event);el.onpointerup(event);tick()
  }

  assert.equal(s.fuel,55)
  for(const from of [30,0]){
    s.fuel=from
    const initial=s.money
    visitPump();tick()
    el.onpointerdown({clientX:178,clientY:282})
    el.onpointerup({clientX:447,clientY:269})
    tick()
    el.onpointerdown({clientX:320,clientY:480})
    tick(480)
    el.onpointerup({clientX:320,clientY:480})
    assert.equal(pump.litres,55-from)
    tick()
    el.onpointerdown({clientX:207,clientY:325})
    el.onpointerup({clientX:770,clientY:340})
    assert.equal(s.fuel,55)
    assert.equal(s.money,initial-(55-from)*pump.price)
    leavePump();panel=''
  }
  console.log('Diesel OK')
  for(const name of ['main',...apps,...garagePages,'Møbler','Mine annonser','Salgslogg','Prosjektdeler','Statens vegvesen','Demontering',...people]){
    try{phone=name;mobile()}catch(e){console.error(name,e.message);process.exitCode=1}
  }
  phone=''
  for(let j=0;j<stores.length;j++){
    for(let i=0;i<goods[j].length;i++){
      s.cargo=[];s.paid=[];s.pc=j===1&&i===1?1:0
      s.plaza=doors[j];mallEnter();browse()
      assert.equal(mode,'shop')
      if(i>=4)tapAt(470,35)
      const name=goods[j][i],cost=price(i),before=s.money
      tapAt(shelf(i),226);tick(85)
      assert.deepEqual(cart,[i],name+' '+note)
      tapAt(852,354);tick(90)
      assert.equal(s.money,before-cost,name)
      assert.deepEqual(s.paid,[name])
      tapAt(843,350);assert.equal(mode,'mall')
      tapAt(100,112);tick(215);tapAt(785,500)
      assert.equal(s.paid.length,0,name)
      assert.ok(j===4?ownTool(i):s.cargo.includes(name),name)
    }
    console.log(stores[j], goods[j].length)
  }
  mode='world';s.plaza=0;s.cargo=[];phone='main'
  tapAt(778,260);assert.equal(phone,'Internett')
  tapAt(770,246);assert.equal(phone,'FINN.no')
  const project={id:0,cost:100,value:700,parts:[{name:'Motor',cost:80,bolts:0}]}
  s.projects=[project]
  phone='Biltema';tapAt(773,451);assert.equal(phone,'Prosjektdeler')
  let before=s.money
  tapAt(770,210);assert.ok(project.parts[0].bought);assert.equal(s.money,before-80)
  project.parts[0].bolts=3
  phone='FINN.no';tapAt(777,151);assert.equal(phone,'Mine annonser')
  tapAt(777,263);assert.equal(project.bids.length,3)
  s.clock+=26;tapAt(777,263)
  assert.equal(phone,'Salgslogg');assert.equal(s.projects.length,0)
  assert.equal(s.money,before-80+s.sales[0].amount)
  console.log('FINN OK')
  phone='main'
  tapAt(675,260);assert.equal(phone,'Kontakter')
  for(let i=0;i<people.length;i++){
    phone='Kontakter';tapAt(755,138+28*i)
    assert.equal(phone,people[i])
  }
  phone='main';tapAt(779,260);tapAt(770,164)
  assert.equal(phone,'NAV.no')
  tapAt(758,205);assert.equal(s.job,1)
  tapAt(758,151);assert.equal(s.job,1)
  phone='main';tapAt(880,260);assert.equal(phone,'Biltema')
  for(let i=0;i<auto.length;i++){
    phone='Biltema';tapAt(756,137+i*32)
    assert.equal(s.drops.at(-1).a,auto[i])
  }
  phone='main';tapAt(675,360);assert.equal(phone,'Garasje')
  tapAt(765,335);tapAt(765,271);assert.equal(s.mods[0],1)
  tapAt(765,271);assert.equal(s.mods[0],2)
  phone='main';tapAt(779,360);assert.equal(phone,'Huset')
  phone='main';tapAt(881,360);assert.equal(phone,'Utstyr')
  tapAt(755,375);assert.ok(s.up[4])
  phone='FINN.no';tapAt(770,375);assert.equal(phone,'Møbler')
  for(let i=0;i<3;i++){
    phone='Møbler';tapAt(752,155+i*55)
    assert.equal(s.drops.at(-1).a,furn[i])
  }
  s.license=true;s.truckLicence=true;s.leak=false
  phone='FINN.no';tapAt(770,318);assert.ok(s.ownsScania)
  tapAt(770,265);assert.equal(mode,'hook');linked();assert.ok(s.hitch)
  phone='FINN.no';tapAt(770,265);assert.equal(s.hitch,false)
  tapAt(770,430);assert.equal(mode,'craft')
  mode='world';phone='Internett';tapAt(774,416);assert.equal(phone,'Statens vegvesen')
  s.license=false;before=s.money;tapAt(760,208);assert.equal(s.money,before-900)
  phone='';mode='world';mallEnter()
  for(let j=0;j<stores.length;j++){
    phone='Internett';tapAt(759,332);assert.equal(phone,'Butikker')
    tapAt(765,154+j*66);tick(220);assert.equal(mallDoor(),j)
    browse();assert.equal(trip.shop,j)
  }
  console.log('App navigation and purchases OK')
  mode='world';phone=panel='';x=722;s.drops=[];s.wear.fill(100);updateMotor()
  const cash=s.money
  function dragPart(u,v){
    el.onpointerdown({clientX:task.x,clientY:task.y})
    mx=u;my=v;tick(35)
    el.onpointerup({clientX:u,clientY:v});tick(2)
  }
  for(const [i,part] of serviceParts.entries()){
    s.wear[i]=i===0?74:100
    phone='Vedlikehold'
    tapAt(780,172+54*i)
    assert.equal(phone,'Biltema')
    assert.equal(s.wear[i],i===0?74:100)
    assert.equal(s.money,cash)
    phone='';s.bag=part;use();tick()
    assert.equal(task.kind,'fit')
    assert.ok(task.preventive)
    dragPart(632,313)
    assert.equal(task.stage,1)
    for(const bolt of [563,697]){
      el.onpointerdown({clientX:bolt+100,clientY:321})
      for(let k=1;k<=12;k++){
        mx=bolt+100*Math.cos(k*.5);my=321+100*Math.sin(k*.5);tick()
      }
      el.onpointerup({clientX:bolt,clientY:321});tick()
    }
    if(i===3){
      assert.equal(task.stage,2)
      dragPart(505,235);dragPart(735,235)
    }
    assert.equal(mode,'world',part)
    assert.equal(s.bag,'')
    assert.equal(s.protection[i],3)
    assert.equal(s.wear[i],100)
  }
  mode='travel';trip={dest:4};s.up[4]=false
  const testWear=[5,7,6,4,10]
  for(let n=0;n<3;n++)useCar(testWear)
  assert.deepEqual(s.wear,[100,100,100,100,100])
  useCar(testWear)
  assert.deepEqual(s.wear,[95.5,93.7,94.6,96.4,91])
  s.up[4]=true;useCar(testWear)
  assert.equal(s.wear[0],93.25)
  console.log('Manual maintenance and wear OK')
  mode='world';room=true;inside=false;s.bag=kitName;s.cargo=[]
  for(const pos of [102,500]){
    room=true;x=pos;use()
    assert.equal(room,false)
    assert.equal(s.bag,kitName)
  }
  x=720;use()
  assert.deepEqual(s.cargo,[kitName])
  assert.equal(s.bag,'')
  s.fixed=4;s.doubleLicence=false;s.license=s.truckLicence=true
  assert.equal(currentGoal(),'Ta Alle sertifikatene')
  s.doubleLicence=true;s.storyComplete=true
  assert.equal(currentGoal(),'Slå Kristian og Fredrik i Warfork')
  s.beatKristian=true
  assert.equal(currentGoal(),'Slå Fredrik i Warfork')
  s.beatKristian=false;s.beatFredrik=true
  assert.equal(currentGoal(),'Slå Kristian i Warfork')
  tick();assert.ok(!finale)
  s.beatKristian=true;tick();assert.ok(finale)
  continueLife();tick();assert.ok(!finale)
  function finishBench(){
    const before=s.money
    buildDone()
    assert.equal(s.money,before)
    const downAt=(x,y)=>el.onpointerdown({clientX:x,clientY:y})
    const releaseAt=(x,y)=>el.onpointerup({clientX:x,clientY:y})
    const move=(x,y,n)=>{mx=x;my=y;tick(n)}
    tick()
    for(const [x,y,w,h] of workpiece.p){
      downAt(140,290);move(x+w/2,y+h/2,32);releaseAt(mx,my)
    }
    assert.equal(workpiece.step,'fasten')
    tick();downAt(140,285)
    for(const [x,y,w,h] of workpiece.p){
      const ends=w>h?[[x+19,y+h/2],[x+w-19,y+h/2]]:[[x+w/2,y+22],[x+w/2,y+h-22]]
      for(const [l,r] of ends)move(l,r,22)
    }
    releaseAt(mx,my)
    for(const stepName of ['sand','paint']){
      assert.equal(workpiece.step,stepName)
      tick();downAt(140,290)
      for(const [x,y,w,h] of workpiece.p){
        for(let j=0;j<h;j+=22)for(let k=0;k<w;k+=22)move(x+k+10,y+j+10,1)
      }
      releaseAt(mx,my)
      if(stepName==='sand'){
        assert.equal(workpiece.step,'color')
        tapAt(372+158*((workpiece.goal+1)%4),465)
        assert.equal(workpiece.step,'color')
        tapAt(372+158*workpiece.goal,465)
      }
    }
    assert.equal(workpiece.step,'end')
    assert.equal(s.money,before)
    tapAt(145,349);assert.equal(s.money,before+300)
  }
  start(5);restartWorld();assert.equal(finnDone(),0)
  for(let n=1;n<=3;n++){
    start(5);assert.equal(mode,'craft')
    finishBench();assert.equal(finnDone(),n)
    restartWorld()
  }
  const balance=s.money
  start(5);assert.equal(mode,'world')
  mode='rest';start(5);assert.equal(mode,'rest')
  assert.equal(s.money,balance)
  assert.equal(JSON.parse(raw).finnCount,3)
  s.clock+=1200;assert.equal(finnDone(),0)
  start(5);finishBench();assert.equal(finnDone(),1)
  console.log('Goals, end screen and daily limit OK')
  restartWorld();s.license=true;s.ownTrailer=false;s.truck=false;s.truckLicence=false
  s.doubleLicence=false;s.hitch=false;s.leak=false;s.cargo=[];s.paid=[];cart=[]
  mode='shop';trip={shop:0};hire();linked()
  assert.ok(hasRental())
  s.clock+=2400;checkRental();assert.ok(s.hitch)
  hire();assert.ok(!s.hitch);assert.equal(blockedHours(),0)
  hire();linked();s.clock+=2401
  s.cargo=['A','B','C'];s.paid=['D']
  checkRental();checkRental()
  assert.ok(!s.hitch);assert.equal(blockedHours(),72)
  assert.deepEqual(s.cargo,['A','B']);assert.deepEqual(s.paid,[])
  assert.deepEqual(s.drops.slice(-2).map(o=>o.a),['C','D'])
  assert.deepEqual(s.inbox.filter(o=>o.rental).map(o=>o.due),[500])
  hire();assert.equal(mode,'shop')
  s.clock=s.rentalBanUntil
  hire();assert.equal(mode,'hook');linked()
  mode='world';const balanceBefore=s.money
  startLicence(true);assert.equal(mode,'world');assert.equal(s.money,balanceBefore)
  s.truckLicence=true;doubleTest();assert.equal(mode,'world');assert.equal(s.money,balanceBefore)
  s.truckLicence=false;trailerTrade();assert.ok(hasRental()&&s.ownTrailer)
  mode='shop';hire();hire();linked();assert.ok(s.hitch&&!hasRental())
  s.clock+=3600;checkRental();assert.ok(s.hitch)
  mode='world';startLicence(true);assert.equal(mode,'yard')
  s.truckLicence=true;mode='world';doubleTest();assert.equal(mode,'yard')
  assert.equal(s.money,balanceBefore-1200-5000-1500)
  console.log('Bench finishing, trailer return, rental fee, ban and licence checks OK')
  function movePallet(unloading){
    assert.equal(yard.step,'fork')
    assert.equal(!!yard.unload,unloading)
    tick()
    const a=yard
    function grip(x,y){el.onpointerdown({clientX:x,clientY:y})}
    function drop(){el.onpointerup({clientX:mx,clientY:my});tick()}
    function move(x,y,n=1){mx=x;my=y;tick(n)}
    const floor=unloading?297:405
    grip(a.fork,floor-65);move(unloading?738:218,floor-65,55);drop()
    grip(a.fork,floor-90)
    for(let n=0;n<3;n++){move(a.fork,floor-42);move(a.fork,floor-114)}
    drop()
    grip(a.fork,floor-65);move(475,floor-65,52);drop()
    grip(138,218);move(138,unloading?270:166,85);drop()
    const end=unloading?405:297
    grip(a.fork,end-65);move(unloading?218:738,end-65,52);drop()
    grip(a.fork-7,end-33);move(a.fork,end+18);drop()
    grip(a.fork,end-65);move(unloading?57:477,end-65,51);drop()
    assert.equal(a.phase,7)
  }
  for(const count of [1,2]){
    s.ownsScania=true;s.doubleLicence=count===2;s.job=4
    s.clock=30;s.lives=8;s.duty=null;s.inbox=[];shift={penalty:0}
    startFreight()
    if(count===2)chooseLoad(2)
    for(let i=0;i<3;i++)movePallet(false)
    assert.equal(yard.step,'secure');assert.equal(yard.count,count)
    yardComplete();assert.equal(mode,'travel')
    freightDock();assert.equal(yard.step,'reverse')
    yardComplete();assert.equal(yard.step,'release')
    yardComplete()
    for(let i=0;i<3;i++)movePallet(true)
    assert.equal(mode,'reward')
    assert.equal(m.pay,dailyWages[4])
  }
  console.log('Pallet jack loading and unloading OK')
  for(const route of Object.values(haulRoutes)){
    for(let i=0;i<40;i++){
      const road={reason:'shift'}
      planControl(road,false,330*(route.length-1))
      assert.ok(road.camera>0&&road.camera<330*(route.length-1))
    }
  }
  for(const positive of [false,true]){
    beginYard('shift','road',2)
    Object.assign(yard,{police:true,distance:401,camera:400,speed:20})
    if(positive)restoreLives('Øl')
    else s.drinkUntil=0
    const bills=s.inbox.length
    checkCamera(yard,.02)
    assert.equal(yard.step,'breath');assert.equal(yard.speed,0)
    tick()
    const button={clientX:680,clientY:400}
    el.onpointerdown(button);tick(25);el.onpointerup(button);tick()
    assert.ok(yard.retry);assert.equal(yard.sample,0)
    if(positive)keys[' ']=true
    else el.onpointerdown(button)
    tick(200);el.onpointerup(button)
    assert.equal(yard.result,positive?'POSITIV':'NEGATIV')
    assert.equal(s.inbox.length,bills+Number(positive))
    tapAt(680,400);assert.equal(yard.step,'road');assert.equal(yard.camera,0)
    checkCamera(yard,.02);assert.equal(s.inbox.length,bills+Number(positive))
  }
  console.log('Truck controls and breath tests OK')
}
new Function('raw','assert',mock+code+'\n('+checkMarket.toString()+')()')('{}',assert)
