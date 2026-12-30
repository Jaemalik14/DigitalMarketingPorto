"use client";

import {
  Briefcase,
  ExternalLink,
  FileText,
  LoaderCircle,
  LogOut,
  Mail,
  RotateCcw,
  Search,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { z } from "zod";
import { saveContent } from "@/app/admin/actions";
import { defaultContent } from "@/lib/content/default";
import { contentSchema, type Content } from "@/lib/content/schema";
import type { ContentSource } from "@/lib/content/store";
import { AboutForm, ContactForm, ExperienceForm, HeroForm, SeoForm, SkillsForm } from "./forms";

type TabId = "hero" | "about" | "skills" | "experience" | "contact" | "seo";

const TABS: { id: TabId; label: string; icon: LucideIcon; keys: (keyof Content)[] }[] = [
  { id: "hero", label: "Hero", icon: UserRound, keys: ["hero", "statement"] },
  { id: "about", label: "About", icon: FileText, keys: ["about"] },
  { id: "skills", label: "Skills & Pendidikan", icon: Wrench, keys: ["skills", "tools", "education"] },
  { id: "experience", label: "Pengalaman", icon: Briefcase, keys: ["experience"] },
  { id: "contact", label: "Kontak", icon: Mail, keys: ["contact"] },
  { id: "seo", label: "SEO", icon: Search, keys: ["meta"] },
];

const tabFor = (key: PropertyKey) => TABS.find((t) => t.keys.includes(key as keyof Content))?.id ?? "hero";

const FIELD_NAMES: Record<string, string> = {
  title: "judul",
  name: "nama",
  description: "deskripsi",
  category: "kategori",
  company: "perusahaan",
  role: "posisi",
  school: "sekolah",
  points: "poin",
  statement: "kalimat besar",
  whatsapp: "WhatsApp",
  imageUrl: "URL gambar",
  id: "alamat halaman",
  summary: "ringkasan",
  results: "hasil",
  gallery: "galeri",
  value: "angka",
  alt: "deskripsi foto",
  paragraphs: "paragraf",
  items: "item",
  links: "link",
  label: "label",
  url: "URL",
  email: "email",
  photoUrl: "URL foto",
};

type Issue = { tab: TabId; where: string; message: string };

function toIssue(issue: z.core.$ZodIssue): Issue {
  const [root, ...rest] = issue.path;
  const tab = tabFor(root);
  const where = [
    TABS.find((t) => t.id === tab)!.label,
    ...rest.map((seg) => (typeof seg === "number" ? `#${seg + 1}` : (FIELD_NAMES[String(seg)] ?? String(seg)))),
  ].join(" › ");
  let message = issue.message;
  if (issue.code === "too_small") message = "wajib diisi";
  else if (issue.code === "too_big") message = "terlalu panjang / terlalu banyak";
  else if (issue.code === "invalid_format" || issue.code === "invalid_union") message = "format belum benar";
  else if (message.startsWith("Must start")) message = "harus diawali https:// atau /";
  else if (message === "Page address already used") message = "alamat halaman sudah dipakai proyek lain";
  return { tab, where, message };
}

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; at: string }
  | { kind: "error"; message: string };

