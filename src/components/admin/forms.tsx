"use client";

import { type Content, type ExperienceItem, type World } from "@/lib/content/schema";
import { ChipsInput, Panel, Repeater, Select, TextArea, TextInput, Toggle } from "./fields";
import { PhotoField } from "./photo-field";

type FormProps<K extends keyof Content> = {
  value: Content[K];
  onChange: (next: Content[K]) => void;
};

export function HeroForm({
  value,
  statement,
  onChange,
  onStatement,
  uploads,
  getToken,
}: FormProps<"hero"> & {
  statement: Content["statement"];
  onStatement: (next: Content["statement"]) => void;
  uploads: boolean;
  getToken: () => Promise<string>;
}) {
  const set = (patch: Partial<Content["hero"]>) => onChange({ ...value, ...patch });
  return (
    <>
      <Panel title="Identitas" description="Nama besar di sebelah foto. Tiap kata jadi satu baris.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Nama lengkap" value={value.name} onChange={(name) => set({ name })} max={80} />
          <TextInput
            label="Nama panggilan"
            value={value.nickname}
            onChange={(nickname) => set({ nickname })}
            hint="Logo di pojok kiri atas dan nama raksasa di footer."
            max={40}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Peran" value={value.role} onChange={(role) => set({ role })} max={80} />
          <TextInput
            label="Label edisi"
            value={value.edition}
            onChange={(edition) => set({ edition })}
            placeholder="Edition Nº 01 / 2026"
            max={40}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput
            label="Teks status"
            value={value.availableLabel}
            onChange={(availableLabel) => set({ availableLabel })}
            max={40}
          />
          <div className="sm:pt-7">
            <Toggle
              label="Lagi open to work"
              hint="Titik hijau berkedip di hero."
              checked={value.available}
              onChange={(available) => set({ available })}
            />
          </div>
        </div>
      </Panel>

      <Panel title="Foto hero">
        <PhotoField
          value={value.photoUrl}
          onChange={(photoUrl) => set({ photoUrl })}
          uploads={uploads}
          getToken={getToken}
          name={value.name}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput
            label="Deskripsi foto"
            value={value.photoAlt}
            onChange={(photoAlt) => set({ photoAlt })}
            hint="Untuk pembaca layar & Google. Ceritakan isi fotonya."
            max={160}
          />
          <TextInput
            label="Kredit foto"
            value={value.photoCredit}
            onChange={(photoCredit) => set({ photoCredit })}
            placeholder="Photo by Eja"
            max={60}
          />
        </div>
      </Panel>

      <Panel title="Highlight">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput
            label="Angka utama"
            value={value.metricValue}
            onChange={(metricValue) => set({ metricValue })}
            placeholder="1 Year"
            max={24}
          />
          <TextInput
            label="Keterangan angka"
            value={value.metricLabel}
            onChange={(metricLabel) => set({ metricLabel })}
            placeholder="in Automotive Digital Marketing"
            max={80}
          />
        </div>
      </Panel>

      <Panel title="Kalimat besar" description="Muncul satu layar penuh di bawah hero. Satu kata per chip, maks 6.">
        <ChipsInput label="Kata" value={statement} onChange={onStatement} max={6} splitOnComma={false} />
      </Panel>
    </>
  );
}

export function AboutForm({ value, onChange }: FormProps<"about">) {
  return (
    <Panel title="About" description="Tulis **teks** di antara dua bintang untuk menebalkan.">
      <Repeater
        items={value.paragraphs}
        onChange={(paragraphs) => onChange({ ...value, paragraphs })}
        create={() => ""}
        addLabel="Tambah paragraf"
        max={8}
        itemTitle={(p) => p.replace(/\*\*/g, "").slice(0, 60)}
        renderItem={(p, update) => <TextArea label="Paragraf" value={p} onChange={update} rows={3} max={1200} />}
      />
      <TextArea
        label="Kalimat penutup"
        value={value.mantra}
        onChange={(mantra) => onChange({ ...value, mantra })}
        hint="Huruf kapital tebal dengan garis di atasnya."
        max={500}
      />
    </Panel>
  );
}

