import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Frieze from './components/Frieze';
import ProjectsDropdown from './components/ProjectsDropdown';
import Reveal from './components/Reveal';
import Sewn from './components/Sewn';
import StitchLink from './components/StitchLink';
import Defs from './components/kantha/Defs';
import { T } from './components/kantha/geom';
import HeroArt, { HERO } from './components/kantha/HeroArt';
import { Flower, LOOSE_PETAL } from './components/kantha/Krishnachura';
import { Camera, Ektara, Kalka, Kite, Paar, UnfinishedLotus } from './components/kantha/Motifs';
import RiverScene, { RIVER } from './components/kantha/RiverScene';
import RoadScene, { ROAD } from './components/kantha/RoadScene';

const GITHUB = 'https://github.com/nyimul';

// Loose petals drifting down from the bough: [left %, size px, seconds to fall, wait, sideways drift px]
const PETALS: [number, number, number, number, number][] = [
  [58, 15, 15, 6.5, 70],
  [71, 20, 18, 8, 110],
  [84, 14, 13, 10.5, 50],
  [93, 18, 17, 7.2, 130],
  [47, 13, 19, 12, 40],
  [66, 17, 16, 14.5, 90],
  [78, 12, 14, 17, 60],
];

const TOOLS = ['Python', 'PySpark', 'Databricks', 'Kafka', 'Azure', '.NET', 'Java', 'React'];

/** The little museum label under each scene: the motif's Bengali name, then how to say it. */
function Caption({ bn, children }: { bn: string; children: ReactNode }) {
  return (
    <Reveal className="caption">
      <span lang="bn">{bn}</span>
      <span>{children}</span>
    </Reveal>
  );
}

