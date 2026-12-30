'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore, rig } from '@/lib/store';
import { chime } from '@/lib/sound';
import { WORLDS, WORLD_BY_ID, MAP_CENTER, MAP_CAMERA, FLIGHT_LIMIT } from '@/data/worlds';
import ShipModel from './ShipModel';

// ---------- small maths helpers ----------

const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
// Shortest signed angle from b to a.
const angleDiff = (a, b) => {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};

const LANDED_YAW = -0.3; // default camera angle when visiting a world
const TURN_SPEED = 1.9;
const CRUISE = 20;
const BOOST = 36;

// This one component runs the whole "game": it moves the rocket,
// decides when it arrives somewhere, and moves the camera.
export default function FlightRig() {
  const ship = useRef();
  const bank = useRef();

  const s = useMemo(() => {
    const w = WORLD_BY_ID[useStore.getState().active] || WORLDS[0];
    const phi = 0.9;
    return {
      x: w.pos[0] + Math.cos(phi) * w.orbit,
      y: 0,
      z: w.pos[2] + Math.sin(phi) * w.orbit,
      heading: Math.PI - phi,
      speed: 0,
      bank: 0,
      phi,
      orbitR: w.orbit,
      landedId: w.id,
      frames: 0,
      readyAt: -1,
      cam: new THREE.Vector3(...MAP_CAMERA),
      look: new THREE.Vector3(...MAP_CENTER),
      wantCam: new THREE.Vector3(),
      wantLook: new THREE.Vector3(),
      mapCam: new THREE.Vector3(...MAP_CAMERA),
      mapLook: new THREE.Vector3(...MAP_CENTER),
      v: new THREE.Vector3(),
    };
  }, []);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const t = state.clock.elapsedTime;
    const store = useStore.getState();
    const { mode, active, target, ready } = store;
    const keys = rig.keys;
    let bankGoal = 0;

    // ============ 1. Move the rocket ============

    if (mode === 'landed') {
      // Circle the world we are visiting.
      const w = WORLD_BY_ID[active] || WORLDS[0];
      if (s.landedId !== w.id) {
        const dx = s.x - w.pos[0];
        const dz = s.z - w.pos[2];
        s.landedId = w.id;
        s.phi = Math.atan2(dz, dx);
        s.orbitR = Math.max(Math.hypot(dx, dz), 0.01);
        chime();
      }
      s.phi += dt * 0.3;
      s.orbitR += (w.orbit - s.orbitR) * damp(2.5, dt);
      s.x = w.pos[0] + Math.cos(s.phi) * s.orbitR;
      s.z = w.pos[2] + Math.sin(s.phi) * s.orbitR;
      s.y += (Math.sin(s.phi * 2) * 0.5 - s.y) * damp(3, dt);
      s.heading += angleDiff(Math.PI - s.phi, s.heading) * damp(5, dt);
      s.speed += (0.3 * s.orbitR - s.speed) * damp(3, dt);
      bankGoal = -0.4;
    } else {
      s.landedId = null;

      if (mode === 'auto') {
        // Autopilot: steer towards the target, steering around other worlds.
        const w = WORLD_BY_ID[target];
        const dx = w.pos[0] - s.x;
        const dz = w.pos[2] - s.z;
        const d = Math.hypot(dx, dz);
        if (d <= w.orbit + 1.2) {
          store.land(w.id);
        } else {
          let vx = dx / d;
          let vz = dz / d;
          for (const o of WORLDS) {
            if (o === w) continue;
            const ox = s.x - o.pos[0];
            const oz = s.z - o.pos[2];
            const od = Math.hypot(ox, oz);
            const edge = o.block ?? o.radius + 2.4;
            if (od < edge + 13) {
              const f = (1 - (od - edge) / 13) * 2.2;
              vx += (ox / od) * f - (oz / od) * f * 0.6;
              vz += (oz / od) * f + (ox / od) * f * 0.6;
            }
          }
          const want = Math.atan2(-vx, -vz);
          const dh = angleDiff(want, s.heading);
          s.heading += clamp(dh, -3 * dt, 3 * dt);
          bankGoal = clamp(dh * 1.2, -0.6, 0.6);
          const align = Math.max(0.2, Math.cos(dh));
          const goalSpeed = clamp((d - w.orbit) * 1.5 + 6, 6, 62) * align;
          s.speed += (goalSpeed - s.speed) * damp(2.5, dt);
        }
      } else {
        // Manual flying with W A S D.
        const turn = (keys.a ? 1 : 0) - (keys.d ? 1 : 0);
        s.heading += turn * TURN_SPEED * dt;
        const goalSpeed = keys.w ? (keys.shift ? BOOST : CRUISE) : keys.s ? -7 : 0;
        s.speed += (goalSpeed - s.speed) * damp(keys.w || keys.s ? 2.2 : 1.2, dt);
        bankGoal = turn * 0.55;
      }

      s.x += -Math.sin(s.heading) * s.speed * dt;
      s.z += -Math.cos(s.heading) * s.speed * dt;
      s.y += (Math.sin(t * 1.6) * 0.3 - s.y) * damp(2, dt);

      // Do not fly through worlds.
      let nearest = null;
      let nearestGap = Infinity;
      for (const o of WORLDS) {
        const ox = s.x - o.pos[0];
        const oz = s.z - o.pos[2];
        const od = Math.hypot(ox, oz) || 0.001;
        const edge = o.block ?? o.radius + 2.4;
        if (od < edge) {
          s.x = o.pos[0] + (ox / od) * edge;
          s.z = o.pos[2] + (oz / od) * edge;
        }
        const gap = od - o.orbit;
        if (gap < 9 && gap < nearestGap) {
          nearestGap = gap;
          nearest = o.id;
        }
      }

      // Stay inside the asteroid belt.
      const bx = s.x - MAP_CENTER[0];
      const bz = s.z - MAP_CENTER[2];
      const bd = Math.hypot(bx, bz);
      if (bd > FLIGHT_LIMIT) {
        s.x = MAP_CENTER[0] + (bx / bd) * FLIGHT_LIMIT;
        s.z = MAP_CENTER[2] + (bz / bd) * FLIGHT_LIMIT;
      }

      store.setNear(mode === 'fly' ? nearest : null);

      // The camera slowly returns behind the rocket once you fly again.
      if (!rig.dragging && Math.abs(s.speed) > 3) {
        rig.dragYaw *= 1 - damp(1.2, dt);
        rig.dragPitch *= 1 - damp(1.2, dt);
      }
    }

    s.bank += (bankGoal - s.bank) * damp(4, dt);
    ship.current.position.set(s.x, s.y, s.z);
    ship.current.rotation.y = s.heading;
    bank.current.rotation.z = s.bank;
    bank.current.rotation.x = Math.sin(t * 1.3) * 0.04;

    rig.x = s.x;
    rig.y = s.y;
    rig.z = s.z;
    rig.heading = s.heading;
    rig.speed = s.speed;

    // ============ 2. Move the camera ============

    rig.zoom += (rig.zoomTarget - rig.zoom) * damp(4, dt);
    const zoom = rig.zoom;
    const { camera, size } = state;
    let rate = 5;

    if (mode === 'landed') {
      const w = WORLD_BY_ID[active] || WORLDS[0];
      const phone = size.width <= 900 ? 1.3 : 1; // step back on narrow screens
      const dist = (w.camDist ?? w.radius * 3 + 9) * (1 + zoom * 1.3) * phone;
      const yaw = LANDED_YAW + rig.dragYaw;
      const pitch = clamp(0.3 + rig.dragPitch, -0.3, 1.2);
      const cp = Math.cos(pitch);
      // The glass panel sits in the centre, so the world stays centred
      // behind it and shows through the frosted glass.
      s.wantLook.set(w.pos[0], w.pos[1], w.pos[2]);
      s.wantCam.set(
        s.wantLook.x + Math.sin(yaw) * cp * dist,
        s.wantLook.y + Math.sin(pitch) * dist,
        s.wantLook.z + Math.cos(yaw) * cp * dist
      );
      rate = 2.6;
    } else {
      const dist = 13 + zoom * 45;
      const yaw = s.heading + rig.dragYaw;
      const pitch = clamp(0.3 + zoom * 0.5 + rig.dragPitch, 0.05, 1.35);
      const cp = Math.cos(pitch);
      s.wantLook.set(s.x - Math.sin(s.heading) * 4, s.y + 1.4, s.z - Math.cos(s.heading) * 4);
      s.wantCam.set(
        s.x + Math.sin(yaw) * cp * dist,
        s.y + Math.sin(pitch) * dist,
        s.z + Math.cos(yaw) * cp * dist
      );
    }

    // Zooming all the way out blends into the top-down map of the galaxy.
    if (ready && s.readyAt < 0) s.readyAt = t;
    const map = ready ? smoothstep(0.55, 1, zoom) : 1;
    s.wantCam.lerp(s.mapCam, map);
    s.wantLook.lerp(s.mapLook, map);
    if (ready && t - s.readyAt < 3.5) rate = 1.4; // slow swoop in after the loader
    if (ready && map > 0.5 !== store.mapView) useStore.setState({ mapView: map > 0.5 });

    s.cam.lerp(s.wantCam, damp(rate, dt));
    s.look.lerp(s.wantLook, damp(rate * 1.2, dt));
    camera.position.copy(s.cam);
    camera.lookAt(s.look);

    // ============ 3. Floating name tags ============

    for (const o of WORLDS) {
      const el = rig.labels[o.id];
      if (!el) continue;
      s.v.set(o.pos[0], o.pos[1] + o.radius + 2.6, o.pos[2]).project(camera);
      const far = Math.hypot(s.x - o.pos[0], s.z - o.pos[2]);
      const show =
        ready && s.v.z < 1 && (map > 0.35 || (mode !== 'landed' && far < 85 && far > o.orbit + 2));
      if (show) {
        const px = (s.v.x * 0.5 + 0.5) * size.width;
        const py = (-s.v.y * 0.5 + 0.5) * size.height;
        el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -100%)`;
      }
      el.classList.toggle('is-visible', show);
    }

    // Tell the loader that the first frames are on screen.
    if (++s.frames === 4) useStore.setState({ sceneReady: true });
  });

  return (
    <group ref={ship}>
      <group ref={bank}>
        <ShipModel />
      </group>
    </group>
  );
}
