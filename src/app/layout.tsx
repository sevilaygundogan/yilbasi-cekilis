import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Snowfall } from "@/ui/components/Snowfall";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yılbaşı Çekilişi",
  description: "Arkadaşlarınla gizli Noel Baba çekilişi yap. Herkes sadece kendi kağıdını görür.",
};

export const viewport: Viewport = { themeColor: "#0b1f2a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Mountains+of+Christmas:wght@700&family=Nunito:wght@400;600;800&display=swap"
        />
      </head>
      <body>
        <Snowfall />
        <div className="hills" aria-hidden="true" />
        <main className="page">
          <header className="masthead">
            <Link href="/" className="brand">
              <span className="brand-tree" aria-hidden="true">🎄</span>
              <h1>Yılbaşı Çekilişi</h1>
            </Link>
            <p className="tagline">Gizli Noel Baba · herkes sadece kendi kağıdını görür</p>
          </header>
          {children}
        </main>
      </body>
    </html>
  );
}
