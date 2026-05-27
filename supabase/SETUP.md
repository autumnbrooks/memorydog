# Supabase setup for Memory Dog

## 1. Create a project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. **New project** → note your **Project URL** and **anon public key**

## 2. Run the schema

1. Open **SQL Editor**
2. Paste contents of [`schema.sql`](./schema.sql)
3. Run the script

This creates:

- `users` — learner profiles
- `memories` — saved highlights + summaries
- `flashcards` — active recall Q&A
- `reviews` — review history
- `settings` — quiz interval, theme, etc.
- `dog_progress` — streak, XP, evolution stage

## 3. Configure the extension

```env
PLASMO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
PLASMO_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
```

Rebuild: `npm run build`

## 4. Row Level Security (MVP)

The included policies are **permissive** for local UUID clients. Before shipping publicly:

1. Add [Supabase Auth](https://supabase.com/docs/guides/auth) (Google, magic link, etc.)
2. Replace policies with `auth.uid() = user_id`
3. Remove open `insert`/`select` policies

## 5. OpenAI in production (recommended)

Do **not** ship OpenAI keys in the extension for a public release.

1. Create an Edge Function `generate-memory`
2. Call it from `background.ts` instead of `generateMemoryContent` directly
3. Store `OPENAI_API_KEY` in Supabase secrets

Example function sketch:

```ts
// supabase/functions/generate-memory/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

serve(async (req) => {
  const { text, pageTitle, pageUrl } = await req.json()
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${Deno.env.get("OPENAI_API_KEY")}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ /* same payload as src/lib/openai.ts */ })
  })
  return new Response(await res.text(), {
    headers: { "Content-Type": "application/json" }
  })
})
```

## 6. Verify

1. Load the extension with Supabase env vars set
2. Highlight text → Save to Dog Memory
3. In Supabase **Table Editor**, confirm rows in `memories` and `flashcards`

## 7. Auth upgrade path

The extension currently generates a stable `localUserId` via `@plasmohq/storage`. To link accounts:

1. Sign in with Supabase Auth in the popup
2. Map `localUserId` → `auth.users.id` on first login
3. Migrate local chrome.storage data to Supabase (one-time sync)
