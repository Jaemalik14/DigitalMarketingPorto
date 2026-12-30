"use client";

import { ImageUp, LoaderCircle, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { uploadImage } from "@/app/admin/actions";
import { TextInput } from "./fields";

// Scale down in the browser so uploads stay well under the action body limit.
async function shrink(file: File, maxSide = 1400): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.86));
  if (!blob) return file;
  // Browsers that can't encode WebP hand back PNG; keep whichever is smaller.
  const out = blob.size < file.size ? blob : file;
  const ext = out.type.split("/")[1] ?? "webp";
  return new File([out], `photo.${ext}`, { type: out.type });
}

export function PhotoField({
  value,
  onChange,
  uploads,
  getToken,
  name,
}: {
  value: string;
  onChange: (url: string) => void;
  uploads: boolean;
  getToken: () => Promise<string>;
  name: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const data = new FormData();
      data.set("idToken", await getToken());
      data.set("file", await shrink(file));
      const res = await uploadImage(data);
      if (res.ok) onChange(res.url);
      else setError(res.message);
    } catch {
      setError("Upload gagal. Coba file lain atau tempel URL.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="grid gap-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-start">
      <div className="mx-auto h-36 w-36 overflow-hidden rounded-t-full bg-gradient-to-t from-orange-400 to-amber-300">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of any URL
          <img src={value} alt="" className="size-full object-cover object-top" />
        ) : (
          <span className="flex size-full items-end justify-center pb-5 text-xs font-semibold text-white/90">
            Belum ada foto
          </span>
        )}
      </div>
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap gap-2">
          {uploads && (
            <>
              <input
                ref={input}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                aria-label={`Upload foto ${name}`}
                onChange={(e) => onFile(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => input.current?.click()}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {busy ? <LoaderCircle className="size-4 animate-spin" /> : <ImageUp className="size-4" />}
                {busy ? "Mengunggah…" : "Upload foto"}
              </button>
            </>
          )}
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Trash2 className="size-4" />
              Hapus foto
            </button>
          )}
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <TextInput
          label="atau URL foto"
          type="url"
          value={value}
          onChange={onChange}
          placeholder="https://…"
          hint="Foto potret, wajah di sepertiga atas. PNG tanpa background paling cantik di atas lengkung oranye."
        />
      </div>
    </div>
  );
}