export default function Home() {
  return (
    <main className="relative">
      <Defs />

      {/* ── Hero ──────────────────────────────────────────────────────────────────────── */}
      <header className="hero">
        <nav className="nav" aria-label="Main">
          <Link href="/" className="nav-mark" aria-label="Nyimul, home">
            {/* a single krishnachura flower, the same one the needle sews on the bough */}
            <svg viewBox="-34 -34 68 68" aria-hidden="true" fill="none" strokeLinecap="round">
              <Flower x={0} y={0} />
            </svg>
            nyimul
          </Link>
          <div className="nav-links">
            <a href="#about" className="nav-link">
              About
            </a>
            {/* <a href="/photography" className="nav-link">Photography</a> */}
            <ProjectsDropdown />
          </div>
        </nav>

        <div className="hero-stage">
          <div className="hero-photo">
            <Image
              src="/headshot_spain.jpg"
              alt="Nyimul smiling under an orange tree in Spain"
              width={1457}
              height={1457}
              sizes="(min-width: 900px) 26vw, 56vw"
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <Sewn viewBox={`0 0 ${HERO.w} ${HERO.h}`} duration={5.8} delay={0.25} needle={1.9} eager>
            <HeroArt />
          </Sewn>
        </div>

        <div className="hero-copy">
          <p className="eyebrow">Software engineer</p>
          <h1>
            Hi! I&apos;m{' '}
            <em>
              Nyimul.
              <Sewn className="underline" viewBox="0 0 300 24" preserveAspectRatio="none" needle={false} delay={0.9} eager>
                <path d="M4,14 C38,3 70,22 110,12 S180,3 222,13 S276,19 296,7" stroke={T.red} strokeWidth="3" strokeDasharray="11 7" data-grow="" data-dur="1300" />
              </Sewn>
            </em>
          </h1>
          <p className="lede">
            I build backend, data, and full-stack systems. Outside of engineering: music, photography, and creative,
            user-focused projects.
          </p>
          <div className="actions">
            <StitchLink href="#about" solid>
              About me
            </StitchLink>
            <StitchLink href={GITHUB}>
              Github <span aria-hidden="true">↗</span>
            </StitchLink>
          </div>
        </div>

        <div className="petal-fall" aria-hidden="true">
          {PETALS.map(([left, size, time, wait, drift], i) => (
            <svg
              key={i}
              viewBox="-12 -32 24 32"
              style={{ left: `${left}%`, '--size': `${size}px`, '--time': `${time}s`, '--wait': `${wait}s`, '--drift': `${drift}px` } as CSSProperties}
            >
              <path d={LOOSE_PETAL} fill={i % 3 ? 'url(#satin-red)' : 'url(#satin-flame)'} />
            </svg>
          ))}
        </div>

        <a href="#about" className="scroll-cue" aria-label="Scroll to about me">
          <Sewn viewBox="-40 -6 80 38" needle={false} delay={2.4} eager>
            <path d="M-32 0 L0 24 L32 0" stroke={T.marigold} strokeWidth="2.4" strokeDasharray="7 5" data-grow="" data-dur="1200" />
          </Sewn>
        </a>
      </header>

      {/* ── River ─────────────────────────────────────────────────────────────────────── */}
      <section className="scene" aria-label="Embroidered river scene with country boats">
        <Paar />
        <Frieze className="frieze-river">
          <Sewn viewBox={`0 0 ${RIVER.w} ${RIVER.h}`} preserveAspectRatio="xMidYMid slice" duration={4.4} needle={1.9} threshold={0.3}>
            <RiverScene />
          </Sewn>
        </Frieze>
        <Caption bn="নৌকা">nouka · country boats on the river</Caption>
      </section>

      {/* ── About ─────────────────────────────────────────────────────────────────────── */}
      <section id="about" className="about">
        <div className="patch">
          <div className="patch-cloth" />
          <Sewn className="patch-stitch" duration={3.4} needle={1.15} threshold={0.25}>
            <rect width="100%" height="100%" rx="10" stroke={T.red} strokeWidth="2.2" strokeDasharray="11 7" data-sew="" />
          </Sewn>
          <div className="patch-body">
            <div className="patch-text">
              <Reveal>
                <p className="eyebrow eyebrow-ink">About me</p>
                <h2>
                  Backend, data, and <span className="whitespace-nowrap">full-stack.</span>
                </h2>
              </Reveal>
              <Reveal delay={120}>
                <p className="patch-lead">
                  I&apos;m a software engineer focused on backend, data, and full-stack development, with experience
                  building scalable healthcare systems using Python, PySpark, Databricks, Kafka, Azure, .NET, Java, and
                  React.
                </p>
                <p>
                  Currently, I work at Humana on intake and automation platforms that support large-scale Medicare and
                  Medicaid workflows.
                </p>
              </Reveal>
              <Reveal delay={220}>
                <h3 className="patch-label">Tools</h3>
                <ul className="chips">
                  {TOOLS.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
              </Reveal>
            </div>
            <div className="patch-art">
              <Sewn viewBox="-12 0 234 300" duration={3.2} delay={0.5} needle={1.1} threshold={0.35}>
                <Kalka />
              </Sewn>
              <p className="caption caption-ink">
                <span lang="bn">কলকা</span>
                <span>kalka · paisley</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Street ────────────────────────────────────────────────────────────────────── */}
      <section className="scene" aria-label="Embroidered street scene with a rickshaw, a baby taxi and a krishnachura tree">
        <Frieze className="frieze-road">
          <Sewn viewBox={`0 0 ${ROAD.w} ${ROAD.h}`} preserveAspectRatio="xMidYMid slice" duration={5} needle={1.9} threshold={0.3}>
            <RoadScene />
          </Sewn>
        </Frieze>
        <Caption bn="বেবি ট্যাক্সি">baby taxi · rickshaw · krishnachura</Caption>
      </section>

      {/* ── Outside of engineering ────────────────────────────────────────────────────── */}
      <section className="interests">
        <Reveal className="interests-head">
          <p className="eyebrow">Outside of engineering</p>
          <h2>I&apos;m passionate about music, photography, and building creative, user-focused projects.</h2>
        </Reveal>
        <div className="swatches">
          <Reveal className="swatch swatch-indigo">
            <Sewn viewBox="-40 -8 200 276" duration={2.6} needle={1.2} threshold={0.4}>
              <Ektara />
            </Sewn>
            <h3>Music</h3>
            <p className="caption">
              <span lang="bn">একতারা</span>
              <span>ektara</span>
            </p>
          </Reveal>
          <Reveal className="swatch swatch-cream" delay={120}>
            <Sewn viewBox="-20 -40 260 230" duration={2.8} needle={1.15} threshold={0.4}>
              <Camera />
            </Sewn>
            <h3>Photography</h3>
            <p className="caption caption-ink">
              <span lang="bn">ক্যামেরা</span>
              <span>camera</span>
            </p>
          </Reveal>
          <Reveal className="swatch swatch-red" delay={240}>
            <Sewn viewBox="-20 -4 220 280" duration={2.6} needle={1.2} threshold={0.4}>
              <Kite />
            </Sewn>
            <h3>Creative projects</h3>
            <p className="caption">
              <span lang="bn">ঘুড়ি</span>
              <span>ghuri · kite</span>
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────────────────── */}
      <footer className="footer">
        <Paar flip />
        <div className="footer-art">
          <Sewn viewBox="110 22 380 308" duration={4} needle={1.25} park threshold={0.45}>
            <UnfinishedLotus />
          </Sewn>
        </div>
        <Reveal className="footer-copy">
          <h2>Still being stitched.</h2>
          <p>This website will continue to be updated with my projects.</p>
          <div className="actions">
            <StitchLink href={GITHUB}>
              Github <span aria-hidden="true">↗</span>
            </StitchLink>
          </div>
        </Reveal>
        <p className="colophon">
          <span lang="bn">নকশি কাঁথা</span> · nakshi kantha, stitched in code · © {new Date().getFullYear()} Nyimul
        </p>
      </footer>
    </main>
  );
}
