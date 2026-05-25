import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ============================================================================
// 1. SPIRAL GALAXY (Procedural particle system in the upper-right background)
// ============================================================================
function SpiralGalaxy() {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const count = 6500;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const colorCore = new THREE.Color('#fff6e0');
    const colorMiddle = new THREE.Color('#ff5500');
    const colorOuter = new THREE.Color('#8800ff');

    for (let i = 0; i < count; i++) {
      const arm = i % 2 === 0 ? 0 : Math.PI;
      const r = Math.pow(Math.random(), 2.8) * 38.0;
      const theta = r * 0.26 + arm;

      const scatterX = (Math.random() - 0.5) * (2.8 + r * 0.16);
      const scatterY = (Math.random() - 0.5) * (1.2 + r * 0.04);
      const scatterZ = (Math.random() - 0.5) * (2.8 + r * 0.16);

      pos[i * 3] = Math.cos(theta) * r + scatterX;
      pos[i * 3 + 1] = scatterY;
      pos[i * 3 + 2] = Math.sin(theta) * r + scatterZ;

      const distRatio = Math.min(1.0, r / 38.0);
      let tempColor = new THREE.Color();

      if (distRatio < 0.22) {
        tempColor.lerpColors(colorCore, colorMiddle, distRatio / 0.22);
      } else {
        tempColor.lerpColors(colorMiddle, colorOuter, (distRatio - 0.22) / 0.78);
      }

      col[i * 3] = tempColor.r;
      col[i * 3 + 1] = tempColor.g;
      col[i * 3 + 2] = tempColor.b;
    }

    return [pos, col];
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <points ref={pointsRef} position={[55, 20, -80]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.65}
        vertexColors
        transparent
        opacity={0.92}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ============================================================================
// 2. DEEP SKY GALAXY (Ringed, tilted, slow-rotating galaxy in the upper-left)
// ============================================================================
function DeepSkyGalaxy() {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const count = 3500;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const colorCore = new THREE.Color('#e5f7ff');
    const colorRing = new THREE.Color('#00ffbb');

    for (let i = 0; i < count; i++) {
      const isCore = i < 900;
      const r = isCore 
        ? Math.pow(Math.random(), 2.2) * 5.0 
        : 10.0 + Math.random() * 5.0;
      
      const theta = Math.random() * Math.PI * 2;
      const scatterX = (Math.random() - 0.5) * (1.0 + r * 0.12);
      const scatterY = (Math.random() - 0.5) * 0.5;
      const scatterZ = (Math.random() - 0.5) * (1.0 + r * 0.12);

      pos[i * 3] = Math.cos(theta) * r + scatterX;
      pos[i * 3 + 1] = scatterY;
      pos[i * 3 + 2] = Math.sin(theta) * r + scatterZ;

      let tempColor = new THREE.Color();
      if (isCore) {
        tempColor.lerpColors(colorCore, colorRing, r / 5.0);
      } else {
        tempColor.copy(colorRing);
      }

      col[i * 3] = tempColor.r;
      col[i * 3 + 1] = tempColor.g;
      col[i * 3 + 2] = tempColor.b;
    }

    return [pos, col];
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y -= delta * 0.010;
    }
  });

  return (
    <points ref={pointsRef} position={[-60, 24, -90]} rotation={[0.5, 0.35, 0.15]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.52}
        vertexColors
        transparent
        opacity={0.88}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ============================================================================
// 3. GLOBULAR STAR CLUSTER (Densely packed core with multi-colored stars)
// ============================================================================
function StarCluster() {
  const [positions] = useMemo(() => {
    const count = 260;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Globular core distribution: extremely dense center, dispersing outwards
      const isCore = i < 160;
      const r = isCore 
        ? Math.pow(Math.random(), 3.5) * 3.0
        : 3.0 + Math.pow(Math.random(), 2.2) * 8.0;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return [pos];
  }, []);

  const colors = useMemo(() => {
    const col = new Float32Array(260 * 3);
    const colorBlue = new THREE.Color('#aae5ff');   // Blue giants
    const colorYellow = new THREE.Color('#fff0aa'); // Solar stars
    const colorOrange = new THREE.Color('#ffaa88'); // Red dwarfs
    
    for (let i = 0; i < 260; i++) {
      const rand = Math.random();
      let c = colorBlue;
      if (rand > 0.82) c = colorOrange;
      else if (rand > 0.62) c = colorYellow;

      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return col;
  }, []);

  return (
    <points position={[-42, -18, -68]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.72}
        vertexColors
        transparent
        opacity={0.96}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ============================================================================
// 4. LACY FILAMENTARY SUPERNOVA REMNANT (Veil Nebula style)
// ============================================================================
function SupernovaRemnant() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.010;
      groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.005) * 0.06;
      // Soft breathing shockwave expansion
      const scale = 1.0 + Math.sin(state.clock.elapsedTime * 0.45) * 0.035;
      groupRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group ref={groupRef} position={[-28, -20, -75]}>
      {/* Lacy Filamentary Shells (Electric Turquoise) */}
      <mesh scale={[18, 14, 16]}>
        <dodecahedronGeometry args={[1.5, 3]} />
        <meshBasicMaterial
          color="#00ffcc"
          transparent
          opacity={0.045}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          wireframe
        />
      </mesh>
      
      {/* Lacy Filamentary Shells (Hot Crimson) */}
      <mesh scale={[24, 18, 22]} rotation={[0.5, 0.2, 0.8]}>
        <dodecahedronGeometry args={[1.5, 2]} />
        <meshBasicMaterial
          color="#ff0055"
          transparent
          opacity={0.038}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          wireframe
        />
      </mesh>

      {/* Lacy Filamentary Shells (Cosmic Orange) */}
      <mesh scale={[20, 20, 18]} rotation={[-0.4, 0.6, -0.3]}>
        <dodecahedronGeometry args={[1.5, 2]} />
        <meshBasicMaterial
          color="#ff9900"
          transparent
          opacity={0.025}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          wireframe
        />
      </mesh>
    </group>
  );
}

// ============================================================================
// 5. ASTEROID BELT (Procedural craggy, jagged, potato-shaped rocks)
// ============================================================================
interface AsteroidBeltProps {
  count: number;
  radius: number;
  spread: number;
  orbitSpeed: number;
  lowDetail: boolean;
  geom: THREE.BufferGeometry;
}

function AsteroidBelt({
  count,
  radius,
  spread,
  orbitSpeed,
  geom,
}: AsteroidBeltProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const asteroidData = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      const scale = 0.06 + Math.random() * 0.14;
      data.push({
        angle: (i / count) * Math.PI * 2 + Math.random() * 0.4,
        r: radius + (Math.random() - 0.5) * spread,
        y: (Math.random() - 0.5) * (spread * 0.25),
        // Non-uniform scales to represent realistic elongated potato profiles
        scaleX: scale * (0.75 + Math.random() * 0.6),
        scaleY: scale * (0.55 + Math.random() * 0.4),
        scaleZ: scale * (0.75 + Math.random() * 0.6),
        rotSpeedX: (Math.random() - 0.5) * 0.5,
        rotSpeedY: (Math.random() - 0.5) * 0.5,
      });
    }
    return data;
  }, [count, radius, spread]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const time = state.clock.elapsedTime;

    asteroidData.forEach((ast, i) => {
      const currentAngle = ast.angle + time * orbitSpeed;
      const x = Math.cos(currentAngle) * ast.r;
      const z = Math.sin(currentAngle) * ast.r;

      dummy.position.set(x, ast.y, z);
      dummy.rotation.set(time * ast.rotSpeedX, time * ast.rotSpeedY, 0);
      dummy.scale.set(ast.scaleX, ast.scaleY, ast.scaleZ);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geom, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial 
        color="#d97706" // Warm solar-reflecting golden-amber
        roughness={0.88} 
        metalness={0.22} 
        emissive="#78350f" // Solar emissive heat glow
        emissiveIntensity={0.65} 
      />
    </instancedMesh>
  );
}

