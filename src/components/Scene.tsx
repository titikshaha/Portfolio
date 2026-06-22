import { Canvas } from '@react-three/fiber';
import { Stars, OrbitControls } from '@react-three/drei';
import SolarSystem from './SolarSystem';
import type { Project } from '../types';
import { Suspense } from 'react';

interface SceneProps {
  selectedId: string | null;
  onSelect: (project: Project | null) => void;
}

export default function Scene({ selectedId, onSelect }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 10, 36], fov: 58 }}
      gl={{ antialias: true, alpha: false }}
      style={{ background: 'transparent' }}
      onPointerMissed={() => onSelect(null)}
    >
      {/* Ambient fill — very dark, deep space */}
      <ambientLight intensity={0.06} color="#1a1a3a" />

      {/* Rim light from top-right */}
      <directionalLight position={[20, 15, 10]} intensity={0.15} color="#6080ff" />

      {/* Stars background */}
      <Stars
        radius={200}
        depth={60}
        count={7000}
        factor={4}
        saturation={0.3}
        fade
        speed={0.4}
      />

      <Suspense fallback={null}>
        <SolarSystem selectedId={selectedId} onSelect={onSelect} />
      </Suspense>

      <OrbitControls
        enableZoom={true}
        enablePan={false}
        enableRotate={!selectedId}
        minDistance={18}
        maxDistance={70}
        maxPolarAngle={Math.PI * 0.65}
        minPolarAngle={Math.PI * 0.2}
        autoRotate={false}
        dampingFactor={0.06}
        enableDamping
      />
    </Canvas>
  );
}