export function SkillsForm({
  skills,
  tools,
  education,
  onSkills,
  onTools,
  onEducation,
}: {
  skills: Content["skills"];
  tools: Content["tools"];
  education: Content["education"];
  onSkills: (next: Content["skills"]) => void;
  onTools: (next: Content["tools"]) => void;
  onEducation: (next: Content["education"]) => void;
}) {
  return (
    <>
      <Panel title="Skills & tools">
        <ChipsInput label="Core skills" value={skills} onChange={onSkills} max={20} />
        <ChipsInput label="Tools" value={tools} onChange={onTools} max={20} />
      </Panel>
      <Panel title="Pendidikan">
        <Repeater
          items={education}
          onChange={onEducation}
          create={() => ({ school: "", detail: "", period: "" })}
          addLabel="Tambah pendidikan"
          max={6}
          itemTitle={(e) => e.school}
          renderItem={(edu, update) => (
            <>
              <TextInput
                label="Sekolah / kampus"
                value={edu.school}
                onChange={(school) => update({ ...edu, school })}
                max={120}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Keterangan"
                  value={edu.detail}
                  onChange={(detail) => update({ ...edu, detail })}
                  placeholder="Jakarta · S1 Manajemen"
                  max={120}
                />
                <TextInput
                  label="Periode"
                  value={edu.period}
                  onChange={(period) => update({ ...edu, period })}
                  placeholder="2017 – 2021"
                  max={40}
                />
              </div>
            </>
          )}
        />
      </Panel>
    </>
  );
}

const newItem = (): ExperienceItem => ({
  id: `work-${Date.now().toString(36)}`,
  role: "",
  company: "",
  category: "",
  period: "",
  world: "automotive",
  imageUrl: "",
  summary: "",
  statement: [],
  deliverables: "",
  points: [],
  results: [],
  gallery: [],
});

const WORLD_OPTIONS: { value: World; label: string }[] = [
  { value: "automotive", label: "Automotive — speedometer, aspal & oranye" },
  { value: "commerce", label: "E-commerce — kotak paket & label harga" },
  { value: "photo", label: "Photography — bilah aperture kamera" },
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

export function ExperienceForm({
  value,
  onChange,
  uploads,
  getToken,
}: FormProps<"experience"> & { uploads: boolean; getToken: () => Promise<string> }) {
  return (
    <>
      <Panel title="Pembuka" description="Teks di kiri daftar pengalaman.">
        <TextArea label="Kalimat pembuka" value={value.intro} onChange={(intro) => onChange({ ...value, intro })} max={300} />
      </Panel>
      <Panel title="Pengalaman" description="Urutan di sini = nomor 01, 02, … di situs. Enam pertama juga tampil di daftar “Inside” di hero.">
        <Repeater
          items={value.items}
          onChange={(items) => onChange({ ...value, items })}
          create={newItem}
          addLabel="Tambah pengalaman"
          max={16}
          collapsible
          confirmRemove
          itemTitle={(w) => [w.company, w.role].filter(Boolean).join(" · ")}
          renderItem={(item, update) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Perusahaan / klien"
                  value={item.company}
                  onChange={(company) =>
                    update({
                      ...item,
                      company,
                      // Keep the URL in step with the name until it is edited by hand.
                      id: item.id === slugify(item.company) || item.id.startsWith("work-") ? slugify(company) || item.id : item.id,
                    })
                  }
                  max={80}
                />
                <TextInput label="Posisi" value={item.role} onChange={(role) => update({ ...item, role })} max={80} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Kategori"
                  value={item.category}
                  onChange={(category) => update({ ...item, category })}
                  placeholder="Automotive"
                  max={40}
                />
                <TextInput
                  label="Periode"
                  value={item.period}
                  onChange={(period) => update({ ...item, period })}
                  placeholder="2024 – 2025"
                  max={40}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Alamat halaman"
                  value={item.id}
                  onChange={(id) => update({ ...item, id: slugify(id) })}
                  hint={`Situs: /work/${item.id}`}
                  max={60}
                />
                <Select
                  label="Gaya halaman"
                  value={item.world}
                  options={WORLD_OPTIONS}
                  onChange={(world) => update({ ...item, world })}
                />
              </div>
              <TextArea
                label="Ringkasan"
                value={item.summary}
                onChange={(summary) => update({ ...item, summary })}
                hint="Paragraf pembuka di halaman proyek."
                rows={3}
                max={1200}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <ChipsInput
                  label="Kalimat besar (2 baris)"
                  value={item.statement}
                  onChange={(statement) => update({ ...item, statement })}
                  max={2}
                  splitOnComma={false}
                  hint="Satu chip = satu baris. Contoh: Parts listed. / Parts sold."
                />
                <TextInput
                  label="Deliverables"
                  value={item.deliverables}
                  onChange={(deliverables) => update({ ...item, deliverables })}
                  placeholder="Meta Ads, content calendar, …"
                  max={200}
                />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">Foto sampul (thumbnail di beranda)</p>
                <PhotoField
                  value={item.imageUrl}
                  onChange={(imageUrl) => update({ ...item, imageUrl })}
                  uploads={uploads}
                  getToken={getToken}
                  name={item.company}
                />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">Hasil / angka</p>
                <Repeater
                  items={item.results}
                  onChange={(results) => update({ ...item, results })}
                  create={() => ({ value: "", label: "" })}
                  addLabel="Tambah angka"
                  max={4}
                  itemTitle={(r) => [r.value, r.label].filter(Boolean).join(" ")}
                  renderItem={(r, set) => (
                    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                      <TextInput label="Angka" value={r.value} onChange={(value) => set({ ...r, value })} placeholder="3.4×" max={16} />
                      <TextInput label="Keterangan" value={r.label} onChange={(label) => set({ ...r, label })} placeholder="ROAS on Meta Ads" max={80} />
                    </div>
                  )}
                />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">Galeri</p>
                <Repeater
                  items={item.gallery}
                  onChange={(gallery) => update({ ...item, gallery })}
                  create={() => ({ url: "", alt: "" })}
                  addLabel="Tambah foto"
                  max={60}
                  itemTitle={(g) => g.alt || "Foto"}
                  renderItem={(g, set) => (
                    <>
                      <PhotoField value={g.url} onChange={(url) => set({ ...g, url })} uploads={uploads} getToken={getToken} name={item.company} />
                      <TextInput
                        label="Deskripsi foto"
                        value={g.alt}
                        onChange={(alt) => set({ ...g, alt })}
                        hint="Ceritakan isinya, mis. “Iklan Meta carousel untuk velg 17 inci”."
                        max={160}
                      />
                    </>
                  )}
                />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">Yang dikerjakan</p>
                <Repeater
                  items={item.points}
                  onChange={(points) => update({ ...item, points })}
                  create={() => ""}
                  addLabel="Tambah poin"
                  max={10}
                  itemTitle={(p) => p.slice(0, 60)}
                  renderItem={(p, set) => (
                    <TextArea
                      label="Poin"
                      value={p}
                      onChange={set}
                      hint="Mulai dengan kata kerja, tambah angka kalau ada. Contoh: Grew ROAS from 2.1 to 3.4 in 3 months."
                      rows={2}
                      max={300}
                    />
                  )}
                />
              </div>
            </>
          )}
        />
      </Panel>
    </>
  );
}

