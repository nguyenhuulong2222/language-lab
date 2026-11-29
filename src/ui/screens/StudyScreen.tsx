/**
 * Study: the library of every question of one test (StudyLibrary: picture-first cards, search, Go to
 * question number, filters), and one question at a time (Detail: the picture at the top, the
 * question, the audio and the official answers). Nothing is scored, recorded or reported.
 *
 * Two ways to study a question, in memory only: "See the answers", or "Test myself": the official
 * answers and the picture stay hidden until the learner answers and taps Check. The answer is graded
 * with the civics grader and the answer key only (src/engine/study-check.ts), exactly as the civics
 * part grades one answer. No score, no count, nothing saved or sent.
 *
 * Opening a question from the library adds one history entry: Back (the "‹ 128 questions" button or
 * the browser's Back) returns to the library with the same filter, search, cards and scroll position.
 * Previous and Next follow the library's current filter and search.
 *
 * Every number shown is the question's official USCIS number (from its id: 2025-024 is 24), never
 * its place in the list; Detail shows "24 / 128" (the whole bank). "Go to question number" takes the
 * official number; a question Study does not show (answers that change) gets the note that says so.
 *
 * The questions and the audio come from the same answer key and clips as the practice. When the
 * answer key is still locked (production build, waiting for a person to review it) the screen says
 * so instead of showing answers.
 */
import { LegalText } from "../components/LegalText";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { civicsClipId } from "../../engine/audio-clips";
import type { CivicsAnswerEntry } from "../../engine/civics-answer-key";
import type { AnswerKeyResult, InputMode } from "../../engine/practice-flow";
import { checkStudyAnswer, type StudyCheck } from "../../engine/study-check";
import { officialAnswerLines } from "../../engine/official-answer-text";
import { illustrationForQuestion, QUESTION_CLASSES, type IllustrationEntry } from "../../engine/illustrations";
import { PICTURE_MANIFEST, pictureForQuestion, type PictureEntry } from "../../engine/question-images";
import type { CivicsTestVersion } from "../../engine/version-selector";
import { useT } from "../../i18n/react";
import { AnswerInput } from "../components/AnswerInput";
import { CheckIcon, ReviewIcon } from "../components/icons";
import { useTWithEnglish } from "../components/with-english";
import { QuestionHero, QuestionIllustration } from "../components/QuestionPicture";
import { SpeakButton } from "../components/SpeakButton";
import { TakeHeader } from "../components/TakeHeader";
import { pictureCredit } from "../picture-credit";
import { officialNumber } from "../question-number";
import { addSectionExtra, removeSectionExtra } from "../section-history";
import { PAGE_SIZE, StudyLibrary, type GoToResult, type LibraryFilter, type LibraryItem } from "./StudyLibrary";
import "../components/Screen.css";
import "./StudyScreen.css";

interface StudyScreenProps {
  answerKey: (version: CivicsTestVersion) => AnswerKeyResult;
  onHome: () => void;
  /** The picture of a question (tests replace it). */
  pictureFor?: (questionId: string) => PictureEntry | null;
  /** The reviewed AI illustration of a CONCEPT question (tests replace it), used when there is no picture. */
  illustrationFor?: (questionId: string) => IllustrationEntry | null;
  /** Start on a version. Default: the 2025 test. */
  initialVersion?: CivicsTestVersion;
  /** Fetch what a version needs (answer key, official answers) before it is shown. */
  prepare?: (version: CivicsTestVersion) => Preparing;
  /** The 65/20 designated ids of a version (spec release-finish REQ-S07). Absent: no 65/20 filter. */
  designated?: (version: CivicsTestVersion) => readonly string[];
  /** Start with the 65/20 filter on (65/20 chosen on Home, the Home 65/20 tile, tests). */
  initialSpecialOnly?: boolean;
  /** An exception chosen on Home: the interpreter note (65/20 shows the starred questions too). */
  interpreterNote?: boolean;
  /** Opened from "Go to #" on Home: the number box takes focus. */
  focusGoTo?: boolean;
  /** Open this question at once (a "question to review" in a report). */
  initialQuestionId?: string;
}

export type StudyMode = "see" | "test";
type Preparing = Promise<void>;

