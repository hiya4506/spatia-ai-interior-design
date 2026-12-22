import { box, front } from './geometry.js';
import { DIR } from './catalog.js';
import { line, text as drawText } from './drawUtil.js';

export const M = 40; // canvas margin around the room
export const scaleOf = room => Math.min(620 / room.w, 540 / room.l);

// Draws the 2D floor plan. sel is the selected item's index, or -1.
export function drawPlan(P, { room, items, sel, walk, sizes, issues, gaps }) {
  const scale = () => scaleOf(room);
  const text = (t, x, y, a = 0, size = 13) => drawText(t, x, y, a, size, P);
function texture(m,x,y,w,h){
 P.save();P.beginPath();P.rect(x,y,w,h);P.clip();
 if(m==='Wood'||m==='Veneer')for(let v=y+7;v<y+h;v+=m==='Wood'?9:15)line(P,[[x,v],[x+w/2,v+3],[x+w,v]],'#3f281833');
 if(m==='Marble')for(let v=x-h;v<x+w;v+=45)line(P,[[v,y],[v+h*.4,y+h*.6],[v+h*.5,y+h]],'#77727055');
 if(m==='Glass')for(let v=x;v<x+w+h;v+=30)line(P,[[v,y],[v-h,y+h]],'#ffffffaa',3);
 if(m==='Fabric')for(let u=x+4;u<x+w;u+=8)for(let v=y+4;v<y+h;v+=8){P.fillStyle='#ffffff55';P.fillRect(u,v,2,2)}
 P.restore();
}
function measure(b,s){
 const cx=b.x+b.w/2,cy=b.y+b.h/2,X=v=>M+v*s;
 [[b.x,0,cy,b.x/2,cy],[b.x+b.w,room.w,cy,(b.x+b.w+room.w)/2,cy],[b.y,0,cx,cx,b.y/2,1],[b.y+b.h,room.l,cx,cx,(b.y+b.h+room.l)/2,1]].forEach(([a,z,o,tx,ty,vert])=>{
  const d=Math.round(Math.abs(z-a));if(!d)return;
  P.setLineDash([4,3]);line(P,vert?[[X(o),X(a)],[X(o),X(z)]]:[[X(a),X(o)],[X(z),X(o)]],'#2f2118');P.setLineDash([]);
  text(d+' mm',X(tx),X(ty)-3,0,12)});
}
 const bad=new Set(issues.map(i=>i.a)),s=scale(),W=room.w*s,L=room.l*s,X=v=>M+v*s;
 P.clearRect(0,0,700,620);P.fillStyle='#fffaf0';P.fillRect(M,M,W,L);
 for(let x=500;x<room.w;x+=500)line(P,[[X(x),M],[X(x),M+L]],'#e6dcc8');
 for(let y=500;y<room.l;y+=500)line(P,[[M,X(y)],[M+W,X(y)]],'#e6dcc8');
 line(P,[[M,M],[M+W,M],[M+W,M+L],[M,M+L],[M,M]],'#5b4030',8);
 const wx=X(room.win.x);P.fillStyle='#cfe3e8';P.fillRect(wx,M-5,room.win.w*s,10);line(P,[[wx,M],[wx+room.win.w*s,M]],'#3d7f91',2);
 const dx=X(room.door.x),dw=room.door.w*s;line(P,[[dx,M+L],[dx+dw,M+L]],'#fffaf0',10);
 line(P,[[dx,M+L],[dx,M+L-dw]],'#a5652f',4);P.beginPath();P.arc(dx,M+L,dw,-Math.PI/2,0);P.setLineDash([5,5]);P.strokeStyle='#a5652f';P.lineWidth=1;P.stroke();P.setLineDash([]);
 items.forEach((i,n)=>{const b=box(i),x=X(b.x),y=X(b.y),w=b.w*s,h=b.h*s,on=n===sel,f=front(i);
  if(on&&f){P.fillStyle='#6f846833';P.fillRect(X(f.x),X(f.y),f.w*s,f.h*s)}
  P.fillStyle=i.c;P.fillRect(x,y,w,h);texture(i.m,x,y,w,h);if(i.f==='Gloss'){P.fillStyle='#ffffff55';P.beginPath();P.moveTo(x,y);P.lineTo(x+w*.6,y);P.lineTo(x,y+h*.6);P.fill()}
  if(walk&&f&&!on){P.fillStyle='#6f846822';P.fillRect(X(f.x),X(f.y),f.w*s,f.h*s)}
  line(P,[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],bad.has(n)?'#b3362c':on?'#2f2118':'#5b403077',on||bad.has(n)?3:1);
  if(i.t==='Bed'){const k=i.r/90,p=.18;P.fillStyle='#fff';P.fillRect(k===3?x:k===1?x+w*(1-p):x+w*.1,k===0?y:k===2?y+h*(1-p):y+h*.1,k%2?w*p:w*.8,k%2?h*.8:h*p);text('Head: '+DIR[i.r],x+w/2,y+h/2+32)}
  text(i.t,x+w/2,y+h/2-14,0,14);
  if(on||sizes){text(`${b.w} × ${b.h}`,x+w/2,y+h/2+2,0,12);text('height '+i.h,x+w/2,y+h/2+16,0,11)}
  if(on){P.setLineDash([6,4]);P.strokeStyle='#6f8468';P.lineWidth=3;P.strokeRect(x-5,y-5,w+10,h+10);P.setLineDash([]);
   P.fillStyle='#5b4030';P.fillRect(x+w-7,y+h-7,14,14);P.fillRect(x-5,y-24,Math.min(w+10,190),19);
   P.fillStyle='#fff';P.font='12px sans-serif';P.textAlign='left';P.fillText(i.t+' · '+b.w+' × '+b.h,x,y-10);P.textAlign='center'}});
 if(walk)for(const g of gaps){P.fillStyle='#e08a1e66';P.fillRect(X(g.x),X(g.y),g.w*s,g.h*s)}
 if(items[sel])measure(box(items[sel]),s);
 text(`NORTH: width ${room.w} mm`,M+W/2,18);text(`WEST: length ${room.l} mm`,16,M+L/2,-Math.PI/2);text('EAST',M+W+20,M+L/2,Math.PI/2);text('SOUTH',M+W/2,M+L+36);
 text('Window '+room.win.w,wx+room.win.w*s/2,M+18);text('Door '+room.door.w,dx+dw/2,M+L+20);
}
