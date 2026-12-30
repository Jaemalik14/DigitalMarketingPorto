"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

const THEMES = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "racing", label: "Racing" },
] as const;

type Theme = (typeof THEMES)[number]["id"];

// The boot script in layout.tsx sets data-theme before paint; read it from the DOM.
function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const readTheme = () => document.documentElement.getAttribute("data-theme");

const LINKS = [
  { href: "/#about", label: "About" },
  { href: "/#work", label: "Work" },
  { href: "#contact", label: "Contact" },
];

// overlay: on phones the header sits on top of the full-screen hero photo
// (transparent, white text) until the page scrolls.
export function SiteHeader({ logo, overlay = false }: { logo: string; overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const choose = (next: Theme) => {
    const root = document.documentElement;
    // Let every colour ease across for a moment, then drop the blanket transition.
    root.classList.add("theme-anim");
    window.setTimeout(() => root.classList.remove("theme-anim"), 600);
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  return (
    <header className="site-header" data-scrolled={scrolled} data-open={open} data-overlay={overlay}>
      <div className="wrap bar">
        <Link className="logo" href="/#top" onClick={() => setOpen(false)}>
          {logo}
        </Link>
        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav className="nav" id="nav" aria-label="Main" data-open={open}>
          {LINKS.map((l) => (
            <Link key={l.href} className="link-line" href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <div className="theme-toggle" role="group" aria-label="Colour theme">
            {THEMES.map((t, i) => (
              <span key={t.id} className="contents">
                {i > 0 && <span aria-hidden>/</span>}
                <button type="button" aria-pressed={theme === t.id} onClick={() => choose(t.id)}>
                  {t.label}
                </button>
              </span>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
