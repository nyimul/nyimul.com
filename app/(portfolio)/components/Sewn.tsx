'use client';

/**
 * <Sewn> is an <svg> that embroiders itself.
 *
 * Draw the motif as ordinary SVG and mark what should be stitched:
 *
 *   data-sew    The needle sews this stroke. Sewn strokes run one after another, in document
 *               order, and the needle hops between them. Optional data-speed: how much more
 *               cloth than usual the needle takes per stitch-stroke (2 = twice as far, so half
 *               as many strokes).
 *   data-grow   The stroke draws itself with no needle (leaves unfurling behind the needle).
 *   data-fill   The element fades in (satin-stitch fills, dots, whole groups).
 *
 * data-grow and data-fill are timed against the sewn stroke that comes before them in the
 * document:
 *   data-at     0..1, how far through that stroke the needle is when this starts (default 1).
 *               May sit on an ancestor <g>, so a whole flower can share it.
 *   data-next   time against the NEXT sewn stroke instead (for a fill that has to be painted
 *               underneath the outline that the needle is about to sew).
 *   data-delay  extra milliseconds on top of that.
 *   data-dur    milliseconds it takes (a sensible default comes from the stroke's length).
 *
 * How the needle sews. It does not trace the line like a pen. A sewn stroke is cut into
 * "bites" of a few stitches each, and for every bite the needle makes one stitch-stroke:
 *
 *   1. dive   the tip comes down at an angle and goes into the cloth
 *   2. pass   the needle slides under the cloth (that part of it is hidden) and its tip
 *             comes out at the far end of the bite, rocking from tip-down to tip-up
 *   3. pull   it is drawn up and away, the thread goes taut behind it, and only now do the
 *             bite's stitches appear, as the thread is pulled through
 *   4. swing  it comes back over, thread slack again, to dive for the next bite
 *
 * The needle is posed in a simple 3D (a point on the cloth, a heading, a tilt and a height)
 * and drawn with its height pushed up the screen and its shadow pushed down and right, so it
 * visibly leaves the cloth and comes back to it.
 *
 * Dashed strokes keep their own stitch pattern: the dash list is rebuilt up to the last
 * stitch pulled through, so no masks or duplicate paths are needed.
 *
 * Without JavaScript, or with "reduce motion" on, the finished embroidery is simply shown.
 * When sewing ends the svg gets data-state="done", which globals.css uses to start the slow
 * ambient movement (water flowing, wheels turning).
 */

import { useEffect, useId, useRef, type ReactNode, type SVGProps } from 'react';

type Pt = { x: number; y: number };

/** Where the needle is: its tip's spot on the cloth, its heading, its tilt (positive = tip
 *  down, eye up) and how high the tip is above the cloth. */
type Pose = { x: number; y: number; ang: number; th: number; z: number };

/** One stitch-stroke's worth of cloth. */
type Bite = {
  a: number; // distance along the stroke where the thread last came up
  b: number; // ...and where it comes up again after this bite
  A: Pt;
  E: Pt; // the tip goes in here
  X: Pt; // and comes out here (the cloth point at b)
  fx: number; // unit direction from E to X
  fy: number;
  ang: number;
  h: number; // distance from E to X
  hover: Pose; // poised above the cloth, about to dive
  apex: Pose; // pulled up and away, thread taut
};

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
  m: DOMMatrix | null;
  color: string;
  bites: Bite[];
  stroke: number; // ms per stitch-stroke
  endP: number; // how much of the stroke is sewn when the needle leaves it (1, unless parked)
  hold: number; // parked needle: where in its last stroke it stops
};

type SewnProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  children: ReactNode;
  /** Roughly how many seconds of needle work to aim for. The stitch rhythm is only sped up
   *  or slowed down a little to get there, so a long piece may still take longer. */
  duration?: number;
  /** Seconds to wait once the piece has scrolled into view. */
  delay?: number;
  /** Needle size in the svg's own units (1 = 44 units long). false = no needle at all. */
  needle?: number | false;
  /** Leave the needle stuck in the cloth, thread attached, when the work is done. */
  park?: boolean;
  /** How much of the piece must be on screen before sewing starts (0..1). */
  threshold?: number;
  /** Start as soon as the page is ready, without waiting to be scrolled to. */
  eager?: boolean;
};

