"use client";

import FuzzyGazeFooter, { type FooterColumn } from "@/components/layout/FuzzyGazeFooter";
import { portfolioData } from "@/data/portfolio";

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
      { label: "Home", href: "#hero" },
      { label: "Projects", href: "#work" },
      { label: "Background", href: "#education" },
      { label: "Skills", href: "#skills" },
      { label: "Memories", href: "#achievements" },
      { label: "Contact", href: "#contact" },
    ],
  },
];

export function Footer() {
  const { person } = portfolioData;

  return (
    <FuzzyGazeFooter
      wordmark="See you around!"
      wordmarkHref="#hero"
      columns={FOOTER_COLUMNS}
      email={person.email}
      copyright={`© 2026 ${person.fullName}`}
      image="/images/footer/creature.webp"
      imageSmall="/images/footer/creature-960.webp"
      background="#189660"
    />
  );
}
