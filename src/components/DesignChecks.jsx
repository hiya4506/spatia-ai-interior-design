import { vastu } from '../lib/geometry.js';

const List = ({ items }) => <ul>{items.map((t, n) => <li key={n}>{t}</li>)}</ul>;

export default function DesignChecks({ analysis, items, walk, bench }) {
  const tips = [...vastu(items), ...(walk ? analysis.gaps.map(g => g.m) : [])];
  return (
    <div className="card">
      <h2>Design checks</h2>
      <div id="report" aria-live="polite">
        {analysis.issues.length
          ? <div className="err"><b>Layout errors to fix</b><List items={analysis.issues.map(i => i.m)} /></div>
          : <p className="okline">✓ All fit checks pass.</p>}
        {tips.length > 0 && <div className="tip"><b>Optional suggestions</b><List items={tips} /></div>}
        {bench && (
          <div className="tip">
            <b>Layout benchmark</b>
            <p>30 attempts each, {bench.count} items</p>
            <p>Random placement: {bench.random}</p>
            <p>Wall-aligned heuristic: {bench.wall}</p>
          </div>
        )}
      </div>
    </div>
  );
}
