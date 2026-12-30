import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

type ServiceAccount = { projectId: string; clientEmail: string; privateKey: string };

// Accepts either the whole service-account JSON (FIREBASE_SERVICE_ACCOUNT_KEY)
// or the three fields separately. Returns null when nothing is configured so
// the public site can still render from the seed content.
function readServiceAccount(): ServiceAccount | null {
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (json) {
    const raw = JSON.parse(json.trim().startsWith("{") ? json : Buffer.from(json, "base64").toString("utf8"));
    return { projectId: raw.project_id, clientEmail: raw.client_email, privateKey: raw.private_key };
  }
  const projectId = process.env.FIREBASE_PROJECT_ID ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!projectId || !clientEmail || !privateKey) return null;
  return { projectId, clientEmail, privateKey };
}

let app: App | null | undefined;

function getAdminApp(): App | null {
  if (app !== undefined) return app;
  if (getApps().length) return (app = getApps()[0]);
  const account = readServiceAccount();
  app = account ? initializeApp({ credential: cert(account), projectId: account.projectId }) : null;
  return app;
}

export function isAdminConfigured() {
  return getAdminApp() !== null;
}

export function adminDb() {
  const a = getAdminApp();
  if (!a) throw new Error("Firebase Admin is not configured");
  return getFirestore(a);
}

export function adminAuth() {
  const a = getAdminApp();
  if (!a) throw new Error("Firebase Admin is not configured");
  return getAuth(a);
}
