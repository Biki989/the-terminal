import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getSiteUrl } from "@/lib/site-url";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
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
    "From Lines to Life: A 24×7 culinary, retail, and cultural destination inspired by Guwahati Railway Station journeys, curated in aubergine, ice silver, lavender, and marigold.",
  openGraph: {
    title: "THE TERMINAL — From Lines to Life",
    description:
      "3D kinetic portfolio & architectural culinary concourse featuring 40+ illustrative restaurant studios and 250 commons seats.",
    type: "website",
    images: [
      {
        url: "/media/architecture/terminal-aubergine-atrium.jpg",
        width: 1280,
        height: 720,
        alt: "THE TERMINAL Vaulted Aubergine & Ice Silver Concourse",
      },
    ],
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
      className={`${jakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-[#170D20] text-[#EEF2F8]">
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
