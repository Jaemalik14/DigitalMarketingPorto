"use client";

import { FirebaseError } from "firebase/app";
import {
  getRedirectResult,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { loadAdmin, type LoadResult } from "@/app/admin/actions";
import { clientAuth, googleProvider, isClientConfigured } from "@/lib/firebase/client";
import { Editor } from "./editor";

type State =
  | { kind: "booting" }
  | { kind: "signed-out"; error?: string; info?: string }
  | { kind: "checking"; user: User }
  | { kind: "unverified"; user: User }
  | { kind: "denied"; user: User; message: string }
  | { kind: "ready"; user: User; data: Extract<LoadResult, { ok: true }> };

function authMessage(error: unknown): string | undefined {
  if (!(error instanceof FirebaseError)) return "Login gagal. Coba lagi.";
  switch (error.code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return undefined;
    case "auth/unauthorized-domain":
      return `Domain ${window.location.host} belum diizinkan. Tambahkan di Firebase → Authentication → Settings → Authorized domains.`;
    case "auth/operation-not-allowed":
      return "Login Google belum diaktifkan di Firebase → Authentication → Sign-in method.";
    case "auth/network-request-failed":
      return "Jaringan bermasalah. Cek koneksi lalu coba lagi.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "Email atau password salah.";
    case "auth/missing-password":
      return "Isi password dulu.";
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.";
    default:
      return `Login gagal (${error.code}).`;
  }
}

export function AdminApp() {
  const [state, setState] = useState<State>(isClientConfigured ? { kind: "booting" } : { kind: "signed-out" });

  // Password accounts must confirm their email first: the server only trusts
  // verified addresses, so there is no point asking it before that.
  const check = useCallback(async (user: User) => {
    const usesPassword = user.providerData.some((p) => p.providerId === "password");
    if (usesPassword && !user.emailVerified) return setState({ kind: "unverified", user });
    setState({ kind: "checking", user });
    try {
      const data = await loadAdmin(await user.getIdToken());
      setState(data.ok ? { kind: "ready", user, data } : { kind: "denied", user, message: data.message });
    } catch {
      setState({ kind: "denied", user, message: "Server tidak merespons. Muat ulang halaman." });
    }
  }, []);

  useEffect(() => {
    if (!isClientConfigured) return;
    const auth = clientAuth();
    getRedirectResult(auth).catch((error) => setState({ kind: "signed-out", error: authMessage(error) }));
    return onAuthStateChanged(auth, (user) => {
      if (!user) return setState((s) => (s.kind === "signed-out" ? s : { kind: "signed-out" }));
      void check(user);
    });
  }, [check]);

  const signIn = async () => {
    const auth = clientAuth();
    try {
      await signInWithPopup(auth, googleProvider());
    } catch (error) {
      if (error instanceof FirebaseError && error.code === "auth/popup-blocked") {
        return signInWithRedirect(auth, googleProvider());
      }
      setState({ kind: "signed-out", error: authMessage(error) });
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(clientAuth(), email.trim(), password);
    } catch (error) {
      setState({ kind: "signed-out", error: authMessage(error) });
    }
  };

  const resetPassword = async (email: string) => {
    if (!email.trim()) return setState({ kind: "signed-out", error: "Isi email dulu, lalu klik Lupa password." });
    try {
      await sendPasswordResetEmail(clientAuth(), email.trim());
      setState({ kind: "signed-out", info: `Link ganti password dikirim ke ${email.trim()}. Cek inbox (dan folder spam).` });
    } catch (error) {
      setState({ kind: "signed-out", error: authMessage(error) });
    }
  };

  const getToken = useCallback(async () => {
    const user = clientAuth().currentUser;
    if (!user) throw new Error("Not signed in");
    return user.getIdToken();
  }, []);

  if (!isClientConfigured) return <SetupNotice />;

  if (state.kind === "ready") {
    return (
      <Editor
        email={state.data.email}
        photoURL={state.user.photoURL}
        initial={state.data.content}
        source={state.data.source}
        uploads={state.data.uploads}
        getToken={getToken}
        onSignOut={() => signOut(clientAuth())}
      />
    );
  }

  return (
    <Shell>
      {state.kind === "booting" || state.kind === "checking" ? (
        <div className="flex flex-col items-center gap-3 py-6 text-sm text-slate-500" role="status">
          <LoaderCircle className="size-6 animate-spin text-accent" />
          {state.kind === "checking" ? "Mengecek akses admin…" : "Memuat…"}
        </div>
      ) : state.kind === "unverified" ? (
        <Unverified state={state} onDone={check} />
      ) : state.kind === "denied" ? (
        <>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">Akses ditolak</h1>
          <p className="mt-2 text-sm text-slate-600">
            {state.message}
            {state.user.email && (
              <>
                {" "}
                Masuk sebagai <strong className="text-slate-900">{state.user.email}</strong>.
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => signOut(clientAuth())}
            className="mt-6 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            Ganti akun
          </button>
        </>
      ) : (
        <>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">Admin portfolio</h1>
          <p className="mt-2 text-sm text-slate-600">Masuk pakai akun yang terdaftar sebagai admin.</p>
          <button
            type="button"
            onClick={signIn}
            className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
          >
            <GoogleMark />
            Masuk dengan Google
          </button>
          <EmailForm onSubmit={signInWithEmail} onReset={resetPassword} />
          {state.error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {state.error}
            </p>
          )}
          {state.info && (
            <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
              {state.info}
            </p>
          )}
        </>
      )}
    </Shell>
  );
}

function EmailForm({
  onSubmit,
  onReset,
}: {
  onSubmit: (email: string, password: string) => Promise<void>;
  onReset: (email: string) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const field =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 outline-none focus:border-slate-900 focus:ring-3 focus:ring-slate-200";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await onSubmit(email, password);
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-3 text-left">
      <div className="flex items-center gap-3 text-xs text-slate-400" aria-hidden>
        <span className="h-px flex-1 bg-slate-200" />
        atau pakai email
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <label className="block text-sm font-semibold text-slate-800">
        Email
        <input
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`mt-1.5 ${field}`}
        />
      </label>
      <label className="block text-sm font-semibold text-slate-800">
        Password
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`mt-1.5 ${field}`}
        />
      </label>
      <button
        type="submit"
        disabled={busy}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-900 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 disabled:opacity-60"
      >
        {busy && <LoaderCircle className="size-4 animate-spin" />}
        Masuk dengan email
      </button>
      <button
        type="button"
        onClick={() => onReset(email)}
        className="min-h-11 w-full text-sm text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline"
      >
        Lupa password?
      </button>
    </form>
  );
}

