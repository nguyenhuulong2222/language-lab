/**
 * Home (redesign 2026-11-28, "bento"): the welcome, then a grid of tiles. The navy tile is the one
 * primary action, "Practice test"; then Study with the number of questions in the 2025 test, the
 * 65/20 questions, "Go to question number", a random question (English only, answers on request),
 * the N-400 part, Reading and Writing, Civics and the AI coach. Above it, the language grid (as
 * before: the header language button goes there). Under the grid: "Who is practicing?" (four radio
 * tiles: Most people, 50/20, 55/15, 65/20; Most people by default, in memory only), how it works,
 * the disclaimer and the privacy notes. Every tappable tile is an
 * ActionCard (the whole tile is the button). The "who" choice is used by every tile: Study (65/20:
 * the starred questions), and the practice test and civics start with it chosen in setup
 * (decisions log Q). No progress is stored or shown.
 */
import { useEffect, useId, useRef, useState, type ReactElement } from "react";
import type { AgeException } from "../../engine/exceptions";
import { LegalText } from "../components/LegalText";
import type { PracticeMode } from "../../engine/practice-flow";
import type { CivicsTestVersion } from "../../engine/version-selector";
import { languageInfo, type LanguageCode, type MessageKey } from "../../i18n";
import { useT } from "../../i18n/react";
import { ActionCard } from "../components/ActionCard";
import { Disclaimer } from "../components/Disclaimer";
import { Bilingual } from "../components/EnglishLine";
import { EnglishNotice } from "../components/EnglishNotice";
import { BookIcon, CalendarIcon, CapitolIcon, ChatIcon, PencilIcon, PersonIcon, ReviewIcon, StarIcon } from "../components/icons";
import { QuestionCover, QuestionThumb } from "../components/QuestionPicture";
import type { PictureEntry } from "../../engine/question-images";
import { HowItWorks } from "../components/HowItWorks";
import { LanguageMenu } from "../components/LanguageMenu";
import { EXCEPTIONS_URL } from "../components/SpecialConsiderationNote";
import { TakeHeader } from "../components/TakeHeader";
import { HOME_LANGUAGE_ID } from "../home-language";
import { useSettings } from "../settings";
import "../components/Screen.css";
import "./HomeScreen.css";
/** Who is practicing: most people, or one of the USCIS age and residency exceptions. */
export type Who = AgeException;

/** Where a Home tile opens Study: a test version, optionally the 65/20 questions or "Go to question number". */
export interface StudyOpen {
  version: CivicsTestVersion;
  specialOnly?: boolean;
  goTo?: boolean;
  /** Open this question at once (a "question to review" in a report). */
  questionId?: string;
}

/** One question for the "random question" tile: the English question and its official answers. */
export interface RandomQuestion {
  id: string;
  /** Its official USCIS number (2025-024 is 24). */
  number: number;
  /** Questions in the whole bank (e.g. 128). */
  total: number;
  questionText: string;
  answers: readonly string[] | null;
  /** The question's picture (the tile picks only questions that have one). */
  picture: PictureEntry;
}

