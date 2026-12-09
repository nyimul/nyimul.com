import { Flower } from './Krishnachura';
import { T, lotusPetal, r2, stitch } from './geom';

/**
 * Smaller motifs: the kalka (paisley) on the about patch, the four interest patches (ektara,
 * camera, hoop, kite), the unfinished lotus in the footer, and the repeating paar (border) strip.
 * All are drawn to be dropped inside a <Sewn>.
 */

/* ── Kalka ─────────────────────────────────────────────────────────────────────────────── */

const KALKA_OUTER = 'M168,34 C150,22 118,26 92,52 C52,90 22,138 22,190 C22,242 62,280 108,280 C156,280 188,244 188,198 C188,150 150,128 140,96 C134,74 146,48 168,34Z';
const KALKA_MID = 'M148,60 C134,56 118,62 100,80 C68,112 46,152 46,190 C46,230 76,256 108,256 C142,256 164,230 164,198 C164,160 132,140 124,104 C120,88 130,70 148,60Z';
const KALKA_CORE = 'M110,122 C90,142 72,168 72,192 C72,216 90,232 108,232 C128,232 140,216 140,198 C140,170 118,154 110,122Z';

/** A paisley, 210 x 300. The needle sews the outer outline; the rest fills in behind it. */
export function Kalka() {
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <>
      <g data-next="">
        <path fillRule="evenodd" d={`${KALKA_OUTER} ${KALKA_MID}`} fill="url(#satin-red)" data-fill="" data-at="0.5" data-dur="900" />
      </g>
      <path d={KALKA_OUTER} stroke={T.crimson} strokeWidth="2.4" strokeDasharray={stitch(8, 3.4, 61)} data-sew="" data-speed="1.4" />
      <path d={KALKA_OUTER} transform="translate(105 170) scale(1.1) translate(-105 -170)" stroke={T.indigo} strokeWidth="3.4" strokeDasharray="0.1 9" data-grow="" data-at="0.3" data-dur="1600" />
      <path d={KALKA_CORE} fill="url(#satin-indigo)" data-fill="" data-at="0.85" />
      <path d={KALKA_MID} stroke={T.marigold} strokeWidth="2" strokeDasharray={stitch(6, 3, 62)} data-grow="" data-at="0.55" data-dur="1500" />
      <path d={KALKA_CORE} stroke={T.navy} strokeWidth="1.8" strokeDasharray="5 2.6" data-grow="" data-at="0.8" data-dur="700" />
      <path d="M60,188 C60,222 82,244 108,244 C134,244 152,224 152,198 M132,90 C134,112 150,134 158,160" stroke={T.forest} strokeWidth="3" strokeDasharray="0.1 8" data-grow="" data-at="1" data-dur="900" />
      {petals.map((a) => (
        <path key={a} d="M0,-3 C-5,-8 -5,-15 0,-20 C5,-15 5,-8 0,-3Z" transform={`translate(106 196) rotate(${a})`} fill={a % 120 ? T.cream : T.gold} data-fill="" data-at="1" data-delay={200 + a} />
      ))}
      <circle cx="106" cy="196" r="3.6" fill={T.red} data-fill="" data-at="1" data-delay="560" />
      {/* a curl of vine off the tip */}
      <path d="M168,34 C184,22 200,30 198,46 C196,58 182,58 182,48" stroke={T.forest} strokeWidth="2" strokeDasharray="5 2.6" data-grow="" data-at="1" data-dur="600" />
    </>
  );
}

/* ── Ektara: the one-stringed instrument of the Bauls ──────────────────────────────────── */

