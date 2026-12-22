import { box, inside, check, narrow } from './geometry.js';

export const rnd=n=>Math.max(0,Math.round(Math.random()*n/50)*50);
export function candidate(item,R,wall,face){
 const i={...item};i.r=face??[0,90,180,270][Math.random()*4|0];const b=box(i);
 i.x=rnd(R.w-b.w);i.y=rnd(R.l-b.h);
 if(wall){if(i.r===0)i.y=0;if(i.r===180)i.y=R.l-b.h;if(i.r===90)i.x=R.w-b.w;if(i.r===270)i.x=0}
 return i;
}
// Place the largest items first and keep only positions that pass every check.
// anchor fixes which wall the largest item backs onto, so layouts differ.
export function solve(list,R,wall,anchor){
 const placed=[];
 for(const item of [...list].sort((a,b)=>b.w*b.d-a.w*a.d)){
  let found=false;
  for(let n=0;n<150&&!found;n++){const c=candidate(item,R,wall,placed.length?undefined:anchor);
   if(inside(box(c),R)&&!check([...placed,c],R).issues.length){placed.push(c);found=true}}
  if(!found)return null;
 }
 return placed;
}
export const moved=(a,b)=>a.filter(i=>{const o=b.find(v=>v.id===i.id);if(!o)return true;const p=box(i),q=box(o);return i.r!==o.r||Math.hypot(p.x+p.w/2-q.x-q.w/2,p.y+p.h/2-q.y-q.h/2)>600}).length;
export const distinct=(a,b)=>moved(a,b)>=Math.max(1,Math.ceil(a.length*.4));
export const differ=(a,b)=>a.reduce((n,i,k)=>n+Math.abs(i.x-b[k].x)+Math.abs(i.y-b[k].y)+(i.r!==b[k].r?800:0),0);

// Up to three valid layouts that differ meaningfully. Never returns duplicates.
export function generateLayouts(items, room) {
  if (!items.length) return { error: 'Add some furniture first.' };
  const pool = [], score = l => check(l, room).cells - narrow(l, room).length * 40;
  for (const face of [0, 90, 180, 270]) for (let n = 0, ok = 0; n < 14 && ok < 3; n++) { const l = solve(items, room, true, face); if (l) { ok++; pool.push({ s: l, v: score(l) }); } }
  for (let n = 0; n < 20; n++) { const l = solve(items, room, true); if (l) pool.push({ s: l, v: score(l) }); }
  pool.sort((a, b) => b.v - a.v);
  const found = [];
  for (const p of pool) { if (found.every(f => distinct(p.s, f.s))) found.push(p); if (found.length === 3) break; }
  if (!found.length) return { error: 'No valid layout found. Remove or shrink an item, or enlarge the room. Your design is unchanged.' };
  return {
    layouts: found.map(f => ({ s: f.s })),
    notice: found.length < 3 ? `Only ${found.length} meaningfully different valid layout${found.length > 1 ? 's' : ''} fit this room and furniture. Try a larger room or fewer items.` : '',
  };
}

export function benchmark(items, room) {
  const run = wall => {
    const t = performance.now(); let ok = 0;
    for (let n = 0; n < 30; n++) if (solve(items, room, wall)) ok++;
    return `${Math.round(ok / .3)}% solved, ${((performance.now() - t) / 30).toFixed(1)} ms per attempt`;
  };
  return { count: items.length, random: run(false), wall: run(true) };
}
