'use client';

/**
 * <Sewn> is an <svg> that embroiders itself.
 *
 * Draw the motif as ordinary SVG and mark what should be stitched:
 *
 *   data-sew    The needle sews this stroke. Sewn strokes run one after another, in document
 *               order, and the needle hops between them. Optional data-speed (a multiplier).
 *   data-grow   The stroke draws itself with no needle (leaves unfurling behind the needle).
 *   data-fill   The element fades in (satin-stitch fills, dots, whole groups).
 *
 * data-grow and data-fill are timed against the sewn stroke that comes before them in the
 * document:
 *   data-at     0..1, how far along that stroke the needle is when this starts (default 1).
 *               May sit on an ancestor <g>, so a whole flower can share it.
 *   data-next   time against the NEXT sewn stroke instead (for a fill that has to be painted
 *               underneath the outline that the needle is about to sew).
 *   data-delay  extra milliseconds on top of that.
 *   data-dur    milliseconds it takes (a sensible default comes from the stroke's length).
 *
 * Dashed strokes are revealed stitch by stitch: the dash pattern is rebuilt every frame up to
 * the needle's position, so no masks or duplicate paths are needed.
 *
 * Without JavaScript, or with "reduce motion" on, the finished embroidery is simply shown.
 * When sewing ends the svg gets data-state="done", which globals.css uses to start the slow
 * ambient movement (water flowing, wheels turning).
 */

import { useEffect, useRef, type ReactNode, type SVGProps } from 'react';

type Pt = { x: number; y: number };

type Item = {
  el: SVGElement;
  kind: 'sew' | 'grow' | 'fill';
  start: number;
  dur: number;
  len: number;
  dash: number[] | null;
  period: number;
  periodStr: string;
  orig: string | null;
  opacity: number;
  last: number;
  // timing inputs for grow/fill
  anchor: Item | null;
  at: number;
  delay: number;
  // sew only
  hop: number;
  from: Pt | null;
  m: DOMMatrix | null;
  color: string;
};

type SewnProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  children: ReactNode;
  /** Seconds of needle work for the whole piece. Strokes share it by length. */
  duration?: number;
  /** Seconds to wait once the piece has scrolled into view. */
  delay?: number;
  /** Needle size in the svg's own units (1 = 44 units long). false = no needle at all. */
  needle?: number | false;
  /** Leave the needle resting in the cloth, thread attached, when the work is done. */
  park?: boolean;
  /** How much of the piece must be on screen before sewing starts (0..1). */
  threshold?: number;
  /** Start as soon as the page is ready, without waiting to be scrolled to. */
  eager?: boolean;
};

const SEW_SPEED = 0.42; // svg units per ms, before `duration` rescales everything
const HOP_SPEED = 1.5;
const INTRO = 420; // ms for the needle to come down
const OUTRO = 620; // ms for it to lift away
const EYE = 39.3; // distance from the needle's tip to its eye
const NEEDLE =
  'M0,0 L8,-0.9 L36,-1.55 C40,-2 43.8,-1.5 43.8,0 C43.8,1.5 40,2 36,1.55 L8,0.9 Z';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (p: number) => 1 - (1 - p) ** 3;
const easeInOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

function parseDash(value: string | null): number[] | null {
  if (!value || value === 'none') return null;
  const nums = value
    .split(/[\s,]+/)
    .map(Number)
    .filter((n) => Number.isFinite(n));
  if (nums.length === 0 || nums.every((n) => n === 0)) return null;
  return nums.length % 2 ? [...nums, ...nums] : nums;
}

