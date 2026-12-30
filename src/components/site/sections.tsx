import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { Content, ExperienceItem } from "@/lib/content/schema";
import { Statement as StatementWords, TypedName } from "./motion";

export const pad = (n: number) => String(n).padStart(2, "0");

// "**word**" → <strong>word</strong>. The only markup the admin can type.
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export const initials = (s: string) =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export function Hero({ hero, items }: { hero: Content["hero"]; items: ExperienceItem[] }) {
  return (
    <section className="hero" aria-labelledby="hero-name">
      <div className="hero-photo">
        {hero.photoUrl ? (
          <Image
            src={hero.photoUrl}
            alt={hero.photoAlt}
            fill
            preload
            sizes="(max-width: 860px) 100vw, 44vw"
          />
        ) : null}
        <div className="shutter" aria-hidden>
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        {hero.photoCredit && <p className="credit mono">{hero.photoCredit}</p>}
      </div>

      <div className="hero-panel">
        <div className="cover">
          <div className="mono grid gap-3">
            <p className="edition">
              Portfolio
              <br />
              {hero.edition}
            </p>
            {hero.available && hero.availableLabel && (
              <p className="status">
                <i aria-hidden />
                {hero.availableLabel}
              </p>
            )}
          </div>
          {items.length > 0 && (
            <nav className="cover-lines mono" aria-label="In this edition">
              <span>Inside</span>
              {items.slice(0, 6).map((item, i) => (
                <Link key={item.id} className="link-line" href={`/work/${item.id}`}>
                  {pad(i + 1)} {item.company}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <div>
          <TypedName id="hero-name" name={hero.name} />
          <div className="role-row">
            <p className="role">{hero.role}</p>
            {hero.metricValue && (
              <p className="metric">
                <strong>{hero.metricValue}</strong>
                <span className="mono">{hero.metricLabel}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Statement({ words, items }: { words: string[]; items: ExperienceItem[] }) {
  if (words.length === 0) return null;
  // One image per word: covers first, then gallery photos, no repeats.
  const pool = items.flatMap((i) => [i.imageUrl, ...i.gallery.map((g) => g.url)]).filter(Boolean);
  const images = [...new Set(pool)].slice(0, words.length).map((src) => ({ src, alt: "" }));
  return (
    <section className="statement-page" aria-label="What I do">
      <div>
        <StatementWords words={words} images={images} />
        <div className="actions reveal">
          <a className="btn" href="#about">
            About me
          </a>
          <a className="btn ghost" href="#work">
            My work
          </a>
        </div>
      </div>
    </section>
  );
}

// A slow, endless run of photos: colour comes from the work itself.
export function PhotoStrip({ items }: { items: ExperienceItem[] }) {
  const source = items.find((i) => i.gallery.length >= 4);
  if (!source) return null;
  const step = Math.max(1, Math.ceil(source.gallery.length / 12));
  const photos = source.gallery.filter((_, i) => i % step === 0).slice(0, 12);
  const href = `/work/${source.id}`;
  // The list is rendered twice so the loop has no seam; the copy is hidden from assistive tech.
  const run = (copy: boolean) =>
    photos.map((p, i) => (
      <Link
        key={`${copy}-${p.url}`}
        href={href}
        data-cursor="View"
        aria-hidden={copy || undefined}
        tabIndex={copy ? -1 : undefined}
        aria-label={copy ? undefined : `${source.company}: ${p.alt || `photo ${i + 1}`}`}
      >
        <Image src={p.url} alt="" fill sizes="(max-width: 860px) 45vw, 20vw" />
      </Link>
    ));
  return (
    <section className="photo-strip" aria-label={source.company}>
      <div className="wrap photo-strip-head mono">
        <span>{source.company}</span>
        <Link className="link-line" href={href}>
          See all {source.gallery.length} →
        </Link>
      </div>
      <div className="photo-strip-rail">
        <div className="photo-track">
          {run(false)}
          {run(true)}
        </div>
      </div>
    </section>
  );
}

function Fact({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="fact reveal">
      <h3 className="mono">{title}</h3>
      {children}
    </div>
  );
}

export function About({
  about,
  skills,
  tools,
  education,
}: Pick<Content, "about" | "skills" | "tools" | "education">) {
  return (
    <section id="about" className="about">
      <div className="wrap">
        <div className="about-grid">
          <h2 className="section-title reveal">About</h2>
          <div className="about-copy">
            {about.paragraphs.map((p, i) => (
              <p key={i} className="reveal">
                <Rich text={p} />
              </p>
            ))}
            {about.mantra && <p className="mantra reveal">{about.mantra}</p>}
          </div>
        </div>

        <div className="facts">
          {skills.length > 0 && (
            <Fact title="Core skills">
              <ol>
                {skills.map((s, i) => (
                  <li key={s}>
                    <span>{s}</span>
                    <span className="mono">{pad(i + 1)}</span>
                  </li>
                ))}
              </ol>
            </Fact>
          )}
          <div className="grid content-start gap-[inherit]">
            {tools.length > 0 && (
              <Fact title="Tools">
                <ul className="tools">
                  {tools.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </Fact>
            )}
            {education.length > 0 && (
              <Fact title="Education">
                <ul>
                  {education.map((e) => (
                    <li key={e.school}>
                      <span>
                        {e.school}
                        {e.detail && <span className="font-medium text-[var(--soft)]">, {e.detail}</span>}
                      </span>
                      <span className="mono">{e.period}</span>
                    </li>
                  ))}
                </ul>
              </Fact>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Thumb({ item, sizes }: { item: ExperienceItem; sizes: string }) {
  return (
    <span className={`thumb world-${item.world}`}>
      {item.imageUrl ? (
        <Image src={item.imageUrl} alt="" fill sizes={sizes} />
      ) : (
        <span className="initials" aria-hidden>
          {initials(item.company)}
        </span>
      )}
    </span>
  );
}

function Row({ item, index }: { item: ExperienceItem; index: number }) {
  const sub = [item.role, item.category, item.period].filter(Boolean).join(" · ");
  return (
    <div className="row-wrap reveal" id={item.id} style={{ "--d": `${index * 110}ms` } as CSSProperties}>
      <span className="row-num" aria-hidden>
        <span>{pad(index + 1)}</span>
      </span>
      <Link className="row" href={`/work/${item.id}`} data-cursor="View">
        <Thumb item={item} sizes="96px" />
        <span className="row-text">
          <span className="row-title">{item.company}</span>
          <span className="row-sub mono">{sub}</span>
        </span>
        <span className="row-arrow" aria-hidden>
          <span>→</span>
        </span>
      </Link>
    </div>
  );
}

export function Work({ experience }: { experience: Content["experience"] }) {
  if (experience.items.length === 0) return null;
  return (
    <section id="work" className="work">
      <div className="wrap work-grid">
        <div className="work-intro">
          <h2 className="section-title reveal">
            Selected
            <br />
            work
          </h2>
          {experience.intro && <p className="lede reveal">{experience.intro}</p>}
        </div>
        <div className="rows">
          {experience.items.map((item, i) => (
            <Row key={item.id} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact({
  contact,
  hero,
  items = [],
}: {
  contact: Content["contact"];
  hero: Content["hero"];
  items?: ExperienceItem[];
}) {
  const wa = contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/^\+/, "")}` : "";
  return (
    <>
      <section id="contact" className="cta">
        <div className="wrap">
          <h2 className="statement">{contact.headline}</h2>
          {contact.subheadline && <p className="reveal">{contact.subheadline}</p>}
          {(contact.email || wa) && (
            <div className="actions reveal">
              {wa && (
                <a className="btn" href={wa} target="_blank" rel="noopener">
                  Chat on WhatsApp
                </a>
              )}
              {contact.email && (
                <a className={wa ? "btn ghost" : "btn"} href={`mailto:${contact.email}`}>
                  Email me
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      <footer className="site-footer">
        <div className="wrap">
          <div className="foot-grid">
            <div className="grid content-start gap-4">
              <p className="foot-line">{contact.footer}</p>
              {contact.email && (
                <a className="mono link-line justify-self-start" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
              )}
            </div>
            <div>
              <h2 className="mono">Pages</h2>
              <ul>
                <li>
                  <Link href="/#about">About</Link>
                </li>
                <li>
                  <Link href="/#work">Work</Link>
                </li>
                <li>
                  <a href="#contact">Contact</a>
                </li>
              </ul>
            </div>
            {items.length > 0 && (
              <div>
                <h2 className="mono">Work</h2>
                <ul>
                  {items.map((item) => (
                    <li key={item.id}>
                      <Link href={`/work/${item.id}`}>{item.company}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(contact.links.length > 0 || contact.email || wa) && (
              <div>
                <h2 className="mono">Elsewhere</h2>
                <ul>
                  {contact.email && (
                    <li>
                      <a href={`mailto:${contact.email}`}>Email</a>
                    </li>
                  )}
                  {wa && (
                    <li>
                      <a href={wa} target="_blank" rel="noopener">
                        WhatsApp
                      </a>
                    </li>
                  )}
                  {contact.links.map((l) => (
                    <li key={l.url}>
                      <a href={l.url} target="_blank" rel="noopener">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="foot-base mono">
            <span>
              © {hero.name}
            </span>
            <span>Portfolio — {hero.edition}</span>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
        <div className="foot-name" aria-hidden>
          {hero.nickname || hero.name}
        </div>
      </footer>
    </>
  );
}
