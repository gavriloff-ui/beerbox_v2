// A separate set of meshes keeps the exploded view and the assembly independent.
const build=add(S,new T.Group(),-215,0,-162)
build.visible=false
const pieces=assembly.children.map(o=>{const copy=o.clone();build.add(copy);return copy})
const seams=add(build,new T.Group()),bond=new T.MeshBasicMaterial({color:0x009b85})
const stages=[
 ['Подготовка дна',[5],0,'Проверьте комплект из 33 деталей. Сначала пройдите сборку насухо, проверьте посадку и разметьте верх. Затем разберите и повторите с клеем.','Положите верхний слой дна лицом вниз на ровную поверхность. В модели смотрим снизу.'],
 ['Склейка дна',[0],-90,'Совместите шипы двух листов C. Прижмите между ровными щитами через прокладки, удалите выдавленный клей.','Нанесите тонкий равномерный слой на сопрягаемую плоскость, включая шипы. Выдержите под прижимом по инструкции клея.'],
 ['Первый слой рамки',[6,7,8,9],-90,'Отступите 6 мм от габарита дна. Положите две длинные планки вдоль длинных краёв, короткие между ними. Проверьте угол 90°.','Промажьте плоскости прилегания к дну и торцы коротких планок. Оставьте шипы свободными.'],
 ['Второй слой рамки',[1,2,3,4],-90,'Совместите планки с первым слоем. Прижмите рамку по всему периметру. После отверждения переверните дно рамкой вниз.','Промажьте стык слоёв и торцы коротких планок. Уберите излишки до установки стенок.'],
 ['Продольные перегородки',[28,29],170,'Установите две D пазами вверх. Используйте торцы без клея как шаблон для выравнивания. Оставьте между перегородками 100 мм.','После сухой примерки нанесите клей на нижние кромки D. Не давайте клею схватиться до установки поперечин и стенок.'],
 ['Поперечные перегородки',[30,31,32],190,'Опустите три E пазами вниз, совместив все шесть пересечений. Верхние кромки должны быть на одном уровне.','Промажьте контактные грани встречных пазов и нижние кромки E. Проверьте все 12 ячеек.'],
 ['Торцы с ручками',[23,26],0,'Наденьте торцы B с двух сторон горизонтально. Совместите пазы с шипами дна и перегородок D, прижмите к рамке.','Тонко промажьте боковые грани шипов и участки рамки под торцами. Угловые гребёнки пока оставьте доступными.'],
 ['Длинные стенки',[22,25],0,'По очереди подайте стенки A к корпусу. Совместите гребёнки, шипы дна и E. Проверьте диагонали и равномерно стяните корпус.','Промажьте контактные грани гребёнок и шипов, а также рамку. Работайте в пределах открытого времени клея. Дайте корпусу отвердеть.'],
 ['Накладки ручек',[24,27],0,'Снаружи совместите прорези накладок H и торцов. От верхней кромки до накладки 12 мм. Прижмите через ровные прокладки.','Промажьте плоскость вокруг проёма каждой ручки. После отверждения уберите острые кромки.'],
 ['Основания ножек',[12,15,18,21],-78,'Переверните корпус. Совместите четыре детали J с наружными углами. Сторона 48 мм идёт вдоль длинной стенки.','Промажьте площадь опоры каждой ножки на рамке и нижних кромках стенок.'],
 ['Средний слой ножек',[11,14,17,20],-78,'Положите ещё четыре J точно поверх первых. Проверьте совпадение всех четырёх кромок каждого слоя.','Распределите клей по всей плоскости стыка. Удалите потёки с боковых граней.'],
 ['Последний слой ножек',[10,13,16,19],-78,'Добавьте последние четыре J. Высота каждой ножки 18 мм. Прижмите все четыре стопки через ровные прокладки.','Промажьте плоскости предыдущего слоя. Не ставьте ящик на ножки до отверждения клея.'],
 ['Проверка ящика',[],0,'Проверьте диагонали, ровность опоры и отсутствие люфта. Примерьте второй пустой ящик. Убедитесь, что дно опирается на стенки, а ножки свободно входят в пазы.','После полного отверждения проверьте изделие с небьющимся балластом на уровне пола. Грузоподъёмность не подтверждена испытаниями.']
]
let stage=0,frame=0
stages.forEach(([title],i)=>{const option=document.createElement('option');option.textContent=(i+1)+'. '+title;option.value=i;stageMenu.append(option)})
doneBar.max=stages.length
function mark(x,y,z,w,h,d){
 mesh(seams,new T.BoxGeometry(w,h,d),bond,x+w/2,y+h/2,z+d/2)
}
function glueMap(){
 for(const o of [...seams.children]){seams.remove(o);o.geometry.dispose()}
 if(stage===1){
  mark(6,35.6,6,418,.5,312)
  for(const z of [0,318])for(let i=0;i<4;i++)mark(28+i*106,35.6,z,56,.5,6)
  for(const x of [0,424])for(let i=0;i<3;i++)mark(x,35.6,28+i*106,6,.5,56)
 }
 if(stage===2||stage===3){
  const y=stage===2?29.6:23.6
  for(const z of [6,288])mark(6,y,z,418,.5,30)
  for(const x of [6,394])mark(x,y,36,30,.5,252)
 }
 if(stage===4)for(let z of [106,212])mark(6,42,z,418,1,6)
 if(stage===5)for(let x of [106,212,318]){
  mark(x,42,6,6,1,312)
  for(let z of [106,212])for(let d of [-.6,5.9])mark(x+d,124.5,z,.7,82.5,6)
 }
 if(stage===6)for(let x of [0,424]){
  mark(x?424:5.5,18,6,.5,12,312)
  for(let z of [28,134,240])mark(x,29.7,z,6,12.6,56)
  for(let z of [106,212])for(let y of [67,152])mark(x,y,z-.3,6,30,6.6)
 }
 if(stage===7)for(let z of [0,318]){
  mark(6,18,z?318:5.5,418,12,.5)
  for(let x of [28,134,240,346])mark(x,29.7,z,56,12.6,6)
  for(let x of [106,212,318])for(let y of [67,152])mark(x-.3,y,z,6.6,30,6)
  for(let x of [0,424])for(let k=0;k<15;k++)mark(x,18+k*25,k%2?z:(z?318:5.5),6,25,k%2?6:.5)
 }
 if(stage===8)for(let x of [-.5,430]){
  for(let y of [316,376])mark(x,y,78,.5,24,168)
  for(let z of [78,222])mark(x,340,z,.5,36,24)
 }
 if(stage>=9&&stage<=11)for(let x of [0,382])for(let z of [0,288])mark(x,17.5-6*(stage-9),z,48,.5,36)
}
function positionStep(){
 const t=Number(travel.value)/100
 for(const [i,o] of pieces.entries()){
  const p=assembly.children[i].userData.p
  o.position.copy(p)
  if(!stages[stage][1].includes(i))continue
  if(stage===6||stage===8)o.position.x+=(i<25?-1:1)*105*(1-t)
  else if(stage===7){
   const fraction=Math.max(0,Math.min(1,2*t-(i===22?0:1)))
   o.position.z+=(i===22?-1:1)*110*(1-fraction)
  }
  else o.position.y+=stages[stage][2]*(1-t)
 }
 seams.visible=showGlue.checked&&t<.98
}
// One animation loop owns both the motion and the hold between stages.
let playback='idle',elapsed=0,lastTime=null
function setPlayback(state){
 cancelAnimationFrame(frame)
 playback=state;lastTime=null
 autoToggle.textContent={idle:'▶ Автосборка',playing:'Ⅱ Пауза',paused:'▶ Продолжить',finished:'▶ Ещё раз'}[state]
 if(state==='playing')frame=requestAnimationFrame(autoFrame)
}
// Orbit around the assembled parts after seating them, before introducing the next set.
// Azimuth, elevation, focus height and visible spans in mm.
const shots=[
 [.34,-.88,20,730,670],[.62,-.70,10,730,670],
 [.92,-.80,10,730,670],[.58,-.91,10,730,670],
 [.35,.76,168,730,670],[.72,.69,168,730,670],
 [1.12,.38,210,940,855],[.42,.41,210,940,855],
 [1.15,.31,210,940,855],[.92,-.72,150,760,875],
 [.63,-.88,150,760,875],[.35,-.73,150,760,875],
 [.74,.45,206,740,800]
]
let focusY=20,spanX=730,spanY=670,flight=null
function orbit(t){
 if(!flight)flight=[a,b,focusY,spanX,spanY,zoom]
 const [az,el,y,w,h]=shots[stage+1]
 const delta=az-flight[0]
 const target=[flight[0]+Math.atan2(Math.sin(delta),Math.cos(delta)),el,y,w,h,1]
 const ease=t*t*t*(10+t*(-15+6*t))
 ;[a,b,focusY,spanX,spanY,zoom]=flight.map((v,i)=>v+(target[i]-v)*ease)
 // Pull back a little while crossing the plane of the base.
 zoom/=1+.075*Math.sin(Math.PI*ease)
 draw()
}
function takeCamera(){
 if(build.visible&&flight&&playback==='playing')setPlayback('paused')
 if(flight){flight=null;elapsed=stage===0?3600:4600}
}
function autoFrame(now){
 if(playback!=='playing')return
 if(lastTime!==null)elapsed+=(now-lastTime)*(Number(speed.value)||1)
 lastTime=now
 const duration=stage===0?5500:6500
 if(elapsed>=duration){
  elapsed=0
  goStep(stage+1,true)
  if(stage===stages.length-1){setPlayback('finished');return}
 }else if(elapsed>=duration-1900&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  if(stage)travel.value=100
  orbit((elapsed-duration+1900)/1900)
 }else if(stage){
  const t=Math.max(0,Math.min(1,(elapsed-2100)/2500))
  const value=Math.round(100*t*t*(3-2*t))
  if(Number(travel.value)!==value){travel.value=value;draw()}
 }
 frame=requestAnimationFrame(autoFrame)
}
function startAuto(){
 if(!build.visible)buildBtn.click()
 elapsed=0;goStep(0,true);setPlayback('playing')
}
autoStart.onclick=restartAuto.onclick=startAuto
autoToggle.onclick=()=>{
 if(playback==='playing')setPlayback('paused')
 else if(playback==='paused')setPlayback('playing')
 else startAuto()
}
window.addEventListener('visibilitychange',()=>{
 if(document.hidden&&playback==='playing')setPlayback('paused')
})
function animateStep(){
 cancelAnimationFrame(frame)
 travel.value=0;draw()
 let start
 function tick(now){
  if(start===undefined)start=now
  const t=Math.max(0,Math.min(1,(now-start-850)/1750))
  travel.value=Math.round(100*t*t*(3-2*t));draw()
  if(t<1)frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
function stepCamera(){
 flight=null
 ;[a,b,focusY,spanX,spanY]=shots[stage]
 zoom=1;draw()
}
function goStep(n,automatic=false){
 if(!automatic)setPlayback("idle")
 stage=n
 const [title,ids,workOffset,work,join]=stages[n]
 stageMenu.value=n;counter.textContent='ШАГ '+(n+1)+' / '+stages.length;doneBar.value=n+1
 const used=stages.slice(0,n+1).flatMap(s=>s[1])
 pieces.forEach((o,i)=>{o.visible=used.includes(i);o.material=ids.includes(i)?highlight:wood})
 const list=[...new Set(ids.map(i=>codes[i]))].map(c=>c+' × '+ids.filter(i=>codes[i]===c).length)
 pieceList.textContent=(list.length?list.join(' · ')+'   |   ':'')+used.length+' из 33 деталей'
 workText.textContent=work;joinText.textContent=join
 prevStage.disabled=!n;nextStage.textContent=n===12?'Готово':'Далее →'
 guide.querySelector('.slideRow').hidden=!n||n===12
 guide.querySelector('label').hidden=!n||n===12
 guide.scrollTop=0;glueMap();travel.value=0;stepCamera()
 if(!automatic&&n&&n!==12&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)animateStep()
}
buildBtn.onclick=()=>{
 reset.click();build.visible=true;guide.hidden=false;document.body.classList.add('guided');goStep(0)
}
leaveGuide.onclick=()=>{
 setPlayback("idle");build.visible=false;guide.hidden=true;document.body.classList.remove('guided');reset.click()
}
prevStage.onclick=()=>goStep(Math.max(0,stage-1))
nextStage.onclick=()=>stage===12?leaveGuide.click():goStep(stage+1)
stageMenu.onchange=()=>goStep(Number(stageMenu.value))
travel.oninput=()=>{flight=null;setPlayback("idle");draw()}
seat.onclick=()=>{travel.value=100;travel.oninput()}
showGlue.onchange=()=>{if(playback==='playing'||playback==='paused'){draw();return}if(showGlue.checked){travel.value=0;travel.oninput()}else draw()}
replay.onclick=()=>{flight=null;setPlayback("idle");animateStep()};homeCam.onclick=()=>{takeCamera();stepCamera()}
window.addEventListener('keydown',e=>{
 if(!build.visible||e.target===speed||e.target===stageMenu||e.target===travel)return
 if(e.key==='ArrowRight')nextStage.click()
 if(e.key==='ArrowLeft')prevStage.click()
 if(e.key==='Escape')leaveGuide.click()
})
