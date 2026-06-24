import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Mesh } from 'three';
import type { Feature } from '../types';

interface FeatureSpheresProps {
  features: Feature[];
  centerPosition: [number, number, number];
  color: string;
  visible: boolean;
}

export default function FeatureSpheres({ features, centerPosition, color, visible }: FeatureSpheresProps) {
  if (!visible) return null;
  const count = features.length;

  return (
    <>
      {features.map((feature, i) => {
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const r = 4.0;
        const x = centerPosition[0] + Math.cos(angle) * r;
        const y = centerPosition[1] + Math.sin(angle) * r * 0.45;
        const z = centerPosition[2] + 0.5;
        return (
          <FeatureOrb key={feature.label} feature={feature} position={[x, y, z]} color={color} index={i} />
        );
      })}
    </>
  );
}

function FeatureOrb({
  feature,
  position,
  color,
  index,
}: {
  feature: Feature;
  position: [number, number, number];
  color: string;
  index: number;
}) {
  const meshRef = useRef<Mesh>(null!);

  useFrame(state => {
    if (!meshRef.current) return;
    meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.1 + index * 1.4) * 0.08;
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.10, 16, 16]} />
      <meshBasicMaterial color={color} />
      <Html center distanceFactor={12} style={{ pointerEvents: 'none', userSelect: 'none' }}>
        <div style={{
          background: 'rgba(4, 4, 18, 0.72)',
          border: `1px solid ${color}50`,
          borderRadius: '6px',
          padding: '3px 10px',
          fontSize: '9.5px',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 500,
          letterSpacing: '0.04em',
          color: '#d8dcff',
          whiteSpace: 'nowrap',
          backdropFilter: 'blur(12px)',
          marginTop: '-22px',
          boxShadow: `0 0 14px ${color}28`,
        }}>
          {feature.label}
        </div>
      </Html>
    </mesh>
  );
}
