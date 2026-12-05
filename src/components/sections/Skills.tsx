"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ExtraBadgeRow } from "@/components/skills/ExtraBadgeRow";
import { FolderDeck } from "@/components/skills/FolderDeck";
import { SkillsDoodles } from "@/components/skills/SkillsDoodles";
import { FolderItem } from "@/data/folders";

const FinderModal = dynamic(
  () => import("@/components/skills/FinderModal").then((m) => m.FinderModal),
  { ssr: false },
);

export function Skills() {
  const [selectedFolder, setSelectedFolder] = useState<FolderItem | null>(null);

  return (
    <section
      id="toolkit"
      className="scroll-mt-24 pt-12 pb-24 sm:pt-16 sm:pb-32 relative overflow-hidden"
      aria-labelledby="skills-heading"
    >
      <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-8 relative">
        {/* Section Heading */}
        <h2
          id="skills-heading"
          className="mb-10 text-2xl font-medium tracking-tight text-foreground sm:mb-12 sm:text-[28px]"
        >
          My little{" "}
          <span className="relative inline-block px-1.5">
            {/* Hand-drawn green crayon highlighter behind "toolkit" */}
            <svg
              aria-hidden="true"
              viewBox="0 0 140 44"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -inset-x-1.5 bottom-[2%] -z-0 h-[76%] w-[calc(100%+12px)] overflow-visible"
            >
              <path
                d="M4 26 C 28 21, 62 25, 92 22 C 114 20, 126 22, 136 20"
                fill="none"
                stroke="#2BD78E"
                strokeOpacity="0.34"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <path
                d="M7 29 C 34 25, 70 29, 102 25 C 118 23, 128 26, 134 24"
                fill="none"
                stroke="#2BD78E"
                strokeOpacity="0.22"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray="16 2 8 1.5"
              />
            </svg>
            <span className="relative z-10 text-foreground">toolkit</span>
          </span>
          .
        </h2>

        {/* Pinned Badges Row */}
        <ExtraBadgeRow />

        {/* Folder Deck with subtle hand-drawn doodles */}
        <div className="relative">
          <SkillsDoodles />
          <FolderDeck onSelectFolder={(folder) => setSelectedFolder(folder)} />
        </div>

        {/* Finder Detail Modal (loaded on demand when a folder is opened) */}
        {selectedFolder && (
          <FinderModal
            folder={selectedFolder}
            onClose={() => setSelectedFolder(null)}
          />
        )}
      </div>
    </section>
  );
}
