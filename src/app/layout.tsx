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
  metadataBase: new URL("https://sameerwalikar.tech"),
  title: {
    default: "Sameer Walikar | Full Stack Developer & AI Engineer",
    template: "%s | Sameer Walikar",
  },
  description:
    "Explore Sameer Walikar's portfolio featuring full-stack development, autonomous AI agents, intelligent automation, software engineering projects, experience and achievements.",
  authors: [{ name: person.fullName, url: "https://sameerwalikar.tech" }],
  creator: person.fullName,
  publisher: person.fullName,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://sameerwalikar.tech/",
    siteName: person.fullName,
    title: "Sameer Walikar | Full Stack Developer & AI Engineer",
    description:
      "Explore Sameer Walikar's portfolio featuring full-stack development, autonomous AI agents, intelligent automation, software engineering projects, experience and achievements.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Sameer Walikar — Full Stack Developer & AI Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sameer Walikar | Full Stack Developer & AI Engineer",
    description:
      "Explore Sameer Walikar's portfolio featuring full-stack development, autonomous AI agents, intelligent automation, software engineering projects, experience and achievements.",
    images: ["/og-image.png"],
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
