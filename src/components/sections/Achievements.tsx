"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { FolderSheet } from "@/components/sections/FrostedFolderLookbook";

const FrostedFolderLookbook = dynamic(
  () => import("@/components/sections/FrostedFolderLookbook"),
  { ssr: false },
);

const ACHIEVEMENT_SHEETS: FolderSheet[] = [
  {
    image: "/images/achievement/bwai.jpg",
    alt: "Build with AI International 24-Hour Hackathon — 1st Runner-Up",
    title: "Build with AI",
    code: "1st Runner-Up · 118 Teams",
    detail:
      "24 hours of relentless building, debugging, and problem-solving. Team Neon Noodles secured second place among 118 competing teams.",
    category: "Hackathon",
  },
  {
    image: "/images/achievement/gdg.jpg",
    alt: "Backend Heist hosted by GDG On Campus Presidency University — 3rd Place",
    title: "Backend Heist",
    code: "3rd Place · GDG",
    detail:
      "Turned backend engineering knowledge into practical solutions, securing third place in a real-world technical challenge hosted by GDG On Campus, Presidency University.",
    category: "Technical Competition",
  },
  {
    image: "/images/achievement/hackprix.jpg",
    alt: "HackPrix Season 2 in Hyderabad — Top 50 of 560 Teams",
    title: "HackPrix Season 2",
    code: "Top 50 of 560 Teams",
    detail:
      "Shortlisted among the top 50 teams at HackPrix in Hyderabad, transforming ambitious ideas into working prototypes under demanding deadlines.",
    category: "Hackathon",
    objectPosition: "50% 25%",
  },
  {
    image: "/images/achievement/aws.jpg",
    alt: "AWS Innovation Challenge 2026 — 3rd Place",
    title: "AWS Innovation Challenge",
    code: "3rd Place · 30-Hour Hackathon",
    detail:
      "Built OFFLYNE, an offline UPI payment solution designed to enable seamless transactions without internet connectivity, securing third place at the AWS Innovation Challenge 2026.",
    category: "Cloud & FinTech",
    organizer: "AWS Student Builder Group, Presidency University",
  },
  {
    image: "/images/achievement/buildforbanglore.jpeg",
    alt: "Build for Bangalore hackathon at REVA University — Top 10 of 700+ Teams",
    title: "Build for Bangalore",
    code: "Top 10 · 700+ Teams",
    detail:
      "Advanced from over 700 competing teams to the top 100 and ultimately the top 10 at Google's hackathon hosted at REVA University, earning Google goodies.",
    category: "Hackathon",
    objectPosition: "50% 20%",
  },
  {
    image: "/images/achievement/techsummit.jpeg",
    alt: "Bengaluru Tech Summit 2025 — VIP Attendee",
    title: "Bengaluru Tech Summit 2025",
    code: "VIP Attendee",
    detail:
      "Explored emerging technologies, ambitious startups, innovative products, and unconventional ideas as a VIP attendee at Bengaluru Tech Summit 2025.",
    category: "Technology Conference",
    objectPosition: "50% 25%",
  },
  {
    image: "/images/achievement/pes.jpeg",
    alt: "PES University Agentathon — Top 6 Finalist",
    title: "PES Agentathon",
    code: "Top 6 Finalist",
    detail:
      "Reached the top six at PES University's Agentathon, putting AI agent development and rapid problem-solving skills to the test.",
    category: "AI Agent Hackathon",
  },
];

export function Achievements() {
  const sectionRef = useRef<HTMLElement>(null);
  const [shouldLoadFolder, setShouldLoadFolder] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoadFolder(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadFolder(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="achievements"
      className="bg-background py-20 sm:py-28"
      aria-labelledby="achievements-heading"
    >
      <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-8">
        <h2
          id="achievements-heading"
          className="mb-8 text-2xl font-medium tracking-tight text-foreground sm:mb-10 sm:text-[28px]"
        >
          Achievements
        </h2>

        {/* Full semantic list for screen readers and SEO */}
        <ol className="sr-only">
          {ACHIEVEMENT_SHEETS.map((item) => (
            <li key={item.title}>
              <h3>
                {item.title} — {item.code}
              </h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ol>

        {shouldLoadFolder ? (
          <FrostedFolderLookbook
            title="ACHIEVEMENTS"
            subtitle="Personal Archive"
            line="Competitions & Experiences"
            footer="07 Entries"
            wordmark="SW"
            sheets={ACHIEVEMENT_SHEETS}
            openLabel="Explore achievements"
            closeLabel="Close archive"
            tint="#2BD78E"
            paper="#FBF9F5"
            background="#F4F2ED"
          />
        ) : (
          <div style={{ minHeight: "640px" }} aria-hidden="true" />
        )}
      </div>
    </section>
  );
}
