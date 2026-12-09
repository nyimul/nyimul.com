import Link from 'next/link';
import { Flower } from './kantha/Krishnachura';
import { GITHUB } from './links';
// import ProjectsDropdown from './ProjectsDropdown';

/**
 * The top bar: the same three links as the buttons in the home page's hero. `page` is the page
 * it sits on, so its own link is marked. The home page does not show it (see page.tsx): there the
 * hero buttons do its job.
 */
export default function Nav({ page }: { page: 'home' | 'photography' }) {
  return (
    <nav className="nav" aria-label="Main">
      <Link href="/" className="nav-mark" aria-label="Nyimul, home">
        {/* a single krishnachura flower, the same one the needle sews on the bough */}
        <svg viewBox="-34 -34 68 68" aria-hidden="true" fill="none" strokeLinecap="round">
          <Flower x={0} y={0} />
        </svg>
        <span className="nav-mark-name">nyimul</span>
      </Link>
      <div className="nav-links">
        {page === 'home' ? (
          <a href="#about" className="nav-link">
            About
          </a>
        ) : (
          <Link href="/#about" className="nav-link">
            About
          </Link>
        )}
        <Link href="/photography" className="nav-link" aria-current={page === 'photography' ? 'page' : undefined}>
          <span className="nav-long">Photography</span>
          <span className="nav-short">Photos</span>
        </Link>
        <a href={GITHUB} className="nav-link" target="_blank" rel="noopener noreferrer">
          Github <span aria-hidden="true">↗</span>
        </a>
        {/* Projects menu, for when there is more than GitHub to list: */}
        {/* <ProjectsDropdown /> */}
      </div>
    </nav>
  );
}