const STROKE = 520; // ms for one stitch-stroke, before `duration` nudges it
const BITE = 0.9; // cloth taken per stroke, in needle lengths
const HOP_SPEED = 1.5; // svg units per ms when moving to the next stroke
const INTRO = 480; // ms for the needle to come down at the start
const OUTRO = 650; // ms for it to lift away at the end
const LEN = 43.8; // the needle's length in its own drawing units
const EYE = 39.3; // distance from the tip to the eye
const NEEDLE = 'M0,0 L8,-0.9 L36,-1.55 C40,-2 43.8,-1.5 43.8,0 C43.8,1.5 40,2 36,1.55 L8,0.9 Z';

// The beats of a stroke, as fractions of its time (the swing back takes what is left).
const DIVE = 0.24;
const PASS = 0.6;
const PULL = 0.82;

// Tilts, in radians, and distances in needle lengths.
const TH_HOVER = 0.66; // poised, tip down
const TH_IN = 0.46; // as the tip goes in
const TH_OUT = 0.24; // tip-up as it comes out
const TH_UP = 0.56; // tip-up at the top of the pull
const UNDER = 0.42; // how much of the needle is under the cloth, mid-pass
const OUT = 0.6; // how far the tip is out of the cloth when the pull begins
const REACH = 1.4; // ...and how far past the exit it is at the top of the pull
const HIGH = 0.85; // height of the tip at the top of the pull
const RISE = 0.55; // height is drawn this far up the screen
const SHADOW_X = 0.42; // and the shadow this far right and down
const SHADOW_Y = 0.34;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (p: number) => 1 - (1 - p) ** 3;
const easeInOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

