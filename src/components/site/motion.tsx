"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";

const html = () => document.documentElement;
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// ── First-visit loader ──────────────────────────────────────────────
// Shown only while <html> has the "intro" class (set by the boot script).
// The bar and the lift are pure CSS, so the page never stays covered if JS
// stalls; this only drives the 0 → 100 counter and clears the class after.
export function Loader() {
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!html().classList.contains("intro")) return;
    const FILL = 1200;
    let raf = 0;
    const tick = () => {
      const p = Math.min(1, performance.now() / FILL);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
      if (count.current) count.current.textContent = String(Math.round(eased * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Once the panel has lifted, drop the class so client-side visits to "/" skip it.
    const done = window.setTimeout(() => html().classList.remove("intro"), Math.max(0, 2300 - performance.now()));
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(done);
    };
  }, []);

  return (
    <div className="loader" aria-hidden>
      <div className="loader-bar">
        <i />
      </div>
      <div className="loader-label mono">
        <span>Loading…</span>
        <span ref={count}>0</span>
      </div>
    </div>
  );
}

// ── Name typed live ─────────────────────────────────────────────────
// Server HTML holds every letter, so the name reads fine without JS. With JS
// and motion allowed, CSS hides the letters and this reveals them one by one,
// then marks the hero "typed" so the role line can come in.
export function TypedName({ name, id }: { name: string; id: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const lines = name.split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const host = el.closest(".hero-panel");
    const chars = Array.from(el.querySelectorAll<HTMLElement>(".ch"));
    if (reducedMotion()) {
      host?.classList.add("typed");
      return;
    }
    const start = html().classList.contains("intro") ? 1900 : 350;
    const STEP = 62;
    const timers: number[] = [];
    chars.forEach((ch, i) => {
      timers.push(
        window.setTimeout(() => {
          chars[i - 1]?.classList.remove("cur");
          ch.classList.add("on", "cur");
        }, start + i * STEP),
      );
    });
    timers.push(
      window.setTimeout(() => {
        host?.classList.add("typed");
        // Leave the caret blinking on the last letter for a moment, then drop it.
        timers.push(window.setTimeout(() => chars.at(-1)?.classList.remove("cur"), 1600));
      }, start + chars.length * STEP + 120),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  return (
    <h1 ref={ref} id={id} className="display hero-name type-name" aria-label={name}>
      {lines.map((line, i) => (
        <span key={i} className="tl" aria-hidden>
          {Array.from(line).map((c, j) => (
            <span key={j} className="ch">
              {c}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

// ── Statement: outline that fills in, image that follows the cursor ──
export function Statement({ words, images }: { words: string[]; images: { src: string; alt: string }[] }) {
  const float = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setFine(mq.matches && !reducedMotion());
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const move = (e: React.PointerEvent) => {
    const el = float.current;
    if (el) el.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 120}px, 0)`;
  };

  // Word i shows image i (wrapping round when there are fewer images than words).
  const shownIndex = active === null || images.length === 0 ? -1 : active % images.length;

  return (
    <>
      <h2 className="statement is-outline" aria-label={words.join(" ")}>
        {words.map((w, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span
              className="word"
              aria-hidden
              onPointerEnter={fine && images.length ? (e) => (move(e), setActive(i)) : undefined}
              onPointerMove={fine && images.length ? move : undefined}
              onPointerLeave={fine && images.length ? () => setActive(null) : undefined}
            >
              <span>{w}</span>
            </span>
          </Fragment>
        ))}
      </h2>
      {fine && images.length > 0 && (
        <div ref={float} className="word-float" data-on={shownIndex >= 0} aria-hidden>
          {images.map((img, i) => (
            <Image
              key={img.src}
              src={img.src}
              alt=""
              fill
              sizes="300px"
              loading="eager"
              data-on={shownIndex === i}
            />
          ))}
        </div>
      )}
    </>
  );
}

// ── Custom cursor ───────────────────────────────────────────────────
// Mouse and trackpad only. A dot that trails the pointer, grows over links,
// and becomes a "View" disc over anything with data-cursor.
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dot.current;
    if (!el || !matchMedia("(hover: hover) and (pointer: fine)").matches || reducedMotion()) return;
    html().classList.add("has-cursor");
    let x = -100,
      y = -100,
      cx = x,
      cy = y,
      raf = 0;

    const loop = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      el.dataset.hidden = "false";
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const label = t?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      el.dataset.mode = label ? "label" : t?.closest("a, button, summary, label, [role=button]") ? "link" : "";
      el.querySelector("span")!.textContent = label ?? "";
    };
    const onLeave = () => (el.dataset.hidden = "true");
    const onDown = () => (el.dataset.down = "true");
    const onUp = () => (el.dataset.down = "false");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      html().classList.remove("has-cursor");
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div ref={dot} className="cursor" data-hidden="true" aria-hidden>
      <span />
    </div>
  );
}
