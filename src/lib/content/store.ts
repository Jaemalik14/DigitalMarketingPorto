import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { defaultContent } from "./default";
import { contentSchema, type Content } from "./schema";

export const CONTENT_TAG = "site-content";
const DOC_PATH = "site/content";

export type ContentSource = "firestore" | "default";

type Plain = Record<string, unknown>;
const isPlain = (v: unknown): v is Plain => typeof v === "object" && v !== null && !Array.isArray(v);

// Fill fields a stored document is missing (e.g. after the schema grows).
// Arrays are taken as stored; objects are merged key by key.
function withDefaults(base: unknown, stored: unknown): unknown {
  if (!isPlain(base) || !isPlain(stored)) return stored === undefined ? base : stored;
  const out: Plain = { ...base };
  for (const key of Object.keys(base)) out[key] = withDefaults(base[key], stored[key]);
  return out;
}

export function normalizeContent(raw: unknown): Content | null {
  const parsed = contentSchema.safeParse(withDefaults(defaultContent, raw));
  return parsed.success ? parsed.data : null;
}

// Uncached read. Used by the admin editor and inside the cached getter.
export async function readContent(): Promise<{ content: Content; source: ContentSource }> {
  if (!isAdminConfigured()) return { content: defaultContent, source: "default" };
  try {
    const snap = await adminDb().doc(DOC_PATH).get();
    const content = snap.exists ? normalizeContent(snap.data()) : null;
    return content ? { content, source: "firestore" } : { content: defaultContent, source: "default" };
  } catch (error) {
    console.error("[content] Firestore read failed, serving seed content", error);
    return { content: defaultContent, source: "default" };
  }
}

export async function writeContent(content: Content, updatedBy: string) {
  await adminDb()
    .doc(DOC_PATH)
    .set({ ...content, _updatedAt: new Date().toISOString(), _updatedBy: updatedBy });
}

export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("days");
  return (await readContent()).content;
}
