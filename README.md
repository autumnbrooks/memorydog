# Memory Dog 🐕

A cozy Chrome extension study companion — highlight anything on the web, and your pixel-inspired dog turns it into active recall flashcards with spaced repetition.

**Vibe:** Duolingo owl meets a cozy browser pet.

## Features

- **Floating dog assistant** — idle, walk, sleep, excited, and quiz modes with Framer Motion
- **Highlight to save** — select text → “Save to Dog Memory” → AI-generated questions
- **Active recall popups** — configurable interval quizzes while you browse
- **SM-2 inspired spaced repetition** — Easy / Medium / Hard ratings
- **Dashboard popup** — streak, due reviews, XP, dog evolution stage
- **Dog evolution** — Puppy → Smart Dog → Wizard Dog → Cyber Dog
- **Settings** — quiz frequency, sounds, size, theme, focus mode
- **YouTube** — falls back to transcript segments when available
- **Offline-first** — works with local storage; syncs to Supabase when configured

## Tech stack

| Layer | Tech |
|--------|------|
| Extension | [Plasmo](https://docs.plasmo.com/), Manifest V3 |
| UI | React 18, TypeScript, Tailwind CSS, Framer Motion |
| Storage | `@plasmohq/storage` + Supabase (optional) |
| AI | OpenAI `gpt-4o-mini` (structured JSON) |

## Quick start

### Prerequisites

- **Node.js 20 LTS** (18–22 supported). Node 24 often breaks Plasmo’s native `@parcel/watcher` build.
- Chrome (or Chromium)

If you use [nvm](https://github.com/nvm-sh/nvm): `nvm install` (reads `.nvmrc`) then `npm install`.
- Optional: [Supabase](https://supabase.com) project, [OpenAI](https://platform.openai.com) API key

### 1. Install

```bash
cd "Google Chrome Dog"
npm install
```

### 2. Environment

```bash
cp .env.example .env
```

| Variable | Required | Description |
|----------|----------|-------------|
| `PLASMO_PUBLIC_SUPABASE_URL` | No | Supabase project URL |
| `PLASMO_PUBLIC_SUPABASE_ANON_KEY` | No | Supabase anon key |
| `PLASMO_PUBLIC_OPENAI_API_KEY` | No | Generates questions; fallback heuristics if missing |

### 3. Supabase (optional)

See [supabase/SETUP.md](./supabase/SETUP.md). Run `supabase/schema.sql` in the SQL editor.

### 4. Develop

```bash
npm run dev
```

Plasmo watches files and outputs to `build/chrome-mv3-dev`.

### 5. Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. **Load unpacked** → select `build/chrome-mv3-dev`
4. Pin **Memory Dog** and visit any page

### 6. Production build

```bash
npm run build
# Output: build/chrome-mv3-prod
npm run package   # creates .zip for Chrome Web Store
```

## Usage

1. Browse any site and **highlight text** (8+ characters).
2. Click **Save to Dog Memory**.
3. The dog saves flashcards and will **quiz you** on the interval you set (default 15 min).
4. Open the **popup** for streak, due cards, and evolution.
5. Right-click selection → **Save to Dog Memory** (context menu).

## Project structure

```
├── assets/icon.png        # Required by Plasmo (512×512)
├── src/
│   ├── background.ts      # Service worker
│   ├── popup.tsx          # Extension popup
│   ├── contents/memory-dog.tsx  # Dog overlay + highlight UI
│   ├── components/        # Dog, recall card, dashboard, save button
│   ├── hooks/             # useSettings, useDashboard, useTheme
│   ├── lib/               # OpenAI, Supabase, SM-2, local storage, sounds
│   └── types/
├── supabase/
│   ├── schema.sql
│   └── SETUP.md
└── assets/icon.svg
```

## Spaced repetition

Each flashcard tracks `ease_factor`, `interval_days`, `repetitions`, and `due_date`. Reviews use a lightweight SM-2 variant in `src/lib/spaced-repetition.ts`.

## Dog evolution

| Stage | Streak | Reviews | Memories |
|-------|--------|---------|----------|
| Puppy | 0 | 0 | 0 |
| Smart Dog | 3 | 25 | 5 |
| Wizard Dog | 7 | 100 | 20 |
| Cyber Dog | 14 | 300 | 50 |

## Security notes

- **Never publish** service role keys in the extension bundle.
- For production, proxy OpenAI through a **Supabase Edge Function** so API keys stay server-side.
- Tighten RLS policies in Supabase when you add real auth.

## Troubleshooting install

**`plasmo: command not found`** — install never finished. Run a clean reinstall (see below).

**`@parcel/watcher` / `node-gyp` / `binding.gyp not found`** — usually Node 24 or a broken `node_modules` folder:

```bash
cd "/Users/autumnbrooks/Desktop/Google Chrome Dog"
nvm install 20    # or: nvm use 20
node -v           # should show v20.x or v22.x, not v24
npm run reinstall
```

If cleanup still fails, quit Cursor/terminals using the folder, then manually delete `node_modules` in Finder and run `npm install` again.

Deprecation warnings (`stable`, `prebuild-install`) are safe to ignore.

**`No icon found` / `icon16.plasmo.png` errors** — add `assets/icon.png` (included in repo). On Mac without PNG: `sips -s format png assets/icon.svg --out assets/icon.png -z 512 512`

**`Unable to find any entry files`** — Plasmo expects entries under `src/` (`src/popup.tsx`, `src/background.ts`, `src/contents/*.tsx`), not the project root.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run reinstall` | Delete `node_modules` and reinstall |
| `npm run dev` | Development build + HMR |
| `npm run build` | Production build |
| `npm run package` | Zip for store submission |
| `npm run lint` | Typecheck |

## License

MIT — build something cozy.
