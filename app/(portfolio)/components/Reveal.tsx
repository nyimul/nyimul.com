'use client';

/**
 * Lets a block of text settle into place the first time it scrolls into view.
 *
 * The server renders it visible. Once the script runs, anything still below the fold is tucked
 * away (nobody sees that happen) and brought in when it is reached, so a visitor without
 * JavaScript, or one whose script failed, still gets the whole page.
 */

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  /** milliseconds, for staggering siblings */
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // already on screen (near the top of a page, or arrived at by a #link): settle in now
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
      el.dataset.in = 'true';
      return;
    }

    el.dataset.in = 'false';
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        el.dataset.in = 'true';
        io.disconnect();
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.in;
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal${className ? ` ${className}` : ''}`}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