// ============================================================================
// 6. FOREGROUND ASTEROIDS (Close-up, rugged potato rocks framing cockpit)
// ============================================================================
function ForegroundAsteroids({ geom }: { geom: THREE.BufferGeometry }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = 28;

  const asteroidData = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      const isLeft = i % 2 === 0;
      const x = isLeft ? -9 - Math.random() * 6 : 9 + Math.random() * 6;
      const y = -5 + Math.random() * 7;
      const z = 6 + Math.random() * 15;

      const scale = 0.35 + Math.random() * 0.65;
      data.push({
        x, y, z,
        scaleX: scale * (0.8 + Math.random() * 0.6),
        scaleY: scale * (0.5 + Math.random() * 0.45),
        scaleZ: scale * (0.8 + Math.random() * 0.6),
        rotSpeedX: (Math.random() - 0.5) * 0.22,
        rotSpeedY: (Math.random() - 0.5) * 0.22,
        driftSpeed: 0.04 + Math.random() * 0.08,
        startY: y
      });
    }
    return data;
  }, []);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const time = state.clock.elapsedTime;

    asteroidData.forEach((ast, i) => {
      const currentY = ast.startY + Math.sin(time * ast.driftSpeed) * 0.38;
      
      dummy.position.set(ast.x, currentY, ast.z);
      dummy.rotation.set(time * ast.rotSpeedX, time * ast.rotSpeedY, 0);
      dummy.scale.set(ast.scaleX, ast.scaleY, ast.scaleZ);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geom, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial 
        color="#a16207" // Rugged golden-brown rock
        roughness={0.92} 
        metalness={0.18} 
        emissive="#451a03" // Faint solar light reflection
        emissiveIntensity={0.5} 
      />
    </instancedMesh>
  );
}

