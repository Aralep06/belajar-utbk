import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Literata, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME } from "@/config/site";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemeSync } from "@/components/ThemeSync";
import { ServiceWorker } from "@/components/ServiceWorker";
import { themeInitScript } from "@/lib/progress/keys";
import { AuthSync } from "@/auth/components/AuthSync";
import { GuestBanner } from "@/auth/components/GuestBanner";

const ui = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-ui", display: "swap" });
const read = Literata({ subsets: ["latin"], variable: "--font-read", display: "swap" });

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  appleWebApp: { title: SITE_NAME, statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f3ec" },
    { media: "(prefers-color-scheme: dark)", color: "#11161b" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${ui.variable} ${read.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        <ThemeSync />
        <ServiceWorker />
        <SiteHeader />
        <GuestBanner />
        <AuthSync />
        <main id="konten" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="site-chrome no-print border-t border-line py-6 text-center text-sm text-muted">
          <p>{SITE_NAME} bukan situs resmi SNPMB.</p>
          <nav aria-label="Informasi situs" className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
            <Link href="/tentang" className="underline">
              Tentang
            </Link>
            <Link href="/privasi" className="underline">
              Kebijakan Privasi
            </Link>
            <Link href="/ketentuan" className="underline">
              Ketentuan Layanan
            </Link>
          </nav>
        </footer>
      </body>
    </html>
  );
}
