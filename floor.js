const canvas=document.querySelector('#floor'),g=canvas.getContext('2d');
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,prev=0;
const px=(x,y,z=0)=>[500+x*90-y*64,315+x*23+y*49-z];
function poly(points,col,stroke){
 g.beginPath();points.forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=col;g.fill();
 if(stroke){g.strokeStyle=stroke;g.stroke()}
}
function ln(p,q,c,l=1){g.beginPath();g.moveTo(...p);g.lineTo(...q);g.strokeStyle=c;g.lineWidth=l;g.stroke();g.lineWidth=1}
function wash(x,y,w,h,c,v){
 g.save();g.translate(x,y);g.scale(w,h);let fill=g.createRadialGradient(0,0,0,0,0,1);
 fill.addColorStop(0,c);fill.addColorStop(1,c+'00');g.fillStyle=fill;g.globalAlpha=v;g.fillRect(-1,-1,2,2);g.restore()
}
function rack(x,y,id,v,now,focus){
 const hot=v!==null&&v>=80, color=v===null?'#a3a5ba':hot?'#ff7343':'#50dbed';
 const pt=(a,b,z)=>px(x+a,y+b,z),a=.444,b=.53,h=112;
 const grad=g.createLinearGradient(...pt(-a,b,90),...pt(a,b,10));grad.addColorStop(0,hot?'#732c22':'#153446');grad.addColorStop(1,'#05101a');
 poly([pt(-a,b,0),pt(a,b,0),pt(a,b,h),pt(-a,b,h)],grad,'#517082');
 poly([pt(a,-b,0),pt(a,b,0),pt(a,b,h),pt(a,-b,h)],hot?'#422327':'#0a1a27','#344a59');
 for(let i=0;i<10;i++){
 let z=8+i*9;ln(pt(-.395,b,z),pt(.39,b,z),'#030c13',6);ln(pt(-.37,b,z+2),pt(.34,b,z+2),'#315064',1);
 for(let j=0;j<4;j++){let off=-.345+.14*j;ln(pt(off,b,z),pt(off+.09,b,z),'#1c3543',3)}
 if((i+id)%3||Math.sin(now*3+i+id)>0)ln(pt(.28,b,z),pt(.32,b,z),color,2)
 }
 for(let j=0;j<8;j++)ln(pt(a,-.36+j*.095,14),pt(a,-.36+j*.095,88),'#1c3142',1.5);
 poly([pt(-a,-b,h),pt(a,-b,h),pt(a,b,h),pt(-a,b,h)],v===null?'#3e4858':hot?'#97432f':'#22546a',color+'9a');
 for(let j=0;j<7;j++)ln(pt(-.32,-.38+j*.118,h),pt(.30,-.38+j*.118,h),'#06142270',3);
 g.save();g.shadowColor=color;g.shadowBlur=hot?17:9;ln(pt(-.39,b,101),pt(.39,b,101),color,5);ln(pt(a,b,101),pt(a,-.47,101),color,3);g.restore();
 const [xx,yy]=pt(0,0,h);
 if(hot||focus){wash(xx,yy,110,85,color,.22);wash(xx,yy+85,85,110,color,.16)}
 g.save();g.translate(xx,yy);g.rotate(.23);g.fillStyle='#07151e';g.fillRect(-24,-12,48,24);g.fillStyle=hot?'#ffc8a1':'#e5f8ff';g.font='bold 17px Menlo,monospace';g.textAlign='center';g.fillText((id<8?'A':'B')+'0'+(id%8+1),0,6);g.restore()
}
function draw(now=0){
 let vals=readings(current,minute);g.clearRect(0,0,1000,580);
 for(let j=-14;j<=14;j++){ln(px(-9,j/2),px(9,j/2),'#78d5f311');ln(px(j/2,-7),px(j/2,7),'#78d5f311')}
 let base=z=>[px(-4.2,-1.96,z),px(4.2,-1.96,z),px(4.2,1.96,z),px(-4.2,1.96,z)];
 poly(base(-14),'#030a10','#31627b');poly(base(-5),'#0d2533','#40839b');
 for(let j=0;j<16;j++){let pos=px(j%8-3.5,j<8?-1.12:1.12);wash(...pos,96,44,vals[j]==null?'#7a87b2':vals[j]>=80?'#ff682c':'#22cbef',.43)}
 for(let row=0;row<2;row++){
 for(let j=0;j<8;j++){let id=row*8+j;rack(j-3.5,row?1.12:-1.12,id,vals[id],now,id===inspect)}
 if(!row)for(let j=0;j<15;j++){let u=(now*.65+j*.52)%7.8-3.9;ln(px(u,0,0),px(u+.2,0,0),'#67c8e696',2)}
 }
 let id=inspect,v=vals[id], [x,y]=px(id%8-3.5,id<8?-1.12:1.12,118),color=v===null?'#d8def7':v>=80?'#ff9461':'#67f1e0';
 let ty=id>=8?y+159:Math.max(34,y-104),tx=x>725?x-214:x+38;
 ln([x,y-11],[x,ty],color,2);ln([x,ty],[tx<x?tx+184:tx,ty],color,2);
 g.fillStyle=color;g.beginPath();g.arc(x,y-11,5,0,7);g.fill();g.strokeStyle=color;g.globalAlpha=.85-.7*(now%1);g.beginPath();g.arc(x,y-11,9+now%1*15,0,7);g.stroke();g.globalAlpha=1;
 g.fillStyle='#03111a';g.beginPath();g.roundRect(tx,ty-27,184,54,10);g.fill();g.strokeStyle=color;g.stroke();
 g.fillStyle=color;g.font='bold 25px Menlo,monospace';g.textAlign='center';g.fillText(rackName(id)+'  '+(v===null?'STALE':v+'°F'),tx+92,ty+9)
}
function animate(ms){if(!finished&&!paused&&!document.hidden&&ms-prev>65){prev=ms;draw(ms/1000)}requestAnimationFrame(animate)}
