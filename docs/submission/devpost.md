# Language Lab — Devpost text

Refreshed 2026-11-29 against `main` 6674af6 and the live site (lab.formn400.org serves
`assets/index-BJ98bh8l.js`, the same file a local `npm run build` of 6674af6 produces). The
paste-ready form fields are in `docs/submission/devpost-form.md`.

**Category:** Resurrection. **Team:** Long Nguyen and Tiffanie.
**App:** <https://lab.formn400.org> (free, no login; backup <https://language-lab-ade.pages.dev>).
**Code:** <https://github.com/nguyenhuulong2222/language-lab> (MIT).
**Video:** <https://youtu.be/rgqDDvORAFg> (2:43).

## Inspiration

Many older immigrants prepare for the naturalization interview alone, from a printed list of civics
questions. What they lack is repetition out loud: hear a question, answer it, and learn right away
whether the answer counts. In the 1970s, schools did this in the language lab: rows of booths with
headphones and a tape deck, where a student listened, spoke and played the tape again. We brought that
booth's method back as a web app for a phone.

## What it does

Language Lab is a free practice booth for the U.S. naturalization interview, made for older learners
of English. It is an independent study aid: it is not affiliated with USCIS, is not legal advice and
predicts no result. Every practice uses an invented profile, so nobody enters real personal details.
The app also tells learners that in their real interview they must answer truthfully about their own
life.

- **The four parts of the interview**: the N-400 conversation, reading, writing and civics. Practice
  one part, or the full practice test with one report.
- **Scored by the answer key, not by AI**: civics answers are checked against an answer key built from
  the official USCIS lists (2008 and 2025; the filing date picks the version), with the official stop
  rules. Reading and writing use a comparison rule based on the USCIS Policy Manual. A near miss, such
  as a plural, is explained and still counts. Each part of the report says "You reached the practice
  goal" or "Practice this again"; the full report's title is "Well done. Each part reached the
  practice goal." or "A few things to review". It never says pass or fail.
