import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/site/gallery";
import { SiteHeader } from "@/components/site/header";
import { Cursor } from "@/components/site/motion";
import { RevealOnScroll } from "@/components/site/reveal";
import { Contact, pad, Thumb } from "@/components/site/sections";
import { WorldIntro } from "@/components/site/world-intro";
import { getContent } from "@/lib/content/store";

export async function generateStaticParams() {
  const { experience } = await getContent();
  // Cache Components needs at least one sample; an unknown slug 404s below.
  return experience.items.length ? experience.items.map((i) => ({ slug: i.id })) : [{ slug: "none" }];
}

async function findItem(slug: string) {
  const content = await getContent();
  const index = content.experience.items.findIndex((i) => i.id === slug);
  return index === -1 ? null : { content, index, item: content.experience.items[index] };
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const found = await findItem((await params).slug);
  if (!found) return {};
  const { item, content } = found;
  const title = `${item.company} — ${item.role} | ${content.hero.nickname || content.hero.name}`;
  const description = item.summary || item.points.join(". ");
  const image = item.imageUrl || item.gallery[0]?.url;
  return {
    title,
    description,
    openGraph: { title, description, images: image ? [{ url: image }] : undefined },
  };
}

export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  const found = await findItem((await params).slug);
  if (!found) notFound();
  const { content, index, item } = found;
  const items = content.experience.items;
  const next = items[(index + 1) % items.length];
  const meta = [
    { label: "Type", value: item.category },
    { label: "Period", value: item.period },
    { label: "Deliverables", value: item.deliverables, wide: true },
  ].filter((m) => m.value);

  return (
    <div id="top" className={`min-h-dvh overflow-x-clip world-${item.world}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <WorldIntro world={item.world} label={`${pad(index + 1)} — ${item.company}`} />
      <SiteHeader logo={content.hero.nickname || content.hero.name} />

      <main id="main">
        <section className="p-open wrap">
          <Link className="back mono link-line" href="/#work">
            ← All work
          </Link>
          <p className="p-num" aria-hidden>
            <small className="mono">Project</small>
            {pad(index + 1)}
          </p>
          <h1 className="p-title">
            <span>{item.company}</span>
          </h1>
          {item.summary && <p className="p-desc reveal">{item.summary}</p>}
          <div className="p-role reveal">
            <h2 className="mono">My role</h2>
            <p>{item.role}</p>
          </div>
          {meta.length > 0 && (
            <dl className="p-meta reveal">
              {meta.map((m) => (
                <div key={m.label} className={m.wide ? "wide" : undefined}>
                  <dt className="mono">{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {item.statement.length > 0 && (
          <section className="w-statement" aria-label={item.statement.join(" ")}>
            <h2 className="w-line" aria-hidden>
              {item.statement.map((line, i) => (
                <span key={i}>{line}</span>
              ))}
            </h2>
          </section>
        )}

        {item.results.length > 0 && (
          <section className="p-results wrap" aria-labelledby="results-title">
            <h2 id="results-title" className="mono">
              Results
            </h2>
            <ul>
              {item.results.map((r, i) => (
                <li key={i} className="reveal" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
                  <strong>{r.value}</strong>
                  <span>{r.label}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {item.points.length > 0 && (
          <section className="p-did wrap" aria-labelledby="did-title">
            <h2 id="did-title" className="section-title reveal">
              What I did
            </h2>
            <ol>
              {item.points.map((p, i) => (
                <li key={i} className="reveal" style={{ "--d": `${i * 80}ms` } as React.CSSProperties}>
                  <span className="mono">{pad(i + 1)}</span>
                  <p>{p}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {item.gallery.length > 0 && <Gallery photos={item.gallery} title="Gallery" />}

        {next && next.id !== item.id && (
          <div className="wrap">
            <Link className="next-project" href={`/work/${next.id}`} data-cursor="Next">
              <span>
                <span className="mono">Next project</span>
                <span className="next-title">
                  {next.company} <span className="arrow">→</span>
                </span>
              </span>
              <Thumb item={next} sizes="(max-width: 860px) 40vw, 320px" />
            </Link>
          </div>
        )}
      </main>

      <Contact contact={content.contact} hero={content.hero} items={items} />
      <RevealOnScroll />
      <Cursor />
    </div>
  );
}
