import type { CSSProperties } from 'react';
import { T, period, polar, r2, rng, stitch, wave } from './geom';

/**
 * River frieze, 1600 x 460: a pal-tola nouka (sailing country boat) with a patchwork sail and a
 * bamboo chhoi, smaller boats near the far bank, palms and a hut, a kantha sun, ilish in the
 * water and shapla (water lilies) in the foreground.
 *
 * The needle sews the big boat (hull, mast, sail). Everything else draws itself around it.
 * Classes starting "amb-" are the slow ambient movements that globals.css starts once the
 * sewing is done.
 */

export const RIVER = { w: 1600, h: 460 };

const WATER: [y: number, color: string, amp: number, wl: number, opacity: number][] = [
  [248, T.sky, 4, 44, 0.9],
  [274, T.indigo, 5, 56, 0.95],
  [302, T.teal, 5.5, 50, 0.9],
  [334, T.sky, 6, 64, 0.85],
  [368, T.indigo, 6.5, 58, 0.85],
  [404, T.teal, 7, 70, 0.75],
  [440, T.sky, 7, 62, 0.65],
];

/** How far the water's stitches travel per loop: a whole number of pattern repeats (no jump). */
const flow = (dash: string) => ({ '--flow': -r2(period(dash) * Math.round(240 / period(dash))) }) as CSSProperties;

function Palm({ x, y, h, lean = 0, delay = 0 }: { x: number; y: number; h: number; lean?: number; delay?: number }) {
  const tx = x + lean;
  const ty = y - h;
  const fronds: [number, number, number, number][] = [
    [-26, -16, -50, 6],
    [-16, -32, -40, -30],
    [-2, -34, -8, -48],
    [12, -34, 30, -42],
    [26, -18, 48, -4],
    [22, -2, 40, 24],
    [-22, -2, -38, 26],
  ];
  return (
    <g>
      <path d={`M${x},${y} C${x - lean * 0.4},${r2(y - h * 0.4)} ${r2(tx + lean * 0.5)},${r2(y - h * 0.7)} ${tx},${ty}`} stroke={T.wood} strokeWidth="2.6" strokeDasharray="5 2.2" data-grow="" data-delay={delay} data-dur="700" />
      {fronds.map(([cx, cy, ex, ey], i) => (
        <path key={i} d={`M${tx},${ty} q${cx},${cy} ${ex},${ey}`} stroke={i % 2 ? T.moss : T.leaf} strokeWidth="5" strokeLinecap="butt" strokeDasharray="1.6 1.5" data-grow="" data-delay={delay + 600 + i * 70} data-dur="420" />
      ))}
      <g data-fill="" data-delay={delay + 1100}>
        <circle cx={tx - 4} cy={ty + 4} r="2.6" fill={T.orange} />
        <circle cx={tx + 3} cy={ty + 5} r="2.6" fill={T.marigold} />
      </g>
    </g>
  );
}

