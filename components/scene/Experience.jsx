'use client';

import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { rig } from '@/lib/store';
import { MAP_CAMERA, SUN_DIR } from '@/data/worlds';
import Backdrop from './Backdrop';
import Worlds from './Worlds';
import FlightRig from './FlightRig';
import { Trail } from './ShipModel';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// The full-screen 3D canvas. Drag to look around, scroll to zoom out.
export default function Experience() {
  const drag = useRef({ on: false, x: 0, y: 0 });

  const onDown = (e) => {
    drag.current = { on: true, x: e.clientX, y: e.clientY };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d.on) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!rig.dragging && Math.abs(dx) + Math.abs(dy) < 4) return;
    rig.dragging = true;
    d.x = e.clientX;
    d.y = e.clientY;
    rig.dragYaw -= dx * 0.005;
    rig.dragPitch = clamp(rig.dragPitch + dy * 0.004, -0.5, 0.8);
  };
  const onUp = () => {
    drag.current.on = false;
    rig.dragging = false;
  };
  const onWheel = (e) => {
    rig.zoomTarget = clamp(rig.zoomTarget + e.deltaY * 0.0009, 0, 1);
  };

  return (
    <div
      className="stage"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={onUp}
      onPointerCancel={onUp}
      onWheel={onWheel}
    >
      <Canvas
        flat
        dpr={[1, 1.5]}
        camera={{ fov: 48, near: 0.5, far: 6000, position: MAP_CAMERA }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#060a1e']} />
        <ambientLight intensity={0.75} color="#b9c4ff" />
        <hemisphereLight args={['#a9bcff', '#3a2a55', 0.7]} />
        <directionalLight position={SUN_DIR.map((v) => v * 100)} intensity={2.3} color="#fff2d6" />

        <Backdrop />
        <Worlds />
        <FlightRig />
        <Trail />
      </Canvas>
    </div>
  );
}
