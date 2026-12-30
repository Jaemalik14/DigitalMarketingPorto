import { z } from "zod";

const text = (max = 300) => z.string().trim().max(max);

// Absolute links (https, mailto, tel) or a path served by this site ("/images/…").
const url = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^(https?:\/\/|mailto:|tel:|\/[^/])/i.test(v), {
    message: "Must start with https://, mailto:, tel: or /",
  });

const list = (max = 40, len = 80) => z.array(text(len).min(1)).max(max);

// Each work item gets its own page at /work/<id>. The "world" sets that page's
// colours, pattern and intro animation.
export const WORLDS = ["automotive", "commerce", "photo"] as const;
export type World = (typeof WORLDS)[number];

export const experienceItemSchema = z.object({
  id: text(60)
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: "Lowercase letters, numbers and dashes only" }),
  role: text(80).min(1),
  company: text(80).min(1),
  category: text(40),
  period: text(40),
  world: z.enum(WORLDS),
  imageUrl: url,
  summary: text(1200),
  // Two short lines shown full-screen on the project page.
  statement: list(2, 40),
  deliverables: text(200),
  points: list(10, 300),
  results: z.array(z.object({ value: text(16).min(1), label: text(80).min(1) })).max(4),
  gallery: z
    .array(z.object({ url: url.refine((v) => v !== "", "Required"), alt: text(160) }))
    .max(60),
});

export const contentSchema = z.object({
  meta: z.object({
    title: text(120),
    description: text(300),
  }),
  hero: z.object({
    name: text(80).min(1),
    nickname: text(40),
    role: text(80),
    available: z.boolean(),
    availableLabel: text(40),
    edition: text(40),
    photoUrl: url,
    photoAlt: text(160),
    photoCredit: text(60),
    metricValue: text(24),
    metricLabel: text(80),
  }),
  // The big statement under the hero, one word per entry ("Ads," "Content," …).
  statement: list(6, 24),
  about: z.object({
    paragraphs: z.array(text(1200).min(1)).max(8),
    mantra: text(500),
  }),
  skills: list(20, 60),
  tools: list(20, 40),
  education: z
    .array(z.object({ school: text(120).min(1), detail: text(120), period: text(40) }))
    .max(6),
  experience: z.object({
    intro: text(300),
    items: z
      .array(experienceItemSchema)
      .max(16)
      .superRefine((items, ctx) => {
        const seen = new Set<string>();
        items.forEach((item, i) => {
          if (seen.has(item.id)) ctx.addIssue({ code: "custom", path: [i, "id"], message: "Page address already used" });
          seen.add(item.id);
        });
      }),
  }),
  contact: z.object({
    headline: text(80),
    subheadline: text(300),
    email: z.union([z.literal(""), z.email().max(120)]),
    whatsapp: text(20).refine((v) => v === "" || /^\+?\d{8,16}$/.test(v), {
      message: "Digits only, e.g. 6281234567890",
    }),
    links: z
      .array(z.object({ label: text(30).min(1), url: url.refine((v) => v !== "", "Required") }))
      .max(6),
    footer: text(120),
  }),
});

export type Content = z.infer<typeof contentSchema>;
export type ExperienceItem = z.infer<typeof experienceItemSchema>;