function Unverified({
  state,
  onDone,
}: {
  state: Extract<State, { kind: "unverified" }>;
  onDone: (user: User) => Promise<void>;
}) {
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const resend = async () => {
    setBusy(true);
    try {
      await sendEmailVerification(state.user);
      setNote(`Email verifikasi dikirim ke ${state.user.email}. Cek inbox (dan folder spam).`);
    } catch (error) {
      setNote(authMessage(error) ?? null);
    }
    setBusy(false);
  };

  const confirm = async () => {
    setBusy(true);
    await state.user.reload();
    if (!state.user.emailVerified) {
      setNote("Belum terverifikasi. Klik link di email dulu, lalu coba lagi.");
      setBusy(false);
      return;
    }
    // Fresh token so the server sees email_verified = true.
    await state.user.getIdToken(true);
    await onDone(state.user);
  };

  return (
    <>
      <h1 className="font-display text-2xl font-extrabold tracking-tight">Verifikasi email dulu</h1>
      <p className="mt-2 text-sm text-slate-600">
        Demi keamanan, admin hanya bisa masuk setelah email <strong className="text-slate-900">{state.user.email}</strong>{" "}
        terverifikasi.
      </p>
      <button
        type="button"
        onClick={resend}
        disabled={busy}
        className="mt-6 min-h-12 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        Kirim email verifikasi
      </button>
      <button
        type="button"
        onClick={confirm}
        disabled={busy}
        className="mt-3 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60"
      >
        Saya sudah klik link verifikasi
      </button>
      <button
        type="button"
        onClick={() => signOut(clientAuth())}
        className="mt-3 min-h-11 w-full text-sm text-slate-500 hover:text-slate-900"
      >
        Ganti akun
      </button>
      {note && (
        <p role="status" className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
          {note}
        </p>
      )}
    </>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="paper flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <span aria-hidden className="mx-auto mb-5 block h-12 w-12 rounded-t-full bg-gradient-to-t from-orange-400 to-amber-300" />
        {children}
      </div>
      <Link href="/" className="mt-6 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft className="size-4" /> Kembali ke situs
      </Link>
    </div>
  );
}

function SetupNotice() {
  return (
    <Shell>
      <h1 className="font-display text-2xl font-extrabold tracking-tight">Firebase belum diset</h1>
      <p className="mt-2 text-left text-sm text-slate-600">
        Isi environment variable berikut di Vercel (atau <code>.env.local</code>), lalu deploy ulang:
      </p>
      <ul className="mt-3 space-y-1 text-left font-mono text-xs text-slate-700">
        <li>NEXT_PUBLIC_FIREBASE_API_KEY</li>
        <li>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</li>
        <li>NEXT_PUBLIC_FIREBASE_PROJECT_ID</li>
        <li>NEXT_PUBLIC_FIREBASE_APP_ID</li>
        <li>FIREBASE_SERVICE_ACCOUNT_KEY</li>
        <li>ADMIN_EMAILS</li>
      </ul>
    </Shell>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-5">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
