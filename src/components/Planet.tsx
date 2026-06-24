import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, MeshStandardMaterial, ShaderMaterial, Color, AdditiveBlending } from 'three';
import type { Project } from '../types';
import { createPlanetTexture } from '../utils/planetTexture';

// Atmosphere rim glow — additive shell
const ATM_VERT = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vWorldPos    = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position  = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const ATM_FRAG = /* glsl */ `
  uniform vec3  uAtmColor;
  uniform float uOpacity;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = abs(dot(normalize(vWorldNormal), V));
    float rim = pow(1.0 - NdotV, 3.5);
    gl_FragColor = vec4(uAtmColor * rim, rim * uOpacity);
  }
`;

// Per-planet atmosphere colour
const ATM_COLORS: Record<string, string> = {
  shosha:     '#9050F0',
  polygon:    '#20D0A0',
  builtattic: '#FF8030',
  artryst:    '#FF6090',
  emotion:    '#4090D8',
  seo:        '#305878',
};

interface PlanetProps {
  project: Project;
  position: [number, number, number];
  scale: number;
  isSelected: boolean;
  isDimmed: boolean;
  onClick: () => void;
  onHover: (id: string | null) => void;
  hoveredId: string | null;
}

export default function Planet({
  project, position, scale, isSelected, isDimmed, onClick, onHover, hoveredId,
}: PlanetProps) {
  const meshRef = useRef<Mesh>(null!);
  const atmRef  = useRef<Mesh>(null!);

  const isHovered = hoveredId === project.id;

  // Generate rich domain-warped canvas texture once
  const texture = useMemo(() => createPlanetTexture(project.id), [project.id]);

  // Atmosphere rim shader uniforms
  const atmUniforms = useMemo(() => ({
    uAtmColor: { value: new Color(ATM_COLORS[project.id] ?? '#6080C0') },
    uOpacity:  { value: 0 },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [project.id]);

  useFrame((_, delta) => {
    if (!meshRef.current || !atmRef.current) return;

    // Slow axial spin
    meshRef.current.rotation.y += delta * (isSelected ? 0.08 : 0.16);
    atmRef.current.rotation.y = meshRef.current.rotation.y;

    // Scale lerp
    const targetScale = isSelected ? scale * 1.1 : isDimmed ? scale * 0.65 : scale;
    const cur = meshRef.current.scale.x;
    const ns  = cur + (targetScale - cur) * 0.06;
    meshRef.current.scale.setScalar(ns);
    atmRef.current.scale.setScalar(ns * 1.045);

    // Dim opacity on body
    const mat = meshRef.current.material as MeshStandardMaterial;
    const targetOpacity = isDimmed && !isSelected ? 0.18 : 1.0;
    mat.opacity += (targetOpacity - mat.opacity) * 0.06;

    // Atmosphere opacity
    const atmMat = atmRef.current.material as ShaderMaterial;
    const targetAtm = isDimmed && !isSelected ? 0.0 : isSelected || isHovered ? 0.8 : 0.55;
    atmMat.uniforms.uOpacity.value += (targetAtm - atmMat.uniforms.uOpacity.value) * 0.05;
  });

  return (
    <group>
      {/* Planet sphere */}
      <mesh
        ref={meshRef}
        position={position}
        scale={[scale, scale, scale]}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={(e) => { e.stopPropagation(); onHover(project.id); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { onHover(null); document.body.style.cursor = 'auto'; }}
      >
        <sphereGeometry args={[1, 96, 96]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.78}
          metalness={0.06}
          transparent
          opacity={1}
          envMapIntensity={0.2}
        />
      </mesh>

      {/* Atmosphere glow shell — additive, slightly larger */}
      <mesh ref={atmRef} position={position} scale={[scale * 1.045, scale * 1.045, scale * 1.045]}>
        <sphereGeometry args={[1, 48, 48]} />
        <shaderMaterial
          vertexShader={ATM_VERT}
          fragmentShader={ATM_FRAG}
          uniforms={atmUniforms}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
          side={2} /* BackSide */
        />
      </mesh>
    </group>
  );
}