export function Ektara() {
  return (
    <>
      <g data-next="">
        <path d="M60,158 C28,158 14,182 14,204 C14,232 34,250 60,250 C86,250 106,232 106,204 C106,182 92,158 60,158Z" fill="url(#satin-wood)" data-fill="" data-at="0.6" />
        <ellipse cx="60" cy="166" rx="33" ry="8" fill="url(#satin-cream)" data-fill="" data-at="0.9" />
      </g>
      <path d="M60,158 C28,158 14,182 14,204 C14,232 34,250 60,250 C86,250 106,232 106,204 C106,182 92,158 60,158Z" stroke={T.gold} strokeWidth="2.2" strokeDasharray={stitch(7, 3, 63)} data-sew="" data-speed="1.5" />
      <path d="M16,206 q11,-10 22,0 t22,0 t22,0 t22,0" stroke={T.red} strokeWidth="2" strokeDasharray="5 2.6" data-grow="" data-at="0.8" data-dur="600" />
      <path d="M22,224 H98" stroke={T.cream} strokeWidth="3" strokeDasharray="0.1 8" data-grow="" data-at="1" data-dur="500" />
      <path d="M27,170 C24,112 44,62 56,24" stroke={T.marigold} strokeWidth="3.4" strokeDasharray={stitch(9, 2.6, 64)} data-sew="" />
      <path d="M64,24 C76,62 96,112 93,170" stroke={T.marigold} strokeWidth="3.4" strokeDasharray={stitch(9, 2.6, 65)} data-sew="" />
      <g data-fill="" data-at="1">
        <path d="M51,8 H69 V28 H51Z" fill="url(#satin-red)" />
        <path d="M36,18 H86" stroke={T.cream} strokeWidth="3" />
        <circle cx="90" cy="18" r="4.4" fill={T.gold} />
      </g>
      <path d="M60,26 V198" stroke={T.white} strokeWidth="1.2" data-grow="" data-at="1" data-delay="200" data-dur="700" className="amb-string" />
      <path d="M90,22 q8,14 2,30 M92,22 q-4,16 -10,26" stroke={T.red} strokeWidth="1.5" strokeDasharray="4 2" data-grow="" data-at="1" data-delay="400" data-dur="500" />
      <path d="M40,96 q-8,10 0,20 M30,88 q-13,18 0,36 M80,96 q8,10 0,20 M90,88 q13,18 0,36" stroke={T.cream} strokeWidth="1.3" strokeDasharray="3 3" opacity="0.7" data-grow="" data-at="1" data-delay="700" data-dur="600" />
    </>
  );
}

/* ── Camera, with a lotus for a lens ───────────────────────────────────────────────────── */

