// Keep drag gestures on the canvas independent of fingers holding the controls.
(() => {
  const toggle=document.getElementById('toggle')
  const pads=['left','right'].map(id=>document.getElementById(id))
  const held=new Map()
  let enabled=false, previous='', finger=null
  function release(id){
    const button=held.get(id)
    if(!button)return
    held.delete(id)
    if(![...held.values()].includes(button)){
      button.classList.remove('held')
      window.onkeyup({key:button.dataset.key})
    }
  }
  function reset(){
    for(const id of held.keys())release(id)
  }
  function setTouch(value){
    reset()
    enabled=value
    document.body.classList.toggle('touch',enabled)
    toggle.setAttribute('aria-pressed',String(enabled))
    toggle.textContent=enabled?'Skjul knapper':'Mobilstyring'
    previous=''
  }
  toggle.onclick=()=>setTouch(!enabled)
  setTouch(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)
  window.addEventListener('blur',reset)
  document.addEventListener('visibilitychange',reset)
  for(const pad of pads){
    pad.oncontextmenu=e=>e.preventDefault()
    pad.onpointerdown=e=>{
      const button=e.target.closest('button')
      if(!button)return
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      held.set(e.pointerId,button)
      button.classList.add('held')
      window.onkeydown({key:button.dataset.key,preventDefault(){}})
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
      pad.addEventListener(type,e=>release(e.pointerId))
  }
  el.oncontextmenu=e=>e.preventDefault()
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel']){
    el.addEventListener(type,e=>{
      if(e.pointerType!=='touch')return
      if(finger===null&&type==='pointerdown')finger=e.pointerId
      if(e.pointerId!==finger){e.stopImmediatePropagation();return}
      if(type==='pointercancel'||type==='pointerup')finger=null
    },true)
  }
  function controls(){
    const back=['Escape','Tilbake']
    const phoneKey=['q','Mobil']
    const arrows=[['a','←'],['d','→']]
    if(adminEntry)return [[['code','Kode']],[back,['Enter','OK']]]
    if(paused||newGamePrompt||phone||panel)return [[],[back]]
    if(mode==='setup'||s.inCustody||ringing()||waking||finale)return [[],[]]
    const menu=['Escape','Meny']
    if(mode==='world'){
      if(s.intro<2)return [arrows,[['e',inside?'Gå ut':'Les post'],menu]]
      const left=[...arrows,['Shift','Løp'],[' ','Hopp']]
      const right=[['e','Bruk'],phoneKey,room?back:menu]
      if(s.bag){
        right.splice(1,0,['f',heldLK()?'Bruk vare':'Slipp'])
        if(heldLK())left.push(['x','Slipp'])
        else if(isBottle(s.bag)||meals.includes(s.bag))
          left.push(['g',isBottle(s.bag)||s.bag==='Eplemost'?'Drikk':'Spis'])
      }
      return [left,right]
    }
    if(mode==='mall'||mode==='shop')return [[...arrows,['Shift','Løp']],[['e','Bruk'],phoneKey,mode==='shop'?back:menu]]
    if(['breakdown','workbay','rest'].includes(mode))return [[],[phoneKey,back]]
    if(mode==='extra'&&scene==='bill')return [
      ['1','2','3','4','5','6'].map(n=>[n,n]),
      [['7','7'],['8','8'],['9','9'],['0','0'],['Backspace','⌫'],['Tab','Neste'],back]
    ]
    if(mode==='yard'&&['road','reverse'].includes(yard.step)||mode==='extra'&&['drive','crane'].includes(scene)){
      const crane=mode==='extra'&&scene==='crane'
      const road=mode==='yard'&&yard.step==='road'
      if(!road&&!crane)arrows.push(['Shift','Sakte'])
      return [arrows,[['w',crane?'Løft':'Gass'],['s',crane?'Senk':road?'Brems':'Rygg'],menu]]
    }
    return [mode==='extra'&&scene==='sofa'||mode==='game'&&m.drive?arrows:[],working()?[['b','Bann'],menu]:[menu]]
  }
  function render(){
    requestAnimationFrame(render)
    if(!enabled)return
    const layout=controls()
    const id=JSON.stringify(layout)
    if(previous===id)return
    previous=id
    reset()
    document.body.classList.toggle('start',mode==='setup')
    pads.forEach((pad,i)=>{
      pad.classList.toggle('digits',layout[i].length>=6)
      pad.replaceChildren()
      for(const [key,label] of layout[i]){
        if(key==='code'){
          const input=document.createElement('input')
          input.type='password'
          input.placeholder=label
          input.maxLength=24
          input.onkeydown=e=>e.stopPropagation()
          input.oninput=()=>{if(adminEntry)adminEntry.code=input.value}
          pad.append(input)
          continue
        }
        const button=document.createElement('button')
        button.dataset.key=key
        button.textContent=label
        if(key==='a'||key==='d')button.className='arrow'
        if(key==='e'||key==='w')button.className='action'
        pad.append(button)
      }
    })
  }
  render()
})()
