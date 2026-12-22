import { useLayoutEffect, useRef, useState } from 'react';
import { box, clamp } from '../lib/geometry.js';
import { MAT } from '../lib/catalog.js';
import { M, scaleOf } from '../lib/drawPlan.js';
import NumberField from './NumberField.jsx';

// Floating editor next to the selected item (a bottom sheet on phones).
export default function PropertiesEditor({ item, room, actions, anchor }) {
  const el = useRef(null);
  const [pos, setPos] = useState({ left: 0, top: 0 });

  useLayoutEffect(() => {
    const pop = el.current, wrap = anchor.wrap.current, cv = anchor.canvas.current;
    if (!pop || !wrap || !cv) return;
    const c = cv.getBoundingClientRect().width / 700, s = scaleOf(room), b = box(item), W = wrap.clientWidth, H = wrap.clientHeight;
    let left = (M + (b.x + b.w) * s) * c + 8;
    if (left + pop.offsetWidth > W) left = (M + b.x * s) * c - pop.offsetWidth - 8;
    setPos({ left: clamp(left, 0, Math.max(0, W - pop.offsetWidth)), top: clamp((M + b.y * s) * c, 0, Math.max(0, H - pop.offsetHeight)) });
  }, [item, room, anchor]);

  const num = (k, label) => <NumberField label={label} value={item[k]} onCommit={v => actions.updateField(item.id, k, v)} />;
  return (
    <div id="pop" ref={el} role="dialog" aria-label={`Edit ${item.t}`} style={pos}>
      <b>{item.t}</b>
      <h3>Position (mm)</h3>
      <div className="g">{num('x', 'From west')}{num('y', 'From north')}</div>
      <h3>Size (mm)</h3>
      <div className="g">{num('w', 'Width')}{num('d', 'Length')}{num('h', 'Height')}</div>
      <h3>Look</h3>
      <div className="g">
        <label>Material
          <select value={item.m} onChange={e => actions.setLook(item.id, 'm', e.target.value)}>
            {Object.keys(MAT).map(m => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label>Finish
          <select value={item.f} onChange={e => actions.setLook(item.id, 'f', e.target.value)}>
            <option>Matte</option><option>Gloss</option>
          </select>
        </label>
        <label>Colour<input type="color" value={item.c} onChange={e => actions.setLook(item.id, 'c', e.target.value)} /></label>
      </div>
      <div className="acts">
        <button onClick={() => actions.rotate(item.id)}>Rotate 90°</button>
        <button onClick={() => actions.duplicate(item.id)}>Duplicate</button>
        <button onClick={() => actions.resetColour(item.id)}>Reset colour</button>
        <button className="danger" onClick={() => actions.remove(item.id)}>Remove</button>
        <button className="primary" style={{ gridColumn: '1 / -1' }} onClick={() => actions.select(null)}>Done</button>
      </div>
    </div>
  );
}