/** Gives the random question tile a question, or null when there is none (answer key locked or not loaded). */
export interface RandomQuestionSource {
  /** `exclude`: the id shown now, so the next question is never the same one twice in a row. */
  (exclude?: string): Promise<RandomQuestion | null>;
}
const WHO_CARDS: ReadonlyArray<{ value: Who; title: MessageKey; text: MessageKey; icon: (p: { className?: string }) => ReactElement }> = [
  { value: "none", title: "home.who.most.title", text: "home.who.most.text", icon: PersonIcon },
  { value: "50/20", title: "home.who.5020.title", text: "home.who.exempt.text", icon: CalendarIcon },
  { value: "55/15", title: "home.who.5515.title", text: "home.who.exempt.text", icon: CalendarIcon },
  { value: "65/20", title: "home.who.special.title", text: "home.who.special.text", icon: StarIcon },
];
interface HomeScreenProps {
  /** True when this build cannot score civics (answer key not yet reviewed). */
  civicsLocked: boolean;
  /** Start a practice. The app adds the exception chosen here. */
  onChoose: (mode: PracticeMode) => void;
  /** Open Study (questions with pictures and official answers, not scored). */
  onStudy?: () => void;
  /** Start the N-400 part with the AI coach's consent notice open (spec REQ-C18). Absent: no coach card. */
  onChooseCoach?: () => void;
  /** The 65/20 practice is offered in this build (the designated list and its rules): its card is shown. */
  specialOffered?: boolean;
  who?: Who;
  onWho?: (who: Who) => void;
  /** The home screen is shown again after "back to home": focus then moves to its heading. */
  focusOnFirstRender?: boolean;
  /** The picture across the top of the Practice test tile (decorative). */
  heroPicture?: PictureEntry | null;
  /** The number of questions in each test (data/test-rules.json); the first is shown on the Study tile. */
  /** The test the Study tiles open, and the number of questions Study shows for it (once known). */
  questionCounts?: ReadonlyArray<{ version: CivicsTestVersion; count?: number }>;
  /** The number of 65/20 questions (the starred ones). */
  specialCount?: number;
  /** Open Study on a version, the 65/20 questions, or "Go to question number". */
  onStudyAt?: (open: StudyOpen) => void;
  /** A random question for its tile. */
  randomQuestion?: RandomQuestionSource;
  /** Four pictures for the collage on the Study tile (decorative). */
  collage?: readonly PictureEntry[];
}

/** A random question from the bank, in English, with its official answers on request. */
function RandomQuestionTile({ load }: { load: RandomQuestionSource }) {
  const t = useT();
  const [question, setQuestion] = useState<RandomQuestion | null>(null);
  const [shown, setShown] = useState(false);
  // True after "Next question": the new question then takes focus (not on the first load).
  const [moved, setMoved] = useState(false);
  const answersId = useId();
  const labelId = useId();
  const questionRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    void load().then(setQuestion);
  }, [load]);
  useEffect(() => {
    if (moved) questionRef.current?.focus();
  }, [moved, question]);
  if (question === null) return null;
  const next = () => {
    void load(question.id).then((q) => {
      if (q === null) return;
      setShown(false);
      setMoved(true);
      setQuestion(q);
    });
  };
  return (
    <section className="tile home-tile home-tile--random" aria-labelledby={labelId}>
      <QuestionCover picture={question.picture} />
      <p id={labelId} className="label-caps">
        {t("home.tile.random")}
      </p>
      {/* Polite: a screen reader says the new question after "Next question"; focus moves to it too. */}
      <p ref={questionRef} className="home-tile__question" lang="en" tabIndex={-1} aria-live="polite">
        {question.questionText}
      </p>
      {shown && question.answers !== null && (
        <ul id={answersId} className="answer-list home-tile__answers" lang="en">
          {question.answers.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      )}
      {/* Side by side when they fit; stacked on a narrow phone with large text (whole words). */}
      <div className="btn-row">
        {question.answers !== null && (
          <button type="button" className="btn btn--secondary" aria-expanded={shown} aria-controls={answersId} onClick={() => setShown((v) => !v)}>
            {t("study.mode.see")}
          </button>
        )}
        <button type="button" className="btn btn--secondary" onClick={next}>
          {t("civics.next")}
        </button>
      </div>
    </section>
  );
}
/**
 * "Choose a language" with every offered language under its own name, at the top of Home. Choosing
 * one changes the whole interface at once; focus stays on the chosen button, and a polite live
 * region says the language's name.
 */
