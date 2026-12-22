import { useEffect, useMemo, useRef, useState } from 'react';
import { box, check, narrow, fit, hit, snap, readNumber, normalizeRoom, swing, defaultRoom, defaultItems, clamp } from '../lib/geometry.js';
import { make, newId, MAT, CAT } from '../lib/catalog.js';
import { generateLayouts, benchmark } from '../lib/generate.js';
import { syncLayouts } from '../lib/layouts.js';
import { loadProject, saveProject } from '../lib/storage.js';
import { exportPng } from '../lib/exportPng.js';

const fresh = (keep = {}) => ({ room: defaultRoom(), items: defaultItems(), layouts: [], current: -1, sel: null, walk: true, sizes: true, ...keep });
const find = (p, id) => p.items.find(i => i.id === id);

/** All project state and every edit action. Components stay presentational. */
export function useProject() {
  const [project, setProject] = useState(() => loadProject() || fresh());
  const [msg, setMsg] = useState(null);       // { text, kind: 'ok' | 'bad' }
  const [busy, setBusy] = useState(null);     // 'generate' | 'benchmark' | null
  const [saved, setSaved] = useState('');     // '' | 'saved' | 'error'
  const [bench, setBench] = useState(null);
  const ref = useRef(project);
  ref.current = project;
  const api = useRef(null);

  if (!api.current) {
    const notify = text => setMsg(text ? { text, kind: /duplicated\.|exported\./.test(text) ? 'ok' : 'bad' } : null);
    const commit = next => { syncLayouts(next); ref.current = next; setProject(next); setBench(null); };
    const edit = fn => { const next = structuredClone(ref.current); fn(next); commit(next); };
    const withItem = (id, fn) => edit(n => { const m = find(n, id); if (m) fn(m, n); });
    const later = (name, fn) => {
      setBusy(name);
      setTimeout(() => { try { fn(); } catch { notify('Something went wrong. Please try again.'); } finally { setBusy(null); } }, 30);
    };

    api.current = {
      notify,
      select: id => edit(n => { n.sel = id; }),
      setToggle: (key, val) => edit(n => { n[key] = val; }),

      setRoomSize(key, raw) {
        const R = ref.current.room, { value, error } = readNumber(raw, R[key], 2000, 10000, key === 'w' ? 'Room width' : 'Room length');
        notify(error || '');
        if (!error) edit(n => { n.room[key] = value; normalizeRoom(n.room); n.items.forEach(i => fit(i, n.room)); });
      },
      setOpening(which, key, raw) {
        const R = ref.current.room, o = R[which], isDoor = which === 'door';
        const [lo, hi] = key === 'x' ? [0, R.w - o.w] : [600, isDoor ? Math.min(1500, R.l) : R.w];
        const { value, error } = readNumber(raw, o[key], lo, hi, `${isDoor ? 'Door' : 'Window'} ${key === 'x' ? 'position' : 'width'}`);
        notify(error || '');
        if (!error) edit(n => { n.room[which][key] = value; normalizeRoom(n.room); });
      },

      addItem(type) {
        const i = make(type, 1500, 1200);
        edit(n => { fit(i, n.room); n.items.push(i); n.sel = i.id; });
      },
      updateField(id, k, raw) {
        const cur = ref.current, i = find(cur, id); if (!i) return;
        const R = cur.room, b = box(i), t = i.r % 180;
        const lim = { x: [0, R.w - b.w, 'X'], y: [0, R.l - b.h, 'Y'], w: [200, Math.min(4000, t ? R.l : R.w), 'Width'], d: [200, Math.min(4000, t ? R.w : R.l), 'Length'], h: [200, 3000, 'Height'] }[k];
        const { value, error } = readNumber(raw, i[k], ...lim);
        notify(error || '');
        if (!error) withItem(id, (m, n) => { m[k] = value; fit(m, n.room); });
      },
      setLook(id, k, v) {
        withItem(id, m => {
          if (k === 'c') { m.c = v; m.k = true; }
          else if (k === 'm') { m.m = v; if (!m.k) m.c = MAT[v] || CAT[m.t][4]; }
          else m.f = v;
        });
      },
      resetColour: id => withItem(id, m => { m.k = false; m.c = MAT[m.m] || CAT[m.t][4]; }),
      rotate(id) {
        const i = find(ref.current, id); if (!i) return;
        const R = ref.current.room, b = box({ ...i, r: (i.r + 90) % 360 });
        if (b.w > R.w || b.h > R.l) return notify(`The ${i.t} is too long to rotate in this room.`);
        notify('');
        withItem(id, (m, n) => { m.r = (m.r + 90) % 360; fit(m, n.room); });
      },
      remove: id => edit(n => { n.items = n.items.filter(i => i.id !== id); n.sel = null; }),
      nudge: (id, dx, dy) => withItem(id, (m, n) => { m.x += dx; m.y += dy; fit(m, n.room); }),
      // Duplicate only into a spot that adds no overlap, clearance or access error.
      duplicate(id) {
        const cur = ref.current, i = find(cur, id); if (!i) return;
        const R = cur.room, before = check(cur.items, R).issues.length, others = cur.items.map(box);
        for (const r of [i.r, (i.r + 90) % 360, (i.r + 180) % 360, (i.r + 270) % 360]) {
          const c = { ...i, r, id: newId() }, b = box(c);
          for (c.y = 0; c.y <= R.l - b.h; c.y += 100) for (c.x = 0; c.x <= R.w - b.w; c.x += 100) {
            const n = box(c);
            if (others.some(o => hit(n, o)) || hit(n, swing(R))) continue;
            if (check([...cur.items, c], R).issues.length === before) {
              const copy = { ...c };
              edit(m => { m.items.push(copy); m.sel = copy.id; });
              return notify(`${c.t} duplicated.`);
            }
          }
        }
        notify(`No free space to duplicate the ${i.t}. Move or remove furniture, or enlarge the room.`);
      },

      dragMove(id, p, d) {
        const cur = ref.current, i = find(cur, id); if (!i) return;
        const b = box(i), o = cur.items.filter(v => v !== i).map(box);
        const x = snap(p.x - d.dx, b.w, cur.room.w, o.flatMap(v => [v.x, v.x + v.w]));
        const y = snap(p.y - d.dy, b.h, cur.room.l, o.flatMap(v => [v.y, v.y + v.h]));
        withItem(id, (m, n) => { m.x = x; m.y = y; fit(m, n.room); });
      },
      dragResize(id, p) {
        const cur = ref.current, i = find(cur, id); if (!i) return;
        const b = box(i), R = cur.room;
        const bw = clamp(Math.round((p.x - b.x) / 50) * 50, 200, R.w - b.x), bh = clamp(Math.round((p.y - b.y) / 50) * 50, 200, R.l - b.y);
        withItem(id, (m, n) => { if (m.r % 180) { m.d = bw; m.w = bh; } else { m.w = bw; m.d = bh; } fit(m, n.room); });
      },

      generate: () => later('generate', () => {
        notify('');
        const { items, room } = ref.current, res = generateLayouts(items, room);
        if (res.error) return notify(res.error);
        edit(n => { n.layouts = res.layouts; n.current = 0; n.items = structuredClone(res.layouts[0].s); n.items.forEach(i => fit(i, n.room)); n.sel = null; });
        notify(res.notice);
      }),
      runBenchmark: () => later('benchmark', () => setBench(benchmark(ref.current.items, ref.current.room))),
      selectLayout: n => edit(p => {
        if (!p.layouts[n]) return;
        p.current = n; p.items = structuredClone(p.layouts[n].s); p.items.forEach(i => fit(i, p.room)); p.sel = null;
      }),
      reset() { const { walk, sizes } = ref.current; commit(fresh({ walk, sizes })); notify(''); },
      async exportPng() {
        try { await exportPng(ref.current); notify('PNG exported.'); } catch { notify('PNG export failed. Please try again.'); }
      },
      // Keyboard shortcuts for the selected item.
      shortcut(e) {
        const id = ref.current.sel, k = e.key;
        if (k === 'Escape') return id != null && api.current.select(null);
        if (id == null) return;
        if (k.toLowerCase() === 'r') api.current.rotate(id);
        else if (k === 'Delete') api.current.remove(id);
        else {
          const m = { ArrowLeft: [-50, 0], ArrowRight: [50, 0], ArrowUp: [0, -50], ArrowDown: [0, 50] }[k];
          if (m) { e.preventDefault(); api.current.nudge(id, ...m); }
        }
      },
    };
  }

  // Save after every change and show a short "Saved" status.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; }
    const ok = saveProject(project);
    setSaved(ok ? 'saved' : 'error');
    if (!ok) return;
    const t = setTimeout(() => setSaved(''), 1500);
    return () => clearTimeout(t);
  }, [project]);
  useEffect(() => {
    if (msg?.kind !== 'ok') return;
    const t = setTimeout(() => setMsg(null), 4000);
    return () => clearTimeout(t);
  }, [msg]);

  const analysis = useMemo(() => ({ issues: check(project.items, project.room).issues, gaps: narrow(project.items, project.room) }), [project.items, project.room]);
  return { project, analysis, msg, busy, saved, bench, actions: api.current };
}
