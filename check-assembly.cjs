const fs=require('fs'),T=require('./three.min.js'),vm=require('vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('stack.html','utf8')
function element(){return {classList:{add(){},remove(){},toggle(){}},click(){this.onclick()},getContext:()=>new Proxy({},{get:()=>()=>{}}),children:[],append(a){this.children.push(a)},querySelector:element,setAttribute(){},offsetHeight:320}}
let callback
let u={THREE:{...T,WebGLRenderer:class{constructor(){return {domElement:{},render(s,c){s.updateMatrixWorld();c.updateMatrixWorld()},setSize(){},setPixelRatio(){},getPixelRatio(){return 1}}}}},document:{body:element(),createElement:element,querySelector:element},window:{addEventListener(){},matchMedia:()=>({matches:false})},innerWidth:1280,innerHeight:900,devicePixelRatio:1,console,requestAnimationFrame:f=>{callback=f;return 1},cancelAnimationFrame:()=>callback=null}
for(let [,id] of html.matchAll(/ id="?([a-zA-Z]+)/g))u[id]=element()
u.spread.value=85;u.showGlue.checked=true
vm.createContext(u)
for(let [,file,src] of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
 if(file!=='three.min.js')vm.runInContext(file?fs.readFileSync(file,'utf8'):src,u)
}
vm.runInContext('Object.assign(this,{pieces,stages,crates,seams,build,goStep,C,draw})',u)
assert.equal(new Set(u.stages.flatMap(s=>s[1])).size,33)
assert.equal(u.stages.flatMap(s=>s[1]).length,33)
for(const [w,h] of [[1280,900],[390,844],[900,550]]){
 u.innerWidth=w;u.innerHeight=h
 u.buildBtn.click()
 for(let n=0;n<13;n++){
  if(n)u.nextStage.click()
  assert.equal(u.pieces.filter(o=>o.visible).length,u.stages.slice(0,n+1).flatMap(s=>s[1]).length)
  if(n&&n!==12){
   assert(u.seams.children.length&&u.seams.visible)
   callback(0);callback(1700);callback(3000);assert.equal(Number(u.travel.value),100)
   u.replay.click()
  }
  for(const progress of [0,50,100]){
   u.travel.value=progress;u.travel.oninput()
   for(const [i,o] of u.pieces.entries())if(o.visible){
    if(progress===100)assert(o.position.equals(u.crates[0].children[i].position))
    const b=new T.Box3().setFromObject(o).applyMatrix4(u.C.matrixWorldInverse).applyMatrix4(u.C.projectionMatrix)
    if(b.min.x< -1.001||b.max.x>1-2*(w>820?380:0)/w+.001||b.min.y< -1+2*(w<=820?320:0)/h-.001||b.max.y>1.001)throw Error([w,h,n,i,progress,b.min.x,b.max.x,b.min.y,b.max.y])
   }
  }
 }
 u.prevStage.click();u.leaveGuide.click();assert(!u.build.visible)
}
u.explode.click();u.gridBtn.click();u.reset.click()
console.log('Assembly checks passed')

for(const rate of [0.5,1,2]){
 u.speed.value=rate
 u.autoStart.click()
 let now=0
 const tick=ms=>{now+=ms/rate;assert(callback);callback(now)}
 tick(0)
 for(let n=0;n<12;n++){
  assert.equal(Number(u.stageMenu.value),n)
  if(!n){tick(5500);continue}
  tick(3350)
  assert.equal(Number(u.travel.value),50)
  u.autoToggle.click()
  assert.equal(callback,null)
  u.autoToggle.click()
  tick(30000)
  assert.equal(Number(u.travel.value),50)
  tick(1250)
  assert.equal(Number(u.travel.value),100)
  tick(1900)
 }
 assert.equal(callback,null)
 assert.equal(Number(u.stageMenu.value),12)
 assert(u.pieces.every((o,i)=>o.visible&&o.position.equals(u.crates[0].children[i].position)))
 u.autoToggle.click();tick(0);tick(5500)
 u.restartAuto.click();tick(0)
 assert.equal(Number(u.stageMenu.value),0)
 u.travel.oninput();assert.equal(callback,null)
 u.autoToggle.click();u.leaveGuide.click();assert.equal(callback,null)
}
console.log('Autoplay checks passed')

// Sample each orbit, including the two changes from below to above the box.
for(const [width,height] of [[1280,900],[390,844]]){
 u.innerWidth=width;u.innerHeight=height;u.speed.value=1
 u.autoStart.click()
 let ms=0
 const advance=dt=>{ms+=dt;callback(ms)}
 advance(0)
 for(let n=0;n<12;n++){
  advance(n===0?3600:4600)
  const start=u.C.position.clone()
  for(let i=1;i<=38;i++){
   const prev=u.C.position.clone()
   advance(50)
   const movement=prev.distanceTo(u.C.position)
   assert(movement<230,'unexpected camera jump '+n+' '+movement)
   if(i===19){
    assert(start.distanceTo(u.C.position)>100)
    const mid=u.C.position.clone()
    u.autoToggle.click();assert.equal(callback,null)
    u.autoToggle.click();advance(30000)
    assert(mid.distanceTo(u.C.position)<1e-6)
   }
   for(const o of u.pieces.filter(o=>o.visible)){
    const box=new T.Box3().setFromObject(o).applyMatrix4(u.C.matrixWorldInverse).applyMatrix4(u.C.projectionMatrix)
    assert(box.min.x>=-1&&box.max.x<=1-2*(width>820?380:0)/width&&box.min.y>=-1+2*(width<=820?320:0)/height&&box.max.y<=1,'camera framing '+n+' '+i)
   }
  }
 }
 assert.equal(callback,null)
 u.leaveGuide.click()
}
console.log('Camera checks passed')
