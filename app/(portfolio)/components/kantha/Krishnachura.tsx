import { T, polar, quadAt, r2 } from './geom';

/**
 * Krishnachura (flame tree) pieces: flower, bud, feathery leaf, and a small far-away blossom.
 *
 * The flower is drawn the way it really grows: five clawed, spoon-shaped petals with crinkled
 * edges and gaps between them, four of them scarlet and one "standard" petal pale with red
 * flecks, pointed sepals showing between the claws, and ten long stamens.
 *
 * Everything is marked data-grow / data-fill so it blooms on its own behind the needle
 * (see Sewn.tsx). `at` is how far along the branch the needle is when the piece starts.
 */

type Timing = { at?: number; delay?: number };

const PETAL =
  'M0,-3 C-0.9,-6 -1.6,-9 -2,-12 C-6,-11.6 -10.5,-15 -10.6,-20 C-10.8,-23 -9.6,-25 -8.6,-26 ' +
  'C-7.6,-28.6 -5,-30 -3.4,-29.6 C-2,-31 2,-31 3.4,-29.6 C5,-30 7.6,-28.6 8.6,-26 ' +
  'C9.6,-25 10.8,-23 10.6,-20 C10.5,-15 6,-11.6 2,-12 C1.6,-9 0.9,-6 0,-3Z';
const SEPAL = 'M0,-2 C-2.6,-6 -2.4,-11 0,-15.5 C2.4,-11 2.6,-6 0,-2Z';

/** A full flower, about 62 units across at s = 1, centred on (x, y). */
export function Flower({
  x,
  y,
  s = 1,
  rot = 0,
  at,
  delay = 0,
}: { x: number; y: number; s?: number; rot?: number } & Timing) {
  const stamens: string[] = [];
  const anthers: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = -90 + 18 + i * 36;
    const reach = i % 2 ? 19 : 23;
    const [sx, sy] = polar(0, 0, 3, a);
    const [qx, qy] = polar(0, 0, reach * 0.62, a + 16);
    const [ex, ey] = polar(0, 0, reach, a + 4);
    stamens.push(`M${sx},${sy} Q${qx},${qy} ${ex},${ey}`);
    anthers.push([ex, ey]);
  }
  const veins = [1, 2, 3, 4]
    .map((i) => {
      const a = -90 + i * 72;
      const [x0, y0] = polar(0, 0, 13, a);
      const [x1, y1] = polar(0, 0, 26, a);
      return `M${x0},${y0} L${x1},${y1}`;
    })
    .join(' ');

  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} data-at={at}>
      <g data-fill="" data-delay={delay}>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={SEPAL} transform={`rotate(${36 + i * 72})`} fill="url(#satin-crimson)" stroke={T.moss} strokeWidth="0.7" />
        ))}
      </g>
      {[0, 1, 2, 3, 4].map((i) => {
        const standard = i === 0;
        return (
          <g key={i} transform={`rotate(${i * 72})`}>
            <path d={PETAL} fill={standard ? 'url(#satin-gold)' : i % 2 ? 'url(#satin-red)' : 'url(#satin-flame)'} data-fill="" data-delay={delay + 140 + i * 80} data-dur="460" />
            <path d={PETAL} stroke={standard ? T.orange : T.crimson} strokeWidth="1" strokeDasharray="3.2 1.5" data-grow="" data-delay={delay + 60 + i * 80} data-dur="420" />
          </g>
        );
      })}
      <path d={veins} stroke={T.gold} strokeWidth="0.8" strokeDasharray="2.2 1.8" opacity="0.9" data-grow="" data-delay={delay + 420} data-dur="420" />
      <path d="M0,-14 L0,-27 M-4.2,-16 L-6,-25 M4.2,-16 L6,-25" stroke={T.red} strokeWidth="1.1" strokeDasharray="1.7 2" data-grow="" data-delay={delay + 300} data-dur="360" />
      <path d={stamens.join(' ')} stroke={T.orange} strokeWidth="0.75" data-grow="" data-delay={delay + 520} data-dur="700" />
      <g data-fill="" data-delay={delay + 900} data-dur="380">
        {anthers.map(([ax, ay], i) => (
          <circle key={i} cx={ax} cy={ay} r="1.15" fill={T.gold} />
        ))}
        <circle r="2.7" fill={T.moss} stroke={T.gold} strokeWidth="0.8" />
      </g>
    </g>
  );
}

