import { useState } from 'react';
import { CAT } from '../lib/catalog.js';

export default function FurnitureCatalogue({ selected, actions }) {
  const [type, setType] = useState(Object.keys(CAT)[0]);
  return (
    <div className="card">
      <h2>Furniture</h2>
      <div className="row">
        <select id="type" aria-label="Furniture type" value={type} onChange={e => setType(e.target.value)}>
          {Object.keys(CAT).map(t => <option key={t}>{t}</option>)}
        </select>
        <button id="add" className="primary" onClick={() => actions.addItem(type)}>Add</button>
      </div>
      <div id="selected" className="chip">
        {selected ? `Selected: ${selected.t} (${selected.w} × ${selected.d} × ${selected.h} mm)` : 'Click an item to edit it.'}
      </div>
    </div>
  );
}
