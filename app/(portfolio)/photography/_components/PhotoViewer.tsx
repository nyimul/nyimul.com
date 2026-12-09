'use client';

/**
 * The full-screen photo viewer. <PhotoViewer> wraps the page and holds the one <dialog>;
 * <OpenShot> is the button around each photo in the grid that opens it there.
 *
 * Arrows (on screen or on the keyboard) and a sideways swipe go to the next or previous photo,
 * through every section in page order. Escape, the close button or a click outside the photo
 * closes it, and focus goes back to the photo that was opened.
 */

import Image from 'next/image';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Shot } from '../_photos';

const OpenContext = createContext<(index: number, from: HTMLElement) => void>(() => {});

const SWIPE = 50; // px sideways before a drag counts as a swipe

/** No "Save image as" on a right-click. Only a speed bump (a screenshot still works), but it stops
 *  the easiest way to take a photo. Long-press on phones is stopped in CSS (-webkit-touch-callout). */
const noMenu = (e: { preventDefault: () => void }) => e.preventDefault();

export function PhotoViewer({ shots, children }: { shots: Shot[]; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeFrom = useRef<{ x: number; y: number } | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = useCallback((i: number, from: HTMLElement) => {
    opener.current = from;
    setIndex(i);
    dialog.current?.showModal();
  }, []);

  const close = () => dialog.current?.close();

  const step = useCallback(
    (by: number) => setIndex((i) => (i === null ? i : (i + by + shots.length) % shots.length)),
    [shots.length],
  );

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [step]);

  const shot = index === null ? null : shots[index];
  const near = index === null ? [] : [shots[(index + 1) % shots.length], shots[(index - 1 + shots.length) % shots.length]];

  return (
    <OpenContext.Provider value={open}>
      {children}

      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Photo viewer"
        onClose={() => {
          setIndex(null);
          // back to the photo that was opened, without scrolling the page to it
          opener.current?.focus({ preventScroll: true });
        }}
        // a click anywhere but the photo, its caption or a button closes the viewer
        onClick={(e) => {
          if (!(e.target as Element).closest('img, figcaption, button')) close();
        }}
        onPointerDown={(e) => {
          swipeFrom.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const from = swipeFrom.current;
          swipeFrom.current = null;
          if (!from || e.pointerType === 'mouse') return;
          const dx = e.clientX - from.x;
          if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(e.clientY - from.y)) step(dx < 0 ? 1 : -1);
        }}
      >
        {/* first in the dialog, so it is what has focus when the viewer opens */}
        <button type="button" className="viewer-btn viewer-close" aria-label="Close" onClick={close}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 5 L15 15 M15 5 L5 15" />
          </svg>
        </button>

        {shot && index !== null && (
          <figure className="viewer-figure">
            <Image
              key={shot.src.src}
              src={shot.src}
              alt={shot.alt}
              sizes="100vw"
              placeholder="blur"
              className="viewer-img"
              draggable={false}
              onContextMenu={noMenu}
            />
            <figcaption className="viewer-caption">
              <span className="shot-title">{shot.title}</span>
              {shot.place && <span className="shot-place">{shot.place}</span>}
            </figcaption>
          </figure>
        )}

        <div className="viewer-bar">
          <button type="button" className="viewer-btn" aria-label="Previous photo" onClick={() => step(-1)}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M12.5 4 L6.5 10 L12.5 16" />
            </svg>
          </button>
          <p className="viewer-count" aria-live="polite">
            {index === null ? '' : `${index + 1} / ${shots.length}`}
          </p>
          <button type="button" className="viewer-btn" aria-label="Next photo" onClick={() => step(1)}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M7.5 4 L13.5 10 L7.5 16" />
            </svg>
          </button>
        </div>

        {/* the photos either side, fetched now so the next swipe is instant */}
        <div className="viewer-preload" aria-hidden="true">
          {near.map((s) => (
            <Image key={s.src.src} src={s.src} alt="" sizes="100vw" loading="eager" />
          ))}
        </div>
      </dialog>
    </OpenContext.Provider>
  );
}

export function OpenShot({ index, label, children }: { index: number; label: string; children: ReactNode }) {
  const open = useContext(OpenContext);
  return (
    <button
      type="button"
      className="shot-open"
      aria-label={label}
      onClick={(e) => open(index, e.currentTarget)}
      onContextMenu={noMenu}
    >
      {children}
    </button>
  );
}
