import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Color } from 'three';
import type { Project } from '../types';

interface PlanetProps {
  project: Project;
  position: [number, number, number];
  isSelected: boolean;
  isDimmed: boolean;
  onClick: () => void;
  onHover: (id: string | null) => void;
  hoveredId: string | null;
}

export default function Planet({
  project,
  position,
  isSelected,
  isDimmed,
  onClick,
  onHover,
  hoveredId,
}: PlanetProps) {
  const meshRef = useRef<Mesh>(null!);
  const isHovered = hoveredId === project.id;

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.4;

      // Smooth emissive intensity transitions
      const mat = meshRef.current.material as any;
      if (isSelected) {
        mat.emissiveIntensity += (1.2 - mat.emissiveIntensity) * 0.05;
      } else if (isHovered) {
        mat.emissiveIntensity += (0.8 - mat.emissiveIntensity) * 0.08;
      } else if (isDimmed) {
        mat.emissiveIntensity += (0.05 - mat.emissiveIntensity) * 0.05;
      } else {
        mat.emissiveIntensity += (0.3 - mat.emissiveIntensity) * 0.05;
      }

      // Opacity dimming
      mat.opacity += ((isDimmed && !isSelected ? 0.25 : 1.0) - mat.opacity) * 0.05;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(project.id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = 'auto';
      }}
    >
      <sphereGeometry args={[project.size, 64, 64]} />
      <meshStandardMaterial
        color={new Color(project.color)}
        emissive={new Color(project.emissiveColor)}
        emissiveIntensity={0.3}
        roughness={0.75}
        metalness={0.2}
        transparent
        opacity={1}
      />
    </mesh>
  );
}
