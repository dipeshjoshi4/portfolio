import * as THREE from 'three';

// ---------- small random helpers ----------

// A random number generator that gives the same numbers every time for the same seed.
export function mulberry32(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A random direction on a sphere, as [x, y, z].
export function randomDir(rng) {
  const y = rng() * 2 - 1;
  const a = rng() * Math.PI * 2;
  const r = Math.sqrt(1 - y * y);
  return [r * Math.cos(a), y, r * Math.sin(a)];
}

function hash3(x, y, z, s) {
  let h =
    Math.imul(x, 374761393) ^
    Math.imul(y, 668265263) ^
    Math.imul(z, 1440662683) ^
    Math.imul(s, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

function noise3(x, y, z, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);
  const c = (dx, dy, dz) => hash3(ix + dx, iy + dy, iz + dz, seed);
  return mix(
    mix(mix(c(0, 0, 0), c(1, 0, 0), fx), mix(c(0, 1, 0), c(1, 1, 0), fx), fy),
    mix(mix(c(0, 0, 1), c(1, 0, 1), fx), mix(c(0, 1, 1), c(1, 1, 1), fx), fy),
    fz
  );
}

function fbm(x, y, z, seed, octaves) {
  let sum = 0;
  let amp = 0.5;
  let total = 0;
  for (let i = 0; i < octaves; i++) {
    sum += noise3(x, y, z, seed + i) * amp;
    total += amp;
    x *= 2.03;
    y *= 2.03;
    z *= 2.03;
    amp *= 0.5;
  }
  return sum / total; // 0..1
}

// Returns a function (x, y, z) -> height, where x,y,z is a direction on the unit sphere.
// Height is a fraction of the radius (0.05 = 5% higher than the base radius).
// "sea" flattens everything below that height into a flat ocean.
export function makeHeight({ seed = 1, freq = 1.6, amp = 0.1, sea = null, octaves = 4 }) {
  return (x, y, z) => {
    const n = fbm(x * freq + 11.3, y * freq + 5.7, z * freq + 3.1, seed, octaves);
    let h = (n - 0.5) * 2 * amp;
    if (sea !== null && h < sea) h = sea;
    return h;
  };
}

// Picks a spot on land that points as close as possible to the "prefer" direction.
export function findSite(height, prefer, rng, lo, hi, tries = 700) {
  const p = new THREE.Vector3(...prefer).normalize();
  let best = [p.x, p.y, p.z];
  let bestDot = -2;
  for (let i = 0; i < tries; i++) {
    const d = randomDir(rng);
    const h = height(d[0], d[1], d[2]);
    if (h <= lo || h >= hi) continue;
    const dot = d[0] * p.x + d[1] * p.y + d[2] * p.z;
    if (dot > bestDot) {
      bestDot = dot;
      best = d;
    }
  }
  return best;
}

// Builds a low-poly planet: an icosphere whose corners are pushed in and out
// by the height function, with one flat colour per triangle.
// color(c, h, dir, jitter) must set the THREE.Color "c".
export function buildPlanetGeometry({ radius, detail, height, color, seed = 1 }) {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;
  const count = pos.count;
  const colors = new Float32Array(count * 3);
  const c = new THREE.Color();
  const v = new THREE.Vector3();
  const mid = new THREE.Vector3();

  for (let i = 0; i < count; i += 3) {
    let hSum = 0;
    mid.set(0, 0, 0);
    for (let k = 0; k < 3; k++) {
      v.fromBufferAttribute(pos, i + k).normalize();
      const h = height(v.x, v.y, v.z);
      hSum += h;
      mid.add(v);
      v.multiplyScalar(radius * (1 + h));
      pos.setXYZ(i + k, v.x, v.y, v.z);
    }
    mid.normalize();
    color(c, hSum / 3, mid, hash3(i, 7, 3, seed));
    for (let k = 0; k < 3; k++) {
      colors[(i + k) * 3] = c.r;
      colors[(i + k) * 3 + 1] = c.g;
      colors[(i + k) * 3 + 2] = c.b;
    }
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}
