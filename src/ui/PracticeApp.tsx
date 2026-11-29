/**
 * The practice flow. Home: the full practice interview, or one part. Then, only when the part
 * needs it, a setup screen; then the part or parts; then a report (an overall report for the
 * full interview, a report for that part only for a single part). The whole session lives in
 * one in-memory reducer (src/engine/practice-flow.ts). Nothing is stored, and nothing is sent
 * anywhere. Reloading the page starts again.
 *
 * The officer voice (decisions log T) is picked from the seed of the practice when it starts, and
 * from a fresh seed once per Study first visit. It stays until Home or restart.
 */
import { LegalText } from "./components/LegalText";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { InterviewSession } from "../contracts";
import { pickOfficerVoice, type OfficerVoiceId } from "../engine/audio-clips";
import { createScriptedN400Coach } from "../engine/n400-coach";
import { createOwnNameCoach, OWN_NAME_SCRIPT } from "../engine/own-name";
import {
  civicsVersionFor,
  createDefaultPracticeEnv,
  createPracticeEngine,
  modeHasCivics,
  modeNeeds,
  modeParts,
  sessionParts,
  sessionSteps,
  specialConsiderationOffered,
  exceptionOffered,
  englishExempt,
  type AgeException,
  type PracticeAction,
  type PracticeEngine,
  type PracticeState,
} from "../engine/practice-flow";
import { useT } from "../i18n/react";
import { officialNumber } from "./question-number";
import { HelpSessionProvider } from "./help-session";
import { useSettings } from "./settings";
import { OfficerVoiceProvider } from "./voice/officer-voice";
import type { CoachTransport } from "./coach/ai-coach-client";
import type { CoachEntry } from "./screens/N400Screen";
import { Shell } from "./components/Shell";
import { SpecialLanguageLine } from "./components/SpecialConsiderationNote";
import { CivicsScreen } from "./screens/CivicsScreen";
import { EnglishScreen } from "./screens/EnglishScreen";
import { HomeScreen, type RandomQuestion, type StudyOpen, type Who } from "./screens/HomeScreen";
import { officialAnswerLines } from "../engine/official-answer-text";
import { PICTURE_MANIFEST, pictureForQuestion, QUESTION_IMAGES, type PictureEntry } from "../engine/question-images";
import { IntroScreen } from "./screens/IntroScreen";
import { N400Screen } from "./screens/N400Screen";
import { PartReportScreen } from "./screens/PartReportScreen";
import { StudyScreen, studyQuestions } from "./screens/StudyScreen";
import { ReportScreen } from "./screens/ReportScreen";

interface PracticeAppProps {
  /** Replace the engine (tests). Defaults to the real rules, content and answer keys. */
  engine?: PracticeEngine;
  /** Replace the clock and the random seed (tests). */
  now?: () => string;
  seed?: () => number;
}

/** The AI coach's only way out: same-origin fetch to /api/coach, used only after the learner turns the coach on. */
const coachTransport: CoachTransport = (url, init) => fetch(url, init);
const defaultNow = () => new Date().toISOString();
const defaultSeed = () => Math.floor(Math.random() * 2_147_483_647);

