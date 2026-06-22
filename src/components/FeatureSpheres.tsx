import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import { Html } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import type { Feature } from '../types';

interface FeatureSpheresProps {
  features: Feature[];
  centerPosition: [number, number, number];
  color: string;
  visible: boolean;
}

export default function FeatureSpheres({
  features,
  centerPosition,
  color,
  visible,
}: FeatureSpheresProps) {
  const count = features.length;
  const radius = 3.5;

  return (
    <>
      {features.map((feature, i) => {
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const x = centerPosition[0] + Math.cos(angle) * radius;
        const y = centerPosition[1] + Math.sin(angle) * radius * 0.55;
        const z = centerPosition[2];

        return (
          <FeatureOrb
            key={feature.label}
            feature={feature}
            position={[x, y, z]}
            centerPosition={centerPosition}
            color={color}
            visible={visible}
            delay={i * 0.08}
          />
        );
      })}
    </>
  );
}

interface FeatureOrbProps {
  feature: Feature;
  position: [number, number, number];
  centerPosition: [number, number, number];
  color: string;
  visible: boolean;
  delay: number;
}

function FeatureOrb({ feature, position, color, visible, delay }: FeatureOrbProps) {
  const meshRef = useRef<Mesh>(null!);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 1.2 + delay * 10) * 0.002;
    }
  });

  return (
    <AnimatePresence>
      {visible && (
        <mesh ref={meshRef} position={position}>
          <sphereGeometry args={[0.22, 32, 32]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.6}
            roughness={0.3}
            metalness={0.4}
          />
          <Html
            center
            distanceFactor={12}
            style={{ pointerEvents: 'none' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.3 }}
              transition={{ delay, duration: 0.4, ease: 'backOut' }}
              style={{
                background: 'rgba(10,10,20,0.85)',
                border: `1px solid ${color}55`,
                borderRadius: '20px',
                padding: '4px 10px',
                color: '#e0e0ff',
                fontSize: '11px',
                fontFamily: 'Inter, sans-serif',
                whiteSpace: 'nowrap',
                backdropFilter: 'blur(8px)',
                marginTop: '-28px',
                boxShadow: `0 0 12px ${color}33`,
              }}
            >
              {feature.label}
            </motion.div>
          </Html>
        </mesh>
      )}
    </AnimatePresence>
  );
}
