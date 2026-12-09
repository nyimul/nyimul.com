'use client';

/**
 * The mouse pointer, as a sewing needle that can sew.
 *
 * 1. THE CURSOR
 * The needle's tip is the pointer: it goes exactly where the mouse goes. The rest of the needle
 * is a pendulum hanging from that tip. Move the mouse and the body drags behind; hold still and
 * it swings down and settles pointing straight at the floor. A short thread hangs from the eye
 * and follows along the same way.
 *
 * The eye end of the needle is a single point with momentum and gravity, kept at exactly one
 * needle-length from the tip (a rigid rod). The thread is a chain of the same kind of point.
 * Everything is stepped at a fixed 120 times a second so it feels the same on any screen, and
 * the loop goes to sleep once the needle has come to rest.
 *
 * 2. SEWING
 * Press on bare cloth and drag, and the needle sews a line of running stitch along the path.
 * While the button is down there is no gravity and no swinging: the needle lies along the way
 * the mouse is travelling, tip first, and turns smoothly as the path turns. Letting go hands
 * it back to gravity from wherever it is, so it just drops and settles.
 *
 * It sews the way the motifs are sewn (see Sewn.tsx): in "bites". A faint chalk line marks
 * where the mouse has been; the needle goes into the cloth (a stretch of it is hidden, tip
 * still poking out at the pointer), and every BITE pixels it comes up, lunges forward along
 * the seam and lifts, the thread goes taut back to the last stitch, and that bite's stitches
 * drop in one after another. Each drag uses the next colour of thread, and the thread hanging
 * from the needle is always the colour the next drag will sew with.
 *
 * A press does not start sewing if it lands on a link or button, or on actual text, so links
 * still work and text can still be selected. The stitches live in an svg laid over the whole
 * page (in page coordinates, so they scroll with it). They last until the page is reloaded or
 * the "Unpick stitches" button is pressed.
 *
 * Only for a real mouse or pen: on touch screens, and with "reduce motion" on, none of this
 * runs and the normal cursor is left alone. While it is active the <html> element carries the
 * class "has-needle", which globals.css uses to hide the system cursor.
 */

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const LEN = 58; // needle length, px
const EYE = 52; // tip to eye, px
const GRAVITY = 2600; // px per second squared: gives a swing of roughly one second
const STEP = 1 / 120; // physics tick, seconds
const DRAG = 0.966; // how much speed the needle keeps each tick: enough air resistance that it
// trails well behind a moving mouse and settles in a swing or two instead of flailing
const LINKS = 6; // thread segments
const LINK = 7; // length of each, px
const THREAD_DRAG = 0.955;
const HOT = 'a, button, [role="button"], summary, label, input, select, textarea';

const BITE = 96; // px of cloth the needle takes before it comes up and pulls through
const STITCH = 9; // shortest stitch, px (each one is up to 4px longer)
const GAP = 5; // shortest gap between stitches, px (up to 2.5px longer)
const START = 5; // px the mouse must move, button down, before a press counts as sewing
const TIP_OUT = 10; // px of the tip left showing while the needle is in the cloth
const UNDER = 24; // px of needle hidden under the cloth, mid-bite
const PULL_MS = 240; // how long the needle stays lifted after pulling through
const LUNGE = 22; // px it travels forward along the seam as it pulls through
const RISE = 7; // px it lifts off the cloth as it does
const AIM_BACK = 28; // the needle points along the last this-many px of the path
const AIM_EASE = 0.14; // how quickly, per physics tick, it turns to follow the path
const THREADS = ['#F2B63C', '#E4402E', '#2FB5AE', '#E65C8F', '#F5E6C8', '#74A9F2', '#8CC55C'];
const SVG = 'http://www.w3.org/2000/svg';

// the same needle as the one that sews the motifs, tip at 0,0 and body along +x
const SHAPE = 'M0,0 L10.6,-1.2 L47.7,-2.05 C53,-2.65 58,-2 58,0 C58,2 53,2.65 47.7,2.05 L10.6,1.2 Z';

type Pt = { x: number; y: number };

