import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import type { ModuleType } from '../App';
import { PlanetType, createPlanetTexture, createRingTexture, createCloudTexture } from './PlanetTextures';
import { SECTION_LABELS } from '../config/planets';

interface PlanetProps {
  displayName: string;
  section: ModuleType;
  orbitRadius: number;
  orbitSpeed: number;
  size: number;
  color: string;
  orbitColor: string;
  planetType: PlanetType;
  initialAngle: number;
  isActive: boolean;
  lowDetail: boolean;
  onClick: () => void;
  reportPosition: (pos: THREE.Vector3) => void;
}

export function Planet({
  displayName,
  section,
  orbitRadius,
  orbitSpeed,
  size,
  color,
  orbitColor,
  planetType,
  initialAngle,
  isActive,
  lowDetail,
  onClick,
  reportPosition,
}: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(initialAngle);
  const [hovered, setHovered] = useState(false);
  const [isLeft, setIsLeft] = useState(Math.cos(initialAngle) < 0);

  const segments = lowDetail ? 32 : 96; // Increased segments for smoother, realistic spheres
  const texture = useMemo(() => createPlanetTexture(planetType), [planetType]);
  const ringTexture = useMemo(
    () => (planetType === 'ringed' ? createRingTexture() : null),
    [planetType],
  );
  const cloudTexture = useMemo(
    () => (planetType === 'earth' ? createCloudTexture() : null),
    [planetType],
  );

  // Boost sizes by 85% globally to make celestial bodies look imposing, giant, and highly realistic
  const scaledSize = size * 1.85;

  // Generate circular points for thin, realistic, high-fidelity dashed orbits
  const orbitPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const segments = lowDetail ? 64 : 144;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      pts.push([Math.cos(theta) * orbitRadius, 0, Math.sin(theta) * orbitRadius]);
    }
    return pts;
  }, [orbitRadius, lowDetail]);

  // Orbit path calculations - pause orbiting if active/opened to let user analyze details
  useFrame((state, delta) => {
    if (!isActive) {
      angleRef.current += delta * orbitSpeed;
    }
    
    const group = groupRef.current;
    if (group) {
      group.position.x = Math.cos(angleRef.current) * orbitRadius;
      group.position.z = Math.sin(angleRef.current) * orbitRadius;
      
      const worldPos = new THREE.Vector3();
      group.getWorldPosition(worldPos);
      reportPosition(worldPos);

      // Reactively compute if the planet is on the left side of the scene
      const left = group.position.x < 0;
      if (left !== isLeft) {
        setIsLeft(left);
      }
    }
    
    // Smooth planetary rotation
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.15;
    }
    // Separate slightly faster rotation for Earth clouds
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.22;
      cloudsRef.current.rotation.x += delta * 0.04;
    }
    // Spin tactical scanner ring in reverse direction
    if (scanRingRef.current) {
      scanRingRef.current.rotation.z -= delta * 0.35;
    }
  });

  const scale = hovered || isActive ? 1.22 : 1.0;
  const highlight = hovered || isActive;
  const sectionLabel = section ? SECTION_LABELS[section] : 'SCENERY TELEMETRY';

  // Customize standard material roughness and metalness based on type
  const [roughness, metalness] = useMemo(() => {
    if (planetType === 'earth') return [0.3, 0.15];
    if (planetType === 'gas' || planetType === 'ringed' || planetType === 'uranus' || planetType === 'neptune') return [0.8, 0.0];
    return [0.7, 0.2]; // rocky planets
  }, [planetType]);

  // Procedural stats for HUD card
  const stats = useMemo(() => {
    return {
      temp: planetType === 'mercury' ? '430°C' : planetType === 'venus' ? '462°C' : planetType === 'earth' ? '15°C' : planetType === 'mars' ? '-63°C' : planetType === 'gas' ? '-108°C' : '-197°C',
      mass: (size * 10).toFixed(2) + ' E⊕',
      status: section ? 'NAV-LINKED' : 'SCENERY',
      sector: Math.floor(orbitRadius * 1.5).toString().padStart(2, '0')
    };
  }, [planetType, size, orbitRadius, section]);

  return (
    <group>
      {/* Dashed elegant glowing orbit line - matches photographic reference */}
      <Line
        points={orbitPoints}
        color="#00f5ff"
        dashed
        dashScale={1.0}
        dashSize={0.28}
        gapSize={0.2}
        lineWidth={1.0}
        transparent
        opacity={0.42}
      />

      <group ref={groupRef}>
        {/* Main Planet Sphere with high-relief procedural terrain bump mapping */}
        <mesh
          ref={meshRef}
          scale={scale}
          castShadow
          receiveShadow
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (section) {
              onClick();
            }
          }}
        >
          <sphereGeometry args={[scaledSize, segments, segments]} />
          <meshStandardMaterial
            map={texture}
            bumpMap={texture}
            bumpScale={scaledSize * 0.068} // Increased procedural height ridges for rich, physical realism
            roughness={roughness}
            metalness={metalness}
            emissive={color}
            emissiveIntensity={0.02} // subtle light bounce
          />
        </mesh>

        {/* Earth Realistic Cloud Layer */}
        {planetType === 'earth' && cloudTexture && (
          <mesh ref={cloudsRef} scale={scale * 1.018}>
            <sphereGeometry args={[scaledSize, segments, segments]} />
            <meshStandardMaterial
              map={cloudTexture}
              transparent
              opacity={0.65}
              depthWrite={false}
              blending={THREE.NormalBlending}
            />
          </mesh>
        )}

        {/* Saturn's Beautiful 3D Rings - supports shadow mapping */}
        {planetType === 'ringed' && ringTexture && (
          <mesh rotation={[Math.PI / 2 - 0.18, 0, 0.05]} scale={scale} castShadow receiveShadow>
            <ringGeometry args={[scaledSize * 1.42, scaledSize * 2.8, lowDetail ? 48 : 80]} />
            <meshStandardMaterial
              map={ringTexture}
              side={THREE.DoubleSide}
              transparent
              opacity={0.88}
              roughness={0.75}
              metalness={0.05}
            />
          </mesh>
        )}

        {/* Active Telemetry Equator Scan Ring */}
        {highlight && (
          <mesh ref={scanRingRef} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[scaledSize * scale * 1.12, scaledSize * scale * 1.15, 36]} />
            <meshBasicMaterial 
              color="#00ffcc" 
              transparent 
              opacity={0.26} 
              side={THREE.DoubleSide} 
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}

        {/* Atmosphere Volumetric Silhouette Glow - Inner dense scattering layer */}
        <mesh scale={scale * 1.05}>
          <sphereGeometry args={[scaledSize, 24, 24]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={highlight ? 0.38 : 0.12}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Atmosphere Volumetric Silhouette Glow - Outer soft volumetric aura */}
        <mesh scale={scale * 1.14}>
          <sphereGeometry args={[scaledSize, 20, 20]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={highlight ? 0.18 : 0.04}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Hover Double-Glow Highlight Shell */}
        {highlight && (
          <mesh scale={scale * 1.2}>
            <sphereGeometry args={[scaledSize, 16, 16]} />
            <meshBasicMaterial
              color="#00d4ff"
              transparent
              opacity={0.06}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.BackSide}
            />
          </mesh>
        )}

        {/* Sleek Floating Section Text Overlay centered directly on top of the planet */}
        <Html 
          center 
          position={[0, 0, 0]} 
          style={{ pointerEvents: 'none' }}
        >
          <div 
            className="select-none pointer-events-auto cursor-pointer group text-[#00ffcc] hover:text-white transition-all duration-300 font-bold tracking-[0.24em]"
            onClick={(e) => {
              e.stopPropagation();
              if (section) onClick();
            }}
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: '11.5px',
              textShadow: highlight ? '0 0 12px rgba(0, 255, 204, 0.95), 0 0 4px rgba(0, 255, 204, 0.5)' : '0 0 8px rgba(0, 255, 204, 0.7)',
              transform: hovered ? 'scale(1.14) translateY(-2px)' : 'scale(1.0)',
              transition: 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), color 0.25s ease',
              whiteSpace: 'nowrap',
              color: highlight ? '#ffffff' : '#00ffcc'
            }}
          >
            {sectionLabel.toUpperCase()}
          </div>
        </Html>
      </group>
    </group>
  );
}