function Hut({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-34,0 V-26 H34 V0" fill="url(#satin-wood)" data-fill="" data-delay={delay + 300} />
      <path d="M-46,-24 L0,-58 L46,-24 Z" fill="url(#satin-marigold)" data-fill="" data-delay={delay + 500} />
      <path d="M-46,-24 L0,-58 L46,-24 Z" stroke={T.cream} strokeWidth="1.4" strokeDasharray="5 3" data-grow="" data-delay={delay} data-dur="600" />
      <path d="M-34,-24 V0 M34,-24 V0 M-8,0 V-18 H8 V0" stroke={T.cream} strokeWidth="1.2" strokeDasharray="4 2.6" data-grow="" data-delay={delay + 300} data-dur="500" />
      <path d="M-30,-34 H30 M-18,-44 H18" stroke={T.bark} strokeWidth="1" strokeDasharray="3 3" data-grow="" data-delay={delay + 600} data-dur="400" />
    </g>
  );
}

/** A small boat near the horizon. Its nose points right; flip = -1 turns it round. */
function Dinghy({ x, y, s = 1, flip = 1, sail = false, delay = 0, drift }: { x: number; y: number; s?: number; flip?: 1 | -1; sail?: boolean; delay?: number; drift: string }) {
  return (
    <g className={drift}>
      <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
        <path d="M-58,-8 C-36,8 -12,12 8,12 C34,12 50,2 62,-14 C50,18 28,26 6,26 C-18,26 -44,20 -58,-8Z" fill="url(#satin-bark)" data-fill="" data-delay={delay + 350} />
        <path d="M-58,-8 C-36,8 -12,12 8,12 C34,12 50,2 62,-14 C50,18 28,26 6,26 C-18,26 -44,20 -58,-8Z" stroke={T.marigold} strokeWidth="1.8" strokeDasharray="5 2.6" data-grow="" data-delay={delay} data-dur="700" />
        {sail ? (
          <>
            <path d="M6,12 V-78" stroke={T.wood} strokeWidth="2.4" data-grow="" data-delay={delay + 500} data-dur="400" />
            <path d="M10,-74 C40,-56 44,-24 12,2 Z" fill="url(#satin-cream)" data-fill="" data-delay={delay + 800} />
            <path d="M2,-70 C-22,-52 -24,-26 2,-6 Z" fill="url(#satin-flame)" data-fill="" data-delay={delay + 900} />
          </>
        ) : (
          <>
            <path d="M-26,10 C-26,-16 14,-16 14,11" fill="url(#satin-marigold)" stroke={T.bark} strokeWidth="1.2" data-fill="" data-delay={delay + 600} />
            <g data-fill="" data-delay={delay + 800}>
              <circle cx="36" cy="-16" r="5" fill={T.bark} />
              <path d="M31,-10 L41,-10 L43,8 L29,8Z" fill="url(#satin-cream)" />
            </g>
            <path d="M48,-28 L24,34" stroke={T.wood} strokeWidth="1.8" data-grow="" data-delay={delay + 900} data-dur="300" />
          </>
        )}
      </g>
    </g>
  );
}

/** Ilish, more or less: a silver fish with stitched scales. */
function Fish({ x, y, s = 1, flip = 1, delay = 0, cls }: { x: number; y: number; s?: number; flip?: 1 | -1; delay?: number; cls: string }) {
  return (
    <g className={cls}>
      <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
        <g data-fill="" data-delay={delay + 250}>
          <path d="M-30,0 C-16,-15 14,-15 30,-2 C14,13 -16,15 -30,0Z" fill="url(#satin-sky)" />
          <path d="M-28,0 L-46,-12 L-41,0 L-46,12Z" fill="url(#satin-pink)" />
          <path d="M-4,-11 L4,-19 L12,-10Z M-2,11 L6,18 L10,10Z" fill="url(#satin-pink)" />
        </g>
        <path d="M-30,0 C-16,-15 14,-15 30,-2 C14,13 -16,15 -30,0Z" stroke={T.cream} strokeWidth="1.4" strokeDasharray="4 2" data-grow="" data-delay={delay} data-dur="500" />
        <path d="M-16,-7 q6,7 0,14 M-6,-9 q7,9 0,18 M5,-9 q6,8 0,16" stroke={T.cream} strokeWidth="1" strokeDasharray="2.4 1.8" data-grow="" data-delay={delay + 400} data-dur="400" />
        <g data-fill="" data-delay={delay + 600}>
          <circle cx="19" cy="-3.5" r="2.4" fill={T.ink} stroke={T.cream} strokeWidth="0.9" />
        </g>
      </g>
    </g>
  );
}

/** Shapla: a water lily with its round, notched leaves. */
function Shapla({ x, y, s = 1, delay = 0, pink = true }: { x: number; y: number; s?: number; delay?: number; pink?: boolean }) {
  const petals = [-66, -44, -22, 0, 22, 44, 66];
  return (
    <g className="amb-bob">
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <g data-fill="" data-delay={delay}>
          <path d="M-70,14 C-70,2 -34,-2 -20,6 L-44,14 L-18,18 C-34,28 -70,26 -70,14Z" fill="url(#satin-forest)" stroke={T.leaf} strokeWidth="1.1" />
          <path d="M22,20 C22,8 60,6 74,14 L50,20 L76,24 C60,32 22,32 22,20Z" fill="url(#satin-leaf)" stroke={T.moss} strokeWidth="1.1" />
        </g>
        {petals.map((a, i) => (
          <g key={i} transform={`rotate(${a} 0 10)`}>
            <path d="M0,10 C-9,-4 -7,-22 0,-32 C7,-22 9,-4 0,10Z" fill={i % 2 ? 'url(#satin-cream)' : pink ? 'url(#satin-pink)' : 'url(#satin-cream)'} data-fill="" data-delay={delay + 300 + Math.abs(a) * 5} />
            <path d="M0,10 C-9,-4 -7,-22 0,-32 C7,-22 9,-4 0,10Z" stroke={pink ? T.pink : T.gold} strokeWidth="1" strokeDasharray="3 1.6" data-grow="" data-delay={delay + 200 + Math.abs(a) * 5} data-dur="380" />
          </g>
        ))}
        <circle cx="0" cy="6" r="4.5" fill={T.gold} data-fill="" data-delay={delay + 800} />
      </g>
    </g>
  );
}

export default function RiverScene() {
  // the sun's inner spiral
  let spiral = '';
  for (let i = 0; i <= 60; i++) {
    const [x, y] = polar(1130, 122, 2 + i * 0.4, i * 16);
    spiral += `${i ? ' L' : 'M'}${x},${y}`;
  }
  const rand = rng(41);
  const glints = Array.from({ length: 16 }, () => [r2(1076 + rand() * 108), r2(252 + rand() * 120), r2(8 + rand() * 12)] as const);

  return (
    <>
      {/* ── Sky ─────────────────────────────────────────────────────────────────────── */}
      <g className="amb-sun">
        <circle cx="1130" cy="122" r="27" fill="url(#satin-marigold)" data-fill="" data-delay="200" data-dur="900" />
        <path d={spiral} stroke={T.red} strokeWidth="1.4" strokeDasharray="3.4 2.2" data-grow="" data-delay="500" data-dur="1400" />
        <circle cx="1130" cy="122" r="35" stroke={T.flame} strokeWidth="1.8" strokeDasharray={stitch(6, 3.6, 21)} data-grow="" data-delay="300" data-dur="1100" />
        {Array.from({ length: 16 }, (_, i) => {
          const a = i * 22.5;
          const [x0, y0] = polar(1130, 122, 43, a - 6.5);
          const [x1, y1] = polar(1130, 122, i % 2 ? 58 : 66, a);
          const [x2, y2] = polar(1130, 122, 43, a + 6.5);
          return <path key={i} d={`M${x0},${y0} L${x1},${y1} L${x2},${y2}`} stroke={i % 2 ? T.gold : T.red} strokeWidth="1.6" strokeDasharray="4 2.2" data-grow="" data-delay={900 + i * 50} data-dur="300" />;
        })}
      </g>
      <g className="amb-cloud">
        <path d="M250,96 q8,-18 28,-8 q8,-20 32,-8 q16,-14 32,2 q18,-2 20,14 H244 q-8,-10 6,-14Z" stroke={T.cream} strokeWidth="1.3" strokeDasharray="5 3.4" opacity="0.6" data-grow="" data-delay="500" data-dur="1200" />
      </g>
      <g className="amb-cloud amb-cloud-b">
        <path d="M1368,64 q8,-16 26,-7 q10,-18 30,-6 q14,-10 26,4 q16,0 16,12 H1362 q-6,-9 6,-13Z" stroke={T.cream} strokeWidth="1.3" strokeDasharray="5 3.4" opacity="0.5" data-grow="" data-delay="900" data-dur="1200" />
      </g>
      <path d="M930,84 q7,-9 14,0 q7,-9 14,0 M972,58 q6,-8 12,0 q6,-8 12,0 M1010,98 q5,-7 10,0 q5,-7 10,0 M716,70 q6,-8 12,0 q6,-8 12,0 M560,112 q5,-7 10,0 q5,-7 10,0" stroke={T.cream} strokeWidth="1.5" opacity="0.8" data-grow="" data-delay="1400" data-dur="900" className="amb-birds" />

      {/* ── Far banks ───────────────────────────────────────────────────────────────── */}
      <path d="M-10,226 C110,204 250,212 372,222 C440,228 506,236 572,240 L-10,240Z" fill="url(#satin-forest)" opacity="0.55" data-fill="" data-delay="300" />
      <path d="M-10,226 C110,204 250,212 372,222 C440,228 506,236 572,240" stroke={T.leaf} strokeWidth="1.8" strokeDasharray={stitch(7, 4, 22)} data-grow="" data-delay="100" data-dur="1300" />
      <path d="M1040,240 C1150,228 1270,216 1392,214 C1474,212 1552,218 1610,222 L1610,240Z" fill="url(#satin-forest)" opacity="0.55" data-fill="" data-delay="500" />
      <path d="M1040,240 C1150,228 1270,216 1392,214 C1474,212 1552,218 1610,222" stroke={T.leaf} strokeWidth="1.8" strokeDasharray={stitch(7, 4, 23)} data-grow="" data-delay="300" data-dur="1300" />
      <Palm x={96} y={214} h={96} lean={-8} delay={500} />
      <Palm x={168} y={210} h={70} lean={10} delay={700} />
      <Hut x={286} y={216} delay={800} />
      <Palm x={398} y={222} h={84} lean={6} delay={1000} />
      <Palm x={1298} y={216} h={78} lean={-10} delay={900} />
      <Hut x={1420} y={214} delay={1100} />
      <Palm x={1514} y={214} h={100} lean={8} delay={1200} />

      {/* ── Water ───────────────────────────────────────────────────────────────────── */}
      {WATER.map(([y, color, amp, wl, opacity], i) => {
        const dash = stitch(7 + i * 0.8, 4.4 + i * 0.4, 30 + i);
        return (
          <path key={y} d={wave(-80, 1680, y, amp, wl)} stroke={color} strokeWidth={r2(1.6 + i * 0.12)} strokeDasharray={dash} opacity={opacity} className={`amb-flow amb-flow-${i % 3}`} style={flow(dash)} data-grow="" data-delay={200 + i * 180} data-dur="2400" />
        );
      })}
      <g className="amb-glint" data-fill="" data-delay="1600">
        {glints.map(([x, y, w], i) => (
          <path key={i} d={`M${x},${y} h${w}`} stroke={i % 2 ? T.gold : T.marigold} strokeWidth="1.8" />
        ))}
      </g>

      <Dinghy x={452} y={252} s={0.5} drift="amb-drift-a" delay={1300} />
      <Dinghy x={1236} y={250} s={0.46} flip={-1} sail drift="amb-drift-b" delay={1600} />

      {/* ── Foreground ──────────────────────────────────────────────────────────────── */}
      <Fish x={560} y={404} s={1.05} cls="amb-swim-a" delay={300} />
      <Fish x={1010} y={388} s={0.9} flip={-1} cls="amb-swim-b" delay={500} />
      <Fish x={1262} y={426} s={0.8} cls="amb-swim-a" delay={700} />
      <Fish x={310} y={382} s={0.7} flip={-1} cls="amb-swim-b" delay={900} />
      <Shapla x={150} y={420} s={1.1} delay={500} />
      <Shapla x={742} y={436} s={0.8} delay={700} pink={false} />
      <Shapla x={1448} y={416} s={1.15} delay={900} />

      {/* ── The pal-tola nouka ──────────────────────────────────────────────────────── */}
      <g className="amb-boat">
        <g transform="translate(815 300) scale(1.15) translate(-815 -300)">
          {/* steering oar goes behind the hull */}
          <path d="M704,204 L622,326" stroke={T.wood} strokeWidth="2.6" strokeDasharray="9 2.4" data-grow="" data-next="" data-at="0.2" data-dur="500" />
          <path d="M630,312 L612,340 L622,344 L638,318Z" fill="url(#satin-wood)" data-fill="" data-next="" data-at="0.3" />

          <path d="M644,258 C700,292 760,298 820,298 C890,298 940,280 986,244 C956,300 900,338 820,338 C760,338 690,330 644,258Z" fill="url(#satin-bark)" data-fill="" data-next="" data-at="0.55" data-dur="900" />
          <path d="M644,258 C700,292 760,298 820,298 C890,298 940,280 986,244 C956,300 900,338 820,338 C760,338 690,330 644,258Z" stroke={T.marigold} strokeWidth="2.6" strokeDasharray={stitch(8, 3.4, 24)} data-sew="" data-speed="1.7" />
          <path d="M662,282 C712,312 768,318 822,318 C894,318 942,294 970,264" stroke={T.wood} strokeWidth="1.3" strokeDasharray="6 3.4" data-grow="" data-at="0.7" data-dur="700" />
          <path d="M676,300 C720,324 772,329 822,329 C884,329 928,310 954,286" stroke={T.wood} strokeWidth="1.1" strokeDasharray="5 4" opacity="0.8" data-grow="" data-at="0.8" data-dur="700" />
          <g data-fill="" data-at="1">
            <circle cx="952" cy="270" r="5.5" fill={T.cream} />
            <circle cx="953" cy="270" r="2.4" fill={T.ink} />
            {[690, 706, 722, 884, 900, 916].map((x, i) => (
              <path key={x} d={`M${x},${i < 3 ? 290 + i * 2.5 : 296 - (i - 3) * 4} l5,8 l5,-8Z`} fill={i % 2 ? T.red : T.cream} />
            ))}
          </g>

          {/* chhoi, the woven bamboo hood */}
          <path d="M700,297 C700,244 804,244 804,298Z" fill="url(#satin-marigold)" data-fill="" data-at="0.9" />
          <path d="M700,297 C700,244 804,244 804,298" stroke={T.cream} strokeWidth="1.6" strokeDasharray="5 2.6" data-grow="" data-at="0.75" data-dur="600" />
          <path d="M726,263 V297 M752,257 V297 M778,263 V297 M708,280 H797 M716,268 H788" stroke={T.bark} strokeWidth="1.1" strokeDasharray="3 2.4" data-grow="" data-at="1" data-dur="600" />

          {/* mast, yard and the patchwork sail */}
          <path d="M850,298 L850,78" stroke={T.wood} strokeWidth="3.4" strokeDasharray={stitch(10, 2.6, 25)} data-sew="" data-speed="1.5" />
          <path d="M850,82 L982,246 M850,82 L650,258" stroke={T.cream} strokeWidth="0.9" strokeDasharray="7 5" opacity="0.6" data-grow="" data-at="1" data-dur="700" />
          <g className="amb-flag">
            <path d="M850,80 L850,58 L888,68 L850,78Z" fill="url(#satin-red)" data-fill="" data-at="1" />
          </g>
          <clipPath id="river-sail">
            <path d="M790,102 L934,92 Q970,164 950,232 L808,246 Q832,174 790,102Z" />
          </clipPath>
          <g clipPath="url(#river-sail)" data-next="">
            <g transform="rotate(-4 870 170)">
              <rect x="770" y="84" width="210" height="34" fill="url(#satin-red)" data-fill="" data-at="0.35" />
              <rect x="770" y="118" width="210" height="30" fill="url(#satin-cream)" data-fill="" data-at="0.5" />
              <rect x="770" y="148" width="210" height="32" fill="url(#satin-marigold)" data-fill="" data-at="0.65" />
              <rect x="770" y="180" width="210" height="30" fill="url(#satin-teal)" data-fill="" data-at="0.8" />
              <rect x="770" y="210" width="210" height="50" fill="url(#satin-cream)" data-fill="" data-at="0.95" />
              <rect x="884" y="118" width="46" height="30" fill="url(#satin-pink)" data-fill="" data-at="1" />
              <rect x="812" y="180" width="40" height="30" fill="url(#satin-indigo)" data-fill="" data-at="1" />
              <path d="M770,118 H980 M770,148 H980 M770,180 H980 M770,210 H980 M884,118 V148 M930,118 V148 M812,180 V210 M852,180 V210" stroke={T.ink} strokeWidth="1.1" strokeDasharray="4 3" opacity="0.55" data-grow="" data-at="1" data-dur="800" />
            </g>
          </g>
          <path d="M790,102 L934,92 Q970,164 950,232 L808,246 Q832,174 790,102Z" stroke={T.white} strokeWidth="2.2" strokeDasharray={stitch(8, 3.4, 26)} data-sew="" data-speed="1.7" />
          <path d="M782,104 L942,90" stroke={T.wood} strokeWidth="3" data-grow="" data-at="0.2" data-dur="400" />

          {/* the majhi at the stern, with his steering oar */}
          <g data-fill="" data-at="1" data-delay="200">
            <path d="M668,280 L672,250 L684,250 L690,282Z" fill="url(#satin-indigo)" />
            <path d="M670,251 L667,228 L689,228 L686,251Z" fill="url(#satin-cream)" />
            <circle cx="678" cy="217" r="7.5" fill={T.wood} />
            <path d="M670,213 Q678,205 686,213" stroke={T.red} strokeWidth="3" />
            <path d="M668,231 L684,240 M688,231 L690,226" stroke={T.wood} strokeWidth="3" />
          </g>
        </g>
      </g>

      {/* water closing over the hull */}
      <path d={wave(622, 1010, 341, 5, 40)} stroke={T.sky} strokeWidth="2" strokeDasharray={stitch(8, 4, 27)} style={flow(stitch(8, 4, 27))} className="amb-flow amb-flow-1" data-grow="" data-at="0" data-delay="200" data-dur="900" />
      <path d="M572,352 q10,-6 20,0 t20,0 M1006,300 q9,-5 18,0 t18,0 t18,0" stroke={T.white} strokeWidth="1.4" strokeDasharray="4 3" opacity="0.8" data-grow="" data-at="0" data-delay="400" data-dur="600" />

    </>
  );
}
