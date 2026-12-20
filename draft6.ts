const p=(name,x,y,z,l,w,h)=>solid.box({body_name:name,corner:[x,y,z],length:l,width:w,height:h});
p("Base",0,0,6,324,218,6)
p("Foot",7,7,0,310,204,6)
for(let i=0;i<2;i++){
p("Side"+i,0,i*212,12,324,6,370)
p("End"+i,i*318,6,12,6,206,370)
p("Divider"+i,106+i*106,6,12,6,206,165)
}
for(let i=0;i<3;i++)p("Cross"+i,6+i*106,106,12,100,6,165)
expect({bodies:11})