export function PracticeApp({ engine: given, now = defaultNow, seed = defaultSeed }: PracticeAppProps) {
  const engine = useMemo(() => given ?? createPracticeEngine(createDefaultPracticeEnv()), [given]);
  const [state, dispatch] = useReducer(
    (current: PracticeState, action: PracticeAction) => engine.reduce(current, action),
    undefined,
    () => engine.initial()
  );
  const coach = useMemo(() => createScriptedN400Coach(engine.env.content.n400Questions), [engine]);
  const civicsLockedInBuild = useMemo(
    () =>
      engine.env.civicsLocked !== undefined
        ? engine.env.civicsLocked()
        : (["2008", "2025"] as const).some((v) => engine.env.answerKey(v).status === "locked"),
    [engine]
  );
  const [restarts, setRestarts] = useState(0);
  // How the N-400 stage starts with the AI coach: ask first, or open the consent notice at once
  // (the home coach card). For this practice only; a restart asks again.
  const [coachEntry, setCoachEntry] = useState<CoachEntry>("choice");
  // "Study first" is a view of its own: no session, no scoring, nothing recorded. A Home tile may
  // open it on a version (the 65/20 questions, or "Go to question number").
  const [studying, setStudying] = useState(false);
  const [studyOpen, setStudyOpen] = useState<StudyOpen | null>(null);
  // "Who is practicing?" on Home: in memory only, used by every card after it.
  const [who, setWho] = useState<Who>("none");
  // "Use my name" (decisions log S): the learner's own name, in this component's memory only. It is
  // never put in the engine state, storage, a cookie, the URL or a log, and is gone after a reload.
  const [ownName, setOwnName] = useState<string | undefined>(undefined);
  // The officer of this practice: one voice from start to end, as in a real interview.
  const [officer, setOfficer] = useState<OfficerVoiceId>("officer-a");
  const { officerVoice } = useSettings();
  // A chosen officer is used for every practice; "rotate" uses the officer of this practice.
  const voice: OfficerVoiceId = officerVoice === "rotate" ? officer : officerVoice;
  const officerFromSeed = useCallback((s: number) => setOfficer(pickOfficerVoice(s)), []);
  const restart = useCallback(() => {
    setRestarts((n) => n + 1);
    setCoachEntry("choice");
    setOwnName(undefined);
    setOfficer("officer-a");
    dispatch({ type: "restart" });
  }, []);

  // Leaving Study lands on the home heading (focus), as after a restart. Opened from a report, the
  // practice is over: Home starts fresh.
  const exitStudy = () => {
    setStudying(false);
    setStudyOpen(null);
    setOfficer("officer-a");
    setRestarts((n) => n + 1);
    if (state.phase !== "home") {
      setCoachEntry("choice");
      setOwnName(undefined);
      dispatch({ type: "restart" });
    }
  };
  const steps = state.mode === null ? undefined : sessionSteps(state.mode, state.setup?.exception ?? "none");

  // Study opens from Home, or from a report's "questions to review" (then leaving it goes Home).
  if (studying) {
    return (
      <HelpSessionProvider>
        <OfficerVoiceProvider voice={voice}>
        <Shell onHome={exitStudy}>
          <StudyScreen
            answerKey={(v) => engine.env.answerKey(v)}
            {...(specialConsiderationOffered(engine.env) ? { designated: (v) => engine.env.designated!(v) } : {})}
            initialSpecialOnly={studyOpen?.specialOnly ?? who === "65/20"}
            {...(studyOpen === null ? {} : { initialVersion: studyOpen.version, focusGoTo: studyOpen.goTo === true })}
            {...(studyOpen?.questionId === undefined ? {} : { initialQuestionId: studyOpen.questionId })}
            interpreterNote={who !== "none"}
            {...(engine.env.prepareCivics === undefined ? {} : { prepare: (v) => engine.env.prepareCivics!(v) })}
            onHome={exitStudy}
          />
        </Shell>
        </OfficerVoiceProvider>
      </HelpSessionProvider>
    );
  }
  return (
    <HelpSessionProvider>
    <OfficerVoiceProvider voice={voice}>
    <Shell
      {...(steps === undefined ? {} : { steps })}
      {...(state.phase === "home" ? {} : { currentStage: state.phase })}
      {...(state.phase === "home" ? {} : { onHome: restart })}
      // A practice with answers asks before going home; setup and reports go straight home.
      confirmHome={state.phase !== "home" && state.phase !== "intro" && state.phase !== "report"}
      languageOnPage={state.phase === "home"}
    >
      <Screen
        engine={engine}
        state={state}
        dispatch={dispatch}
        coach={coach}
        civicsLockedInBuild={civicsLockedInBuild}
        afterRestart={restarts > 0}
        onStudy={() => {
          // Study first: one officer for the whole visit.
          officerFromSeed(seed());
          setStudyOpen(null);
          setStudying(true);
        }}
        onStudyAt={(open) => {
          // The version's answer key and official answers first, then Study opens on it.
          const show = () => {
            officerFromSeed(seed());
            setStudyOpen(open);
            setStudying(true);
          };
          if (engine.env.prepareCivics === undefined) return show();
          void engine.env.prepareCivics(open.version).catch(() => {}).then(show);
        }}
        onPracticeSeed={officerFromSeed}
        who={who}
        onWho={setWho}
        coachEntry={coachEntry}
        onCoachEntry={setCoachEntry}
        ownName={ownName}
        onOwnName={setOwnName}
        now={now}
        seed={seed}
        restart={restart}
      />
    </Shell>
    </OfficerVoiceProvider>
    </HelpSessionProvider>
  );
}

