import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

import { ThemeProvider, themeScript } from "@/components/theme/theme-provider";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { NoiseOverlay, ScrollProgress } from "@/components/effects/backdrop";
import { MorphingScrollNavbar } from "@/components/ui/morphing-scroll-navbar";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { project } from "@/lib/content";

/**
 * Google Sans loaded locally from public/fonts, matching the Freebuff interface
 * typography with full variable weights (400-700) and JetBrains Mono for numerals.
 */
const googleSans = localFont({
  src: [
    {
      path: "../public/fonts/google-sans.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../public/fonts/google-sans-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../public/fonts/jetbrains-mono.woff2",
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${project.name} · ${project.id}`,
  description:
    "Compute the barrier specification a food product actually needs, then see which packaging materials can deliver it and which cannot. Every number carries its formula, its inputs and its test conditions.",
  applicationName: project.name,
  keywords: [
    "packaging material selection",
    "WVTR",
    "OTR",
    "shelf life",
    "food packaging",
    "modified atmosphere packaging",
    "SIH26236",
  ],
  openGraph: {
    title: `${project.name} · ${project.id}`,
    description: project.tagline,
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f3ef" },
    { media: "(prefers-color-scheme: dark)", color: "#171310" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${googleSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        {/* Runs before paint so the page never flashes the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <SmoothScroll>
            <ScrollProgress />
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-200 focus:rounded-lg focus:border focus:border-line focus:bg-surface focus:px-4 focus:py-2 focus:text-sm"
            >
              Skip to content
            </a>
            <MorphingScrollNavbar
              brand={
                <>
                  Packaging<span>Advisor</span>
                </>
              }
              actionSlot={<ThemeToggle />}
            />
            <div className="relative mx-auto w-full max-w-[1680px] px-0 pb-0 sm:px-3 lg:px-5 lg:pb-5">
              <div className="relative bg-bg sm:rounded-frame sm:border sm:border-line">
                <main id="main" className="relative">
                  {children}
                </main>
              </div>
            </div>
          </SmoothScroll>
          <NoiseOverlay />
        </ThemeProvider>
      </body>
    </html>
  );
}
