export default function Header({ children }) {
  return (
    <header className="topbar">
      <div className="in">
        <div className="brand">
          <div className="logo" aria-hidden="true">F</div>
          <div><h1>FORMA</h1><small>Interior layout planner</small></div>
        </div>
        <div className="spacer" />
        {children}
      </div>
    </header>
  );
}
