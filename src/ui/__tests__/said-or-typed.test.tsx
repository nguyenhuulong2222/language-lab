/**
 * "You said" only for a spoken answer, "You typed" for a typed one: the civics result, Study's
 * "Test myself" result and the part report's reading rows use the same input-mode signal as the
 * reading and writing compare screens ("What we heard" / "What you typed").
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { loadAnswerKey } from "../../engine/civics-answer-key";
import { createDefaultPracticeEnv, createPracticeEngine, type AnswerKeyResult, type InputMode, type PracticeState } from "../../engine/practice-flow";
import type { CivicsTestVersion } from "../../engine/version-selector";
import { ENGLISH_MESSAGES as EN } from "../../i18n";
import { I18nProvider } from "../../i18n/react";
import { CivicsScreen } from "../screens/CivicsScreen";
import { PartReportScreen } from "../screens/PartReportScreen";
import studyScreenSource from "../screens/StudyScreen.tsx?raw";

const AT = "2026-11-29T10:00:00.000Z";
function quiet(version: CivicsTestVersion): AnswerKeyResult {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    return { status: "ready", key: loadAnswerKey(version, { production: false }) };
  } finally {
    warn.mockRestore();
  }
}
const keys = { "2008": quiet("2008"), "2025": quiet("2025") };
const base = createDefaultPracticeEnv();
const engine = createPracticeEngine({ ...base, answerKey: (v) => keys[v] });
const profile = base.content.profiles[0]!.id;
const noop = () => {};
const SAID = EN["civics.youSaid"].replace("{text}", "");
const TYPED = EN["civics.youTyped"].replace("{text}", "");

function civicsResult(input: InputMode): string {
  let s = engine.reduce(engine.initial(), { type: "choose", mode: "civics", seed: 5, at: AT });
  s = engine.reduce(s, { type: "start", profileId: profile, filedOn: "before", seed: 5, at: AT });
  s = engine.reduce(s, { type: "submitCivics", response: "the Constitution", input, at: AT });
  const progress = engine.civicsProgress(s);
  return renderToString(
    <I18nProvider language="en">
      <CivicsScreen progress={progress} version="2008" onSubmit={noop} onContinue={noop} onRestart={noop} showFeedbackInitially pictureFor={() => null} illustrationFor={() => null} />
    </I18nProvider>
  );
}

describe("the civics result", () => {
  it("a typed answer shows 'You typed:', never 'You said:'", () => {
    const html = civicsResult("typed");
    expect(html).toContain(TYPED);
    expect(html).not.toContain(SAID);
    expect(html).toContain(EN["compare.honest.typed"]);
  });
  it("a spoken answer shows 'You said:', never 'You typed:'", () => {
    const html = civicsResult("voice");
    expect(html).toContain(SAID);
    expect(html).not.toContain(TYPED);
    expect(html).toContain(EN["compare.honest.heard"]);
  });
});

describe("Study's Test myself result", () => {
  it("chooses the line by the input mode (source check: voice -> youSaid, else youTyped)", () => {
    expect(studyScreenSource).toContain('checked.input === "voice" ? "civics.youSaid" : "civics.youTyped"');
  });
});

describe("the reading part report", () => {
  it("labels each row by how it was given: 'You typed' or 'You said'", () => {
    let s: PracticeState = engine.reduce(engine.initial(), { type: "choose", mode: "reading", seed: 3, at: AT });
    s = engine.reduce(s, { type: "start", seed: 3, at: AT });
    // Wrong on purpose, so every sentence is asked: the first typed, the others spoken.
    const inputs: InputMode[] = [];
    for (let guard = 0; guard < 10 && s.phase !== "report"; guard++) {
      const input: InputMode = inputs.length === 0 ? "typed" : "voice";
      const before = s.reading.length;
      s = engine.reduce(s, { type: "submitReading", transcript: "zebra moon", input, at: AT });
      if (s.reading.length > before) inputs.push(input);
      s = engine.reduce(s, { type: "continue", at: AT });
    }
    expect(s.phase).toBe("report");
    const report = s.partReport!;
    expect(report.part).toBe("reading");
    if (report.part !== "reading") return;
    expect(report.items.map((i) => i.input)).toEqual(inputs);
    expect(inputs).toContain("typed");
    expect(inputs).toContain("voice");
    const html = renderToString(
      <I18nProvider language="en">
        <PartReportScreen report={report} onHome={noop} />
      </I18nProvider>
    );
    const labels = [...html.matchAll(/<p class="progress-line">(You said|You typed)<\/p>/g)].map((m) => m[1]);
    expect(labels).toEqual(inputs.map((i) => (i === "voice" ? EN["partReport.said"] : EN["partReport.typed"])));
  });
});
