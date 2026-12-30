import "server-only";
import { adminAuth, isAdminConfigured } from "@/lib/firebase/admin";

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export type AdminCheck =
  | { ok: true; email: string }
  | { ok: false; reason: "not-configured" | "invalid-token" | "not-admin"; email?: string };

// The one predicate every admin write passes through: a valid ID token from
// this Firebase project, a verified email, and that email on ADMIN_EMAILS.
export async function verifyAdmin(idToken: string | undefined | null): Promise<AdminCheck> {
  if (!isAdminConfigured() || adminEmails().length === 0) return { ok: false, reason: "not-configured" };
  if (!idToken) return { ok: false, reason: "invalid-token" };
  try {
    const decoded = await adminAuth().verifyIdToken(idToken, true);
    const email = decoded.email?.toLowerCase();
    if (!email || decoded.email_verified !== true) return { ok: false, reason: "not-admin", email };
    if (!adminEmails().includes(email)) return { ok: false, reason: "not-admin", email };
    return { ok: true, email };
  } catch {
    return { ok: false, reason: "invalid-token" };
  }
}
