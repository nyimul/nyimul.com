import { T, polar, r2, rng, stitch } from './geom';
import { Blossom, Frond, LOOSE_PETAL } from './Krishnachura';

/**
 * Street frieze, 1600 x 420: a cycle rickshaw with its painted fan hood, a baby taxi, and a
 * krishnachura tree in full flower, under sagging power lines with crows on them and a faint
 * city skyline behind.
 *
 * The needle works left to right: rickshaw hood, baby taxi body, then the tree trunk, and the
 * blossoms burst out once the trunk is done. After that the two vehicles drive off and loop
 * round (globals.css, "amb-" classes).
 */

export const ROAD = { w: 1600, h: 420 };
const GROUND = 338;

function Wheel({ cx, cy, r, spokes, at, delay = 0 }: { cx: number; cy: number; r: number; spokes: number; at?: number; delay?: number }) {
  let d = '';
  for (let i = 0; i < spokes; i++) {
    const [x, y] = polar(cx, cy, r - 4, (i * 360) / spokes);
    d += `M${cx},${cy} L${x},${y} `;
  }
  const big = r > 30;
  return (
    <g data-at={at}>
      <circle cx={cx} cy={cy} r={r} stroke={T.cream} strokeWidth={big ? 2.8 : 3.6} strokeDasharray={big ? '9 2' : '7 1.6'} data-grow="" data-delay={delay} data-dur="800" />
      <circle cx={cx} cy={cy} r={r - (big ? 5.5 : 5)} stroke={T.marigold} strokeWidth="1.2" strokeDasharray="3.4 2.6" data-grow="" data-delay={delay + 200} data-dur="700" />
      <g className="amb-spin">
        <path d={d} stroke={T.cream} strokeWidth={big ? 0.9 : 1.3} opacity="0.85" data-grow="" data-delay={delay + 400} data-dur="700" />
      </g>
      <circle cx={cx} cy={cy} r={big ? 4.4 : 3.6} fill={T.marigold} data-fill="" data-delay={delay + 700} />
    </g>
  );
}