/** Show the first `p` of a stroke, keeping its own stitch pattern intact. */
function reveal(it: Item, p: number) {
  const style = it.el.style;
  if (p <= 0) {
    style.visibility = 'hidden';
    return;
  }
  style.visibility = 'visible';
  if (p >= 1) {
    if (it.orig === null) it.el.removeAttribute('stroke-dasharray');
    else it.el.setAttribute('stroke-dasharray', it.orig);
    return;
  }
  const r = p * it.len;
  const far = it.len + 4;
  let out: string;
  if (!it.dash) {
    out = `${r.toFixed(2)} ${far}`;
  } else {
    const whole = Math.floor(r / it.period);
    let acc = whole * it.period;
    out = whole > 0 ? it.periodStr.repeat(whole) : '';
    const d = it.dash;
    let closed = false;
    for (let i = 0; i < d.length; i += 2) {
      const dash = d[i];
      const gap = d[i + 1];
      if (acc + dash >= r) {
        out += `${(r - acc).toFixed(2)} ${far}`;
        closed = true;
        break;
      }
      if (acc + dash + gap >= r) {
        out += `${dash} ${far}`;
        closed = true;
        break;
      }
      out += `${dash} ${gap} `;
      acc += dash + gap;
    }
    if (!closed) out += `0 ${far}`;
  }
  it.el.setAttribute('stroke-dasharray', out);
}

function fade(it: Item, p: number) {
  const style = it.el.style;
  if (p <= 0) {
    style.visibility = 'hidden';
    return;
  }
  style.visibility = 'visible';
  if (p >= 1) style.removeProperty('opacity');
  else style.opacity = String(it.opacity * easeOut(p));
}