// ============================================================================
// 7. MILKY WAY BAND (Cinematic stardust band extending diagonally)
// ============================================================================
function MilkyWayBand({ lowDetail }: { lowDetail: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const count = lowDetail ? 3000 : 7500;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const colorBlue = new THREE.Color('#011230');
    const colorPurple = new THREE.Color('#380352');
    const colorDust = new THREE.Color('#ffe2c2');

    for (let i = 0; i < count; i++) {
      const t = (Math.random() - 0.5) * 220;
      const radial = Math.pow(Math.random(), 2.0) * 24.0;
      const theta = Math.random() * Math.PI * 2;

      const baseX = t * 0.85;
      const baseY = t * 0.30;
      const baseZ = -t * 0.45;

      pos[i * 3] = baseX + Math.cos(theta) * radial;
      pos[i * 3 + 1] = baseY + Math.sin(theta) * radial * 0.45;
      pos[i * 3 + 2] = baseZ + Math.sin(theta) * radial;

      const rRatio = radial / 24.0;
      let tempColor = new THREE.Color();
      if (rRatio < 0.3) {
        tempColor.lerpColors(colorDust, colorPurple, rRatio / 0.3);
      } else {
        tempColor.lerpColors(colorPurple, colorBlue, (rRatio - 0.3) / 0.7);
      }

      col[i * 3] = tempColor.r;
      col[i * 3 + 1] = tempColor.g;
      col[i * 3 + 2] = tempColor.b;
    }

    return [pos, col];
  }, [lowDetail]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.002) * 0.06;
    }
  });

  return (
    <points ref={pointsRef} position={[-20, 8, -85]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.55}
        vertexColors
        transparent
        opacity={0.88}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ============================================================================
// 8. SUPERMASSIVE BLACK HOLE (Gargantua-style physical gravitational lensing)
// ============================================================================
function SupermassiveBlackHole() {
  const diskRef = useRef<THREE.Mesh>(null);
  const lensRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (diskRef.current) {
      diskRef.current.rotation.z = t * 0.18; // Slow swirling accretion disk
    }
    if (lensRef.current) {
      lensRef.current.rotation.y = Math.sin(t * 0.08) * 0.12;
      lensRef.current.rotation.x = Math.cos(t * 0.05) * 0.12;
    }
  });

  return (
    <group position={[-35, 12, -75]} rotation={[0.3, 0.4, 0.1]}>
      {/* Event Horizon (Pure Light-devouring Sphere) */}
      <mesh>
        <sphereGeometry args={[0.72, 32, 32]} />
        <meshBasicMaterial color="#000000" depthWrite={true} />
      </mesh>
      
      {/* Accretion Disk (Highly emissive torus) */}
      <mesh ref={diskRef}>
        <torusGeometry args={[1.7, 0.24, 8, 48]} />
        <meshStandardMaterial
          color="#ff5e00"
          emissive="#ff2f00"
          emissiveIntensity={4.8}
          roughness={0.1}
        />
      </mesh>

      {/* Relativistic Gravitational Lensing Halo ( Einstein Ring wrapping the core) */}
      <mesh ref={lensRef} scale={[1.16, 1.16, 1.16]} rotation={[Math.PI / 5, 0.2, 0.1]}>
        <ringGeometry args={[1.4, 2.3, 48]} />
        <meshBasicMaterial
          color="#ffa200"
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ============================================================================
// 9. ACTIVE GALACTIC NUCLEUS QUASAR (Relativistic polar jet cone beams)
// ============================================================================
function Quasar() {
  const jetsRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (jetsRef.current) {
      jetsRef.current.rotation.y = state.clock.elapsedTime * 0.45;
      // High-frequency energy pulsing of the jets
      const scaleVal = 1.0 + Math.sin(state.clock.elapsedTime * 28.0) * 0.05;
      jetsRef.current.scale.set(scaleVal, 1.0, scaleVal);
    }
  });

  return (
    <group position={[45, -22, -80]} rotation={[0.5, -0.6, 0.2]}>
      {/* Quasar White-Hot Accretion core */}
      <mesh>
        <sphereGeometry args={[0.45, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      
      {/* Swirling Neon Accretion disk */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 2.8, 36]} />
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Relativistic polar jet beams (Neon Cyan/Purple cone beams) */}
      <group ref={jetsRef}>
        {/* Jet Beam shooting UP */}
        <mesh position={[0, 9.0, 0]} rotation={[0, 0, 0]}>
          <coneGeometry args={[0.35, 18.0, 12, 1]} />
          <meshBasicMaterial
            color="#8833ff"
            transparent
            opacity={0.35}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        {/* Jet Beam shooting DOWN */}
        <mesh position={[0, -9.0, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.35, 18.0, 12, 1]} />
          <meshBasicMaterial
            color="#00ffff"
            transparent
            opacity={0.35}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// 10. DOUBLE-TAILED SPECTACULAR COMETS (Ion Tail & Curved Dust Tail)
// ============================================================================
function Comet() {
  const comet1Ref = useRef<THREE.Group>(null);
  const comet2Ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    // Comet 1: Sweeps from left to right in the upper sky
    if (comet1Ref.current) {
      comet1Ref.current.position.x = -16 + Math.sin(t * 0.06) * 4.5;
      comet1Ref.current.position.y = 26 + Math.cos(t * 0.04) * 1.5;
    }
    
    // Comet 2: Sweeps in the lower right background
    if (comet2Ref.current) {
      comet2Ref.current.position.x = 38 + Math.cos(t * 0.08) * 3.0;
      comet2Ref.current.position.y = -22 + Math.sin(t * 0.05) * 1.5;
    }
  });

  return (
    <group>
      {/* Comet 1: Double-Tailed (Cyan Gas & Golden Dust) */}
      <group ref={comet1Ref} position={[-16, 26, -65]} rotation={[0.2, 0.4, -0.6]}>
        {/* Glowing ice nucleus */}
        <mesh>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {/* Glowing nebulous coma head */}
        <mesh>
          <sphereGeometry args={[0.42, 12, 12]} />
          <meshBasicMaterial color="#aae5ff" transparent opacity={0.32} blending={THREE.AdditiveBlending} />
        </mesh>
        
        {/* Tail 1: Ion Tail (Ice Blue, straight, pointing away from Sun) */}
        <mesh position={[0, 0, 4.5]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.28, 9.0, 12, 1]} />
          <meshBasicMaterial color="#75d6ff" transparent opacity={0.36} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        
        {/* Tail 2: Dust Tail (Warm White/Gold, curved slightly) */}
        <mesh position={[0.25, 0, 4.0]} rotation={[Math.PI / 2, 0.12, -0.05]}>
          <coneGeometry args={[0.48, 8.0, 12, 1]} />
          <meshBasicMaterial color="#ffe8d0" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      {/* Comet 2: Double-Tailed in lower right */}
      <group ref={comet2Ref} position={[38, -22, -75]} rotation={[-0.4, -0.6, 0.8]}>
        <mesh>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.35, 12, 12]} />
          <meshBasicMaterial color="#ffe2bb" transparent opacity={0.28} blending={THREE.AdditiveBlending} />
        </mesh>
        
        {/* Ion Tail */}
        <mesh position={[0, 0, 3.8]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.24, 7.5, 12, 1]} />
          <meshBasicMaterial color="#75d6ff" transparent opacity={0.32} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        
        {/* Dust Tail */}
        <mesh position={[0.2, 0, 3.4]} rotation={[Math.PI / 2, -0.08, 0.08]}>
          <coneGeometry args={[0.4, 6.8, 12, 1]} />
          <meshBasicMaterial color="#ffe8d0" transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// 11. SHIMMERING SPECIAL STARS (Blue supergiant, red giant, & lens flares)
