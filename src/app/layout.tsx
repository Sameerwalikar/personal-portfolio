import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import localFont from "next/font/local";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { portfolioData } from "@/data/portfolio";
import { ScrollProvider } from "@/components/layout/scroll-provider";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

// Self-hosted at build time via next/font (zero runtime Google Fonts requests)
const interDisplay = Inter({
  subsets: ["latin"],
  weight: "900",
  variable: "--font-inter-display",
  display: "swap",
});

const crayonFont = localFont({
  src: "../../font/Pencilpetefont-844B.otf",
  weight: "400",
  style: "normal",
  variable: "--font-crayon",
  display: "swap",
});

const { person } = portfolioData;

export const metadata: Metadata = {
  title: `${person.fullName} | ${person.title}`,
  description: person.summary,
  keywords: [
    "Sameer Walikar",
    "Full Stack Developer",
    "React",
    "Next.js",
    "Blockchain",
    "Bengaluru",
    "Computer Engineering",
  ],
  authors: [{ name: person.fullName }],
  openGraph: {
    title: `${person.fullName} | ${person.title}`,
    description: person.heroTagline,
    type: "website",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${interDisplay.variable} ${crayonFont.variable} antialiased`}>
        <ScrollProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </ScrollProvider>
      </body>
    </html>
  );
}
