import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { ThemeProvider, themeScript } from "@/components/theme/theme-provider";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { NoiseOverlay, ScrollProgress } from "@/components/effects/backdrop";
import { PageFrame } from "@/components/layout/frame";
import { Navbar } from "@/components/nav/navbar";
import { project } from "@/lib/content";

/**
 * Geist, per the design guidance this environment ships with: Geist, Manrope and
 * Geist Mono are the approved faces, and Inter, Roboto, Arial and Open Sans are
 * explicitly ruled out. Numbers use the mono face so every value on the page is
 * unambiguous.
 */
const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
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
      className={`${geistSans.variable} ${geistMono.variable}`}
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
            <PageFrame>
              <Navbar />
              <main id="main" className="relative">
                {children}
              </main>
            </PageFrame>
          </SmoothScroll>
          <NoiseOverlay />
        </ThemeProvider>
      </body>
    </html>
  );
}
