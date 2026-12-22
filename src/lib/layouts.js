import { fit } from './geometry.js';

// Positions and rotations belong to each layout; size, colour, material and which items exist are shared.
// Also keeps the active layout equal to the live items, so edits are never lost.
export function syncLayouts(p) {
  const cur = p.layouts[p.current];
  if (!cur) return;
  cur.s = structuredClone(p.items);
  const ids = new Set(p.items.map(i => i.id));
  p.layouts.forEach((l, n) => {
    if (n === p.current) return;
    l.s = l.s.filter(i => ids.has(i.id));
    for (const i of p.items) {
      const o = l.s.find(v => v.id === i.id);
      if (o) for (const k of ['w', 'd', 'h', 'c', 'k', 'm', 'f']) o[k] = i[k];
      else l.s.push({ ...i });
    }
    l.s.forEach(i => fit(i, p.room));
  });
}