/** The history entry of an open question (with the section flag: see section-history.ts). */
const DETAIL_STATE = { languageLabSection: true, languageLabStudyDetail: true } as const;
const isDetailEntry = (state: unknown) =>
  typeof state === "object" && state !== null && (state as { languageLabStudyDetail?: unknown }).languageLabStudyDetail === true;

/** Lower case, no accents: the search matches "Constitucion" and "constitución" alike. */
export function searchable(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** The questions whose English text contains the search words, with their official number. */
export function findQuestions(questions: readonly CivicsAnswerEntry[], query: string): Array<{ number: number; entry: CivicsAnswerEntry }> {
  const wanted = searchable(query);
  return questions
    .map((entry, i) => ({ number: officialNumber(entry.id) ?? i + 1, entry }))
    .filter(({ entry }) => wanted === "" || searchable(entry.questionText).includes(wanted));
}

/** The 0-based index for a typed question number, or null when it is not a whole number from 1 to total. */
export function questionIndexFor(typed: string, total: number): number | null {
  const trimmed = typed.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return n >= 1 && n <= total ? n - 1 : null;
}

/** The static questions of a version, in order. Questions whose answers change are left out, as in the practice. */
export function studyQuestions(key: ReadonlyMap<string, CivicsAnswerEntry>): CivicsAnswerEntry[] {
  return [...key.values()].filter((e) => e.answerType === "static").sort((a, b) => a.id.localeCompare(b.id));
}

/** The library list after the filter and the search, in test order. */
export function libraryItems(all: readonly LibraryItem[], filter: LibraryFilter, query: string): LibraryItem[] {
  const wanted = searchable(query);
  return all.filter(
    (item) =>
      (filter === "all" || (filter === "pictures" && (item.picture !== null || (item.illustration ?? null) !== null)) || (filter === "star" && item.star)) &&
      (wanted === "" || searchable(item.entry.questionText).includes(wanted))
  );
}

/** The library's hero picture: the U.S. Capitol, a federal photo already in the bank. */
const BACKDROP_ID = "us-capitol-1875";

export function StudyScreen({
  answerKey,
  onHome,
  pictureFor = pictureForQuestion,
  illustrationFor = illustrationForQuestion,
  initialVersion,
  prepare,
  designated,
  initialSpecialOnly = false,
  interpreterNote = false,
  focusGoTo = false,
  initialQuestionId,
}: StudyScreenProps) {
  const t = useT();
  const [version, setVersion] = useState<CivicsTestVersion>(initialVersion ?? "2025");
  // A version is shown once its answer key and official answers have arrived.
  const [preparedFor, setPreparedFor] = useState<CivicsTestVersion | null>(() =>
    prepare === undefined || answerKey(initialVersion ?? "2025").status === "ready" ? (initialVersion ?? "2025") : null
  );
  const [filter, setFilter] = useState<LibraryFilter>(initialSpecialOnly && designated !== undefined ? "star" : "all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);
  const [openId, setOpenId] = useState<string | null>(initialQuestionId ?? null);
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [mode, setMode] = useState<StudyMode>("see");
  /** True while the open question's history entry is in the history. */
  const detailEntry = useRef(false);
  const savedScroll = useRef(0);

  useEffect(() => {
    if (preparedFor === version || prepare === undefined) return;
    let current = true;
    void prepare(version)
      .catch(() => {})
      .then(() => {
        if (current) setPreparedFor(version);
      });
    return () => {
      current = false;
    };
  }, [version, preparedFor, prepare]);

  const backToLibrary = useCallback(() => {
    setOpenId((id) => {
      if (id !== null) setReturnTo(id);
      return null;
    });
  }, []);

  // Back from a question (the browser's Back): the library again.
  useEffect(() => {
    const onPop = (event: PopStateEvent) => {
      if (!detailEntry.current || isDetailEntry(event.state)) return;
      detailEntry.current = false;
      removeSectionExtra();
      backToLibrary();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [backToLibrary]);
  // Leaving Study while a question is open: section-history takes its entry away together with the
  // section entry, in one step (addSectionExtra).
  // Back in the library: the same scroll position as before the question opened.
  useEffect(() => {
    if (openId === null && returnTo !== null && typeof window.scrollTo === "function") window.scrollTo(0, savedScroll.current);
  }, [openId, returnTo]);

  const loaded = preparedFor === version ? answerKey(version) : null;
  const key = loaded !== null && loaded.status === "ready" ? loaded.key : null;
  const allItems = useMemo<LibraryItem[]>(() => {
    if (key === null) return [];
    const star = new Set(designated?.(version) ?? []);
    return studyQuestions(key).map((entry, i) => {
      const picture = pictureFor(entry.id);
      // Only a reviewed AI illustration, and only when there is no federal picture or diagram.
      const drawn = picture === null ? illustrationFor(entry.id) : null;
      return {
        entry,
        number: officialNumber(entry.id) ?? i + 1,
        picture,
        illustration: drawn !== null && drawn.reviewed === true ? drawn : null,
        star: star.has(entry.id),
      };
    });
  }, [key, version, designated, pictureFor, illustrationFor]);
  const items = useMemo(() => libraryItems(allItems, filter, query), [allItems, filter, query]);
  // The wide-screen mosaic: five different photos, people, places, events and symbols first (the
  // question classes of data/images/question-classes.json), documents only to fill up.
  const mosaic = useMemo(() => {
    const seen = new Set<string>([BACKDROP_ID]);
    const pick = (wanted: (cls: string | undefined) => boolean) => {
      const out: PictureEntry[] = [];
      for (const item of allItems) {
        const picture = item.picture;
        if (picture === null || picture.kind === "diagram" || seen.has(picture.id) || !wanted(QUESTION_CLASSES.classes[item.entry.id])) continue;
        seen.add(picture.id);
        out.push(picture);
      }
      return out;
    };
    return [...pick((c) => c !== "DOCUMENT"), ...pick(() => true)].slice(0, 5);
  }, [allItems]);

  if (loaded !== null && loaded.status === "locked") {
    return (
      <div className="screen">
        <TakeHeader stage="home" title={t("home.study.title")} />
        <div className="screen__body">
          <p>
            <LegalText messageKey="study.locked" />
          </p>
          <div className="btn-row">
            <button type="button" className="btn btn--secondary" onClick={() => setVersion(version === "2025" ? "2008" : "2025")}>
              {t(version === "2025" ? "study.version.2008" : "study.version.2025")}
            </button>
            <button type="button" className="btn btn--primary" onClick={onHome}>
              {t("report.home")}
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (key === null) {
    return (
      <div className="screen">
        <TakeHeader stage="home" title={t("home.study.title")} />
      </div>
    );
  }

  const open = (id: string) => {
    savedScroll.current = typeof window.scrollY === "number" ? window.scrollY : 0;
    if (!detailEntry.current) {
      window.history.pushState(DETAIL_STATE, "");
      detailEntry.current = true;
      addSectionExtra();
    }
    setReturnTo(null);
    setOpenId(id);
  };

  const opened = openId === null ? null : allItems.find((item) => item.entry.id === openId) ?? null;
  if (opened !== null) {
    // Previous and Next follow the library's filter and search; a question outside it uses the whole test.
    const nav = items.some((item) => item.entry.id === opened.entry.id) ? items : allItems;
    const position = nav.findIndex((item) => item.entry.id === opened.entry.id);
    const go = (to: number) => {
      const next = nav[to];
      if (next !== undefined) setOpenId(next.entry.id);
    };
    return (
      <StudyDetail
        key={opened.entry.id}
        version={version}
        item={opened}
        total={allItems.length}
        bank={key.size}
        answerKey={key}
        mode={mode}
        onMode={setMode}
        onBack={() => {
          if (detailEntry.current) window.history.back();
          else backToLibrary();
        }}
        {...(position > 0 ? { onPrev: () => go(position - 1) } : {})}
        {...(position < nav.length - 1 ? { onNext: () => go(position + 1) } : {})}
        onHome={onHome}
        illustrationFor={illustrationFor}
      />
    );
  }

  const designatedIds = filter === "star" && designated !== undefined ? designated(version) : null;
  const starTotal = allItems.filter((item) => item.star).length;
  return (
    <StudyLibrary
      version={version}
      onVersion={(v) => {
        if (v === version) return;
        setVersion(v);
        setShown(PAGE_SIZE);
        setReturnTo(null);
      }}
      total={allItems.length}
      items={items}
      filter={filter}
      onFilter={(f) => {
        setFilter(f);
        setShown(PAGE_SIZE);
      }}
      starCount={designated !== undefined && starTotal > 0 ? starTotal : null}
      special={designatedIds === null ? null : { leftOut: designatedIds.length - starTotal, bank: designatedIds.length }}
      leftOut={{ count: key.size - allItems.length, bank: key.size }}
      query={query}
      onQuery={(q) => {
        setQuery(q);
        setShown(PAGE_SIZE);
      }}
      onGoTo={(n): GoToResult => {
        const entry = [...key.values()].find((e) => officialNumber(e.id) === n);
        if (entry === undefined) return "invalid";
        const item = allItems.find((i) => i.entry.id === entry.id);
        // A question with answers that change: Study does not show it (the note says why).
        if (item === undefined) return "dynamic";
        // A number outside the current filter or search shows the whole test around it.
        if (!items.includes(item)) {
          setFilter("all");
          setQuery("");
        }
        open(item.entry.id);
        return "open";
      }}
      onOpen={open}
      shown={shown}
      onMore={() => setShown((n) => n + PAGE_SIZE)}
      backdrop={PICTURE_MANIFEST.images.find((p) => p.id === BACKDROP_ID) ?? null}
      mosaic={mosaic}
      interpreterNote={interpreterNote}
      focusGoTo={focusGoTo}
      returnTo={returnTo}
    />
  );
}

interface StudyDetailProps {
  version: CivicsTestVersion;
  item: LibraryItem;
  /** Questions Study shows (the Back pill). */
  total: number;
  /** Questions in the whole bank (the "24 / 128" pill). */
  bank: number;
  answerKey: ReadonlyMap<string, CivicsAnswerEntry>;
  mode: StudyMode;
  onMode: (mode: StudyMode) => void;
  onBack: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onHome: () => void;
  illustrationFor: (questionId: string) => IllustrationEntry | null;
}

interface CheckedAnswer extends StudyCheck {
  input: InputMode;
  alternatives: number;
}

/** One question: the picture, the question card, the two ways to study, Previous and Next. */
function StudyDetail({ version, item, total, bank, answerKey, mode, onMode, onBack, onPrev, onNext, onHome, illustrationFor }: StudyDetailProps) {
  const t = useT();
  const tEnglish = useTWithEnglish();
  const { entry, number } = item;
  const [checked, setChecked] = useState<CheckedAnswer | null>(null);
  // A new AnswerInput (an empty box) after "Try again".
  const [attempt, setAttempt] = useState(0);
  const result = useRef<HTMLHeadingElement>(null);
  const prompt = useRef<HTMLHeadingElement>(null);
  const hero = useRef<HTMLElement>(null);
  const modeName = useId();

  // A new question takes focus, so a screen reader reads it. With a picture at the top, focus starts
  // on the picture, so it is not skipped (audit A11Y-05: "or focus the figure"); then the question.
  useEffect(() => {
    (hero.current ?? prompt.current)?.focus({ preventScroll: true });
  }, []);
  // The result appears after a button press: move focus to it so it is read first (as in the civics part).
  useEffect(() => {
    if (checked !== null) result.current?.focus();
  }, [checked]);

  const lines = officialAnswerLines(version, entry.id);
  const testing = mode === "test";
  // In "Test myself", the answers and the picture come only after Check: they would give the answer away.
  const reveal = !testing || checked !== null;
  const picture = reveal ? item.picture : null;
  const illustration = reveal && item.picture === null ? illustrationFor(entry.id) : null;
  // One filled button per state: while an answer waits for Check, Check is the one.
  const navPrimary = !testing || checked !== null;
  const correct = checked?.result === "correct";
  const Icon = correct ? CheckIcon : ReviewIcon;

  const pills = (
    <>
      <button type="button" className="study-pill study-pill--back" onClick={onBack}>
        <span aria-hidden="true">‹</span> {t("study.lib.back", { count: total })}
      </button>
      <p className="study-pill study-pill--position">
        {number} / {bank}
      </p>
    </>
  );

  const officialAnswers = lines !== null && (
    <>
      <h2 className="panel__title">{t("civics.official")}</h2>
      <ul className="answer-list study-answers__list" lang="en">
        {lines.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
      <p className="note">
        <LegalText messageKey="civics.officialNote" />
      </p>
    </>
  );

  return (
    <div className="screen study-detail">
      {picture !== null ? (
        <QuestionHero picture={picture} credit={pictureCredit(picture)} ref={hero}>
          <div className="study-detail__pills study-detail__pills--over">{pills}</div>
        </QuestionHero>
      ) : (
        <div className="study-detail__pills">{pills}</div>
      )}
      <section className={picture !== null ? "tile study-q study-detail__card study-detail__card--over" : "tile study-q study-detail__card"}>
        <p className="progress-line label-caps">{t("n400.number", { current: number })}</p>
        <h1 className="prompt" lang="en" ref={prompt} tabIndex={-1}>
          {entry.questionText}
        </h1>
        <SpeakButton key={entry.id} text={entry.questionText} clipId={civicsClipId(entry.id)} />
      </section>
      <fieldset className="choices study-mode segmented">
        <legend className="choices__legend">{t("study.mode.legend")}</legend>
        {(["see", "test"] as const).map((m) => (
          <label key={m} className="choice">
            <input
              className="choice__input"
              type="radio"
              name={modeName}
              value={m}
              checked={mode === m}
              onChange={() => {
                // The same question; a new start in the chosen way.
                setChecked(null);
                setAttempt((n) => n + 1);
                onMode(m);
              }}
            />
            <span className="choice__text">{t(m === "see" ? "study.mode.see" : "study.mode.test")}</span>
          </label>
        ))}
      </fieldset>
      {entry.requiredAnswerCount > 1 && <p className="note">{t("civics.needs", { count: entry.requiredAnswerCount })}</p>}
      {!testing && lines !== null && <section className="panel study-answers">{officialAnswers}</section>}
      {testing && checked === null && (
        <AnswerInput
          key={`${entry.id}-${attempt}`}
          label={t("civics.yourAnswer")}
          submitLabel={t("study.check")}
          voice
          onSubmit={(text, input, alternatives) => {
            const graded = checkStudyAnswer(entry, answerKey, text, alternatives ?? []);
            setChecked({ ...graded, input, alternatives: 1 + (alternatives?.length ?? 0) });
          }}
        />
      )}
      {testing && checked !== null && (
        <>
          <section className={correct ? "panel panel--correct" : "panel panel--wrong"}>
            <h2 className="result-headline" ref={result} tabIndex={-1}>
              <Icon className={correct ? "icon-inline" : "icon-inline icon-inline--attention"} /> {correct ? t("civics.correct") : t("civics.notYet")}
            </h2>
            <p className="result-reason">{correct ? t("civics.why.correct") : t("civics.why.notYet")}</p>
            <p>{tEnglish(checked.input === "voice" ? "civics.youSaid" : "civics.youTyped", { text: checked.response === "" ? "…" : checked.response })}</p>
            {checked.response !== "" && (
              <p className="note">
                {checked.input === "voice" ? t("compare.honest.heard") : t("compare.honest.typed")}
                {checked.input === "voice" && checked.alternatives > 1 && <> {t("civics.heard.closest")}</>}
              </p>
            )}
            {officialAnswers}
          </section>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setChecked(null);
                setAttempt((n) => n + 1);
              }}
            >
              {t("study.tryAgain")}
            </button>
          </div>
        </>
      )}
      {/* An AI illustration keeps its visible label: shown under the answers, never as the hero. */}
      {illustration !== null && <QuestionIllustration key={illustration.id} illustration={illustration} />}
      {/* Previous (a square button) and Next question; after the last question: Back to Home. */}
      <div className="action-bar study-detail__bar">
        {onPrev !== undefined && (
          <button type="button" className="btn btn--secondary study-detail__prev" aria-label={t("study.prev")} onClick={onPrev}>
            <span aria-hidden="true">‹</span>
          </button>
        )}
        {onNext !== undefined ? (
          <button type="button" className={navPrimary ? "btn btn--primary study-detail__next" : "btn btn--secondary study-detail__next"} onClick={onNext}>
            {t("civics.next")}
          </button>
        ) : (
          <button type="button" className={navPrimary ? "btn btn--primary study-detail__next" : "btn btn--secondary study-detail__next"} onClick={onHome}>
            {t("report.home")}
          </button>
        )}
      </div>
    </div>
  );
}
