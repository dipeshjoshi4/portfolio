'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useStore, rig } from '@/lib/store';
import { soundOn, soundOff } from '@/lib/sound';
import { WORLDS, WORLD_BY_ID } from '@/data/worlds';
import { IconKeys, IconMap, IconTheme, IconSoundOn, IconSoundOff } from './Icons';

const KEY_MAP = {
  w: 'w',
  arrowup: 'w',
  s: 's',
  arrowdown: 's',
  a: 'a',
  arrowleft: 'a',
  d: 'd',
  arrowright: 'd',
  shift: 'shift',
};

const HELP = [
  ['W A S D', 'Fly the rocket'],
  ['Shift', 'Boost'],
  ['Click', 'Autopilot to a world'],
  ['Enter', 'Visit the nearby world'],
  ['Drag', 'Look around'],
  ['Scroll', 'Zoom out to the galaxy map'],
  ['Esc', 'Take off again'],
];

// Keyboard controls for the whole page.
function useKeyboard() {
  useEffect(() => {
    const down = (e) => {
      const key = e.key.toLowerCase();
      const store = useStore.getState();
      if (!store.ready) return;

      if (KEY_MAP[key]) {
        rig.keys[KEY_MAP[key]] = true;
        if (key !== 'shift' && store.mode === 'auto') store.cancelAuto();
        if (key.startsWith('arrow')) e.preventDefault();
      } else if (key === 'enter') {
        if (store.mode === 'fly' && store.near) store.flyTo(store.near);
      } else if (key === 'escape') {
        if (store.help) store.toggleHelp();
        else if (store.mode === 'landed') store.takeOff();
        else if (store.mode === 'auto') store.cancelAuto();
      }
    };
    const up = (e) => {
      const key = e.key.toLowerCase();
      if (KEY_MAP[key]) rig.keys[KEY_MAP[key]] = false;
    };
    const clear = () => {
      Object.keys(rig.keys).forEach((k) => (rig.keys[k] = false));
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
    };
  }, []);
}

// An on-screen key you can hold with the mouse or a finger.
function HoldKey({ k, label }) {
  const press = (on) => (e) => {
    e.preventDefault();
    rig.keys[k] = on;
    if (on && useStore.getState().mode === 'auto') useStore.getState().cancelAuto();
  };
  return (
    <button
      className="key"
      onPointerDown={press(true)}
      onPointerUp={press(false)}
      onPointerLeave={press(false)}
      onPointerCancel={press(false)}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`Hold ${label}`}
    >
      {label}
    </button>
  );
}

export default function Hud() {
  const ready = useStore((s) => s.ready);
  const mode = useStore((s) => s.mode);
  const near = useStore((s) => s.near);
  const target = useStore((s) => s.target);
  const muted = useStore((s) => s.muted);
  const theme = useStore((s) => s.theme);
  const help = useStore((s) => s.help);
  const { flyTo, toggleMap, toggleHelp, toggleTheme, toggleMuted, cancelAuto } = useStore.getState();
  const prompt = useRef();

  useKeyboard();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (muted) soundOff();
    else soundOn();
  }, [muted]);

  // Pop the "visit" card in when the rocket gets close to a world.
  useEffect(() => {
    if (!near || !prompt.current) return;
    const tween = gsap.fromTo(
      prompt.current,
      { y: 14, opacity: 0, scale: 0.94 },
      { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }
    );
    return () => tween.kill();
  }, [near]);

  const nearWorld = near ? WORLD_BY_ID[near] : null;
  const targetWorld = target ? WORLD_BY_ID[target] : null;
  const mapView = useStore((s) => s.mapView);
  const flying = ready && mode !== 'landed' && !mapView;

  return (
    <div className={`hud ${ready ? '' : 'is-hidden'}`}>
      {/* Name tags that float above each world. FlightRig moves them every frame. */}
      <div className="labels">
        {WORLDS.map((w) => (
          <button
            key={w.id}
            className="world-label"
            ref={(el) => {
              rig.labels[w.id] = el;
            }}
            onClick={() => flyTo(w.id)}
          >
            <i style={{ background: w.color }} />
            <b>{w.name}</b>
            <span>{w.nav}</span>
          </button>
        ))}
      </div>

      {flying && nearWorld && mode === 'fly' && (
        <button className="prompt" ref={prompt} onClick={() => flyTo(nearWorld.id)}>
          <small>
            {nearWorld.name} · {nearWorld.place}
          </small>
          <strong>Tap or press Enter to visit {nearWorld.nav}</strong>
        </button>
      )}

      {flying && mode === 'auto' && targetWorld && (
        <button className="prompt prompt-auto" onClick={cancelAuto}>
          <small>Autopilot</small>
          <strong>Flying to {targetWorld.name} · tap to cancel</strong>
        </button>
      )}

      {flying && (
        <div className="keys" aria-label="Flight keys">
          <span className="keys-hint">Hold to fly</span>
          <div className="keys-row">
            <HoldKey k="w" label="W" />
          </div>
          <div className="keys-row">
            <HoldKey k="a" label="A" />
            <HoldKey k="s" label="S" />
            <HoldKey k="d" label="D" />
          </div>
        </div>
      )}

      <div className="tools">
        <button className={`tool ${help ? 'is-on' : ''}`} onClick={toggleHelp} aria-label="Show controls" title="Controls">
          <IconKeys />
        </button>
        <button className="tool" onClick={toggleMap} aria-label="Toggle galaxy map" title="Galaxy map">
          <IconMap />
        </button>
        <button className="tool" onClick={toggleTheme} aria-label="Change colours" title="Change colours">
          <IconTheme />
        </button>
        <button className="tool" onClick={toggleMuted} aria-label={muted ? 'Turn sound on' : 'Turn sound off'} title="Sound">
          {muted ? <IconSoundOff /> : <IconSoundOn />}
        </button>
      </div>

      {help && (
        <div className="help" role="dialog" aria-label="Controls">
          <h3>How to fly</h3>
          <dl>
            {HELP.map(([key, text]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
