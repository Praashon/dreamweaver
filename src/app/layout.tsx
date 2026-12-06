import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Newsreader, Noto_Sans_Devanagari, Poppins } from "next/font/google";
import type { ReactNode } from "react";
import {
  ThemeProvider,
  THEME_COOKIE,
  type Theme,
} from "@/components/layout/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { I18nProvider } from "@/lib/i18n/client";
import { getT } from "@/lib/i18n/server";
import { CelestialBackdrop } from "@/components/motion/celestial-backdrop";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

// Optical-size editorial serif for dream titles, shlokas, and display headings.
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

// Poppins has no Devanagari glyphs; the browser falls back to this per glyph.
const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-devanagari",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  const siteUrl =
    process.env.BETTER_AUTH_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: t("meta.title"),
      template: "%s · Dreamweaver",
    },
    description: t("meta.description"),
    openGraph: {
      title: t("meta.title"),
      description: t("meta.description"),
      type: "website",
      images: ["/og.svg"],
    },
    icons: {
      icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    },
  };
}
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfbf9" },
    { media: "(prefers-color-scheme: dark)", color: "#121110" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [{ locale }, cookieStore] = await Promise.all([getT(), cookies()]);
  const initialTheme: Theme =
    cookieStore.get(THEME_COOKIE)?.value === "dark" ? "dark" : "light";
  return (
    <html
      lang={locale}
      className={initialTheme === "dark" ? "dark" : undefined}
      suppressHydrationWarning
    >
      <body
        className={`${poppins.variable} ${newsreader.variable} ${devanagari.variable} font-sans min-h-screen`}
      >
        <I18nProvider locale={locale}>
          <ThemeProvider initialTheme={initialTheme}>
            <CelestialBackdrop />
            <div className="relative z-10 flex min-h-screen flex-col">
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <SiteFooter />
            </div>
            <Toaster position="top-center" richColors closeButton />
          </ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
