"use client";

import React from "react";
import { portfolioData } from "@/data/portfolio";

export function Footer() {
  const year = new Date().getFullYear();
  const { person } = portfolioData;

  return (
    <footer className="w-full border-t border-border bg-surface">
      <div className="section-container py-12 md:py-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Thanks for Visiting
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              I appreciate you taking the time to explore my work. Let&apos;s build something great together.
            </p>
          </div>

          <div className="flex flex-col gap-1 md:text-right">
            <p className="font-semibold text-foreground">{person.fullName}</p>
            <p className="text-sm text-muted">
              {person.title} · <span className="india-underline">{person.location}</span>
            </p>
            <p className="mt-2 text-xs text-muted">
              © {year} {person.fullName}. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
