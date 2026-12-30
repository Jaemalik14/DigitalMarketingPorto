"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Photo = { url: string; alt: string };

// Horizontal strip: scroll, swipe, drag with the mouse, or use the arrows.
// Each card opens a lightbox (native <dialog>: Esc and the close button work).
export function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [open, setOpen] = useState<number | null>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  const syncEdges = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(syncEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, [syncEdges]);

  // Jump exactly one card in either direction.
  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    // Card positions measured from the first card, so they line up with scrollLeft.
    const cards = Array.from(el.children) as HTMLElement[];
    const stops = cards.map((c) => c.offsetLeft - cards[0].offsetLeft);
    const left = el.scrollLeft;
    const target = dir === 1 ? stops.find((x) => x > left + 4) : [...stops].reverse().find((x) => x < left - 4);
    el.scrollTo({ left: target ?? (dir === 1 ? el.scrollWidth : 0), behavior: "smooth" });
  };

  const show = (i: number) => {
    setOpen(i);
    dialog.current?.showModal();
  };
  const move = useCallback((dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    const d = dialog.current;
    if (!d || open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    d.addEventListener("keydown", onKey);
    return () => d.removeEventListener("keydown", onKey);
  }, [open, move]);

  const current = open === null ? null : photos[open];

  return (
    <section className="p-strip" aria-label={title}>
      <div className="wrap strip-head">
        <h2 className="section-title">{title}</h2>
        <div className="strip-nav">
          <button type="button" aria-label="Previous photos" disabled={edges.start} onClick={() => step(-1)}>
            ←
          </button>
          <button type="button" aria-label="Next photos" disabled={edges.end} onClick={() => step(1)}>
            →
          </button>
        </div>
      </div>
      <div
        ref={track}
        className="strip-track"
        onScroll={syncEdges}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          drag.current = { x: e.clientX, left: track.current!.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 4) {
            d.moved = true;
            track.current!.dataset.dragging = "true";
          }
          track.current!.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => {
          track.current!.dataset.dragging = "false";
          window.setTimeout(() => (drag.current = null));
        }}
        onPointerLeave={() => {
          if (track.current) track.current.dataset.dragging = "false";
          drag.current = null;
        }}
      >
        {photos.map((p, i) => (
          <button
            key={p.url + i}
            type="button"
            className="strip-card"
            data-cursor="Open"
            aria-label={`Open photo ${i + 1} of ${photos.length}${p.alt ? `: ${p.alt}` : ""}`}
            onClick={() => {
              if (drag.current?.moved) return;
              show(i);
            }}
          >
            <Image src={p.url} alt={p.alt} fill sizes="(max-width: 860px) 78vw, 30vw" draggable={false} />
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photo viewer"
        onClose={() => setOpen(null)}
        // A click on the dark backdrop (the dialog itself, not its content) closes it.
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        {current && (
          <>
            <div className="lb-image">
              <Image src={current.url} alt={current.alt} fill sizes="100vw" />
            </div>
            <div className="lb-bar mono">
              <span>
                {open! + 1} / {photos.length}
                {current.alt && <span className="lb-alt"> — {current.alt}</span>}
              </span>
              <span className="lb-buttons">
                {photos.length > 1 && (
                  <>
                    <button type="button" aria-label="Previous photo" onClick={() => move(-1)}>
                      ←
                    </button>
                    <button type="button" aria-label="Next photo" onClick={() => move(1)}>
                      →
                    </button>
                  </>
                )}
                <button type="button" onClick={() => dialog.current?.close()}>
                  Close
                </button>
              </span>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
