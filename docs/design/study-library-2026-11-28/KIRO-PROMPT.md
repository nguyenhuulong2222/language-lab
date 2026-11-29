# Kiro task: Study library ("128 questions") — a beautiful picture-first page

Design reference: `docs/design/study-library-2026-11-28/`
- `Library.dc.html` — phone (390px)
- `LibraryWide.dc.html` — iPad / desktop (≥720px, content max 1040px)
- `Detail.dc.html` — one question, opened from the library

The `.dc.html` files are visual reference only. Their `/_blob/...` image
URLs are placeholders for the app's own picture files; use the real
picture of each question from `pictureForQuestion(id)` and the manifest.
Do not copy their markup or inline styles.

Branch: `ui/study-library` from `main` **after pass 1c is merged**.
Do not push. Long pushes and deploys. Never read `.env` or key files.

## What to build

### 1. Library screen (new: the entry point of Study)
The Home "Study" tile, its "See all" and the "Go to #" tile open the
Library (Go to # opens it with the number box focused). The Report's
"questions to review" rows open Detail directly.

- **Hero**: the Capitol picture (`us-capitol-1875`) as a background with
  a solid navy panel on top holding: "Civics test 2025" / "2008" label,
  the title "{count} questions", one line "Official USCIS answers, with
  pictures". Back to Home button top-left; version switch 2025 / 2008
  top-right (existing version logic). On ≥720px: hero is a navy tile
  (2/5 width) beside a 5-picture mosaic (3/5 width), as in
  LibraryWide.
- **Tools row**: search (the existing accent-insensitive search),
  "No. #" (the existing go-to-number), filter chips: All {count} /
  With pictures / ★ 65/20 (from the existing 65/20 list; hide for 2008
  if it does not apply). One chip pressed at a time (aria-pressed).
- **Primary button** (the only one): "Study from question 1" → Detail
  of question 1 (or the first question of the active filter).
- **Grid** of question cards, 2 columns on phones, 4 columns ≥720px,
  gap 10–12px:
  - *Picture card*: picture on top (object-fit: cover, 120px; 150px for
    portraits — use object-position: top when height > width), number
    badge (white pill, navy 800) on the picture, ★ in the badge for
    65/20 questions, English question below (16px/700, lang="en").
  - *Feature card*: every 7th picture card (deterministic: the 1st, 8th,
    15th… picture card in the current list) spans 2 columns with a
    190px picture (phone) / 2×2 cells (wide) and a 20–24px question.
  - *No-picture card*: tinted tile (rotate blue #e7ecfb/#13286b and
    orange #fff1e6/#7a3306), the number big (44–48px/800) and the
    question at the bottom. AI illustrations count as no-picture here
    (they need their visible label, which only Detail shows).
  - The whole card is one link/button to Detail; its accessible name
    is "Question {n}: {question text}".
- **Paging**: render the first 24 cards, then "Show more questions"
  adds 24 at a time (lazy images: loading="lazy", decoding="async",
  explicit width/height, alt="" because the question is the label).
- Empty search result: the existing "no results" text.

### 2. Detail screen (the existing Study question view, restyled)
- **Picture hero** at the top: 380px on phones (dark #1b1f2a
  background, object-fit: contain, so portraits are not cropped),
  tap to zoom with the existing modal dialog; floating "‹ {count}
  questions" back pill top-left and "{n} / {count}" pill top-right;
  a credit pill bottom-right "{creator} · {source} · {rights}" from the
  manifest. No picture → no hero; the question card starts at the top.
  AI illustration → keep its existing visible label.
- **Question card** overlapping the hero by 28px: "QUESTION {n}"
  label, Listen button (existing), the question 28px/800 in English.
- Segmented **See the answers / Test myself** (existing study-check
  logic, unchanged). Official answer card in the green tint with
  "Listen to the answer" (existing audio if present).
- **Bottom bar** (safe-area): Previous (64px square, secondary) and
  "Next question" (primary). Previous/Next follow the Library's current
  filter and search.
- Navigation: Library → Detail pushes one history entry; Back (button,
  browser Back, Esc does not apply) returns to the Library at the same
  scroll position and filter.

## Strings
Reuse existing keys wherever they exist (study.mode.see, civics.next,
the version labels, search and go-to strings, "no results"). New keys,
exact en and vi below; the other 12 locales get AI drafts as before
(interface labels only, not civics content, not LEGAL_KEYS):

| key | en | vi |
|---|---|---|
| study.lib.title | {count} questions | {count} câu hỏi |
| study.lib.version | Civics test {year} | Bài thi công dân {year} |
| study.lib.lead | Official USCIS answers, with pictures | Đáp án chính thức của USCIS, kèm hình |
| study.lib.start | Study from question 1 | Học lần lượt từ câu 1 |
| study.lib.filter.all | All {count} | Tất cả {count} |
| study.lib.filter.pictures | With pictures | Có hình |
| study.lib.more | Show more questions | Xem thêm câu |
| study.lib.back | {count} questions | {count} câu |
| study.lib.cardName | Question {n}: {text} | Câu {n}: {text} |

## Hard rules (unchanged)
- Layout, markup and CSS. No change to `src/engine/` logic, grading,
  answer keys, the review record, data files, pictures, audio, the AI
  coach. Reading existing data (65/20 list, manifest, picture map) is
  fine.
- `<img>` stays only in `QuestionPicture.tsx`: add the card picture and
  hero as new exports there (like QuestionThumb / QuestionCover). Do not
  weaken the "only these components render a picture" tests; if a new
  file needs to be allowed, extend the allow-list with a comment and a
  test that it renders no picture before grading in practice.
- The practice question view still shows no picture before grading.
- English-only content stays English; no translations of questions or
  answers. AAA contrast (text on pictures sits on a solid chip or
  panel), 16px minimum text, 56px targets, one primary button per
  screen, visible focus, Back to Home reachable.
- No new storage.

## Done when
`npm run typecheck`, `npm test`, `npm run build`, `npm run test:hooks`
pass; `tools/layout-check/run.mjs --shots` passes in all 14 locales at
390px normal and 320px extra-large, with the Library (top and after
"Show more") and Detail (with and without a picture) added as checked
screens; also run en and vi at 1280px and look at the screenshots.
New tests: card variants (picture / feature / no-picture / AI
illustration → no-picture), paging adds 24, filters, Back returns to the
same filter and scroll, Previous/Next follow the filter. Add a line to
`docs/kiro-usage.md` that the library mockup was made with Claude and
the code in Kiro. Commit, do not push, report changed files and checks.
