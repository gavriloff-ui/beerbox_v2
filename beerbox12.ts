const cell=100, bottleHeight=350, t=6
const pitch=cell+t,L=4*pitch+t,W=3*pitch+t,H=bottleHeight+20,top=30+H
const p=(name,x,y,z,l,w,h)=>solid.box({body_name:name,corner:[x,y,z],length:l,width:w,height:h})
function cut(name,x,y,z,length,width,height){
 solid.box({operation:"cut",targets:[name],corner:[x,y,z],length,width,height})
}
for(let i=0;i<2;i++){
 p("Floor"+i,0,0,18+i*t,L,W,t)
 for(let j=0;j<2;j++)for(let k=0;k<3;k++)
  p("Pad"+i+j+k,i*(L-48),j*(W-36),k*t,48,36,t)
 const side="Long"+i,end="Short"+i,x=i*(L-t),y=i*(W-t)
 p(side,0,y,30,L,t,H)
 p(end,x,t,30,t,W-12,H)
 for(let j=0;j<2;j++){
  cut(side,j?L-49:-1,y-1,top-19,50,8,20)
  cut(end,x-1,j?W-37:5,top-19,8,32,20)
 }
 const grip="Grip"+i,gx=i?L:-6
 p(grip,gx,W/2-84,top-96,6,168,84)
 for(const name of [end,grip]){
  const start=(name===end?x:gx)-1
  cut(name,start,W/2-42,top-72,8,84,36)
  for(const delta of [-42,42])solid.cylinder({operation:"cut",targets:[name],base:[start,W/2+delta,top-54],axis:[1,0,0],radius:18,height:8})
 }
 for(let j=0;j<4;j++)p("Crossbar"+i+j,t+j*pitch,(i+1)*pitch,30,cell,t,165)
}
for(let i=1;i<=3;i++)p("Partition"+i,i*pitch,t,30,t,W-12,165)
expect({bodies:31})
