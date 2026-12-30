# Plan: edit the site's colours from `/admin`

Status: **planned, not started** (2026-12-04).

Today `/admin` can change text, photos, galleries and each project's "world", but not colours. Colours live only in `src/app/globals.css`. This plan adds a **Gaya** (Style) tab so the owner can change the section colours without touching code.

## Fixed constraints

- **The hero stays black and white.** It is an owner decision and must not become a setting. Don't touch `.hero-photo img { filter: grayscale(1) }`.
- Colour comes from the photos and from whole sections (About, CTA/footer), not from small accents scattered around.
- Every colour the admin can pick must keep text readable: at least 4.5:1 contrast for body text, 3:1 for large display text.
- All three themes (Light / Dark / Racing) must keep working. The visitor's theme switch stays as it is.

## How colours work now

`src/app/globals.css` defines tokens per theme on `:root`, `:root[data-theme="dark"]` and `:root[data-theme="racing"]`:

| Token | Used by |
|---|---|
| `--deep`, `--on-deep`, `--on-deep-soft` | CTA + footer |
| `--about-bg`, `--about-ink`, `--about-strong`, `--about-soft`, `--about-line` | About section (it re-points `--ink`, `--line`, … to these) |
| `.world-automotive`, `.world-commerce`, `.world-photo` (`--w-bg`, `--w-ink`, `--w-accent`) | project page statement + intro |

Because each section reads its own tokens, changing a colour means overriding a few variables. No component needs to change.

## Step 1: presets only (start here)

Presets are safe: every pair is checked for contrast once, by hand, in all three themes. The owner just picks one.

1. **Schema** (`src/lib/content/schema.ts`): add

   ```ts
   style: z.object({
     palette: z.enum(["forest", "terracotta", "navy", "mono"]),
   }),
   ```

   Add `style: { palette: "forest" }` to `src/lib/content/default.ts`. `forest` is today's look, so nothing changes until someone picks another preset. Existing Firestore documents keep working: `withDefaults` in `src/lib/content/store.ts` fills in missing fields.

2. **Palettes** (new `src/lib/content/palettes.ts`): one object per preset holding the token values for each theme:

   ```ts
   export const PALETTES = {
     forest: {
       label: "Forest",
       light:  { deep: "#12291f", onDeep: "#efe9d8", aboutBg: "#efe6d6", aboutInk: "#2b2621", /* … */ },
       dark:   { /* … */ },
       racing: { /* … */ },
     },
     // terracotta, navy, mono
   } as const;
   ```

   Copy the `forest` values from `globals.css` exactly. Design the other three with the `better-colors` skill (OKLCH). Check every text/background pair and write the ratio in a comment beside it.

3. **Apply it**: in `src/app/layout.tsx`, read `getContent()` and render one `<style>` tag in `<head>` that overrides the tokens:

   ```css
   :root { --deep: …; --about-bg: …; }
   :root[data-theme="dark"] { … }
   :root[data-theme="racing"] { … }
   ```

   Build the CSS only from the `PALETTES` object, never from free text, so nothing the admin types reaches a stylesheet. The existing `updateTag(CONTENT_TAG)` in `src/app/admin/actions.ts` already refreshes the page after a save.

   Keep the base values in `globals.css` as the fallback, so the page still renders if the override is missing.

4. **Admin tab** (`src/components/admin/editor.tsx` + a new `StyleForm` in `forms.tsx`):
   - Tab name **Gaya**.
   - One card per preset, each showing swatches for About, CTA and footer, and the preset name.
   - Use radio buttons, so the choice works by keyboard and touch targets are at least 44px.
   - Under the cards, a small preview strip showing About and CTA in the chosen colours.
   - Saving uses the existing Save button.

5. **Verify**:
   - `npx tsc --noEmit` and `npm run lint` pass.
   - Use `npm run build && npx next start` (the dev server can serve stale CSS).
   - For each preset × each theme, take screenshots at 1440px and 390px: home and one `/work/<slug>` page.
   - Check: no horizontal overflow, text readable, hero still black and white.
   - Save a preset in `/admin` and confirm the live page changes after the save.

Estimate: about half a day.

## Step 2: custom colours (later, only if presets aren't enough)

- Add an optional `custom: { about: hex, deep: hex }` field, validated with `/^#[0-9a-f]{6}$/i`.
- Derive the ink, soft and line tokens automatically. In OKLCH: keep the hue, then pick the lightness that passes 4.5:1. The admin picks one colour per section, not five.
- Dark and Racing need their own derived values. Darken the chosen colour in OKLCH and don't reuse the light value.
- In the form, show the contrast ratio live. Block saving below 4.5:1 and say why in Indonesian, e.g. "Teks susah dibaca di warna ini".
- The schema accepts only hex values, so CSS injection is not possible. Keep it that way: don't allow `url()`, gradients or named colours.

## Future suggestions

| Idea | Why | Effort |
|---|---|---|
| Per-project world colour override (`experience.items[].accent`) | Let a client's brand colour appear on its project page | small, after Step 1 |
| Photo strip source picker | Choose which project's photos run on the home page (now: first project with ≥ 4 photos) | small |
| Accent on the "Available for work" dot and link underlines | A touch of colour in the hero panel without colouring the photo | small |
| "Edition" switch: save a palette + statement as Edition Nº 02 | Fits the magazine idea; lets the site be refreshed seasonally | medium |
| Font pair presets (Archivo/Chivo Mono plus one alternative) | More personal styling | medium; check the font loading cost |

## Before shipping any of this

These security items are still open (see the README):

- Disable public sign-up in Firebase Auth.
- Delete the service-account file from Downloads.
- Change the admin's password.
- Run the Next.js security upgrade.
