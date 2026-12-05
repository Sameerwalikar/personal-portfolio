"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { portfolioData } from "@/data/portfolio";
import { NavbarContactBtn } from "@/components/ui/NavbarContactBtn";

const navLinks = [
  { href: "#experience", label: "Experience" },
  { href: "#education", label: "Education" },
  { href: "#projects", label: "Projects" },
  { href: "#toolkit", label: "Toolkit" },
  { href: "#memories", label: "Memories" },
];

const SPY_IDS = ["home", "experience", "education", "projects", "toolkit", "memories", "contact"];
const ZERO_OFFSET_IDS = new Set(["home", "experience", "education"]);

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      setPastHero(window.scrollY > window.innerHeight * 0.72);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lightweight IntersectionObserver scroll-spy
  useEffect(() => {
    if (!isHome) return;

    const elements = SPY_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (!elements.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: 0,
      },
    );

    for (const el of elements) io.observe(el);
    return () => io.disconnect();
  }, [isHome]);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (!href.startsWith("#") || !isHome) return;
    const id = href.slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    const lenis = (
      window as unknown as {
        __lenis?: { scrollTo: (el: HTMLElement, opts?: { offset?: number }) => void };
      }
    ).__lenis;
    if (lenis) {
      lenis.scrollTo(target, { offset: ZERO_OFFSET_IDS.has(id) ? 0 : -72 });
    }
  };

  if (isHome && !pastHero) {
    return null;
  }

  return (
    <>
      {mobileOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/15 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled || isHome ? "glass border-b py-3 shadow-lg" : "bg-transparent py-5",
        )}
      >
        <div className="section-container flex items-center justify-between">
          <Link
            href={isHome ? "#home" : "/#home"}
            className="text-lg font-bold tracking-tight text-foreground transition-colors hover:text-accent"
            onClick={() => handleNavClick("#home")}
          >
            <span className="text-accent">{portfolioData.person.firstName.charAt(0)}</span>
            {portfolioData.person.lastName.charAt(0)}
          </Link>

          <nav className="hidden items-center gap-7 lg:gap-8 md:flex" aria-label="Main navigation">
            {navLinks.map((link) => {
              const isActive = isHome && activeId === link.href.slice(1);
              return (
                <Link
                  key={link.href}
                  href={isHome ? link.href : `/${link.href}`}
                  onClick={() => handleNavClick(link.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "text-sm transition-colors duration-250 hover:text-accent",
                    isActive ? "font-semibold text-accent" : "text-muted",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <NavbarContactBtn
            href={isHome ? "#contact" : "/#contact"}
            onClick={() => handleNavClick("#contact")}
            className="hidden md:inline-flex"
          />

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg p-2 text-foreground md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="glass border-t md:hidden">
            <nav className="section-container flex flex-col gap-1 py-4" aria-label="Mobile navigation">
              {navLinks.map((link) => {
                const isActive = isHome && activeId === link.href.slice(1);
                return (
                  <Link
                    key={link.href}
                    href={isHome ? link.href : `/${link.href}`}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "rounded-lg px-3 py-3 text-base transition-colors duration-200 hover:bg-surface-elevated hover:text-accent",
                      isActive ? "font-semibold text-accent" : "text-muted",
                    )}
                    onClick={() => handleNavClick(link.href)}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="mt-3 flex justify-center w-full">
                <NavbarContactBtn
                  href={isHome ? "#contact" : "/#contact"}
                  onClick={() => handleNavClick("#contact")}
                />
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
