'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { buildPlanetGeometry, makeHeight, mulberry32, randomDir, findSite } from '@/lib/planet';
import { useStore } from '@/lib/store';
import { WORLDS } from '@/data/worlds';

const UP = new THREE.Vector3(0, 1, 0);

// ---------- shared building blocks ----------

// Places its children on the surface of a planet, standing upright.
function Surface({ dir, r, spin = 0, scale = 1, children }) {
  const { p, q } = useMemo(() => {
    const d = new THREE.Vector3(dir[0], dir[1], dir[2]).normalize();
    return {
      p: d.clone().multiplyScalar(r),
      q: new THREE.Quaternion().setFromUnitVectors(UP, d),
    };
  }, [dir, r]);
  return (
    <group position={p} quaternion={q}>
      <group rotation-y={spin} scale={scale}>
        {children}
      </group>
    </group>
  );
}

// Click target + slow spin + tilt, shared by every world.
function WorldShell({ world, children }) {
  const spin = useRef();
  const flyTo = useStore((s) => s.flyTo);

  useFrame((_, dt) => {
    spin.current.rotation.y += Math.min(dt, 0.05) * world.spin;
  });

  return (
    <group
      position={world.pos}
      onClick={(e) => {
        if (e.delta > 6) return; // it was a drag, not a click
        e.stopPropagation();
        flyTo(world.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      <group rotation={[world.tilt, 0, world.tilt * 0.6]}>
        <group ref={spin}>{children}</group>
      </group>
    </group>
  );
}

function Body({ geo }) {
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial vertexColors flatShading roughness={0.92} metalness={0} />
    </mesh>
  );
}

function Atmosphere({ radius, color, opacity = 0.16 }) {
  return (
    <mesh scale={1.12}>
      <sphereGeometry args={[radius, 32, 24]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

function Flat({ color, ...rest }) {
  return <meshStandardMaterial color={color} flatShading roughness={0.85} {...rest} />;
}

function PineTree() {
  return (
    <group>
      <mesh position-y={0.14}>
        <cylinderGeometry args={[0.05, 0.07, 0.28, 5]} />
        <Flat color="#7a5235" />
      </mesh>
      <mesh position-y={0.55}>
        <coneGeometry args={[0.28, 0.7, 6]} />
        <Flat color="#2f8f4e" />
      </mesh>
      <mesh position-y={0.85}>
        <coneGeometry args={[0.2, 0.5, 6]} />
        <Flat color="#3aa35a" />
      </mesh>
    </group>
  );
}

function RoundTree() {
  return (
    <group>
      <mesh position-y={0.16}>
        <cylinderGeometry args={[0.05, 0.07, 0.32, 5]} />
        <Flat color="#7a5235" />
      </mesh>
      <mesh position-y={0.52}>
        <icosahedronGeometry args={[0.32, 0]} />
        <Flat color="#69b84a" />
      </mesh>
    </group>
  );
}

// ---------- 1. Terra (Home) ----------

function terraColor(c, h, d, j) {
  if (Math.abs(d.y) > 0.9) c.set('#f3f8ff');
  else if (h <= 0.0005) c.set(j > 0.5 ? '#2f86e6' : '#2977d8');
  else if (h < 0.01) c.set('#ecd9a0');
  else if (h < 0.04) c.set('#62b947');
  else if (h < 0.066) c.set('#3f9a45');
  else if (h < 0.088) c.set('#8a8f86');
  else c.set('#ffffff');
  c.offsetHSL(0, 0, (j - 0.5) * 0.05);
}

function Terra({ world }) {
  const R = world.radius;
  const clouds = useRef();

  const data = useMemo(() => {
    const height = makeHeight({ seed: 11, freq: 1.7, amp: 0.16, sea: 0 });
    const geo = buildPlanetGeometry({ radius: R, detail: 12, height, color: terraColor, seed: 11 });
    const rng = mulberry32(5);

    const trees = [];
    let guard = 0;
    while (trees.length < 46 && guard++ < 4000) {
      const d = randomDir(rng);
      const h = height(d[0], d[1], d[2]);
      if (h > 0.012 && h < 0.06 && Math.abs(d[1]) < 0.82) {
        trees.push({ dir: d, r: R * (1 + h) - 0.03, s: 0.55 + rng() * 0.5, pine: rng() > 0.45, spin: rng() * 6 });
      }
    }

    const site = findSite(height, [0.25, 0.75, 0.6], rng, 0.012, 0.05);
    const siteR = R * (1 + height(site[0], site[1], site[2]));

    const cloudList = [];
    for (let i = 0; i < 8; i++) {
      cloudList.push({ dir: randomDir(rng), s: 0.5 + rng() * 0.5, spin: rng() * 6 });
    }
    return { geo, trees, site, siteR, cloudList };
  }, [R]);

  useFrame((_, dt) => {
    clouds.current.rotation.y += Math.min(dt, 0.05) * 0.05;
  });

  return (
    <WorldShell world={world}>
      <Body geo={data.geo} />
      <Atmosphere radius={R} color="#6fb8ff" />

      {data.trees.map((t, i) => (
        <Surface key={i} dir={t.dir} r={t.r} scale={t.s} spin={t.spin}>
          {t.pine ? <PineTree /> : <RoundTree />}
        </Surface>
      ))}

      {/* The little house and launch pad */}
      <Surface dir={data.site} r={data.siteR - 0.05} scale={0.95}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.9, 0.6, 0.75]} />
          <Flat color="#fff1d6" />
        </mesh>
        <mesh position={[0, 0.85, 0]} rotation-y={Math.PI / 4}>
          <coneGeometry args={[0.8, 0.55, 4]} />
          <Flat color="#ff6b5b" />
        </mesh>
        <mesh position={[0, 0.2, 0.38]}>
          <boxGeometry args={[0.2, 0.36, 0.04]} />
          <Flat color="#7a5235" />
        </mesh>
        <mesh position={[0.28, 0.36, 0.38]}>
          <boxGeometry args={[0.18, 0.18, 0.04]} />
          <meshStandardMaterial color="#ffe28a" emissive="#ffcf5c" emissiveIntensity={0.9} />
        </mesh>
        <mesh position={[1.25, 0.05, 0.1]}>
          <cylinderGeometry args={[0.55, 0.62, 0.1, 10]} />
          <Flat color="#8d95a6" />
        </mesh>
        <mesh position={[1.25, 0.11, 0.1]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.3, 0.42, 16]} />
          <meshBasicMaterial color="#ffd35c" />
        </mesh>
        <mesh position={[-0.75, 0.5, 0.1]}>
          <cylinderGeometry args={[0.02, 0.02, 1, 5]} />
          <Flat color="#e9edf5" />
        </mesh>
        <mesh position={[-0.58, 0.87, 0.1]}>
          <boxGeometry args={[0.32, 0.2, 0.02]} />
          <Flat color="#ffd35c" />
        </mesh>
      </Surface>

      <group ref={clouds}>
        {data.cloudList.map((c, i) => (
          <Surface key={i} dir={c.dir} r={R * 1.2} scale={c.s} spin={c.spin}>
            <mesh>
              <icosahedronGeometry args={[0.55, 1]} />
              <Flat color="#ffffff" />
            </mesh>
            <mesh position={[0.55, -0.05, 0.1]}>
              <icosahedronGeometry args={[0.4, 1]} />
              <Flat color="#ffffff" />
            </mesh>
            <mesh position={[-0.5, -0.08, -0.05]}>
              <icosahedronGeometry args={[0.35, 1]} />
              <Flat color="#f2f6ff" />
            </mesh>
          </Surface>
        ))}
      </group>
    </WorldShell>
  );
}

// ---------- 2. Luna (About) ----------

function lunaColor(c, h, d, j) {
  const l = 0.6 + h * 3.2 + (j - 0.5) * 0.07;
  c.setHSL(0.62, 0.08, Math.min(0.9, Math.max(0.35, l)));
}

function Luna({ world }) {
  const R = world.radius;
  const data = useMemo(() => {
    const height = makeHeight({ seed: 23, freq: 2.6, amp: 0.08 });
    const geo = buildPlanetGeometry({ radius: R, detail: 9, height, color: lunaColor, seed: 23 });
    const rng = mulberry32(9);
    const craters = [];
    for (let i = 0; i < 9; i++) {
      const d = randomDir(rng);
      craters.push({ dir: d, r: R * (1 + height(d[0], d[1], d[2])) - 0.02, s: 0.5 + rng() * 0.9 });
    }
    const site = [0.3, 0.8, 0.5];
    const n = new THREE.Vector3(...site).normalize();
    const siteR = R * (1 + height(n.x, n.y, n.z));
    return { geo, craters, site, siteR };
  }, [R]);

  return (
    <WorldShell world={world}>
      <Body geo={data.geo} />
      {data.craters.map((c, i) => (
        <Surface key={i} dir={c.dir} r={c.r} scale={c.s}>
          <mesh rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.34, 0.07, 5, 10]} />
            <Flat color="#8c93a3" />
          </mesh>
        </Surface>
      ))}

      {/* Lander and flag */}
      <Surface dir={data.site} r={data.siteR} scale={0.8}>
        <mesh position-y={0.42}>
          <cylinderGeometry args={[0.22, 0.32, 0.34, 8]} />
          <Flat color="#f2c14e" metalness={0.3} />
        </mesh>
        <mesh position-y={0.68}>
          <boxGeometry args={[0.26, 0.2, 0.26]} />
          <Flat color="#e9edf5" />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} rotation-y={(i * Math.PI) / 2 + Math.PI / 4}>
            <mesh position={[0.3, 0.16, 0]} rotation-z={0.55}>
              <cylinderGeometry args={[0.02, 0.02, 0.44, 4]} />
              <Flat color="#c9cfdc" />
            </mesh>
          </group>
        ))}
        <mesh position={[0.75, 0.4, 0.1]}>
          <cylinderGeometry args={[0.018, 0.018, 0.8, 5]} />
          <Flat color="#e9edf5" />
        </mesh>
        <mesh position={[0.92, 0.68, 0.1]}>
          <boxGeometry args={[0.32, 0.2, 0.02]} />
          <Flat color="#ff6b5b" />
        </mesh>
      </Surface>
    </WorldShell>
  );
}

