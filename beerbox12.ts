const cell=100, bottleHeight=350, t=6
const pitch=cell+t,L=4*pitch+t,W=3*pitch+t,H=bottleHeight+14+t
const p=(name,x,y,z,l,w,h)=>solid.box({body_name:name,corner:[x,y,z],length:l,width:w,height:h});
p("Base",0,0,t,L,W,t)
p("Foot",t+1,t+1,0,L-2*t-2,W-2*t-2,t)
for(let i=0;i<2;i++){
p("Side"+i,0,i*(W-t),2*t,L,t,H)
p("End"+i,i*(L-t),t,2*t,t,W-2*t,H)
for(let j=0;j<4;j++)p("Cross"+i+"_"+j,t+j*pitch,(i+1)*pitch,2*t,cell,t,165)
}
for(let i=1;i<=3;i++)p("Divider"+i,i*pitch,t,2*t,t,W-2*t,165)
expect({bodies:17})
