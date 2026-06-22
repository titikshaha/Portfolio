export interface Feature {
  label: string;
  description?: string;
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  role: string;
  description: string;
  tech: string[];
  link?: string;
  githubLink?: string;
  color: string;
  emissiveColor: string;
  orbitRadius: number;
  size: number;
  features: Feature[];
  orbitSpeed: number;
  initialAngle: number;
}
