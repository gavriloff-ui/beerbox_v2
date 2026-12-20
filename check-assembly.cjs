const fs=require('fs'),T=require('./three.min.js'),vm=require('vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('stack.html','utf8')
function element(){return {classList:{add(){},remove(){},toggle(){}},click(){this.onclick()},getContext:()=>new Proxy({},{get:()=>()=>{}}),children:[],append(a){this.children.push(a)},querySelector:element,setAttribute(){},offsetHeight:320}}
let callback
let u={THREE:{...T,WebGLRenderer:class{constructor(){return {domElement:{},render(s,c){s.updateMatrixWorld();c.updateMatrixWorld()},setSize(){},setPixelRatio(){}}}}},document:{body:element(),createElement:element,querySelector:element},window:{addEventListener(){},matchMedia:()=>({matches:false})},innerWidth:1280,innerHeight:900,devicePixelRatio:1,console,requestAnimationFrame:f=>{callback=f;return 1},cancelAnimationFrame:()=>callback=null}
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