- **Voice first, typing always works**: speak or type every answer. The result says "You said" for a
  spoken answer and "You typed" for a typed one. Spoken prompts were generated in advance with OpenAI
  text-to-speech, in three officer voices, and are labelled "AI-generated voice". No speech service is
  called by Language Lab while the app runs (voice input uses the browser's own speech recognition).
- **Optional AI coach (Claude)**: in the N-400 part, the coach gives a clarity label, one English tip
  and a practice follow-up question.
  - It is off by default, and nothing is sent until the learner confirms a consent notice, for one
    practice only.
  - Only the current answer's text goes to Anthropic's API, through the site's server. Text that
    looks like an A-number, a Social Security number, a phone number, an e-mail address, a full date,
    a street address or a ZIP code with a state is refused first.
  - Replies are checked before they are shown. The limits are 12 turns per practice, 30 requests per
    IP address per hour and 80 per day, and 600 requests or US$0.50 per day overall.
  - The coach never scores anything.
- **Use my name**: an optional card for practicing saying and spelling one's own name. The name
  stays in memory on the device, is never sent to the AI coach and is cleared on reload. No other real
  personal data is asked for.
- **50/20, 55/15 and 65/20 exceptions**: the three USCIS age and residency exceptions. Each skips
  reading and writing in the full practice test (USCIS exempts them from the English test); 50/20 and
  55/15 take the usual civics test, and 65/20 takes 10 of the 20 starred questions, with 6 correct
  for the practice score (USCIS Policy Manual, Vol. 12, Part E, Ch. 2). A linked line quotes the
  USCIS rules, including taking civics in their own language with an interpreter.
- **Study library**: every question of a test as a picture-first grid, with its official USCIS
  number (120 questions for 2025, 90 for 2008; the questions whose answers change are left out and the
  page says so). Search, "Go to #", a "With pictures" filter and the 65/20 questions; a question opens
  with its official answers and "Test myself", graded by the same answer key. Not scored.
- **Pictures, shown after an answer is graded and in Study**: 115 of the 128 questions of the 2025
  test and 70 of the 100 of the 2008 test have one. They are of three kinds, each credited:
  - federal public-domain photos and scans (53 files: Library of Congress, National Archives,
    Smithsonian CC0, National Park Service), each used only because its own record states its rights;
  - diagrams drawn by code (18): maps and the 50-star flag from Census Bureau and USGS data and the
    flag code, and 10 diagrams of seats and terms drawn only from the official USCIS answer;
  - AI illustrations of abstract ideas only (34), each labelled "AI-generated illustration" on
    screen.
  The rest have none on purpose: questions whose answers change, questions where a picture would not
  help (each reason is in `docs/image-plan.md`), and four sensitive 2025 questions (such as the
  enslaved people taken to America and American Indian tribes). One 2025 question (who appoints
  federal judges) has none because no fitting federal photo was found.
- **Interface languages as labelled AI drafts**: 10 of 14 languages are shown in production (English
  and 9 AI drafts); 4 more wait for a person's review. Each translation says it was made by AI.
  Disclaimers, legal lines and civics questions stay in English.
- **Comfort**: text up to 125%, a slower voice, a choice of officer voice and 56-pixel tap targets.

## How we built it

**Kiro first.** Six steering files set the rules before code. The content-safety rules (fictional
profiles, no machine-translated legal text, civics scored only by the answer key) shaped the
architecture, and a design-system file set the tokens (type, colour, 18-pixel body text, contrast).

Four specs (grading, booth screens, interview coach, release finish) gave numbered requirements, a
design and one commit per task. Requirements analysis caught defects before code:
- The model API would have rejected every request because of `temperature`.
- The coach would have sent all earlier answers.
- Concurrent requests could have overshot the spend cap.
- "Freedom of speech" could have counted as two answers.

Three hooks ran a typecheck on save, the tests on engine saves, and a guard that blocks tool calls
naming secret files. Two read-only custom agents, `content-reviewer` and `ui-reviewer`, reviewed each
feature against uscis.gov, the safety rules and the design system; a 48-finding audit was then closed
item by item. There are 1631 tests in 80 files, including 114 fast-check properties. One script builds
the answer key from the saved USCIS documents; a second, independent one finds 0 mismatches in 228
questions.

Stack: React 19, TypeScript 7, Vite 8, Vitest 5 and Cloudflare Pages with a strict CSP. The coach runs
as a Pages Function with D1 counters.

## Challenges

- Scoring speech fairly without AI: "twenty-seven" must equal 27, and a different number must never
  match.
- Honest legal text in 14 languages: legal lines stay English until a named reviewer is recorded.
- Making the coach easy to find without weakening consent.
- 65/20: no USCIS source gives a stop rule, so the practice asks all 10.

## Accomplishments

- An answer key traced to USCIS documents, independently checked, with the owner's review tied to a
  hash.
- An AI feature that is off by default, sends nothing before consent and never scores.
- A layout check of every screen in all 14 languages at phone width (390 pixels, and 320 pixels with
  extra-large text), and in English and Vietnamese at desktop width.

## What we learned

Steering and specs paid off most where the stakes were high. Writing "AI must never score civics"
into steering on day one meant nothing had to be removed later. Review in a clean context found
problems the author had read past.

## What's next

- Native-speaker review of the translations.
- A person's review of the practice content (`docs/content-review.md`).
- Testing with ESL classes.

## Built with

Kiro (IDE, specs, steering, hooks, custom agents), TypeScript, React, Vite, Vitest, fast-check,
Cloudflare Pages, Pages Functions, D1, Anthropic Claude API, OpenAI text-to-speech (pre-generated),
the Web Speech API, and public USCIS, Library of Congress, National Archives, Smithsonian and National
Park Service material.

## Pre-existing work and third-party material

- **USCIS documents** (`data/sources/`): public U.S. government publications, saved unchanged with
  URL and SHA-256.
- **Design guidance**: `.kiro/steering/frontend-design.md` is Anthropic's "frontend-design" skill (MIT),
  agent guidance only.
- **UI design mockups**: layout reference mockups (including the Study library,
  `docs/design/study-library-2026-11-28/`) were made with Claude Design and given to Kiro as a
  reference; Kiro wrote all the app code (`docs/submission/kiro-usage.md`, end).
- **Pictures**: public-domain or CC0 works from the Library of Congress, the National Archives, the
  Smithsonian and the National Park Service, credited in `docs/image-credits.md` and in the app.
- **Diagrams**: drawn by `tools/images/draw-diagrams.mjs`: maps from U.S. Census Bureau and USGS data,
  the 50-star flag from 4 U.S.C. §§ 1-2 and Executive Order 10834, and diagrams of seats and terms from
  the official USCIS answers (`tools/images/number-diagrams.mjs`); U.S. Government source works,
  public domain, 17 U.S.C. §105. Rendering libraries: d3-geo (ISC), shapefile (BSD-3-Clause) and
  @resvg/resvg-js (MPL-2.0), build tools only.
- **Illustrations**: some illustrations of abstract ideas (CONCEPT questions only) are AI-generated
  with the OpenAI image model `gpt-image-2.6-flare` from prompts in this repository
  (`data/images/illustration-prompts.json`). They are labelled "AI-generated illustration" on screen
  and are reviewed by the owner before they are shown.
- **Fonts**: Plus Jakarta Sans (The Plus Jakarta Sans Project Authors, Tokotype) for the interface and
  the diagram labels; Playfair Display (Claus Eggers Sørensen) and Source Serif 4 (Frank Grießhammer,
  Adobe) for the short loading screen only. All SIL Open Font License 1.1, self-hosted, licence texts
  in `public/fonts/`.
- **Audio**: prompts generated in advance with OpenAI `gpt-4o-mini-tts`.
- **Translations**: AI drafts, not reviewed by native speakers, labelled on screen.
- **AI coach**: Anthropic's Claude API (`claude-haiku-5-5`). Claude and Anthropic are trademarks of
  Anthropic, PBC. Language Lab is not affiliated with Anthropic or with USCIS.
- **Libraries**: React and React DOM (MIT).
- **Demo video**: assembled with scripts outside this repository. The narration is Google Gemini
  text-to-speech (AI-generated, disclosed on YouTube). The answers in the demo are typed. The screens
  are automated iPhone-sized WebKit captures of the live app; no clips filmed on a phone were used.
- **formN400.org**: no code, text, data or images were copied from formN400.org into Language Lab.
  Earlier commits contained civics translations imported from the owner's separate N400 project; they
  were removed and are not part of the submission (`NOTICE` item 9). lab.formn400.org is only a
  subdomain used to host this app; formN400.org is a separate, earlier project of the same owner,
  shares no code, data or licence with Language Lab, and its privacy policy does not cover Language
  Lab.
- **Everything else** was written during the hackathon with Kiro, from 2026-11-01.
