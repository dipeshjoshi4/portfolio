'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useStore } from '@/lib/store';
import { PROFILE } from '@/data/profile';

// The opening screen. The counter runs to 100, waits for the 3D scene
// to draw its first frames, then fades away.
export default function Loader() {
  const sceneReady = useStore((s) => s.sceneReady);
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);
  const root = useRef();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.loader-anim', { y: 18, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' });
      gsap.to('.loader-orb', { y: -8, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }, root);
    const counter = { v: 0 };
    const tween = gsap.to(counter, {
      v: 100,
      duration: 2.6,
      ease: 'power1.inOut',
      onUpdate: () => setPct(Math.round(counter.v)),
    });
    return () => {
      tween.kill();
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (pct < 100 || !sceneReady) return;
    useStore.setState({ ready: true });
    const tween = gsap.to(root.current, {
      opacity: 0,
      duration: 0.9,
      delay: 0.25,
      ease: 'power2.out',
      onComplete: () => setGone(true),
    });
    return () => tween.kill();
  }, [pct, sceneReady]);

  if (gone) return null;

  return (
    <div className="loader" ref={root} role="status" aria-live="polite">
      <div className="loader-stars" />
      <p className="loader-kicker loader-anim">{PROFILE.name}’s galaxy</p>
      <div className="loader-orb loader-anim">
        <span>✦</span>
      </div>
      <h1 className="loader-title loader-anim">
        Five small worlds.
        <em>One little rocket.</em>
      </h1>
      <p className="loader-sub loader-anim">Somewhere past the moon, a story is waiting.</p>
      <div className="loader-bar loader-anim">
        <i style={{ width: `${pct}%` }} />
      </div>
      <p className="loader-pct loader-anim">Fuelling the rocket · {pct}%</p>
      <p className="loader-foot">Five stops. One flight plan.</p>
    </div>
  );
}
