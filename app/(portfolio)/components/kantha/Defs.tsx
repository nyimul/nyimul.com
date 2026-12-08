import { T } from './geom';

/**
 * Shared SVG paint, defined once per page in a zero-size svg.
 *
 * "satin-*" patterns stand in for satin stitch: instead of a flat fill, a motif is filled with
 * close parallel threads in two shades, with tiny breaks where one stitch ends and the next
 * begins. A pattern is drawn in the user space of the shape that uses it, so a rotated petal
 * gets threads running along the petal.
 */

const SATIN: Record<string, [base: string, light: string, dark: string]> = {
  red: [T.red, '#F4634A', '#A82320'],
  crimson: [T.crimson, '#DD4638', '#8E1D1F'],
  flame: [T.flame, '#F9914F', '#C54A1C'],
  orange: [T.orange, '#F9B15C', '#C96B17'],
  marigold: [T.marigold, '#F8D06B', '#C98A1E'],
  gold: [T.gold, '#FAE38F', '#CFA532'],
  cream: [T.cream, '#FFF7E6', '#D6C19A'],
  leaf: [T.leaf, '#66CB98', '#23825A'],
  moss: [T.moss, '#AEDB83', '#5F9A38'],
  forest: [T.forest, '#2FA37C', '#125741'],
  teal: [T.teal, '#5ED3CB', '#1B8580'],
  sky: [T.sky, '#A3C8F8', '#4479C9'],
  indigo: [T.indigo, '#8196F0', '#3346B0'],
  navy: [T.navy, '#4557B8', '#1B2560'],
  pink: [T.pink, '#F28BB0', '#B93A68'],
  plum: [T.plum, '#C96DBB', '#742C6B'],
  wood: [T.wood, '#D6A674', '#8A5B33'],
  bark: [T.bark, '#B07A4E', '#5E3B22'],
};

export default function Defs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <defs>
        {Object.entries(SATIN).map(([name, [base, light, dark]]) => (
          <pattern key={name} id={`satin-${name}`} width="3.2" height="9" patternUnits="userSpaceOnUse">
            <rect width="3.2" height="9" fill={base} />
            <path d="M0.8,0V4.1M0.8,4.9V9" stroke={light} strokeWidth="0.85" opacity="0.7" />
            <path d="M2.4,0V8.3" stroke={dark} strokeWidth="0.6" opacity="0.6" />
          </pattern>
        ))}
        <linearGradient id="needle-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.45" stopColor="#E6DFD0" />
          <stop offset="1" stopColor="#8F8676" />
        </linearGradient>
      </defs>
    </svg>
  );
}