export default function Sewn({
  children,
  duration,
  delay = 0,
  needle = 1,
  park = false,
  threshold = 0.2,
  eager = false,
  className,
  ...rest
}: SewnProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const layerRef = useRef<SVGGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const threadRef = useRef<SVGPathElement>(null);
  const tailRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const layer = layerRef.current;
    if (!svg || !layer) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      svg.dataset.state = 'done';
      return;
    }

    const scale = needle === false ? 0 : needle;
    const body = bodyRef.current;
    const thread = threadRef.current;
    const tail = tailRef.current;

    // ── 1. Read the piece: what gets sewn, in what order, and for how long ──────────────
    const items: Item[] = [];
    const sews: Item[] = [];
    const toRoot = layer.getScreenCTM()?.inverse();
    let cursor = 0;
    let anchor: Item | null = null;
    let prevEnd: Pt | null = null;
    let waiting: Item[] = []; // data-next items, until the next sewn stroke turns up

    svg.querySelectorAll<SVGElement>('[data-sew],[data-grow],[data-fill]').forEach((el) => {
      const ds = el.dataset;
      const kind: Item['kind'] = 'sew' in ds ? 'sew' : 'grow' in ds ? 'grow' : 'fill';
      const it: Item = {
        el,
        kind,
        start: 0,
        dur: 0,
        len: 0,
        dash: null,
        period: 12,
        periodStr: '',
        orig: null,
        opacity: 1,
        last: -1,
        anchor,
        at: 1,
        delay: Number(ds.delay) || 0,
        hop: 0,
        from: null,
        m: null,
        color: '#F5E6C8',
      };

      if (kind === 'fill') {
        it.opacity = parseFloat(getComputedStyle(el).opacity) || 1;
        it.dur = Number(ds.dur) || 520;
      } else {
        const geo = el as SVGGeometryElement;
        it.len = geo.getTotalLength();
        it.orig = el.getAttribute('stroke-dasharray');
        it.dash = parseDash(it.orig);
        if (it.dash) {
          it.period = it.dash.reduce((a, b) => a + b, 0);
          it.periodStr = `${it.dash.join(' ')} `;
        }
        if (kind === 'grow') {
          it.dur = Number(ds.dur) || Math.min(1100, Math.max(260, it.len * 3.2));
        }
      }

      if (kind === 'sew') {
        const geo = el as SVGGeometryElement;
        const ctm = geo.getScreenCTM();
        it.m = toRoot && ctm ? toRoot.multiply(ctm) : new DOMMatrix();
        it.color = getComputedStyle(el).stroke || it.color;
        const p0 = new DOMPoint(geo.getPointAtLength(0).x, geo.getPointAtLength(0).y).matrixTransform(it.m);
        const end = geo.getPointAtLength(it.len);
        const p1 = new DOMPoint(end.x, end.y).matrixTransform(it.m);
        it.from = prevEnd;
        it.hop = prevEnd
          ? Math.min(460, Math.max(140, Math.hypot(p0.x - prevEnd.x, p0.y - prevEnd.y) / HOP_SPEED))
          : 0;
        it.dur = Math.max(160, it.len / SEW_SPEED) / (Number(ds.speed) || 1);
        it.start = cursor + it.hop;
        cursor = it.start + it.dur;
        prevEnd = { x: p1.x, y: p1.y };
        anchor = it;
        for (const w of waiting) w.anchor = it;
        waiting = [];
        sews.push(it);
      } else {
        const holder = el.closest<SVGElement>('[data-at]');
        it.at = holder ? Number(holder.dataset.at) : 1;
        if (!Number.isFinite(it.at)) it.at = 1;
        if (el.closest('[data-next]')) waiting.push(it);
      }
      items.push(it);
    });

    // Fit the needle work into `duration`, then hang the growing parts off their anchors.
    const k = duration && cursor > 0 ? (duration * 1000) / cursor : 1;
    const lead = sews.length && scale ? INTRO : 0;
    for (const it of sews) {
      it.start = it.start * k + lead;
      it.dur *= k;
      it.hop *= k;
    }
    let total = 0;
    for (const it of items) {
      if (it.kind !== 'sew') {
        it.start = (it.anchor ? it.anchor.start + it.anchor.dur * it.at : 0) + it.delay;
      }
      total = Math.max(total, it.start + it.dur);
    }
    const lastSew = sews[sews.length - 1];
    const needleEnd = lastSew ? lastSew.start + lastSew.dur : 0;
    if (lastSew && scale && !park) total = Math.max(total, needleEnd + OUTRO);

    // ── 2. Unpick everything, ready to be sewn ──────────────────────────────────────────
    const apply = (it: Item, p: number) => {
      if (p === it.last) return;
      it.last = p;
      if (it.kind === 'fill') fade(it, p);
      else reveal(it, it.kind === 'grow' ? easeOut(p) : p);
    };
    for (const it of items) apply(it, 0);
    layer.style.opacity = '0';
    svg.dataset.state = 'ready';

    // ── 3. The needle ───────────────────────────────────────────────────────────────────
    let si = 0;
    let lean = 0; // smoothed left/right direction of travel, -1..1
    let prevEye: Pt | null = null;
    let sway = 0;

    const point = (it: Item, r: number): Pt => {
      const p = (it.el as SVGGeometryElement).getPointAtLength(r);
      const q = new DOMPoint(p.x, p.y).matrixTransform(it.m!);
      return { x: q.x, y: q.y };
    };

    const moveNeedle = (t: number) => {
      if (!scale || !body || !thread || !tail || !lastSew) return;
      while (si < sews.length - 1 && t >= sews[si].start + sews[si].dur) si++;
      const cur = sews[si];

      let tip: Pt;
      let cloth: Pt; // where the thread leaves the cloth
      let lift = 0; // 0 = on the cloth, 1 = raised
      let alpha = 1;
      let threadAlpha = 1;
      let dip = 0;
      let dx = 0;

      if (t < cur.start) {
        const p0 = point(cur, 0);
        if (!cur.from) {
          const u = clamp01((t - (cur.start - INTRO)) / INTRO);
          tip = p0;
          cloth = p0;
          lift = 1 - easeOut(u);
          alpha = u;
          threadAlpha = 0;
        } else {
          const u = easeInOut(clamp01((t - (cur.start - cur.hop)) / (cur.hop || 1)));
          tip = { x: cur.from.x + (p0.x - cur.from.x) * u, y: cur.from.y + (p0.y - cur.from.y) * u };
          cloth = cur.from;
          lift = Math.sin(Math.PI * u) * 0.8;
          threadAlpha = 0;
          dx = p0.x - cur.from.x;
        }
      } else {
        const p = clamp01((t - cur.start) / cur.dur);
        const r = p * cur.len;
        tip = point(cur, r);
        cloth = tip;
        const ahead = point(cur, Math.min(cur.len, r + 1));
        const behind = point(cur, Math.max(0, r - 1));
        dx = ahead.x - behind.x;
        const dy = ahead.y - behind.y;
        const mag = Math.hypot(dx, dy) || 1;
        dx /= mag;
        if (p < 1) dip = Math.sin(((r % cur.period) / cur.period) * Math.PI * 2);
        if (t > needleEnd && !park) {
          const v = clamp01((t - needleEnd) / OUTRO);
          lift = easeInOut(v) * 1.6;
          alpha = 1 - v;
          threadAlpha = 1 - clamp01(v * 3);
        }
      }

      const target = Math.max(-1, Math.min(1, dx));
      lean += (target - lean) * 0.12;

      // The needle leans back from the direction of travel, eye up in the air.
      const deg = -90 - 36 * lean + dip * 3;
      const a = (deg * Math.PI) / 180;
      const s = scale * (1 + 0.16 * lift);
      const ax = Math.cos(a);
      const ay = Math.sin(a);
      const nx = tip.x + ax * dip * 2.2 * scale;
      const ny = tip.y + ay * dip * 2.2 * scale - lift * 18 * scale;
      const eye = { x: nx + ax * EYE * s, y: ny + ay * EYE * s };

      if (prevEye) sway += ((prevEye.x - eye.x) * 2.2 - sway) * 0.1;
      sway = Math.max(-12 * scale, Math.min(12 * scale, sway));
      prevEye = eye;

      body.setAttribute('transform', `translate(${nx.toFixed(2)} ${ny.toFixed(2)}) rotate(${deg.toFixed(2)}) scale(${s.toFixed(3)})`);

      const gap = Math.hypot(eye.x - cloth.x, eye.y - cloth.y);
      const mx = (eye.x + cloth.x) / 2 + sway - ax * gap * 0.22 * (lean >= 0 ? 1 : -1);
      const my = (eye.y + cloth.y) / 2 + gap * 0.3;
      thread.setAttribute('d', `M${cloth.x.toFixed(2)},${cloth.y.toFixed(2)} Q${mx.toFixed(2)},${my.toFixed(2)} ${eye.x.toFixed(2)},${eye.y.toFixed(2)}`);
      thread.setAttribute('stroke', cur.color);
      thread.style.opacity = String(threadAlpha);
      tail.setAttribute(
        'd',
        `M${eye.x.toFixed(2)},${eye.y.toFixed(2)} q${(4 * scale + sway).toFixed(2)},${(9 * scale).toFixed(2)} ${(1.5 * scale + sway * 1.7).toFixed(2)},${(19 * scale).toFixed(2)}`,
      );
      tail.setAttribute('stroke', cur.color);
      layer.style.opacity = String(alpha);
    };

    // ── 4. Run ──────────────────────────────────────────────────────────────────────────
    let raf = 0;
    let t0 = 0;

    const frame = (now: number) => {
      const t = now - t0;
      for (const it of items) apply(it, clamp01((t - it.start) / it.dur));
      moveNeedle(t);
      if (t < total) {
        raf = requestAnimationFrame(frame);
      } else {
        if (!park) layer.style.opacity = '0';
        svg.dataset.state = 'done';
      }
    };

    const begin = () => {
      svg.dataset.state = 'sewing';
      t0 = performance.now() + delay * 1000;
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        begin();
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    );
    if (eager) begin();
    else io.observe(svg);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      for (const it of items) {
        it.last = -1;
        if (it.kind === 'fill') fade(it, 1);
        else reveal(it, 1);
        it.el.style.removeProperty('visibility');
      }
      layer.style.opacity = '0';
      svg.dataset.state = 'pending';
    };
  }, [delay, duration, eager, needle, park, threshold]);

  const size = needle === false ? 1 : needle;

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-state="pending"
      className={`sewn${className ? ` ${className}` : ''}`}
      {...rest}
    >
      {children}
      <g ref={layerRef} className="sewn-needle" style={{ opacity: 0 }}>
        {needle !== false && (
          <>
            <path ref={threadRef} strokeWidth={1.5 * size} />
            <path ref={tailRef} strokeWidth={1.5 * size} />
            <g ref={bodyRef} className="sewn-needle-body">
              <path d={NEEDLE} fill="url(#needle-steel)" stroke="#2A2019" strokeWidth="0.3" />
              <ellipse cx={EYE} cy="0" rx="2.6" ry="0.72" fill="#1A1511" />
              <path d="M3,-0.2 L34,-0.95" stroke="#FFFFFF" strokeWidth="0.45" opacity="0.9" />
            </g>
          </>
        )}
      </g>
    </svg>
  );
}
