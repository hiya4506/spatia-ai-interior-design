import { useDeferredValue, useMemo } from 'react';
import { box, check, narrow } from '../lib/geometry.js';

function Thumb({ list, room }) {
  return (
    <svg viewBox={`0 0 ${room.w} ${room.l}`} aria-hidden="true">
      <rect width={room.w} height={room.l} fill="#fff" stroke="#5b4030" strokeWidth="60" />
      {list.map(i => { const b = box(i); return <rect key={i.id} x={b.x} y={b.y} width={b.w} height={b.h} fill={i.c} />; })}
    </svg>
  );
}

export default function LayoutComparison({ layouts, current, room, busy, actions }) {
  const slow = useDeferredValue(layouts); // keeps dragging smooth; thumbnails catch up
  const stats = useMemo(() => slow.map(l => {
    const bad = check(l.s, room).issues.length;
    return bad ? `${bad} error${bad > 1 ? 's' : ''}` : `${narrow(l.s, room).length} narrow gaps`;
  }), [slow, room]);
  return (
    <div className="card">
      <h2>Layouts</h2>
      <button id="gen" className="primary wide" disabled={busy === 'generate'} onClick={actions.generate}>
        {busy === 'generate' ? 'Generating…' : 'Generate 3 layouts'}
      </button>
      <div id="opts" aria-live="polite" aria-busy={busy === 'generate'}>
        {!layouts.length
          ? <p className="muted">Generate three arrangements of your furniture to compare them here.</p>
          : slow.map((l, n) => (
            <button key={n} className={n === current ? 'on' : ''} aria-pressed={n === current} onClick={() => actions.selectLayout(n)}>
              <Thumb list={l.s} room={room} />
              Layout {n + 1}{n === current ? ' ✓' : ''}<br />{stats[n]}
            </button>
          ))}
      </div>
      <details>
        <summary>Advanced</summary>
        <button id="bench" disabled={busy === 'benchmark'} onClick={actions.runBenchmark}>{busy === 'benchmark' ? 'Running…' : 'Run layout benchmark'}</button>
      </details>
    </div>
  );
}
