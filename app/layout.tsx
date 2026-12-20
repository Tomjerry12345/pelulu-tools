import type { Metadata } from "next";
import Script from "next/script";
import { Nunito, Rajdhani } from "next/font/google";
import "./globals.css";
import MotionProvider from "@/components/motion/MotionProvider";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-nunito",
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-rajdhani",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pelulu-tools.vercel.app"),
  title: "Pelulu Tools - Toram Online Tools",
  description:
    "A collection of tools for Toram Online — EXP Calculator, Xtal weapon stats, item search, and more.",
  authors: [
    {
      name: "Andri Alfiandi (Ayanokoji Kyo)",
      url: "https://github.com/Tomjerry12345",
    },
  ],
  robots: "index, follow",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Pelulu Tools - Toram Online Tools",
    description:
      "A collection of tools for Toram Online — EXP Calculator, Xtal weapon stats, item search, and more.",
    url: "https://pelulu-tools.vercel.app",
    siteName: "Pelulu Tools",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Pelulu Tools - Toram Online Tools",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pelulu Tools - Toram Online Tools",
    description:
      "A collection of tools for Toram Online — EXP Calculator, Xtal weapon stats, item search, and more.",
    images: ["/og-image.png"],
  },
  verification: {
    google: "_mmLYZJ5daPGN4C8I_dzV7eZkrkfDybeoMqhbZBuxjc",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className="w-full"
      suppressHydrationWarning
      style={{ margin: 0, padding: 0, width: "100%", overflowX: "hidden" }}
    >
      <head>
        {/* Terapkan tema tersimpan / preferensi perangkat sebelum halaman tampil (anti-kedip) */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem('pelulu-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})();`}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-BKWPS7MV39"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-BKWPS7MV39');
          `}
        </Script>
      </head>
      <body
        className={`${nunito.variable} ${rajdhani.variable}`}
        style={{
          margin: 0,
          padding: 0,
          width: "100%",
          minHeight: "100vh",
          overflowX: "hidden",
        }}
      >
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