// ---------- 3. Ember (Projects) ----------

function emberColor(c, h, d, j) {
  if (Math.abs(d.y) > 0.93) c.set('#ffe9d6');
  else if (h < -0.03) c.set('#8c3a24');
  else if (h < 0.015) c.set('#c4552d');
  else if (h < 0.05) c.set('#dc703a');
  else c.set('#eda564');
  c.offsetHSL(0, 0, (j - 0.5) * 0.06);
}

function Dome({ size = 1, position }) {
  return (
    <group position={position} scale={size}>
      <mesh position-y={0.04}>
        <cylinderGeometry args={[0.54, 0.58, 0.1, 12]} />
        <Flat color="#d9dee9" />
      </mesh>
      <mesh position-y={0.08}>
        <sphereGeometry args={[0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#bfe9ff"
          transparent
          opacity={0.55}
          roughness={0.1}
          metalness={0.2}
          emissive="#7fd4ff"
          emissiveIntensity={0.25}
          flatShading
        />
      </mesh>
      <mesh position-y={0.22}>
        <icosahedronGeometry args={[0.16, 0]} />
        <Flat color="#57b85a" />
      </mesh>
    </group>
  );
}

function Ember({ world }) {
  const R = world.radius;
  const beacon = useRef();
  const data = useMemo(() => {
    const height = makeHeight({ seed: 37, freq: 1.9, amp: 0.14 });
    const geo = buildPlanetGeometry({ radius: R, detail: 12, height, color: emberColor, seed: 37 });
    const rng = mulberry32(14);
    const rocks = [];
    for (let i = 0; i < 26; i++) {
      const d = randomDir(rng);
      rocks.push({ dir: d, r: R * (1 + height(d[0], d[1], d[2])), s: 0.25 + rng() * 0.5, spin: rng() * 6 });
    }
    const site = findSite(height, [0.2, 0.8, 0.55], rng, -0.02, 0.03);
    const siteR = R * (1 + height(site[0], site[1], site[2]));
    return { geo, rocks, site, siteR };
  }, [R]);

  useFrame((s) => {
    beacon.current.emissiveIntensity = Math.sin(s.clock.elapsedTime * 4) > 0.3 ? 3 : 0.2;
  });

  return (
    <WorldShell world={world}>
      <Body geo={data.geo} />
      <Atmosphere radius={R} color="#ff9a6b" opacity={0.12} />
      {data.rocks.map((r, i) => (
        <Surface key={i} dir={r.dir} r={r.r} scale={r.s} spin={r.spin}>
          <mesh position-y={0.15}>
            <dodecahedronGeometry args={[0.4, 0]} />
            <Flat color={i % 3 ? '#a8472a' : '#7e3320'} />
          </mesh>
        </Surface>
      ))}

      {/* The workshop: three glass domes, an antenna and a rover */}
      <Surface dir={data.site} r={data.siteR - 0.04}>
        <Dome size={1.25} position={[0, 0, 0]} />
        <Dome size={0.8} position={[0.95, 0, 0.35]} />
        <Dome size={0.7} position={[-0.85, 0, 0.45]} />
        <mesh position={[0.45, 0.08, 0.2]} rotation-z={Math.PI / 2} rotation-y={-0.35}>
          <cylinderGeometry args={[0.09, 0.09, 0.6, 6]} />
          <Flat color="#d9dee9" />
        </mesh>
        <mesh position={[-0.2, 0.7, -0.85]}>
          <cylinderGeometry args={[0.02, 0.03, 1.4, 5]} />
          <Flat color="#d9dee9" />
        </mesh>
        <mesh position={[-0.2, 1.42, -0.85]}>
          <sphereGeometry args={[0.07, 8, 6]} />
          <meshStandardMaterial ref={beacon} color="#ff3b3b" emissive="#ff3b3b" emissiveIntensity={2} />
        </mesh>
        <group position={[0.3, 0.12, 1.15]} rotation-y={0.6}>
          <mesh position-y={0.1}>
            <boxGeometry args={[0.42, 0.14, 0.28]} />
            <Flat color="#fff1d6" />
          </mesh>
          <mesh position={[0.05, 0.24, 0]}>
            <boxGeometry args={[0.2, 0.03, 0.3]} />
            <Flat color="#2f6fd8" />
          </mesh>
          {[-0.16, 0.16].map((x) =>
            [-0.16, 0.16].map((z) => (
              <mesh key={`${x}${z}`} position={[x, 0, z]} rotation-x={Math.PI / 2}>
                <cylinderGeometry args={[0.08, 0.08, 0.06, 8]} />
                <Flat color="#2a2f45" />
              </mesh>
            ))
          )}
        </group>
      </Surface>
    </WorldShell>
  );
}

// ---------- 4. Halo (Experience) ----------

function haloColor(c, h, d, j) {
  const band = Math.sin(d.y * 13 + Math.sin(d.y * 5 + d.x * 1.5) * 1.4);
  if (band > 0.55) c.set('#f6dca6');
  else if (band > 0.05) c.set('#e9b86e');
  else if (band > -0.5) c.set('#cf8a4c');
  else c.set('#b56a48');
  c.offsetHSL(0, 0, (j - 0.5) * 0.04);
}

function Halo({ world }) {
  const R = world.radius;
  const moons = useRef();
  const lamps = useRef();
  const geo = useMemo(
    () => buildPlanetGeometry({ radius: R, detail: 8, height: () => 0, color: haloColor, seed: 41 }),
    [R]
  );
  const lampMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd35c', emissiveIntensity: 2 }),
    []
  );

  useFrame((s, dt) => {
    moons.current.rotation.y -= Math.min(dt, 0.05) * 0.25;
    lamps.current.rotation.y += Math.min(dt, 0.05) * 0.12;
    lampMat.emissiveIntensity = 1.6 + Math.sin(s.clock.elapsedTime * 2) * 0.6;
  });

  const rings = [
    { a: R * 1.28, b: R * 1.5, color: '#f6dca6', o: 0.75 },
    { a: R * 1.53, b: R * 1.72, color: '#d99a5b', o: 0.6 },
    { a: R * 1.76, b: R * 1.95, color: '#fff1d6', o: 0.45 },
  ];

  return (
    <WorldShell world={world}>
      <Body geo={geo} />
      <Atmosphere radius={R} color="#ffd9a0" opacity={0.1} />

      <group rotation={[0.38, 0, 0.16]}>
        {rings.map((r, i) => (
          <mesh key={i} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[r.a, r.b, 72, 1]} />
            <meshBasicMaterial color={r.color} transparent opacity={r.o} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        ))}

        {/* Four lanterns on the ring road: one for each stop in the career */}
        <group ref={lamps}>
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * R * 1.62, 0.35, Math.sin(a) * R * 1.62]}
                material={lampMat}
              >
                <octahedronGeometry args={[0.38, 0]} />
              </mesh>
            );
          })}
        </group>
      </group>

      <group ref={moons} rotation-z={-0.3}>
        <mesh position={[R * 1.15, 0, 0]}>
          <icosahedronGeometry args={[0.7, 1]} />
          <Flat color="#c9cfdc" />
        </mesh>
        <mesh position={[-R * 1.1, 0.4, R * 0.3]}>
          <icosahedronGeometry args={[0.45, 1]} />
          <Flat color="#9fd3ff" />
        </mesh>
      </group>
    </WorldShell>
  );
}

