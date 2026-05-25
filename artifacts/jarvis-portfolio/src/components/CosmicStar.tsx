import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ============================================================================
// 1. VERTEX SHADER: Photosphere convective boiling mesh deformation
// ============================================================================
const vertexShader = `
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec2 vUv;
  uniform float uTime;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }
  
  float noise3D(vec3 x) {
    vec3 p = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 57.0 + 113.0 * p.z;
    return mix(mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
                   mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y),
               mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
                   mix(hash(n + 170.0), hash(n + 171.0), f.x), f.y), f.z);
  }

  void main() {
    vUv = uv;
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    
    // Dynamic convective boiling deformation
    float displacement = noise3D(position * 0.78 + vec3(uTime * 0.42)) * 0.18;
    vec3 displacedPosition = position + normal * displacement;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPosition, 1.0);
  }
`;

// ============================================================================
// 2. FRAGMENT SHADER: Convective plasma, magma cracks, and 12 starburst flares
// ============================================================================
const fragmentShader = `
  uniform float uTime;
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec2 vUv;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }
  
  float noise3D(vec3 x) {
    vec3 p = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 57.0 + 113.0 * p.z;
    return mix(mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
                   mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y),
               mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
                   mix(hash(n + 170.0), hash(n + 171.0), f.x), f.y), f.z);
  }

  float fbm(vec3 p) {
    float f = 0.0;
    f += 0.5000 * noise3D(p); p = p * 2.02;
    f += 0.2500 * noise3D(p); p = p * 2.03;
    f += 0.1250 * noise3D(p); p = p * 2.01;
    f += 0.0625 * noise3D(p);
    return f;
  }

  void main() {
    vec3 flow1 = vec3(uTime * 0.08, uTime * 0.04, uTime * 0.12);
    vec3 flow2 = vec3(-uTime * 0.06, uTime * 0.10, -uTime * 0.04);
    
    float warpX = fbm(vPosition * 0.7 + flow1) * 1.6;
    float warpY = fbm(vPosition * 1.1 + flow2) * 1.6;
    
    float plasma = fbm(vPosition * 1.4 + vec3(warpX, warpY, 0.0));
    float rim = 1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0);
    
    vec3 whiteHot = vec3(1.0, 1.0, 0.85);        // brilliant blazing white-hot yellow convective peak
    vec3 brightRed = vec3(1.0, 0.65, 0.15);      // Highly saturated pure vibrant gold-orange body
    vec3 darkSunspot = vec3(0.18, 0.08, 0.01);    // Warm deep brownish-orange sunspot storms
    
    vec3 col = mix(brightRed, whiteHot, plasma * 1.25);
    
    if (plasma < 0.28) {
      float sunspotVal = plasma / 0.28;
      col = mix(darkSunspot, col, smoothstep(0.05, 0.95, sunspotVal));
    }
    
    // Cracked cooling magma fissures
    float cracks = fbm(vPosition * 3.5 - vec3(0.0, uTime * 0.12, uTime * 0.08));
    float crackFactor = smoothstep(0.24, 0.48, cracks);
    col = mix(vec3(0.25, 0.08, 0.0), col, crackFactor);
    
    // 12 distinct pulsing golden-orange starburst flares
    vec3 flarePos[12];
    flarePos[0] = vec3(0.5, 0.7, 0.5);
    flarePos[1] = vec3(-0.6, -0.4, 0.7);
    flarePos[2] = vec3(0.1, -0.8, -0.6);
    flarePos[3] = vec3(-0.7, 0.5, -0.5);
    flarePos[4] = vec3(0.8, -0.2, 0.4);
    flarePos[5] = vec3(-0.2, 0.8, 0.6);
    flarePos[6] = vec3(0.3, -0.3, -0.9);
    flarePos[7] = vec3(-0.5, -0.7, -0.5);
    flarePos[8] = vec3(0.7, 0.6, -0.3);
    flarePos[9] = vec3(-0.9, -0.1, 0.2);
    flarePos[10] = vec3(0.0, 0.3, 0.95);
    flarePos[11] = vec3(0.9, 0.1, -0.4);
    
    float spots = 0.0;
    vec3 normPos = normalize(vPosition);
    for (int i = 0; i < 12; i++) {
      vec3 fPos = normalize(flarePos[i]);
      float pSpeed = 2.2 + float(i) * 0.45;
      float pulse = 0.86 + sin(uTime * pSpeed) * 0.14;
      
      float d = dot(normPos, fPos);
      if (d > 0.92) {
        float val = smoothstep(0.92, 0.992, d) * pulse;
        spots += val * 1.5;
      }
    }
    col = mix(col, vec3(1.0, 0.82, 0.3), min(spots, 1.0)); // Blends into blazing electric golden starbursts
    
    vec3 edgeRed = vec3(0.85, 0.35, 0.0); // Warm vibrant orange limb darkening
    col = mix(col, edgeRed, rim * 0.88);
    
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ============================================================================
// 3. TRANSITION REGION SHADERS: Rapid electromagnetic ripples of helium-pink
// ============================================================================
const transitionVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const transitionFragmentShader = `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }
  float noise3D(vec3 x) {
    vec3 p = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 57.0 + 113.0 * p.z;
    return mix(mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
                   mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y),
               mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
                   mix(hash(n + 170.0), hash(n + 171.0), f.x), f.y), f.z);
  }

  void main() {
    float rim = 1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0);
    
    // High-frequency electromagnetic ripples
    float ripple = noise3D(vPosition * 1.85 + vec3(0.0, uTime * 6.8, uTime * 4.2));
    
    // Volumetric thin edge
    float alpha = pow(rim, 3.5) * (0.35 + ripple * 0.65) * 0.88;
    
    // Transition color: energetic warm orange and bright golden-yellow ripple
    vec3 color = mix(vec3(1.0, 0.72, 0.15), vec3(1.0, 0.45, 0.05), ripple);
    
    gl_FragColor = vec4(color, alpha);
  }
