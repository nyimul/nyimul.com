'use client';

import { useEffect, useState } from 'react';

export default function ProjectsDropdown() {
  const [open, setOpen] = useState(false);

  // Escape closes the menu, like any other menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="relative">
      <button
        type="button"
        className="nav-link"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        Projects
        <svg
          width="10"
          height="7"
          viewBox="0 0 10 7"
          fill="none"
          strokeLinecap="round"
          aria-hidden="true"
          style={{ transition: 'transform 0.25s', transform: open ? 'rotate(180deg)' : 'none' }}
        >
          <path d="M1 1.5L5 5.5L9 1.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      {open && (
        <>
          {/* Invisible full-screen backdrop: clicking outside the menu closes it */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="menu">
            <svg className="stitchbox" aria-hidden="true">
              <rect width="100%" height="100%" rx="10" fill="none" stroke="#E4402E" strokeWidth="1.4" strokeDasharray="9 6" strokeLinecap="round" />
            </svg>
            <a href="https://github.com/nyimul" target="_blank" rel="noopener noreferrer">
              Github
              <span aria-hidden="true">↗</span>
            </a>
            {/* <a href="#">Run With Friends App</a> */}
          </div>
        </>
      )}
    </div>
  );
}
