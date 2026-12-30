'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { useStore } from '@/lib/store';
import { WORLD_BY_ID } from '@/data/worlds';
import Loader from '@/components/ui/Loader';
import Header from '@/components/ui/Header';
import Hud from '@/components/ui/Hud';
import Handbook from '@/components/ui/Handbook';

// The 3D scene only works in the browser, so it is loaded without server rendering.
const Experience = dynamic(() => import('@/components/scene/Experience'), { ssr: false });

export default function Page() {
  // Open the right world when the page is loaded with a link like /#projects,
  // and fly there when the hash changes later.
  useEffect(() => {
    // Keep animations on real time even when the browser drops frames.
    gsap.ticker.lagSmoothing(0);

    const fromHash = () => window.location.hash.replace('#', '');
    const first = fromHash();
    if (WORLD_BY_ID[first]) useStore.setState({ active: first });

    const onHash = () => {
      const id = fromHash();
      if (WORLD_BY_ID[id]) useStore.getState().flyTo(id);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <main className="app">
      <Experience />
      <Header />
      <Hud />
      <Handbook />
      <Loader />
    </main>
  );
}
