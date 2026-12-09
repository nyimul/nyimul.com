/**
 * The photography page, as data. Each photo is imported once here and placed in a section; the
 * page shows the sections in this order and the photos in each one in this order (best first).
 *
 * The files are made by scripts/export-portfolio-photos.py from the originals (web size, sRGB,
 * no EXIF), see README.md in this folder. To add a photo: add a line to PLAN in the script,
 * re-run it, then import the file below and add it to a section.
 *
 * `title` and `place` are the caption under the photo. `alt` is for screen readers and for
 * phones with images off: say what is in the picture, plainly.
 */
import type { StaticImageData } from 'next/image';

import popocatepetl from './popocatepetl.jpg';
import orchardFarm from './orchard-farm.jpg';
import mountRainier from './mount-rainier.jpg';
import parkMexicoCity from './park-mexico-city.jpg';
import iceland from './iceland.jpg';
import xochimilco from './xochimilco.jpg';
import melbourneSunrise from './melbourne-sunrise.jpg';
import botanicalCanopy from './botanical-canopy.jpg';
import botanicalAzalea from './botanical-azalea.jpg';
import bibliotecaVasconcelos from './biblioteca-vasconcelos.jpg';
import casaBarragan from './casa-barragan.jpg';
import church from './church.jpg';
import bibliotecaWhale from './biblioteca-whale.jpg';
import highMuseumStairs from './high-museum-stairs.jpg';
import mexicoCityStreet from './mexico-city-street.jpg';
import barraganSphere from './barragan-sphere.jpg';
import oldPostOffice from './old-post-office.jpg';
import portraitDiner from './portrait-diner.jpg';
import portraitMirrors from './portrait-mirrors.jpg';
import portraitAlley from './portrait-alley.jpg';
import highMuseumUs from './high-museum-us.jpg';
import applePicking from './apple-picking.jpg';

export type Shot = {
  src: StaticImageData;
  title: string;
  place: string;
  alt: string;
};

export type Section = {
  id: string;
  title: string;
  /** the Bengali word for the section, how to say it, and what it means */
  bn: string;
  bnSaid: string;
  shots: Shot[];
};

export const SECTIONS: Section[] = [
  {
    id: 'landscapes',
    title: 'Landscapes',
    bn: 'প্রকৃতি',
    bnSaid: 'prokriti · nature',
    shots: [
      { src: popocatepetl, title: 'Popocatépetl', place: 'Puebla, Mexico', alt: 'Popocatépetl volcano smoking above a band of cloud, with a city spread out below it' },
      { src: orchardFarm, title: 'Orchard farm', place: 'North Georgia', alt: 'A still pond reflecting white clouds, a red-roofed cabin on its bank and green hills behind' },
      { src: mountRainier, title: 'Mount Rainier', place: 'Washington', alt: 'A waterfall pouring down a rocky gorge between evergreens, with snow above' },
      { src: parkMexicoCity, title: 'City park', place: 'Mexico City', alt: 'Trees arching over a still green canal, mirrored in the water' },
      { src: iceland, title: 'Dusk', place: 'Iceland', alt: 'A pink and blue sky at dusk over a wide dark plain, a lone flat-topped hill and snowy mountains' },
      { src: xochimilco, title: 'Xochimilco', place: 'Mexico City', alt: 'A man in a rain poncho paddling a painted canoe along a canal past greenhouses' },
      { src: melbourneSunrise, title: 'Sunrise', place: 'Melbourne, Florida', alt: 'The sun coming up over the ocean, waves rolling in and a few birds overhead' },
      { src: botanicalCanopy, title: 'Canopy', place: 'Atlanta Botanical Garden', alt: 'Looking straight up through spring-green branches into a blue sky' },
      { src: botanicalAzalea, title: 'Azalea', place: 'Atlanta Botanical Garden', alt: 'A red-orange azalea flower on a thin branch' },
    ],
  },
  {
    id: 'architecture',
    title: 'Architecture',
    bn: 'স্থাপত্য',
    bnSaid: 'sthapotto · architecture',
    shots: [
      { src: bibliotecaVasconcelos, title: 'Biblioteca Vasconcelos', place: 'Mexico City', alt: 'Floor after floor of hanging bookshelves inside a library, lit at night' },
      { src: casaBarragan, title: 'Casa Luis Barragán', place: 'Mexico City', alt: 'A walled courtyard garden overgrown with green, a wooden bench on stone paving' },
      { src: church, title: 'Chapel', place: 'Puebla, Mexico', alt: 'A baroque chapel with gold carving over every surface and a statue of Mary in a blue robe' },
      { src: bibliotecaWhale, title: 'The whale', place: 'Biblioteca Vasconcelos, Mexico City', alt: 'A whale skeleton hanging below stacks of bookshelves in a library' },
      { src: highMuseumStairs, title: 'Staircase', place: 'High Museum of Art, Atlanta', alt: 'Looking down a curving white stair rail at someone taking a photo back up' },
      { src: mexicoCityStreet, title: 'Evening street', place: 'Mexico City', alt: 'A white house and a pink house at dusk, a streetlight on and a motorbike blurring past' },
      { src: barraganSphere, title: 'Gold sphere', place: 'Casa Luis Barragán, Mexico City', alt: 'A mirrored gold sphere reflecting a room with a red wall, and the photographer' },
      { src: oldPostOffice, title: 'Old Post Office', place: 'Washington, D.C.', alt: 'A granite clock tower and turreted building against a clear evening sky' },
    ],
  },
  {
    id: 'portraits',
    title: 'Portraits',
    bn: 'প্রতিকৃতি',
    bnSaid: 'protikriti · portrait',
    shots: [
      { src: portraitDiner, title: 'Roses', place: 'Virginia-Highland, Atlanta', alt: 'A young man in glasses holding red roses, leaning on a tiled pillar outside a diner' },
      { src: portraitMirrors, title: 'Mirrors', place: 'Virginia-Highland, Atlanta', alt: 'The same man with roses, standing among round street mirrors that each reflect him' },
      { src: portraitAlley, title: 'Alley', place: 'Virginia-Highland, Atlanta', alt: 'The same man looking down at his roses, leaning on a brick wall in an alley' },
      { src: highMuseumUs, title: 'Us', place: 'High Museum of Art, Atlanta', alt: 'A couple reflected in a wall of angled mirror pieces, the man holding a camera' },
      { src: applePicking, title: 'Apple picking', place: 'North Georgia', alt: 'Two friends in an apple orchard watching a tossed apple in the air' },
    ],
  },
];
