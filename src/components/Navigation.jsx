// Project-level actions shown in the header.
export default function Navigation({ saved, onExport, onReset }) {
  return (
    <nav className="nav" aria-label="Project actions">
      <span id="saved" className={saved === 'error' ? 'bad' : ''} role="status">
        {saved === 'saved' ? '✓ Saved' : saved === 'error' ? 'Not saved' : ''}
      </span>
      <button id="png" onClick={onExport}><span className="btn-t">Export </span>PNG</button>
      <button id="reset" className="ghost danger" onClick={onReset}>Reset<span className="btn-t"> project</span></button>
    </nav>
  );
}