// ============================================================================
function SpecialStars() {
  const star1Ref = useRef<THREE.Mesh>(null);
  const star2Ref = useRef<THREE.Mesh>(null);
  const flare1Ref = useRef<THREE.Group>(null);
  const flare2Ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    // Shimmer scales
    if (star1Ref.current) star1Ref.current.scale.setScalar(1.0 + Math.sin(t * 3.5) * 0.08);
    if (star2Ref.current) star2Ref.current.scale.setScalar(1.0 + Math.cos(t * 2.8) * 0.06);
    
    // Rotate cross flares to simulate lens diffraction shimmering
    if (flare1Ref.current) flare1Ref.current.rotation.z = t * 0.05;
    if (flare2Ref.current) flare2Ref.current.rotation.z = -t * 0.04;
  });

  return (
    <group>
      {/* Special Star 1: Blue Supergiant (Upper Left) */}
      <group position={[-22, 28, -80]}>
        <mesh ref={star1Ref}>
          <sphereGeometry args={[0.38, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh scale={[1.8, 1.8, 1.8]}>
          <sphereGeometry args={[0.38, 12, 12]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0.35} blending={THREE.AdditiveBlending} />
        </mesh>
        
        {/* Rotating Cross Lens Flare */}
        <group ref={flare1Ref}>
          <mesh rotation={[0, 0, 0]}>
            <planeGeometry args={[6.5, 0.08]} />
            <meshBasicMaterial color="#aae5ff" transparent opacity={0.4} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <planeGeometry args={[6.5, 0.08]} />
            <meshBasicMaterial color="#aae5ff" transparent opacity={0.4} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      </group>

      {/* Special Star 2: Red Giant (Middle Right) */}
      <group position={[34, 15, -78]}>
        <mesh ref={star2Ref}>
          <sphereGeometry args={[0.42, 16, 16]} />
          <meshBasicMaterial color="#ffa888" />
        </mesh>
        <mesh scale={[1.6, 1.6, 1.6]}>
          <sphereGeometry args={[0.42, 12, 12]} />
          <meshBasicMaterial color="#ff3300" transparent opacity={0.3} blending={THREE.AdditiveBlending} />
        </mesh>
        
        {/* Rotating Cross Lens Flare */}
        <group ref={flare2Ref}>
          <mesh rotation={[0, 0, 0]}>
            <planeGeometry args={[5.2, 0.08]} />
            <meshBasicMaterial color="#ff8866" transparent opacity={0.35} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <planeGeometry args={[5.2, 0.08]} />
            <meshBasicMaterial color="#ff8866" transparent opacity={0.35} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// ============================================================================
// 12. PERIODIC METEOR FIREBALLS STORM (Shooting stars with ionized trails)
// ============================================================================
function FireballStorm() {
  const fireballRef = useRef<THREE.Group>(null);
  
  const fireData = useMemo(() => ({
    active: false,
    startX: -40, startY: 35, startZ: -50,
    endX: 40, endY: -15, endZ: -50,
    t: 0,
    speed: 0.8,
  }), []);

  useFrame((state, delta) => {
    const fb = fireballRef.current;
    if (!fb) return;

    if (!fireData.active) {
      // Trigger a shooting fireball randomly (low probability)
      if (Math.random() < 0.006) {
        fireData.active = true;
        fireData.t = 0;
        fireData.speed = 0.55 + Math.random() * 0.85;
        // Randomize starting and ending coordinates
        fireData.startX = -45 - Math.random() * 20;
        fireData.startY = 20 + Math.random() * 20;
        fireData.startZ = -45 - Math.random() * 25;
        
        fireData.endX = 35 + Math.random() * 20;
        fireData.endY = -15 - Math.random() * 15;
        fireData.endZ = fireData.startZ;
      }
      fb.visible = false;
    } else {
      fb.visible = true;
      fireData.t += delta * fireData.speed;
      
      if (fireData.t >= 1.0) {
        fireData.active = false;
      } else {
        // Interpolate linear trajectory
        fb.position.x = THREE.MathUtils.lerp(fireData.startX, fireData.endX, fireData.t);
        fb.position.y = THREE.MathUtils.lerp(fireData.startY, fireData.endY, fireData.t);
        fb.position.z = THREE.MathUtils.lerp(fireData.startZ, fireData.endZ, fireData.t);
        
        // Terminal explosion flare right before burnout
        const scale = 1.0 + (fireData.t > 0.85 ? Math.sin((fireData.t - 0.85) * Math.PI * 6.0) * 0.45 : 0.0);
        fb.scale.setScalar(scale);
      }
    }
  });

  return (
    <group ref={fireballRef} visible={false}>
      {/* White-Hot Core */}
      <mesh>
        <sphereGeometry args={[0.22, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      
      {/* Burning Plasma Head */}
      <mesh>
        <sphereGeometry args={[0.45, 8, 8]} />
        <meshBasicMaterial color="#ff5500" transparent opacity={0.65} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Fading Ionized Trail */}
      <mesh position={[-2.2, 1.1, 0]} rotation={[0, 0, -0.45]}>
        <coneGeometry args={[0.36, 4.5, 12, 1]} />
        <meshBasicMaterial
          color="#ff8800"
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ============================================================================
// 13. PITCH-BLACK SILHOUETTED DARK NEBULA CLOUDS (Blocks background stars)
// ============================================================================
function DarkNebula() {
  return (
    <group position={[-10, 5, -80]}>
      {/* Horsehead / Coalsack style black blocking clouds */}
      <mesh scale={[11, 8, 7]} position={[0, 0, 0]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial
          color="#000000"
          transparent
          opacity={0.93}
          depthWrite={false}
        />
      </mesh>
      <mesh scale={[8, 6, 6]} position={[4, -2, 1]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color="#000000"
          transparent
          opacity={0.88}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ============================================================================
// 14. TYPE IA SUPERNOVA (Violent expanding flash halo & white core)
// ============================================================================
function TypeIaSupernova() {
  const haloRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (haloRef.current) {
      // Violent star twinkle scaling
      haloRef.current.scale.setScalar(1.0 + Math.sin(state.clock.elapsedTime * 2.5) * 0.05);
    }
  });

  return (
    <group position={[-50, -8, -75]}>
      {/* White-Hot Core */}
      <mesh>
        <sphereGeometry args={[0.32, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Twinkling Flare Halo */}
      <mesh ref={haloRef}>
        <sphereGeometry args={[0.85, 12, 12]} />
        <meshBasicMaterial
          color="#00a2ff"
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ============================================================================
// 15. COSMIC WEB VIRGO SUPERCLUSTER (Connected galaxies web)
// ============================================================================
function VirgoSupercluster() {
  const [positions] = useMemo(() => {
    const count = 18;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 25.0;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20.0;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10.0;
    }
    return [pos];
  }, []);

  // Interconnecting filament lines between neighboring galaxy nodes
  const linePositions = useMemo(() => {
    const lines: number[] = [];
    const threshold = 11.0;
    for (let i = 0; i < 18; i++) {
      const x1 = positions[i * 3];
      const y1 = positions[i * 3 + 1];
      const z1 = positions[i * 3 + 2];
      for (let j = i + 1; j < 18; j++) {
        const x2 = positions[j * 3];
        const y2 = positions[j * 3 + 1];
        const z2 = positions[j * 3 + 2];
        const dist = Math.sqrt((x1-x2)**2 + (y1-y2)**2 + (z1-z2)**2);
        if (dist < threshold) {
          lines.push(x1, y1, z1, x2, y2, z2);
        }
      }
    }
    return new Float32Array(lines);
  }, [positions]);

  return (
    <group position={[0, -28, -90]}>
      {/* Filamentary Cosmic Web Lines */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#ffe8bd" transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>

      {/* Galaxy Nodes */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.75}
          color="#ffe8bd"
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

// ============================================================================
// 16. CONCENTRIC FAST RADIO BURSTS (FRB expanding holographic concentric pulses)
// ============================================================================
function FastRadioBurst() {
  const pulseRef1 = useRef<THREE.Mesh>(null);
  const pulseRef2 = useRef<THREE.Mesh>(null);
  const pulseRef3 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    // Wave concentric expansions
    if (pulseRef1.current) {
      const scale = 1.0 + (t % 2.5) * 4.0;
      pulseRef1.current.scale.setScalar(scale);
      (pulseRef1.current.material as THREE.MeshBasicMaterial).opacity = 0.16 * (1.0 - (t % 2.5) / 2.5);
    }
    if (pulseRef2.current) {
      const scale = 1.0 + ((t + 0.8) % 2.5) * 4.0;
      pulseRef2.current.scale.setScalar(scale);
      (pulseRef2.current.material as THREE.MeshBasicMaterial).opacity = 0.16 * (1.0 - ((t + 0.8) % 2.5) / 2.5);
    }
    if (pulseRef3.current) {
      const scale = 1.0 + ((t + 1.6) % 2.5) * 4.0;
      pulseRef3.current.scale.setScalar(scale);
      (pulseRef3.current.material as THREE.MeshBasicMaterial).opacity = 0.16 * (1.0 - ((t + 1.6) % 2.5) / 2.5);
    }
  });

  return (
    <group position={[32, 26, -55]} rotation={[0.2, 0.4, 0]}>
      {/* Concentric radio wave envelopes */}
      <mesh ref={pulseRef1}>
        <ringGeometry args={[0.9, 1.05, 32]} />
        <meshBasicMaterial color="#00ffcc" transparent opacity={0.15} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={pulseRef2}>
        <ringGeometry args={[0.9, 1.05, 32]} />
        <meshBasicMaterial color="#00ffcc" transparent opacity={0.15} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={pulseRef3}>
        <ringGeometry args={[0.9, 1.05, 32]} />
        <meshBasicMaterial color="#00ffcc" transparent opacity={0.15} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 17. COLLIDING GALAXIES (Swirling tidal spiral arm merger)
// ============================================================================
function CollidingGalaxies() {
  const pointsRef1 = useRef<THREE.Points>(null);
  const pointsRef2 = useRef<THREE.Points>(null);

  const [pos1, pos2] = useMemo(() => {
    const count = 1800;
    const p1 = new Float32Array(count * 3);
    const p2 = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      
      // Core 1 (spiral disc)
      const r1 = Math.pow(Math.random(), 1.8) * 6.0;
      p1[i * 3] = Math.cos(theta) * r1 + (Math.random() - 0.5) * 0.5;
      p1[i * 3 + 1] = (Math.random() - 0.5) * 0.3;
      p1[i * 3 + 2] = Math.sin(theta) * r1 + (Math.random() - 0.5) * 0.5;

      // Core 2 (distorted tidal disc)
      const r2 = Math.pow(Math.random(), 1.5) * 5.0;
      p2[i * 3] = Math.cos(theta) * r2 + (Math.random() - 0.5) * 0.8 + 5.0; // tidal bridge offset
      p2[i * 3 + 1] = (Math.random() - 0.5) * 0.5 + (r2 * 0.12);
      p2[i * 3 + 2] = Math.sin(theta) * r2 + (Math.random() - 0.5) * 0.8;
    }
    return [p1, p2];
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (pointsRef1.current) pointsRef1.current.rotation.y = t * 0.012;
    if (pointsRef2.current) pointsRef2.current.rotation.y = -t * 0.008;
  });

  return (
    <group position={[22, -15, -85]} rotation={[0.4, 0.2, 0.3]}>
      <points ref={pointsRef1}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pos1, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.35} color="#ffbb88" transparent opacity={0.78} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <points ref={pointsRef2}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pos2, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.35} color="#cce5ff" transparent opacity={0.78} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
    </group>
  );
}

// ============================================================================
// MAIN NEBULA EXPORT ASSEMBLY
// ============================================================================
export function Nebula({ lowDetail }: { lowDetail: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.005;
    }
  });

  // PROCEDURAL JAGGED IRREGULAR ASTEROID GEOMETRY GENERATOR (Deterministic per-vertex perturbation)
  const irregularAsteroidGeometry = useMemo(() => {
    const geom = new THREE.DodecahedronGeometry(1.0, 0); // Faceted dodecahedron geometry with 20 vertices
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const array = pos.array as Float32Array;
    
    // Perturb vertices along their normalized vectors to create rugged rocks (not round balls!)
    for (let i = 0; i < pos.count; i++) {
      const x = array[i * 3];
      const y = array[i * 3 + 1];
      const z = array[i * 3 + 2];
      
      const len = Math.sqrt(x * x + y * y + z * z);
      if (len === 0) continue;
      
      const nx = x / len;
      const ny = y / len;
      const nz = z / len;
      
      // Multi-frequency noise mapping to generate organic craggy dents and ridges
      const noise = 0.72 + Math.abs(Math.sin(nx * 8.5) * Math.cos(ny * 8.5) * Math.sin(nz * 8.5)) * 0.45;
      
      array[i * 3] = x * noise;
      array[i * 3 + 1] = y * noise;
      array[i * 3 + 2] = z * noise;
    }
    
    geom.computeVertexNormals();
    return geom;
  }, []);

  return (
    <group>
      {/* 3D Diagonal Milky Way Dusty Starfield Band */}
      <MilkyWayBand lowDetail={lowDetail} />

      {/* Radiant spiral galaxy (Upper Right) */}
      <SpiralGalaxy />

      {/* Deep sky ring galaxy (Upper Left) */}
      <DeepSkyGalaxy />

      {/* Dense globular star cluster (lower left) */}
      <StarCluster />

      {/* Expanding filamentary Supernova Remnant / Veil Remnant (center-left) */}
      <SupernovaRemnant />

      {/* Supermassive Black Hole with Interstellar Accretion Lensing */}
      <SupermassiveBlackHole />

      {/* Active Galactic Nucleus Quasar Jets */}
      <Quasar />

      {/* Sweeping ice-blue nucleus Comet */}
      <Comet />

      {/* Pure black silhouetted Dark Nebula cloud */}
      <DarkNebula />

      {/* Brilliant Type Ia Supernova expanding flash */}
      <TypeIaSupernova />

      {/* Faint galaxy web Virgo Supercluster connected cosmic web filaments */}
      <VirgoSupercluster />

      {/* Expanding Fast Radio Burst concentric waves */}
      <FastRadioBurst />

      {/* Distorted merging Colliding Galaxies tidal bridge */}
      <CollidingGalaxies />

      {/* Volumetric Meteor Fireballs shooting stars */}
      <FireballStorm />

      {/* Twinkling giant stars with photographic cross lens flares */}
      <SpecialStars />

      {/* Volumetric Nebula Gas Cosmic Clouds - Removed color overlays for realistic space black void */}
      <group ref={groupRef}>
      </group>

      {/* Main Asteroid Belt orbiting between Mars and Jupiter - HIGHLY JAGGED IRREGULAR ROCKY POTATO SHAPES */}
      <AsteroidBelt 
        count={lowDetail ? 300 : 780} 
        radius={18.0} 
        spread={2.6} 
        orbitSpeed={0.02} 
        lowDetail={lowDetail} 
        geom={irregularAsteroidGeometry}
      />

      {/* Outer Kuiper Belt beyond Saturn */}
      <AsteroidBelt 
        count={lowDetail ? 90 : 180} 
        radius={42.5} 
        spread={4.5} 
        orbitSpeed={0.005} 
        lowDetail={lowDetail} 
        geom={irregularAsteroidGeometry}
      />

      {/* HIGHLY JAGGED FOREGROUND ROCKY POTATO ASTEROIDS FRAMING THE COCKPIT VIEW */}
      <ForegroundAsteroids geom={irregularAsteroidGeometry} />
    </group>
  );
}
