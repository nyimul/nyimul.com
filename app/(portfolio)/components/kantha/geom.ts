/**
 * Small geometry helpers for drawing the kantha motifs.
 * Everything here is pure and deterministic, so the SVG is identical on every render.
 */

/** Thread colours. One place, so every motif pulls from the same sewing box. */
export const T = {
  red: '#E4402E',
  crimson: '#BE2A27',
  flame: '#F26A2E',
  orange: '#F4902F',
  marigold: '#F2B63C',
  gold: '#F3D15F',
  cream: '#F5E6C8',
  white: '#FFF7E6',
  leaf: '#3DAE7B',
  moss: '#8CC55C',
  forest: '#1F8160',
  teal: '#2FB5AE',
  sky: '#74A9F2',
  indigo: '#5670E6',
  navy: '#2B3A8C',
  pink: '#E65C8F',
  plum: '#A8479A',
  orchid: '#C56BD6',
  wood: '#B98554',
  bark: '#8D5E3A',
  ink: '#1A1511',
} as const;

export const r2 = (n: number) => Math.round(n * 100) / 100;
export const rad = (deg: number) => (deg * Math.PI) / 180;

export function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  return [r2(cx + r * Math.cos(rad(deg))), r2(cy + r * Math.sin(rad(deg)))];
}

/** Seeded random numbers (mulberry32), for hand-made irregularity that never changes. */
export function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A slightly uneven running-stitch dash pattern: no two stitches quite the same length. */
export function stitch(len = 6, gap = 4, seed = 1): string {
  const rand = rng(seed * 7919 + 13);
  const out: number[] = [];
  for (let i = 0; i < 4; i++) {
    out.push(r2(len * (0.84 + rand() * 0.32)), r2(gap * (0.86 + rand() * 0.28)));
  }
  return out.join(' ');
}

/** Length of one repeat of a dash pattern. */
export const period = (dash: string) => r2(dash.split(' ').reduce((sum, n) => sum + Number(n), 0));

/** A full circle as a path that starts at 12 o'clock and runs clockwise (so the needle does too). */
export function ring(cx: number, cy: number, r: number): string {
  return `M${cx},${r2(cy - r)} A${r},${r} 0 1 1 ${r2(cx - 0.01)},${r2(cy - r)}`;
}

/** A row of ripples from x0 to x1. */
export function wave(x0: number, x1: number, y: number, amp: number, wl: number): string {
  let d = `M${x0},${y}`;
  for (let x = x0; x < x1; x += wl) {
    d += ` q${r2(wl / 4)},${-amp} ${r2(wl / 2)},0 t${r2(wl / 2)},0`;
  }
  return d;
}

/** A closed ring of n outward scallops, the "dheu" (wave) border bent into a circle. */
export function scallops(cx: number, cy: number, r: number, n: number, depth: number): string {
  const step = 360 / n;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = -90 + i * step;
    const [x0, y0] = polar(cx, cy, r, a0);
    const [qx, qy] = polar(cx, cy, r + depth, a0 + step / 2);
    const [x1, y1] = polar(cx, cy, r, a0 + step);
    if (i === 0) d += `M${x0},${y0}`;
    d += ` Q${qx},${qy} ${x1},${y1}`;
  }
  return d;
}

/**
 * One lotus petal pointing straight up from (cx, cy): base at radius r0, tip at radius r1,
 * `w` is its half-width. Rotate the element to place it around the ring.
 */
export function lotusPetal(cx: number, cy: number, r0: number, r1: number, w: number): string {
  const yb = r2(cy - r0);
  const yt = r2(cy - r1);
  const ym = r2(cy - (r0 + (r1 - r0) * 0.42));
  const yn = r2(cy - (r0 + (r1 - r0) * 0.8));
  return (
    `M${cx},${yb} C${r2(cx - w * 0.9)},${yb} ${r2(cx - w * 1.25)},${ym} ${r2(cx - w * 0.55)},${yn} ` +
    `Q${r2(cx - w * 0.2)},${r2(cy - (r0 + (r1 - r0) * 0.93))} ${cx},${yt} ` +
    `Q${r2(cx + w * 0.2)},${r2(cy - (r0 + (r1 - r0) * 0.93))} ${r2(cx + w * 0.55)},${yn} ` +
    `C${r2(cx + w * 1.25)},${ym} ${r2(cx + w * 0.9)},${yb} ${cx},${yb}Z`
  );
}

/** Point and tangent angle (degrees) on a quadratic curve. */
export function quadAt(
  p0: [number, number],
  c: [number, number],
  p1: [number, number],
  t: number,
): { x: number; y: number; deg: number } {
  const u = 1 - t;
  const x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0];
  const y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1];
  const dx = 2 * u * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]);
  const dy = 2 * u * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]);
  return { x: r2(x), y: r2(y), deg: (Math.atan2(dy, dx) * 180) / Math.PI };
}
