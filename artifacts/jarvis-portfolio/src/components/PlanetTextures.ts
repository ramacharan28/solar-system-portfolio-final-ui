import * as THREE from 'three';

export type PlanetType =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'gas'
  | 'volcanic'
  | 'ice'
  | 'ringed'
  | 'uranus'
  | 'neptune'
  | 'dark';

// Precomputed table for fast value noise
const hashTab = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  hashTab[i] = Math.random();
}

function noise(x: number, y: number): number {
  const xi = Math.floor(x) & 255;
  const yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);
  
  const u = xf * xf * (3.0 - 2.0 * xf);
  const v = yf * yf * (3.0 - 2.0 * yf);
  
  const hashY0 = hashTab[yi];
  const hashY1 = hashTab[(yi + 1) & 255];
  
  // Custom hash combination that fits in float bounds
  const n00 = hashTab[Math.abs(Math.floor((xi + hashY0) * 100)) & 255];
  const n10 = hashTab[Math.abs(Math.floor((xi + 1 + hashY0) * 100)) & 255];
  const n01 = hashTab[Math.abs(Math.floor((xi + hashY1) * 100)) & 255];
  const n11 = hashTab[Math.abs(Math.floor((xi + 1 + hashY1) * 100)) & 255];
  
  return n00 * (1 - u) * (1 - v) + n10 * u * (1 - v) + n01 * (1 - u) * v + n11 * u * v;
}

function fbm(x: number, y: number, octaves = 5): number {
  let value = 0.0;
  let amplitude = 0.5;
  let frequency = 1.0;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * noise(x * frequency, y * frequency);
    frequency *= 2.1;
    amplitude *= 0.48;
  }
  return value;
}

// Convert HSL to RGB helper
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let r, g, b;
  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