function mix(p: Pose, q: Pose, k: number): Pose {
  let turn = q.ang - p.ang;
  while (turn > Math.PI) turn -= 2 * Math.PI;
  while (turn < -Math.PI) turn += 2 * Math.PI;
  return {
    x: p.x + (q.x - p.x) * k,
    y: p.y + (q.y - p.y) * k,
    ang: p.ang + turn * k,
    th: p.th + (q.th - p.th) * k,
    z: p.z + (q.z - p.z) * k,
  };
}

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
  const shadowRef = useRef<SVGGElement>(null);
  const tipClipRef = useRef<SVGRectElement>(null);
  const tailClipRef = useRef<SVGRectElement>(null);
  const threadRef = useRef<SVGPathElement>(null);
  const tailRef = useRef<SVGPathElement>(null);
  const clipId = `needle-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  useEffect(() => {
    const svg = svgRef.current;
    const layer = layerRef.current;
    if (!svg || !layer) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      svg.dataset.state = 'done';
      return;
    }

    const shown = needle !== false;
    const scale = needle === false ? 1 : needle;
    const L = LEN * scale; // needle length in the svg's units
    const body = bodyRef.current;
    const shadow = shadowRef.current;
    const tipClip = tipClipRef.current;
    const tailClip = tailClipRef.current;
    const thread = threadRef.current;
    const tail = tailRef.current;

    // ── 1. Read the piece: what gets sewn, in what order, and for how long ──────────────
    const items: Item[] = [];
    const sews: Item[] = [];
    const toRoot = layer.getScreenCTM()?.inverse();
    let cursor = 0;
    let anchor: Item | null = null;
    let prevSew: Item | null = null;
    let waiting: Item[] = []; // data-next items, until the next sewn stroke turns up

    const point = (it: Item, r: number): Pt => {
      const p = (it.el as SVGGeometryElement).getPointAtLength(Math.min(it.len, Math.max(0, r)));
      const q = new DOMPoint(p.x, p.y).matrixTransform(it.m!);
      return { x: q.x, y: q.y };
    };

    /** Cut a sewn stroke into bites and work out the needle's poses for each. */
    const takeBites = (it: Item, target: number, needleLen: number) => {
      // Where each stitch of the pattern starts and ends, measured from the start of a repeat.
      const starts: number[] = [];
      const ends: number[] = [];
      if (it.dash) {
        let acc = 0;
        for (let i = 0; i < it.dash.length; i += 2) {
          starts.push(acc);
          ends.push(acc + it.dash[i]);
          acc += it.dash[i] + it.dash[i + 1];
        }
      }
      /** The stitch start (or end) nearest to distance x along the stroke. */
      const snap = (x: number, marks: number[]) => {
        if (!marks.length) return x;
        const base = Math.floor(x / it.period) * it.period;
        let best = x;
        let gap = Infinity;
        for (const shift of [-it.period, 0, it.period]) {
          for (const mark of marks) {
            const at = base + shift + mark;
            if (Math.abs(at - x) < gap) {
              gap = Math.abs(at - x);
              best = at;
            }
          }
        }
        return best;
      };

      const add = (a: number, b: number, depth: number) => {
        // The tip goes in a little under half a needle-length short of the bite's end, so
        // part of the needle is always showing: the eye end first, then the tip beyond the
        // exit. On a dashed stroke it goes in exactly where a stitch ends.
        let e = snap(b - Math.min(UNDER * needleLen, (b - a) * 0.8), ends);
        if (e <= a + (b - a) * 0.05 || e >= b - (b - a) * 0.12) e = a + (b - a) * 0.35;
        const E = point(it, e);
        const X = point(it, b);
        let dx = X.x - E.x;
        let dy = X.y - E.y;
        let h = Math.hypot(dx, dy);
        // A bite round a tight bend would send the needle the wrong way: take two smaller ones.
        const A0 = point(it, a);
        const mid = point(it, (a + b) / 2);
        const arc = Math.hypot(mid.x - A0.x, mid.y - A0.y) + Math.hypot(X.x - mid.x, X.y - mid.y);
        if (depth < 3 && b - a > target * 0.3 && Math.hypot(X.x - A0.x, X.y - A0.y) < arc * 0.72) {
          const m = snap((a + b) / 2, starts);
          if (m > a + (b - a) * 0.2 && m < b - (b - a) * 0.2) {
            add(a, m, depth + 1);
            add(m, b, depth + 1);
            return;
          }
        }
        if (h < 0.01) {
          const ahead = point(it, e + 0.5);
          dx = ahead.x - E.x;
          dy = ahead.y - E.y;
          h = 0.01;
        }
        const mag = Math.hypot(dx, dy) || 1;
        const fx = dx / mag;
        const fy = dy / mag;
        const ang = Math.atan2(fy, fx);
        it.bites.push({
          a,
          b,
          A: A0,
          E,
          X,
          fx,
          fy,
          ang,
          h,
          hover: { x: E.x - fx * 0.14 * L, y: E.y - fy * 0.14 * L, ang, th: TH_HOVER, z: 0.24 * L },
          apex: { x: X.x + fx * REACH * L, y: X.y + fy * REACH * L, ang, th: -TH_UP, z: HIGH * L },
        });
      };

      // Bites of about `target`, each starting where a stitch starts.
      const n = Math.max(1, Math.round(it.len / target));
      const cuts = [0];
      for (let i = 1; i < n; i++) {
        const c = snap((it.len * i) / n, starts);
        if (c > cuts[cuts.length - 1] + target * 0.3 && c < it.len - target * 0.3) cuts.push(c);
      }
      cuts.push(it.len);
      for (let i = 0; i < cuts.length - 1; i++) add(cuts[i], cuts[i + 1], 0);
    };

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
        m: null,
        color: '#F5E6C8',
        bites: [],
        stroke: STROKE,
        endP: 1,
        hold: 1,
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
        const ctm = (el as SVGGeometryElement).getScreenCTM();
        it.m = toRoot && ctm ? toRoot.multiply(ctm) : new DOMMatrix();
        it.color = getComputedStyle(el).stroke || it.color;
        // the stroke may sit inside scaled groups: measure the needle in the stroke's own units
        const unit = Math.sqrt(Math.abs(it.m.a * it.m.d - it.m.b * it.m.c)) || 1;
        takeBites(it, (L / unit) * BITE * (Number(ds.speed) || 1), L / unit);
        const first = it.bites[0].hover;
        const before: Pose | null = prevSew ? prevSew.bites[prevSew.bites.length - 1].apex : null;
        it.hop = before
          ? Math.min(520, Math.max(220, Math.hypot(first.x - before.x, first.y - before.y) / HOP_SPEED))
          : 0;
        it.dur = it.bites.length * STROKE;
        it.start = cursor + it.hop;
        cursor = it.start + it.dur;
        anchor = it;
        prevSew = it;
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

    // Nudge the rhythm toward `duration`, then hang the growing parts off their anchors.
    const k = duration && cursor > 0 ? Math.min(1.45, Math.max(0.72, (duration * 1000) / cursor)) : 1;
    const lead = sews.length && shown ? INTRO : 0;
    for (const it of sews) {
      it.start = it.start * k + lead;
      it.dur *= k;
      it.hop *= k;
      it.stroke *= k;
    }
    const lastSew = sews[sews.length - 1];
    if (lastSew && park) {
      // Stop just after the tip has gone in on the last stroke: the needle is left stuck in
      // the cloth at an angle, nearly all of it showing, thread running from the last stitch
      // up to its eye, and that last bite still unsewn.
      const bt = lastSew.bites[lastSew.bites.length - 1];
      const q = Math.min(0.16 * L, bt.h * 0.5);
      lastSew.hold = DIVE + (q / (bt.h + OUT * L)) * (PASS - DIVE);
      lastSew.dur = (lastSew.bites.length - 1 + lastSew.hold) * lastSew.stroke;
      lastSew.endP = bt.a / lastSew.len;
    }
    let total = 0;
    for (const it of items) {
      if (it.kind !== 'sew') {
        it.start = (it.anchor ? it.anchor.start + it.anchor.dur * it.at : 0) + it.delay;
      }
      total = Math.max(total, it.start + it.dur);
    }
    const needleEnd = lastSew ? lastSew.start + lastSew.dur : 0;
    if (lastSew && shown && !park) total = Math.max(total, needleEnd + OUTRO);

    // ── 2. Unpick everything, ready to be sewn ──────────────────────────────────────────
    /** How much of a sewn stroke has been pulled through by time t (0..1). */
    const sewn = (it: Item, t: number) => {
      const local = t - it.start;
      if (local <= 0) return 0;
      if (local >= it.dur) return it.endP;
      const at = local / it.stroke;
      const i = Math.min(it.bites.length - 1, Math.floor(at));
      const u = at - i;
      const bt = it.bites[i];
      const from = PASS - 0.1; // the thread starts to be drawn through just before the pull
      if (u <= from) return bt.a / it.len;
      if (u >= PULL) return bt.b / it.len;
      return (bt.a + (bt.b - bt.a) * easeInOut((u - from) / (PULL - from))) / it.len;
    };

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
    type Beat = { pose: Pose; cut: [number, number] | null; anchor: Pt | null; slack: number };

    /** The needle's pose `u` of the way through stitch-stroke `i` of a sewn stroke. */
    const beat = (it: Item, i: number, u: number): Beat => {
      const bt = it.bites[i];
      const next = it.bites[i + 1];

      if (u < DIVE) {
        const touch: Pose = { x: bt.E.x, y: bt.E.y, ang: bt.ang, th: TH_IN, z: 0 };
        return { pose: mix(bt.hover, touch, (u / DIVE) ** 2), cut: null, anchor: bt.A, slack: 1 };
      }

      if (u < PASS) {
        // q = how far the tip has travelled past the entry point, under the cloth and beyond
        const q = ((u - DIVE) / (PASS - DIVE)) * (bt.h + OUT * L);
        let th: number;
        let z: number;
        if (q <= bt.h) {
          th = TH_IN * (1 - q / bt.h); // tip down, levelling off
          z = -q * Math.tan(th);
        } else {
          th = -TH_OUT * Math.min(1, (q - bt.h) / (OUT * L)); // tip coming up out of the cloth
          z = (q - bt.h) * Math.tan(-th);
        }
        const c = Math.cos(th);
        return {
          pose: { x: bt.E.x + bt.fx * q, y: bt.E.y + bt.fy * q, ang: bt.ang, th, z },
          cut: [Math.max(0, (q - bt.h) / c), q / c],
          anchor: q - EYE * scale * c < 0 ? bt.A : null, // the eye has not gone under yet
          slack: 1,
        };
      }

      if (u < PULL) {
        const p = easeOut((u - PASS) / (PULL - PASS));
        const q = bt.h + L * (OUT + (REACH - OUT) * p);
        const th = -(TH_OUT + (TH_UP - TH_OUT) * p);
        const low = OUT * Math.tan(TH_OUT);
        const z = L * (low + (HIGH - low) * p);
        const c = Math.cos(th);
        const from = (q - bt.h) / c;
        return {
          pose: { x: bt.E.x + bt.fx * q, y: bt.E.y + bt.fy * q, ang: bt.ang, th, z },
          cut: from < L ? [from, q / c] : null,
          anchor: q - EYE * scale * c > bt.h ? bt.X : null, // the eye is out the far side
          slack: 0.3 * (1 - p),
        };
      }

      const p = easeInOut((u - PULL) / (1 - PULL));
      const to = next ? next.hover : { ...bt.apex, z: bt.apex.z + 0.12 * L };
      const pose = mix(bt.apex, to, p);
      pose.z += 0.12 * L * Math.sin(Math.PI * p);
      return { pose, cut: null, anchor: bt.X, slack: next ? p : 0.4 * p };
    };

    let si = 0;
    let prevEye: Pt | null = null;
    let sway = 0;

    const moveNeedle = (t: number) => {
      if (!shown || !body || !shadow || !tipClip || !tailClip || !thread || !tail || !lastSew) return;
      while (si < sews.length - 1 && t >= sews[si].start + sews[si].dur) si++;
      const cur = sews[si];
      const prev = si > 0 ? sews[si - 1] : null;
      let alpha = 1;
      let now: Beat;

      if (t < cur.start) {
        const first = cur.bites[0].hover;
        if (!prev) {
          // coming down out of the air at the very start
          const u = clamp01((t - (cur.start - INTRO)) / INTRO);
          now = { pose: { ...first, z: first.z + (1 - easeOut(u)) * L * 1.3 }, cut: null, anchor: null, slack: 1 };
          alpha = u;
        } else {
          // carried across to the next stroke
          const u = easeInOut(clamp01((t - (cur.start - cur.hop)) / (cur.hop || 1)));
          const from = prev.bites[prev.bites.length - 1].apex;
          const pose = mix({ ...from, z: from.z + 0.12 * L }, first, u);
          pose.z += 0.4 * L * Math.sin(Math.PI * u);
          now = { pose, cut: null, anchor: null, slack: 1 };
        }
      } else if (t < cur.start + cur.dur) {
        const at = (t - cur.start) / cur.stroke;
        const i = Math.min(cur.bites.length - 1, Math.floor(at));
        now = beat(cur, i, Math.min(0.9999, at - i));
      } else if (park) {
        now = beat(cur, cur.bites.length - 1, cur.hold);
      } else {
        // finished: lift away and fade
        const v = clamp01((t - needleEnd) / OUTRO);
        const top = cur.bites[cur.bites.length - 1].apex;
        now = {
          pose: { ...top, z: top.z + L * (0.12 + 1.2 * easeInOut(v)) },
          cut: null,
          anchor: v < 0.25 ? cur.bites[cur.bites.length - 1].X : null,
          slack: 0.4,
        };
        alpha = 1 - v;
      }

      // Project the pose: a point `d` along the needle from its tip sits behind the tip on
      // the cloth and `z` above it; height is drawn up the screen, its shadow down and right.
      const { pose, cut } = now;
      const c = Math.cos(pose.th);
      const ux = Math.cos(pose.ang);
      const uy = Math.sin(pose.ang);
      const endX = pose.x - ux * L * c;
      const endY = pose.y - uy * L * c;
      const zEnd = pose.z + L * Math.sin(pose.th);
      const place = (el: SVGGElement, x0: number, y0: number, x1: number, y1: number, width: number) => {
        const vx = (x1 - x0) / LEN;
        const vy = (y1 - y0) / LEN;
        const mag = Math.hypot(vx, vy) || 1e-6;
        el.setAttribute(
          'transform',
          `matrix(${vx.toFixed(4)} ${vy.toFixed(4)} ${((-vy / mag) * width).toFixed(4)} ${((vx / mag) * width).toFixed(4)} ${x0.toFixed(2)} ${y0.toFixed(2)})`,
        );
        return { x: x0 + vx * EYE, y: y0 + vy * EYE };
      };
      const height = clamp01((Math.max(0, pose.z) + Math.max(0, zEnd)) / (2 * L));
      const eye = place(body, pose.x, pose.y - RISE * pose.z, endX, endY - RISE * zEnd, scale * (1 + 0.25 * height));
      const zs = Math.max(0, pose.z);
      const ze = Math.max(0, zEnd);
      place(shadow, pose.x + SHADOW_X * zs, pose.y + SHADOW_Y * zs, endX + SHADOW_X * ze, endY + SHADOW_Y * ze, scale * 1.15);
      shadow.style.opacity = String(0.5 - 0.3 * height);

      // Hide the part of the needle that is under the cloth.
      if (cut) {
        tipClip.setAttribute('width', String(Math.max(0, cut[0] / scale + 3)));
        tailClip.setAttribute('x', String(cut[1] / scale));
        tailClip.setAttribute('width', String(Math.max(0, LEN + 4 - cut[1] / scale)));
      } else {
        tipClip.setAttribute('width', String(LEN + 8));
        tailClip.setAttribute('width', '0');
      }

      // Thread: from where it last came out of the cloth up to the eye. Slack hangs, taut is straight.
      if (prevEye) sway += ((prevEye.x - eye.x) * 1.6 - sway) * 0.12;
      sway = Math.max(-9 * scale, Math.min(9 * scale, sway));
      prevEye = eye;
      const from = now.anchor;
      if (from) {
        const gap = Math.hypot(eye.x - from.x, eye.y - from.y);
        const mx = (eye.x + from.x) / 2 + sway * now.slack;
        const my = (eye.y + from.y) / 2 + now.slack * (gap * 0.3 + 3 * scale);
        thread.setAttribute('d', `M${from.x.toFixed(2)},${from.y.toFixed(2)} Q${mx.toFixed(2)},${my.toFixed(2)} ${eye.x.toFixed(2)},${eye.y.toFixed(2)}`);
        tail.setAttribute(
          'd',
          `M${eye.x.toFixed(2)},${eye.y.toFixed(2)} q${(3 * scale + sway).toFixed(2)},${(6 * scale).toFixed(2)} ${(1.2 * scale + sway * 1.7).toFixed(2)},${(13 * scale).toFixed(2)}`,
        );
        thread.setAttribute('stroke', cur.color);
        tail.setAttribute('stroke', cur.color);
      }
      thread.style.opacity = from ? '1' : '0';
      tail.style.opacity = from ? '1' : '0';
      layer.style.opacity = String(alpha);
    };

    // ── 4. Run ──────────────────────────────────────────────────────────────────────────
    let raf = 0;
    let t0 = 0;

    const frame = (now: number) => {
      const t = now - t0;
      for (const it of items) apply(it, it.kind === 'sew' ? sewn(it, t) : clamp01((t - it.start) / it.dur));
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
            {/* what is left of the needle once the part under the cloth is cut away:
                everything from the tip back to the first rect's edge, and from the second on */}
            <clipPath id={clipId}>
              <rect ref={tipClipRef} x="-3" y="-6" width={LEN + 8} height="12" />
              <rect ref={tailClipRef} x="0" y="-6" width="0" height="12" />
            </clipPath>
            <g ref={shadowRef} className="sewn-needle-shadow" clipPath={`url(#${clipId})`}>
              <path d={NEEDLE} fill="#000" />
            </g>
            <path ref={threadRef} strokeWidth={1.5 * size} />
            <path ref={tailRef} strokeWidth={1.5 * size} />
            <g ref={bodyRef} clipPath={`url(#${clipId})`}>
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
