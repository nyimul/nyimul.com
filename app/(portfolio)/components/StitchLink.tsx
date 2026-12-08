import type { ReactNode } from 'react';
import Link from 'next/link';

/**
 * A pill-shaped link outlined in running stitch (styles: .btn in globals.css).
 * `solid` gives the cream cloth-label version. Links to other sites open in a new tab.
 */
export default function StitchLink({
  href,
  solid,
  children,
}: {
  href: string;
  solid?: boolean;
  children: ReactNode;
}) {
  const className = `btn${solid ? ' btn-solid' : ''}`;
  const inner = (
    <>
      <svg className="stitchbox" aria-hidden="true">
        <rect width="100%" height="100%" rx="22" fill="none" strokeLinecap="round" />
      </svg>
      {children}
    </>
  );

  if (href.startsWith('/')) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    );
  }
  const external = /^https?:/.test(href);
  return (
    <a href={href} className={className} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {inner}
    </a>
  );
}
