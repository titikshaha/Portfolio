import { useState } from 'react';
import Scene from './components/Scene';
import HeroOverlay from './components/HeroOverlay';
import ProjectPanel from './components/ProjectPanel';
import type { Project } from './types';
import './App.css';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const handleSelect = (project: Project | null) => {
    setSelectedProject(project);
  };

  return (
    <div className="app-root">
      {/* Full-viewport 3D canvas */}
      <div className="canvas-container">
        <Scene
          selectedId={selectedProject?.id ?? null}
          onSelect={handleSelect}
        />
      </div>

      {/* HUD overlay — hides when panel is open for clean reading */}
      <HeroOverlay visible={!selectedProject} />

      {/* Project detail panel */}
      <ProjectPanel project={selectedProject} onClose={() => setSelectedProject(null)} />

      {/* Subtle escape hint when panel is open */}
      {selectedProject && (
        <div className="esc-hint">Press Esc or click space to return</div>
      )}

      {/* Keyboard: Escape to close */}
      <EscapeListener onEscape={() => setSelectedProject(null)} />
    </div>
  );
}

function EscapeListener({ onEscape }: { onEscape: () => void }) {
  useState(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEscape();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });
  return null;
}
