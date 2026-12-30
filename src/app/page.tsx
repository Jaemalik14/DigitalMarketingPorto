import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/header";
import { Cursor, Loader } from "@/components/site/motion";
import { RevealOnScroll } from "@/components/site/reveal";
import { About, Contact, Hero, PhotoStrip, Statement, Work } from "@/components/site/sections";
import { getContent } from "@/lib/content/store";

export async function generateMetadata(): Promise<Metadata> {
  const { meta, hero } = await getContent();
  const images = hero.photoUrl ? [{ url: hero.photoUrl, alt: hero.photoAlt }] : undefined;
  return {
    title: meta.title,
    description: meta.description,
    openGraph: { title: meta.title, description: meta.description, type: "profile", images },
    twitter: { card: images ? "summary_large_image" : "summary", title: meta.title, description: meta.description },
  };
}

export default async function Home() {
  const content = await getContent();
  const { hero, contact } = content;

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: hero.name,
    alternateName: hero.nickname || undefined,
    jobTitle: hero.role,
    email: contact.email || undefined,
    sameAs: contact.links.map((l) => l.url).filter((u) => u.startsWith("http")),
  };

  return (
    <div id="top" className="min-h-dvh overflow-x-clip">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Loader />
      <SiteHeader logo={hero.nickname || hero.name} overlay />
      <main id="main">
        <Hero hero={hero} items={content.experience.items} />
        <Statement words={content.statement} items={content.experience.items} />
        <PhotoStrip items={content.experience.items} />
        <About about={content.about} skills={content.skills} tools={content.tools} education={content.education} />
        <Work experience={content.experience} />
      </main>
      <Contact contact={contact} hero={hero} items={content.experience.items} />
      <RevealOnScroll />
      <Cursor />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}
