import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Nav from '../components/Nav';
import Reveal from '../components/Reveal';
import Sewn from '../components/Sewn';
import StitchLink from '../components/StitchLink';
import Defs from '../components/kantha/Defs';
import { T } from '../components/kantha/geom';
import { Camera, Paar } from '../components/kantha/Motifs';
import { OpenShot, PhotoViewer } from './_components/PhotoViewer';
import { splitRows } from './_lib/rows';
import { SECTIONS, type Shot } from './_photos';

export const metadata: Metadata = {
  title: 'Photography · nyimul.com',
  description: 'Nature, architecture and portraits by Nyimul.',
};

/** Every photo in page order, for the viewer's next/previous. */
const ALL = SECTIONS.flatMap((s) => s.shots);
/** Where each section's first photo sits in ALL. */
const FIRST = SECTIONS.map((_, i) => SECTIONS.slice(0, i).reduce((sum, s) => sum + s.shots.length, 0));

const aspect = (shot: Shot) => shot.src.width / shot.src.height;

/** Each section's photos, numbered in page order and split into rows for wide screens. */
const LAID_OUT = SECTIONS.map((section, si) => ({
  ...section,
  rows: splitRows(
    section.shots.map((shot, i) => ({ shot, index: FIRST[si] + i })),
    ({ shot }) => aspect(shot),
  ),
}));

/** Seam colours for the section links, like the tool chips on the home page. */
const SEAM = [T.red, T.indigo, T.leaf];

export default function Photography() {
  return (
    <PhotoViewer shots={ALL}>
      <main className="relative">
        <Defs />

        {/* ── Heading ──────────────────────────────────────────────────────────────────── */}
        <header className="ph-head">
          <Nav page="photography" />

          <div className="ph-head-body">
            <div className="ph-head-copy">
              <p className="eyebrow">Photography</p>
              <h1>
                Nature, architecture, and{' '}
                <em>
                  people
                  <Sewn className="underline" viewBox="0 0 300 24" preserveAspectRatio="none" needle={false} delay={0.6} eager>
                    <path d="M4,14 C38,3 70,22 110,12 S180,3 222,13 S276,19 296,7" stroke={T.red} strokeWidth="3" strokeDasharray="11 7" data-grow="" data-dur="1300" />
                  </Sewn>
                </em>
              </h1>
              <p className="lede">All shot on a Nikon D7000, my parents&apos; old camera.</p>
              <ul className="ph-index" aria-label="Sections">
                {SECTIONS.map((s, i) => (
                  <li key={s.id} style={{ '--seam': SEAM[i % SEAM.length] } as CSSProperties}>
                    <a href={`#${s.id}`}>{s.title}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ph-head-art swatch swatch-cream">
              <Sewn viewBox="-20 -40 260 230" needle={1.25} delay={0.3} eager>
                <Camera />
              </Sewn>
              <p className="caption caption-ink">
                <span lang="bn">ক্যামেরা</span>
                <span>camera</span>
              </p>
            </div>
          </div>
        </header>

        {/* ── Sections ─────────────────────────────────────────────────────────────────── */}
        {LAID_OUT.map((section) => (
          <section key={section.id} id={section.id} className="ph-section" aria-labelledby={`${section.id}-title`}>
            <Reveal className="ph-section-head">
              <h2 id={`${section.id}-title`}>{section.title}</h2>
              <p className="caption">
                <span lang="bn">{section.bn}</span>
                <span>{section.bnSaid}</span>
              </p>
            </Reveal>

            <div className="ph-grid">
              {section.rows.map((row) => {
                const rowSum = row.reduce((sum, { shot }) => sum + aspect(shot), 0);
                return (
                  <div key={row[0].index} className="ph-row">
                    {row.map(({ shot, index }, i) => {
                      const ar = aspect(shot);
                      // its share of the row: of the screen width, or of the 84rem column on big screens
                      const share = ar / rowSum;
                      return (
                        <figure key={shot.src.src} className="shot" style={{ '--ar': ar.toFixed(4) } as CSSProperties}>
                          <Reveal delay={i * 90}>
                            <OpenShot index={index} label={shot.place ? `Open ${shot.title}, ${shot.place}` : `Open ${shot.title}`}>
                              <Image
                                src={shot.src}
                                alt={shot.alt}
                                draggable={false}
                                placeholder="blur"
                                sizes={`(min-width: 1500px) ${Math.round(share * 1344)}px, (min-width: 700px) ${Math.ceil(share * 100)}vw, 100vw`}
                                loading={index < 3 ? 'eager' : undefined}
                                fetchPriority={index === 0 ? 'high' : undefined}
                              />
                            </OpenShot>
                            <figcaption>
                              <span className="shot-title">{shot.title}</span>
                              {shot.place && <span className="shot-place">{shot.place}</span>}
                            </figcaption>
                          </Reveal>
                        </figure>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {/* ── Footer ───────────────────────────────────────────────────────────────────── */}
        <footer className="ph-foot">
          <Paar flip />
          <div className="actions">
            <StitchLink href="/">Back home</StitchLink>
          </div>
          <p className="ph-rights">All photos © Nyimul. All rights reserved.</p>
          <p className="colophon">
            <span lang="bn">নকশি কাঁথা</span> · nakshi kantha, stitched in code · © {new Date().getFullYear()} Nyimul
          </p>
        </footer>
      </main>
    </PhotoViewer>
  );
}
