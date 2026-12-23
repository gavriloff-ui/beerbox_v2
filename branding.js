if(typeof Image!=='undefined') (()=>{
 const source=new Image()
 const crops=[
  [26,60,480,382,'Циркуль'],[531,154,478,232,'Табличка'],
  [1060,53,420,426,'Клеймо'],[47,561,388,438,'Вензель'],
  [460,545,517,458,'Хмель'],[925,677,594,155,'Чертёж']
 ]
 const key='beerbox.engraving.v8'
 const defaults=()=>({id:-1,size:85,x:0,y:0,text:''})
 const settings=[defaults(),defaults()]
 let active=0,previous
 const plane=new T.PlaneGeometry(1,1)
 function ink(canvas){
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 }
 function restore(){
  try{
   const data=JSON.parse(localStorage.getItem(key))
   if(!data)return
   for(const i of [0,1]){
    const s=data.settings[i]
    if(!s)continue
    for(const [k,min,max] of [['id',-1,5],['size',20,100],['x',-100,100],['y',-100,100]]){
     if(Number.isInteger(s[k])&&s[k]>=min&&s[k]<=max)settings[i][k]=s[k]
    }
    if(typeof s.text==='string')settings[i].text=s.text.slice(0,48)
   }
   serialB.checked=data.serial===true
   if(Number.isInteger(data.burn))burn.value=data.burn
   active=data.active===1?1:0
  }catch{}
 }
 function save(){
  try{
   localStorage.setItem(key,JSON.stringify({settings,serial:serialB.checked,burn:+burn.value,active}))
   saveNote.textContent='Сохранено в этом браузере'
  }catch{saveNote.textContent='Хранение отключено. Изменения действуют до перезагрузки.'}
 }
 // Shared paths for the canvas and SVG. Units are millimetres, origin at panel top left.
 function lettering(text,x,y,maxWidth,em){
  const glyphs=Array.from(text,ch=>engravingGlyphs[ch]||engravingGlyphs['?'])
  const width=glyphs.reduce((sum,g)=>sum+g[0],0)
  const k=Math.min(em/2048,maxWidth/width)
  let left=x-width*k/2
  return glyphs.map(([advance,path])=>{
   const item={path,left,base:y+650*k,k}
   left+=advance*k
   return item
  })
 }
 function layout(i,n){
  const s=settings[i],width=i?324:430,W=width-36
  const text=s.text.trim(),paths=[]
  let low=171,high=i?291:299,logo=null
  if(serialB.checked){
   paths.push(...lettering('№ 00'+(n+1),width/2,394-178,60,12))
   low=190
  }
  if(text){
   const center=s.id<0?(low+high)/2:low+12
   paths.push(...lettering(text,width/2,394-center,W-6,16))
   low+=26
  }
  if(s.id>=0){
   const ratio=crops[s.id][2]/crops[s.id][3]
   const h=Math.min(high-low,W/ratio)*s.size/100,w=h*ratio
   const dx=(W-w)*s.x/200,dy=(high-low-h)*s.y/200
   logo={w,h,dx,dy,x:(width-w)/2+dx,y:394-(low+high+h)/2-dy}
  }
  return {paths,width,logo}
 }
 const materials=[]
 function paint(face,paths){
  face.label.visible=paths.length>0
  const stamp=JSON.stringify(paths)
  if(!paths.length||face.stamp===stamp)return
  face.stamp=stamp
  const map=face.label.material.map,c=map.image,ctx=c.getContext('2d')
  ctx.clearRect(0,0,c.width,c.height)
  ctx.fillStyle='#321707'
  for(const {path,left,base,k} of paths){
   ctx.setTransform(4*k,0,0,-4*k,left*4,(base-90)*4)
   ctx.fill(new Path2D(path))
  }
  ctx.resetTransform()
  map.needsUpdate=true
 }
 function download(){
  const n=+boxNumber.value,{paths,width,logo}=layout(active,n)
  const parts=['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+width+'mm" height="394mm" viewBox="0 0 '+width+' 394">']
  if(logo){
   const {x,y,w,h}=logo
   const img=materials[settings[active].id].map.image.toDataURL()
   parts.push(`<image x="${x}" y="${y}" width="${w}" height="${h}" xlink:href="${img}"/>`)
  }
  for(const {path,left,base,k} of paths){
   if(path)parts.push(`<path transform="translate(${left} ${base}) scale(${k} ${-k})" d="${path}"/>`)
  }
  parts.push('</svg>')
  const link=document.createElement('a')
  link.download='beerbox-'+(active?'end':'side')+'-00'+(n+1)+'.svg'
  link.href=URL.createObjectURL(new Blob([parts.join('\n')],{type:'image/svg+xml'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 // Local horizontal axis is reversed on the rear and right-hand faces.
 function place(face,obj,x,y,w,h){
  const {handle,side}=face
  const depth=side*(3+.12)
  obj.rotation.y=handle?side*Math.PI/2:side===1?0:Math.PI
  obj.position.set(handle?depth-3:215+side*x,y,handle?162-side*x:3+depth)
  obj.scale.set(w,h,1)
 }
 function update(){
  const opacity=+burn.value/100
  burnOut.value=burn.value+'%'
  for(const face of surfaces){
   const {handle,logo,n}=face,i=+handle
   const plan=layout(i,n)
   paint(face,plan.paths)
   face.label.material.opacity=opacity
   logo.visible=!!plan.logo
   if(!logo.visible)continue
   const {w,h,dx,dy,y}=plan.logo
   logo.material=materials[settings[i].id]
   logo.material.opacity=opacity
   place(face,logo,dx,394-y-h/2,w,h)
   if(i===active){
    sizeOut.value=Math.round(w)+' мм'
    xOut.value=Math.round(dx)+' мм';yOut.value=Math.round(dy)+' мм'
   }
  }
  const s=settings[active]
  if(dedication.value!==s.text)dedication.value=s.text
  const unsupported=Array.from(s.text).some(ch=>!engravingGlyphs[ch])
  const empty=!s.text.trim()&&s.id<0&&!serialB.checked
  exportB.disabled=empty||unsupported
  exportNote.textContent=unsupported?'Замените неподдерживаемые символы (показаны знаком ?).':
   empty?'Выберите знак, введите надпись или включите номер.':
   (active?'324':'430')+' × 394 мм · '+(s.id<0?'Контуры без шрифтов':'Знак в PNG, текст в контурах')
  save()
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
    d[i]=50;d[i+1]=23;d[i+2]=7
   }
   ctx.putImageData(pixels,0,0)
   materials.push(ink(c))
   const btn=document.createElement('button')
   btn.append(c,'0'+(id+1));btn.title=name;btn.setAttribute('aria-label',(id+1)+' · '+name)
   btn.onclick=()=>select(id);marks.append(btn)
  })
  for(const f of surfaces){
   f.logo=mesh(f.o,plane,materials[0],0,0,0)
   const canvas=document.createElement('canvas'),width=f.handle?324:430
   canvas.width=width*4;canvas.height=140*4
   f.label=mesh(f.o,plane,ink(canvas),0,0,0)
   place(f,f.label,0,234,width,140)
   f.logo.visible=f.label.visible=false
  }
  restore()
  update()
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
  front();update()
 }
 brandClose.onclick=close
 longBtn.onclick=()=>{active=0;front();update()}
 endBtn.onclick=()=>{active=1;front();update()}
 straight.onclick=front
 angleB.onclick=()=>{a=.77;b=.21;zoom=.79;draw()}
 blank.onclick=()=>select(-1)
 clearB.onclick=()=>{settings.forEach(s=>Object.assign(s,defaults()));burn.value=80;serialB.checked=false;update()}
 dedication.oninput=()=>{settings[active].text=dedication.value;update()}
 burn.oninput=update
 exportB.onclick=download
 serialB.onchange=update
 window.addEventListener('keydown',e=>{
  if(!ready||brandPanel.hidden||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.target!==dedication&&/^[1-6]$/.test(e.key))select(+e.key-1)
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
