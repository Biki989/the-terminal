import type { Metadata } from "next";
import { Space_Grotesk, Cormorant_Garamond, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getSiteUrl } from "@/lib/site-url";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "THE TERMINAL — Retail · Food · Fun",
    template: "%s | THE TERMINAL",
  },
  description:
    "From Lines to Life: A 24×7 food, retail, and cultural architectural destination inspired by the heritage lines of Guwahati Railway Station.",
  openGraph: {
    title: "THE TERMINAL — From Lines to Life",
    description:
      "Interactive 3D architectural destination featuring 40+ illustrative culinary identities, 250 dining seats, and heritage station inspiration.",
    type: "website",
    images: [{ url: "/media/architecture/pavilion-twilight.png", width: 1280, height: 720, alt: "THE TERMINAL Heritage Pavilion" }],
  },
  icons: {
    icon: "/brand/terminal-logo.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${cormorant.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-[#761E1A] text-[#F2E8D8]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
