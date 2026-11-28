# Language Lab: redesign brief for Claude Design

Owner: Long Nguyen (with Tiffanie). Live app: https://lab.formn400.org (backup https://language-lab-ade.pages.dev).
Hackathon: Kiroween 2026 (Devpost). Submission target Dec 2, 2026; hard deadline Dec 4, 2026, 2:00 PM PT.

## How this brief is used

1. Claude Design produces a **visual design** (design system and screen mockups), not production code.
2. Kiro (the hackathon's required tool) implements it in the existing React + TypeScript app, on a branch
   `ui/redesign`, with the existing tests and layout checks. Nothing from the mockups is pasted in as code.
3. The submission write-up says: "Visual design reference made with Claude (Anthropic); implemented in Kiro."

So: design freely, but every element must be buildable with plain HTML and CSS, and every rule in
"Hard constraints" must hold.

---

## 1. What the app is

Language Lab is a free, voice-first practice app for the U.S. naturalization (citizenship) interview.
People practise the four parts of the interview on their phone:

- **N-400 interview**: an officer asks questions about the application form. Answers are spoken or typed.
  Not scored. Optional AI coach gives feedback.
- **Reading**: read an English sentence aloud.
- **Writing**: hear a sentence and type it.
- **Civics**: answer U.S. history and government questions (2008 test or 2025 test, chosen by filing date).
  Checked against the official USCIS answers only.
- **Study**: browse the civics questions with official answers and pictures; pick any question; "Test myself".

Practice uses fictional sample profiles. One optional exception, "Use my name", lets a learner practise
saying and spelling their own name; it stays on the device.

## 2. Who uses it (design for them first)

- Older immigrants, often 50 to 80 years old, many with low vision, shaky hands, little computer experience.
- Most use an **iPhone with Safari**, held in one hand. Some use a tablet or a family member's laptop.
- Many read English poorly. The interface comes in 14 languages (10 shown in production now):
  English, Español, Português, Русский, Tiếng Việt, 中文 (Traditional), Tagalog, 한국어, हिन्दी, ไทย;
  in review: Kreyòl ayisyen, ລາວ, မြန်မာ, Hmoob. Lao, Burmese, Thai and Hindi scripts are tall and long;
  Hmong and Russian labels are often 1.5 to 2 times the English length.
- The interview questions, answers and practice sentences always stay **in English**, inside a translated
  interface. Legal and disclaimer lines stay in English until a person reviews the translation.
- Users are nervous. The tone is calm, respectful, never childish, never "gamified".

## 3. What the owner dislikes now (the reason for this redesign)

The owner finds the current layout unappealing. Problems seen on the live site:

- **Too much text before the task.** Setup shows two long English legal paragraphs (privacy, AI coach)
  above the choices. Study shows the mode choice, the question list button and the go-to-number box
  before the question itself.
- **Everything is a bordered box.** Notes, choices, buttons and panels all have similar borders, so
  nothing stands out and the page feels like a form.
- **Weak hierarchy.** The question, which is the most important thing on a practice screen, does not
  dominate the screen.
- **The yellow "Translated by AI" banner** takes a lot of height on every screen.
- **Header buttons** wrap into tall blocks in long languages.
- **Home is long** and the paths (older users vs others, what to do) take scrolling to understand.
- At 320 px with extra-large text, some cards break words mid-word ("questi / on").

The goal: calm, modern, uncluttered, obviously easy for an older person, still trustworthy and official-looking
(close to a U.S. government service, but clearly **not** a government site).

## 4. Hard constraints (must hold in the design)

Accessibility and size
- WCAG 2.2 **AAA** contrast for body text (7:1); large text at least 4.5:1. Light theme only.
- Touch targets **at least 56 px** high. The main action button **at least 64 px** high.
- **Exactly one filled primary button per screen state.** Everything else is secondary or a link.
- No text smaller than **16 px** at the normal size.
- Three text sizes chosen by the user: root 18 px (normal), 21 px (large), 24 px (extra large).
  Every layout must work at **320 px wide with extra-large text** without horizontal scrolling,
  clipped text, or words broken in the middle.
- Status is never shown by colour alone: always an icon plus words.
- Focus is always visible. Everything works with a screen reader and with keyboard only.

Content rules
- The question text must be the visual focus of every practice and study screen.
- "Back to Home" must be visible in the **first screen view** on every screen except Home.
- The AI translation notice must appear on every screen in a translated language, in that language and
  in English. It may be made **much smaller** (for example one line with a "More" link), but not removed.
- Labels that must stay visible: "AI-generated illustration" under AI pictures; the voice line under each
  play button (for example "AI-generated voice · Officer 2 (male voice)"); the caption and credit of
  every picture; "Fictional practice profile" on sample profiles.
- Legal lines (privacy, disclaimer, "In your real interview, you must answer truthfully…") must stay on
  the screens where they are now, but may be moved lower, collapsed under a clear "Privacy and rules"
  expander, or shortened visually. They may not be hidden behind more than one tap.
- A picture is never shown before a civics answer is checked (it can give the answer away), except in
  Study's "See the answers" mode.

Brand and assets
- Palette (from formN400, already used): navy `#0d2052`, red `#b22234`, page background `#f7f8fc`,
  text `#0d1f3c`, secondary text `#334166`, muted text `#5d6b87` (large text only), borders `#dde2ef`.
  New tints of these are fine; new hues need a reason and must meet AAA.
- Fonts (self-hosted, already in the app): **Playfair Display** for headings, **Source Serif 4** for text.
  A different pairing is allowed only if it is open-licence (OFL) and covers Vietnamese diacritics.
  System fonts are used for Thai, Lao, Burmese, Hindi, Chinese and Korean.
- No Anthropic or Claude logo or brand artwork. No seals, eagles or anything that looks like an official
  USCIS or DHS mark. No content copied from formN400.org.
- No external resources: no web fonts from a CDN, no remote images, no icon fonts. Icons are simple inline
  SVG (line style, 24 px grid).
- The site runs with a strict Content Security Policy: **no inline styles**, no inline scripts. All styling
  is in CSS files with classes. Prefer CSS custom properties (tokens).

What must not change (design around it)
- The flows and steps, the questions and answers, the scoring rules, the AI coach behaviour, the privacy
  behaviour. This is a visual and layout redesign, not a feature change.

## 5. Screen inventory (design all of these, mobile first at 390 px)

Global
1. **Header**: app name "Language Lab"; button "Text size and voice" (vi "Chữ và giọng"); language button
   with a globe icon. Must stay one row at normal size in English and Vietnamese; may wrap gracefully at
   large sizes.
2. **AI translation notice** (non-English languages): currently a tall yellow banner with a "More" button.
3. **Footer**: "About & disclaimer" (opens a panel with the full disclaimer), "Picture credits".
4. **Settings panel** ("Text size and voice"): three big "Aa" text-size tiles; "Slower voice" on/off switch;
   "Officer voice": four radio choices (A different officer each practice; Officer 1, female voice;
   Officer 2, male voice; Officer 3, female voice), each officer with a "Listen" button; a note that
   settings last until the page is closed; "Close settings".
5. **Language menu**: a grid of the languages (native names). On Home it is the first thing on the page.
6. **Leave confirmation**: when going Home in the middle of a practice: "Keep practicing" / "Leave".
7. **Stepper** for a full practice: Setup · N-400 · Reading · Writing · Civics · Report (fewer steps for the
   50/20, 55/15 and 65/20 exceptions, which skip reading and writing).

Home
8. Title "Welcome to Language Lab" and a one-line lead.
9. Language grid.
10. "1. Who is practicing?": Most people / 50/20 / 55/15 / 65/20 (age and years as a permanent resident;
    each has a short explanation and a link to the USCIS rule).
11. "2. What do you want to do?": cards for **Practice test** (the full interview), **Practice the N-400
    interview with an AI coach**, **Study**; then "Or practice one part": N-400 interview (badge "AI"),
    Reading, Writing, Civics. Cards may say "Not required for 65/20" etc.
12. "How it works": Listen · Speak or type · See the result ("Typing always works").

Setup and coach
13. **Setup** ("Set up your practice"): privacy notes (legal, English); "Choose a practice person": three
    fictional profiles plus "Use my name" (reveals a "Full name" field with its own privacy note);
    "When was your N-400 filed?" (before / on or after Oct 20, 2025, which decides the 2008 or 2025 test);
    the exception choice when relevant; primary "Start practice". A "Help" button opens short help.
14. **Coach choice**: "Use the AI coach" / "No, practice without AI" (two equal option cards, no primary).
15. **Coach notice**: consent text (legal, English), "Turn on the AI coach", "Cancel".

Practice parts
16. **N-400 question**: "Question 3 of 7"; the officer's question (English, large); "Play the question" and
    "Play again" with the voice line; for "Use my name" a greeting line; "Sample answer for Aurora
    Thistlewood (fictional)" with its own play button and a note; the answer box with "Tap to speak" and a
    textarea; reminders (do not say a real A-number…); primary "Save answer and continue". With the AI
    coach on: feedback ("Understood / Needs practice / Unclear"), one follow-up question, one English tip,
    all labelled "AI-generated feedback".
17. **N-400 done**: "Your answers" list, not scored.
18. **Reading**: sentence to read (English), "Tap to speak" or type, "Record and compare" (optional
    self-review: record, play back, compare), result: words matched, "This still counts" etc.
19. **Writing**: "Play the sentence" (sentence hidden), "Show the sentence" (marks the attempt assisted),
    answer box, result with the comparison.
20. **Civics question**: "Question 4 of 10"; question (English, large); play buttons; answer box;
    primary "Check my answer"; "Skip this one".
21. **Civics feedback**: "This counts" / "Not yet" (icon + words), why, "You said: …", "Official answers"
    list, then the picture (photo, map, flag or AI illustration) with caption and credit; primary "Next".

Study
22. **Choose a test**: 2008 / 2025 cards; "Only the questions for 65/20" checkbox.
23. **Study question**: mode choice "See the answers" / "Test myself"; "Question list" button; "Go to
    question number" box with "Go"; "Question 12 of 120"; question; play buttons; picture; official
    answers; Previous / Next; "Choose another test". In "Test myself": answer box and primary "Check";
    after Check the result, official answers and picture, "Try again", Next.
24. **Question list** (full-screen sheet): Close, search box "Find a question", rows "12. What is the
    supreme law of the land?", current question marked.
25. **Picture full screen** (dialog): black background, picture as large as fits, caption and credit,
    big "Close".

Reports
26. **Part report** (one part): result headline, what counted, a prominent disclaimer under the result.
27. **Full report**: each part's result, an overall "On track" / "Review these" (practice only, never a
    prediction of the real interview), the disclaimer, "Back to home".

