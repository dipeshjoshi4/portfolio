'use client';

import { create } from 'zustand';
import { WORLD_BY_ID } from '@/data/worlds';

// "rig" holds values that change every frame (keys, zoom, ship position).
// They are plain variables, not React state, so the 3D loop can read and
// write them 60 times a second without re-rendering any component.
export const rig = {
  keys: { w: false, a: false, s: false, d: false, shift: false },
  zoom: 1,
  zoomTarget: 0,
  dragYaw: 0,
  dragPitch: 0,
  dragging: false,
  speed: 0,
  heading: 0,
  x: 0,
  y: 0,
  z: 0,
  labels: {}, // world id -> DOM element of its floating name tag
};

// mode: 'landed' (visiting a world, handbook open)
//       'fly'    (player is flying with WASD)
//       'auto'   (autopilot is flying to "target")
export const useStore = create((set, get) => ({
  sceneReady: false,
  ready: false,
  mode: 'landed',
  active: 'home',
  target: null,
  near: null,
  muted: true,
  theme: 'cosmos',
  help: false,
  mapView: false, // true while the camera is zoomed out to the galaxy map

  flyTo(id) {
    if (!WORLD_BY_ID[id]) return;
    const s = get();
    rig.zoomTarget = 0;
    rig.dragYaw = 0;
    rig.dragPitch = 0;
    if (s.mode === 'landed' && s.active === id) return;
    set({ mode: 'auto', target: id, active: null, near: null });
  },

  land(id) {
    set({ mode: 'landed', active: id, target: null, near: null });
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${id}`);
    }
  },

  takeOff() {
    if (get().mode !== 'landed') return;
    rig.dragYaw = 0;
    rig.dragPitch = 0;
    set({ mode: 'fly', active: null });
  },

  cancelAuto() {
    if (get().mode !== 'auto') return;
    set({ mode: 'fly', target: null });
  },

  setNear(id) {
    if (get().near !== id) set({ near: id });
  },

  toggleMap() {
    rig.zoomTarget = rig.zoomTarget > 0.6 ? 0 : 1;
  },

  toggleHelp() {
    set({ help: !get().help });
  },

  toggleTheme() {
    set({ theme: get().theme === 'cosmos' ? 'aurora' : 'cosmos' });
  },

  toggleMuted() {
    set({ muted: !get().muted });
  },
}));
