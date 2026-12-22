export function line(c,pts,col,width=1){c.beginPath();pts.forEach((p,n)=>c[n?'lineTo':'moveTo'](...p));c.strokeStyle=col;c.lineWidth=width;c.stroke()}
export function text(t, x, y, a = 0, size = 13, c) {
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#2f2118'; c.font = size + 'px sans-serif'; c.textAlign = 'center'; c.fillText(t, 0, 0); c.restore();
}
