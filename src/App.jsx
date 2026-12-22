import { useEffect, useState } from 'react';
import { useProject } from './hooks/useProject.js';
import AppLayout from './components/AppLayout.jsx';
import Header from './components/Header.jsx';
import Navigation from './components/Navigation.jsx';
import RoomSettings from './components/RoomSettings.jsx';
import FurnitureCatalogue from './components/FurnitureCatalogue.jsx';
import LayoutComparison from './components/LayoutComparison.jsx';
import FloorPlanEditor from './components/FloorPlanEditor.jsx';
import Preview3D from './components/Preview3D.jsx';
import DesignChecks from './components/DesignChecks.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';

export default function App() {
  const { project, analysis, msg, busy, saved, bench, actions } = useProject();
  const [confirmReset, setConfirmReset] = useState(false);
  const { room, items, sel, layouts, current } = project;

  useEffect(() => {
    const onKey = e => {
      if (confirmReset || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      actions.shortcut(e);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmReset, actions]);

  return (
    <>
      <AppLayout
        header={<Header><Navigation saved={saved} onExport={actions.exportPng} onReset={() => setConfirmReset(true)} /></Header>}
        sidebar={<>
          <RoomSettings room={room} actions={actions} />
          <FurnitureCatalogue selected={items.find(i => i.id === sel)} actions={actions} />
          <LayoutComparison layouts={layouts} current={current} room={room} busy={busy} actions={actions} />
        </>}
        stage={<FloorPlanEditor project={project} analysis={analysis} msg={msg} actions={actions} />}
        aside={<>
          <Preview3D room={room} items={items} sel={sel} />
          <DesignChecks analysis={analysis} items={items} walk={project.walk} bench={bench} />
        </>}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Reset this project?"
        body="All furniture, room settings and layouts will be deleted. This cannot be undone."
        confirmLabel="Yes, reset"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => { setConfirmReset(false); actions.reset(); }}
      />
    </>
  );
}