/** One drag: the path the mouse took (page coordinates) and how much of it is sewn. */
type Seam = {
  color: string;
  pts: Pt[];
  lens: number[]; // distance along the path at each point
  total: number;
  sewnTo: number; // everything before this distance has its stitches
  biteFrom: number; // distance at which the needle last came up
  movedAt: number;
  group: SVGGElement;
  chalk: SVGPathElement;
  shade: SVGPathElement;
  line: SVGPathElement;
  d: string; // the stitches sewn so far, as one path
};

const smooth = (v: number) => {
  const t = v < 0 ? 0 : v > 1 ? 1 : v;
  return t * t * (3 - 2 * t);
};

/** Is this point over actual letters (as opposed to the empty part of a text block)? */
function overText(x: number, y: number) {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  const node = doc.caretPositionFromPoint
    ? doc.caretPositionFromPoint(x, y)?.offsetNode
    : doc.caretRangeFromPoint?.(x, y)?.startContainer;
  if (!node || node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) return false;
  const range = document.createRange();
  range.selectNodeContents(node);
  for (const r of range.getClientRects()) {
    if (x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2) return true;
  }
  return false;
}

export default function NeedleCursor() {
  const pathname = usePathname();
  const layerRef = useRef<SVGSVGElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const threadRef = useRef<SVGPathElement>(null);
  const tailClipRef = useRef<SVGRectElement>(null);
  const unpickRef = useRef<() => void>(() => {});
  const [sewn, setSewn] = useState(false);

  useEffect(() => {
    const layer = layerRef.current;
    const box = boxRef.current;
    const needle = needleRef.current;
    const thread = threadRef.current;
    const tailClip = tailClipRef.current;
    if (!layer || !box || !needle || !thread || !tailClip) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = document.documentElement;
    const mouse: Pt = { x: 0, y: 0 }; // where the pointer is now (viewport coordinates)
    const tip: Pt = { x: 0, y: 0 }; // where the tip was at the last physics tick
    const tail: Pt = { x: 0, y: LEN }; // the eye end of the needle
    const tailWas: Pt = { x: 0, y: LEN };
    const chain: Pt[] = [];
    const chainWas: Pt[] = [];
    for (let i = 0; i <= LINKS; i++) {
      chain.push({ x: 0, y: EYE + i * LINK });
      chainWas.push({ x: 0, y: EYE + i * LINK });
    }

    let shown = false;
    let raf = 0;
    let last = 0;
    let owed = 0; // physics time not yet simulated
    let still = 0; // seconds the needle has been at rest

    // sewing
    let pressed: Pt | null = null; // button went down here (page coordinates), not sewing yet
    let seam: Seam | null = null; // the drag being sewn right now
    let knot: Pt | null = null; // where the thread last came out of the cloth (page coordinates)
    let pulledAt = -1e9; // when the needle last pulled through
    let spool = 0; // which thread colour comes next (the one showing on the needle)
    let aim = Math.PI / 2; // while sewing: the way the needle points (radians), eased toward the path

    // ── The cursor's physics ────────────────────────────────────────────────────────────

    /** Hang everything straight down from (x, y), at rest. */
    const hang = (x: number, y: number) => {
      tip.x = x;
      tip.y = y;
      tail.x = tailWas.x = x;
      tail.y = tailWas.y = y + LEN;
      chain.forEach((p, i) => {
        p.x = chainWas[i].x = x;
        p.y = chainWas[i].y = y + EYE + i * LINK;
      });
    };

    /** How far through its pull-through lift the needle is: 1 at the moment it pulls, easing to 0. */
    const liftAt = (now: number) => smooth(1 - (now - pulledAt) / PULL_MS);

    /** One physics tick, with the tip at (px, py). */
    const tick = (px: number, py: number) => {
      const fall = GRAVITY * STEP * STEP;

      if (seam) {
        // Sewing: gravity is off. The needle lies along the way the mouse is going, tip first,
        // and eases round as the path turns. It carries no momentum, so when the button is
        // released the pendulum below picks it up from rest, exactly where it is.
        const head = seam.pts[seam.pts.length - 1];
        const back = along(seam, seam.total - AIM_BACK);
        if (Math.hypot(head.x - back.x, head.y - back.y) > 1) {
          let turn = Math.atan2(head.y - back.y, head.x - back.x) - aim;
          while (turn > Math.PI) turn -= 2 * Math.PI;
          while (turn < -Math.PI) turn += 2 * Math.PI;
          aim += turn * AIM_EASE;
        }
        tail.x = tailWas.x = px - Math.cos(aim) * LEN;
        tail.y = tailWas.y = py - Math.sin(aim) * LEN;
      } else {
        // Free: keep its momentum, let it fall, then hold it one needle-length from the tip.
        const vx = (tail.x - tailWas.x) * DRAG;
        const vy = (tail.y - tailWas.y) * DRAG;
        tailWas.x = tail.x;
        tailWas.y = tail.y;
        tail.x += vx;
        tail.y += vy + fall;
        const dx = tail.x - px;
        const dy = tail.y - py;
        const d = Math.hypot(dx, dy) || 1;
        tail.x = px + (dx / d) * LEN;
        tail.y = py + (dy / d) * LEN;
      }

      // The thread is pinned to the eye, wherever the needle is drawn: pulling through moves
      // the needle forward along the seam and up off the cloth (see draw).
      const lift = liftAt(performance.now());
      const reach = (EYE * (1 + 0.1 * lift)) / LEN;
      chain[0].x = px + Math.cos(aim) * LUNGE * lift + (tail.x - px) * reach;
      chain[0].y = py + Math.sin(aim) * LUNGE * lift - RISE * lift + (tail.y - py) * reach;

      if (knot) {
        // While sewing it runs back to the cloth where it last came out: taut just
        // after a pull, sagging a little otherwise. No momentum, so it is simply at rest
        // wherever it is when the mouse button is let go.
        const ax = knot.x - window.scrollX;
        const ay = knot.y - window.scrollY;
        const slack = smooth((performance.now() - pulledAt) / (PULL_MS * 1.5));
        const sag = slack * (4 + 0.14 * Math.hypot(ax - chain[0].x, ay - chain[0].y));
        const cx = (chain[0].x + ax) / 2;
        const cy = (chain[0].y + ay) / 2 + sag;
        for (let i = 1; i <= LINKS; i++) {
          const t = i / LINKS;
          const u = 1 - t;
          chain[i].x = chainWas[i].x = u * u * chain[0].x + 2 * u * t * cx + t * t * ax;
          chain[i].y = chainWas[i].y = u * u * chain[0].y + 2 * u * t * cy + t * t * ay;
        }
        return;
      }

      // Otherwise every link after the eye is free.
      for (let i = 1; i <= LINKS; i++) {
        const p = chain[i];
        const was = chainWas[i];
        const sx = (p.x - was.x) * THREAD_DRAG;
        const sy = (p.y - was.y) * THREAD_DRAG;
        was.x = p.x;
        was.y = p.y;
        p.x += sx;
        p.y += sy + fall;
      }
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 1; i <= LINKS; i++) {
          const a = chain[i - 1];
          const b = chain[i];
          const lx = b.x - a.x;
          const ly = b.y - a.y;
          const l = Math.hypot(lx, ly) || 1;
          const pull = (l - LINK) / l;
          if (i === 1) {
            b.x -= lx * pull;
            b.y -= ly * pull;
          } else {
            a.x += lx * pull * 0.5;
            a.y += ly * pull * 0.5;
            b.x -= lx * pull * 0.5;
            b.y -= ly * pull * 0.5;
          }
        }
      }
    };

    const draw = (now: number) => {
      box.style.transform = `translate3d(${tip.x.toFixed(1)}px,${tip.y.toFixed(1)}px,0)`;

      // just after pulling through, the needle is forward along the seam and clear of the cloth
      const lift = liftAt(now);
      const deg = (Math.atan2(tail.y - tip.y, tail.x - tip.x) * 180) / Math.PI;
      const ox = Math.cos(aim) * LUNGE * lift;
      const oy = Math.sin(aim) * LUNGE * lift - RISE * lift;
      needle.setAttribute('transform', `translate(${ox.toFixed(2)} ${oy.toFixed(2)}) rotate(${deg.toFixed(2)}) scale(${(1 + 0.1 * lift).toFixed(3)})`);
      box.style.setProperty('--lift', lift.toFixed(2));

      // while sewing, a stretch of the needle is under the cloth: in at the start of a bite,
      // out again as the bite ends
      let under = 0;
      if (seam) {
        const p = (seam.total - seam.biteFrom) / BITE;
        under = smooth(p / 0.18) * (1 - smooth((p - 0.82) / 0.18)) * (1 - lift);
      }
      const from = TIP_OUT + UNDER * under - (under > 0.01 ? 0 : 0.5);
      tailClip.setAttribute('x', from.toFixed(2));
      tailClip.setAttribute('width', (LEN + 6 - from).toFixed(2));

      // a smooth line through the chain, drawn relative to the tip
      let d = `M${(chain[0].x - tip.x).toFixed(1)},${(chain[0].y - tip.y).toFixed(1)}`;
      for (let i = 1; i < LINKS; i++) {
        const mx = (chain[i].x + chain[i + 1].x) / 2 - tip.x;
        const my = (chain[i].y + chain[i + 1].y) / 2 - tip.y;
        d += ` Q${(chain[i].x - tip.x).toFixed(1)},${(chain[i].y - tip.y).toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
      }
      d += ` L${(chain[LINKS].x - tip.x).toFixed(1)},${(chain[LINKS].y - tip.y).toFixed(1)}`;
      thread.setAttribute('d', d);
    };

    // ── Sewing ──────────────────────────────────────────────────────────────────────────

    /** The point `len` px along a seam's path. */
    const along = (s: Seam, len: number): Pt => {
      const at = Math.min(s.total, Math.max(0, len));
      let i = s.lens.length - 1;
      while (i > 0 && s.lens[i - 1] > at) i--;
      if (i === 0) return s.pts[0];
      const span = s.lens[i] - s.lens[i - 1] || 1;
      const t = (at - s.lens[i - 1]) / span;
      const a = s.pts[i - 1];
      const b = s.pts[i];
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    };

    /** Redraw the chalk line: only the part of the path that has no stitches yet. */
    const chalk = (s: Seam) => {
      const start = along(s, s.sewnTo);
      let d = `M${start.x.toFixed(1)},${start.y.toFixed(1)}`;
      for (let i = 0; i < s.pts.length; i++) {
        if (s.lens[i] > s.sewnTo) d += ` L${s.pts[i].x.toFixed(1)},${s.pts[i].y.toFixed(1)}`;
      }
      s.chalk.setAttribute('d', d);
    };

    /**
     * The needle comes up and pulls the thread through: everything from the last stitch up to
     * `upto` gets its stitches, straight ones, each a slightly different length. `finish` also
     * sews a short last stitch right up to the end.
     */
    const pull = (s: Seam, upto: number, finish: boolean) => {
      const fresh: string[] = [];
      let at = s.sewnTo;
      for (;;) {
        const stitch = STITCH + Math.random() * 4;
        let end = at + stitch;
        if (end > upto) {
          if (!finish || upto - at < 3) break;
          end = upto;
        }
        const a = along(s, at);
        const b = along(s, end);
        fresh.push(`M${a.x.toFixed(1)},${a.y.toFixed(1)} L${b.x.toFixed(1)},${b.y.toFixed(1)}`);
        knot = b;
        at = end + GAP + Math.random() * 2.5;
        if (end >= upto) break;
      }
      s.sewnTo = at;
      s.biteFrom = upto;
      chalk(s);
      if (!fresh.length) return;
      pulledAt = performance.now();

      // The new stitches drop in one after another, then join the seam's single path so the
      // page never carries more than a few elements per drag.
      const batch = document.createElementNS(SVG, 'g');
      fresh.forEach((d, i) => {
        const el = document.createElementNS(SVG, 'path');
        el.setAttribute('d', d);
        el.setAttribute('class', 'sew-stitch');
        el.setAttribute('stroke', s.color);
        el.style.animationDelay = `${i * 26}ms`;
        batch.appendChild(el);
      });
      s.group.appendChild(batch);
      const joined = fresh.join(' ');
      window.setTimeout(
        () => {
          s.d += ` ${joined}`;
          s.line.setAttribute('d', s.d);
          s.shade.setAttribute('d', s.d);
          batch.remove();
        },
        fresh.length * 26 + 200,
      );
    };

    const startSeam = (from: Pt, now: number) => {
      const color = THREADS[spool++ % THREADS.length];
      const group = document.createElementNS(SVG, 'g');
      const make = (cls: string) => {
        const el = document.createElementNS(SVG, 'path');
        el.setAttribute('class', cls);
        group.appendChild(el);
        return el;
      };
      const chalkLine = make('sew-chalk');
      const shade = make('sew-shade');
      const line = make('sew-line');
      line.setAttribute('stroke', color);
      layer.classList.remove('is-clearing');
      layer.appendChild(group);
      seam = { color, pts: [from], lens: [0], total: 0, sewnTo: 0, biteFrom: 0, movedAt: now, group, chalk: chalkLine, shade, line, d: '' };
      knot = from;
      aim = Math.atan2(tip.y - tail.y, tip.x - tail.x); // start from how the needle is hanging now
      thread.setAttribute('stroke', color);
      root.classList.add('is-sewing');
      box.classList.add('is-sewing');
      setSewn(true);
    };

    const extendSeam = (s: Seam, to: Pt, now: number) => {
      const from = s.pts[s.pts.length - 1];
      const step = Math.hypot(to.x - from.x, to.y - from.y);
      if (step < 2.5) return;
      s.pts.push(to);
      s.total += step;
      s.lens.push(s.total);
      s.movedAt = now;
      if (s.total - s.biteFrom >= BITE) pull(s, s.total, false);
      else chalk(s);
    };

    const endSeam = () => {
      pressed = null;
      if (!seam) return;
      const s = seam;
      pull(s, s.total, true);
      s.chalk.style.opacity = '0';
      window.setTimeout(() => s.chalk.remove(), 350);
      seam = null;
      knot = null;
      // that seam is finished: re-thread the needle with the colour the next one will use
      thread.setAttribute('stroke', THREADS[spool % THREADS.length]);
      root.classList.remove('is-sewing');
      box.classList.remove('is-sewing');
    };

    unpickRef.current = () => {
      endSeam();
      layer.classList.add('is-clearing');
      window.setTimeout(() => {
        if (layer.classList.contains('is-clearing')) layer.replaceChildren();
        layer.classList.remove('is-clearing');
      }, 380);
      setSewn(false);
    };

    // ── The loop ────────────────────────────────────────────────────────────────────────

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      owed += dt;
      const steps = Math.floor(owed / STEP);
      owed -= steps * STEP;
      // glide the tip from where it was to where the mouse is, across this frame's ticks
      const fromX = tip.x;
      const fromY = tip.y;
      for (let i = 1; i <= steps; i++) {
        tip.x = fromX + ((mouse.x - fromX) * i) / steps;
        tip.y = fromY + ((mouse.y - fromY) * i) / steps;
        tick(tip.x, tip.y);
      }
      // if the mouse pauses mid-bite, pull through anyway so the stitches catch up with it
      if (seam && now - seam.movedAt > 220 && seam.total - seam.sewnTo > STITCH + 3) pull(seam, seam.total, false);
      draw(now);

      // once nothing is moving any more, stop until the mouse moves again
      const end = chain[LINKS];
      const endWas = chainWas[LINKS];
      const speed = Math.abs(tail.x - tailWas.x) + Math.abs(tail.y - tailWas.y) + Math.abs(end.x - endWas.x) + Math.abs(end.y - endWas.y);
      const busy = !!seam || now - pulledAt < PULL_MS * 2;
      still = !busy && speed < 0.01 && tip.x === mouse.x && tip.y === mouse.y ? still + dt : 0;
      raf = still < 0.4 ? requestAnimationFrame(frame) : 0;
    };

    const wake = () => {
      still = 0;
      if (raf) return;
      last = performance.now();
      owed = 0;
      raf = requestAnimationFrame(frame);
    };

    const hide = () => {
      endSeam();
      shown = false;
      box.style.opacity = '0';
      root.classList.remove('has-needle');
    };

    // ── The mouse ───────────────────────────────────────────────────────────────────────

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        hide();
        return;
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!shown) {
        shown = true;
        hang(mouse.x, mouse.y);
        draw(performance.now());
        box.style.opacity = '1';
      }
      root.classList.add('has-needle'); // every time: cheap, and survives anything resetting <html>'s classes
      const under = e.target instanceof Element ? e.target : null;
      box.classList.toggle('is-link', !seam && !!under?.closest(HOT));

      const here = { x: e.pageX, y: e.pageY };
      const now = performance.now();
      if (pressed && !seam && Math.hypot(here.x - pressed.x, here.y - pressed.y) >= START) startSeam(pressed, now);
      if (seam) extendSeam(seam, here, now);
      wake();
    };
    const onDown = (e: PointerEvent) => {
      box.classList.add('is-down');
      if (e.pointerType === 'touch' || e.button !== 0) return;
      const under = e.target instanceof Element ? e.target : null;
      // links and buttons keep working, and a press on actual text still selects it. Nothing is
      // sewn from inside a dialog (the photo viewer): it covers the cloth, and a drag there is a swipe.
      if (!under || under.closest(HOT) || under.closest('dialog') || overText(e.clientX, e.clientY)) return;
      pressed = { x: e.pageX, y: e.pageY };
    };
    const onUp = () => {
      box.classList.remove('is-down');
      endSeam();
      wake();
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) hide(); // the pointer has left the window
    };
    // a drag that is sewing must not also select text or pick up an image
    const block = (e: Event) => {
      if (pressed || seam) e.preventDefault();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    document.addEventListener('mouseout', onOut);
    document.addEventListener('selectstart', block);
    document.addEventListener('dragstart', block);
    window.addEventListener('blur', hide);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('selectstart', block);
      document.removeEventListener('dragstart', block);
      window.removeEventListener('blur', hide);
      hide();
      layer.replaceChildren();
      unpickRef.current = () => {};
    };
  }, []);

  // Stitches are sewn at page positions, so they mean nothing on a different page.
  useEffect(() => {
    unpickRef.current();
  }, [pathname]);

  return (
    <>
      {/* everything the visitor sews, laid over the whole page */}
      <svg ref={layerRef} className="sew-layer" aria-hidden="true" fill="none" strokeLinecap="round" />
      <button type="button" className="unpick" data-show={sewn} tabIndex={sewn ? 0 : -1} aria-hidden={!sewn} onClick={() => unpickRef.current()}>
        Unpick stitches
      </button>

      <div ref={boxRef} className="needle-cursor" aria-hidden="true">
        <svg viewBox="-130 -130 260 260" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <defs>
            <linearGradient id="cursor-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.45" stopColor="#E6DFD0" />
              <stop offset="1" stopColor="#8F8676" />
            </linearGradient>
            {/* what shows of the needle while it is in the cloth: the tip, and everything from
                the second rect's left edge back to the eye */}
            <clipPath id="cursor-cloth">
              <rect x="-3" y="-6" width={TIP_OUT + 3} height="12" />
              <rect ref={tailClipRef} x={TIP_OUT - 0.5} y="-6" width={LEN} height="12" />
            </clipPath>
          </defs>
          {/* a ring of stitches round the tip when it is over something you can click */}
          <circle className="needle-cursor-ring" r="10" stroke="#F2B63C" strokeWidth="1.6" strokeDasharray="4.2 3.2" />
          <path ref={threadRef} className="needle-cursor-thread" stroke={THREADS[0]} strokeWidth="1.7" />
          <g ref={needleRef} transform="rotate(90)">
            <g className="needle-cursor-body" clipPath="url(#cursor-cloth)">
              <path d={SHAPE} fill="url(#cursor-steel)" stroke="#2A2019" strokeWidth="0.5" />
              <ellipse cx={EYE} cy="0" rx="3.4" ry="0.95" fill="#1A1511" />
              <path d="M4,-0.25 L45,-1.25" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.9" />
            </g>
          </g>
        </svg>
      </div>
    </>
  );
}
