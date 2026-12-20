const cell=100, bottleHeight=350, t=6
const pitch=cell+t,L=4*pitch+t,W=3*pitch+t,H=bottleHeight+20,top=42+H,tab=Math.min(56,cell-16)
const p=(name,x,y,z,l,w,h)=>solid.box({body_name:name,corner:[x,y,z],length:l,width:w,height:h})
function cut(name,x,y,z,length,width,height){
 solid.box({operation:"cut",targets:[name],corner:[x,y,z],length,width,height})
}
for(let i=0;i<2;i++){
 const floor="Floor"+i,z=30+i*t
 p(floor,0,0,z,L,W,t)
 for(let j=0;j<2;j++){
  p("Rail"+i+j,6,6+j*(W-42),18+i*t,L-12,30,6)
  p("Brace"+i+j,6+j*(L-42),36,18+i*t,30,W-72,6)
  for(let n=0;n<=4;n++){
   const a=n?3+(n-.5)*pitch+tab/2:-1,b=n===4?L+1:3+(n+.5)*pitch-tab/2
   cut(floor,a,j?W-6:-1,z-1,b-a,7,8)
  }
  for(let n=0;n<=3;n++){
   const a=n?3+(n-.5)*pitch+tab/2:-1,b=n===3?W+1:3+(n+.5)*pitch-tab/2
   cut(floor,j?L-6:-1,a,z-1,7,b-a,8)
  }
 }
 for(let j=0;j<2;j++)for(let k=0;k<3;k++)
  p("Pad"+i+j+k,i*(L-48),j*(W-36),k*t,48,36,t)
 const side="Long"+i,end="Short"+i,x=i*(L-t),y=i*(W-t)
 p(side,0,y,18,L,t,H+24)
 p(end,x,0,18,t,W,H+24)
 // Alternate ownership of each 6 x 6 corner below the stacking recess.
 const band=(H+5)/15
 for(let k=0;k<15;k++)for(let j=0;j<2;j++){
  const level=18+k*band
  if(k%2)cut(side,j?L-t:-1,y-1,level,t+1,8,band)
  else cut(end,x-1,j?W-t:-1,level,8,t+1,band)
 }
 for(let n=0;n<4;n++)cut(side,3+(n+.5)*pitch-tab/2,y-1,30,tab,8,12)
 for(let n=0;n<3;n++)cut(end,x-1,3+(n+.5)*pitch-tab/2,30,8,tab,12)
 for(let j=0;j<2;j++){
  cut(side,j?L-49:-1,y-1,top-19,50,8,20)
  cut(end,x-1,j?W-37:-1,top-19,8,38,20)
 }
 const grip="Grip"+i,gx=i?L:-6
 p(grip,gx,W/2-84,top-96,6,168,84)
 for(const name of [end,grip]){
  const start=(name===end?x:gx)-1
  cut(name,start,W/2-42,top-72,8,84,36)
  for(const delta of [-42,42])solid.cylinder({operation:"cut",targets:[name],base:[start,W/2+delta,top-54],axis:[1,0,0],radius:18,height:8})
 }
 // Mortises aligned with the two tabs at each end of a divider.
 for(const z of [67,152]){
  for(let n=1;n<=3;n++)cut(side,n*pitch,y-1,z,t,8,30)
  for(let n=1;n<=2;n++)cut(end,x-1,n*pitch,z,8,t,30)
 }
}
for(const along of [true,false]){
 const span=along?L:W
 for(let n=1;n<=(along?2:3);n++){
  const name=(along?"Row":"Column")+n,pos=n*pitch
  p(name,along?0:pos,along?pos:0,42,along?span:t,along?t:span,165)
  function notch(a,z,w,h){
   if(along)cut(name,a,pos-1,z,w,8,h)
   else cut(name,pos-1,a,z,8,w,h)
  }
  for(const a of [-1,span-t]){
   notch(a,41,7,26)
   notch(a,97,7,55)
   notch(a,182,7,26)
  }
  for(let j=1;j<=(along?3:2);j++)notch(j*pitch,along?124.5:41,t,83.5)
 }
}
const before=inspect.measure({}).bodies
// Kolos: XZ sketch coordinates are (X,-Z); positive extrusion runs along Y.
// Each grain uses the same 40 points as stack.html and laser.py.
for(const z of [102,top-65]){
 const targets=z===102?["Long0","Row1","Row2","Long1"]:["Long0","Long1"]
 for(let j=0;j<4;j++){
  const center=3+(j+.5)*pitch
  sketch.create({plane:"XZ",offset:-1,name:"Kolos_"+z+"_"+j})
  for(const sign of [-1,1])for(const dx of [-22,0,22]){
   const angle=sign*.59,points=[]
   for(let k=0;k<40;k++){
    const a=2*Math.PI*k/40,u=10*Math.cos(a),v=3.8*Math.sin(a)
    const x=center+dx+u*Math.cos(angle)-v*Math.sin(angle)
    const height=z+sign*12+u*Math.sin(angle)+v*Math.cos(angle)
    points.push([x,-height])
   }
   sketch.line({points,closed:true})
  }
  sketch.finish({})
  solid.extrude({operation:"cut",targets,distance:W+2})
 }
}
expect({bodies:33})
// Area of a 40-sided polygon inscribed in the 20 x 7.6 mm ellipse.
const grainArea=20*10*3.8*Math.sin(2*Math.PI/40)
for(const part of inspect.measure({}).bodies){
 const original=before.find(b=>b.name===part.name)
 const count=["Long0","Long1"].includes(part.name)?48:["Row1","Row2"].includes(part.name)?24:0
 const removed=original.volume_mm3-part.volume_mm3
 check(part.closed && Math.abs(removed-count*grainArea*t)<0.1,"Ventilation: "+part.name)
}
