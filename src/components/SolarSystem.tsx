import { useState, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Group } from 'three';
import Planet from './Planet';
import FeatureSpheres from './FeatureSpheres';
import { projects } from '../data/projects';
import type { Project } from '../types';

interface SolarSystemProps {
  selectedId: string | null;
  onSelect: (project: Project | null) => void;
}

function Sun() {
  const meshRef = useRef<any>(null!);
  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.elapsedTime;
      meshRef.current.material.emissiveIntensity = 1.2 + Math.sin(t * 2.1) * 0.2;
    }
  });
  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <sphereGeometry args={[1.6, 64, 64]} />
      <meshStandardMaterial
        color="#FFF0C0"
        emissive="#FF9A00"
        emissiveIntensity={1.2}
        roughness={1}
        metalness={0}
      />
      {/* Corona glow */}
      <mesh>
        <sphereGeometry args={[2.2, 32, 32]} />
        <meshStandardMaterial
          color="#FF8C00"
          emissive="#FF6600"
          emissiveIntensity={0.4}
          transparent
          opacity={0.12}
          roughness={1}
        />
      </mesh>
    </mesh>
  );
}

function OrbitRing({ radius }: { radius: number }) {
  const points: number[] = [];
  const segments = 128;
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  }
  return (
    <line>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[new Float32Array(points), 3]}
        />
      </bufferGeometry>
      <lineBasicMaterial color="#334466" transparent opacity={0.18} />
    </line>
  );
}

export default function SolarSystem({ selectedId, onSelect }: SolarSystemProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const groupRef = useRef<Group>(null!);
  useThree(); // keep canvas context alive

  // Slow ambient rotation when nothing selected
  useFrame((_state, delta) => {
    if (groupRef.current && !selectedId) {
      groupRef.current.rotation.y += delta * 0.025;
    }
  });

  const getPlanetPosition = (project: Project): [number, number, number] => {
    return [project.orbitRadius, 0, 0];
  };

  const getSelectedPosition = (_project: Project): [number, number, number] => {
    return [-5, 0, 6];
  };

  return (
    <group ref={groupRef}>
      {/* Sun */}
      <Sun />
      <pointLight position={[0, 0, 0]} intensity={3.5} color="#FFA040" distance={80} decay={1.2} />

      {/* Orbit rings */}
      {projects.map((p) => (
        <OrbitRing key={`orbit-${p.id}`} radius={p.orbitRadius} />
      ))}

      {/* Planets */}
      {projects.map((project) => {
        const isSelected = project.id === selectedId;
        const isDimmed = !!selectedId && !isSelected;
        const pos = isSelected
          ? getSelectedPosition(project)
          : getPlanetPosition(project);

        return (
          <group key={project.id}>
            <Planet
              project={project}
              position={pos}
              isSelected={isSelected}
              isDimmed={isDimmed}
              onClick={() => onSelect(isSelected ? null : project)}
              onHover={setHoveredId}
              hoveredId={hoveredId}
            />
            {isSelected && (
              <FeatureSpheres
                features={project.features}
                centerPosition={pos}
                color={project.color}
                visible={isSelected}
              />
            )}
          </group>
        );
      })}
    </group>
  );
}
