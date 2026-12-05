"use client";

import { EliasHero, type EliasBook } from "@/components/sections/EliasHero";

const ACHIEVEMENT_BOOKS: EliasBook[] = [
  {
    label: "1st Runner-Up — Build With AI",
    title: "Build With AI",
    coverKicker: ["1ST", "RUNNER-UP"],
    coverLines: ["BUILD", "WITH AI"],
    topics: ["International", "AI", "24 Hours"],
    art: "bwai",
    colors: {
      cover: "#DCEFE5",
      type: "#183D2D",
      spine: "#82B99D",
    },
    chapter: "Achievement 01",
    chapterTitle: "Building against the clock.",
    text: "Secured first runner-up at the Build With AI International 24-Hour Hackathon hosted at Presidency University. The experience reinforced my interest in building intelligent solutions, collaborating under pressure and turning ideas into working software within demanding time constraints.",
  },
  {
    label: "Winner — Backend Heist",
    title: "Backend Heist",
    coverKicker: ["3RD", "PLACE"],
    coverLines: ["BACKEND", "HEIST"],
    topics: ["Backend", "Engineering", "GDG"],
    art: "heist",
    colors: {
      cover: "#E0E5F1",
      type: "#26354D",
      spine: "#A1AFCB",
    },
    chapter: "Achievement 02",
    chapterTitle: "Behind every great interface.",
    text: "Secured third place at Backend Heist, organized by GDG Presidency University. The achievement reflects my interest in backend engineering, problem-solving and building the systems that power reliable software beyond the visible interface.",
  },
  {
    label: "Winner — AWS Innovation Challenge",
    title: "AWS Innovation Challenge",
    coverKicker: ["3RD", "PLACE"],
    coverLines: ["AWS", "INNOVATION", "CHALLENGE"],
    topics: ["AWS", "Cloud", "30 Hours"],
    art: "aws",
    colors: {
      cover: "#EDE5D2",
      type: "#403B29",
      spine: "#C5B58D",
    },
    chapter: "Achievement 03",
    chapterTitle: "Thirty hours. One team. A podium finish.",
    text: "Our team, Neon Noodles, secured third place at the AWS Innovation Challenge 2026, a 30-hour offline hackathon organized by the AWS Student Builder Group at Presidency University, Bengaluru, on September 29–30, 2026.",
    meta: [
      { label: "Team", value: "Neon Noodles" },
      { label: "Venue", value: "Presidency University, Bengaluru" },
    ],
  },
  {
    label: "Beyond the Code",
    title: "Built to Solve",
    coverLines: ["BUILT", "TO", "SOLVE."],
    topics: ["Curiosity", "Engineering", "Purpose"],
    art: "philosophy",
    colors: {
      cover: "#E4DEF0",
      type: "#332B47",
      spine: "#B2A3D0",
    },
    chapter: "A Personal Note",
    chapterTitle: "I don't just write code. I build systems that work.",
    text: "I'm drawn to problems that require more than a straightforward solution. Whether it's an AI agent diagnosing failed pipelines, a privacy platform protecting sensitive information or an intelligent enterprise workflow, I enjoy understanding how systems work and finding ways to make them better.",
  },
];

export function Hero() {
  return (
    <EliasHero
      brand={{ name: "SW", href: "#" }}
      navStatus={{ label: "", detail: "Bengaluru, India" }}
      navLinks={{
        left: [
          { label: "Work", href: "#work" },
          { label: "Background", href: "#education" },
        ],
        right: [
          { label: "Skills", href: "#skills" },
          { label: "Awards", href: "#achievements" },
          { label: "Contact", href: "#contact" },
        ],
      }}
      navCta={{ label: "Contact Me", href: "/contact" }}
      name={{ first: "SAMEER", last: "WALIKAR" }}
      intro={{
        roles: ["FULL STACK", "AI", "ENGINEER"],
        headline: ["Building software", "that thinks, acts", "and solves."],
        description:
          "I'm a Computer Engineering student from India, building full-stack applications, autonomous AI agents and intelligent systems that solve real-world problems.",
      }}
      portrait={{
        src: "/profile.webp",
        alt: "Sameer Walikar — Full Stack and AI Developer",
        width: 428,
        height: 708,
      }}
      books={ACHIEVEMENT_BOOKS}
      bookCard={{
        href: "#achievements",
        open: "Open",
        close: "Close and show the next publication",
        folio: "1",
      }}
      letter={{
        eyebrow: "A LETTER TO TOMORROW",
        greeting: "Dear tomorrow,",
        stamp: "SEAL & SEND",
        postmark: "TOMORROW",
        seal: "SW",
        sealing: "SEALED FOR TOMORROW",
        counter: "LETTER",
        messages: [
          "I will build systems that solve real problems, not just look good in a demo.",
          "I will understand why something breaks, not just how to fix it.",
          "I will build AI that does more than respond. It should reason, act, and solve.",
          "I will keep building, even when the results take longer than expected.",
        ],
      }}
      socialLinks={[
        { label: "GitHub", href: "https://github.com/Sameerwalikar" },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/sameer-walikar" },
        { label: "LeetCode", href: "https://leetcode.com/u/sameerwalikar999" },
      ]}
      motion={{
        bookCycle: 6,
        letter: {
          perCharacter: 0.055,
          pauseAfterPunctuation: 0.3,
          beforeSeal: 3,
          press: 0.8,
          sealHold: 4.8,
        },
      }}
    />
  );
}