Other
28. **About & disclaimer** panel; **Picture credits** page (long list with rights lines).

## 6. What to deliver

1. **Design system** as tokens and components:
   - colour tokens (names and hex), with contrast ratios noted;
   - type scale at the three text sizes (heading levels, question text, body, meta), line heights;
   - spacing scale, radius, shadows (if any), focus ring;
   - components with all states: primary/secondary/tertiary button, option card, radio choice, switch,
     text area with "Tap to speak", result panel (counts / not yet), note, legal line, expander,
     stepper, header, AI notice (compact), picture with caption, dialog/sheet, list row.
2. **Mockups at 390 px**, normal text size, English and Vietnamese, for screens 1 to 27 (group similar
   ones), with each important state (empty, typed, checked correct, checked not yet, coach feedback).
3. **The same key screens at 320 px with extra-large text** (Home, Setup, N-400 question, Civics feedback,
   Study question, Settings) to prove reflow.
4. **One tablet/desktop layout** (1024 px) of Home and a practice screen.
5. **Redlines/notes** per screen: order of elements, spacing, which button is primary, what collapses.
6. A short **rationale** (half a page): the visual idea and how it helps older users.

Format: whatever Claude Design produces (frames, an HTML/CSS prototype for reference, images), plus a
written spec in Markdown that Kiro can follow. If a prototype is made in HTML/CSS, keep it as a reference
only; Kiro rebuilds it in the app's own components.

## 7. Implementation plan (for Kiro, after the design is approved)

- Branch `ui/redesign` from `main`. Change CSS (tokens, component styles) and component markup only.
  Do not change the engine, the content, the answer keys, the legal keys, the i18n keys' meaning, or any
  privacy behaviour. New interface words go through i18n in all 14 locales (AI drafts, labelled).
- Keep every existing test passing; update only tests that check pure markup or class names, and say why.
- Run the layout check (`tools/layout-check/run.mjs`) in all languages at 390 px normal and 320 px
  extra-large; it checks overflow, clipping, 56 px targets, 16 px text, one primary button, Back to Home
  in the first view, and the CSP.
- Deadline for the redesign to be merged: **Nov 30, 2026, evening HST**. If it is not ready and passing by
  then, the current design ships and the redesign waits until after judging.
- Submission write-up (`docs/submission/kiro-usage.md`, Devpost): add one line that the visual design
  reference was made with Claude and implemented in Kiro with specs, steering and the layout-check hook.
