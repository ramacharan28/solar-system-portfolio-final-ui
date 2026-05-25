import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SpaceshipProps {
  activePlanetPos: THREE.Vector3 | null;
  isWarping: boolean;
}

export function Spaceship({ activePlanetPos, isWarping }: SpaceshipProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  // 4 engine thruster exhaust cone refs for the Guardians starship horizontal layout
  const thrusterL2Ref = useRef<THREE.Mesh>(null);
  const thrusterL1Ref = useRef<THREE.Mesh>(null);
  const thrusterR1Ref = useRef<THREE.Mesh>(null);
  const thrusterR2Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const group = groupRef.current;
    if (!group) return;

    // Idle floating zero-gravity drift
    if (!isWarping) {
      group.position.y = Math.sin(time * 1.5) * 0.15;
      group.position.x = Math.sin(time * 0.8) * 0.08;
      
      // Face towards active planet or face the Sun (center)
      if (activePlanetPos) {
        const targetRot = Math.atan2(
          activePlanetPos.x - group.parent!.position.x,
          activePlanetPos.z - group.parent!.position.z
        );
        group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRot + Math.PI, 0.05);
      } else {
        // Face the Sun
        group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, Math.PI, 0.03);
      }
      group.rotation.z = Math.sin(time * 1.2) * 0.03; // slight roll
      group.rotation.x = Math.sin(time * 0.6) * 0.02; // slight pitch
    } else {
      // Warp flight aerodynamic angling and vibration
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, -0.12, 0.1);
      group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, Math.sin(time * 18.0) * 0.015, 0.25);
    }

    // Dynamic thruster pulsing glow animations
    const pulse = 1.0 + Math.sin(time * 35.0) * 0.12 + (isWarping ? 0.35 : 0.0);
    const plumeZ = 0.68 + (isWarping ? 0.72 : 0.0);

    if (thrusterL2Ref.current) {
      thrusterL2Ref.current.scale.set(pulse * 0.42, pulse * 0.42, plumeZ);
    }
    if (thrusterL1Ref.current) {
      thrusterL1Ref.current.scale.set(pulse * 0.58, pulse * 0.58, plumeZ * 1.15);
    }
    if (thrusterR1Ref.current) {
      thrusterR1Ref.current.scale.set(pulse * 0.58, pulse * 0.58, plumeZ * 1.15);
    }
    if (thrusterR2Ref.current) {
      thrusterR2Ref.current.scale.set(pulse * 0.42, pulse * 0.42, plumeZ);
    }
  });

  return (
    <group ref={groupRef}>
      {/* 2.2x Scale for a detailed, high-fidelity hero asset presence */}
      <group scale={[2.2, 2.2, 2.2]}>
        
        {/* =========================================================
            1. CENTRAL FUSELAGE - BIRD-LIKE MILANO WIDE CHASSIS
            ========================================================= */}
        <group>
          {/* Main Wide Body Core */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.82, 0.28, 1.4]} />
            <meshStandardMaterial 
              color="#9aaec4" // Silver-blue steel plating
              roughness={0.24} 
              metalness={0.88}
              emissive="#0d1b2e"
              emissiveIntensity={0.4}
            />
          </mesh>

          {/* Underbelly plate */}
          <mesh position={[0, -0.15, 0]} castShadow>
            <boxGeometry args={[0.7, 0.12, 1.1]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.92} />
          </mesh>

          {/* Aggressive flattened bird-beak nose cone */}
          <mesh position={[0, -0.04, -1.0]} scale={[1.4, 0.42, 1.0]} rotation={[Math.PI, 0, 0]} castShadow>
            <coneGeometry args={[0.3, 0.72, 4]} />
            <meshStandardMaterial 
              color="#a8b2c1" 
              roughness={0.18} 
              metalness={0.94} 
            />
          </mesh>

          {/* Center nose dorsal armor ridge */}
          <mesh position={[0, 0.14, -0.65]} rotation={[-0.15, 0, 0]}>
            <boxGeometry args={[0.16, 0.08, 0.7]} />
            <meshStandardMaterial color="#f97316" roughness={0.2} metalness={0.9} /> {/* Radiant GoG Orange Accent */}
          </mesh>

          {/* Left/Right fuselage flank armor plates (Dark Gunmetal Grey) */}
          <mesh position={[-0.45, 0.02, -0.1]} rotation={[0, 0.1, 0.12]} castShadow>
            <boxGeometry args={[0.12, 0.24, 1.1]} />
            <meshStandardMaterial color="#334155" roughness={0.22} metalness={0.95} /> {/* Dark Gunmetal Slate */}
          </mesh>
          <mesh position={[0.45, 0.02, -0.1]} rotation={[0, -0.1, -0.12]} castShadow>
            <boxGeometry args={[0.12, 0.24, 1.1]} />
            <meshStandardMaterial color="#334155" roughness={0.22} metalness={0.95} />
          </mesh>

          {/* Expansive Faceted Panoramic Cockpit Canopy (Glowing Hot-Orange HUD glass) */}
          <mesh position={[0, 0.18, -0.22]} rotation={[-0.22, 0, 0]} castShadow>
            <sphereGeometry args={[0.26, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#ff6600"
              roughness={0.01}
              metalness={0.98}
              emissive="#ff5500"
              emissiveIntensity={1.3}
              transparent
              opacity={0.82}
            />
          </mesh>

          {/* Cockpit canopy metallic window frames */}
          <mesh position={[0, 0.19, -0.21]} rotation={[-0.22, 0, 0]}>
            <sphereGeometry args={[0.27, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#1e293b"
              roughness={0.35}
              metalness={0.95}
              wireframe
            />
          </mesh>
        </group>

        {/* =========================================================
            2. AGGRESSIVE FORWARD-SWEPT WING ASSEMBLIES
            ========================================================= */}
        
        {/* LEFT WING (Bird-like layered sweeping forward) */}
        <group position={[-0.4, 0.02, -0.1]} rotation={[0.08, 0.44, 0.12]}>
          {/* Main wing swept structural spar */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.2, 0.06, 0.58]} />
            <meshStandardMaterial color="#343f50" roughness={0.2} metalness={0.95} /> {/* Dark Slate Spar */}
          </mesh>

          {/* Striking orange dorsal wing plate */}
          <mesh position={[-0.25, 0.04, 0.02]} rotation={[0, 0.05, 0]}>
            <boxGeometry args={[0.7, 0.02, 0.35]} />
            <meshStandardMaterial color="#f97316" roughness={0.18} metalness={0.92} /> {/* Orange inlay */}
          </mesh>

          {/* Milano layered outer "feather" wingtips (3 split stabilizer flaps) */}
          {/* Upper feather */}
          <mesh position={[-0.85, 0.06, -0.15]} rotation={[0, -0.22, 0.1]} castShadow>
            <boxGeometry args={[0.65, 0.02, 0.18]} />
            <meshStandardMaterial color="#a1a1aa" roughness={0.24} metalness={0.9} />
          </mesh>
          {/* Center feather */}
          <mesh position={[-0.92, 0.0, -0.02]} rotation={[0, -0.32, 0.05]} castShadow>
            <boxGeometry args={[0.75, 0.02, 0.18]} />
            <meshStandardMaterial color="#f97316" roughness={0.2} metalness={0.9} />
          </mesh>
          {/* Lower feather */}
          <mesh position={[-0.85, -0.06, 0.12]} rotation={[0, -0.42, 0.0]} castShadow>
            <boxGeometry args={[0.65, 0.02, 0.18]} />
            <meshStandardMaterial color="#475569" roughness={0.2} metalness={0.9} /> {/* Slate Feather */}
          </mesh>

          {/* Under-wing laser cannon and emitter */}
          <group position={[-0.32, -0.08, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.038, 0.038, 0.52, 8]} />
              <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.92} />
            </mesh>
            <mesh position={[0, -0.27, 0]}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshBasicMaterial color="#00ffea" />
            </mesh>
          </group>

          {/* Glowing neon alignment thruster strip */}
          <mesh position={[-0.38, 0.04, 0.22]} rotation={[0, -0.05, 0]}>
            <boxGeometry args={[0.65, 0.015, 0.03]} />
            <meshBasicMaterial color="#00ffea" transparent opacity={0.95} />
          </mesh>
        </group>

        {/* RIGHT WING (Bird-like layered sweeping forward) */}
        <group position={[0.4, 0.02, -0.1]} rotation={[0.08, -0.44, -0.12]}>
          {/* Main wing swept structural spar */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.2, 0.06, 0.58]} />
            <meshStandardMaterial color="#343f50" roughness={0.2} metalness={0.95} /> {/* Dark Slate Spar */}
          </mesh>

          {/* Striking orange dorsal wing plate */}
          <mesh position={[0.25, 0.04, 0.02]} rotation={[0, -0.05, 0]}>
            <boxGeometry args={[0.7, 0.02, 0.35]} />
            <meshStandardMaterial color="#f97316" roughness={0.18} metalness={0.92} /> {/* Orange inlay */}
          </mesh>

          {/* Milano layered outer "feather" wingtips (3 split stabilizer flaps) */}
          {/* Upper feather */}
          <mesh position={[0.85, 0.06, -0.15]} rotation={[0, 0.22, -0.1]} castShadow>
            <boxGeometry args={[0.65, 0.02, 0.18]} />
            <meshStandardMaterial color="#a1a1aa" roughness={0.24} metalness={0.9} />
          </mesh>
          {/* Center feather */}
          <mesh position={[0.92, 0.0, -0.02]} rotation={[0, 0.32, -0.05]} castShadow>
            <boxGeometry args={[0.75, 0.02, 0.18]} />
            <meshStandardMaterial color="#f97316" roughness={0.2} metalness={0.9} />
          </mesh>
          {/* Lower feather */}
          <mesh position={[0.85, -0.06, 0.12]} rotation={[0, 0.42, 0.0]} castShadow>
            <boxGeometry args={[0.65, 0.02, 0.18]} />
            <meshStandardMaterial color="#475569" roughness={0.2} metalness={0.9} /> {/* Slate Feather */}
          </mesh>

          {/* Under-wing laser cannon and emitter */}
          <group position={[0.32, -0.08, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.038, 0.038, 0.52, 8]} />
              <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.92} />
            </mesh>
            <mesh position={[0, -0.27, 0]}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshBasicMaterial color="#00ffea" />
            </mesh>
          </group>

          {/* Glowing neon alignment thruster strip */}
          <mesh position={[0.38, 0.04, 0.22]} rotation={[0, 0.05, 0]}>
            <boxGeometry args={[0.65, 0.015, 0.03]} />
            <meshBasicMaterial color="#00ffea" transparent opacity={0.95} />
          </mesh>
        </group>

        {/* =========================================================
            3. STABILIZER VERTICAL TAIL FINS
            ========================================================= */}
        {/* Left vertical tail fin */}
        <group position={[-0.18, 0.22, 0.5]} rotation={[0.22, 0.1, -0.28]}>
          <mesh castShadow>
            <boxGeometry args={[0.03, 0.48, 0.32]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.95} />
          </mesh>
          {/* Orange trim line */}
          <mesh position={[-0.02, 0.12, 0.0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.01, 0.2, 0.08]} />
            <meshStandardMaterial color="#f97316" />
          </mesh>
        </group>

        {/* Right vertical tail fin */}
        <group position={[0.18, 0.22, 0.5]} rotation={[0.22, -0.1, 0.28]}>
          <mesh castShadow>
            <boxGeometry args={[0.03, 0.48, 0.32]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.95} />
          </mesh>
          {/* Orange trim line */}
          <mesh position={[0.02, 0.12, 0.0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.01, 0.2, 0.08]} />
            <meshStandardMaterial color="#f97316" />
          </mesh>
        </group>

        {/* =========================================================
            4. HORIZONTAL CLUSTER OF FOUR CIRCULAR THRUSTERS
            ========================================================= */}
        {/* Outer Left Thruster Bell */}
        <mesh position={[-0.32, -0.04, 0.72]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.075, 0.22, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.9} />
        </mesh>
        
        {/* Inner Left Thruster Bell (LARGER) */}
        <mesh position={[-0.12, -0.02, 0.75]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.095, 0.25, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.95} />
        </mesh>

        {/* Inner Right Thruster Bell (LARGER) */}
        <mesh position={[0.12, -0.02, 0.75]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.095, 0.25, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.95} />
        </mesh>

        {/* Outer Right Thruster Bell */}
        <mesh position={[0.32, -0.04, 0.72]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.075, 0.22, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.9} />
        </mesh>

        {/* =========================================================
            5. NEON CYAN ENGINE EXHAUST PLUMES (Additive Glow)
            ========================================================= */}
        {/* Outer Left Plume */}
        <mesh ref={thrusterL2Ref} position={[-0.32, -0.04, 0.98]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.075, 0.65, 12]} />
          <meshBasicMaterial
            color="#00ffff"
            transparent
            opacity={0.8}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Inner Left Plume (LARGER) */}
        <mesh ref={thrusterL1Ref} position={[-0.12, -0.02, 1.05]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.1, 0.95, 12]} />
          <meshBasicMaterial
            color="#00ffa2"
            transparent
            opacity={0.92}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Inner Right Plume (LARGER) */}
        <mesh ref={thrusterR1Ref} position={[0.12, -0.02, 1.05]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.1, 0.95, 12]} />
          <meshBasicMaterial
            color="#00ffa2"
            transparent
            opacity={0.92}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Outer Right Plume */}
        <mesh ref={thrusterR2Ref} position={[0.32, -0.04, 0.98]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.075, 0.65, 12]} />
          <meshBasicMaterial
            color="#00ffff"
            transparent
            opacity={0.8}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

      </group>
    </group>
  );
}
