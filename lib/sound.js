'use client';

import { rig } from '@/lib/store';

// All sound is made in the browser with the Web Audio API, so there are no audio files.

let ctx = null;
let hum = null;
let filter = null;
let timer = null;

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();

  const master = ctx.createGain();
  master.gain.value = 0.6;
  master.connect(ctx.destination);

  // Engine: soft brown noise through a low-pass filter. Gets louder with speed.
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 220;
  hum = ctx.createGain();
  hum.gain.value = 0.02;
  noise.connect(filter).connect(hum).connect(master);
  noise.start();

  // Space ambience: two quiet, slightly detuned notes.
  [110, 164.8].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.detune.value = i ? 6 : -6;
    const g = ctx.createGain();
    g.gain.value = 0.018;
    osc.connect(g).connect(master);
    osc.start();
  });

  timer = window.setInterval(() => {
    if (!ctx || ctx.state !== 'running') return;
    const k = Math.min(Math.abs(rig.speed) / 36, 1);
    hum.gain.setTargetAtTime(0.02 + k * 0.16, ctx.currentTime, 0.12);
    filter.frequency.setTargetAtTime(200 + k * 900, ctx.currentTime, 0.12);
  }, 60);
}

export function soundOn() {
  if (!ctx) build();
  ctx.resume();
}

export function soundOff() {
  if (ctx) ctx.suspend();
}

// A short two-note chime, played when the rocket arrives at a world.
export function chime() {
  if (!ctx || ctx.state !== 'running') return;
  [659.25, 987.77].forEach((freq, i) => {
    const t = ctx.currentTime + i * 0.12;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.75);
  });
}

export function disposeSound() {
  if (timer) window.clearInterval(timer);
}
