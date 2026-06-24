import { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import Planet from './Planet';
import FeatureSpheres from './FeatureSpheres';
import { projects } from '../data/projects';
import type { Project } from '../types';

// x = 0, 8, 16, 24, 32, 40 — well spaced for big planets
const BASE_X = projects.map((_, i) => i * 8.0);

// Sizes: Large → Small matching user's table
const SIZES = [2.8, 1.9, 2.5, 2.0, 1.65, 1.35];

interface SolarSystemProps {
  selectedId: string | null;
  onSelect: (project: Project | null) => void;
  scrollOffset: number;
}

export default function SolarSystem({ selectedId, onSelect, scrollOffset }: SolarSystemProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { camera } = useThree();

  const camPos    = useRef(new Vector3(4, 1.5, 14));
  const camLookAt = useRef(new Vector3(4, 0, 0));

  useEffect(() => {
    if (selectedId) {
      const idx = projects.findIndex(p => p.id === selectedId);
      const px  = BASE_X[idx];
      // Selected: camera pulls back and centres on planet, panel goes right
      camPos.current.set(px + 2, 1.5, 16);
      camLookAt.current.set(px, 0, 0);
    } else {
      const targetX = scrollOffset + 4;
      camPos.current.set(targetX, 1.5, 14);
      camLookAt.current.set(targetX, 0, 0);
    }
  }, [selectedId, scrollOffset]);

  useFrame((_, delta) => {
    // Smooth camera lerp — THIS is what makes scroll feel fluid
    camera.position.lerp(camPos.current, Math.min(1, delta * 3.5));
    camera.lookAt(camLookAt.current.x, camLookAt.current.y, camLookAt.current.z);
  });

  const getPos = (idx: number, project: Project): [number, number, number] => {
    const isSelected = project.id === selectedId;
    return [BASE_X[idx], 0, isSelected ? 1.5 : 0];
  };

  return (
    <group>
      {projects.map((project, idx) => {
        const isSelected = project.id === selectedId;
        const isDimmed   = !!selectedId && !isSelected;
        const pos        = getPos(idx, project);

        return (
          <group key={project.id}>
            <Planet
              project={project}
              position={pos}
              scale={SIZES[idx]}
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
                visible
              />
            )}
          </group>
        );
      })}
    </group>
  );
}
