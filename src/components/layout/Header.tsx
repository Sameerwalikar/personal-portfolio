"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { portfolioData } from "@/data/portfolio";
import { NavbarContactBtn } from "@/components/ui/NavbarContactBtn";

const navLinks = [
  { href: "#work", label: "Work" },
  { href: "#education", label: "Background" },
  { href: "#skills", label: "Skills" },
  { href: "#achievements", label: "Awards" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      setPastHero(window.scrollY > window.innerHeight * 0.72);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (el: HTMLElement, opts?: { offset?: number }) => void } }).__lenis;
    if (lenis) {
      lenis.scrollTo(target, { offset: href === "#hero" ? 0 : -72 });
    }
  };

  // On the homepage, the editorial HeroNavbar serves as the top navbar while in the hero;
  // this global Header smoothly appears once scrolled past the hero into the dark sections.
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
            href={isHome ? "#hero" : "/#hero"}
            className="text-lg font-bold tracking-tight text-foreground transition-colors hover:text-accent"
            onClick={() => handleNavClick("#hero")}
          >
            <span className="text-accent">{portfolioData.person.firstName.charAt(0)}</span>
            {portfolioData.person.lastName.charAt(0)}
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={isHome ? link.href : `/${link.href}`}
                onClick={() => handleNavClick(link.href)}
                className="text-sm text-muted transition-colors hover:text-accent"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <NavbarContactBtn className="hidden md:inline-flex" />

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
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={isHome ? link.href : `/${link.href}`}
                  className="rounded-lg px-3 py-3 text-base text-muted transition-colors hover:bg-surface-elevated hover:text-accent"
                  onClick={() => handleNavClick(link.href)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 flex justify-center w-full">
                <NavbarContactBtn onClick={() => setMobileOpen(false)} />
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
