# Changelog

## Version 3.0

### Logo
- New **Sen Ensō** logo in the app header and sidebar, favicon, phone home-screen icons and share preview.

A new look and a more organised app. The four season themes are gone.

### Design
- One design system: glass panels, soft raised and inset controls, rounded corners, one hue per colour theme, tinted shadows, eased gradients, no emoji icons.
- **Settings page** with four colours — **Blue**, **Emerald** (default), **Soft Light** and **Soft Dark** (the dark half of Soft Light: same hue, same matte pressed-and-raised feel) — and three layouts — **Sidebar**, **Top bar** or **Sidebar and top bar**. Both are remembered on the device. Phones always use a bottom tab bar (Home, My List, Pick, Stats, Settings).
- Bigger covers (wide cards 136×196, tall cards full width), initials on covers with no picture, and a "couldn't load" tile for dead links.
- Accessibility and polish: visible focus rings, text never lighter than weight 500 or smaller than 13 px, slashed-zero numerals, no sideways scrolling, `svh` units, dialogs fade as one group, urgency written in words ("Airs tonight at 21:30", "3 episodes left").
- Share preview: Open Graph and Twitter tags plus a 1200×630 preview image.

### My List
- One section at a time, chosen from the sidebar, the top-bar tabs or (phones) a section picker; the sidebar shows every section with its count.
- **Airing days** for sections flagged "Airing days" (Currently Airing and Watching is flagged automatically): an *Airing now* switch, a Mon–Sun day picker and an optional time in the Add / Edit form; a day tag on the cover; a **This week** panel beside the cards; a **List | Week** switch with a full week view and a "No day set yet" tray; a seven-day strip on phones.
- Cards load 24 at a time. The progress filter now understands multi-season anime.

### Add / Edit
- A compact dialog (740 px wide, never taller than the screen). Order: Title and Image link (with Find cover) beside the cover; **Section and Genres side by side**; Airing now; **Format beside Rating**; Comment; episode counts or Seasons.
- **One Format for the whole entry**: it applies to every season row, so seasons no longer have their own Format column.
- **Rating is 0–100 %** with a slider, so 9.5 is 95 %. Existing ratings (1–10) are multiplied by 10 once, from older storage and from older backups.
- Season columns are labelled above the fields; new seasons start with a "Season n" hint.
- **Format is per season.** Every season row has its own Format (Episodes, Movie, OVA, Special); an entry with no seasons has one Format of its own beside the rating. The dialog is narrower and scrolls inside the screen; Section and Genres sit one after the other; seasons saved without a runtime open at the standard 24 minutes.

### New pages
- **What to Watch** — its own page: choose a section and optional genre, spin, then "Start watching".
- **Settings** — colour, layout, airing options, Manage sections, Export / Import backup (moved here from the top bar), a storage meter, and the version.
- Home now leads with what airs today; Stats covers watch time by genre, rating spread, anime per section and top rated.

### Housekeeping
- Top bar layout has its own dimensions: the page and the bar are the same width, centred, with equal gaps left and right (before, the spare width piled up on the right).
- **Moved from Create React App to Vite**, and React Router 6 → 7. `npm audit` went from 91 vulnerabilities to 0 (all of them were in the old build tooling). `npm run dev` now works as well as `npm start`; the build output is still the `build` folder.
- Covers are shown whole, never cropped: the poster keeps its own proportions on a soft blurred copy of itself, and the tile size is unchanged.
- Cards in a line share their rows, so the title, bars and buttons line up whatever the title length; the Rating and Progress bars start and end in line.

### Data
- Backups are version 3: anime (ratings in %), sections (with the airing flag) and settings. Version 1 and 2 backups still import and are converted.
- Storage keys moved to `-v3`; older data is read once and copied, never deleted.

## Version 2.0

The second major version of TrackoraSen. Stage 1 — fixing what was wrong in version 1.

### Backups
- A backup now contains your **sections** (names, icons, order), your **theme** and the **watching log**, along with the anime list.
- Backups made by version 1 (a bare list of anime) still import. They can't carry custom section names, so the import preview says so up front and those anime land in "Recovered section".
- Importing in *Replace* mode restores sections and theme too; *Merge* mode only adds sections you don't have yet.

### Data
- **One record per anime.** Version 1 kept a hidden second copy of every Watch Again title in Completed. Now there is a single record; Completed simply *shows* Watch Again titles as well (badge: "Also in Watch Again"). Existing copies are cleaned up automatically on first load — including leftover copies whose original had since been moved to another section. Counts and watch time on Home and Stats no longer double-count these titles.
- **Undo** after a delete restores only the anime you deleted, in its old position — it no longer rolls back anything else you did in the meantime.
- **"Save anyway" duplicates survive a reload.** Stored lists are no longer de-duplicated on load, and re-saving a kept duplicate doesn't nag again.
- **Storage-full warning.** If the browser refuses to save (storage full or blocked) a warning appears with a one-tap backup.
- **"Recovered section"** appears whenever anime point at a section that no longer exists, so nothing can hide.

### Edit form
- Watched can't exceed the total (movies and unknown totals excepted), per season too.
- Moving an anime to **Completed** ticks every episode whose total is known.
- Moving a finished anime (Completed / Watch Again) to **Now Watching** starts a rewatch — progress restarts at 0.
- Both of the above are previewed under the Section field before you save, and skipped if you edited the episode numbers yourself.
- New season rows start with an empty name and a **"Season n"** hint instead of an auto-numbered "Season 1, 2, 3…".

### Phones (≤ 760 px)
- Bottom tab bar (Home / My List / Stats).
- Compact toolbar: one-row top bar, backup actions folded into a ⋯ menu, theme button reduced to its icon, one-row list actions and sort options.
- Cover placeholders for dead image links (cards and the edit form).
- Genre filter shows the 24 most-used genres, with "Show all" for the rest.
- Edit / delete buttons on cards are always visible on touch screens.

### Housekeeping
- Version 2.0 is marked in `package.json`, on the Home page and inside every backup file.
- All leftover cloud-sync code removed.
- Data is stored under new keys (`trackorasen-data-v2`, `trackorasen-sections-v2`); version 1 data is read once and copied over, and left untouched.
