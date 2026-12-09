'use client';

/**
 * Marks the element around it with data-offscreen="true" while it is out of view, so globals.css
 * can pause its looping animations. An animation nobody can see still makes the browser repaint
 * the page every frame (the hero's falling petals did, all the way down the page).
 */

import { useEffect, useRef } from 'react';

export default function PauseOffscreen() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    const io = new IntersectionObserver(([entry]) => {
      host.dataset.offscreen = String(!entry.isIntersecting);
    });
    io.observe(host);
    return () => io.disconnect();
  }, []);

  return <span ref={ref} hidden />;
}