export function Camera() {
  const cx = 110;
  const cy = 98;
  const petal = lotusPetal(cx, cy, 14, 34, 9);
  return (
    <>
      <path d="M26,46 C-8,-14 228,-14 194,46" stroke={T.red} strokeWidth="2.2" strokeDasharray={stitch(7, 3.4, 66)} data-grow="" data-delay="0" data-dur="900" />
      <g data-next="">
        <path d="M24,42 H196 Q210,42 210,56 V138 Q210,152 196,152 H24 Q10,152 10,138 V56 Q10,42 24,42Z" fill="url(#satin-indigo)" data-fill="" data-at="0.6" data-dur="800" />
        <path d="M76,42 L90,20 H130 L144,42Z" fill="url(#satin-navy)" data-fill="" data-at="0.2" />
      </g>
      <path d="M24,42 H76 L90,20 H130 L144,42 H196 Q210,42 210,56 V138 Q210,152 196,152 H24 Q10,152 10,138 V56 Q10,42 24,42Z" stroke={T.navy} strokeWidth="2.4" strokeDasharray={stitch(8, 3, 67)} data-sew="" data-speed="2" />
      <g data-fill="" data-at="1">
        <rect x="166" y="30" width="24" height="12" rx="3" fill="url(#satin-red)" />
        <rect x="26" y="56" width="24" height="13" rx="2" fill="url(#satin-gold)" />
      </g>
      <path d="M12,80 H62 M158,80 H208" stroke={T.cream} strokeWidth="1.3" strokeDasharray="4 3" opacity="0.8" data-grow="" data-at="1" data-dur="500" />
      <path d="M176,96 V136 M186,96 V136 M196,96 V136" stroke={T.sky} strokeWidth="2.4" strokeDasharray="0.1 6.5" data-grow="" data-at="1" data-dur="500" />
      <g data-next="">
        <circle cx={cx} cy={cy} r="43" fill={T.ink} data-fill="" data-at="0.4" />
      </g>
      <circle cx={cx} cy={cy} r="43" stroke={T.marigold} strokeWidth="2.6" strokeDasharray={stitch(7, 3, 68)} data-sew="" data-speed="1.6" />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 36} ${cx} ${cy})`}>
          <path d={petal} fill={i % 2 ? 'url(#satin-pink)' : 'url(#satin-red)'} data-fill="" data-at="1" data-delay={i * 60} />
          <path d={petal} stroke={T.cream} strokeWidth="1" strokeDasharray="3 1.8" data-grow="" data-at="1" data-delay={i * 60} data-dur="300" />
        </g>
      ))}
      <g data-fill="" data-at="1" data-delay="650">
        <circle cx={cx} cy={cy} r="11" fill="url(#satin-teal)" stroke={T.cream} strokeWidth="1.2" />
        <circle cx={cx - 3} cy={cy - 3} r="2.6" fill={T.white} />
      </g>
    </>
  );
}

/* ── Ghuri: a paper kite ───────────────────────────────────────────────────────────────── */

export function Kite() {
  return (
    <>
      <path d="M150,60 q6,-8 12,0 q6,-8 12,0 M22,40 q5,-7 10,0 q5,-7 10,0" stroke={T.cream} strokeWidth="1.4" opacity="0.8" data-grow="" data-delay="1200" data-dur="600" />
      <g className="amb-kite">
        <g data-next="">
          <path d="M96,12 L156,86 L96,84Z" fill="url(#satin-marigold)" data-fill="" data-at="0.25" />
          <path d="M96,12 L36,80 L96,84Z" fill="url(#satin-cream)" data-fill="" data-at="1" />
          <path d="M96,84 L156,86 L92,172Z" fill="url(#satin-teal)" data-fill="" data-at="0.5" />
          <path d="M96,84 L36,80 L92,172Z" fill="url(#satin-pink)" data-fill="" data-at="0.75" />
        </g>
        <path d="M96,12 L156,86 L92,172 L36,80Z" stroke={T.white} strokeWidth="2.4" strokeDasharray={stitch(8, 3, 69)} data-sew="" data-speed="1.4" />
        <path d="M96,12 L92,172 M36,80 Q96,60 156,86" stroke={T.ink} strokeWidth="1.4" strokeDasharray="5 3" opacity="0.7" data-grow="" data-at="1" data-dur="600" />
        <path d="M92,172 C78,190 108,204 94,222 S84,248 100,262" stroke={T.gold} strokeWidth="1.8" strokeDasharray={stitch(6, 3, 70)} data-sew="" />
        <g data-fill="" data-at="1">
          <path d="M82,186 l14,8 l-2,-12 l-12,12 Z" fill={T.red} />
          <path d="M92,216 l14,6 l-4,-12 l-10,14 Z" fill={T.cream} />
          <path d="M84,242 l14,8 l-2,-12 l-12,12 Z" fill={T.red} />
        </g>
      </g>
      <path d="M95,96 C74,150 64,206 40,250" stroke={T.cream} strokeWidth="1.1" strokeDasharray="7 4" opacity="0.8" data-grow="" data-at="0" data-dur="900" />
      <g data-fill="" data-at="1">
        <path d="M26,240 L52,258 M33,236 L45,266" stroke={T.wood} strokeWidth="3" />
        <path d="M30,244 l14,9 M33,241 l13,9 M28,248 l14,9" stroke={T.cream} strokeWidth="1.3" />
      </g>
    </>
  );
}

/* ── Hoop: an embroidery hoop with work in it ──────────────────────────────────────────── */

/** A circle as a path, for cutting a ring out of a disc with fillRule="evenodd". */
const disc = (cx: number, cy: number, r: number) => `M${cx - r},${cy} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0Z`;

/**
 * A wooden embroidery hoop, about 228 x 250, with a krishnachura flower (the one on the bough)
 * sewn on the cloth, the next leaf only chalked in, and the needle still threaded.
 */
export function Hoop() {
  const cx = 110;
  const cy = 124;
  return (
    <>
      <g data-next="">
        <circle cx={cx} cy={cy} r="80" fill="url(#satin-cream)" data-fill="" data-at="0.3" data-dur="800" />
        <path fillRule="evenodd" d={`${disc(cx, cy, 92)} ${disc(cx, cy, 80)}`} fill="url(#satin-wood)" data-fill="" data-at="0.6" />
      </g>
      <circle cx={cx} cy={cy} r="92" stroke={T.bark} strokeWidth="2.4" strokeDasharray={stitch(8, 3, 71)} data-sew="" data-speed="1.6" />
      <circle cx={cx} cy={cy} r="80" stroke={T.bark} strokeWidth="1.2" strokeDasharray="4 2.6" data-grow="" data-at="1" data-dur="700" />
      {/* the screw that tightens the hoop */}
      <g data-fill="" data-at="1">
        <rect x="98" y="20" width="24" height="16" rx="3" fill="url(#satin-bark)" />
        <rect x="104" y="9" width="12" height="13" rx="2" fill="url(#satin-gold)" />
      </g>
      {/* a ring of running stitch round the work */}
      <circle cx={cx} cy={cy} r="64" stroke={T.indigo} strokeWidth="1.6" strokeDasharray="5 3.2" data-grow="" data-at="1" data-delay="200" data-dur="900" />
      <Flower x={cx + 2} y={cy - 6} s={1.4} rot={-12} at={1} delay={300} />
      {/* the next leaf, only chalked in so far */}
      <path d="M66,160 C76,140 98,140 106,152 C96,166 78,170 66,160Z M68,159 L104,152" stroke={T.sky} strokeWidth="1.1" strokeDasharray="1.4 3.4" data-grow="" data-at="1" data-delay="900" data-dur="600" />
      {/* thread from the flower out to the needle */}
      <path d="M126,140 C150,170 160,204 194,214" stroke={T.red} strokeWidth="1.4" data-grow="" data-at="1" data-delay="1100" data-dur="700" />
      <g data-fill="" data-at="1" data-delay="1000">
        <path d="M191,211 L224,242" stroke={T.white} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M190.5,210.5 L197,216.6" stroke={T.ink} strokeWidth="0.9" strokeLinecap="round" />
      </g>
    </>
  );
}

/* ── The unfinished lotus ──────────────────────────────────────────────────────────────── */

/**
 * A lotus that is only part sewn: the whole pattern is chalked on the cloth, the needle fills
 * in the first few petals and then stays put, thread still attached. 600 x 330.
 */
export function UnfinishedLotus() {
  const cx = 300;
  const cy = 176;
  const N = 12;
  const front = lotusPetal(cx, cy, 30, 98, 25);
  const back = lotusPetal(cx, cy, 36, 128, 23);
  const DONE = 7;
  return (
    <>
      {/* chalk marks */}
      <g stroke={T.cream} strokeWidth="1" strokeDasharray="1.5 4" opacity="0.42">
        {Array.from({ length: N }, (_, i) => (
          <g key={i}>
            <path d={back} transform={`rotate(${(i + 0.5) * 30} ${cx} ${cy})`} />
            <path d={front} transform={`rotate(${i * 30} ${cx} ${cy})`} />
          </g>
        ))}
        <circle cx={cx} cy={cy} r="142" />
        <circle cx={cx} cy={cy} r="24" />
      </g>

      {Array.from({ length: DONE - 1 }, (_, i) => (
        <g key={`b${i}`} transform={`rotate(${(i - 3 + 0.5) * 30} ${cx} ${cy})`} data-next="">
          <path d={back} fill="url(#satin-plum)" data-fill="" data-at="0.4" />
          <path d={back} stroke={T.pink} strokeWidth="1.3" strokeDasharray="4 2" data-grow="" data-at="0" data-dur="500" />
        </g>
      ))}
      <g data-next="">
        <circle cx={cx} cy={cy} r="24" fill="url(#satin-marigold)" data-fill="" data-at="0" />
        <circle cx={cx} cy={cy} r="24" stroke={T.gold} strokeWidth="1.6" strokeDasharray="4 2.4" data-grow="" data-at="0" data-dur="500" />
        <circle cx={cx} cy={cy} r="14" stroke={T.red} strokeWidth="2.6" strokeDasharray="0.1 6.3" data-grow="" data-at="0" data-dur="500" />
      </g>
      {Array.from({ length: DONE }, (_, i) => (
        <g key={`f${i}`} transform={`rotate(${(i - 3) * 30} ${cx} ${cy})`}>
          <g data-next="">
            <path d={front} fill="url(#satin-red)" data-fill="" data-at="0.5" data-dur="420" />
          </g>
          <path d={front} stroke={T.marigold} strokeWidth="1.6" strokeDasharray="4.6 2.2" data-sew="" data-speed="1.8" />
          <path d={`M${cx},${cy - 44} V${cy - 84}`} stroke={T.gold} strokeWidth="1.2" strokeDasharray="3 2.4" data-grow="" data-at="1" data-dur="260" />
        </g>
      ))}
      {/* the petal the needle stopped in the middle of */}
      <path d={`M${cx},${cy - 30} C${r2(cx - 22.5)},${cy - 30} ${r2(cx - 31.25)},${r2(cy - 58.56)} ${r2(cx - 13.75)},${r2(cy - 84.4)}`} transform={`rotate(${(DONE - 3) * 30} ${cx} ${cy})`} stroke={T.marigold} strokeWidth="1.6" strokeDasharray="4.6 2.2" data-sew="" />
    </>
  );
}

/* ── Paar: the border strip ────────────────────────────────────────────────────────────── */

/**
 * A repeating border, the kind that runs along the edge of a kantha or a sari. Static: it
 * tiles to any width. `flip` turns it upside down so it can close a section as well as open it.
 */
export function Paar({ flip = false, className }: { flip?: boolean; className?: string }) {
  const id = flip ? 'paar-b' : 'paar-a';
  return (
    <svg className={`paar${className ? ` ${className}` : ''}`} height="46" width="100%" aria-hidden="true" fill="none" strokeLinecap="round">
      <defs>
        <pattern id={id} width="56" height="46" patternUnits="userSpaceOnUse" patternTransform={flip ? 'scale(1 -1) translate(0 -46)' : undefined}>
          <path d="M3,4 h16 M31,4 h16" stroke={T.cream} strokeWidth="1.6" opacity="0.75" />
          <path d="M0,34 L14,14 L28,34 L42,14 L56,34" stroke={T.red} strokeWidth="2" strokeDasharray="6.4 2.8" />
          <path d="M14,24 v6 M11,27 h6 M42,24 v6 M39,27 h6" stroke={T.marigold} strokeWidth="1.6" />
          <circle cx="0" cy="18" r="2.4" fill={T.teal} />
          <circle cx="28" cy="18" r="2.4" fill={T.teal} />
          <circle cx="56" cy="18" r="2.4" fill={T.teal} />
          <path d="M-11,42 h16 M17,42 h16 M45,42 h16" stroke={T.indigo} strokeWidth="1.6" />
        </pattern>
      </defs>
      <rect width="100%" height="46" fill={`url(#${id})`} />
    </svg>
  );
}
