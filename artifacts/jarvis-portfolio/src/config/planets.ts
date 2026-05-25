import type { ModuleType } from '../App';
import type { PlanetType } from '../components/PlanetTextures';

export interface PlanetConfig {
  id: string;
  displayName: string;
  section: ModuleType;
  orbitRadius: number;
  size: number;
  color: string;
  orbitColor: string;
  planetType: PlanetType;
  orbitSpeed: number;
  initialAngle: number;
}

export const PLANETS: PlanetConfig[] = [
  {
    id: 'earth',
    displayName: 'EARTH',
    section: 'ABOUT',
    orbitRadius: 8.5,
    size: 0.52,
    color: '#2b82c9',
    orbitColor: '#00d4ff',
    planetType: 'earth',
    orbitSpeed: 0.085, // Increased from 0.04
    initialAngle: 3.75,
  },
  {
    id: 'mars',
    displayName: 'MARS',
    section: 'PROJECTS',
    orbitRadius: 12.0,
    size: 0.48,
    color: '#c1440e',
    orbitColor: '#00d4ff',
    planetType: 'mars',
    orbitSpeed: 0.07, // Increased from 0.032
    initialAngle: 5.35,
  },
  {
    id: 'venus',
    displayName: 'VENUS',
    section: 'SKILLS',
    orbitRadius: 15.5,
    size: 0.65,
    color: '#00ffcc',
    orbitColor: '#00d4ff',
    planetType: 'dark',
    orbitSpeed: 0.058, // Increased from 0.026
    initialAngle: 3.14,
  },
  {
    id: 'jupiter',
    displayName: 'JUPITER',
    section: 'EXPERIENCE',
    orbitRadius: 19.5,
    size: 1.15,
    color: '#b07f35',
    orbitColor: '#00d4ff',
    planetType: 'gas',
    orbitSpeed: 0.042, // Increased from 0.018
    initialAngle: 0.15,
  },
  {
    id: 'mercury',
    displayName: 'MERCURY',
    section: 'RESUME',
    orbitRadius: 23.5,
    size: 0.5,
    color: '#8b857a',
    orbitColor: '#00d4ff',
    planetType: 'mercury',
    orbitSpeed: 0.031, // Increased from 0.014
    initialAngle: 2.35,
  },
  {
    id: 'saturn',
    displayName: 'SATURN',
    section: 'CONTACT',
    orbitRadius: 28.0,
    size: 0.95,
    color: '#e2bf7d',
    orbitColor: '#00d4ff',
    planetType: 'ringed',
    orbitSpeed: 0.022, // Increased from 0.01
    initialAngle: 0.85,
  },
];

export const SECTION_LABELS: Record<NonNullable<ModuleType>, string> = {
  ABOUT: 'About',
  SKILLS: 'Skills',
  PROJECTS: 'Projects',
  EXPERIENCE: 'Experience',
  RESUME: 'Resume',
  CONTACT: 'Contact',
};
