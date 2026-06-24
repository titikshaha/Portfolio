import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import SolarSystem from './SolarSystem';
import type { Project } from '../types';
import { Suspense } from 'react';

interface SceneProps {
  selectedId: string | null;
  onSelect: (project: Project | null) => void;
  scrollOffset: number;
}

export default function Scene({ selectedId, onSelect, scrollOffset }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [8, 2.5, 14], fov: 52 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: 3 /* ACESFilmic */ }}
      dpr={[1, 2]}
      onPointerMissed={() => onSelect(null)}
    >
      {/* Very dim ambient — near-black space */}
      <ambientLight intensity={0.06} color="#080818" />

      {/* ── VISIBLE SUN: warm pointLight close to scene edge ────────────────
          At x = -8: when camera is at x = 8, the sun is ~16 units to the left.
          The scene's left edge (FOV 52, z=14) is at roughly x = 8 - 14*tan(26°) = 8-6.8 ≈ 1.
          The sun is off-screen left but casts VERY visible light on planet surfaces.  */}
      <pointLight
        position={[-6, 2, 10]}
        intensity={18}
        color="#FFC040"
        distance={80}
        decay={1.2}
      />
      {/* Secondary bounce — cooler highlight */}
      <pointLight
        position={[-4, 6, 18]}
        intensity={3}
        color="#FFE090"
        distance={60}
        decay={1.5}
      />

      {/* Stars background */}
      <Stars radius={200} depth={60} count={7000} factor={4} saturation={0.15} fade speed={0.25} />

      <Suspense fallback={null}>
        <SolarSystem selectedId={selectedId} onSelect={onSelect} scrollOffset={scrollOffset} />
      </Suspense>

      {/* Postprocessing: Bloom makes bright surfaces glow */}
      <EffectComposer multisampling={0}>
        <Bloom
          blendFunction={BlendFunction.ADD}
          intensity={0.85}
          luminanceThreshold={0.55}
          luminanceSmoothing={0.3}
          mipmapBlur
        />
      </EffectComposer>
    </Canvas>
  );
}
