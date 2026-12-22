import { useEffect, useState } from 'react';

// Number input that validates when you leave it (or press Enter).
// Invalid input is rejected by the parent and the field returns to its last good value.
export default function NumberField({ label, value, onCommit, step = 50, min, max }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = () => {
    if (draft !== String(value)) onCommit(draft);
    setDraft(String(value));
  };
  return (
    <label className="f">
      {label}
      <input type="number" value={draft} step={step} min={min} max={max}
        onChange={e => setDraft(e.target.value)} onBlur={commit}
        onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
    </label>
  );
}
