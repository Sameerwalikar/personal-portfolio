"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, Minus, Square, ExternalLink } from "lucide-react";
import { FolderItem } from "@/data/folders";
import { BADGE_GROUPS } from "@/data/badgeLinks";
import { CERTIFICATES } from "@/data/certificates";

interface FinderModalProps {
  folder: FolderItem | null;
  onClose: () => void;
}

function formatBadgeName(alt: string): string {
  return alt
    .replace(/\s+badge$/i, "")
    .replace(/^GitHub\s+/i, "")
    .replace(/^HackerRank\s+/i, "")
    .replace(/^LeetCode\s+/i, "")
    .replace(/^Google Cloud\s+skill\s+/i, "Cloud Skill ")
    .replace(/^Cisco certification$/i, "Cisco Certified");
}

function getBadgeIssuer(alt: string): string {
  if (/^GitHub\b/i.test(alt)) return "GitHub";
  if (/^HackerRank\b/i.test(alt)) return "HackerRank";
  if (/^LeetCode\b/i.test(alt)) return "LeetCode";
  if (/^Google Cloud\b/i.test(alt)) return "Google Cloud";
  if (/^Cisco\b/i.test(alt)) return "Cisco";
  return "";
}

export function FinderModal({ folder, onClose }: FinderModalProps) {
  const [activeTab, setActiveTab] = useState<string>("");
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const reducedMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const checkTheme = () => {
      const docTheme = document.body.getAttribute("data-theme");
      setTheme(docTheme === "dark" ? "dark" : "light");
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!folder) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const win = window as unknown as { __lenis?: { stop: () => void; start: () => void } };
    if (win.__lenis) {
      win.__lenis.stop();
    }
    document.body.style.overflow = "hidden";

    if (folder.id === "stats") setActiveTab("github");
    else if (folder.id === "badges") setActiveTab("github-badges");
    else if (folder.id === "achievements") setActiveTab("all-certs");
    else if (folder.id === "hobbies") setActiveTab("languages");
    else if (folder.id === "system-info") setActiveTab("laptop");

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      if (win.__lenis) {
        win.__lenis.start();
      }
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [folder, onClose]);

  return (
    <AnimatePresence>
      {folder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8">
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-[#171412]/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            onClick={onClose}
          />

          {/* Finder Window */}
          <motion.div
            className="relative flex max-h-[84vh] min-h-[380px] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DDDCD5] bg-[#FBF9F5] shadow-[0_24px_60px_-16px_rgba(23,20,18,0.28)] sm:max-h-[620px]"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="finder-title"
          >
            {/* ── Titlebar with macOS Window Controls (no green status dot) ── */}
            <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#DDDCD5] bg-[#F4F2ED] px-4 select-none">
              <div className="flex min-w-[72px] items-center gap-2">
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close window"
                  className="group flex h-3 w-3 items-center justify-center rounded-full bg-[#ff5f56] transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <X className="h-2 w-2 text-black/65 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Minimize window"
                  className="group flex h-3 w-3 items-center justify-center rounded-full bg-[#ffbd2e] transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Minus className="h-2 w-2 text-black/65 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
                <button
                  type="button"
                  aria-label="Maximize window"
                  className="group flex h-3 w-3 items-center justify-center rounded-full bg-[#27c93f] transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Square className="h-1.5 w-1.5 text-black/65 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-[13px] font-semibold tracking-tight text-[#171412]">
                <span id="finder-title">{folder.title}</span>
                <span className="font-normal text-[#77736C]">— Finder</span>
              </div>

              <div className="min-w-[72px] text-right">
                <span className="text-[11px] font-medium text-[#77736C]">{folder.count}</span>
              </div>
            </div>

            {/* ── Main Layout: Sidebar Tabs + Content Area ── */}
            <div className="flex flex-1 flex-col overflow-hidden sm:flex-row">
              {/* Sidebar */}
              <aside className="shrink-0 border-b border-[#DDDCD5] bg-[#EFE9DF]/85 p-3 sm:w-52 sm:border-b-0 sm:border-r sm:overflow-y-auto">
                <p className="hidden px-2.5 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#77736C] sm:block">
                  Categories
                </p>

                {folder.id === "stats" && (
                  <div className="flex gap-1.5 overflow-x-auto sm:flex-col sm:space-y-1 sm:gap-0">
                    <SidebarButton
                      active={activeTab === "github"}
                      onClick={() => setActiveTab("github")}
                      icon="/images/whatiuse/platform/github.png"
                      label="GitHub Stats"
                    />
                    <SidebarButton
                      active={activeTab === "leetcode"}
                      onClick={() => setActiveTab("leetcode")}
                      icon="/images/whatiuse/platform/leetcode-color.png"
                      label="LeetCode Stats"
                    />
                  </div>
                )}

                {folder.id === "badges" && (
                  <div className="flex gap-1.5 overflow-x-auto sm:flex-col sm:space-y-1 sm:gap-0">
                    <SidebarButton
                      active={activeTab === "github-badges"}
                      onClick={() => setActiveTab("github-badges")}
                      icon="/images/whatiuse/platform/github.png"
                      label="GitHub Badges"
                    />
                    <SidebarButton
                      active={activeTab === "coding-badges"}
                      onClick={() => setActiveTab("coding-badges")}
                      icon="/images/whatiuse/platform/hackerrank-color.png"
                      label="Coding & LeetCode"
                    />
                    <SidebarButton
                      active={activeTab === "gcp-badges"}
                      onClick={() => setActiveTab("gcp-badges")}
                      icon="/images/badges/gcp/0.png"
                      label="Google Cloud (GCP)"
                    />
                    <SidebarButton
                      active={activeTab === "cisco-badges"}
                      onClick={() => setActiveTab("cisco-badges")}
                      icon="/images/badges/cisco/cisco.png"
                      label="Cisco Network"
                    />
                  </div>
                )}

                {folder.id === "achievements" && (
                  <div className="flex gap-1.5 overflow-x-auto sm:flex-col sm:space-y-1 sm:gap-0">
                    <SidebarButton
                      active={activeTab === "all-certs"}
                      onClick={() => setActiveTab("all-certs")}
                      icon="/images/cert-btn.png"
                      label="All Certificates"
                    />
                  </div>
                )}

                {folder.id === "hobbies" && (
                  <div className="flex gap-1.5 overflow-x-auto sm:flex-col sm:space-y-1 sm:gap-0">
                    <SidebarButton
                      active={activeTab === "languages"}
                      onClick={() => setActiveTab("languages")}
                      icon="/images/whatiuse/languages/typescript.png"
                      label="Languages & Frameworks"
                    />
                    <SidebarButton
                      active={activeTab === "database"}
                      onClick={() => setActiveTab("database")}
                      icon="/images/whatiuse/database/mongodb.png"
                      label="Databases"
                    />
                    <SidebarButton
                      active={activeTab === "tools"}
                      onClick={() => setActiveTab("tools")}
                      icon="/images/whatiuse/ide/vscode.png"
                      label="IDEs & AI Tools"
                    />
                    <SidebarButton
                      active={activeTab === "platforms"}
                      onClick={() => setActiveTab("platforms")}
                      icon="/images/whatiuse/platform/github.png"
                      label="Platforms & OS"
                    />
                  </div>
                )}

                {folder.id === "system-info" && (
                  <div className="flex gap-1.5 overflow-x-auto sm:flex-col sm:space-y-1 sm:gap-0">
                    <SidebarButton
                      active={activeTab === "laptop"}
                      onClick={() => setActiveTab("laptop")}
                      icon="/images/whatiuse/os/windows.png"
                      label="ASUS Gaming V16"
                    />
                    <SidebarButton
                      active={activeTab === "mobile"}
                      onClick={() => setActiveTab("mobile")}
                      icon="/images/whatiuse/os/ios.jpg"
                      label="Apple iPhone 13"
                    />
                  </div>
                )}
              </aside>

              {/* Content Pane */}
              <main className="flex-1 overflow-y-auto bg-[#FBF9F5] p-4 sm:p-6">
                <motion.div
                  key={activeTab}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* ── 1. Stats Tabs ── */}
                  {folder.id === "stats" && (
                    <div className="space-y-5">
                      {activeTab === "github" && (
                        <div>
                          <div className="mb-4 flex items-center justify-between gap-2">
                            <div className="flex items-baseline gap-2">
                              <h4 className="text-sm font-bold text-[#171412]">
                                GitHub Contributions & Streak
                              </h4>
                              <span className="text-xs font-medium text-[#77736C]">· 4</span>
                            </div>
                            <a
                              href="https://github.com/Sameerwalikar"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#189660] hover:underline"
                            >
                              Visit Profile <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <StatCard
                              title="Total Contributions"
                              url={`https://gitpulse-sable.vercel.app/api/svg/Sameerwalikar/card/total-contributions?theme=${theme}&year=2026`}
                            />
                            <StatCard
                              title="Current Streak"
                              url={`https://gitpulse-sable.vercel.app/api/svg/Sameerwalikar/card/current-streak?theme=${theme}&year=2026`}
                            />
                            <StatCard
                              title="Longest Streak"
                              url={`https://gitpulse-sable.vercel.app/api/svg/Sameerwalikar/card/longest-streak?theme=${theme}&year=2026`}
                            />
                            <StatCard
                              title="Active Ratio"
                              url={`https://gitpulse-sable.vercel.app/api/svg/Sameerwalikar/card/active-ratio?theme=${theme}&year=2026`}
                            />
                          </div>
                        </div>
                      )}

                      {activeTab === "leetcode" && (
                        <div>
                          <div className="mb-4 flex items-center justify-between gap-2">
                            <div className="flex items-baseline gap-2">
                              <h4 className="text-sm font-bold text-[#171412]">
                                LeetCode Stats & Activity
                              </h4>
                              <span className="text-xs font-medium text-[#77736C]">· 4</span>
                            </div>
                            <a
                              href="https://leetcode.com/u/SameerWalikar/"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#189660] hover:underline"
                            >
                              Visit Profile <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <StatCard
                              title="Total Solved"
                              url={`https://gitpulse-sable.vercel.app/api/leetcode/svg/SameerWalikar/card/total-solved?theme=${theme}&year=2026`}
                            />
                            <StatCard
                              title="Max Streak"
                              url={`https://gitpulse-sable.vercel.app/api/leetcode/svg/SameerWalikar/card/max-streak?theme=${theme}&year=2026`}
                            />
                            <StatCard
                              title="Solutions"
                              url={`https://gitpulse-sable.vercel.app/api/leetcode/svg/SameerWalikar/card/solutions?theme=${theme}&year=2026`}
                            />
                            <StatCard
                              title="Views"
                              url={`https://gitpulse-sable.vercel.app/api/leetcode/svg/SameerWalikar/card/views?theme=${theme}&year=2026`}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── 2. Badges Tabs ── */}
                  {folder.id === "badges" && (
                    <div>
                      {activeTab === "github-badges" && (
                        <BadgeSection
                          title="GitHub Special Badges"
                          badges={BADGE_GROUPS.find((g) => g.label === "GitHub")?.badges || []}
                        />
                      )}
                      {activeTab === "coding-badges" && (
                        <BadgeSection
                          title="Competitive Programming Badges"
                          badges={BADGE_GROUPS.find((g) => g.label === "Coding")?.badges || []}
                        />
                      )}
                      {activeTab === "gcp-badges" && (
                        <BadgeSection
                          title="Google Cloud Skill Badges"
                          badges={BADGE_GROUPS.find((g) => g.label === "Google Cloud")?.badges || []}
                        />
                      )}
                      {activeTab === "cisco-badges" && (
                        <BadgeSection
                          title="Cisco Certification Badges"
                          badges={BADGE_GROUPS.find((g) => g.label === "Cisco")?.badges || []}
                        />
                      )}
                    </div>
                  )}

                  {/* ── 3. Certificates Tab ── */}
                  {folder.id === "achievements" && (
                    <div>
                      <div className="mb-4 flex items-baseline gap-2">
                        <h4 className="text-sm font-bold text-[#171412]">
                          Verified Certificates & Credentials
                        </h4>
                        <span className="text-xs font-medium text-[#77736C]">
                          · {CERTIFICATES.length}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {CERTIFICATES.map((cert) => (
                          <div
                            key={cert.src}
                            className="group relative flex flex-col overflow-hidden rounded-xl border border-[#DDDCD5] bg-[#F4F2ED]/65 p-2.5 transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#189660]/45 hover:bg-[#E1F3E9]/25 motion-reduce:transition-none motion-reduce:transform-none"
                          >
                            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#FBF9F5]">
                              <Image
                                src={cert.src}
                                alt={cert.alt}
                                fill
                                sizes="200px"
                                className="object-contain p-1"
                              />
                            </div>
                            <div className="mt-2.5">
                              <p className="truncate text-xs font-semibold text-[#171412] transition-colors group-hover:text-[#189660]">
                                {cert.title}
                              </p>
                              <p className="truncate text-[11px] text-[#77736C]">{cert.issuer}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── 4. I Use Tabs ── */}
                  {folder.id === "hobbies" && (
                    <div className="space-y-4">
                      {activeTab === "languages" && (
                        <ToolGrid
                          title="Languages & Frameworks"
                          items={[
                            { name: "Python", icon: "/images/whatiuse/languages/python.png" },
                            { name: "TypeScript", icon: "/images/whatiuse/languages/typescript.png" },
                            { name: "JavaScript", icon: "/images/whatiuse/languages/js.png" },
                            { name: "React", icon: "/images/whatiuse/languages/react.png" },
                            { name: "Next.js", icon: "/images/whatiuse/languages/next.png" },
                            { name: "Node.js", icon: "/images/whatiuse/languages/nodejs.png" },
                            { name: "Tailwind CSS", icon: "/images/whatiuse/languages/tailwind.png" },
                            { name: "Three.js", icon: "/images/whatiuse/languages/threejs.png" },
                            { name: "HTML5", icon: "/images/whatiuse/languages/html.png" },
                            { name: "CSS3", icon: "/images/whatiuse/languages/css.jpg" },
                            { name: "Bootstrap", icon: "/images/whatiuse/languages/bootstrap.jpg" },
                            { name: "Express.js", icon: "/images/whatiuse/languages/expressjs.png" },
                          ]}
                        />
                      )}

                      {activeTab === "database" && (
                        <ToolGrid
                          title="Databases & Storage"
                          items={[
                            { name: "MongoDB", icon: "/images/whatiuse/database/mongodb.png" },
                            { name: "MySQL", icon: "/images/whatiuse/database/mysql.png" },
                            { name: "PostgreSQL", icon: "/images/whatiuse/database/postgresql.jpg" },
                          ]}
                        />
                      )}

                      {activeTab === "tools" && (
                        <ToolGrid
                          title="IDEs & Modern AI Assistants"
                          items={[
                            { name: "VS Code", icon: "/images/whatiuse/ide/vscode.png" },
                            { name: "PyCharm", icon: "/images/whatiuse/ide/pycharm.png" },
                            { name: "Claude AI", icon: "/images/tools/claude.png" },
                            { name: "OpenAI ChatGPT", icon: "/images/tools/openai.png" },
                            { name: "Antigravity", icon: "/images/tools/antigravity.png" },
                            { name: "Codex", icon: "/images/tools/codex.png" },
                          ]}
                        />
                      )}

                      {activeTab === "platforms" && (
                        <ToolGrid
                          title="Platforms & Operating Systems"
                          items={[
                            { name: "GitHub", icon: "/images/whatiuse/platform/github.png" },
                            { name: "LeetCode", icon: "/images/whatiuse/platform/leetcode-color.png" },
                            { name: "HackerRank", icon: "/images/whatiuse/platform/hackerrank-color.png" },
                            { name: "Windows 11", icon: "/images/whatiuse/os/windows.png" },
                            { name: "iOS", icon: "/images/whatiuse/os/ios.jpg" },
                            { name: "Android", icon: "/images/whatiuse/os/android.png" },
                          ]}
                        />
                      )}
                    </div>
                  )}

                  {/* ── 5. System Specs Tabs ── */}
                  {folder.id === "system-info" && (
                    <div>
                      {activeTab === "laptop" && (
                        <div>
                          <div className="mb-4 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#DDDCD5] bg-[#F4F2ED] p-1">
                                <Image
                                  src="/images/whatiuse/os/windows.png"
                                  alt=""
                                  fill
                                  sizes="32px"
                                  className="object-contain p-1"
                                />
                              </div>
                              <div>
                                <div className="flex items-baseline gap-2">
                                  <h4 className="text-sm font-bold text-[#171412]">
                                    ASUS Gaming V16 (V3607)
                                  </h4>
                                  <span className="text-xs font-medium text-[#77736C]">· 9</span>
                                </div>
                                <p className="text-xs text-[#77736C]">Primary Development Machine</p>
                              </div>
                            </div>
                          </div>

                          <div className="divide-y divide-[#E8E5DE] rounded-xl border border-[#DDDCD5] bg-[#F4F2ED]/65 px-4 py-1">
                            <SpecRow label="Processor" value="Intel Core 7 240H · up to 5.2 GHz · 10C/16T" />
                            <SpecRow label="Graphics" value="NVIDIA GeForce RTX 4050 6 GB GDDR6" />
                            <SpecRow label="Integrated GPU" value="Intel Arc Graphics" />
                            <SpecRow label="Display" value="16'' FHD+ 1920×1200 · 16:10 · 144 Hz" />
                            <SpecRow label="Memory" value="16 GB DDR5" />
                            <SpecRow label="Storage" value="512 GB PCIe 4.0 NVMe SSD" />
                            <SpecRow label="Operating System" value="Windows 11 Home" />
                            <SpecRow label="Connectivity" value="Wi-Fi 6 · Bluetooth 5.3" />
                            <SpecRow label="Battery" value="63 Wh" />
                          </div>
                        </div>
                      )}

                      {activeTab === "mobile" && (
                        <div>
                          <div className="mb-4 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#DDDCD5] bg-[#F4F2ED] p-1">
                                <Image
                                  src="/images/whatiuse/os/ios.jpg"
                                  alt=""
                                  fill
                                  sizes="32px"
                                  className="object-contain p-1"
                                />
                              </div>
                              <div>
                                <div className="flex items-baseline gap-2">
                                  <h4 className="text-sm font-bold text-[#171412]">Apple iPhone 13</h4>
                                  <span className="text-xs font-medium text-[#77736C]">· 7</span>
                                </div>
                                <p className="text-xs text-[#77736C]">Daily Smartphone & Testing Device</p>
                              </div>
                            </div>
                          </div>

                          <div className="divide-y divide-[#E8E5DE] rounded-xl border border-[#DDDCD5] bg-[#F4F2ED]/65 px-4 py-1">
                            <SpecRow label="Processor" value="Apple A15 Bionic chip" />
                            <SpecRow label="Display" value="6.1'' Super Retina XDR OLED" />
                            <SpecRow label="Resolution" value="2532 × 1170 px · 460 ppi" />
                            <SpecRow label="Operating System" value="iOS (latest)" />
                            <SpecRow label="Cameras" value="Dual 12 MP (Wide & Ultra-Wide) · 4K 60fps Dolby Vision" />
                            <SpecRow label="Face Unlock" value="Face ID" />
                            <SpecRow label="Connectivity" value="5G · Wi-Fi 6 · Bluetooth 5.0" />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </main>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ── Helper Components ── */
function SidebarButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex shrink-0 sm:w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors duration-150 ${
        active
          ? "bg-[#E1F3E9] text-[#189660] font-semibold"
          : "text-[#77736C] font-medium hover:bg-[#E5DEC9]/70 hover:text-[#171412]"
      }`}
    >
      <div className="relative h-4 w-4 shrink-0 overflow-hidden rounded-sm">
        <Image src={icon} alt="" fill sizes="16px" className="object-contain" />
      </div>
      <span className="truncate">{label}</span>
    </button>
  );
}

function StatCard({ title, url }: { title: string; url: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-[#DDDCD5] bg-[#F4F2ED]/65 p-3">
      <span className="mb-2 text-xs font-semibold text-[#77736C]">{title}</span>
      <div className="relative flex min-h-[90px] w-full items-center justify-center rounded-lg bg-[#FBF9F5]">
        {!loaded && (
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#189660] border-t-transparent" />
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          className={`h-auto w-full transition-opacity duration-200 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      </div>
    </div>
  );
}

function BadgeSection({
  title,
  badges,
}: {
  title: string;
  badges: { src: string; alt: string; href: string }[];
}) {
  return (
    <div>
      <div className="mb-4 flex items-baseline gap-2">
        <h4 className="text-sm font-bold text-[#171412]">{title}</h4>
        <span className="text-xs font-medium text-[#77736C]">· {badges.length}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {badges.map((b) => {
          const name = formatBadgeName(b.alt);
          const issuer = getBadgeIssuer(b.alt);
          return (
            <a
              key={b.src}
              href={b.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center rounded-xl border border-[#DDDCD5] bg-[#F4F2ED]/65 p-3 text-center transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#189660]/45 hover:bg-[#E1F3E9]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none motion-reduce:transform-none"
              title={b.alt}
            >
              <div className="relative h-14 w-14 sm:h-16 sm:w-16">
                <Image src={b.src} alt={b.alt} fill sizes="64px" className="object-contain" />
              </div>
              <span className="mt-2.5 line-clamp-2 text-xs font-semibold leading-snug text-[#171412] transition-colors group-hover:text-[#189660]">
                {name}
              </span>
              {issuer && (
                <span className="mt-0.5 text-[10px] font-medium text-[#77736C]">{issuer}</span>
              )}
            </a>
          );
        })}
      </div>
    </div>
  );
}

function ToolGrid({
  title,
  items,
}: {
  title: string;
  items: { name: string; icon: string }[];
}) {
  return (
    <div>
      <div className="mb-4 flex items-baseline gap-2">
        <h4 className="text-sm font-bold text-[#171412]">{title}</h4>
        <span className="text-xs font-medium text-[#77736C]">· {items.length}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((tool) => (
          <div
            key={tool.name}
            className="flex items-center gap-3 rounded-xl border border-[#DDDCD5] bg-[#F4F2ED]/65 p-3 transition-colors duration-150 hover:border-[#189660]/40 hover:bg-[#E1F3E9]/25"
          >
            <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-md bg-[#FBF9F5] p-1">
              <Image src={tool.icon} alt={tool.name} fill sizes="28px" className="object-contain" />
            </div>
            <span className="text-xs font-medium text-[#171412]">{tool.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-xs">
      <span className="text-[#77736C]">{label}</span>
      <span className="text-right font-medium text-[#171412]">{value}</span>
    </div>
  );
}
