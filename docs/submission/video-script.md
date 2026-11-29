# Demo video — script and shot list

Version 2, 2026-11-29 (replaces the version of 2026-11-20, written before the redesign, the Study
library and the new pictures), synced with the final video on 2026-11-29. Planned length **2:40**
(hard cap for this script 2:45; Devpost limit 3:00); the final video is 2:43. The plan was to record
the app on an iPhone in Safari at <https://lab.formn400.org>; the final video used automated
iPhone-sized captures instead (see below). The last 31 seconds are a screen recording of the GitHub
repository on a computer. Labels in quotes are the exact English text of the app, taken from
`src/i18n/locales/en.json`; the key is given where it helps. The narration alone, in short lines for
reading aloud, is in `docs/submission/video-narration.txt`; the YouTube text is in
`docs/submission/video-youtube.md`.

**The final video** (<https://youtu.be/rgqDDvORAFg>, 2:43.3) was assembled
with scripts outside this repository (`kiroween-video/`). The screens are automated captures of the
live app in WebKit (Safari's engine) at iPhone size, 390 × 844; **no clips filmed on an iPhone were
used**. Headless WebKit has no microphone, so **every answer in the demo is typed** (the screens show
"You typed" and "What you typed"). The narration is Google Gemini text-to-speech (AI-generated,
disclosed on YouTube). The shot list below is the plan; the narration section is the final text.

Every claim below was checked on 2026-11-29 against the code on `main` (39bf682) and the live site.
The live site serves the same build: lab.formn400.org and the backup both load
`assets/index-D0Q44Mf0.js`, the same file a local `npm run build` of 39bf682 produces. The evidence is
in "Claims and evidence" below. Where a shot depends on speech recognition, the AI coach or a random
question, "Fallbacks" says what to do if it does not happen.

**Edit order is not recording order.** Record the full practice test in one go (setup, N-400,
reading, writing, civics, report) and cut it into the shots at 0:50, 1:05, 1:16 and 1:49. Record the
exceptions (1:31) and the AI coach (1:55) afterwards, each from Home.

## Shot list

| Time | Shot (iPhone unless noted) | On-screen caption |
|---|---|---|
| 0:00–0:14 | A printed copy of the public USCIS civics questions on a table (no faces, no hands with rings or tattoos, no real documents), then the phone on Home: "Welcome to Language Lab" | "Practicing for the citizenship interview, alone" |
| 0:14–0:30 | Home, top: "Choose a language" lists each language under its own name. Tap "Tiếng Việt": the interface changes at once and the notice "Giao diện dịch bằng AI" shows with the English line "Translated by AI. It may have mistakes. The English is correct." Tap "English" to switch back. Scroll once over the tiles: "Practice test", "Study" (the figure 120 and four small pictures, "See all"), "65/20 questions", "Go to #", "Random question" | "10 interface languages, each translation marked as AI" |
| 0:30–0:50 | Tap "Study". The library: "Civics test 2025", "120 questions", "Official USCIS answers, with pictures", and the line "8 of the 128 questions have answers that change… They are not shown here." Chips "All 120", "With pictures". Scroll slowly through the cards to 21, 22 and 24 (number badges; there is no card 23). Tap card 24: Detail shows "QUESTION 24", the pill "24 / 128" and the seats diagram. Tap "‹ 120 questions" | "Official USCIS numbers. 115 of 120 questions have a picture" |
| 0:50–1:05 | Home, "Practice test". "Set up your practice": "Choose a practice person": "Aurora Thistlewood" ("Fictional practice profile"); "Practice as if the N-400 was filed…": "On or after October 20, 2025"; "Who is practicing?": "Most people"; "Start practice". "Would you like to use the AI coach?": "No, practice without AI". First N-400 question: "Play the question" (the line "AI-generated voice · Officer …" shows); "Tap to speak", answer aloud as Aurora; "We heard you. Check the words, change them if you like, then send."; "Save answer and continue". Next question: type the answer in "Your answer, as Aurora Thistlewood"; "Save answer and continue" | "Type or speak. Typing always works" |
| 1:05–1:16 | Reading: "Read this sentence". Read it aloud with one word's ending changed (for "A citizen can vote." say "citizens"; for "Who elects the President?" say "elect"). "Check my reading": "This counts." and the note "You said “citizens”. The sentence says “citizen”. This still counts." | "A near miss is explained, and still counts" |
| 1:16–1:31 | Civics (after writing, cut): "Question 1 of 20". Answer aloud, "Check my answer": "This counts", "Your answer matches an official answer.", "Official answers", then the picture appears under them with its caption | "Checked against the USCIS answer key. AI never scores civics" |
| 1:31–1:49 | Home, scroll to "Who is practicing?": four cards, "Most people", "50 or older, green card for 20 years or more (50/20)", "55 or older, green card for 15 years or more (55/15)", "65 or older, green card for 20 years or more (65/20)". Tap 65/20: the Reading and Writing tiles now say "Not required for 65/20". Tap "Civics": setup has 65/20 chosen and says it "asks 10 of the 20 questions marked with a star (*)"; "Start practice": "Question 1 of 10" | "50/20, 55/15 and 65/20: the USCIS exceptions" |
| 1:49–1:57 | The report of the full practice test from 0:50: "Practice report", the title ("Well done. Each part reached the practice goal." or "A few things to review"), "How each part went" with "You reached the practice goal" or "Practice this again" on each part, then the disclaimer | "A practice report, never pass or fail" |
| 1:57–2:12 | Home, "N-400 interview" (badge "AI"). Choose "Juniper Hale", "Start practice". "Would you like to use the AI coach?": "Use the AI coach". The notice "Before you turn on the AI coach" opens; hold on its title and the two buttons, then "Turn on the AI coach". Type a short answer as Juniper, "Save answer and continue", "Getting AI feedback…", then the feedback marked "AI-generated feedback": the clarity label (for example "Easy to understand"), "Tip about your English:" and "A practice follow-up question:" | "Optional AI coach: nothing is sent before you agree" |
| 2:12–2:43 | Computer screen recording of <https://github.com/nguyenhuulong2222/language-lab>, zoomed so the file view fills the frame: `.kiro/steering/` then `content-safety.md`; `.kiro/specs/interview-coach/requirements.md` scrolled to the heading "Analyze Requirements"; `.kiro/hooks/`; `.kiro/agents/`. End on the live address <https://lab.formn400.org> as a caption | "Built with Kiro: steering, specs, hooks and custom agents" |

## Narration (as in the final video: 364 words, 2:43)

**0:00** Many older immigrants prepare for the citizenship interview alone, with a printed list of
questions. What they need is practice out loud: hear a question, answer it, and know if the answer
counts.

**0:14** Language Lab is a free practice booth on your phone, with no account. The interface comes
in ten languages, and every translation is marked as made by AI. The questions stay in English, as
in the real interview.

**0:30** The study library lists every question of the 2025 test with its official USCIS number. One
hundred fifteen of the one hundred twenty have a picture: federal public-domain photos, diagrams
from official data, or illustrations labelled as AI.

**0:50** The practice test follows the real interview. You practice as a made-up person, so you
never share your own details. Listen to the question, then say your answer or type it. In this demo
the answers are typed.

**1:05** For reading, the app compares your words with the sentence. Here I typed one word with a
different ending. The app explains it, and it still counts.

**1:16** Civics answers are checked against the USCIS answer key. AI never decides if a civics
answer is right. The picture comes only after you answer, so it cannot give the answer away.

**1:31** USCIS has three age exceptions: fifty and twenty years with a green card, fifty-five and
fifteen, sixty-five and twenty. Each skips the English test. At sixty-five and twenty, civics asks
ten starred questions.

**1:49** At the end comes a practice report. It never says pass or fail. It shows what to practice
next.

**1:57** The N-400 part has an optional AI coach. A notice first explains that only the words of
your answer are sent, and only after you agree. The coach gives one tip on your English. It never
scores you.

**2:12** We built Language Lab with Kiro. Steering files set the rules first: fictional profiles
only, and AI never scores civics. Each feature began as a spec, and the requirements review caught a
privacy problem early: earlier answers would have gone to the AI. Hooks ran checks on every save and
blocked secret files. Two custom agents reviewed each change.

**2:39** Language Lab. Practice out loud, at your own pace.

The five changes from version 2 of this script (owner-approved, recorded in
`kiroween-video/narration/changes.md`): 0:30 shortened (the "four sensitive questions" sentence
was cut); 0:50 "say your answer or type it. In this demo the answers are typed."; 1:05 "Here I
typed one word with a different ending. The app explains it"; 1:31 shortened ("fifty and twenty
years with a green card…", "ten starred questions"); 2:12 "the requirements review caught a
privacy problem early: earlier answers would have gone to the AI". The 0:50 caption became "Type or
speak. Typing always works".

## Claims and evidence

Each claim the video makes, on screen or in the narration, with where it was checked (2026-11-29).

| Claim | Evidence |
|---|---|
| Free, no account | No login anywhere in the app; `README.md` "For judges"; requirements checklist row 7 (live site, 200, no login) |
| "10 interface languages", each translation marked as AI | 14 languages in `src/i18n/languages.ts`; `availableUiLanguages()` in `src/i18n/index.ts` leaves out `IN_REVIEW_LANGUAGES` (hmn, lo, my, ht) in a production build while no reviewer is recorded; `src/i18n/locale-status.json` has `reviewedBy: null` for every language. So production offers 10: English plus 9 AI drafts (vi, es, zh, tl, ko, hi, th, pt, ru), each under its own name (endonym) in "Choose a language", with "More languages are in review. They will appear here after a person has checked them." Test: `src/i18n/__tests__/legal-english-only.test.ts` "production language menu". Notice text: `aiNotice.short` ("Giao diện dịch bằng AI" in vi) and `aiNotice.text` "Translated by AI. It may have mistakes. The English is correct." The live bundle is the main build (see the top of this file) |
| The questions stay in English | `lang.interviewEnglish`; question text is rendered with `lang="en"` (`StudyLibrary.tsx`, `StudyScreen.tsx`) |
| Study library: "120 questions", official USCIS numbers, "24 / 128", no card 23 | 2025 key has 128 entries, 8 with answers that change (2025-023, 029, 030, 038, 039, 057, 061, 062), so Study lists 120 (`studyQuestions()` in `src/ui/screens/StudyScreen.tsx`). Numbers come from the id (`src/ui/question-number.ts`). Tests in `src/ui/__tests__/study-library.test.tsx`: "card 24 shows 24 and the 2025-024 question, though 23 is left out" and "Go to 23 explains why…; Go to 24 opens 2025-024, '24 / 128'" |
| 115 of the 120 listed 2025 questions have a picture | Counted with the app's own `pictureForQuestion()` and `illustrationForQuestion()` over `studyQuestions()` (a throwaway test, deleted after the count): 72 federal photos, 12 diagrams, 31 AI illustrations, 5 with none. The brief's "about 119" was too high |
| The three kinds of picture | Federal public-domain photos: `data/images/manifest.json` (rights line of each record, accepted by `acceptableRights()` in `src/engine/question-images.ts`); of the 72 questions with one, the photos come from the Library of Congress (40 questions), the Smithsonian, CC0 (15), the National Archives (14) and the National Park Service (3). Diagrams drawn by code: `data/images/diagrams-manifest.json`, 10 from the official USCIS answers (seats, terms; `tools/images/number-diagrams.mjs`) and, for 2025, the 13-states map (Census Bureau data) and the 50-star flag (the flag code); all reviewed. AI illustrations: `data/images/illustrations-manifest.json`, CONCEPT questions only, each shown with the visible label "AI-generated illustration" (`illustration.label`, `QuestionPicture.tsx`) |
| "Four sensitive questions have none, on purpose" (in version 2 of the narration; cut from the final video for length) | 2025-074 (who lived in America before the Europeans), 2025-075 (the people taken and sold as slaves), 2025-116 (a conflict after September 11, 2001) and 2025-117 (an American Indian tribe): `docs/decisions-log.md` section U, "Left without a picture on purpose". The fifth question without one, 2025-045 (who appoints federal judges), has none because no fitting federal photo was found (same section); the narration does not call it deliberate |
| Practice as a made-up person | `data/practice/profiles.json` (`isFictional: true`: Aurora Thistlewood, Juniper Hale, Rowan Pike); each shows "Fictional practice profile" (`common.fictional`); `home.lead`; content-safety rule 1. The optional "Use my name" card is not shown in the video |
| Listen, then speak or type; typing always works | `audio.play` "Play the question", `audio.aiVoice.officer1/2/3`; `voice.say` "Tap to speak"; `home.how.2.text` "Say your answer, or type it. Typing always works."; every speech error message ends with "type your answer" (`voice.unsupported`, `voice.nothingHeard`, `voice.error`) |
| A reading near miss is explained and still counts | `sameInflection()` in `src/engine/sentence-compare.ts` (plural and -s endings, words of 3 letters or more, `pluralMinLetters` in `data/practice/practice-config.json`); message `compare.note.variant.said` "You said “{said}”. The sentence says “{expected}”. This still counts." |
| Civics checked against the USCIS answer key; AI never scores civics | `src/engine/civics-grader.ts` compares with `data/civics-answers/2025.json` (built from the saved USCIS documents, `docs/submission/kiro-usage.md` section 6); content-safety rule 4; the AI coach is only in the N-400 part (`CoachChoice` is used only by `N400Screen.tsx`) |
| The picture comes only after the answer | `src/ui/__tests__/illustrations.test.tsx` "is not shown in the question view" and "is shown after grading"; `docs/decisions-log.md` section H ("Pictures appear only after grading and in Study first") |
| 50/20, 55/15, 65/20: no English test; 65/20 asks 10 of the 20 starred questions | `data/test-rules.json` `65_20_specialConsideration` (questionBank 20, questionsAsked 10, passingScore 6); `home.who.*` labels; `src/ui/__tests__/interaction.test.tsx`: "65/20 shows 'Not required for 65/20' on Reading and Writing…", "the civics part asks 10 questions" ("Question 1 of 10"), "65/20 full interview: N-400, then civics (no reading or writing)"; USCIS source quoted by `special.englishExempt` with the link "Exceptions and accommodations on uscis.gov" |
| The report never says pass or fail | The labels are `badge.onTrack` "You reached the practice goal", `badge.review` "Practice this again", `report.title.onTrack` / `report.title.review`; no English string says "passed" or "failed" (checked with a search of `en.json`); the report carries the required `disclaimer` (`FinalReport`, `src/contracts/`) |
| AI coach: optional; nothing is sent before you agree; only the words of the answer; one tip; never scores | `coach.choice.*`, `coach.notice.title` "Before you turn on the AI coach", `coach.notice.text` (only the words of the answer, as text, through Language Lab's server; no voice); `coach.feedback.scope` "It does not say whether an answer is right or true"; earlier answers are never sent (`src/ui/__tests__/ai-coach.test.tsx`, "earlier answers are never sent"). Live: `POST https://lab.formn400.org/api/coach` with an empty body answers 400 `bad_request` (2026-11-29), so the coach is on and configured; a real reply was not requested here (it would call the model) |
| Kiro: steering, specs with a requirements review, hooks, two custom agents | `.kiro/steering/` (6 files), `.kiro/specs/` (grading, booth-screens, interview-coach, release-finish), "Analyze Requirements" at line 204 of `.kiro/specs/interview-coach/requirements.md`; finding B8 (earlier answers would have been sent) in `docs/submission/kiro-usage.md` section 2; `.kiro/hooks/` (typecheck on save, tests on engine saves, the sensitive-path guard); `.kiro/agents/content-reviewer.md` and `ui-reviewer.md`. The repository is public with the MIT licence (GitHub API, 2026-11-29) |

Removed from the old script because they are no longer true or could not be verified: "pictures exist
for 49 questions only" (now 115 of 120 for 2025), "a public-domain picture from the Smithsonian or the
Library of Congress" (there are three kinds of picture and four federal sources), "Study first … 'Next'
twice, 'Previous' once" (Study is now the library with Detail), "in the clean style of formN400.org"
(not needed in 2:40), and the shot that reached the coach from its Home card (the card shows "Powered
by Claude (Anthropic)"; the coach is now reached from the N-400 part).

## Fallbacks during recording

- **"Tap to speak" does nothing, or Safari says "This browser cannot listen to your voice. Type your
  answer instead."** (N-400, reading, civics): type the answer and keep the caption "Speak or type.
  Typing always works". Never show a fake voice result. If the microphone is blocked, follow
  `voice.micHelp.iphone` before recording again.
- **Speech heard the wrong words**: change them in the box before "Save answer and continue" or
  "Check my answer"; that is what the app asks ("Check the words, change them if you like").
- **Reading draws "Who was George Washington?" or "Who was Abraham Lincoln?"** (no word whose ending
  can change): finish the full practice as usual, then record the reading shot separately from Home,
  "Reading", "Start practice", until another sentence comes. Every other reading sentence has such a
  word ("lives", "votes", "cities", "Houses", "capitals", "Days", "names"). Typing the near miss also
  works ("You wrote … This still counts.").
- **The reading result says "Not yet."**: say the sentence again with only that one ending changed.
- **The civics question drawn has no picture** (only 2025-045, 074, 075, 116 or 117 have none): answer
  it, then "Next question", and use the next one with a picture for the shot.
- **A civics answer says "Not yet"**: the official answers and the picture still show; keep the shot
  or answer the next question.
- **The AI coach says "AI feedback is not available right now. You can keep practicing."**: the coach
  hit a limit or the service failed. Record again later (the daily limits reset), or keep the notice
  shot and say "When the coach is available, it gives one tip…". Do not stage a reply.
- **The coach says "This answer was not sent to the AI coach…"**: the answer looked like personal
  data (a date, a number). Answer again with plain words as Juniper Hale.
- **The "Random question" tile on Home**: it shows a random question with a picture each time. Do not
  tap it; it only appears in the 0:14 scroll, and any question it shows is fine.
- **Study cards still loading their pictures**: scroll slowly; the pictures load as they come into view.

## Recording checklist

- [ ] Use only the fictional profiles: Aurora Thistlewood (practice test), Juniper Hale (AI coach),
  Rowan Pike (spare). Say and type only the fictional person's answers. Never say or type a real
  name, address, date of birth, phone number, A-number, receipt number or case detail. Do not use the
  "Use my name" card.
- [ ] Show no real documents, mail, faces or screens with personal information. The printed civics
  list must be the public USCIS list. No reflections of a face in the phone screen.
- [ ] iPhone: Focus **Do Not Disturb** on (no notification may appear); Settings > Apps > Safari >
  AutoFill: contact info and names **off**, so no real data is suggested in a text box; predictive
  text off if it suggests personal words.
- [ ] iPhone: Settings > Control Center: add "Screen Recording". For the voice shots, long-press the
  record button and turn the microphone **on**; off for silent shots.
- [ ] Before recording, in the same Safari tab: allow the microphone for lab.formn400.org (the iOS
  prompt), and tap "Tap to speak" once and "Continue and speak" on the voice notice. The notice is
  shown once per page load and names browser makers, so accept it off camera and do not reload the
  page between shots (owner decision 2026-11-29).
- [ ] Safari: only <https://lab.formn400.org> open (the address bar shows it); other tabs closed. If
  the site is down, use <https://language-lab-ade.pages.dev>.
- [ ] Portrait orientation; normal text size; battery and status bar clean.
- [ ] No brand logos: no Anthropic, Claude, OpenAI, Apple or other logo anywhere (the app has none: the
  coach tile has no artwork, `ai-coach.test`). The words "Powered by Claude (Anthropic)" and
  "Anthropic, an AI company" stay in the app (the attribution and the consent notice need them). In the
  video, show the coach briefly and never zoom on that line (owner decision 2026-11-29,
  `docs/decisions-log.md` section V).
- [ ] GitHub shot: zoom the browser so the file view fills the frame and the GitHub logo and header
  are out of the frame; never open `docs/design/` (the design mockups made with Claude Design are
  disclosed in `docs/submission/kiro-usage.md` and are not shown in the video; owner decision
  2026-11-29).
- [ ] No music. No third-party video, sound or images.
- [ ] Narration: English, a quiet room, read slowly from `docs/submission/video-narration.txt`;
  total length 2:40, never over 2:45.
- [ ] Upload to YouTube as described in `docs/submission/video-youtube.md` (Public, not made for kids,
  no music). Check that it plays when signed out.
