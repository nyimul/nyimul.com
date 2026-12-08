'use client';

/**
 * A wide embroidered band. The artwork inside keeps its own proportions, so on a narrow screen
 * it is wider than the screen: instead of shrinking it until the boats are specks, the band
 * slides sideways as the page scrolls, like walking along a long strip of cloth.
 * On a screen wider than the artwork there is nothing to slide and it simply fills the width.
 */

import { useEffect, useRef, type ReactNode } from 'react';

export default function Frieze({ children, className }: { children: ReactNode; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || !inner) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const update = () => {
      raf = 0;
      const extra = inner.offsetWidth - box.clientWidth;
      if (extra <= 0) {
        inner.style.transform = '';
        return;
      }
      const rect = box.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the band is about to enter at the bottom, 1 when it has just left at the top
      const seen = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      // Hold a little at each end so the first and last things are seen properly.
      const p = still ? 0.5 : Math.min(1, Math.max(0, (seen - 0.18) / 0.64));
      inner.style.transform = `translate3d(${(-extra * p).toFixed(1)}px,0,0)`;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  return (
    <div ref={boxRef} className={`frieze${className ? ` ${className}` : ''}`}>
      <div ref={innerRef} className="frieze-inner">
        {children}
      </div>
    </div>
  );
}
