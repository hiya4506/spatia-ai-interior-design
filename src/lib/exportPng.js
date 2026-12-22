import { drawPlan } from './drawPlan.js';
import { check, narrow } from './geometry.js';

// Saves the floor plan (without selection marks) as a PNG download.
export function exportPng({ room, items, walk, sizes }) {
  return new Promise((resolve, reject) => {
    const plan = document.createElement('canvas');
    plan.width = 700; plan.height = 620;
    drawPlan(plan.getContext('2d'), { room, items, sel: -1, walk, sizes, issues: check(items, room).issues, gaps: narrow(items, room) });
    const out = document.createElement('canvas');
    out.width = 700; out.height = 650;
    const c = out.getContext('2d');
    c.fillStyle = '#f8f4ec'; c.fillRect(0, 0, 700, 650);
    c.drawImage(plan, 0, 0);
    c.fillStyle = '#5b4030'; c.font = '13px sans-serif';
    c.fillText(`FORMA floor plan · ${room.w} × ${room.l} mm`, 10, 640);
    out.toBlob(b => {
      if (!b) return reject(new Error('PNG export failed'));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'forma-floor-plan.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      resolve();
    });
  });
}