interface ScreenProps {
  engine: PracticeEngine;
  state: PracticeState;
  dispatch: (action: PracticeAction) => void;
  coach: ReturnType<typeof createScriptedN400Coach>;
  civicsLockedInBuild: boolean;
  /** The screen is shown again after a restart (moves focus to its heading). */
  afterRestart?: boolean;
  /** Open "Study first" from the home screen. */
  onStudy?: () => void;
  /** Open Study on a version, the 65/20 questions or "Go to question number" (Home tiles). */
  onStudyAt?: (open: StudyOpen) => void;
  who?: Who;
  onWho?: (who: Who) => void;
  /** Default "choice": ask before the first N-400 question. */
  coachEntry?: CoachEntry;
  onCoachEntry?: (entry: CoachEntry) => void;
  /** "Use my name": the learner's own name, held by PracticeApp in memory. */
  ownName?: string | undefined;
  onOwnName?: (name: string | undefined) => void;
  /** Called with the seed of a practice as it starts: it picks the officer voice. */
  onPracticeSeed?: (seed: number) => void;
  now: () => string;
  seed: () => number;
  restart: () => void;
}

/** The active screen for the current phase. Exported so each phase can be rendered in tests. */
export function Screen({
  engine,
  state,
  dispatch,
  coach,
  civicsLockedInBuild,
  afterRestart = false,
  onStudy,
  onStudyAt,
  who = "none",
  onWho = () => {},
  coachEntry = "choice",
  onCoachEntry = () => {},
  ownName,
  onOwnName = () => {},
  onPracticeSeed = () => {},
  now,
  seed,
  restart,
}: ScreenProps) {
  const { env } = engine;
  // With "Use my name", the questions come from the same script with the name put in on this device.
  const n400Coach = useMemo(() => (ownName === undefined ? coach : createOwnNameCoach(coach, ownName)), [coach, ownName]);
  const ownNameOffered = env.content.profiles.some((p) => p.id === OWN_NAME_SCRIPT.baseProfileId);
  // The 65/20 practice, when this build offers it (verified rules and the designated list).
  const specialRules = specialConsiderationOffered(env) ? env.specialRules!() : null;
  // The Study tile: the number of questions Study shows for the 2025 test (the static ones, as in the
  // library), known once that answer key has arrived; no number until then.
  const studyCount = useCallback(() => {
    const loaded = env.answerKey("2025");
    return loaded.status === "ready" ? studyQuestions(loaded.key).length : undefined;
  }, [env]);
  const [count2025, setCount2025] = useState<number | undefined>(() => (civicsLockedInBuild ? undefined : studyCount()));
  useEffect(() => {
    if (civicsLockedInBuild || count2025 !== undefined) return;
    let live = true;
    void (env.prepareCivics?.("2025") ?? Promise.resolve())
      .catch(() => {})
      .then(() => {
        if (live) setCount2025(studyCount());
      });
    return () => {
      live = false;
    };
  }, [env, civicsLockedInBuild, count2025, studyCount]);
  const questionCounts = useMemo(() => [{ version: "2025" as const, ...(count2025 === undefined ? {} : { count: count2025 }) }], [count2025]);
  // The Practice test tile's picture: the U.S. Capitol, a federal photo already in the bank.
  const heroPicture = useMemo(() => PICTURE_MANIFEST.images.find((p) => p.id === "us-capitol-1875") ?? null, []);
  // The Study tile's collage: four pictures of 2025 questions, spread evenly across the bank so they
  // differ (decorative).
  const collage = useMemo(() => {
    const seen = new Set<string>();
    const all: PictureEntry[] = [];
    for (const id of Object.keys(QUESTION_IMAGES.questions).filter((q) => q.startsWith("2025-")).sort()) {
      const picture = pictureForQuestion(id);
      if (picture === null || seen.has(picture.id) || picture.kind === "diagram") continue;
      seen.add(picture.id);
      all.push(picture);
    }
    if (all.length < 4) return all;
    return [0, 1, 2, 3].map((i) => all[Math.floor(((i + 0.5) * all.length) / 4)]!);
  }, []);
  // The random question tile: a static question of the 2025 test, in English, with its official answers.
  const randomQuestion = useCallback(async (exclude?: string): Promise<RandomQuestion | null> => {
    if (civicsLockedInBuild) return null;
    try {
      await env.prepareCivics?.("2025");
      const loaded = env.answerKey("2025");
      if (loaded.status !== "ready") return null;
      const questions = studyQuestions(loaded.key);
      // Only questions that have a picture (a federal picture or a reviewed diagram).
      // Never the question shown now (unless it is the only one).
      const all = questions.flatMap((entry, i) => {
        const picture = pictureForQuestion(entry.id);
        return picture === null ? [] : [{ entry, number: officialNumber(entry.id) ?? i + 1, picture }];
      });
      const withPicture = all.length > 1 ? all.filter((q) => q.entry.id !== exclude) : all;
      if (withPicture.length === 0) return null;
      // Not the practice's seed: this tile is not part of a practice, and must not change its officer or questions.
      const pick = withPicture[Math.floor(Math.random() * withPicture.length)]!;
      return {
        id: pick.entry.id,
        number: pick.number,
        total: loaded.key.size,
        questionText: pick.entry.questionText,
        answers: officialAnswerLines("2025", pick.entry.id),
        picture: pick.picture,
      };
    } catch {
      return null;
    }
  }, [env, civicsLockedInBuild]);

  switch (state.phase) {
    case "home":
      return (
        <HomeScreen
          civicsLocked={civicsLockedInBuild}
          focusOnFirstRender={afterRestart}
          heroPicture={heroPicture}
          specialOffered={specialRules !== null}
          who={who}
          onWho={onWho}
          {...(onStudy === undefined ? {} : { onStudy })}
          {...(onStudyAt === undefined ? {} : { onStudyAt })}
          questionCounts={questionCounts}
          {...(specialRules !== null && env.designated !== undefined ? { specialCount: env.designated("2025").length } : {})}
          randomQuestion={randomQuestion}
          collage={collage}
          onChoose={(mode) => {
            onCoachEntry("choice");
            // The exception chosen on Home: setup starts with it chosen (it applies to parts with civics).
            const exception = exceptionOffered(env, who) ? who : "none";
            const s = seed();
            onPracticeSeed(s);
            dispatch({ type: "choose", mode, seed: s, at: now(), ...(exception === "none" ? {} : { exception }) });
          }}
          onChooseCoach={() => {
            onCoachEntry("notice");
            const s = seed();
            onPracticeSeed(s);
            dispatch({ type: "choose", mode: "n400", seed: s, at: now() });
          }}
        />
      );

    case "intro":
      return (
        <IntroScreen
          profiles={env.content.profiles}
          boundaryDate={env.boundaryDate}
          needs={modeNeeds(state.mode ?? "full")}
          {...(modeHasCivics(state.mode ?? "full") ? { exceptions: { initial: state.exceptionRequested, special: specialRules } } : {})}
          focusOnFirstRender
          {...(ownNameOffered ? { ownNameBaseProfileId: OWN_NAME_SCRIPT.baseProfileId } : {})}
          onStart={({ ownName: name, ...choice }) => {
            // The name stays here, in memory: the engine only gets the sample profile's id.
            onOwnName(name);
            const go = () => {
              const s = seed();
              onPracticeSeed(s);
              dispatch({ type: "start", ...choice, seed: s, at: now() });
            };
            // The answer key and the official answers are fetched when a civics part starts.
            const needsCivics = modeParts(state.mode ?? "full").includes("civics") && choice.filedOn !== undefined;
            if (!needsCivics || env.prepareCivics === undefined) return go();
            void env
              .prepareCivics(civicsVersionFor(choice.filedOn!, env.boundaryDate))
              .catch(() => {})
              .then(go);
          }}
        />
      );

    case "n400_interview": {
      const profile = env.content.profiles.find((p) => p.id === state.setup?.profileId);
      if (profile === undefined) return null;
      return (
        <N400Screen
          coach={n400Coach}
          coachTransport={coachTransport}
          coachEntry={coachEntry}
          profile={profile}
          answers={state.n400Answers}
          total={env.content.n400Questions.length + (ownName === undefined ? 0 : 1)}
          {...(ownName === undefined ? {} : { ownName })}
          onAnswer={(prompt, transcript) =>
            dispatch({ type: "answerN400", questionId: prompt.id, questionText: prompt.text, transcript, at: now() })
          }
          nextIsReport={state.mode !== "full"}
          nextIsCivics={state.mode === "full" && !sessionParts(state).includes("reading")}
          onFinish={() => dispatch({ type: "finishN400", at: now() })}
        />
      );
    }

    case "reading":
    case "writing": {
      const kind = state.phase;
      return (
        <EnglishScreen
          key={kind}
          progress={engine.englishProgress(state, kind)}
          matchOptions={engine.matchOptions(kind)}
          nextIsReport={state.mode !== "full"}
          onSubmit={(transcript, input, alternatives, assisted) =>
            dispatch({
              type: kind === "reading" ? "submitReading" : "submitWriting",
              transcript,
              ...(alternatives === undefined ? {} : { alternatives }),
              ...(kind === "writing" && assisted === true ? { assisted: true } : {}),
              input,
              at: now(),
            })
          }
          onContinue={() => dispatch({ type: "continue", at: now() })}
          onRetry={() => dispatch({ type: "retryEnglish" })}
        />
      );
    }

    case "civics":
      return (
        <CivicsScreen
          progress={engine.civicsProgress(state)}
          version={state.setup?.version ?? "2008"}
          onSubmit={(response, input, alternatives) =>
            dispatch({ type: "submitCivics", response, ...(alternatives === undefined ? {} : { alternatives }), input, at: now() })
          }
          onContinue={() => dispatch({ type: "continue", at: now() })}
          onRestart={restart}
          {...(state.setup?.exception === "65/20" && engine.civicsRulesFor(state) !== null
            ? { special: engine.civicsRulesFor(state)! }
            : {})}
          exempt={state.setup !== null && englishExempt(state.setup.exception)}
        />
      );

    case "report": {
      // Review rows show the question's thumbnail: the picture of the question with that English text.
      const version = state.setup?.version ?? null;
      const loaded = version === null ? null : env.answerKey(version);
      const byText = new Map<string, string>();
      if (loaded !== null && loaded.status === "ready") for (const entry of loaded.key.values()) byText.set(entry.questionText, entry.id);
      // A question to review opens in Study (Detail), on the version of this practice.
      const openQuestion =
        version === null || onStudyAt === undefined
          ? undefined
          : (text: string) => {
              const id = byText.get(text);
              return id === undefined ? undefined : () => onStudyAt({ version, questionId: id });
            };
      const pictureForText = (text: string) => {
        const id = byText.get(text);
        return id === undefined ? null : pictureForQuestion(id);
      };
      if (state.partReport !== null)
        return <PartReportScreen report={state.partReport} onHome={restart} pictureForText={pictureForText} {...(openQuestion === undefined ? {} : { openQuestion })} />;
      const session = engine.buildSession(state);
      if (session === null) return null;
      return (
        <ReportPage
          session={session}
          restart={restart}
          exception={state.setup?.exception ?? "none"}
          pictureForText={pictureForText}
          {...(openQuestion === undefined ? {} : { openQuestion })}
        />
      );
    }
  }
}


/** The full report with the N-400 note and a way back. Focus starts on the report heading. */
function ReportPage({
  session,
  restart,
  exception,
  pictureForText,
  openQuestion,
}: {
  session: InterviewSession;
  restart: () => void;
  exception: AgeException;
  pictureForText: (questionText: string) => PictureEntry | null;
  openQuestion?: (questionText: string) => (() => void) | undefined;
}) {
  const t = useT();
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    container.current?.querySelector<HTMLElement>("h1")?.focus();
  }, []);
  return (
    <div className="screen" ref={container}>
      <ReportScreen session={session} pictureForText={pictureForText} {...(openQuestion === undefined ? {} : { openQuestion })} />
      {/* The choice made on Home or in setup, by name: "Practice as 55/15". */}
      {exception !== "none" && <p className="progress-line report__exception">{t("report.exception", { exception })}</p>}
      <p className="note"><LegalText messageKey="report.n400Note" /></p>
      {/* 50/20, 55/15 and 65/20 have no reading and writing: say why, with the USCIS source. */}
      {englishExempt(exception) && <SpecialLanguageLine />}
      <div className="action-bar">
        <button type="button" className="btn btn--primary" onClick={restart}>
          {t("report.again")}
        </button>
      </div>
    </div>
  );
}
