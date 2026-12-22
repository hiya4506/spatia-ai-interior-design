import { CAT, make } from './catalog.js';

// All geometry is in millimetres. x runs right, y runs down.
// A room is { w, l, door: {x, w}, win: {x, w} }: door on the south wall, window on the north wall.
export function box(i){const {w,d}=i;return i.r%180?{x:i.x,y:i.y,w:d,h:w}:{x:i.x,y:i.y,w,h:d}}
// Space needed in front of an item. r=0 faces down, 90 left, 180 up, 270 right.
export function front(i){const b=box(i),c=CAT[i.t][3];if(!c)return null;
 return [{x:b.x,y:b.y+b.h,w:b.w,h:c},{x:b.x-c,y:b.y,w:c,h:b.h},{x:b.x,y:b.y-c,w:b.w,h:c},{x:b.x+b.w,y:b.y,w:c,h:b.h}][i.r/90]}
export const hit=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
export const inside=(a,R)=>a.x>=0&&a.y>=0&&a.x+a.w<=R.w&&a.y+a.h<=R.l;
export const swing=R=>({x:R.door.x,y:R.l-R.door.w,w:R.door.w,h:R.door.w});
// Flood fill: which items can a 600 mm wide person reach from the door?
export function reachable(list,R,P=300){
 const S=100,boxes=list.map(box),nx=Math.floor(R.w/S),ny=Math.floor(R.l/S),seen=new Set(),q=[];
 const free=(cx,cy)=>{const x=cx*S+50,y=cy*S+50;
  return x>=P&&y>=P&&x<=R.w-P&&y<=R.l-P&&!boxes.some(b=>x>b.x-P&&x<b.x+b.w+P&&y>b.y-P&&y<b.y+b.h+P)};
 const push=(x,y)=>{const k=x+','+y;if(x>=0&&y>=0&&x<nx&&y<ny&&!seen.has(k)&&free(x,y)){seen.add(k);q.push([x,y])}};
 push(Math.floor((R.door.x+R.door.w/2)/S),Math.floor((R.l-350)/S));
 for(let n=0;n<q.length;n++){const [x,y]=q[n];push(x+1,y);push(x-1,y);push(x,y+1);push(x,y-1)}
 return {seen,cells:q.length,ok:boxes.map(b=>q.some(([x,y])=>hit({x:x*S,y:y*S,w:S,h:S},{x:b.x-450,y:b.y-450,w:b.w+900,h:b.h+900})))};
}
export function check(list,R){
 const out=[],reach=reachable(list,R),winZone={x:R.win.x,y:0,w:R.win.w,h:100};
 list.forEach((i,a)=>{const b=box(i),f=front(i),add=m=>out.push({a,m:i.t+' '+m});
  if(!inside(b,R))add('is outside the room');
  if(hit(b,swing(R)))add('blocks the door swing');
  if(i.h>900&&hit(b,winZone))add('blocks the window');
  if(f&&(!inside(f,R)||list.some((o,k)=>k!==a&&o.t!=='Chair'&&hit(f,box(o)))))add('lacks clearance in front');
  list.forEach((o,k)=>{if(k>a&&hit(b,box(o)))add('overlaps '+o.t)});
  if(!reach.ok[a])add('cannot be reached from the door');
 });
 return {issues:out,cells:reach.cells};
}
// One optional suggestion only; it never moves furniture or counts as an error.
export function vastu(list){return list.some(i=>i.t==='Bed'&&i.r===0)?['Vastu suggestion: Avoid placing the bed with your head towards the North. Consider rotating the bed.']:[]}
// A narrow passage is a 400-599 mm gap that is part of a walkable route from the R.door.
export function narrow(list,R){
 const all=list.filter(i=>i.t!=='Chair').map(i=>({...box(i),n:i.t})),out=[],walk=reachable(list,R,150).seen;
 const open=r=>{for(let x=Math.floor(r.x/100);x<=Math.floor((r.x+r.w-1)/100);x++)for(let y=Math.floor(r.y/100);y<=Math.floor((r.y+r.h-1)/100);y++)if(walk.has(x+','+y))return true;return false};
 const walls=[{x:-100,y:0,w:100,h:R.l,n:'west wall'},{x:R.w,y:0,w:100,h:R.l,n:'east wall'},{x:0,y:-100,w:R.w,h:100,n:'north wall'},{x:0,y:R.l,w:R.w,h:100,n:'south wall'}];
 all.forEach((a,k)=>[...all.slice(k+1),...walls].forEach(b=>{
  for(const [p,q,z,o] of [['x','y','w','h'],['y','x','h','w']]){
   const lo=a[p]<b[p]?a:b,hi=lo===a?b:a,g=hi[p]-(lo[p]+lo[z]),from=Math.max(a[q],b[q]),len=Math.min(a[q]+a[o],b[q]+b[o])-from;
   if(g>=400&&g<600&&len>200){const r={[p]:lo[p]+lo[z],[q]:from,[z]:g,[o]:len};
    if(!list.some(i=>hit(r,box(i)))&&open(r))out.push({...r,m:`Narrow walkway (${g} mm) between ${a.n} and ${b.n}. 600 mm is recommended.`})}}
 }));
 return out;
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const defaultRoom = () => ({ w: 4200, l: 3600, door: { x: 200, w: 900 }, win: { x: 1350, w: 1500 } });
export const defaultItems = () => [make('Bed', 1300, 1600, 180), make('Wardrobe', 3600, 1000, 90), make('Desk', 0, 500, 270)];

// Keep an item inside the room.
export function fit(i, room) {
  const t = i.r % 180;
  i.w = clamp(i.w, 200, Math.min(4000, t ? room.l : room.w));
  i.d = clamp(i.d, 200, Math.min(4000, t ? room.w : room.l));
  i.h = clamp(i.h, 200, 3000);
  const b = box(i);
  i.x = clamp(i.x, 0, room.w - b.w);
  i.y = clamp(i.y, 0, room.l - b.h);
}
// Keep the door and window inside the room.
export function normalizeRoom(room) {
  room.door.w = clamp(room.door.w, 600, Math.min(1500, room.l));
  room.win.w = clamp(room.win.w, 600, room.w);
  room.door.x = clamp(room.door.x, 0, room.w - room.door.w);
  room.win.x = clamp(room.win.x, 0, room.w - room.win.w);
  return room;
}
// Snap to a 100 mm grid, then to walls or other items within 150 mm.
export function snap(v, size, limit, edges) {
 for(const e of [0,limit,...edges]){if(Math.abs(v-e)<150)return e;if(Math.abs(v+size-e)<150)return e-size}
 return Math.round(v/100)*100}
// Validate typed input: returns the number, or the old value plus an error message.
export function readNumber(v, old, lo, hi, name) {
  const n = String(v).trim() === '' ? NaN : Number(v);
  if (Number.isFinite(n) && n >= lo && n <= hi) return { value: Math.round(n) };
  return { value: old, error: `${name} must be a number from ${lo} to ${hi} mm.` };
}
