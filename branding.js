if(typeof Image!=='undefined') (()=>{
 const source=new Image()
 const crops=[
  [26,60,480,382,'Циркуль'],[531,154,478,232,'Табличка'],
  [1060,53,420,426,'Клеймо'],[47,561,388,438,'Вензель'],
  [460,545,517,458,'Хмель'],[925,677,594,155,'Чертёж']
 ]
 const settings=[0,1].map(()=>({id:-1,size:85,x:0,y:0}))
 let active=0,previous,firstVisit=true
 const plane=new T.PlaneGeometry(1,1)
 function ink(canvas){
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 }
 const numbers=crates.map((_,i)=>{
  const c=document.createElement('canvas')
  c.width=480;c.height=100
  const ctx=c.getContext('2d')
  ctx.fillStyle='#552a10';ctx.font='bold 86px monospace';ctx.textAlign='center'
  ctx.fillText('№ 00'+(i+1),240,82)
  return ink(c)
 })
 const materials=[]
 // Local horizontal axis is reversed on the rear and right-hand faces.
 function place(face,obj,x,y,w,h){
  const {handle,side}=face
  const depth=side*(3+.12)
  obj.rotation.y=handle?side*Math.PI/2:side===1?0:Math.PI
  obj.position.set(handle?depth-3:215+side*x,y,handle?162-side*x:3+depth)
  obj.scale.set(w,h,1)
 }
 function update(){
  for(const face of surfaces){
   const {handle,logo,serial}=face,s=settings[+handle]
   serial.visible=serialB.checked
   logo.visible=s.id>=0
   if(!logo.visible)continue
   logo.material=materials[s.id]
   const ratio=crops[s.id][2]/crops[s.id][3]
   // Millimetres above the panel base, clear of joints, slots and vents.
   const W=handle?288:394,low=serial.visible?190:171,high=handle?291:299
   const h=Math.min(high-low,W/ratio)*s.size/100,w=h*ratio
   const dx=(W-w)*s.x/200,dy=(high-low-h)*s.y/200
   place(face,logo,dx,(low+high)/2+dy,w,h)
   if(+handle===active){
    sizeOut.value=Math.round(w)+' мм'
    xOut.value=Math.round(dx)+' мм';yOut.value=Math.round(dy)+' мм'
   }
  }
  const s=settings[active]
  for(const [i,btn] of [...marks.children].entries()){
   btn.classList.toggle('on',i===s.id);btn.setAttribute('aria-pressed',i===s.id)
  }
  blank.classList.toggle('on',s.id<0)
  longBtn.classList.toggle('on',!active);endBtn.classList.toggle('on',!!active)
  for(const [input,key] of [[sizeB,'size'],[offsetX,'x'],[offsetY,'y']]){
   input.disabled=s.id<0;input.value=s[key]
   input.oninput=()=>{s[key]=+input.value;update()}
  }
  if(s.id<0)sizeOut.value=xOut.value=yOut.value='—'
  draw()
 }
 function select(id){settings[active].id=id;update()}
 function front(){a=active?Math.PI/2:0;b=0;zoom=1;draw()}
 function close(){
  brandPanel.hidden=true;document.body.classList.remove('branding')
  ;[a,b,zoom]=previous
  draw()
 }
 let ready=false
 source.onload=()=>{
  try{
  crops.forEach(([x,y,w,h,name],id)=>{
   const c=document.createElement('canvas')
   c.width=w;c.height=h
   const ctx=c.getContext('2d')
   ctx.drawImage(source,x,y,w,h,0,0,w,h)
   const pixels=ctx.getImageData(0,0,w,h),d=pixels.data
   for(let i=0;i<d.length;i+=4){
    d[i+3]=Math.max(0,240-d[i])*255/240
    d[i]=78;d[i+1]=39;d[i+2]=13
   }
   ctx.putImageData(pixels,0,0)
   materials.push(ink(c))
   const btn=document.createElement('button')
   btn.append(c,'0'+(id+1));btn.title=name;btn.setAttribute('aria-label',(id+1)+' · '+name)
   btn.onclick=()=>select(id);marks.append(btn)
  })
  for(const f of surfaces){
   f.logo=mesh(f.o,plane,materials[0],0,0,0)
   f.serial=mesh(f.o,plane,numbers[f.n],0,0,0)
   place(f,f.serial,0,178,58,12)
   f.logo.visible=f.serial.visible=false
  }
  ready=true
  brandBtn.onclick=openPanel
  if(brandWait.open){
   brandWait.close()
   openPanel()
  }
  }catch(error){console.error(error);brandError()}

 }
 function openPanel(){
  previous=[a,b,zoom]
  view(true);brandPanel.hidden=false;document.body.classList.add('branding')
  if(firstVisit){settings[active].id=0;firstVisit=false}
  front();update()
 }
 brandClose.onclick=close
 longBtn.onclick=()=>{active=0;front();update()}
 endBtn.onclick=()=>{active=1;front();update()}
 straight.onclick=front
 angleB.onclick=()=>{a=.77;b=.21;zoom=.79;draw()}
 blank.onclick=()=>select(-1)
 clearB.onclick=()=>{settings.forEach(s=>s.id=-1);serialB.checked=false;update()}
 serialB.onchange=update
 window.addEventListener('keydown',e=>{
  if(!ready||brandPanel.hidden||e.ctrlKey||e.altKey||e.metaKey)return
  if(/^[1-6]$/.test(e.key))select(+e.key-1)
  if(e.key==='Escape')close()
 })
 function loadEmbedded(){
  source.onerror=brandError
  const fallback=document.createElement('script')
  fallback.src='branding/sheet.js'
  fallback.onerror=brandError
  fallback.onload=()=>{
   if(typeof brandSheet==='string')source.src=brandSheet
   else brandError()
  }
  document.head.append(fallback)
 }
 brandRetry.onclick=()=>{
  brandFailed=false
  brandRetry.hidden=true
  brandStatus.textContent='Загружаем эскизы…'
  loadEmbedded()
 }
 if(location.hash==='#branding'&&!brandWait.open)brandBtn.click()
 window.brandStarted=true
 if(location.protocol==='file:')loadEmbedded()
 else{
  source.onerror=loadEmbedded
  source.src='branding/zamysel.png'
 }
})()
