'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useStore } from '@/lib/store';
import { WORLDS } from '@/data/worlds';
import { PROFILE } from '@/data/profile';
import { IconRocket } from './Icons';
import VisitorCounter from './VisitorCounter';

export default function Header() {
  const ready = useStore((s) => s.ready);
  const active = useStore((s) => s.active);
  const target = useStore((s) => s.target);
  const flyTo = useStore((s) => s.flyTo);
  const root = useRef();
  const current = active || target;

  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      gsap.from('.hdr-anim', { y: -28, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out', delay: 0.2 });
    }, root);
    return () => ctx.revert();
  }, [ready]);

  return (
    <header className={`header ${ready ? '' : 'is-hidden'}`} ref={root}>
      <button className="brand hdr-anim" onClick={() => flyTo('home')} aria-label="Go to Home">
        <span className="brand-badge">
          <IconRocket />
        </span>
        <span className="brand-text">
          <strong>{PROFILE.name}</strong>
          <small>{PROFILE.role}</small>
        </span>
      </button>

      <nav className="nav" aria-label="Sections">
        {WORLDS.map((w) => (
          <button
            key={w.id}
            className={`nav-link hdr-anim ${current === w.id ? 'is-active' : ''}`}
            aria-current={current === w.id ? 'page' : undefined}
            onClick={() => flyTo(w.id)}
          >
            {w.nav}
          </button>
        ))}
      </nav>

      <div className="header-side">
        <span className="header-stars hdr-anim" aria-hidden="true">
          ✦ <i>✦</i>
        </span>
        <div className="hdr-anim">
          <VisitorCounter />
        </div>
        <button className="btn hdr-anim" onClick={() => flyTo('contact')}>
          Talk to me
        </button>
      </div>
    </header>
  );
}
