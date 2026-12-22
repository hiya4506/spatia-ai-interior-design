// Page shell: header on top, then sidebar | floor plan | preview columns.
export default function AppLayout({ header, sidebar, stage, aside }) {
  return (
    <>
      {header}
      <div className="workspace">
        <aside className="side">{sidebar}</aside>
        <section className="card stage">{stage}</section>
        <aside className="side-r">{aside}</aside>
      </div>
    </>
  );
}