// ---------- 5. Prisma (Skills) ----------

function prismaColor(c, h, d, j) {
  if (h < -0.02) c.set('#2b6fa3');
  else if (h < 0.015) c.set('#4fb3cc');
  else if (h < 0.045) c.set('#8fe0e6');
  else c.set('#effeff');
  c.offsetHSL(0, 0, (j - 0.5) * 0.06);
}

const CRYSTAL_COLORS = ['#7df9ff', '#ff8ad8', '#b18cff', '#8dffb5', '#ffd35c'];

function Prisma({ world }) {
  const R = world.radius;
  const mats = useMemo(
    () =>
      CRYSTAL_COLORS.map(
        (col) =>
          new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: 0.9,
            roughness: 0.2,
            flatShading: true,
            transparent: true,
            opacity: 0.92,
          })
      ),
    []
  );

  const data = useMemo(() => {
    const height = makeHeight({ seed: 51, freq: 2.2, amp: 0.1 });
    const geo = buildPlanetGeometry({ radius: R, detail: 10, height, color: prismaColor, seed: 51 });
    const rng = mulberry32(21);
    const clusters = [];
    for (let i = 0; i < 16; i++) {
      const d = randomDir(rng);
      const shards = [];
      const n = 3 + Math.floor(rng() * 3);
      for (let k = 0; k < n; k++) {
        shards.push({
          x: (rng() - 0.5) * 0.7,
          z: (rng() - 0.5) * 0.7,
          h: 0.7 + rng() * 1.5,
          w: 0.16 + rng() * 0.16,
          lean: (rng() - 0.5) * 0.7,
          m: Math.floor(rng() * CRYSTAL_COLORS.length),
        });
      }
      clusters.push({ dir: d, r: R * (1 + height(d[0], d[1], d[2])) - 0.05, s: 0.6 + rng() * 0.7, spin: rng() * 6, shards });
    }
    return { geo, clusters };
  }, [R]);

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    mats.forEach((m, i) => {
      m.emissiveIntensity = 0.7 + Math.sin(t * 1.5 + i * 1.3) * 0.45;
    });
  });

  return (
    <WorldShell world={world}>
      <Body geo={data.geo} />
      <Atmosphere radius={R} color="#7df9ff" opacity={0.14} />
      {data.clusters.map((c, i) => (
        <Surface key={i} dir={c.dir} r={c.r} scale={c.s} spin={c.spin}>
          {c.shards.map((sh, k) => (
            <mesh
              key={k}
              position={[sh.x, sh.h * 0.4, sh.z]}
              rotation-z={sh.lean}
              scale={[sh.w, sh.h * 0.5, sh.w]}
              material={mats[sh.m]}
            >
              <octahedronGeometry args={[1, 0]} />
            </mesh>
          ))}
        </Surface>
      ))}
    </WorldShell>
  );
}