export function Editor({
  email,
  photoURL,
  initial,
  source,
  uploads,
  getToken,
  onSignOut,
}: {
  email: string;
  photoURL: string | null;
  initial: Content;
  source: ContentSource;
  uploads: boolean;
  getToken: () => Promise<string>;
  onSignOut: () => void;
}) {
  const [draft, setDraft] = useState<Content>(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [published, setPublished] = useState(source === "firestore");
  const [tab, setTab] = useState<TabId>("hero");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [issues, setIssues] = useState<Issue[]>([]);

  const dirty = useMemo(() => JSON.stringify(draft) !== saved, [draft, saved]);
  const issueCount = (id: TabId) => issues.filter((i) => i.tab === id).length;

  const patch = <K extends keyof Content>(key: K) => (value: Content[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const save = useCallback(async () => {
    const parsed = contentSchema.safeParse(draft);
    if (!parsed.success) {
      const list = parsed.error.issues.map(toIssue);
      setIssues(list);
      setTab(list[0].tab);
      setStatus({ kind: "error", message: `${list.length} isian perlu dibetulkan` });
      return;
    }
    setIssues([]);
    setStatus({ kind: "saving" });
    try {
      const res = await saveContent(await getToken(), parsed.data);
      if (!res.ok) {
        setStatus({ kind: "error", message: res.message });
        return;
      }
      setDraft(parsed.data);
      setSaved(JSON.stringify(parsed.data));
      setPublished(true);
      setStatus({ kind: "saved", at: res.savedAt });
    } catch {
      setStatus({ kind: "error", message: "Koneksi gagal. Coba lagi." });
    }
  }, [draft, getToken]);

  // Cmd/Ctrl+S saves; leaving with unsaved changes asks first.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save]);

  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const resetToSeed = () => {
    if (!window.confirm("Ganti semua isian dengan konten awal dari Notion? Belum tersimpan sampai kamu klik Simpan.")) return;
    setDraft(structuredClone(defaultContent));
    setIssues([]);
  };

  const signOut = () => {
    if (dirty && !window.confirm("Ada perubahan yang belum disimpan. Tetap keluar?")) return;
    onSignOut();
  };

  const statusText =
    status.kind === "saving"
      ? "Menyimpan…"
      : status.kind === "error"
        ? status.message
        : dirty
          ? "Belum disimpan"
          : status.kind === "saved"
            ? `Tersimpan ${new Date(status.at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}`
            : "Semua tersimpan";

  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span aria-hidden className="h-7 w-7 shrink-0 rounded-t-full bg-gradient-to-t from-orange-400 to-amber-300" />
            <span className="truncate font-display text-base font-extrabold tracking-tight text-slate-900">
              Portfolio Admin
            </span>
          </div>
          <p
            role="status"
            className={`hidden text-sm sm:block ${
              status.kind === "error" ? "font-medium text-red-600" : dirty ? "text-orange-600" : "text-slate-500"
            }`}
          >
            {statusText}
          </p>
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ExternalLink className="size-4" />
            <span className="hidden sm:inline">Lihat situs</span>
          </a>
          <button
            type="button"
            onClick={save}
            disabled={status.kind === "saving" || (!dirty && published)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {status.kind === "saving" && <LoaderCircle className="size-4 animate-spin" />}
            {published ? "Simpan" : "Terbitkan"}
          </button>
          <button
            type="button"
            onClick={signOut}
            title={`Keluar (${email})`}
            aria-label="Keluar"
            className="hidden size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 sm:flex lg:hidden"
          >
            {photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element -- Google avatar
              <img src={photoURL} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <LogOut className="size-4 text-slate-600" />
            )}
          </button>
        </div>
        <p
          role="status"
          className={`border-t border-slate-100 px-4 py-1.5 text-xs sm:hidden ${
            status.kind === "error" ? "font-medium text-red-600" : dirty ? "text-orange-600" : "text-slate-500"
          }`}
        >
          {statusText}
        </p>
        <nav aria-label="Bagian" className="min-w-0 overflow-x-auto border-t border-slate-100 lg:hidden">
          <ul className="flex w-max gap-1 px-3 py-2">
            {TABS.map((t) => (
              <li key={t.id}>
                <TabButton tab={t} active={tab === t.id} count={issueCount(t.id)} onClick={() => setTab(t.id)} compact />
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            <nav aria-label="Bagian">
              <ul className="space-y-1">
                {TABS.map((t) => (
                  <li key={t.id}>
                    <TabButton tab={t} active={tab === t.id} count={issueCount(t.id)} onClick={() => setTab(t.id)} />
                  </li>
                ))}
              </ul>
            </nav>
            <div className="space-y-3 border-t border-slate-200 pt-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-200">
                  {photoURL ? (
                    // eslint-disable-next-line @next/next/no-img-element -- Google avatar
                    <img src={photoURL} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <UserRound className="size-4 text-slate-500" />
                  )}
                </span>
                <span className="min-w-0 truncate text-xs text-slate-600">{email}</span>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-900"
              >
                <LogOut className="size-4" /> Keluar
              </button>
              <button
                type="button"
                onClick={resetToSeed}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-900"
              >
                <RotateCcw className="size-4" /> Muat konten awal
              </button>
            </div>
          </div>
        </aside>

        <main className="min-w-0 space-y-5">
          {!published && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              Firestore masih kosong. Isian di bawah adalah konten awal dari Notion, dan situs menampilkannya juga.
              Klik <strong>Terbitkan</strong> untuk menyimpannya ke database.
            </div>
          )}
          {issues.length > 0 && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <p className="font-semibold">Belum bisa disimpan:</p>
              <ul className="mt-2 space-y-1">
                {issues.slice(0, 8).map((issue, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => setTab(issue.tab)} className="text-left underline-offset-2 hover:underline">
                      {issue.where}: {issue.message}
                    </button>
                  </li>
                ))}
                {issues.length > 8 && <li>…dan {issues.length - 8} lagi</li>}
              </ul>
            </div>
          )}

          {tab === "hero" && (
            <HeroForm
              value={draft.hero}
              onChange={patch("hero")}
              statement={draft.statement}
              onStatement={patch("statement")}
              uploads={uploads}
              getToken={getToken}
            />
          )}
          {tab === "about" && <AboutForm value={draft.about} onChange={patch("about")} />}
          {tab === "skills" && (
            <SkillsForm
              skills={draft.skills}
              tools={draft.tools}
              education={draft.education}
              onSkills={patch("skills")}
              onTools={patch("tools")}
              onEducation={patch("education")}
            />
          )}
          {tab === "experience" && (
            <ExperienceForm value={draft.experience} onChange={patch("experience")} uploads={uploads} getToken={getToken} />
          )}
          {tab === "contact" && <ContactForm value={draft.contact} onChange={patch("contact")} />}
          {tab === "seo" && <SeoForm value={draft.meta} onChange={patch("meta")} />}

          <div className="flex flex-wrap gap-2 pt-2 lg:hidden">
            <button
              type="button"
              onClick={resetToSeed}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600"
            >
              <RotateCcw className="size-4" /> Muat konten awal
            </button>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600"
            >
              <LogOut className="size-4" /> Keluar
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

function TabButton({
  tab,
  active,
  count,
  onClick,
  compact,
}: {
  tab: (typeof TABS)[number];
  active: boolean;
  count: number;
  onClick: () => void;
  compact?: boolean;
}) {
  const Glyph = tab.icon;
  const ref = useRef<HTMLButtonElement>(null);
  // Keep the active tab visible in the sideways-scrolling mobile strip.
  useEffect(() => {
    if (active && compact) ref.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active, compact]);
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex w-full items-center gap-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${
        compact ? "px-3 py-1.5" : "px-3 py-2.5"
      } ${active ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-white hover:text-slate-900"}`}
    >
      <Glyph className="size-4 shrink-0" />
      <span className="flex-1 text-left">{tab.label}</span>
      {count > 0 && (
        <span className="rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white tabular-nums">{count}</span>
      )}
    </button>
  );
}
