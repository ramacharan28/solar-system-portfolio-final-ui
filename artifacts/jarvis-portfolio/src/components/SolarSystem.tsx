import { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

import { CosmicStar } from './CosmicStar';
import { Planet } from './Planet';
import { Spaceship } from './Spaceship';
import type { ModuleType } from '../App';
import { Nebula } from './Nebula';
import { PLANETS } from '../config/planets';
import { useReducedMotion3D } from '../hooks/useReducedMotion3D';

// 3D Drifting Space Debris / Volumetric Dust Particles
function SpaceParticles({ isWarping }: { isWarping: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 350;

  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Position particles in a large bounding volume around the camera view
      pos[i * 3] = (Math.random() - 0.5) * 110;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 45;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 110;
      
      spd[i] = 0.03 + Math.random() * 0.12;
    }
    return [pos, spd];
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const geom = pointsRef.current.geometry;
    const posAttr = geom.attributes.position as THREE.BufferAttribute;
    const array = posAttr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      // Slow continuous zero-g drifting motion downward and forward
      array[i * 3 + 1] -= speeds[i] * delta * 3.5;
      array[i * 3 + 2] += speeds[i] * delta * 2.5;

      // Wrap-around boundary reset
      if (array[i * 3 + 1] < -22) array[i * 3 + 1] = 22;
      if (array[i * 3 + 2] > 55) array[i * 3 + 2] = -55;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={isWarping ? 0.05 : 0.16} // Reduced during warp to prevent obscuring the ship
        color="#ffffff"
        transparent
        opacity={isWarping ? 0.03 : 0.3} // Reduced during warp to prevent overlapping and overglow
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// concentric holographic coordinate mapping grid on the X-Z plane
function TacticalNavGrid() {
  return (
    <group position={[0, -0.6, 0]}>
      {/* Telemetry concentric coordinate markers linking planetary distances */}
      {[6.5, 9.0, 12.0, 15.0, 18.0, 21.0, 26.0, 31.0, 36.0, 42.5].map((r, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r - 0.02, r + 0.02, 96]} />
          <meshBasicMaterial color="#00ffcc" transparent opacity={0.03} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Structural bounding circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[47.95, 48.05, 128]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.075} side={THREE.DoubleSide} />
      </mesh>

      {/* Holographic grid radial lines */}
      {[0, 30, 60, 90, 120, 150].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, rad]}>
            <planeGeometry args={[0.015, 96]} />
            <meshBasicMaterial color="#00ffcc" transparent opacity={0.012} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
}

function CameraAndShipRig({
  mousePos,
  activeModule,
  planetPositionsRef,
  isWarping,
  setIsWarping,
}: {
  mousePos: { x: number; y: number };
  activeModule: ModuleType;
  planetPositionsRef: React.MutableRefObject<Record<string, THREE.Vector3>>;
  isWarping: boolean;
  setIsWarping: (w: boolean) => void;
}) {
  const shipRef = useRef<THREE.Group>(null);
  
  const shipPos = useRef(new THREE.Vector3(0, -1.5, 16));
  const prevShipPos = useRef(new THREE.Vector3(0, -1.5, 16));
  const warpProgress = useRef(1.0);
  const activeModulePrev = useRef<ModuleType>(null);

  // Trigger warp when module target changes
  useEffect(() => {
    if (activeModule !== activeModulePrev.current) {
      prevShipPos.current.copy(shipPos.current);
      warpProgress.current = 0.0;
      setIsWarping(true);
      activeModulePrev.current = activeModule;
    }
  }, [activeModule, setIsWarping]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const key = activeModule ?? '';
    
    // Determine ship target position
    const targetPos = new THREE.Vector3(0, -1.5, 16); // Default spaceship home position
    if (activeModule && planetPositionsRef.current[key]) {
      const planetPos = planetPositionsRef.current[key];
      const planetConfig = PLANETS.find((p) => p.section === activeModule);
      const size = planetConfig ? planetConfig.size : 1.0;
      
      // Position spaceship slightly in front of and below the planet, looking at it
      const offsetDir = new THREE.Vector3(0, -0.5, size + 2.5);
      targetPos.copy(planetPos).add(offsetDir);
    }

    // Warp progress interpolation
    if (warpProgress.current < 1.0) {
      warpProgress.current += delta * 1.35;
      if (warpProgress.current >= 1.0) {
        warpProgress.current = 1.0;
        setIsWarping(false); // Arrived!
      }
    }

    // Interpolate spaceship position
    shipPos.current.lerpVectors(prevShipPos.current, targetPos, warpProgress.current);
    if (shipRef.current) {
      shipRef.current.position.copy(shipPos.current);
    }

    // Camera Rig Positioning
    const cameraTarget = new THREE.Vector3();
    const cameraLook = new THREE.Vector3();

    // Constant extremely subtle zero-g camera floating drift
    const globalDriftX = Math.sin(time * 0.12) * 0.28;
    const globalDriftY = Math.cos(time * 0.16) * 0.22;
    const globalDriftZ = Math.sin(time * 0.14) * 0.28;

    if (isWarping) {
      // 1. WARP CAM: Camera chases spaceship from behind, looking at the target destination
      const direction = new THREE.Vector3().copy(targetPos).sub(prevShipPos.current).normalize();
      if (direction.lengthSq() === 0) direction.set(0, 0, -1);
      
      const behindOffset = new THREE.Vector3().copy(direction).multiplyScalar(-10.0);
      behindOffset.y += 4.5;
      
      cameraTarget.copy(shipPos.current).add(behindOffset).add(new THREE.Vector3(globalDriftX, globalDriftY, globalDriftZ));
      cameraLook.copy(targetPos);
      
      // Dynamic warp vibration shake - reduced from 0.08 to 0.015 for razor-sharp ship model definition
      const shakeIntensity = 0.015 * (1.0 - warpProgress.current) * warpProgress.current;
      cameraTarget.x += (Math.random() - 0.5) * shakeIntensity;
      cameraTarget.y += (Math.random() - 0.5) * shakeIntensity;
      
      state.camera.position.lerp(cameraTarget, 0.08);
    } 
    else if (activeModule && planetPositionsRef.current[key]) {
      // 2. ORBIT CAM: Arrived at planet close-up view (add constant floating drift)
      const planetPos = planetPositionsRef.current[key];
      const planetConfig = PLANETS.find((p) => p.section === activeModule);
      const size = planetConfig ? planetConfig.size : 1.0;

      cameraTarget.set(
        planetPos.x + Math.sin(time * 0.06) * (size + 5.2) + globalDriftX,
        planetPos.y + size + 2.0 + globalDriftY,
        planetPos.z + Math.cos(time * 0.06) * (size + 5.2) + globalDriftZ
      );
      cameraLook.copy(planetPos).add(new THREE.Vector3(globalDriftX * 0.6, globalDriftY * 0.6, globalDriftZ * 0.6));
      
      state.camera.position.lerp(cameraTarget, 0.04);
    } 
    else {
      // 3. OVERVIEW CAM: Wide-angle slanted perspective solar overview with slow floating drift & mouse parallax
      const driftX = Math.sin(time * 0.2) * 1.5 + globalDriftX * 2;
      const driftY = Math.cos(time * 0.15) * 1.2 + globalDriftY * 2;
      const driftZ = Math.sin(time * 0.1) * 1.5 + globalDriftZ * 2;
      
      cameraTarget.set(
        mousePos.x * 7.0 + driftX,
        22.0 + mousePos.y * 4.0 + driftY, // lowered Y from 52 to 22 for slanted perspective!
        38.0 + driftZ
      );
      cameraLook.set(mousePos.x * 2.0, -1.8, 0.0);
      
      state.camera.position.lerp(cameraTarget, 0.035);
    }

    // Smoothly rotate camera to face target
    const currentLook = new THREE.Vector3(0, 0, -1).applyQuaternion(state.camera.quaternion);
    const targetDirection = new THREE.Vector3().copy(cameraLook).sub(state.camera.position).normalize();
    currentLook.lerp(targetDirection, 0.045);
    
    const targetTarget = new THREE.Vector3().copy(state.camera.position).add(currentLook);
    state.camera.lookAt(targetTarget);
  });

  const activePlanetPos = activeModule && planetPositionsRef.current[activeModule] 
    ? planetPositionsRef.current[activeModule] 
    : null;

  return (
    <group ref={shipRef}>
      <Spaceship activePlanetPos={activePlanetPos} isWarping={isWarping} />
    </group>
  );
}

export function SolarSystem({
  mousePos,
  activeModule,
  onModuleClick,
}: {
  mousePos: { x: number; y: number };
  activeModule: ModuleType;
  onModuleClick: (mod: ModuleType) => void;
}) {
  const lowDetail = useReducedMotion3D();
  const planetPositionsRef = useRef<Record<string, THREE.Vector3>>({});
  const [isWarping, setIsWarping] = useState(false);

  const starCount = isWarping ? 10000 : (lowDetail ? 4000 : 8000);
  const starSpeed = isWarping ? 15.0 : 0.25;
  const starFactor = isWarping ? 25.0 : 2.2; // smaller, sharper pinprick stars
  
  const dpr: [number, number] = lowDetail ? [1, 1.25] : [1, 1.75];

  return (
    <div className="fixed inset-0 z-[2]">
      <Canvas
        camera={{ position: [0, 22, 38], fov: 52 }}
        gl={{ 
          alpha: true, 
          antialias: !lowDetail, 
          powerPreference: 'high-performance',
          logarithmicDepthBuffer: true 
        }}
        dpr={dpr}
        shadows
        scene={{ background: null }}
        onPointerMissed={() => {
          // EXITS planet detail view and disengages warp when clicking empty space
          if (activeModule) {
            onModuleClick(null);
          }
        }}
      >
        {/* Volumetric deep black space fog - brings gorgeous physical atmospheric depth */}
        <fog attach="fog" args={['#000000', 15, 140]} />
        
        <ambientLight intensity={0.06} />
        
        {/* Distant stellar rim lighting */}
        <directionalLight position={[-40, 50, -40]} intensity={0.5} color="#ffeebb" />

        {/* Cinematic Starfield Backdrop */}
        <Stars
          radius={200}
          depth={80}
          count={starCount}
          factor={starFactor}
          saturation={0.45}
          fade
          speed={starSpeed}
        />

        {/* Drifting 3D Micro-debris Space Particles */}
        <SpaceParticles isWarping={isWarping} />

        {/* Concentric Polar Navigation Grid */}
        <TacticalNavGrid />

        {/* Volumetric Nebulas and Galactic core */}
        <Nebula lowDetail={lowDetail} />
        
        {/* Blazing central Sun */}
        <CosmicStar lowDetail={lowDetail} />

        {/* Realistic planetary bodies */}
        {PLANETS.map((p) => (
          <Planet
            key={p.id}
            displayName={p.displayName}
            section={p.section}
            orbitRadius={p.orbitRadius}
            size={p.size}
            color={p.color}
            orbitColor={p.orbitColor}
            planetType={p.planetType}
            orbitSpeed={p.orbitSpeed}
            initialAngle={p.initialAngle}
            isActive={activeModule === p.section}
            lowDetail={lowDetail}
            onClick={() => {
              if (p.section) {
                onModuleClick(p.section);
              }
            }}
            reportPosition={(pos) => {
              planetPositionsRef.current[p.section ?? p.id] = pos;
              planetPositionsRef.current[p.id] = pos;
            }}
          />
        ))}

        {/* Camera and Spaceship coordination rig */}
        <CameraAndShipRig
          mousePos={mousePos}
          activeModule={activeModule}
          planetPositionsRef={planetPositionsRef}
          isWarping={isWarping}
          setIsWarping={setIsWarping}
        />

        {/* GPU Accelerated bloom post-processing */}
        {!lowDetail && (
          <EffectComposer multisampling={0}>
            <Bloom
              luminanceThreshold={0.08}
              luminanceSmoothing={0.85}
              intensity={2.0}
              levels={6}
              mipmapBlur
            />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