`;

const FLARE_CONFIGS: { pos: [number, number, number]; scale: number }[] = [
  { pos: [0, 4.4, 0.2], scale: 1.2 },
  { pos: [0, -4.4, -0.2], scale: 1.1 },
  { pos: [4.4, 0, 0.3], scale: 1.3 },
  { pos: [-4.4, 0, -0.3], scale: 1.15 },
  { pos: [0.2, 0.2, 4.4], scale: 1.25 },
  { pos: [-0.2, -0.2, -4.4], scale: 1.1 },
  { pos: [3.1, 3.1, 0.2], scale: 1.0 },
  { pos: [-3.1, -3.1, -0.2], scale: 1.2 },
];

export function CosmicStar({ lowDetail }: { lowDetail: boolean }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const transitionRegionRef = useRef<THREE.Mesh>(null);
  const flaresRef = useRef<THREE.Group>(null);
  
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const transitionShaderRef = useRef<THREE.ShaderMaterial>(null);
  
  // Refs for 3D physical arching solar prominences
  const prominenceRefs = [
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
  ];

  // Refs for eruptive solar flares
  const flareRefs = [
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
  ];
  
  const segments = lowDetail ? 48 : 96;

  const flareRotations = useMemo(
    () =>
      FLARE_CONFIGS.map(() => [
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI,
      ] as [number, number, number]),
    [],
  );

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = time;
    }
    if (transitionShaderRef.current) {
      transitionShaderRef.current.uniforms.uTime.value = time;
    }

    // Solar dynamic pulsing
    const pulse = 1.0 + Math.sin(time * 1.5) * 0.016;
    if (coreRef.current) {
      coreRef.current.scale.setScalar(pulse);
    }
    if (transitionRegionRef.current) {
      transitionRegionRef.current.scale.setScalar(1.018 * pulse);
    }
    if (flaresRef.current) {
      flaresRef.current.rotation.y = time * 0.06;
      flaresRef.current.rotation.x = Math.sin(time * 0.03) * 0.18;
    }

    // Animate 3D Arching Prominences (loops expand and breathe)
    prominenceRefs.forEach((ref, idx) => {
      if (ref.current) {
        const pPulse = 1.0 + Math.sin(time * 2.2 + idx * 1.2) * 0.06;
        ref.current.scale.set(pPulse, pPulse, pPulse);
        ref.current.rotation.z = Math.sin(time * 0.15 + idx) * 0.04;
      }
    });

    // Eruptive Solar Flare animations: cones scale up and fade out periodically
    flareRefs.forEach((ref, idx) => {
      if (ref.current) {
        // Eruption period of 5 seconds, each flare has an offset start
        const fTime = (time * 1.4 + idx * 0.9) % 5.0;
        const isErupting = fTime < 0.8; // Erupts rapidly for 0.8s, then lies dormant
        
        if (isErupting) {
          ref.current.visible = true;
          const progress = fTime / 0.8;
          // Scale rises and falls organically
          const fScale = Math.sin(progress * Math.PI) * 1.55;
          ref.current.scale.set(fScale, fScale * 1.4, fScale);
          (ref.current.material as THREE.MeshBasicMaterial).opacity = (1.0 - progress) * 0.95;
        } else {
          ref.current.visible = false;
        }
      }
    });
  });

  return (
    <group>
      {/* 1. PHOTOSPHERE: Main Sun Mesh with Custom Cracked Magma & Starburst Flares Shader */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[4.2, segments, segments]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={{ uTime: { value: 0 } }}
        />
      </mesh>

      {/* 2. CHROMOSPHERE: Extremely thin, sharp, highly saturated golden boundary layer */}
      <mesh scale={1.008}>
        <sphereGeometry args={[4.2, segments, segments]} />
        <meshBasicMaterial
          color="#ffb733"
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      {/* 3. TRANSITION REGION: Thin energetic boundary with pulsing helium pink/orange ripples */}
      <mesh ref={transitionRegionRef}>
        <sphereGeometry args={[4.2, segments, segments]} />
        <shaderMaterial
          ref={transitionShaderRef}
          vertexShader={transitionVertexShader}
          fragmentShader={transitionFragmentShader}
          uniforms={{ uTime: { value: 0 } }}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 4. 3D PHYSICAL ARCHING SOLAR PROMINENCES (Half-toruses embedded in the sun's surface) */}
      {/* Prominence Loop 1 - Top-Right */}
      <mesh 
        ref={prominenceRefs[0]} 
        position={[2.6, 2.6, 0.2]} 
        rotation={[0.3, -0.4, -0.6]}
      >
        <torusGeometry args={[0.9, 0.07, 8, 36, Math.PI]} />
        <meshBasicMaterial
          color="#ffaa22"
          transparent
          opacity={0.88}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Prominence Loop 2 - Bottom-Left */}
      <mesh 
        ref={prominenceRefs[1]} 
        position={[-2.6, -2.6, -0.2]} 
        rotation={[0.2, 0.5, 2.5]}
      >
        <torusGeometry args={[1.05, 0.08, 8, 36, Math.PI]} />
        <meshBasicMaterial
          color="#ff8800"
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Prominence Loop 3 - Far-Left */}
      <mesh 
        ref={prominenceRefs[2]} 
        position={[-3.3, 0.5, 0.8]} 
        rotation={[0.5, 0.2, 1.4]}
      >
        <torusGeometry args={[0.8, 0.06, 8, 36, Math.PI]} />
        <meshBasicMaterial
          color="#ffbb33"
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Prominence Loop 4 - Far-Right */}
      <mesh 
        ref={prominenceRefs[3]} 
        position={[3.3, -0.5, -0.8]} 
        rotation={[0.4, -0.2, -1.8]}
      >
        <torusGeometry args={[0.95, 0.07, 8, 36, Math.PI]} />
        <meshBasicMaterial
          color="#e66600"
          transparent
          opacity={0.86}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* 5. ACTIVE ERUPTIVE SOLAR FLARES: 3D Cones that flash and shoot out periodically */}
      <group ref={flaresRef}>
        {FLARE_CONFIGS.map((config, i) => (
          <mesh
            key={i}
            ref={flareRefs[i]}
            position={new THREE.Vector3(...config.pos).multiplyScalar(0.98)}
            rotation={flareRotations[i]}
          >
            <coneGeometry args={[0.07, 1.35 * config.scale, 8]} />
            <meshBasicMaterial
              color="#ffffff" // White-hot explosion center
              transparent
              opacity={0.9}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* 6. Dynamic Sunlight Lighting Sources */}
      <pointLight 
        intensity={28.0} 
        distance={350} 
        decay={1.05} 
        color="#fffaee" 
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={5}
        shadow-camera-far={100}
      />
      <pointLight 
        intensity={16.0} 
        distance={110} 
        decay={1.3} 
        color="#ffa500" 
      />
    </group>
  );
}
