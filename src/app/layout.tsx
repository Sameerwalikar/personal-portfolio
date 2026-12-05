import type { Metadata } from "next";
import { Manrope } from "next/font/google";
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
      <head>
        {/* Inter 900 is retained exclusively for the protected SAMEER WALIKAR hero display typography */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${manrope.variable} ${crayonFont.variable} antialiased`}>
        <ScrollProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </ScrollProvider>
      </body>
    </html>
  );
}
