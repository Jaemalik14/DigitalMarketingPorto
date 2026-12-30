"use client";

import { ArrowDown, ArrowUp, ChevronRight, Plus, Trash2, X } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-3 focus:ring-orange-100 sm:text-sm";

export function Field({
  label,
  hint,
  children,
  htmlFor,
  counter,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  htmlFor?: string;
  counter?: { value: number; max: number };
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-sm font-semibold text-slate-800">
          {label}
        </label>
        {counter && (
          <span
            className={`text-xs tabular-nums ${counter.value > counter.max ? "font-semibold text-red-600" : "text-slate-400"}`}
          >
            {counter.value}/{counter.max}
          </span>
        )}
      </div>
      {children}
      {hint && <p className="text-xs leading-relaxed text-slate-500">{hint}</p>}
    </div>
  );
}

export function TextInput({
  label,
  hint,
  value,
  onChange,
  placeholder,
  max,
  type = "text",
}: {
  label: string;
  hint?: ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  max?: number;
  type?: "text" | "email" | "url";
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id} counter={max ? { value: value.length, max } : undefined}>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
        autoComplete="off"
        spellCheck={type === "text"}
      />
    </Field>
  );
}

export function TextArea({
  label,
  hint,
  value,
  onChange,
  placeholder,
  rows = 3,
  max,
}: {
  label: string;
  hint?: ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  max?: number;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id} counter={max ? { value: value.length, max } : undefined}>
      <textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} field-sizing-content min-h-20 resize-y leading-relaxed`}
      />
    </Field>
  );
}

export function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
      <div>
        <label htmlFor={id} className="text-sm font-semibold text-slate-800">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${checked ? "bg-accent" : "bg-slate-300"}`}
      >
        <span
          className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5.5" : "translate-x-0.5"}`}
        />
      </button>
    </div>
  );
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={inputClass}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

