import type { Metadata, Viewport } from "next";
import { Noto_Sans_Devanagari, Poppins } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import {
  ThemeProvider,
  THEME_BOOT_SCRIPT,
} from "@/components/layout/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { I18nProvider } from "@/lib/i18n/client";
import { getT } from "@/lib/i18n/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

// Poppins has no Devanagari glyphs; the browser falls back to this per glyph.
const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-devanagari",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return {
    metadataBase: new URL(
      process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    ),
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
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121110" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { locale } = await getT();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${devanagari.variable} font-sans min-h-screen`}
      >
        <Script id="theme-boot" strategy="beforeInteractive">
          {THEME_BOOT_SCRIPT}
        </Script>
        <I18nProvider locale={locale}>
        <ThemeProvider>
          <div className="relative flex min-h-screen flex-col">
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
