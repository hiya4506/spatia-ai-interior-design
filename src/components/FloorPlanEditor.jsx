import { useEffect, useRef, useState } from 'react';
import { box, hit } from '../lib/geometry.js';
import { drawPlan, M, scaleOf } from '../lib/drawPlan.js';
import PropertiesEditor from './PropertiesEditor.jsx';
import Message from './Message.jsx';

export default function FloorPlanEditor({ project, analysis, msg, actions }) {
  const { room, items, sel, walk, sizes } = project;
  const canvas = useRef(null), wrap = useRef(null), drag = useRef(null);
  const [dragging, setDragging] = useState(false);
  const selIndex = items.findIndex(i => i.id === sel);
  const item = items[selIndex];

  useEffect(() => {
    drawPlan(canvas.current.getContext('2d'), { room, items, sel: selIndex, walk, sizes, issues: analysis.issues, gaps: analysis.gaps });
  }, [room, items, selIndex, walk, sizes, analysis]);

  // Pointer position in millimetres, plus a touch-friendly handle size.
  const point = e => {
    const r = canvas.current.getBoundingClientRect(), c = r.width / 700, s = scaleOf(room);
    return { x: ((e.clientX - r.left) / c - M) / s, y: ((e.clientY - r.top) / c - M) / s, w: 1, h: 1, tol: 16 / s / c };
  };
  const down = e => {
    const p = point(e), hb = item && box(item);
    if (item && Math.abs(p.x - (hb.x + hb.w)) < p.tol && Math.abs(p.y - (hb.y + hb.h)) < p.tol) {
      drag.current = { id: item.id, resize: true };
    } else {
      let id = null;
      for (let n = items.length - 1; n >= 0; n--) if (hit(box(items[n]), p)) { id = items[n].id; break; }
      actions.select(id);
      if (id == null) return;
      const i = items.find(v => v.id === id);
      drag.current = { id, dx: p.x - i.x, dy: p.y - i.y };
    }
    setDragging(true);
    canvas.current.setPointerCapture(e.pointerId);
  };
  const move = e => {
    const d = drag.current; if (!d) return;
    const p = point(e);
    if (d.resize) actions.dragResize(d.id, p); else actions.dragMove(d.id, p, d);
  };
  const up = () => { drag.current = null; setDragging(false); };

  return (
    <>
      <div className="head">
        <h2>Floor plan</h2>
        <div className="toolbar">
          <label className="toggle"><input id="sizes" type="checkbox" checked={sizes} onChange={e => actions.setToggle('sizes', e.target.checked)} /> Item sizes</label>
          <label className="toggle"><input id="walk" type="checkbox" checked={walk} onChange={e => actions.setToggle('walk', e.target.checked)} /> Clearances</label>
        </div>
      </div>
      <Message msg={msg} />
      <div id="wrap" ref={wrap}>
        <canvas id="plan" ref={canvas} width="700" height="620" aria-label="Floor plan editor"
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        {!items.length && (
          <div id="empty"><div><b>Your room is empty</b>Choose furniture on the left and press Add, or Generate 3 layouts.</div></div>
        )}
        {item && !dragging && <PropertiesEditor item={item} room={room} actions={actions} anchor={{ wrap, canvas }} />}
      </div>
      <p className="hint mouse">Drag to move. Drag the square corner to resize. R rotates, Delete removes, arrow keys nudge.</p>
      <p className="hint touch">Tap furniture to edit it. Drag the corner square to resize. Scroll the page using the margins around the plan.</p>
    </>
  );
}
