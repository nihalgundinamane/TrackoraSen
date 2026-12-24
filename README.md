# TrackoraSen — Version 3.0

> *Every episode, in one calm place.* A personal anime tracker that works offline and keeps your data on your device.

See [CHANGELOG.md](CHANGELOG.md) for what's new in 3.0.

---

## What it does

| | |
|---|---|
| **Sections** | Your list is split into sections (Now Watching, Next to Watch, Completed, and any you add). The sidebar shows every section with its count. |
| **Airing days** | In a section with "Airing days" turned on (Currently Airing and Watching), mark an anime *Airing now*, pick its day and time, and see it on the card, in a **This week** panel and in a full **Week** view. |
| **Cards** | Big covers, rating as a 0–100 % bar, episode progress, +/− steppers, per-season rows, comments. |
| **Rating 0–100 %** | Any value, so 9.5 / 10 is 95 %. |
| **What to Watch** | A page that picks something for you from the section and genre you choose. |
| **Search, filter, sort** | Search every anime from anywhere; filter by genre, rating range and progress; sort four ways. |
| **Stats** | Watch time, episodes, average rating, watch time by genre, rating spread, anime per section. |
| **Settings** | Colour (Blue, Emerald, Soft Light, Soft Dark), layout (Sidebar, Top bar, or both), airing options, section manager, backup export / import, storage meter. |
| **Backups** | A JSON file with your anime, sections and settings. Older backups still import. |
| **Safety nets** | Undo after delete, a duplicate warning, a "Recovered section" for anime whose section is gone, and a warning when browser storage is full. |

Everything is stored in the browser's `localStorage`. There is no server and no account.

---

## Run it

```bash
npm install
npm run dev        # http://localhost:3000  (npm start does the same)
npm run build      # production build in /build
npm run preview    # serve the production build locally
```

### Deploy to Render (static site)

Live site: <https://trackorasen.onrender.com/> · Repo: <https://github.com/nihalgundinamane/TrackoraSen>

1. Push to the `main` branch. Render rebuilds automatically.
2. In the Render dashboard → the static site → **Settings**:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `build`
   - **Environment:** `NODE_VERSION` = `20`
3. **Redirects/Rewrites → Add Rule** — this one is required:

   | Source | Destination | Action |
   |---|---|---|
   | `/*` | `/index.html` | **Rewrite** |

   TrackoraSen is a single-page app: `/list`, `/watch`, `/stats` and `/settings` exist only inside the JavaScript. Without this rule, opening or refreshing any of those addresses makes Render look for a file with that name and answer "Not Found". The rule tells Render to hand every address to `index.html`, and the app then shows the right page. It must be **Rewrite** (the address stays as typed), not Redirect. `public/_redirects` and `public/static.json` are for other hosts; Render ignores them.

---

## How it is built

React 18, React Router 7, Vite, plain CSS with custom properties. No UI library.

```
src/
├── main.jsx              Entry point (index.html is at the project root)
├── App.jsx               Routes, backup wiring, storage warning
├── version.js            APP_VERSION (3.0) and the backup format version
├── context/              UIContext — add / edit / delete / import from anywhere
├── components/
│   ├── Layout/           AppShell, Sidebar, TopBar, BottomTabBar, SearchBox
│   ├── Dialogs/          DialogHost — owns every dialog once
│   ├── Modal/            Modal shell, Add/Edit form, confirm dialog
│   ├── AnimeCard/        AnimeCard (wide and tall), CoverImage
│   ├── Week/             WeekRail ("This week") and WeekView
│   ├── Filter/           FilterPanel
│   ├── Import/           ImportModal      SectionsManager/   Toast/
├── pages/                Home, WatchList, Watch, Stats, Settings
├── hooks/                useAnimeStore, useSections, useSettings, useActiveSection, …
├── utils/                airing, backup, entries (migrations), progressRules, sections, storage, …
└── styles/               tokens (themes) → base → shell → cards → forms → pages
```

### Design system

- **Themes** live in `styles/tokens.css`. Each is one hue; every surface, line, text and accent shade comes from it. Adding a theme means adding one block of tokens and one entry in `utils/settings.js`.
- **Surfaces:** `.glass` (translucent, blurred), `.raised` (soft, lifted), `.inset` (pressed-in tracks and fields).
- **Rules the CSS keeps:** buttons never wrap; the focus ring is never removed; nothing scrolls sideways; small text is 13 px or larger and weight 500 or heavier; numbers use a slashed-zero mono face; shadows are tinted with the theme hue; full-height layouts use `svh`.

### Data

| Key | Contents |
|---|---|
| `trackorasen-data-v3` | the anime list (ratings 0–100 %) |
| `trackorasen-sections-v3` | sections, with the `airing` flag |
| `trackorasen-settings-v3` | colour, layout, airing view, week panel |

Older keys (`-v2`, `-v1`) are read once to migrate and are never deleted.
