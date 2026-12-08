import type { Metadata } from "next";
import Link from "next/link";
import { Literata, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME } from "@/config/site";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemeSync } from "@/components/ThemeSync";
import { themeInitScript } from "@/lib/progress/keys";

const ui = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-ui", display: "swap" });
const read = Literata({ subsets: ["latin"], variable: "--font-read", display: "swap" });

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${ui.variable} ${read.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        <ThemeSync />
        <SiteHeader />
        <main id="konten" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="site-chrome no-print border-t border-line py-6 text-center text-sm text-muted">
          {SITE_NAME} bukan situs resmi SNPMB. <Link href="/tentang" className="underline">Tentang web ini</Link>
        </footer>
      </body>
    </html>
  );
}
