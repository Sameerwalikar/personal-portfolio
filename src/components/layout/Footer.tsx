"use client";

import dynamic from "next/dynamic";
import type { FooterColumn } from "@/components/layout/FuzzyGazeFooter";
import { portfolioData } from "@/data/portfolio";

const FuzzyGazeFooter = dynamic(
  () => import("@/components/layout/FuzzyGazeFooter"),
  {
    ssr: false,
    loading: () => (
      <footer
        className="w-full bg-[#189660]"
        style={{ minHeight: "clamp(640px, 88svh, 820px)" }}
        aria-hidden="true"
      />
    ),
  },
);

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Find me online",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/Sameerwalikar",
        external: true,
      },
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/sameer-walikar",
        external: true,
      },
      {
        label: "Instagram",
        href: "https://www.instagram.com/sameer.rw/?hl=en",
        external: true,
      },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Home", href: "#home" },
      { label: "Experience", href: "#experience" },
      { label: "Education", href: "#education" },
      { label: "Projects", href: "#projects" },
      { label: "Toolkit", href: "#toolkit" },
      { label: "Memories", href: "#memories" },
      { label: "Contact Me", href: "#contact" },
    ],
  },
];

export function Footer() {
  const { person } = portfolioData;

  return (
    <FuzzyGazeFooter
      wordmark="See you around!"
      wordmarkHref="#home"
      columns={FOOTER_COLUMNS}
      email={person.email}
      copyright={`© 2026 ${person.fullName}`}
      image="/images/footer/creature.webp"
      imageSmall="/images/footer/creature-960.webp"
      background="#189660"
    />
  );
}
