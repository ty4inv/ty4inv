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
}
new Function('raw','assert',mock+code+'\n('+checkMarket.toString()+')()')('{}',assert)
