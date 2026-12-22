import { useEffect, useRef, useState } from 'react';
import { draw3d } from '../lib/draw3d.js';

export default function Preview3D({ room, items, sel }) {
  const canvas = useRef(null);
  const [angle, setAngle] = useState(0);
  const selIndex = items.findIndex(i => i.id === sel);
  useEffect(() => { draw3d(canvas.current.getContext('2d'), { room, items, sel: selIndex, angle }); }, [room, items, selIndex, angle]);
  return (
    <div className="card">
      <div className="head">
        <h2>3D view</h2>
        <button id="view" onClick={() => setAngle(a => (a + 1) % 4)}>Turn view</button>
      </div>
      <canvas id="iso" ref={canvas} width="700" height="480" aria-label="3D room view" />
    </div>
  );
}