// ---------- 6. Inkwell (Journal) ----------

function inkwellColor(c, h, d, j) {
  if (h <= -0.0145) c.set(j > 0.5 ? '#35e0c8' : '#2bcdb8');
  else if (h < 0.02) c.set('#4b2e83');
  else if (h < 0.055) c.set('#6a3fb0');
  else if (h < 0.085) c.set('#8e5bd6');
  else c.set('#f6bfe9');
  c.offsetHSL(0, 0, (j - 0.5) * 0.05);
}

const BOOK_COLORS = ['#ff6b5b', '#ffd35c', '#4aa3ff', '#62b947', '#fff1d6'];

function Inkwell({ world }) {
  const R = world.radius;
  const pages = useRef();
  const data = useMemo(() => {
    const height = makeHeight({ seed: 67, freq: 1.8, amp: 0.14, sea: -0.015 });
    const geo = buildPlanetGeometry({ radius: R, detail: 11, height, color: inkwellColor, seed: 67 });
    const rng = mulberry32(33);
    const site = findSite(height, [0.2, 0.82, 0.5], rng, 0.0, 0.05);
    const siteR = R * (1 + height(site[0], site[1], site[2]));
    const stacks = [];
    let guard = 0;
    while (stacks.length < 12 && guard++ < 2000) {
      const d = randomDir(rng);
      const h = height(d[0], d[1], d[2]);
      if (h > -0.005 && h < 0.07) {
        stacks.push({ dir: d, r: R * (1 + h) - 0.02, s: 0.6 + rng() * 0.6, spin: rng() * 6, n: 2 + Math.floor(rng() * 4), c: Math.floor(rng() * 5) });
      }
    }
    const sheets = [];
    for (let i = 0; i < 10; i++) {
      sheets.push({ a: (i / 10) * Math.PI * 2, y: (rng() - 0.5) * 3, r: R * (1.35 + rng() * 0.25), tilt: rng() * 3 });
    }
    return { geo, site, siteR, stacks, sheets };
  }, [R]);

  useFrame((s, dt) => {
    pages.current.rotation.y -= Math.min(dt, 0.05) * 0.2;
    pages.current.children.forEach((p, i) => {
      p.rotation.x = s.clock.elapsedTime * 0.6 + i;
    });
  });

  return (
    <WorldShell world={world}>
      <Body geo={data.geo} />
      <Atmosphere radius={R} color="#b18cff" opacity={0.15} />

      {/* Stacks of giant books */}
      {data.stacks.map((st, i) => (
        <Surface key={i} dir={st.dir} r={st.r} scale={st.s} spin={st.spin}>
          {Array.from({ length: st.n }).map((_, k) => (
            <mesh key={k} position={[0, 0.07 + k * 0.14, 0]} rotation-y={k * 0.35}>
              <boxGeometry args={[0.6, 0.13, 0.42]} />
              <Flat color={BOOK_COLORS[(st.c + k) % 5]} />
            </mesh>
          ))}
        </Surface>
      ))}

      {/* The observatory */}
      <Surface dir={data.site} r={data.siteR - 0.05} scale={1.05}>
        <mesh position-y={0.3}>
          <cylinderGeometry args={[0.6, 0.66, 0.6, 12]} />
          <Flat color="#fff1d6" />
        </mesh>
        <mesh position-y={0.6}>
          <sphereGeometry args={[0.6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <Flat color="#c9cfdc" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0.18, 1.0, 0.25]} rotation={[0.7, 0, -0.35]}>
          <cylinderGeometry args={[0.13, 0.1, 0.9, 8]} />
          <Flat color="#2a2f45" />
        </mesh>
        <mesh position={[0, 0.2, 0.64]}>
          <boxGeometry args={[0.2, 0.34, 0.04]} />
          <meshStandardMaterial color="#ffe28a" emissive="#ffcf5c" emissiveIntensity={1} />
        </mesh>
      </Surface>

      {/* Loose pages drifting around the planet */}
      <group ref={pages}>
        {data.sheets.map((p, i) => (
          <mesh key={i} position={[Math.cos(p.a) * p.r, p.y, Math.sin(p.a) * p.r]} rotation-z={p.tilt}>
            <planeGeometry args={[0.5, 0.65]} />
            <meshBasicMaterial color="#fff8e8" side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </WorldShell>
  );
}

// ---------- 7. Relay (Contact) ----------

function Relay({ world }) {
  const beacon = useRef();
  const waves = useRef();

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    beacon.current.emissiveIntensity = Math.sin(t * 5) > 0.2 ? 3.5 : 0.2;
    waves.current.children.forEach((ring, i) => {
      const k = (t * 0.45 + i / 3) % 1;
      const sc = 0.6 + k * 4.2;
      ring.scale.set(sc, sc, sc);
      ring.position.y = k * 4.5;
      ring.material.opacity = (1 - k) * 0.7;
    });
  });

  return (
    <WorldShell world={world}>
      {/* Hub */}
      <mesh>
        <cylinderGeometry args={[1.15, 1.15, 3.2, 12]} />
        <Flat color="#e9edf5" metalness={0.25} />
      </mesh>
      <mesh position-y={0.5}>
        <cylinderGeometry args={[1.18, 1.18, 0.4, 12]} />
        <Flat color="#ffd35c" />
      </mesh>
      <mesh position-y={-1.75}>
        <coneGeometry args={[1.15, 0.9, 12]} />
        <Flat color="#aab2c5" />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.17, -0.4, Math.sin(a) * 1.17]}>
            <boxGeometry args={[0.28, 0.28, 0.28]} />
            <meshStandardMaterial color="#9fe8ff" emissive="#6fd6ff" emissiveIntensity={1.2} />
          </mesh>
        );
      })}

      {/* Ring and spokes */}
      <mesh rotation-x={Math.PI / 2} position-y={-0.4}>
        <torusGeometry args={[3.7, 0.42, 8, 28]} />
        <Flat color="#c9cfdc" metalness={0.3} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} rotation={[0, (i * Math.PI) / 2, Math.PI / 2]} position-y={-0.4}>
          <cylinderGeometry args={[0.12, 0.12, 7.4, 6]} />
          <Flat color="#8d95a6" />
        </mesh>
      ))}

      {/* Solar panels */}
      {[-1, 1].map((side) => (
        <group key={side} position={[0, 1.2, side * 2.9]}>
          <mesh>
            <boxGeometry args={[1.5, 0.06, 3]} />
            <meshStandardMaterial color="#2f5fd8" emissive="#1c3fa0" emissiveIntensity={0.5} flatShading metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, -side * 1.7]}>
            <cylinderGeometry args={[0.06, 0.06, 0.5, 5]} />
            <Flat color="#8d95a6" />
          </mesh>
        </group>
      ))}

      {/* Dish, antenna and blinking light */}
      <group position-y={1.9}>
        <mesh rotation-x={Math.PI}>
          <coneGeometry args={[1.2, 0.6, 16, 1, true]} />
          <meshStandardMaterial color="#fff1d6" side={THREE.DoubleSide} flatShading />
        </mesh>
        <mesh position-y={0.55}>
          <cylinderGeometry args={[0.03, 0.03, 1.5, 5]} />
          <Flat color="#e9edf5" />
        </mesh>
        <mesh position-y={1.35}>
          <sphereGeometry args={[0.13, 8, 6]} />
          <meshStandardMaterial ref={beacon} color="#ff6b5b" emissive="#ff3b3b" emissiveIntensity={2} />
        </mesh>
        {/* Signal waves */}
        <group ref={waves} position-y={1.4}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.7, 0.035, 6, 32]} />
              <meshBasicMaterial color="#ffd35c" transparent opacity={0.6} depthWrite={false} />
            </mesh>
          ))}
        </group>
      </group>
    </WorldShell>
  );
}

// ---------- all worlds ----------

const TYPES = {
  terra: Terra,
  luna: Luna,
  ember: Ember,
  halo: Halo,
  prisma: Prisma,
  inkwell: Inkwell,
  relay: Relay,
};

export default function Worlds() {
  return WORLDS.map((w) => {
    const Type = TYPES[w.type];
    return <Type key={w.id} world={w} />;
  });
}
