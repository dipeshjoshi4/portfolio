'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32, randomDir } from '@/lib/planet';
import { useStore } from '@/lib/store';
import { MAP_CENTER, SUN_DIR } from '@/data/worlds';

// ---------- Nebula: a huge sphere around everything, painted by a shader ----------

const PALETTES = {
  cosmos: { base: '#060a1e', a: '#2b3fb5', b: '#8a2fa8', c: '#5fa8ff' },
  aurora: { base: '#04121a', a: '#0f7d78', b: '#3d2fa8', c: '#6dffc4' },
};

const nebulaVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const nebulaFragment = /* glsl */ `
  varying vec3 vDir;
  uniform vec3 uBase;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform vec3 uC;
  uniform float uTime;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z
    );
  }
  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 d = normalize(vDir);
    float n = fbm(d * 2.4 + vec3(0.0, uTime * 0.008, 0.0));
    float n2 = fbm(d * 4.5 + 7.3);
    vec3 col = uBase;
    col = mix(col, uA, smoothstep(0.42, 0.78, n) * 0.6);
    col = mix(col, uB, smoothstep(0.5, 0.85, n2) * 0.45);
    float band = exp(-pow(d.y * 2.4 + (n - 0.5) * 1.2, 2.0) * 3.0);
    col += uC * band * 0.16 * (0.4 + n2);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function Nebula() {
  const theme = useStore((s) => s.theme);
  const uniforms = useMemo(
    () => ({
      uBase: { value: new THREE.Color(PALETTES.cosmos.base) },
      uA: { value: new THREE.Color(PALETTES.cosmos.a) },
      uB: { value: new THREE.Color(PALETTES.cosmos.b) },
      uC: { value: new THREE.Color(PALETTES.cosmos.c) },
      uTime: { value: 0 },
    }),
    []
  );
  const goal = useMemo(() => {
    const p = PALETTES[theme];
    return { base: new THREE.Color(p.base), a: new THREE.Color(p.a), b: new THREE.Color(p.b), c: new THREE.Color(p.c) };
  }, [theme]);

  useFrame((s, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 2);
    uniforms.uBase.value.lerp(goal.base, k);
    uniforms.uA.value.lerp(goal.a, k);
    uniforms.uB.value.lerp(goal.b, k);
    uniforms.uC.value.lerp(goal.c, k);
    uniforms.uTime.value = s.clock.elapsedTime;
  });

  return (
    <mesh>
      <sphereGeometry args={[1800, 48, 32]} />
      <shaderMaterial
        vertexShader={nebulaVertex}
        fragmentShader={nebulaFragment}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

// ---------- Stars ----------

function StarLayer({ count, size, seed, opacity }) {
  const geo = useMemo(() => {
    const rng = mulberry32(seed);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c = new THREE.Color();
    const tints = ['#ffffff', '#cfe0ff', '#ffe9c4', '#ffd0e8', '#bff3ff'];
    for (let i = 0; i < count; i++) {
      const d = randomDir(rng);
      const r = 700 + rng() * 700;
      pos[i * 3] = d[0] * r;
      pos[i * 3 + 1] = d[1] * r;
      pos[i * 3 + 2] = d[2] * r;
      c.set(tints[Math.floor(rng() * tints.length)]).multiplyScalar(0.55 + rng() * 0.45);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, [count, seed]);

  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial size={size} sizeAttenuation={false} vertexColors transparent opacity={opacity} depthWrite={false} />
    </points>
  );
}

function Stars() {
  const ref = useRef();
  useFrame((_, dt) => {
    ref.current.rotation.y += Math.min(dt, 0.05) * 0.003;
  });
  return (
    <group ref={ref}>
      <StarLayer count={3800} size={1.5} seed={1} opacity={0.9} />
      <StarLayer count={500} size={2.8} seed={2} opacity={1} />
    </group>
  );
}

// ---------- A far-away spiral galaxy ----------

function Galaxy() {
  const ref = useRef();
  const geo = useMemo(() => {
    const rng = mulberry32(77);
    const count = 6000;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const inner = new THREE.Color('#ffe2b0');
    const outer = new THREE.Color('#7aa2ff');
    const pink = new THREE.Color('#ff8ad8');
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const r = Math.pow(rng(), 0.7) * 150;
      const arm = Math.floor(rng() * 3);
      const a = (arm / 3) * Math.PI * 2 + r * 0.028 + (rng() - 0.5) * (0.9 - r / 260);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (rng() - 0.5) * (14 - r * 0.06);
      pos[i * 3 + 2] = Math.sin(a) * r;
      c.copy(inner).lerp(rng() > 0.85 ? pink : outer, Math.min(1, r / 120));
      c.multiplyScalar(0.5 + rng() * 0.5);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, []);

  useFrame((_, dt) => {
    ref.current.rotation.y += Math.min(dt, 0.05) * 0.02;
  });

  return (
    <group position={[330, -70, -560]} rotation={[0.95, 0, 0.35]}>
      <points ref={ref} geometry={geo} frustumCulled={false}>
        <pointsMaterial size={1.6} sizeAttenuation={false} vertexColors transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

// ---------- The sun ----------

function Sun() {
  const glow = useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const g = canvas.getContext('2d');
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,244,214,1)');
    grad.addColorStop(0.2, 'rgba(255,214,140,0.7)');
    grad.addColorStop(0.5, 'rgba(255,170,90,0.18)');
    grad.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }, []);

  const p = SUN_DIR.map((v) => v * 900);
  return (
    <group position={p}>
      <mesh>
        <sphereGeometry args={[42, 24, 16]} />
        <meshBasicMaterial color="#fff3cf" />
      </mesh>
      <sprite scale={[420, 420, 1]}>
        <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

// ---------- Asteroid belt around the whole map ----------

function AsteroidBelt() {
  const ref = useRef();
  const group = useRef();
  const count = 220;

  const matrices = useMemo(() => {
    const rng = mulberry32(99);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    const list = [];
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2;
      const r = 146 + rng() * 34;
      p.set(Math.cos(a) * r, (rng() - 0.5) * 9, Math.sin(a) * r);
      e.set(rng() * 6, rng() * 6, rng() * 6);
      q.setFromEuler(e);
      const size = 0.6 + rng() * 2.2;
      s.set(size, size * (0.6 + rng() * 0.5), size);
      list.push(m.compose(p, q, s).clone());
    }
    return list;
  }, []);

  useFrame((_, dt) => {
    group.current.rotation.y += Math.min(dt, 0.05) * 0.012;
    if (ref.current && !ref.current.userData.filled) {
      matrices.forEach((m, i) => ref.current.setMatrixAt(i, m));
      ref.current.instanceMatrix.needsUpdate = true;
      ref.current.userData.filled = true;
    }
  });

  return (
    <group ref={group} position={MAP_CENTER}>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#8a8196" flatShading roughness={1} />
      </instancedMesh>
    </group>
  );
}

export default function Backdrop() {
  return (
    <>
      <Nebula />
      <Stars />
      <Galaxy />
      <Sun />
      <AsteroidBelt />
    </>
  );
}
