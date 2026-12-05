"use client";

import { useState } from "react";
import { EliasHero, type EliasBook } from "@/components/sections/EliasHero";
import Bb8Toggle from "@/components/ui/bb8-toggle";

const PROJECT_BOOKS: EliasBook[] = [
  {
    label: "Featured Engineering Project",
    title: "Autonomous CI/CD Agent",
    coverLines: ["AUTONOMOUS", "CI/CD", "AGENT"],
    topics: ["AI Agents", "DevOps", "Automation"],
    art: "cicd",
    colors: {
      cover: "#D3E3D2",
      type: "#172C23",
      spine: "#8FB59A",
    },
    chapter: "Case Study 01",
    chapterTitle: "When pipelines fix themselves",
    text: "An autonomous AI agent that diagnoses GitHub Actions failures, identifies root causes using repository context and generates corrective pull requests.",
  },
  {
    label: "Privacy Engineering",
    title: "D-Crypt",
    coverLines: ["D-CRYPT", "PRIVACY", "BY DESIGN"],
    topics: ["Security", "Privacy", "AI"],
    art: "dcrypt",
    colors: {
      cover: "#E2DAF0",
      type: "#29213D",
      spine: "#B4A6D8",
    },
    chapter: "Case Study 02",
    chapterTitle: "Privacy before transmission",
    text: "A privacy-preserving platform that detects sensitive information, redacts confidential data and enables controlled file sharing through one-time access codes.",
  },
  {
    label: "Intelligent Infrastructure",
    title: "Orqen AI",
    coverLines: ["ORQEN", "AI-NATIVE", "WORKSPACE"],
    topics: ["Multi-Agent Systems", "AI", "Workflows"],
    art: "orqen",
    colors: {
      cover: "#D3E6F1",
      type: "#172C3D",
      spine: "#A3C8DE",
    },
    chapter: "Case Study 03",
    chapterTitle: "Beyond the chatbot",
    text: "An AI-native enterprise workspace designed to deploy agents, orchestrate workflows and build intelligent data pipelines within a unified platform.",
  },
  {
    label: "Blockchain Infrastructure",
    title: "LaunchOS",
    coverLines: ["LAUNCH", "OS"],
    topics: ["Solana", "AI", "MCP"],
    art: "launchos",
    colors: {
      cover: "#F8DCCB",
      type: "#39241D",
      spine: "#EAB295",
    },
    chapter: "Case Study 04",
    chapterTitle: "From intelligence to execution",
    text: "An AI-native launchpad concept exploring how conversational intelligence, MCP and Solana infrastructure can simplify blockchain workflows.",
  },
];

export function Hero() {
  // true = real transparent editorial portrait (/profile.webp), false = pixel art (/images/pixel.png)
  const [isRealPhoto, setIsRealPhoto] = useState(true);

  const portrait = isRealPhoto
    ? {
        src: "/profile.webp",
        alt: "Sameer Walikar — Full Stack and AI Developer",
        width: 428,
        height: 708,
      }
    : {
        src: "/images/pixel.png",
        alt: "Sameer Walikar — pixel art portrait",
        width: 948,
        height: 1659,
      };

  const graphicModeControl = (
    <div className="inline-flex items-center gap-2.5 rounded-full border border-[#171412]/15 bg-[#FBF9F5]/90 px-3.5 py-1.5 shadow-sm">
      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#77736C] select-none whitespace-nowrap leading-none">
        Graphic Mode
      </span>
      <div style={{ fontSize: "5px" }} className="flex items-center">
        <Bb8Toggle checked={isRealPhoto} onChange={setIsRealPhoto} />
      </div>
    </div>
  );

  return (
    <EliasHero
      brand={{ name: "SW", href: "#" }}
      navStatus={{ label: "Available for Work", detail: "Bengaluru, India" }}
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
      portrait={portrait}
      books={PROJECT_BOOKS}
      bookCard={{
        href: "#work",
        open: "Open",
        close: "Close and show the next project",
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
        bookCycle: 5,
        letter: {
          perCharacter: 0.055,
          pauseAfterPunctuation: 0.3,
          beforeSeal: 3,
          press: 0.8,
          sealHold: 4.8,
        },
      }}
      graphicModeControl={graphicModeControl}
    />
  );
}