function Rickshaw() {
  // the hood is a fan: bows of equal length swinging from one pivot beside the seat
  const P: [number, number] = [62, 90];
  const bows = [155, 125, 95, 65, 38].map((deg) => polar(P[0], P[1], 72, -deg));
  const cloth = ['pink', 'sky', 'marigold', 'red'];
  const trim = [polar(P[0], P[1], 77, -155), polar(P[0], P[1], 77, -38)];
  return (
    <g className="amb-drive amb-drive-rickshaw">
      <g className="amb-jog">
        <g transform={`translate(292 ${GROUND - 170 * 1.2}) scale(1.2)`}>
          <Wheel cx={62} cy={128} r={42} spokes={14} at={0.2} />
          <Wheel cx={196} cy={130} r={40} spokes={14} at={0.6} />

          {/* the puller's far leg, then the bicycle frame */}
          <path d="M124,78 L146,102 L138,132" stroke={T.bark} strokeWidth="3.2" data-grow="" data-at="1" data-delay="500" data-dur="400" />
          <path d="M128,134 L118,76 M120,86 L172,78 M172,84 L128,134 M128,134 L62,128 M170,68 L176,92 L196,130 M170,70 L166,54" stroke={T.teal} strokeWidth="2.4" strokeDasharray={stitch(7, 2.6, 51)} data-grow="" data-at="0.7" data-dur="1100" />
          <path d="M156,53 C162,48 170,50 177,57" stroke={T.cream} strokeWidth="2.6" data-grow="" data-at="1" data-dur="300" />
          <path d="M106,75 C112,69 124,69 131,75" stroke={T.marigold} strokeWidth="4.4" data-grow="" data-at="1" data-dur="300" />
          <circle cx="128" cy="134" r="7" stroke={T.marigold} strokeWidth="1.6" strokeDasharray="3 2" data-grow="" data-at="1" data-dur="300" />

          {/* seat, armrest and footboard */}
          <g data-fill="" data-at="0.9">
            <path d="M32,88 C28,74 26,62 30,50 L41,50 C39,62 41,76 45,88Z" fill="url(#satin-red)" />
            <path d="M30,104 V88 H98 V104Z" fill="url(#satin-indigo)" />
            <path d="M34,88 V80 Q34,77 38,77 H90 Q94,77 94,80 V88Z" fill="url(#satin-red)" />
          </g>
          <path d="M30,104 V88 H98 V104Z" stroke={T.marigold} strokeWidth="1.5" strokeDasharray="5 2.6" data-grow="" data-at="0.9" data-dur="500" />
          <path d="M36,96 H94" stroke={T.gold} strokeWidth="2.6" strokeDasharray="0.1 7.2" data-grow="" data-at="1" data-dur="400" />
          <path d="M38,70 C58,62 82,64 93,75 L97,88" stroke={T.marigold} strokeWidth="2.2" strokeDasharray="6 2.4" data-grow="" data-at="1" data-dur="400" />
          <path d="M98,101 L118,105 L131,117" stroke={T.marigold} strokeWidth="2.8" strokeDasharray="7 2.4" data-grow="" data-at="1" data-dur="400" />

          {/* the hood */}
          {cloth.map((c, i) => (
            <path key={c} d={`M${P[0]},${P[1]} L${bows[i][0]},${bows[i][1]} A72,72 0 0 1 ${bows[i + 1][0]},${bows[i + 1][1]}Z`} fill={`url(#satin-${c})`} data-fill="" data-next="" data-at={r2(0.2 + i * 0.25)} />
          ))}
          <path d={`M${bows[0][0]},${bows[0][1]} A72,72 0 0 1 ${bows[4][0]},${bows[4][1]}`} stroke={T.white} strokeWidth="2.6" strokeDasharray={stitch(7, 3, 52)} data-sew="" data-speed="0.6" />
          <path d={bows.map(([x, y]) => `M${P[0]},${P[1]} L${x},${y}`).join(' ')} stroke={T.cream} strokeWidth="1.5" strokeDasharray="5 2.6" data-grow="" data-at="0.4" data-dur="900" />
          <path d={`M${trim[0][0]},${trim[0][1]} A77,77 0 0 1 ${trim[1][0]},${trim[1][1]}`} stroke={T.gold} strokeWidth="3" strokeDasharray="0.1 7.4" data-grow="" data-at="0.2" data-dur="900" />
          <g data-fill="" data-at="1">
            <circle cx={P[0]} cy={P[1]} r="4.2" fill={T.gold} />
            <circle cx={P[0]} cy={P[1]} r="1.6" fill={T.red} />
          </g>

          {/* the rickshawala */}
          <g data-fill="" data-at="1" data-delay="350">
            <path d="M112,72 L128,69 L135,84 L116,90Z" fill="url(#satin-teal)" />
            <path d="M114,73 L127,70 L152,39 L139,34Z" fill="url(#satin-cream)" />
            <circle cx="153" cy="27" r="8.5" fill={T.wood} />
            <path d="M145,24 Q153,14 162,24" stroke={T.red} strokeWidth="3.2" />
            <path d="M147,43 L168,57" stroke={T.wood} strokeWidth="3.2" />
            <path d="M122,84 L142,106 L128,137 M120,137 H136" stroke={T.wood} strokeWidth="3.6" />
          </g>
        </g>
      </g>
    </g>
  );
}

const TAXI_BODY =
  'M24,126 L17,86 C15,68 17,54 22,44 C28,26 38,19 56,17 L146,13 C164,12 175,17 178,25 L171,27 L163,72 ' +
  'C184,72 200,80 204,96 C206,104 204,110 200,112 L170,112 L166,126 L74,126 A22,22 0 0 0 30,126 Z';

