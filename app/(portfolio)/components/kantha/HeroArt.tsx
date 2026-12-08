import { T, lotusPetal, polar, r2, ring, scallops, stitch } from './geom';
import { Bud, Flower, Frond } from './Krishnachura';

/**
 * The hero embroidery: a krishnachura bough reaching in from the top right, over a lotus
 * medallion that frames the portrait. Coordinates are in a 1000 x 820 box; the portrait sits in
 * the circle at HERO.cx/cy/r (page.tsx lines the photo up with it using percentages).
 *
 * Order of work: the medallion's rings and lotus petals draw themselves while the needle
 * sews the bough, stitch-stroke by stitch-stroke, and the flowers and leaves open behind it.
 */

export const HERO = { w: 1000, h: 820, cx: 520, cy: 525, r: 138 };

const MAIN = 'M1012,22 C905,22 800,70 690,74 C565,78 470,66 362,108 C292,135 222,186 126,192';
/** Roughly how far along the main bough the needle is when it passes x. */
const along = (x: number) => r2(Math.min(1, Math.max(0, (1012 - x) / 886)));
// when the medallion's outer ring starts drawing itself, and for how long (ms)
const RING_AT = 2200;
const RING_FOR = 2800;

export default function HeroArt() {
  const { cx, cy, r: R } = HERO;
  const N = 16;
  const step = 360 / N;
  const front = lotusPetal(cx, cy, R + 15, R + 63, 23);
  const back = lotusPetal(cx, cy, R + 18, R + 76, 22);
  const DOTS = 32;

  return (
    <>
      {/* ── Lotus medallion ─────────────────────────────────────────────────────────── */}
      <path d={ring(cx, cy, R + 7)} stroke={T.cream} strokeWidth="1.9" strokeDasharray={stitch(11, 7, 1)} data-grow="" data-delay="150" data-dur="1500" />
      {Array.from({ length: N }, (_, i) => (
        <g key={`b${i}`} transform={`rotate(${r2((i + 0.5) * step)} ${cx} ${cy})`}>
          <path d={back} fill="url(#satin-plum)" data-fill="" data-delay={700 + i * 70} />
          <path d={back} stroke={T.pink} strokeWidth="1.2" strokeDasharray="4 2" data-grow="" data-delay={620 + i * 70} data-dur="420" />
        </g>
      ))}
      {Array.from({ length: N }, (_, i) => (
        <g key={`f${i}`} transform={`rotate(${r2(i * step)} ${cx} ${cy})`}>
          <path d={front} fill="url(#satin-red)" data-fill="" data-delay={420 + i * 70} />
          <path d={front} stroke={T.marigold} strokeWidth="1.3" strokeDasharray="4.4 2" data-grow="" data-delay={340 + i * 70} data-dur="420" />
          <path d={`M${cx},${cy - R - 24} V${cy - R - 52}`} stroke={T.gold} strokeWidth="1.1" strokeDasharray="3 2.2" data-grow="" data-delay={560 + i * 70} data-dur="260" />
        </g>
      ))}
      <path d={ring(cx, cy, R + 86)} stroke={T.marigold} strokeWidth="1.8" strokeDasharray={stitch(12, 7, 2)} data-grow="" data-delay="1500" data-dur="1500" />

      {/* scalloped outer ring, with a dot dropping into each scallop as it passes */}
      <path d={scallops(cx, cy, R + 95, 32, 13)} stroke={T.teal} strokeWidth="1.9" strokeDasharray={stitch(6.5, 3.6, 9)} data-grow="" data-delay={RING_AT} data-dur={RING_FOR} />
      {Array.from({ length: DOTS }, (_, i) => {
        const [dx, dy] = polar(cx, cy, R + 112, -90 + (i + 0.5) * (360 / DOTS));
        return <circle key={`d${i}`} cx={dx} cy={dy} r="2.5" fill={i % 2 ? T.gold : T.flame} data-fill="" data-delay={Math.round(RING_AT + RING_FOR * (1 - (1 - (i + 0.5) / DOTS) ** (1 / 3)))} data-dur="320" />;
      })}

      {/* ── Krishnachura bough ──────────────────────────────────────────────────────── */}
      <path d={MAIN} stroke={T.wood} strokeWidth="3.2" strokeDasharray={stitch(11, 3.4, 3)} data-sew="" data-speed="1.5" />
      <path d="M1012,27 C905,28 800,76 690,80 C565,84 470,72 362,113" stroke={T.bark} strokeWidth="1.2" strokeDasharray="5 4" data-grow="" data-at="0.05" data-dur="1800" />

      <Frond x={1002} y={36} rot={66} len={124} pairs={10} tone={1} at={0.01} />
      <Frond x={950} y={24} rot={104} len={150} pairs={11} at={along(950)} />
      <Frond x={806} y={54} rot={-150} len={122} pairs={10} bend={-1} tone={1} at={along(806)} />
      <Frond x={708} y={74} rot={82} len={140} pairs={11} at={along(708)} />
      <Frond x={552} y={76} rot={-160} len={124} pairs={10} bend={-1} at={along(552)} />
      <Frond x={478} y={77} rot={98} len={112} pairs={9} tone={1} at={along(478)} />
      <Frond x={332} y={121} rot={74} len={124} pairs={10} bend={-1} at={along(332)} />
      <Frond x={216} y={171} rot={-126} len={112} pairs={9} tone={1} at={along(216)} />

      <Flower x={964} y={72} s={1.35} rot={22} at={along(964)} delay={120} />
      <Flower x={486} y={42} s={1.3} rot={-30} at={along(486)} delay={120} />
      <Bud x={596} y={76} rot={-22} s={1.2} at={along(596)} />
      <Bud x={896} y={32} rot={160} s={1.2} open at={along(896)} />
      <Bud x={300} y={132} rot={-150} s={1.1} at={along(300)} />

      {/* the tip of the bough */}
      <Bud x={150} y={190} rot={-36} s={1.2} at={0.98} />
      <Bud x={136} y={192} rot={-96} s={1.1} open at={0.99} />
      <Flower x={56} y={150} s={1.12} rot={-70} at={0.99} delay={160} />
      <Flower x={164} y={136} s={1.3} rot={40} at={0.96} delay={80} />
      <Flower x={102} y={212} s={1.7} rot={-14} at={1} delay={40} />

      {/* sprig 1: droops on the right */}
      <path d="M850,47 C852,92 874,136 846,186" stroke={T.wood} strokeWidth="2.6" strokeDasharray={stitch(9, 3, 4)} data-sew="" />
      <Frond x={854} y={96} rot={10} len={112} pairs={9} tone={1} at={0.35} />
      <Frond x={866} y={140} rot={166} len={96} pairs={8} bend={-1} at={0.7} />
      <Bud x={858} y={160} rot={64} s={1.2} at={0.85} />
      <Flower x={902} y={172} s={1.2} rot={62} at={0.92} delay={60} />
      <Flower x={794} y={170} s={1.15} rot={-48} at={0.96} delay={120} />
      <Flower x={848} y={218} s={1.6} rot={10} at={1} delay={40} />

      {/* sprig 2: leans toward the portrait */}
      <path d="M642,76 C630,116 602,146 566,158" stroke={T.wood} strokeWidth="2.4" strokeDasharray={stitch(9, 3, 5)} data-sew="" />
      <Frond x={628} y={118} rot={30} len={92} pairs={8} at={0.5} />
      <Bud x={596} y={148} rot={-150} s={1.2} open at={0.8} />
      <Flower x={622} y={190} s={1.1} rot={80} at={0.94} delay={100} />
      <Flower x={550} y={176} s={1.45} rot={-24} at={1} delay={40} />

      {/* sprig 3: reaches up and left */}
      <path d="M412,92 C386,64 348,50 302,42" stroke={T.wood} strokeWidth="2.4" strokeDasharray={stitch(9, 3, 6)} data-sew="" />
      <Frond x={378} y={62} rot={-74} len={80} pairs={7} tone={1} at={0.45} />
      <Bud x={340} y={48} rot={-170} s={1.2} at={0.8} />
      <Flower x={284} y={48} s={1.4} rot={-60} at={1} delay={40} />

      {/* sprig 4: drops at the far left */}
      <path d="M262,150 C258,184 240,214 206,238" stroke={T.wood} strokeWidth="2.4" strokeDasharray={stitch(9, 3, 7)} data-sew="" />
      <Frond x={256} y={188} rot={24} len={88} pairs={8} at={0.5} />
      <Flower x={196} y={260} s={1.5} rot={30} at={1} delay={40} />

      {/* sprig 5: up toward the top edge */}
      <path d="M750,71 C744,46 726,30 700,16" stroke={T.wood} strokeWidth="2.2" strokeDasharray={stitch(8, 3, 8)} data-sew="" />
      <Flower x={688} y={22} s={1.25} rot={-40} at={1} delay={40} />

    </>
  );
}
