import test from 'node:test';
import assert from 'node:assert/strict';
const store = {};
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => delete store[k] };
const { CAT, make } = await import('../src/lib/catalog.js');
const g = await import('../src/lib/geometry.js');
const { generateLayouts, distinct, benchmark } = await import('../src/lib/generate.js');
const { syncLayouts } = await import('../src/lib/layouts.js');
const { loadProject, saveProject } = await import('../src/lib/storage.js');
const room = () => g.defaultRoom();
const project = () => ({ room: room(), items: g.defaultItems(), layouts: [], current: -1, sel: null, walk: true, sizes: true });

test('default room has no layout errors', () => assert.equal(g.check(g.defaultItems(), room()).issues.length, 0));
test('catalogue has the added furniture', () => for_(['Chair', 'Dining table', 'Floor lamp', 'Mirror', 'Cabinet'], t => assert.ok(CAT[t])));
function for_(a, f) { a.forEach(f); }

test('detects overlap, outside, door swing, window and clearance', () => {
  const R = room(), msgs = l => g.check(l, R).issues.map(i => i.m).join('|');
  assert.match(msgs([make('Bed', 0, 0), make('Bed', 100, 100)]), /overlaps/);
  assert.match(msgs([{ ...make('Sofa', 0, 0), x: 4000 }]), /outside/);
  assert.match(msgs([make('Cabinet', 300, 2700)]), /door swing/);
  assert.match(msgs([make('Wardrobe', 1400, 0)]), /window/);
  assert.match(msgs([make('Desk', 0, 0, 0), make('Cabinet', 0, 700, 0)]), /clearance/);
});

test('door and window sizes feed the checks', () => {
  const R = room(); R.door.w = 600; R.door.x = 3000;
  assert.equal(g.swing(R).x, 3000); assert.equal(g.swing(R).w, 600);
  R.win.x = 0; R.win.w = 600;
  assert.match(g.check([make('Wardrobe', 0, 0)], R).issues.map(i => i.m).join(), /window/);
});

test('input validation rejects empty, negative and out-of-range numbers', () => {
  for (const bad of ['', '  ', '-5', 'abc', '99999']) assert.ok(g.readNumber(bad, 1000, 200, 4000, 'Width').error, bad);
  assert.equal(g.readNumber('1250', 1000, 200, 4000, 'Width').value, 1250);
  assert.equal(g.readNumber('', 1000, 200, 4000, 'Width').value, 1000);
});

test('fit keeps rotated items inside the room and clamps sizes', () => {
  const R = room(), i = { ...make('Wardrobe', 4000, 3500), r: 90, w: 99999 };
  g.fit(i, R); const b = g.box(i);
  assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= R.w && b.y + b.h <= R.l);
});

test('openings always stay inside the room', () => {
  const R = room(); R.door.x = 99999; R.win.x = -50; R.door.w = 5000; R.win.w = 10;
  g.normalizeRoom(R);
  assert.ok(R.door.x + R.door.w <= R.w && R.win.x >= 0 && R.win.w >= 600 && R.door.w <= 1500);
});

test('narrow walkway accuracy: 450 flagged, 250 and 700 ignored', () => {
  const R = room();
  assert.ok(g.narrow([make('Bed', 450, 0)], R).length > 0);
  assert.equal(g.narrow([make('Bed', 250, 0)], R).length, 0);
  assert.equal(g.narrow([make('Bed', 700, 0)], R).length, 0);
});

test('vastu: only a north-facing bed head produces the one suggestion', () => {
  assert.equal(g.vastu([make('Bed', 0, 0, 0)]).length, 1);
  for (const r of [90, 180, 270]) assert.equal(g.vastu([make('Bed', 0, 0, r)]).length, 0);
  assert.equal(g.check([make('Bed', 1300, 0, 0)], room()).issues.some(i => /astu/.test(i.m)), false);
});

test('generation: valid, meaningfully different, never duplicates (10 runs)', () => {
  for (let n = 0; n < 10; n++) {
    const { layouts } = generateLayouts(g.defaultItems(), room());
    assert.ok(layouts.length >= 1);
    layouts.forEach(l => assert.equal(g.check(l.s, room()).issues.length, 0));
    layouts.forEach((a, x) => layouts.forEach((b, y) => { if (y > x) assert.ok(distinct(a.s, b.s)); }));
  }
});

test('generation explains when too few layouts fit', () => {
  const R = room(); R.w = 2000; R.l = 2200;
  const r = generateLayouts([make('Bed', 0, 0)], R);
  assert.ok(r.error || r.notice);
  assert.ok(generateLayouts([], room()).error);
});

test('benchmark reports both strategies', () => assert.match(benchmark(g.defaultItems(), room()).wall, /solved/));

test('layout sync: edits survive, shared props propagate, adds and removes apply everywhere', () => {
  const p = project(), r = generateLayouts(p.items, p.room);
  p.layouts = r.layouts; p.current = 0; p.items = structuredClone(p.layouts[0].s); syncLayouts(p);
  p.items[0].c = '#123456'; p.items[0].w = 1700;
  p.items.push(make('Sofa', 1500, 1200)); syncLayouts(p);
  assert.ok(p.layouts.every(l => l.s.find(i => i.id === p.items[0].id).c === '#123456'));
  assert.ok(p.layouts.every(l => l.s.some(i => i.t === 'Sofa')));
  const gone = p.items.pop(); syncLayouts(p);
  assert.ok(p.layouts.every(l => !l.s.some(i => i.id === gone.id)));
  const keepX = p.items[0].x; p.layouts[1].s[0].x = 123; syncLayouts(p);
  assert.equal(p.layouts[1].s[0].x, 123); assert.equal(p.items[0].x, keepX);
});

test('storage round trip keeps room, openings, items, layouts and toggles', () => {
  const p = project(); p.room.w = 5000; p.room.door = { x: 400, w: 1000 }; p.room.win = { x: 900, w: 2000 };
  p.walk = false; p.items[0].m = 'Marble'; p.items[0].k = true; p.items[0].c = '#112233';
  p.layouts = generateLayouts(p.items, p.room).layouts; p.current = 0;
  assert.ok(saveProject(p));
  const q = loadProject();
  assert.deepEqual(q.room, p.room); assert.equal(q.walk, false); assert.equal(q.current, 0);
  assert.equal(q.items[0].m, 'Marble'); assert.equal(q.items[0].c, '#112233'); assert.equal(q.items[0].k, true);
  assert.equal(q.layouts.length, p.layouts.length);
});

test('loads the saved format written by the earlier prototype, and ignores corrupt data', () => {
  store.forma = JSON.stringify({ room: { w: 4800, l: 3900 }, items: [{ id: 7, t: 'Bed', x: 100, y: 100, r: 0, w: 1600, d: 2000, h: 500, c: '#7d9bb5', m: 'Default', f: 'Matte', k: false }, { t: 'Nonsense' }], door: 300, win: 1000, dw: 900, ww: 1500, current: -1, layouts: [], walk: true, sizes: true });
  const q = loadProject();
  assert.equal(q.room.w, 4800); assert.equal(q.items.length, 1); assert.equal(q.items[0].id, 7); assert.equal(q.room.door.x, 300);
  store.forma = '{not json'; assert.equal(loadProject(), null);
  store.forma = JSON.stringify({ room: { w: 'x' }, items: 'oops' }); assert.equal(loadProject(), null);
});