function BabyTaxi() {
  return (
    <g className="amb-drive amb-drive-taxi">
      <g className="amb-jog amb-jog-fast">
        <g transform={`translate(672 ${GROUND - 150 * 1.32}) scale(1.32)`}>
          {/* two-stroke exhaust */}
          <g className="amb-puff">
            <path d="M8,122 c-6,-6 -14,0 -10,6 c3,5 10,2 8,-2 M-12,112 c-8,-6 -16,2 -11,9 c4,5 11,1 8,-4 M-34,104 c-9,-5 -17,4 -11,11 c5,5 12,0 8,-5" stroke={T.cream} strokeWidth="1.3" strokeDasharray="3 2.4" opacity="0.6" data-grow="" data-at="1" data-delay="500" data-dur="700" />
          </g>

          {/* body colour goes down first, under the outline the needle sews */}
          <g data-next="">
            <path d="M17,86 L160,79 L163,72 C184,72 200,80 204,96 C206,104 204,110 200,112 L170,112 L166,126 L74,126 A22,22 0 0 0 30,126 L24,126Z" fill="url(#satin-marigold)" data-fill="" data-at="0.55" data-dur="800" />
            <path fillRule="evenodd" d="M17,86 C15,68 17,54 22,44 C28,26 38,19 56,17 L146,13 C164,12 175,17 178,25 L171,27 L163,72 L160,79Z M62,81 L62,38 C62,31 66,28 73,28 L102,26 L102,80Z M111,79 L111,26 L160,23 C164,23 166,25 165,29 L157,77Z" fill="url(#satin-forest)" data-fill="" data-at="0.25" data-dur="800" />
            <g data-fill="" data-at="0.8">
              <path d="M64,80 L64,57 C64,53 67,50 72,50 L79,50 L84,80Z" fill="url(#satin-red)" />
              <path d="M123,78 L125,57 C127,52 138,52 141,57 L145,78Z" fill="url(#satin-cream)" />
              <circle cx="133" cy="44" r="8.5" fill={T.wood} />
              <path d="M124,41 Q133,30 142,41" stroke={T.cream} strokeWidth="3.2" />
              <path d="M140,60 L156,66" stroke={T.wood} strokeWidth="3.2" />
              <path d="M155,57 L160,72" stroke={T.cream} strokeWidth="2.2" />
            </g>
          </g>
          <path d={TAXI_BODY} stroke={T.white} strokeWidth="2.6" strokeDasharray={stitch(8, 3, 53)} data-sew="" />

          <path d="M17,86 L160,79 M62,81 L62,38 C62,31 66,28 73,28 L102,26 L102,80 M111,79 L111,26 L160,23 C164,23 166,25 165,29 L157,77" stroke={T.cream} strokeWidth="1.4" strokeDasharray="5 2.6" data-grow="" data-at="0.6" data-dur="1000" />
          <path d="M21,105 L168,98" stroke={T.red} strokeWidth="2.4" strokeDasharray="8 3" data-grow="" data-at="0.8" data-dur="600" />
          <path d="M24,116 L164,110" stroke={T.cream} strokeWidth="2.6" strokeDasharray="0.1 8" data-grow="" data-at="0.9" data-dur="600" />
          <path d="M26,38 C32,25 40,21 56,20 L146,16 C161,15 171,18 175,24" stroke={T.gold} strokeWidth="2.6" strokeDasharray="0.1 7" data-grow="" data-at="0.4" data-dur="700" />
          <Blossom x={40} y={60} s={1.05} hot at={1} />
          <g data-fill="" data-at="1" data-delay="200">
            <circle cx="19" cy="97" r="3.2" fill={T.red} />
            <circle cx="203" cy="93" r="5.4" fill={T.gold} stroke={T.white} strokeWidth="1" />
            <path d="M211,89 l12,-4 M212,94 h13 M211,99 l12,4" stroke={T.gold} strokeWidth="1.4" strokeDasharray="3 2" />
          </g>
          <path d="M192,112 L188,134 M168,134 A20,20 0 0 1 208,134" stroke={T.marigold} strokeWidth="2.4" strokeDasharray="6 2.4" data-grow="" data-at="1" data-dur="500" />
          <Wheel cx={52} cy={132} r={18} spokes={8} at={0.9} />
          <Wheel cx={188} cy={134} r={16} spokes={8} at={1} />
        </g>
      </g>
    </g>
  );
}

