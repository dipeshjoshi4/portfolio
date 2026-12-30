'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { rig } from '@/lib/store';

// The rocket is built standing up (nose towards +Y) and then laid down
// so the nose points forward (towards -Z).
export default function ShipModel() {
  const flame = useRef();

  useFrame((s) => {
    const k = Math.min(Math.abs(rig.speed) / 30, 1.3);
    const flicker = Math.sin(s.clock.elapsedTime * 45) * 0.08;
    flame.current.scale.set(0.8 + k * 0.3, 0.35 + k * 1.2 + flicker, 0.8 + k * 0.3);
  });

  return (
    <group rotation-x={-Math.PI / 2} scale={0.85}>
      {/* body */}
      <mesh>
        <cylinderGeometry args={[0.55, 0.48, 1.7, 14]} />
        <meshStandardMaterial color="#fff6e6" roughness={0.5} flatShading />
      </mesh>
      {/* nose */}
      <mesh position-y={1.35}>
        <coneGeometry args={[0.55, 1.0, 14]} />
        <meshStandardMaterial color="#ff6b5b" roughness={0.5} flatShading />
      </mesh>
      {/* stripe */}
      <mesh position-y={0.55}>
        <cylinderGeometry args={[0.565, 0.56, 0.2, 14]} />
        <meshStandardMaterial color="#ffd35c" roughness={0.5} flatShading />
      </mesh>
      {/* window (ends up on top of the rocket) */}
      <mesh position={[0, 0.05, 0.47]}>
        <sphereGeometry args={[0.25, 12, 10]} />
        <meshStandardMaterial color="#6fd6ff" emissive="#2f86e6" emissiveIntensity={0.6} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.05, 0.5]}>
        <torusGeometry args={[0.27, 0.06, 6, 14]} />
        <meshStandardMaterial color="#2a2f55" flatShading />
      </mesh>
      {/* fins */}
      {[Math.PI / 3, Math.PI, -Math.PI / 3].map((a, i) => (
        <group key={i} rotation-y={a}>
          <mesh position={[0, -0.6, 0.68]} rotation-x={-0.35}>
            <boxGeometry args={[0.1, 0.85, 0.55]} />
            <meshStandardMaterial color="#ff6b5b" roughness={0.5} flatShading />
          </mesh>
        </group>
      ))}
      {/* nozzle */}
      <mesh position-y={-1.0}>
        <cylinderGeometry args={[0.32, 0.44, 0.34, 12]} />
        <meshStandardMaterial color="#3a3f66" roughness={0.6} flatShading />
      </mesh>
      {/* flame */}
      <group ref={flame} position-y={-1.15}>
        <mesh position-y={-0.6} rotation-x={Math.PI}>
          <coneGeometry args={[0.3, 1.2, 10]} />
          <meshBasicMaterial color="#ff9d3c" transparent opacity={0.9} />
        </mesh>
        <mesh position-y={-0.4} rotation-x={Math.PI}>
          <coneGeometry args={[0.17, 0.8, 10]} />
          <meshBasicMaterial color="#fff3c4" />
        </mesh>
      </group>
      <pointLight position={[0, -1.6, 0]} color="#ffb060" intensity={18} distance={10} />
    </group>
  );
}

// Little puffs left behind the rocket.
export function Trail() {
  const ref = useRef();
  const count = 44;
  const parts = useMemo(
    () => Array.from({ length: count }, () => ({ life: 0, x: 0, y: 0, z: 0, s: 0 })),
    []
  );
  const state = useRef({ next: 0, wait: 0 });
  const m = useMemo(() => new THREE.Matrix4(), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const st = state.current;
    const speed = Math.abs(rig.speed);
    st.wait += dt;

    if (speed > 1.5 && st.wait > 0.03) {
      st.wait = 0;
      const p = parts[st.next++ % count];
      // one step behind the rocket (forward is -sin, -cos of the heading)
      p.x = rig.x + Math.sin(rig.heading) * 1.7 + (Math.random() - 0.5) * 0.25;
      p.y = rig.y + (Math.random() - 0.5) * 0.25;
      p.z = rig.z + Math.cos(rig.heading) * 1.7 + (Math.random() - 0.5) * 0.25;
      p.s = 0.14 + Math.min(speed, 40) * 0.004;
      p.life = 1;
    }

    for (let i = 0; i < count; i++) {
      const p = parts[i];
      p.life = Math.max(0, p.life - dt * 1.5);
      const s = p.s * p.life;
      m.makeScale(s, s, s);
      m.setPosition(p.x, p.y, p.z);
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#ffe1b0" transparent opacity={0.75} depthWrite={false} />
    </instancedMesh>
  );
}