export function createPlanetTexture(type: PlanetType): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  const imgData = ctx.createImageData(w, h);
  const data = imgData.data;

  for (let y = 0; y < h; y++) {
    const lat = (y / h) * Math.PI; // latitude from 0 (North Pole) to PI (South Pole)
    const sinLat = Math.sin(lat);
    for (let x = 0; x < w; x++) {
      const lon = (x / w) * Math.PI * 2; // longitude from 0 to 2PI
      
      // Calculate 3D sphere coordinate to map texture seamlessly
      const nx = Math.cos(lon) * sinLat;
      const ny = Math.cos(lat);
      const nz = Math.sin(lon) * sinLat;

      let r = 0, g = 0, b = 0;
      const idx = (y * w + x) * 4;

      if (type === 'mercury') {
        // Craters and gray basalt
        const base = fbm(nx * 5, ny * 5, 5);
        const crat = Math.pow(Math.max(0, 1.0 - fbm(nx * 15, ny * 15, 3)), 4.0);
        const val = Math.floor((0.25 + base * 0.45 - crat * 0.15) * 255);
        r = g = b = Math.max(20, Math.min(240, val));
      } 
      else if (type === 'venus') {
        // Swirling acidic clouds - domain warped noise
        const warpX = fbm(nx * 4 + 1.2, ny * 4 + 0.8, 3) * 2.5;
        const warpY = fbm(nx * 4 + 2.2, ny * 4 + 3.1, 3) * 2.5;
        const val = fbm(nx * 2 + warpX, ny * 2 + warpY, 5);
        
        // Venus yellow-orange Palette
        r = Math.floor((0.75 + val * 0.25) * 255);
        g = Math.floor((0.52 + val * 0.35) * 255);
        b = Math.floor((0.22 + val * 0.15) * 255);
      } 
      else if (type === 'earth') {
        // Land/Sea, Mountains and specular map layout
        const landNoise = fbm(nx * 3.5, ny * 3.5, 6);
        const isLand = landNoise > 0.46;
        
        // Polar ice caps
        const distToPole = Math.abs(lat - Math.PI / 2) / (Math.PI / 2); // 1 at equator, 0 at poles
        const polarCap = distToPole > 0.82 ? (distToPole - 0.82) / 0.18 : 0;
        
        if (polarCap > 0.15) {
          // White ice caps
          const iceVal = 230 + Math.floor(fbm(nx * 20, ny * 20, 2) * 25);
          r = g = b = Math.min(255, iceVal);
        } else if (isLand) {
          // Lands: forests, desert, mountain shading
          const humidity = fbm(nx * 6 + 1.0, ny * 6 + 2.0, 3);
          const elev = (landNoise - 0.46) / 0.54; // normalized elevation
          
          if (elev > 0.65) {
            // Mountain peaks (brown/white)
            const peak = Math.min(255, 180 + Math.floor(elev * 75));
            r = peak - 40;
            g = peak - 60;
            b = peak - 80;
          } else if (humidity > 0.48) {
            // Forest/Grassland (deep green)
            r = Math.floor(25 + elev * 40);
            g = Math.floor(88 + humidity * 45);
            b = Math.floor(35 + elev * 20);
          } else {
            // Desert / dry land (golden brown)
            r = Math.floor(165 + elev * 60);
            g = Math.floor(138 + humidity * 30);
            b = Math.floor(92 + elev * 15);
          }
        } else {
          // Deep and shallow ocean
          const depth = (0.46 - landNoise) / 0.46;
          r = Math.floor(5 + depth * 15);
          g = Math.floor(20 + depth * 35);
          b = Math.floor(95 + depth * 85);
        }
      } 
      else if (type === 'mars') {
        // Red planet, rusty dust, volcanic Syrtis Major
        const base = fbm(nx * 4.2, ny * 4.2, 5);
        const darkPlains = fbm(nx * 2.2 + 5.0, ny * 2.2 + 3.0, 3) > 0.62;
        
        // Polar ice caps
        const distToPole = Math.abs(lat - Math.PI / 2) / (Math.PI / 2);
        const polarCap = distToPole > 0.88 ? (distToPole - 0.88) / 0.12 : 0;
        
        if (polarCap > 0.1) {
          r = g = b = 240 + Math.floor(Math.random() * 15);
        } else if (darkPlains) {
          // Dark patches
          r = Math.floor((0.35 + base * 0.2) * 200);
          g = Math.floor((0.25 + base * 0.15) * 160);
          b = Math.floor((0.2 + base * 0.1) * 130);
        } else {
          // Rusty dust red/orange
          r = Math.floor((0.7 + base * 0.3) * 255);
          g = Math.floor((0.32 + base * 0.2) * 255);
          b = Math.floor((0.15 + base * 0.1) * 255);
        }
      } 
      else if (type === 'gas') {
        // Jupiter-like bands and Great Red Spot (GRS)
        const warp = fbm(nx * 3.5, ny * 8.5, 4) * 0.18;
        const distortedY = ny + warp;
        
        // Create striations based on sine bands
        const bandVal = Math.sin(distortedY * 22.0) * 0.5 + 0.5;
        const noiseVal = fbm(nx * 8.0, distortedY * 20.0, 3);
        const finalVal = bandVal * 0.45 + noiseVal * 0.55;
        
        // Draw bands with orange, cream, and brown HSL mappings
        const hVal = 24 / 360 + (distortedY * 0.015);
        const sVal = 0.52 + finalVal * 0.28;
        const lVal = 0.28 + finalVal * 0.38;
        
        [r, g, b] = hslToRgb(hVal, sVal, lVal);

        // Render Great Red Spot procedurally at latitude 135 deg, longitude 220 deg
        const grsLat = 2.15; // south latitude
        const grsLon = 3.6; // longitude position
        const dLat = lat - grsLat;
        const dLon = lon - grsLon;
        const distToGRS = Math.sqrt(dLat * dLat * 6.5 + dLon * dLon * 2.8);
        
        if (distToGRS < 0.28) {
          const t = distToGRS / 0.28;
          // Red oval blending
          r = Math.floor(mix(190, r, t));
          g = Math.floor(mix(45, g, t));
          b = Math.floor(mix(20, b, t));
        }
      } 
      else if (type === 'ringed') {
        // Saturn-like golden cream striations
        const warp = fbm(nx * 2.5, ny * 12.0, 3) * 0.08;
        const distortedY = ny + warp;
        const bandVal = Math.sin(distortedY * 28.0) * 0.5 + 0.5;
        const noiseVal = fbm(nx * 6.0, distortedY * 15.0, 3);
        const finalVal = bandVal * 0.35 + noiseVal * 0.65;
        
        const hVal = 34 / 360 + (distortedY * 0.01);
        const sVal = 0.42 + finalVal * 0.18;
        const lVal = 0.48 + finalVal * 0.25;
        
        [r, g, b] = hslToRgb(hVal, sVal, lVal);
      } 
      else if (type === 'uranus') {
        // Pale cyan-blue smooth ice giant
        const base = fbm(nx * 1.5, ny * 1.5, 3);
        r = Math.floor((0.55 + base * 0.1) * 255);
        g = Math.floor((0.72 + base * 0.1) * 255);
        b = Math.floor((0.9 + base * 0.08) * 255);
      } 
      else if (type === 'neptune') {
        // Deep blue ice giant with swirling darker spot and white storms
        const warp = fbm(nx * 3, ny * 3, 3) * 0.15;
        const finalVal = fbm(nx * 2 + warp, ny * 2 + warp, 5);
        
        r = Math.floor((0.08 + finalVal * 0.08) * 255);
        g = Math.floor((0.2 + finalVal * 0.18) * 255);
        b = Math.floor((0.68 + finalVal * 0.3) * 255);

        // Add a Dark Spot (Great Dark Spot)
        const dsLat = 1.9;
        const dsLon = 4.2;
        const distToSpot = Math.sqrt((lat - dsLat) * (lat - dsLat) * 4.5 + (lon - dsLon) * (lon - dsLon) * 2.5);
        if (distToSpot < 0.22) {
          const t = distToSpot / 0.22;
          r = Math.floor(mix(10, r, t));
          g = Math.floor(mix(20, g, t));
          b = Math.floor(mix(85, b, t));
        }

        // Add a few bright cloud streaks (scooters)
        const cloudStreak = fbm(nx * 18.0 + 10, ny * 18.0, 2);
        if (cloudStreak > 0.7 && Math.abs(lat - 1.8) < 0.5) {
          const intensity = (cloudStreak - 0.7) / 0.3;
          r = Math.floor(mix(r, 220, intensity));
          g = Math.floor(mix(g, 240, intensity));
          b = Math.floor(mix(b, 255, intensity));
        }
      } 
      else if (type === 'volcanic') {
        // Volcanic cracking lava
        const lavaNoise = fbm(nx * 8.0, ny * 8.0, 5);
        const crack = Math.pow(Math.max(0.0, 1.0 - Math.abs(fbm(nx * 22.0, ny * 22.0, 3) - 0.5) * 2.0), 4.0);
        
        if (crack > 0.45) {
          // Glowing hot lava
          r = 255;
          g = Math.floor(80 + crack * 120);
          b = 0;
        } else {
          // Dark cooling basalt crust
          const base = 25 + Math.floor(lavaNoise * 35);
          r = base + 15;
          g = base;
          b = base - 5;
        }
      } 
      else if (type === 'ice') {
        // Fractured glacial cracks
        const base = fbm(nx * 3, ny * 3, 5);
        const cracks = Math.max(0, 1.0 - Math.abs(fbm(nx * 14, ny * 14, 2) - 0.5) * 2.0);
        
        r = Math.floor((0.72 + base * 0.12 - cracks * 0.1) * 255);
        g = Math.floor((0.88 + base * 0.08 - cracks * 0.05) * 255);
        b = Math.floor((0.98 + base * 0.02) * 255);
      }
      else {
        // Gorgeous teal/emerald swirling gas giant for SKILLS
        const warp = fbm(nx * 3.5, ny * 3.5, 4) * 0.2;
        const finalVal = fbm(nx * 2.0 + warp, ny * 2.0 + warp, 5);
        r = Math.floor((0.02 + finalVal * 0.1) * 255);
        g = Math.floor((0.36 + finalVal * 0.3) * 255);
        b = Math.floor((0.32 + finalVal * 0.25) * 255);
      }

      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 32);

  // Generate multi-banded rings with gaps (like Cassini Division)
  for (let x = 0; x < 1024; x++) {
    const rPos = x / 1024; // radial position
    let alpha = 0;

    // Outer, middle, inner ring system divisions
    if (rPos > 0.05 && rPos < 0.45) {
      // Inner C ring (semi-transparent)
      alpha = 0.15 + Math.sin(rPos * 180) * 0.08;
    } else if (rPos > 0.48 && rPos < 0.72) {
      // Main B ring (dense)
      alpha = 0.65 + Math.sin(rPos * 300) * 0.22;
    } else if (rPos > 0.75 && rPos < 0.95) {
      // Outer A ring (moderate)
      alpha = 0.35 + Math.sin(rPos * 200) * 0.15;
    }

    // Add fine division lines
    const fineLine = Math.sin(rPos * 1200) * 0.12 + 0.88;
    alpha *= fineLine;

    // Saturate alpha
    alpha = Math.max(0, Math.min(1.0, alpha));

    // Golden-beige ring dust colors
    const r = Math.floor(190 + (1.0 - rPos) * 55);
    const g = Math.floor(165 + (1.0 - rPos) * 40);
    const b = Math.floor(125 + (1.0 - rPos) * 20);

    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
    ctx.fillRect(x, 0, 1, 32);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function mix(a: number, b: number, t: number) {
  return a * (1 - t) + b * t;
}

export function createCloudTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 512);
  const imgData = ctx.createImageData(1024, 512);
  const data = imgData.data;

  for (let y = 0; y < 512; y++) {
    const lat = (y / 512) * Math.PI;
    const sinLat = Math.sin(lat);
    for (let x = 0; x < 1024; x++) {
      const lon = (x / 1024) * Math.PI * 2;
      const nx = Math.cos(lon) * sinLat;
      const ny = Math.cos(lat);
      const nz = Math.sin(lon) * sinLat;

      const idx = (y * 1024 + x) * 4;
      
      // Multi-octave wispy fractal noise for realistic organic cloud patterns
      const cloudVal = fbm(nx * 5.0, ny * 5.0, 5);
      
      // Threshold and scale alpha
      const alpha = cloudVal > 0.44 ? Math.min(255, Math.floor((cloudVal - 0.44) * 2.8 * 255)) : 0;
      
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
      data[idx + 3] = alpha;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
