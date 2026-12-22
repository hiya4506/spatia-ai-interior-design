import NumberField from './NumberField.jsx';

export default function RoomSettings({ room, actions }) {
  const { setRoomSize, setOpening } = actions;
  return (
    <div className="card">
      <h2>Room</h2>
      <div className="sub">Size</div>
      <div className="grid2">
        <NumberField label="Width (mm)" value={room.w} step={100} min={2000} max={10000} onCommit={v => setRoomSize('w', v)} />
        <NumberField label="Length (mm)" value={room.l} step={100} min={2000} max={10000} onCommit={v => setRoomSize('l', v)} />
      </div>
      <div className="sub">Door (south wall)</div>
      <div className="grid2">
        <NumberField label="From west (mm)" value={room.door.x} step={100} onCommit={v => setOpening('door', 'x', v)} />
        <NumberField label="Width (mm)" value={room.door.w} onCommit={v => setOpening('door', 'w', v)} />
      </div>
      <div className="sub">Window (north wall)</div>
      <div className="grid2">
        <NumberField label="From west (mm)" value={room.win.x} step={100} onCommit={v => setOpening('win', 'x', v)} />
        <NumberField label="Width (mm)" value={room.win.w} onCommit={v => setOpening('win', 'w', v)} />
      </div>
    </div>
  );
}
