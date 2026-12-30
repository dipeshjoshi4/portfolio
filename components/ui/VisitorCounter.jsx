'use client';

import { useEffect, useState } from 'react';
import gsap from 'gsap';

// Free counting service (https://abacus.jasoncameron.dev). Change NAMESPACE to
// your own unique name so your count starts fresh.
const COUNTER = 'https://abacus.jasoncameron.dev';
const NAMESPACE = 'orbit-portfolio-glass-d7k3';

let asked = false; // stops React's double effect in development from counting twice

// Shows the real number of visits. Each browser tab session counts once.
export default function VisitorCounter() {
  const [count, setCount] = useState(null);

  useEffect(() => {
    if (asked) return;
    asked = true;

    let counted = false;
    try {
      counted = window.sessionStorage.getItem('orbit-counted') === '1';
      window.sessionStorage.setItem('orbit-counted', '1');
    } catch {
      // sessionStorage can be blocked; then every load counts.
    }

    let tween;
    // Static hosting has no server, so the browser talks to Abacus directly.
    // "hit" adds one visit, "get" only reads the number.
    fetch(`${COUNTER}/${counted ? 'get' : 'hit'}/${NAMESPACE}/visits`)
      .then((res) => (res.ok ? res.json() : { value: 0 }))
      .then((data) => {
        if (typeof data.value !== 'number') return;
        const n = { v: Math.max(0, data.value - 40) };
        tween = gsap.to(n, {
          v: data.value,
          duration: 1.4,
          ease: 'power2.out',
          onUpdate: () => setCount(Math.round(n.v)),
        });
      })
      .catch(() => {});
    return () => tween && tween.kill();
  }, []);

  return (
    <div className="visitors" title="Visits to this site">
      <span className="visitors-dot" aria-hidden="true" />
      <b>{count === null ? '—' : count.toLocaleString('en-IN')}</b>
      <span>visitors</span>
    </div>
  );
}
