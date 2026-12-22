import { box } from './geometry.js';
import { line, text as drawText } from './drawUtil.js';

// Draws the isometric 3D view. angle is 0-3 (quarter turns); sel is the selected item's index, or -1.
export function draw3d(I, { room, items, sel, angle }) {
  const text = (t, x, y, a = 0, size = 13, c = I) => drawText(t, x, y, a, size, c);
 const R=room,H=2400,s=Math.min(600/((R.w+R.l)*.866),420/((R.w+R.l)*.5+H));I.clearRect(0,0,700,480);
 const turn=(x,y)=>{const dx=x-R.w/2,dy=y-R.l/2;return [[dx,dy],[-dy,dx],[-dx,-dy],[dy,-dx]][angle]};
 const pt=(x,y,z=0)=>{const [a,b]=turn(x,y);return [350+(a-b)*.866*s,240+H*s/2+((a+b)*.5-z)*s]};
 const poly=(p,col,shade=0)=>{I.beginPath();p.forEach((v,n)=>I[n?'lineTo':'moveTo'](...v));I.closePath();I.fillStyle=col;I.fill();
  if(shade){I.fillStyle=`rgba(47,33,24,${shade})`;I.fill()}I.strokeStyle='#5b403088';I.lineWidth=1;I.stroke()};
 const corners=b=>[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]];
 poly(corners({x:0,y:0,w:R.w,h:R.l}).map(c=>pt(...c)),'#d9c3a0');
 for(let x=500;x<R.w;x+=500)line(I,[pt(x,0),pt(x,R.l)],'#c6ad86');
 line(I,[pt(room.win.x,0),pt(room.win.x+room.win.w,0)],'#3d7f91',6);text('Window '+room.win.w,...pt(room.win.x+room.win.w/2,-250),0,12,I);
 line(I,[pt(room.door.x,R.l),pt(room.door.x+room.door.w,R.l)],'#a5652f',6);text('Door '+room.door.w,...pt(room.door.x+room.door.w/2,R.l+250),0,12,I);
 const panel=(a,b,z0,z1,col,sh)=>poly([pt(...a,z0),pt(...b,z0),pt(...b,z1),pt(...a,z1)],col,sh);
 [[[0,0],[R.w,0]],[[R.w,0],[R.w,R.l]],[[R.w,R.l],[0,R.l]],[[0,R.l],[0,0]]].forEach(([a,b],n)=>{
  const [p,q]=turn((a[0]+b[0])/2,(a[1]+b[1])/2);if(p+q>=0)return; // only draw the far walls
  panel(a,b,0,H,'#efe7d8',n%2?.08:0);
  if(n===0)panel([room.win.x,0],[room.win.x+room.win.w,0],900,2000,'#bcd9e0');
  if(n===2)panel([room.door.x,R.l],[room.door.x+room.door.w,R.l],0,2100,'#a5652f')});
 [['N',R.w/2,-300],['E',R.w+300,R.l/2],['S',R.w/2,R.l+300],['W',-300,R.l/2]].forEach(([t,x,y])=>text(t,...pt(x,y),0,18,I));
 const depth=i=>{const b=box(i),[a,c]=turn(b.x+b.w/2,b.y+b.h/2);return a+c};
 [...items].sort((a,b)=>depth(a)-depth(b)).forEach(i=>{
  const b=box(i),c=corners(b),d=c.map(v=>turn(...v)).map(([p,q])=>p+q),n=d.indexOf(Math.max(...d));
  [[(n+3)%4,n,.18],[n,(n+1)%4,.34]].forEach(([p,q,sh])=>(I.globalAlpha=i.m==='Glass'?.55:1,panel(c[p],c[q],0,i.h,i.c,sh)));
  poly(c.map(v=>pt(...v,i.h)),i.c);if(i.f==='Gloss')poly([c[0],c[1],c[3]].map(v=>pt(...v,i.h)),'rgba(255,255,255,.3)');I.globalAlpha=1;if(i===items[sel])line(I,[...c,c[0]].map(v=>pt(...v,i.h)),'#2f2118',3);
  text(i.t,...pt(b.x+b.w/2,b.y+b.h/2,i.h),0,13,I)});
}
