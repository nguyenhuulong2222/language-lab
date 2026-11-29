# Devpost submission form — paste-ready fields

Final text for each field of the Kiroween 2026 "Enter a Submission" form, 2026-11-29, checked against
`main` 6674af6 and the live site. Paste the text inside each box as it is. The character count of each
field is measured with Python `len()` and given after it. Limits: Devpost's standard limits are 60
characters for the project name and 200 for the elevator pitch; the Official Rules
(<https://kiroween.devpost.com/rules>) give no limit for the other fields, so each is kept well under
the 10,000 characters of a Devpost text area (an assumption: check the form shows no counter warning).
The longer explanations and the evidence are in `docs/submission/devpost.md` and
`docs/submission/kiro-usage.md`.

## Project name

```text
Language Lab
```

Characters: 12 (limit 60).

## Elevator pitch

```text
A free, voice-first practice booth for the U.S. naturalization interview, for older learners of English. Civics is checked against the USCIS answer key, never by AI.
```

Characters: 165 (limit 200).

## About the project

```markdown
## Inspiration
Many older immigrants prepare for the naturalization interview alone, from a printed list of civics questions. What they lack is repetition out loud: hear a question, answer it, and learn right away whether the answer counts. In the 1970s, schools did this in the language lab: rows of booths with headphones and a tape deck. We brought that booth's method back as a web app for a phone.

## What it does
Language Lab is a free practice booth for the U.S. naturalization interview. It is an independent study aid: not affiliated with USCIS, not legal advice, and it predicts no result. Every practice uses an invented profile, so nobody enters real personal details.

- **The four parts of the interview**: the N-400 conversation, reading, writing and civics, one at a time or as a full practice test with one report.
- **Scored by the answer key, not by AI**: civics answers are checked against an answer key built from the official USCIS lists (2008 and 2025; the filing date picks the version), with the official stop rules. A near miss in reading, such as a plural, is explained and still counts. Each part of the report says "You reached the practice goal" or "Practice this again", never pass or fail.
- **Voice first, typing always works**: speak or type every answer. Questions are read by pre-generated officer voices labelled "AI-generated voice".
- **Optional AI coach (Claude)** in the N-400 part: one English tip and a practice follow-up question. Off by default; nothing is sent until the learner agrees to a consent notice; only the current answer's text is sent; it never scores.
- **50/20, 55/15 and 65/20**: the three USCIS age and residency exceptions (no English test; 65/20 takes 10 of the 20 starred civics questions).
- **Study library**: every question with its official USCIS number, its official answers and "Test myself".
- **Pictures after an answer is graded**: 115 of the 128 questions of the 2025 test have one. They are federal public-domain photos (Library of Congress, National Archives, Smithsonian, National Park Service), diagrams drawn by code from official data and answers, or illustrations labelled "AI-generated illustration".
- **10 of 14 interface languages** in production, each marked as an AI translation; legal lines and civics questions stay in English.
- **Comfort**: text up to 125%, a slower voice, 56-pixel tap targets.

## How we built it
Kiro first: six steering files set the rules before code (fictional profiles only, no machine-translated legal text, AI never scores civics). Four specs gave numbered requirements, a design and one commit per task, and the requirements review caught defects before code, such as the coach sending all earlier answers to the AI. Three hooks ran the typecheck and tests on save and blocked secret files; two custom agents reviewed each feature against uscis.gov, the safety rules and the design system. There are 1631 tests, including 114 fast-check properties.

Stack: React 19, TypeScript 7, Vite 8, Vitest 5, Cloudflare Pages with a strict CSP, and a Pages Function with D1 counters for the coach.

## Challenges
Scoring speech fairly without AI ("twenty-seven" must equal 27); honest legal text in 14 languages; making the coach easy to find without weakening consent; 65/20, where no USCIS source gives a stop rule.

## Accomplishments
An answer key traced to USCIS documents and checked by an independent script (0 mismatches in 228 questions); an AI feature that is off by default, sends nothing before consent and never scores.

## What we learned
Steering and specs paid off most where the stakes were high: writing "AI must never score civics" into steering on day one meant nothing had to be removed later.

## What's next
Native-speaker review of the translations, a person's review of the practice content, and testing with ESL classes.

## Pre-existing work and third-party material
- USCIS documents: public U.S. government publications, saved unchanged with URL and SHA-256.
- Pictures: public-domain or CC0 works from the Library of Congress, the National Archives, the Smithsonian and the National Park Service, credited in the app and in docs/image-credits.md. Diagrams drawn by our own scripts from Census Bureau, USGS and USCIS sources. AI illustrations made with an OpenAI image model, labelled on screen and reviewed by the owner.
- Audio: officer voices pre-generated with OpenAI text-to-speech. Translations: AI drafts, labelled.
- AI coach: Anthropic's Claude API. Claude and Anthropic are trademarks of Anthropic, PBC; Language Lab is not affiliated with Anthropic or with USCIS.
- Fonts: Plus Jakarta Sans, Playfair Display and Source Serif 4 (SIL Open Font License 1.1). Libraries: React (MIT) and the build tools listed in the repository.
- Design guidance: Anthropic's "frontend-design" skill (MIT) as a steering file. UI design mockups were made with Claude Design and given to Kiro as a reference; Kiro wrote all the app code (docs/submission/kiro-usage.md).
- Demo video: assembled with scripts outside this repository. The narration is Google Gemini text-to-speech (AI-generated, disclosed on YouTube); the answers in the demo are typed; the screens are automated iPhone-sized WebKit captures of the live app.
- formN400.org: lab.formn400.org is only a subdomain used to host this app. formN400.org is a separate, earlier project of the same owner; it shares no code, data or licence with Language Lab, and no code, text, data or images were copied from it. Its privacy policy does not cover Language Lab. Earlier commits held civics translations imported from the owner's separate N400 project; they were removed (NOTICE item 9).
- Everything else was written during the hackathon with Kiro, from 2026-11-01.
```

Characters: 5750 (no limit stated).

## Built with (tags)

```text
kiro, typescript, react, vite, vitest, fast-check, cloudflare-pages, cloudflare-d1, anthropic-claude, openai-tts, web-speech-api
```

Characters: 128 (no limit stated).

## Try it out (links)

```text
https://lab.formn400.org
https://github.com/nguyenhuulong2222/language-lab
```

Characters: 74 (no limit stated).

## Video demo link

```text
https://youtu.be/rgqDDvORAFg
```

Characters: 28 (no limit stated).

## URL to the functional application

```text
https://lab.formn400.org
```

Characters: 24 (no limit stated).

Free, no login. Backup (the same Cloudflare Pages project): <https://language-lab-ade.pages.dev>.

## Login credentials and instructions for judges

```text
No login is needed. Open https://lab.formn400.org on a phone or computer. Every answer can be typed; a microphone is optional. The AI coach is off by default and sends nothing until you agree to its notice (Home, "N-400 interview", "Use the AI coach"). A short judge path is in the README, "For judges".
```

Characters: 303 (no limit stated).

## Public GitHub repository URL

```text
https://github.com/nguyenhuulong2222/language-lab
```

Characters: 49 (no limit stated).

## Category

```text
Resurrection
```

Characters: 12 (no limit stated).

## Bonus categories

- **Best Demo**: automatic (no field).
- **Social Blitz**: post URL pending from the owner (the post must start with `#KiroweenHackathon26`
  and be published during the Submission Period).
- **Bonus Blog**: only if the owner publishes one.
- **Best Ghost of Kiroween Past**: not entered (the owner did not take part in Kiroween 2025).
- **Best Student Project, Best Startup Project, Best Kiro Crew App**: not entered.

## How Kiro was used

```markdown
We built Language Lab in Kiro IDE sessions, with Kiro sub-agents for reviews. Everything below can be checked in the repository's /.kiro folder and docs/submission/kiro-usage.md (file paths and commit hashes).

**Steering, 6 files, all always included:** content-safety.md came first and shaped the architecture: fictional profiles only, never suggest what to claim, no machine translation of civics or legal text, civics scored only by the answer key, a disclaimer on every result, no government seals. Rule 4 is why civics scoring is deterministic and the AI coach never scores. Rule 3 produced "legal keys": disclaimers stay in English until a named reviewer is recorded. product.md, design-system.md (tokens, an 18px body floor, 56px targets, contrast tables), structure.md (contract changes need a written request first), tech.md and Anthropic's frontend-design skill set the rest.

**Specs, 4 (grading, booth screens, interview coach, release finish):** each has requirements, a design and one commit per task. The requirements review caught real defects before any code: the model API would have rejected every request because of a temperature setting; the coach would have sent all earlier answers to the AI (an independent reviewer in a clean context found it; a test now checks that earlier answers never appear in the request); concurrent requests could have overshot the daily spend cap (fixed with an atomic reserve-then-settle in D1); and "freedom of speech" could have counted as two answers.

**Hooks, 3:** a typecheck on every .ts/.tsx save; the tests on every save under src/engine or src/contracts; and a PreToolUse guard that blocks any tool call naming the env file, the dev-vars file or a private folder. The first guard matched raw text, so it was rewritten to match real path segments, with 21 test cases in CI.

**Custom agents, 2, read-only:** content-reviewer checks civics and legal content against uscis.gov and the safety rules; ui-reviewer checks layout, text size, contrast and accessibility against the design system. Their findings included an over-absolute privacy line in the coach notice, a mistranslated Hmong header, report labels in the judge guide that the app did not show, and a coach result that screen readers would not announce.

**Property-based testing:** 114 fast-check properties pin the grading requirements: a civics stage below the passing score is never "practice passed", every date maps to exactly one test version, numbers in words and digits match from 0 to 999,999 and different numbers never match, overlapping answers never double-count, and the AI coach's counters pass exactly min(n, limit) times. We did not record a bug that only a property test found, so we do not claim one.

**MCP and powers:** none were configured, so neither is claimed.

**Compared with vibe coding:** writing the rules first meant nothing had to be removed later, and reviews in a clean context found problems the author had read past.
```

Characters: 2974 (no limit stated).

## Team

Long Nguyen (Representative) and Tiffanie (add as a team member on Devpost).
