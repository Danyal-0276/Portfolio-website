"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/data/portfolio";
import { NAV_LINKS } from "../portfolio/navigation";

export function SiteHeader({
  activeSection,
  sectionTheme,
  atHero,
  motion,
}: {
  activeSection: string;
  sectionTheme: string;
  atHero: boolean;
  motion: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header || !motion || menuOpen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let anchor = Math.max(window.scrollY, 0);
    let hidden = false;
    let frame = 0;
    const update = () => {
      frame = 0;
      const position = Math.max(window.scrollY, 0);
      const delta = position - anchor;

      if (position < header.offsetHeight + 24 || header.querySelector(":focus-visible")) {
        hidden = false;
        anchor = position;
      } else if (hidden && delta < -12) {
        hidden = false;
        anchor = position;
      } else if (!hidden && delta > 16) {
        hidden = true;
        anchor = position;
      } else if (hidden ? position > anchor : position < anchor) {
        anchor = position;
      }
      header.toggleAttribute("data-scroll-hidden", hidden);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
      header.removeAttribute("data-scroll-hidden");
    };
  }, [motion, menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeMenu = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", closeMenu);
    return () => document.removeEventListener("keydown", closeMenu);
  }, [menuOpen]);

  return (
    <header ref={headerRef} className="site-header" data-theme={sectionTheme} data-hero={atHero || undefined}>
      <a
        className="wordmark"
        href="#home"
        aria-label="Danyal Tanveer, back to top"
      >
        <span className="brand-logo">
          <Image
            src={siteConfig.logoPath}
            alt="Danyal"
            width={2172}
            height={724}
            priority
          />
        </span>
      </a>
      <nav
        className={menuOpen ? "main-nav is-open" : "main-nav"}
        id="main-navigation"
        aria-label="Main navigation"
      >
        {NAV_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            aria-current={activeSection === link.href ? "location" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            <span className="nav-roll">
              <span>{link.name}</span>
              <span aria-hidden="true">{link.name}</span>
            </span>
            <span className="nav-dot" />
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <a className="header-hello" href={`mailto:${siteConfig.email}`}>
          Let’s talk
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "Close −" : "Menu +"}
        </button>
      </div>
    </header>
  );
}