// A list of short strings edited as chips: Enter (or comma, unless turned off) adds, × removes.
export function ChipsInput({
  label,
  hint,
  value,
  onChange,
  max,
  placeholder = "Ketik lalu Enter",
  splitOnComma = true,
}: {
  label: string;
  hint?: ReactNode;
  value: string[];
  onChange: (v: string[]) => void;
  max?: number;
  placeholder?: string;
  // Off for headline words, where the comma is part of the text ("Ads,").
  splitOnComma?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const full = max !== undefined && value.length >= max;

  // Adds one or more entries (a pasted "A, B, C" adds three), skipping duplicates.
  const add = (parts: string[]) => {
    const next = [...value];
    for (const raw of parts) {
      const item = raw.trim();
      if (!item || (max !== undefined && next.length >= max)) continue;
      if (!next.some((v) => v.toLowerCase() === item.toLowerCase())) next.push(item);
    }
    if (next.length !== value.length) onChange(next);
  };
  const commit = () => {
    add([draft]);
    setDraft("");
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <Field label={label} hint={hint} htmlFor={id} counter={max ? { value: value.length, max } : undefined}>
      <div className="flex min-w-0 flex-wrap gap-1.5 rounded-xl border border-slate-300 bg-white p-2 shadow-xs focus-within:border-accent focus-within:ring-3 focus-within:ring-orange-100">
        {value.map((chip, i) => (
          <span
            key={chip + i}
            className="group inline-flex max-w-full items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50 py-1 pr-1 pl-2.5 text-sm text-slate-800"
          >
            <button
              type="button"
              onClick={() => move(i, i - 1)}
              disabled={i === 0}
              className="mr-0.5 hidden text-slate-400 hover:text-slate-700 disabled:invisible sm:group-hover:inline"
              aria-label={`Geser ${chip} ke kiri`}
            >
              ‹
            </button>
            <span className="truncate">{chip}</span>
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="ml-0.5 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              aria-label={`Hapus ${chip}`}
            >
              <X className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          disabled={full}
          onChange={(e) => {
            const v = e.target.value;
            if (!splitOnComma || !v.includes(",")) return setDraft(v);
            const parts = v.split(",");
            add(parts.slice(0, -1));
            setDraft(parts.at(-1) ?? "");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            } else if (e.key === "Backspace" && draft === "" && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={commit}
          placeholder={full ? "Maksimal tercapai" : placeholder}
          className="min-w-32 flex-1 bg-transparent px-1 py-1 text-base outline-none placeholder:text-slate-400 sm:text-sm"
        />
      </div>
    </Field>
  );
}

// Ordered list of objects with add / remove / move.
export function Repeater<T>({
  items,
  onChange,
  create,
  renderItem,
  itemTitle,
  addLabel,
  max,
  confirmRemove,
  collapsible = false,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  renderItem: (item: T, update: (next: T) => void, index: number) => ReactNode;
  itemTitle: (item: T, index: number) => string;
  addLabel: string;
  max?: number;
  confirmRemove?: boolean;
  collapsible?: boolean;
}) {
  const update = (i: number, next: T) => onChange(items.map((it, j) => (j === i ? next : it)));
  const remove = (i: number) => {
    if (confirmRemove && !window.confirm(`Hapus "${itemTitle(items[i], i)}"?`)) return;
    onChange(items.filter((_, j) => j !== i));
  };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };
  const full = max !== undefined && items.length >= max;

  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const controls = (
          <div className="flex shrink-0 items-center gap-0.5">
            <IconButton label="Naikkan" onClick={() => move(i, i - 1)} disabled={i === 0}>
              <ArrowUp className="size-4" />
            </IconButton>
            <IconButton label="Turunkan" onClick={() => move(i, i + 1)} disabled={i === items.length - 1}>
              <ArrowDown className="size-4" />
            </IconButton>
            <IconButton label="Hapus" onClick={() => remove(i)} danger>
              <Trash2 className="size-4" />
            </IconButton>
          </div>
        );
        const title = (
          <span className="min-w-0 truncate text-sm font-semibold text-slate-800">
            <span className="mr-2 text-slate-400 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            {itemTitle(item, i) || "Tanpa judul"}
          </span>
        );
        const body = (
          <div className="space-y-4 border-t border-slate-100 p-4">{renderItem(item, (n) => update(i, n), i)}</div>
        );

        return collapsible ? (
          <CollapsibleItem key={i} title={title} controls={controls} defaultOpen={items.length <= 2}>
            {body}
          </CollapsibleItem>
        ) : (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              {title}
              {controls}
            </div>
            {body}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => onChange([...items, create()])}
        disabled={full}
        className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-slate-300 bg-white/60 py-3 text-sm font-semibold text-slate-600 transition hover:border-accent hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus className="size-4" />
        {full ? `Maksimal ${max}` : addLabel}
      </button>
    </div>
  );
}

function CollapsibleItem({
  title,
  controls,
  defaultOpen,
  children,
}: {
  title: ReactNode;
  controls: ReactNode;
  defaultOpen: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between gap-3 py-1.5 pr-4 pl-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2 py-2 text-left hover:bg-slate-50"
        >
          <ChevronRight
            aria-hidden
            className={`size-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-90" : ""}`}
          />
          {title}
        </button>
        {controls}
      </div>
      <div id={bodyId} hidden={!open}>
        {children}
      </div>
    </div>
  );
}

export function IconButton({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`rounded-lg p-1.5 text-slate-400 transition disabled:opacity-30 ${
        danger ? "hover:bg-red-50 hover:text-red-600" : "hover:bg-slate-100 hover:text-slate-700"
      }`}
    >
      {children}
    </button>
  );
}

export function Panel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <header className="mb-5">
        <h2 className="font-display text-xl font-extrabold tracking-tight text-slate-900">{title}</h2>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </header>
      <div className="space-y-5">{children}</div>
    </section>
  );
}
