# Kiro task: rebuild the UI in the approved "D + E" design

Approved design: `docs/design/redesign-2026-11-28/final/`
(Home, Setup, Exam, Report, Bank, StudyQ, Settings, Wide, Tokens).
The `.dc.html` files are visual reference only. Do not copy their markup
or inline styles; rebuild with the app's own components and CSS files.
Older folders (`*.dc.html` in the parent folder, BRIEF.md) are history;
where they disagree with `final/`, `final/` wins, except for the hard
rules below, which always win.

Branch: `ui/redesign` from `main`. Do not push. Long pushes and deploys.
Merge cutoff: Nov 30 evening HST. If it is not green by then we ship
the current UI.

## Hard rules (unchanged)

- CSS and JSX layout/markup only. Do NOT change `src/engine/`, grading,
  answer keys, the review record, audio files, the AI coach, prompts,
  or what any i18n string means.
- New UI strings: add keys to `en.json` (and `vi.json` only if I give
  you the text). Other locales fall back to English. No machine
  translation. LEGAL_KEYS stay English.
- No new storage. Do not add localStorage / IndexedDB / cookies. The
  progress numbers in the mockups ("12 đã thuộc", "5 cần ôn",
  "+2 thuộc") are NOT built. See "Progress" below.
- Strict CSP: no inline styles, no external fonts or CDNs.
- Never read `.env` or key files. Do not run paid generators.
- Keep: AAA contrast, 56 px minimum targets (primary 64 px), 16 px
  minimum text (mockups use 14–15 px in places: raise them to 16),
  visible focus rings, Back to Home on every screen, the shared
  modal dialog (`use-modal-dialog.ts`) for picture zoom and question
  list, one primary button per screen, the AI notice, voice
  disclosure line ("AI-generated voice · Officer N …").

## Font

Replace Playfair Display + Source Serif 4 in the UI with **Plus Jakarta
Sans** 500/600/700/800, self-hosted:
`npm i -D @fontsource/plus-jakarta-sans`, copy the latin, latin-ext and
vietnamese woff2 files into `public/fonts/`, add `OFL-PlusJakartaSans.txt`,
declare `@font-face` with `unicode-range`. Fallback stack:
`"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", Roboto,
"Noto Sans", sans-serif` so Chinese, Korean, Arabic, etc. use system
fonts. Leave the old font files in place (unused) — do not delete.

## Tokens (one file, CSS custom properties)

navy #0d2052 (primary, big tile) · red #b22234 (mic and labels only) ·
page #eef1f7 · tile #ffffff · secondary #f0f3fa · text #0d1f3c ·
text-2 #334166 · correct #e6f4ea/#0f3d24 · review #fff1e6/#7a3306 ·
pink #fdecee/#6e1020 · blue #e7ecfb/#13286b.
Radius: tile 28, button 16–20, chip 999. Grid gap 10. No borders, no
heavy shadows. Bottom action bar: white, top radius 28, padding-bottom
`max(28px, env(safe-area-inset-bottom))`.

## Screens

1. **Home (Bento)** — 2-column grid: full-width navy "Practice like
   the real interview" tile with the one primary button → Setup; tall
   "128 civics questions" tile (counts per topic from the real data,
   "See all" → Bank); two small tiles; full-width "Random question"
   tile (real question from the bank, "See answer" / "Another one");
   two tiles "N-400 with AI" and "Reading & writing". Compact one-line
   AI notice + "Details" under the header.
2. **Setup** — tile pairs: answer by Voice / Typing (mic check status
   inside the Voice tile); Sample profile / Use my name (existing
   own-name rules unchanged); officer row with "Change" → Settings.
   Primary pinned: "Start interview".
3. **Exam (chat)** — every interview phase (N-400, reading, writing,
   civics) is a message thread: officer bubble left (white, English
   question, translation below, picture inside the bubble opens zoom,
   chips Listen again / Slower / Hint), user's answer right (navy),
   result as a small green/orange pill with the official answer. Input
   bar pinned at the bottom: text field + 60 px red mic. Header: back,
   officer avatar + name + "AI voice · question n/N", "End" → Report.
   Auto-scroll to the newest message; aria-live="polite" on the thread.
4. **Report** — navy score tile, 4 small part tiles (N-400, Reading,
   Writing, Civics), "Questions to review" list from THIS session,
   line "Practice only — not an official USCIS result". Primary:
   "Review missed questions" → StudyQ; secondary link "Practice again".
5. **Bank (Study list)** — title "128 questions", search (existing
   accent-insensitive search) + "No. #" (existing go-to-number), chips
   All / ★ 65/20 / (Missed this session, only if > 0), sections per
   topic in white tiles, rows = number badge + English question.
6. **StudyQ** — white question tile (label "QUESTION n · TOPIC",
   Listen button, question 26 px, translation, picture → zoom),
   segmented See answers / Test myself (existing study-check path),
   input + mic, result tile. Primary pinned: "Next question".
7. **Settings** — text size as 3 big tiles, officer "Rotate" row +
   3 officer tiles with name, gender and 56 px Listen, speed and
   language tiles.
8. **Wide screens** — ≥720 px: Home bento becomes 4 columns inside
   max-width 960 px, centred (see Wide.dc.html). Exam, Bank, StudyQ,
   Settings, Report: single column max-width 640 px, centred.
   ≤360 px or extra-large text at 320 px: Home grid becomes 1 column.
   Header never wraps; no mid-word breaks (`overflow-wrap: normal;
   hyphens: manual`).

## Progress (no storage)

Small Home tiles: use "★ 65/20 — 20 questions" (opens Bank filtered)
and "Go to question #" instead of learned/review counts. Report and
Bank use only in-memory results from the current session. Do not show
"learned" counts anywhere.

## Done when

`npm run typecheck`, `npm test`, `npm run build`, `npm run test:hooks`
all pass, and `node tools/layout-check/run.mjs --shots` passes in all 14
locales at 390 px and 320 px extra-large. Update tests that assert old
markup only where the behaviour is unchanged; never weaken a test.
Commit `docs/design/redesign-2026-11-28/` too. Add to
`docs/kiro-usage.md`: "UI layout reference mockups were made with
Claude (Anthropic) design tool; all app code was written in Kiro."
Add the font licence to the credits screen. Report: changed files,
test counts, and the layout-check summary.