/** A closed bud on a short curved stalk. (x, y) is where the stalk leaves the branch. */
export function Bud({
  x,
  y,
  rot = 0,
  s = 1,
  open = false,
  at,
  delay = 0,
}: { x: number; y: number; rot?: number; s?: number; open?: boolean } & Timing) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} data-at={at}>
      <path d="M0,0 Q2,-9 0,-17" stroke={T.moss} strokeWidth="1.1" strokeDasharray="3 1.6" data-grow="" data-delay={delay} data-dur="260" />
      <g data-fill="" data-delay={delay + 200} data-dur="380">
        <path d="M0,-16 C-5,-19 -5.6,-26 0,-30.5 C5.6,-26 5,-19 0,-16Z" fill="url(#satin-moss)" stroke={T.forest} strokeWidth="0.7" />
        {open && <path d="M0,-30.5 C-3.4,-27 -3.4,-23 0,-20 C3.4,-23 3.4,-27 0,-30.5Z" fill="url(#satin-red)" />}
        {!open && <path d="M0,-30 L0,-22" stroke={T.red} strokeWidth="0.9" />}
      </g>
    </g>
  );
}

/**
 * A feathery, twice-divided leaf. Each side-leaf is one thick stroke cut into very short
 * dashes, which reads as a row of tiny leaflets, and each row unfurls from stem to tip.
 */
export function Frond({
  x,
  y,
  rot = 0,
  len = 110,
  pairs = 9,
  bend = 1,
  tone = 0,
  at,
  delay = 0,
}: { x: number; y: number; rot?: number; len?: number; pairs?: number; bend?: number; tone?: 0 | 1 } & Timing) {
  const p0: [number, number] = [0, 0];
  const c: [number, number] = [len * 0.5, -len * 0.14 * bend];
  const p1: [number, number] = [len, len * 0.2 * bend];
  const color = tone ? T.moss : T.leaf;
  const pinnae: { d: string; i: number }[] = [];
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + 0.5);
    const { x: px, y: py, deg } = quadAt(p0, c, p1, t);
    const reach = len * 0.3 * Math.sin(Math.PI * (0.16 + 0.78 * t)) ** 0.8;
    for (const side of [-1, 1]) {
      const [mx, my] = polar(px, py, reach * 0.55, deg + side * 70);
      const [ex, ey] = polar(px, py, reach, deg + side * 52);
      pinnae.push({ d: `M${px},${py} Q${mx},${my} ${ex},${ey}`, i });
    }
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} data-at={at}>
      <path d={`M0,0 Q${r2(c[0])},${r2(c[1])} ${r2(p1[0])},${r2(p1[1])}`} stroke={T.forest} strokeWidth="1.2" strokeDasharray="4.5 2" data-grow="" data-delay={delay} data-dur={Math.round(260 + len * 2.2)} />
      {pinnae.map(({ d, i }, n) => (
        <path key={n} d={d} stroke={color} strokeWidth={r2(len * 0.04 + 0.6)} strokeLinecap="butt" strokeDasharray="1.3 1.5" data-grow="" data-delay={delay + 80 + i * 46} data-dur="340" />
      ))}
    </g>
  );
}

/** A small five-petalled blossom for tree canopies seen from far away. */
export function Blossom({
  x,
  y,
  s = 1,
  rot = 0,
  hot = false,
  at,
  delay = 0,
}: { x: number; y: number; s?: number; rot?: number; hot?: boolean } & Timing) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} data-at={at} data-fill="" data-delay={delay} data-dur="420">
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d="M0,-1.5 C-3.6,-4 -3.8,-9 0,-11.5 C3.8,-9 3.6,-4 0,-1.5Z" transform={`rotate(${i * 72})`} fill={hot ? T.flame : T.red} />
      ))}
      <circle r="1.7" fill={T.gold} />
    </g>
  );
}

/** A loose petal, for the ones drifting down or lying on the ground. */
export const LOOSE_PETAL = PETAL;
