import { useState, useCallback, useEffect, useRef } from 'react';
import Scene from './components/Scene';
import ProjectPanel from './components/ProjectPanel';
import type { Project } from './types';
import { projects } from './data/projects';
import './App.css';

// Planets at x = 0, 8, 16, 24, 32, 40.
// Camera z = 14, FOV 52 → visible width ≈ 16 units → shows ~2 big planets.
// Scroll range covers all 6.
const SCROLL_MIN = 0;
const SCROLL_MAX = 35;

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [scrollOffset, setScrollOffset] = useState(4); // start centred on planet 0–1

  // Velocity-based smooth scroll (no snapping)
  const velocityRef = useRef(0);
  const rafRef      = useRef<number>(0);

  const applyVelocity = useCallback(() => {
    if (Math.abs(velocityRef.current) < 0.01) return;
    setScrollOffset(prev => {
      const next = prev + velocityRef.current;
      return Math.max(SCROLL_MIN, Math.min(SCROLL_MAX, next));
    });
    velocityRef.current *= 0.88; // friction / deceleration
    rafRef.current = requestAnimationFrame(applyVelocity);
  }, []);

  // ── Wheel scroll ───────────────────────────────────────────────────────────
  const handleWheel = useCallback((e: WheelEvent) => {
    if (selectedProject) return;
    e.preventDefault();
    cancelAnimationFrame(rafRef.current);
    velocityRef.current += e.deltaY * 0.028 + e.deltaX * 0.028;
    velocityRef.current = Math.max(-4, Math.min(4, velocityRef.current));
    rafRef.current = requestAnimationFrame(applyVelocity);
  }, [selectedProject, applyVelocity]);

  // ── Touch swipe ────────────────────────────────────────────────────────────
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const handleTouchStart = useCallback((e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    cancelAnimationFrame(rafRef.current);
    velocityRef.current = 0;
  }, []);
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (selectedProject) return;
    const dx = touchStartX.current - e.touches[0].clientX;
    const dy = touchStartY.current - e.touches[0].clientY;
    if (Math.abs(dx) < Math.abs(dy)) return; // vertical swipe — ignore
    e.preventDefault();
    setScrollOffset(prev => Math.max(SCROLL_MIN, Math.min(SCROLL_MAX, prev + dx * 0.04)));
    touchStartX.current = e.touches[0].clientX;
  }, [selectedProject]);

  // ── ESC ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedProject(null); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // ── Attach listeners ───────────────────────────────────────────────────────
  useEffect(() => {
    const el = document.getElementById('canvas-wrap');
    if (!el) return;
    el.addEventListener('wheel',      handleWheel,     { passive: false });
    el.addEventListener('touchstart', handleTouchStart,{ passive: true  });
    el.addEventListener('touchmove',  handleTouchMove, { passive: false });
    return () => {
      el.removeEventListener('wheel',      handleWheel);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove',  handleTouchMove);
    };
  }, [handleWheel, handleTouchStart, handleTouchMove]);

  return (
    <div className="app-root">
      {/* CSS sun glow — left edge warm bloom */}
      <div className="sun-glow" />

      {/* Canvas */}
      <div id="canvas-wrap" className="canvas-container">
        <Scene
          selectedId={selectedProject?.id ?? null}
          onSelect={setSelectedProject}
          scrollOffset={scrollOffset}
        />
      </div>

      {/* Only "PORTFOLIO" label — nothing else */}
      {!selectedProject && (
        <div className="portfolio-label">— portfolio</div>
      )}

      {/* Scroll hint (bottom centre) */}
      {!selectedProject && (
        <div className="scroll-hint">scroll to explore</div>
      )}

      {/* Planet name labels at bottom */}
      {!selectedProject && (
        <div className="planet-dots">
          {projects.map((p, i) => (
            <button
              key={p.id}
              className="planet-dot"
              style={{ '--dot-color': p.color } as React.CSSProperties}
              onClick={() => setScrollOffset(Math.max(SCROLL_MIN, Math.min(SCROLL_MAX, i * 8)))}
              title={p.name}
            />
          ))}
        </div>
      )}

      {/* Project panel */}
      <ProjectPanel project={selectedProject} onClose={() => setSelectedProject(null)} />

      {/* Esc hint */}
      {selectedProject && <div className="esc-hint">esc · click space to return</div>}
    </div>
  );
}
