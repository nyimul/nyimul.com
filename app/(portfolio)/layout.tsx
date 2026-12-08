/**
 * ROOT layout for the portfolio (nyimul.com, /photography, ...).
 * It lives in the "(portfolio)" route group, which keeps it out of the URL. Because there is no
 * app/layout.tsx above it, this is a root layout, independent of the wedding site's root layout
 * in app/(wedding)/layout.tsx. Moving between the two sites is a full page load, which is fine:
 * they are not linked to each other.
 */
import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans, Tiro_Bangla } from "next/font/google";
import NeedleCursor from "./components/NeedleCursor";
import "./globals.css";

// Fraunces is a soft, slightly wonky old-style serif: warm enough to sit next to embroidery.
// SOFT and WONK are extra axes of the variable font, used by the headings in globals.css.
const display = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

// Quiet sans for body text and labels, so the stitching stays the loudest thing on the page.
const sans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

// Bengali script for the small motif captions. Not preloaded: it is only a few words.
const bangla = Tiro_Bangla({
  variable: "--font-tiro-bangla",
  weight: "400",
  subsets: ["bengali"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "nyimul.com",
  description: "Nyimul's portfolio website",
};

// Colours the browser UI (address bar on mobile) to match the cloth.
export const viewport: Viewport = {
  themeColor: "#17120E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // Tells Next about the smooth scrolling in globals.css so it can pause it during route changes.
      data-scroll-behavior="smooth"
      className={`${display.variable} ${sans.variable} ${bangla.variable} h-full antialiased`}
    >
      {/* "relative" so the layer of visitor-sewn stitches can cover the whole page */}
      <body className="relative min-h-full flex flex-col">
        {children}
        {/* the mouse pointer as a swinging needle that sews when dragged (real mice only) */}
        <NeedleCursor />
        {/* Without JavaScript nothing can be sewn in, so show the finished embroidery. */}
        <noscript>
          <style>{`.sewn [data-sew],.sewn [data-grow],.sewn [data-fill]{visibility:visible!important;animation:none!important}.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </body>
    </html>
  );
}