function Crow({ x, y, flip = 1, delay = 0 }: { x: number; y: number; flip?: 1 | -1; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip} 1)`} data-fill="" data-delay={delay}>
      <path d="M-10,-6 C-7,-16 6,-17 10,-9 L17,-10 L11,-5 C8,2 -4,3 -10,-6Z" fill="url(#satin-navy)" stroke={T.sky} strokeWidth="1.1" />
      <path d="M-9,-6 L-20,1 L-10,-2Z" fill="url(#satin-navy)" stroke={T.sky} strokeWidth="1" />
      <path d="M-1,1 V6 M3,1 V6" stroke={T.sky} strokeWidth="1.1" />
      <circle cx="8" cy="-10" r="1.1" fill={T.gold} />
    </g>
  );
}

export default function RoadScene() {
  // The tree's crown: blossoms scattered through a wide, flat umbrella, never too close together.
  const rand = rng(77);
  const crown: [number, number, number, number][] = [];
  for (let tries = 0; crown.length < 46 && tries < 900; tries++) {
    const a = rand() * Math.PI * 2;
    const m = Math.sqrt(rand());
    const x = 1244 + Math.cos(a) * m * 176;
    const y = 170 + Math.sin(a) * m * 66 - Math.cos(a) ** 2 * 6;
    if (crown.every(([cx, cy]) => Math.hypot(cx - x, cy - y) > 21)) crown.push([r2(x), r2(y), r2(0.95 + rand() * 0.6), Math.round(rand() * 72)]);
  }
  const litter = Array.from({ length: 18 }, () => [r2(1120 + rand() * 260), r2(GROUND + 4 + rand() * 20), Math.round(rand() * 180)] as const);

  return (
    <>
      {/* ── Far skyline: flats, a dome and a minaret ────────────────────────────────── */}
      <path d="M344,338 V286 H396 V304 H430 V262 H486 V296 H540 V274 H584 V244 H640 V292 H690 V268 H742 V300 H800 V256 H858 V284 H910 V304 H948 V296 q38,-52 76,0 V338 M1048,338 V238 l9,-16 l9,16 V338" stroke={T.cream} strokeWidth="1.3" strokeDasharray="6 4.4" opacity="0.26" data-grow="" data-delay="200" data-dur="2600" />
      <path d="M444,278 h28 M444,292 h28 M598,262 h28 M598,278 h28 M598,294 h28 M814,274 h30 M814,290 h30 M704,284 h24" stroke={T.gold} strokeWidth="2.4" strokeDasharray="3 6" opacity="0.3" data-grow="" data-delay="1400" data-dur="1200" />

      {/* ── Power lines, with crows ─────────────────────────────────────────────────── */}
      <path d={`M170,${GROUND} V66 M144,84 H196 M148,98 H192 M1512,${GROUND} V66 M1486,84 H1538 M1490,98 H1534`} stroke={T.wood} strokeWidth="3" strokeDasharray="10 3" data-grow="" data-delay="100" data-dur="1100" />
      <path d="M-20,104 Q80,112 170,84 Q841,196 1512,84 Q1570,112 1630,100 M-20,118 Q80,126 170,98 Q841,214 1512,98 Q1570,126 1630,114" stroke={T.cream} strokeWidth="1" strokeDasharray="9 4" opacity="0.55" data-grow="" data-delay="700" data-dur="2600" />
      <Crow x={560} y={129} delay={2300} />
      <Crow x={612} y={133} flip={-1} delay={2500} />
      <Crow x={1012} y={136} delay={2800} />

      {/* ── Road ────────────────────────────────────────────────────────────────────── */}
      <path d={`M-40,${GROUND} H1640`} stroke={T.cream} strokeWidth="1.8" strokeDasharray={stitch(10, 5, 54)} opacity="0.85" data-grow="" data-delay="0" data-dur="2400" />
      <path d="M-40,378 H1640" stroke={T.gold} strokeWidth="2.6" strokeDasharray="30 22" opacity="0.8" className="amb-road" data-grow="" data-delay="300" data-dur="2400" />
      <path d="M-40,414 H1640" stroke={T.cream} strokeWidth="1.4" strokeDasharray={stitch(9, 6, 55)} opacity="0.5" data-grow="" data-delay="500" data-dur="2400" />
      <path d="M96,338 q-3,-10 -9,-14 M96,338 q0,-12 3,-18 M96,338 q4,-9 10,-11 M248,338 q-3,-9 -8,-12 M248,338 q1,-10 4,-15 M1092,338 q-3,-10 -9,-13 M1092,338 q0,-11 3,-17 M1092,338 q4,-8 10,-10 M1408,338 q-3,-9 -8,-12 M1408,338 q2,-10 5,-15 M1572,338 q-3,-10 -9,-13 M1572,338 q1,-11 4,-16" stroke={T.moss} strokeWidth="1.6" strokeDasharray="3 2" data-grow="" data-delay="1200" data-dur="900" />

      <Rickshaw />
      <BabyTaxi />

      {/* ── Krishnachura tree ───────────────────────────────────────────────────────── */}
      <g transform={`translate(1246 ${GROUND}) scale(1.18) translate(-1246 ${-GROUND})`}>
        <path d={`M1246,${GROUND} C1240,304 1252,276 1242,240 C1240,214 1246,196 1244,168`} stroke={T.wood} strokeWidth="6.5" strokeDasharray={stitch(11, 2.6, 56)} data-sew="" />
        <path d={`M1254,${GROUND} C1250,306 1260,280 1252,246`} stroke={T.bark} strokeWidth="2.4" strokeDasharray="6 3" data-grow="" data-at="0.2" data-dur="600" />
        <path d="M1244,266 C1212,238 1178,224 1132,216 M1246,254 C1280,228 1318,216 1362,214 M1242,240 C1228,206 1198,186 1166,172 M1243,238 C1258,206 1288,186 1318,170" stroke={T.wood} strokeWidth="3" strokeDasharray={stitch(8, 2.6, 57)} data-grow="" data-at="0.75" data-dur="900" />
        {[
          [1132, 214, 196, 0],
          [1362, 212, -14, 1],
          [1164, 170, 214, 1],
          [1320, 168, -32, 0],
          [1200, 196, -112, 0],
          [1290, 196, -66, 1],
          [1244, 160, -90, 0],
          [1100, 190, 150, 1],
          [1392, 186, 24, 0],
        ].map(([x, y, rot, tone], i) => (
          <Frond key={i} x={x} y={y} rot={rot} len={58} pairs={6} tone={tone as 0 | 1} bend={i % 2 ? 1 : -1} at={1} delay={i * 70} />
        ))}
        {crown.map(([x, y, s, rot], i) => (
          <Blossom key={i} x={x} y={y} s={s} rot={rot} hot={i % 3 === 0} at={1} delay={150 + i * 38} />
        ))}
        <g data-fill="" data-at="1" data-delay="1600">
          {litter.map(([x, y, rot], i) => (
            <path key={i} d="M0,0 C-3,-3 -3,-7 0,-9 C3,-7 3,-3 0,0Z" transform={`translate(${x} ${y}) rotate(${rot})`} fill={i % 3 ? T.red : T.flame} />
          ))}
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i} className={`amb-shed amb-shed-${i}`}>
            <path d={LOOSE_PETAL} transform={`translate(${1170 + i * 62} 214) scale(0.42)`} fill={i % 2 ? T.flame : T.red} />
          </g>
        ))}
      </g>
    </>
  );
}
