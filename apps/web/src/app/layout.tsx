import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import { siteUrl } from "@/lib/seo";
import "@/styles/globals.css";

const geist = localFont({
  src: "../fonts/geist-variable.ttf",
  variable: "--font-geist",
  display: "swap",
  weight: "100 900",
});

const geistMono = localFont({
  src: "../fonts/geist-mono-variable.ttf",
  variable: "--font-geist-mono",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Oddstate",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${geistMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