export function ContactForm({ value, onChange }: FormProps<"contact">) {
  const set = (patch: Partial<Content["contact"]>) => onChange({ ...value, ...patch });
  return (
    <>
      <Panel title="Ajakan kontak" description="Blok gelap di bagian bawah.">
        <TextInput label="Judul" value={value.headline} onChange={(headline) => set({ headline })} max={80} />
        <TextArea label="Subjudul" value={value.subheadline} onChange={(subheadline) => set({ subheadline })} max={300} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput
            label="Email"
            type="email"
            value={value.email}
            onChange={(email) => set({ email })}
            placeholder="nama@gmail.com"
            hint="Kosong = tombol email disembunyikan."
          />
          <TextInput
            label="WhatsApp"
            value={value.whatsapp}
            onChange={(whatsapp) => set({ whatsapp })}
            placeholder="6281234567890"
            hint="Angka saja, diawali 62. Kosong = tombol disembunyikan."
            max={20}
          />
        </div>
      </Panel>
      <Panel title="Link" description="LinkedIn, Instagram, TikTok, Behance, dll.">
        <Repeater
          items={value.links}
          onChange={(links) => set({ links })}
          create={() => ({ label: "", url: "" })}
          addLabel="Tambah link"
          max={6}
          itemTitle={(l) => l.label}
          renderItem={(link, update) => (
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <TextInput
                label="Label"
                value={link.label}
                onChange={(label) => update({ ...link, label })}
                placeholder="LinkedIn"
                max={30}
              />
              <TextInput
                label="URL"
                type="url"
                value={link.url}
                onChange={(url) => update({ ...link, url })}
                placeholder="https://linkedin.com/in/…"
              />
            </div>
          )}
        />
      </Panel>
      <Panel title="Footer">
        <TextInput label="Kalimat footer" value={value.footer} onChange={(footer) => set({ footer })} max={120} />
      </Panel>
    </>
  );
}

export function SeoForm({ value, onChange }: FormProps<"meta">) {
  return (
    <Panel title="SEO & share" description="Judul tab browser dan teks saat link dibagikan di WhatsApp / LinkedIn.">
      <TextInput
        label="Judul halaman"
        value={value.title}
        onChange={(title) => onChange({ ...value, title })}
        hint="Ideal ≤ 60 karakter."
        max={120}
      />
      <TextArea
        label="Deskripsi"
        value={value.description}
        onChange={(description) => onChange({ ...value, description })}
        hint="Ideal 120–160 karakter."
        max={300}
      />
    </Panel>
  );
}
