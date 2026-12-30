"use server";

import { put } from "@vercel/blob";
import { revalidatePath, updateTag } from "next/cache";
import { verifyAdmin } from "@/lib/auth";
import { contentSchema, type Content } from "@/lib/content/schema";
import { CONTENT_TAG, readContent, writeContent, type ContentSource } from "@/lib/content/store";

const REASON_MESSAGE = {
  "not-configured": "Server belum dikonfigurasi (Firebase Admin / ADMIN_EMAILS).",
  "invalid-token": "Sesi login kedaluwarsa. Masuk ulang.",
  "not-admin": "Akun ini tidak punya akses admin.",
} as const;

export type LoadResult =
  | { ok: true; email: string; content: Content; source: ContentSource; uploads: boolean }
  | { ok: false; reason: keyof typeof REASON_MESSAGE; message: string; email?: string };

export async function loadAdmin(idToken: string): Promise<LoadResult> {
  const check = await verifyAdmin(idToken);
  if (!check.ok) return { ok: false, reason: check.reason, message: REASON_MESSAGE[check.reason], email: check.email };
  const { content, source } = await readContent();
  return { ok: true, email: check.email, content, source, uploads: Boolean(process.env.BLOB_READ_WRITE_TOKEN) };
}

export type SaveResult =
  | { ok: true; savedAt: string }
  | { ok: false; message: string; issues?: { path: string; message: string }[] };

export async function saveContent(idToken: string, input: Content): Promise<SaveResult> {
  const check = await verifyAdmin(idToken);
  if (!check.ok) return { ok: false, message: REASON_MESSAGE[check.reason] };

  const parsed = contentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Ada isian yang belum valid.",
      issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    };
  }

  try {
    await writeContent(parsed.data, check.email);
  } catch (error) {
    console.error("[admin] save failed", error);
    return { ok: false, message: "Gagal menyimpan ke Firestore. Coba lagi." };
  }
  updateTag(CONTENT_TAG);
  revalidatePath("/");
  return { ok: true, savedAt: new Date().toISOString() };
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 4 * 1024 * 1024;

export type UploadResult = { ok: true; url: string } | { ok: false; message: string };

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  const check = await verifyAdmin(formData.get("idToken") as string | null);
  if (!check.ok) return { ok: false, message: REASON_MESSAGE[check.reason] };
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return { ok: false, message: "Upload belum aktif: hubungkan Vercel Blob ke project, atau tempel URL foto." };
  }

  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, message: "File tidak ditemukan." };
  if (!IMAGE_TYPES.includes(file.type)) return { ok: false, message: "Format harus JPG, PNG, WebP, atau AVIF." };
  if (file.size > MAX_BYTES) return { ok: false, message: "Maksimal 4 MB." };

  const ext = file.type.split("/")[1];
  const blob = await put(`portfolio/photo.${ext}`, file, {
    access: "public",
    addRandomSuffix: true,
    contentType: file.type,
  });
  return { ok: true, url: blob.url };
}
