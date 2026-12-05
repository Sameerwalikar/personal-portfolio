"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { FolderItem } from "@/data/folders";

interface FolderCardProps {
  folder: FolderItem;
  index: number;
  isSelected?: boolean;
  onClick: () => void;
}

export function FolderCard({ folder, isSelected, onClick }: FolderCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const reducedMotion = useReducedMotion();
  const active = isHovered || isSelected;

  const papers = folder.previewPapers;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Open ${folder.title} folder (${folder.count})`}
      className="group relative flex flex-col items-center cursor-pointer select-none rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      style={{
        perspective: "1000px",
        WebkitPerspective: "1000px",
      }}
    >
      {/* Folder Container with subtle lift animation */}
      <motion.div
        className="relative w-36 sm:w-44 aspect-[4/3] flex items-center justify-center"
        animate={
          reducedMotion
            ? { y: 0, scale: 1 }
            : {
                y: active ? -8 : 0,
                scale: active ? 1.04 : 1,
              }
        }
        transition={{
          duration: 0.32,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {/* ── 1. Folder Back Panel (darker matte green) ── */}
        <div
          className="absolute inset-x-0 bottom-0 top-[12%] rounded-xl border border-[#0E5435]/55 overflow-hidden"
          style={{
            background: "linear-gradient(145deg, #147A4E, #0F5D3B)",
            boxShadow: "0 8px 20px -6px rgba(20, 56, 40, 0.28)",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-white/5 pointer-events-none" />
        </div>

        {/* Folder Top Tab Notch (darker matte green) */}
        <div
          className="absolute left-2 top-[3%] w-[42%] h-[14%] rounded-t-lg border-t border-l border-r border-[#0E5435]/55"
          style={{
            background: "linear-gradient(135deg, #168254, #116641)",
            clipPath: "polygon(0 0, 85% 0, 100% 100%, 0 100%)",
          }}
        />

        {/* ── 2. Sandwiched Preview Papers (Fanning Outward) ── */}
        <div className="absolute inset-x-3 inset-y-2 z-10 pointer-events-none">
          {papers.map((paper, pIdx) => {
            let restX = 0;
            const restY = 2;
            let restRotate = 0;

            let activeX = 0;
            let activeY = -30;
            let activeRotate = 0;
            let activeScale = 1.1;

            if (papers.length === 2) {
              if (pIdx === 0) {
                restX = -6;
                restRotate = -4;
                activeX = -18;
                activeY = -28;
                activeRotate = -9;
              } else {
                restX = 6;
                restRotate = 4;
                activeX = 18;
                activeY = -28;
                activeRotate = 9;
              }
            } else if (papers.length >= 3) {
              if (pIdx === 0) {
                restX = -10;
                restRotate = -6;
                activeX = -26;
                activeY = -28;
                activeRotate = -13;
              } else if (pIdx === 1) {
                restX = 10;
                restRotate = 6;
                activeX = 26;
                activeY = -28;
                activeRotate = 13;
              } else {
                restX = 0;
                restRotate = 0;
                activeX = 0;
                activeY = -36;
                activeRotate = 0;
                activeScale = 1.14;
              }
            }

            return (
              <motion.div
                key={paper.title + pIdx}
                className="absolute left-1/2 bottom-3 w-[72%] h-[82%] -translate-x-1/2 rounded-lg border border-[#DDDCD5] bg-[#FBF9F5] p-2 overflow-hidden flex flex-col justify-between"
                style={{
                  transformOrigin: "bottom center",
                  boxShadow: active
                    ? "0 10px 22px -4px rgba(23, 20, 18, 0.16)"
                    : "0 4px 10px -2px rgba(23, 20, 18, 0.08)",
                  zIndex: pIdx === 2 ? 3 : pIdx === 0 ? 2 : 1,
                }}
                animate={
                  reducedMotion
                    ? {
                        x: `calc(-50% + ${restX}px)`,
                        y: restY,
                        rotate: restRotate,
                        scale: 0.95,
                        opacity: 0.92,
                      }
                    : {
                        x: `calc(-50% + ${active ? activeX : restX}px)`,
                        y: active ? activeY : restY,
                        rotate: active ? activeRotate : restRotate,
                        scale: active ? activeScale : 0.95,
                        opacity: active ? 1 : 0.9,
                      }
                }
                transition={{
                  duration: 0.36,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {/* Header / Title */}
                <div className="border-b border-[#E8E5DE] pb-1 flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#77736C] truncate">
                    {paper.title}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#189660] shrink-0" />
                </div>

                {/* Real Thumbnails / Items Grid */}
                <div className="my-auto grid grid-cols-2 gap-1.5 py-1">
                  {paper.items.slice(0, 4).map((item, itemIdx) => (
                    <div
                      key={item.label + itemIdx}
                      className="flex items-center gap-1 overflow-hidden rounded bg-[#F4F2ED] p-0.5"
                    >
                      <div className="relative h-4 w-4 shrink-0 rounded-sm overflow-hidden bg-[#FBF9F5]">
                        <Image
                          src={item.icon}
                          alt={item.label}
                          fill
                          sizes="16px"
                          className="object-contain p-0.5"
                        />
                      </div>
                      <span className="truncate text-[8px] font-medium leading-none text-[#171412]">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Bottom detail indicator */}
                <div className="flex items-center justify-between text-[7px] text-[#77736C]">
                  <span className="truncate">
                    {paper.items[0]?.sublabel || `${paper.items.length} items`}
                  </span>
                  <span className="text-[#189660] font-semibold">VIEW</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── 3. Front Flap (Softer matte green, tactile finish) ── */}
        <motion.div
          className="absolute inset-x-0 bottom-0 h-[68%] rounded-xl border border-[#147A4E]/55 z-20 overflow-hidden"
          style={{
            transformOrigin: "bottom center",
            background: "linear-gradient(155deg, #21A66E, #189660)",
            boxShadow:
              "inset 0 1px 0 rgba(251, 249, 245, 0.28), 0 -1px 0 rgba(15, 93, 59, 0.25), 0 10px 20px -6px rgba(20, 56, 40, 0.28)",
          }}
          animate={
            reducedMotion
              ? { rotateX: 0, y: 0 }
              : {
                  rotateX: active ? -30 : 0,
                  y: active ? 2 : 0,
                }
          }
          transition={{
            duration: 0.36,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {/* Subtle matte paper-like shading */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/10 pointer-events-none" />

          {/* Center Folder Category Label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#FBF9F5]/95">
              {folder.category}
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* ── Metadata below Folder ── */}
      <div className="mt-3.5 flex flex-col items-center text-center">
        <h3 className="text-sm font-bold text-foreground tracking-tight transition-colors duration-250 group-hover:text-accent">
          {folder.title}
        </h3>
        <span className="text-xs font-medium text-muted">
          {folder.count}
        </span>
      </div>
    </div>
  );
}