function HomeLanguage() {
  const { setLanguage } = useSettings();
  const [announced, setAnnounced] = useState<LanguageCode | null>(null);
  return (
    <section id={HOME_LANGUAGE_ID} className="home-language">
      <LanguageMenu
        variant="home"
        onChoose={(code) => {
          setLanguage(code);
          setAnnounced(code);
        }}
      />
      <p className="ll-sr-only" role="status" aria-live="polite" lang={announced === null ? undefined : languageInfo(announced).htmlLang}>
        {announced === null ? "" : languageInfo(announced).endonym}
      </p>
    </section>
  );
}
/** The line icon of each part tile. */
const PART_ICONS: Record<Exclude<PracticeMode, "full">, (p: { className?: string }) => ReactElement> = {
  n400: ChatIcon,
  reading: BookIcon,
  writing: PencilIcon,
  civics: CapitolIcon,
};
const PARTS: ReadonlyArray<{ mode: Exclude<PracticeMode, "full">; title: MessageKey }> = [
  { mode: "n400", title: "home.part.n400.title" },
  { mode: "reading", title: "home.part.reading.title" },
  { mode: "writing", title: "home.part.writing.title" },
  { mode: "civics", title: "home.part.civics.title" },
];
export function HomeScreen({
  civicsLocked,
  onChoose,
  onStudy,
  onChooseCoach,
  specialOffered = false,
  who = "none",
  onWho = () => {},
  focusOnFirstRender = false,
  heroPicture = null,
  questionCounts = [],
  specialCount,
  onStudyAt,
  randomQuestion,
  collage = [],
}: HomeScreenProps) {
  const t = useT();
  const whoTitleId = useId();
  const partsTitleId = useId();
  const eligibilityId = useId();
  // Reading and Writing are not required for any exception; they stay usable.
  const exempt = who !== "none";
  const mainCount = questionCounts[0];
  const studyAt = onStudyAt !== undefined && mainCount !== undefined ? onStudyAt : undefined;
  const whoSection = !civicsLocked && (
    <section className="tile home__step home__who">
      <h2 id={whoTitleId} className="home__section">
        {t("intro.who.legend")}
      </h2>
      <fieldset className="who-cards" aria-labelledby={whoTitleId} aria-describedby={eligibilityId}>
        {WHO_CARDS.filter((card) => card.value !== "65/20" || specialOffered).map((card) => {
          const Icon = card.icon;
          return (
            <label key={card.value} className="who-card">
              <input
                className="choice__input"
                type="radio"
                name="who"
                value={card.value}
                checked={who === card.value}
                onChange={() => onWho(card.value)}
              />
              <Icon className="who-card__icon" />
              <span className="who-card__body">
                <span className="who-card__title">{t(card.title)}</span>
                <span className="who-card__text">{t(card.text)}</span>
              </span>
            </label>
          );
        })}
      </fieldset>
      <div className="home__who-notes">
        <p className="note">
          <span id={eligibilityId}>
            <LegalText messageKey="home.exceptions.timing" />
          </span>{" "}
          <LegalText messageKey="special.englishExempt" />
        </p>
        <p className="note">
          <a className="special-note__link" href={EXCEPTIONS_URL} target="_blank" rel="noopener noreferrer">
            {t("special.language.link")}
            <span className="ll-sr-only"> {t("common.newTab")}</span>
          </a>
        </p>
        <p className="home__not-sure">{t("home.who.notSure")}</p>
      </div>
    </section>
  );
  const partCard = (mode: Exclude<PracticeMode, "full">, className: string) => {
    const part = PARTS.find((p) => p.mode === mode)!;
    const Icon = PART_ICONS[mode];
    return (
      <ActionCard
        className={`${className} home-tile--part`}
        media={<Icon className="home-tile__icon" />}
        title={t(part.title)}
        verb={t("home.go.start")}
        onClick={() => onChoose(mode)}
        {...(exempt && (mode === "reading" || mode === "writing") ? { meta: t("home.part.notRequired", { exception: who }) } : {})}
        {...(mode === "n400" && onChooseCoach !== undefined
          ? {
              badge: (
                <>
                  <span className="action-card__badge" aria-hidden="true">
                    {t("home.part.n400.badge")}
                  </span>
                  <span className="ll-sr-only">{t("coach.switch.label")}</span>
                </>
              ),
            }
          : {})}
      />
    );
  };
  return (
    <div className="screen screen--home">
      <HomeLanguage />
      <TakeHeader stage="home" title={t("home.title")} lead={t("home.lead")} focusOnFirstRender={focusOnFirstRender} />
      {/* While civics is locked, say first what this build can do, and offer only that. */}
      {civicsLocked && (
        <div className="panel" role="note">
          <h2 className="panel__title">{t("home.locked.title")}</h2>
          <p>
            <ReviewIcon className="icon-inline icon-inline--attention" /> <LegalText messageKey="intro.locked" />
          </p>
        </div>
      )}
      <div className="bento">
        {!civicsLocked && (
          <ActionCard
            primary
            className="home-tile home-tile--hero"
            {...(heroPicture !== null ? { media: <QuestionCover picture={heroPicture} /> } : {})}
            title={t("home.full.title")}
            verb={t("home.go.start")}
            onClick={() => onChoose("full")}
          />
        )}
        {onStudy !== undefined && (
          <ActionCard
            className={`home-tile home-tile--bank${studyAt !== undefined ? " home-tile--tall" : ""}`}
            {...(mainCount?.count !== undefined ? { figure: mainCount.count } : {})}
            {...(collage.length >= 4
              ? {
                  media: (
                    <span className="home-collage">
                      {collage.slice(0, 4).map((picture) => (
                        <QuestionThumb key={picture.id} picture={picture} />
                      ))}
                    </span>
                  ),
                }
              : {})}
            title={t("home.study.title")}
            verb={t("home.tile.seeAll")}
            onClick={onStudy}
          />
        )}
        {studyAt !== undefined && specialOffered && specialCount !== undefined && (
          <ActionCard
            className="home-tile home-tile--small"
            figure={<><StarIcon className="home-tile__star" /> {specialCount}</>}
            title={t("home.tile.star")}
            verb={t("home.go.open")}
            onClick={() => studyAt({ version: mainCount!.version, specialOnly: true })}
          />
        )}
        {studyAt !== undefined && (
          <ActionCard
            className="home-tile home-tile--small"
            title={t("home.tile.goTo")}
            verb={t("home.go.open")}
            onClick={() => studyAt({ version: mainCount!.version, goTo: true })}
          />
        )}
        {randomQuestion !== undefined && !civicsLocked && <RandomQuestionTile load={randomQuestion} />}
      </div>
      {/* "Or practice one part": its heading first, then the part tiles in their own grid. */}
      <section className="home__parts" aria-labelledby={partsTitleId}>
        <h2 id={partsTitleId} className="home__section home__grid-title">
          {t("home.parts.title")}
        </h2>
        <div className="bento bento--parts">
        {partCard("n400", "home-tile home-tile--pink")}
        <div className="tile home-tile home-tile--blue home-tile--pair">
          {partCard("reading", "home-tile__inner")}
          {partCard("writing", "home-tile__inner")}
        </div>
        {!civicsLocked && partCard("civics", "home-tile home-tile--wide")}
        {onChooseCoach !== undefined && (
          <ActionCard
            // No icon or artwork on the coach tile (no brand artwork: ai-coach.test).
            className="home-tile home-tile--wide home-tile--pink home-tile--part"
            title={t("home.tile.coach")}
            meta={t("coach.poweredBy")}
            verb={t("home.go.start")}
            onClick={onChooseCoach}
          />
        )}
        </div>
      </section>
      {whoSection}
      <HowItWorks />
      <EnglishNotice always />
      <Disclaimer variant="prominent" id="home-disclaimer" messageKey="disclaimer.full" />
      <ul className="notice-list">
        <li>
          <Bilingual messageKey="intro.notice.practice" />
        </li>
        <li>
          <Bilingual messageKey="intro.notice.legal" />
        </li>
        <li>
          <Bilingual messageKey="intro.notice.government" />
        </li>
      </ul>
      <p className="note"><LegalText messageKey="voice.privacy" /></p>
      <p className="note"><LegalText messageKey="coach.privacy" /></p>
    </div>
  );
}
