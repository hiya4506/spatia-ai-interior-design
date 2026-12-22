import { CAT, MAT, make, setNextId } from './catalog.js';
import { clamp, defaultRoom, fit, normalizeRoom } from './geometry.js';

const KEY = 'forma';
const num = (v, f) => (typeof v === 'number' && Number.isFinite(v) ? v : f);

function cleanItems(list, room) {
  const seen = new Set();
  return list.filter(i => i && CAT[i.t]).map(i => {
    const n = make(i.t);
    for (const k of ['x', 'y', 'w', 'd', 'h']) n[k] = num(i[k], n[k]);
    if (Number.isInteger(i.id) && !seen.has(i.id)) n.id = i.id;
    seen.add(n.id);
    n.k = i.k === true;
    n.r = [0, 90, 180, 270].includes(i.r) ? i.r : 0;
    if (/^#[0-9a-f]{6}$/i.test(i.c)) n.c = i.c;
    if (i.m in MAT) n.m = i.m;
    if (i.f === 'Gloss') n.f = 'Gloss';
    fit(n, room);
    return n;
  });
}

// Reads a project saved by this app or by the earlier single-file prototype.
export function loadProject() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (!d) return null;
    const room = defaultRoom();
    room.w = clamp(num(d.room.w, 4200), 2000, 10000);
    room.l = clamp(num(d.room.l, 3600), 2000, 10000);
    room.door.w = num(d.dw, 900);
    room.win.w = num(d.ww, 1500);
    room.door.x = num(d.door, 200);
    room.win.x = num(d.win, (room.w - room.win.w) / 2);
    normalizeRoom(room);
    setNextId(Math.max(1, ...[d.items, ...(d.layouts || [])].flat().map(i => (i && Number.isInteger(i.id) ? i.id + 1 : 1))));
    const items = cleanItems(d.items, room);
    const layouts = (d.layouts || []).slice(0, 3).map(l => ({ s: cleanItems(l, room) }));
    return { room, items, layouts, current: layouts[d.current] ? d.current : -1, sel: null, walk: d.walk !== false, sizes: d.sizes !== false };
  } catch { return null; }
}

export function saveProject(p) {
  try {
    localStorage.setItem(KEY, JSON.stringify({
      room: { w: p.room.w, l: p.room.l }, items: p.items,
      door: p.room.door.x, win: p.room.win.x, dw: p.room.door.w, ww: p.room.win.w,
      current: p.current, layouts: p.layouts.map(l => l.s), walk: p.walk, sizes: p.sizes,
    }));
    return true;
  } catch { return false; }
}
