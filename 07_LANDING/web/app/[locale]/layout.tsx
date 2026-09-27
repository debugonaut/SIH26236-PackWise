import type { Metadata, Viewport } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import "../globals.css";

import { ThemeProvider, themeScript } from "@/components/theme/theme-provider";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { NoiseOverlay } from "@/components/effects/backdrop";
import { SiteLayout } from "@/components/layout/site-layout";
import { project } from "@/lib/content";

/**
 * Google Sans loaded locally from public/fonts, matching the Freebuff interface
 * typography with full variable weights (400-700) and JetBrains Mono for numerals.
 */
const googleSans = localFont({
  src: [
    {
      path: "../../public/fonts/google-sans.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../../public/fonts/google-sans-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  variable: "--font-google-sans",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../../public/fonts/jetbrains-mono.woff2",
  variable: "--font-jetbrains-mono",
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
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f3ef" },
    { media: "(prefers-color-scheme: dark)", color: "#171310" },
  ],
};

import { AuthProvider } from "@/components/providers/auth-provider";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { notFound } from "next/navigation";

export default async function RootLayout({ 
  children,
  params
}: { 
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${googleSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        {/*
         * Runs before paint so the page never flashes the wrong theme. It goes
         * through `next/script` rather than a bare <script>: React 19 only runs
         * a bare tag on the server, so every client render logged a console
         * error about scripts inside components never executing.
         */}
        <Script id="theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
      </head>
      <body className="font-sans antialiased">
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <AuthProvider>
              <SmoothScroll>
                <SiteLayout>{children}</SiteLayout>
              </SmoothScroll>
              <NoiseOverlay />
            </AuthProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
