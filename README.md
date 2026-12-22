# Lingua Amoris

A private archive of verses: lines worth keeping, in every language you love.

It opens on a wall of turquoise glass behind a hedge of roses. Swipe up, the hedge
parts, and the archive stands there as a folding screen, one verse laid on each leaf.
Every verse is given a rose of its own, which follows it into the journal, where it
is pressed and slowly browns as the verse gets older.

No accounts. Without a database everything lives in `localStorage` and never leaves
the browser. Point it at a Supabase project and verses are shared: anyone with the
link reads and writes the same collection, live.

## Running it

Requires Node.js 20.19+ (or 22+).

```bash
npm install
npm run dev
```

| Script            | What it does                      |
| ----------------- | --------------------------------- |
| `npm run dev`     | Dev server with hot reload        |
| `npm run build`   | Production build into `dist/`     |
| `npm run preview` | Serve the production build        |

## The pages

| Route      | What it is                                                                      |
| ---------- | ------------------------------------------------------------------------------- |
| `/`        | The cover. Swipe up, scroll, or press an arrow key to walk in.                  |
| `/archive` | The rose screen: every verse, filtered by language or by what you have kept.    |
| `/journal` | A bound book, tied with ribbon: verses by month, notes in the margin, the roses. |
| `/letter`  | One long letter, kept by a hibiscus and opened with a password.                 |
| `/add`     | Where a verse is written down.                                                  |
| `/credits` | Where each picture comes from.                                                  |

Any verse can be made into a postcard, with its rose on the front and your words on
the back, and saved as a picture.

## Stack

- **React 19**, **React Router 7**, **Vite 8**, plain CSS in `src/styles/`
- **Supabase** (optional) for shared verses, the letter and the journal's notes

The roses are Redouté's engravings from Wikimedia Commons, cut from their pages and
repainted. That work, and the sheet of glass, is done once by [`tools/bake`](tools/bake)
and the finished pictures live in `src/pictures`, so a visitor only downloads them. The
hibiscus on the letter page, by Lena Lowis, is baked in layers so that its bud can open.

## Shared storage (optional)

Without a `.env`, verses live only in the browser that added them. To make it a
shared board:

1. Create a free project at [supabase.com](https://supabase.com).
2. Run [`supabase-setup.sql`](supabase-setup.sql) in the SQL editor. It creates
   the `quotes` table, opens it to public read/insert/update/delete, and turns
   on Realtime.
3. `cp .env.example .env` and fill in your project URL and publishable key
   (**Project Settings → API**).
4. Restart the dev server. The app detects the vars and switches over on its
   own — `isSupabaseConfigured` in `src/lib/supabase.js` is the whole switch.

5. For notes that follow you between devices, also run
   [`supabase-journal.sql`](supabase-journal.sql). It needs the private `letter`
   table to exist already: notes are guarded by the same password as the letter, and
   the database checks it, so the password is never in the site's code.

There is no login, so anyone with the link can add, edit or delete any verse.
That is the intended shape of it, not an oversight.

Delete `.env` at any point to fall back to local-only.

## Deploying

It builds to static files, so any host works. SPA rewrites for Vercel and
Netlify are already in place (`vercel.json`, `public/_redirects`) so a direct
load of `/archive` doesn't 404.

```bash
npm run build
```

If you are using shared storage, set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` in the host's project settings too — Vite inlines them
at build time, so they must exist wherever the build runs.

## Layout

```
src/
  App.jsx, main.jsx         routes, router, providers, styles
  pages/                    one file per route above
  components/
    pictures.jsx            a cut rose, a stretch of mural, a painted bloom
    OpenVerse.jsx, Verse.jsx  a verse opened out; edit, delete, keep
    Postcard.jsx            the writing table
    journal/                the book, notes in the margin, keeping notes online
    letter/                 the hibiscus, and the sheet that unfolds
  store/QuotesContext.jsx   local or shared, picked automatically; optimistic
                            writes, each with rollback
  hooks/                    the journal's notes, storage, dialogs, media queries
  lib/
    roses.js                the pictures, with their credits
    pictures.js             the finished roses and glass, by size
    mural.js                painting the screen
    postcard.js             drawing the postcard
    letter.js, journalOnline.js  the two things the password guards
  styles/                   base, journal, postcard, glass
```

## Notes

- **A verse's rose** comes from its place in the whole archive, so filtering never
  changes it.
- **Kept verses** are per browser, in `localStorage`.
- Arabic, Urdu, Persian and Hebrew lay out right to left automatically.
- `Ctrl`/`Cmd` + `Enter` saves from the Add page.
- Animations are skipped under `prefers-reduced-motion: reduce`.
- A failed write rolls itself back and says so.

`CHANGES.txt` is a log of the earlier designs, round by round.
