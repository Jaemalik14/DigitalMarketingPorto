# Portfolio — Syahreza Malik Rizky (Eja)

Landing page portfolio + panel admin (`/admin`) untuk mengedit semua isinya.
Next.js 16 di Vercel, login admin pakai Google (Firebase Auth), konten disimpan di Firestore.

- `/` — halaman portfolio (statis, update otomatis begitu admin klik **Simpan**)
- `/admin` — login Google → edit Hero, About, Skills & Pendidikan, Pengalaman, Kontak, SEO

Selama Firestore belum diisi, situs memakai konten awal dari brief Notion
([src/lib/content/default.ts](src/lib/content/default.ts)).

## Setup (sekali saja)

### 1. Firebase

1. Buka [console.firebase.google.com](https://console.firebase.google.com) → pilih / buat project.
2. **Authentication** → Get started → **Sign-in method** → aktifkan **Google** (dan **Email/Password** kalau admin mau login pakai email; akun email wajib verifikasi email dulu, tombolnya ada di `/admin`).
3. **Firestore Database** → Create database (production mode). Ganti rules dengan isi [firestore.rules](firestore.rules)
   (semua akses lewat server, browser ditolak).
4. **Project settings → General → Your apps** → tambah **Web app** → salin `apiKey`, `authDomain`, `projectId`, `appId`.
5. **Project settings → Service accounts** → **Generate new private key** → simpan file JSON-nya (rahasia, jangan di-commit).

### 2. Vercel

1. Import repo ini di [vercel.com/new](https://vercel.com/new).
2. **Settings → Environment Variables**, isi sesuai [.env.example](.env.example):

   | Variable | Isi |
   | --- | --- |
   | `NEXT_PUBLIC_FIREBASE_API_KEY` / `_AUTH_DOMAIN` / `_PROJECT_ID` / `_APP_ID` | dari langkah 1.4 |
   | `FIREBASE_SERVICE_ACCOUNT_KEY` | seluruh isi file JSON dari langkah 1.5 |
   | `ADMIN_EMAILS` | email Google yang boleh masuk admin, pisahkan dengan koma |
   | `NEXT_PUBLIC_SITE_URL` | URL situs, mis. `https://eja.vercel.app` |

3. (Opsional, untuk upload foto) **Storage → Create → Blob** → connect ke project ini.
   Tanpa Blob, foto tetap bisa diisi lewat URL.
4. Deploy.

### 3. Izinkan domain login

Firebase → **Authentication → Settings → Authorized domains** → tambahkan domain Vercel (mis. `eja.vercel.app`).

### 4. Isi konten

Buka `https://<domain>/admin` → **Masuk dengan Google** → cek isian → **Terbitkan**.
Setelah itu tiap **Simpan** (atau `Cmd/Ctrl + S`) langsung tampil di situs.

## Jalankan lokal

```bash
cp .env.example .env.local   # isi nilainya
npm install
npm run dev                  # http://localhost:3000, admin di /admin
```

Tanpa `.env.local` situs tetap jalan dengan konten awal; `/admin` menampilkan daftar variable yang kurang.

## Struktur

| Path | Isi |
| --- | --- |
| `src/app/page.tsx` | landing page |
| `src/components/site/` | section landing (hero, statement, about, work, contact + footer) |
| `src/app/globals.css` | token warna (tema Light / Dark / Racing), tipografi, layout |
| `public/images/hero-city.jpg` | foto hero (versi kecil dari `IMG_3745.JPG`) |
| `src/app/admin/` | halaman admin + server actions (load, simpan, upload foto) |
| `src/components/admin/` | editor admin |
| `src/lib/content/schema.ts` | bentuk data konten (zod), dipakai validasi di browser & server |
| `src/lib/content/default.ts` | konten awal dari Notion |
| `src/lib/content/store.ts` | baca/tulis Firestore `site/content` + cache halaman |
| `src/lib/auth.ts` | cek admin: token Google valid + email terverifikasi + ada di `ADMIN_EMAILS` |
| `docs/style-customization-plan.md` | rencana: ubah warna section dari `/admin` (belum dikerjakan) |
