// @vitest-environment jsdom
/**
 * The Study library and Detail (design docs/design/study-library-2026-11-28/): card variants, paging
 * by 24, filters, search, "Go to question number", Back to the same filter and scroll, Previous and
 * Next following the filter, "Test myself" (graded by the real civics grader), focus, history, and
 * the report's "questions to review" opening a question. The real engine and data; nothing is
 * fetched or stored.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { loadAnswerKey } from "../../engine/civics-answer-key";
import { ILLUSTRATIONS, type IllustrationEntry } from "../../engine/illustrations";
import { PICTURE_MANIFEST, pictureForQuestion, type PictureEntry } from "../../engine/question-images";
import { designatedQuestionIds } from "../../engine/special-consideration";
import { ENGLISH_MESSAGES as EN } from "../../i18n";
import { I18nProvider } from "../../i18n/react";
import { AppProviders } from "../AppProviders";
import { PracticeApp } from "../PracticeApp";
import { PartReportScreen } from "../screens/PartReportScreen";
import { cardKinds, gridColumns, PAGE_SIZE, type LibraryItem } from "../screens/StudyLibrary";
import { findQuestions, libraryItems, questionIndexFor, searchable, StudyScreen, studyQuestions } from "../screens/StudyScreen";
import { officialNumber } from "../question-number";
import { SettingsProvider } from "../settings";

const key2008 = loadAnswerKey("2008", { production: false });
const key2025 = loadAnswerKey("2025", { production: false });
const static2008 = studyQuestions(key2008);
const static2025 = studyQuestions(key2025);
const special2025 = static2025.filter((e) => designatedQuestionIds("2025").includes(e.id));
const KEYS = { "2008": { status: "ready" as const, key: key2008 }, "2025": { status: "ready" as const, key: key2025 } };
const PHOTO: PictureEntry = PICTURE_MANIFEST.images[0]!;
const AI: IllustrationEntry = { ...(ILLUSTRATIONS.images.find((e) => e.source === "ai") ?? ILLUSTRATIONS.images[0]!), reviewed: true };
const UNREVIEWED_AI: IllustrationEntry = { ...AI, reviewed: false, caption: "Unreviewed caption for the test" };

let fetchSpy: ReturnType<typeof vi.fn>;
let scrollTo: ReturnType<typeof vi.fn>;
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  fetchSpy = vi.fn(async () => new Response("{}", { status: 500 }));
  scrollTo = vi.fn();
  vi.stubGlobal("fetch", fetchSpy);
  vi.stubGlobal("scrollTo", scrollTo);
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  vi.stubGlobal("speechSynthesis", { cancel() {}, speak() {}, pause() {}, resume() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {} });
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
  Element.prototype.scrollIntoView = () => {};
  vi.spyOn(console, "warn").mockImplementation(() => {});
  window.history.replaceState(null, "");
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.documentElement.classList.remove("ll-picture-open");
});

const button = (text: string) => screen.getAllByRole("button", { name: (n) => n === text || n.startsWith(text) }).at(-1)!;
const findButton = async (text: string) => (await screen.findAllByRole("button", { name: (n) => n === text || n.startsWith(text) }, { timeout: 4000 })).at(-1)!;
const prompt = () => document.querySelector<HTMLElement>("main .prompt")!.textContent!.trim();
const cards = () => [...document.querySelectorAll<HTMLButtonElement>(".study-card")];
const chip = (name: string) => screen.getByRole("button", { name: (n) => n.includes(name) });
/** Filled buttons in the page, outside a closed dialog. */
const primaries = () => [...document.querySelectorAll(".btn--primary")].filter((el) => el.closest("dialog:not([open])") === null);
/** Wait until no history entry of an open question or picture is left above the section entry. */
const settle = () =>
  waitFor(() => {
    const state = window.history.state as Record<string, unknown> | null;
    expect(state?.["languageLabPicture"]).toBeUndefined();
  });

/** The whole app, in Study on a version. */
async function study(version: "2008" | "2025" = "2008") {
  render(
    <AppProviders>
      <PracticeApp now={() => "2026-11-28T10:00:00.000Z"} seed={() => 7} />
    </AppProviders>
  );
  fireEvent.click(button(EN["home.study.title"]));
  fireEvent.click(await findButton(EN[version === "2008" ? "study.version.2008" : "study.version.2025"]));
  await waitFor(() => expect(cards().length).toBeGreaterThan(0));
}

/** StudyScreen alone, with its own picture and illustration lookups. */
function library(props: { pictureFor?: (id: string) => PictureEntry | null; illustrationFor?: (id: string) => IllustrationEntry | null; version?: "2008" | "2025" } = {}): void {
  const wrap = (node: ReactNode) => (
    <SettingsProvider initialLanguage="en">
      <I18nProvider language="en">{node}</I18nProvider>
    </SettingsProvider>
  );
  render(
    wrap(
      <StudyScreen
        answerKey={(v) => KEYS[v]}
        onHome={() => {}}
        initialVersion={props.version ?? "2008"}
        designated={designatedQuestionIds}
        pictureFor={props.pictureFor ?? (() => null)}
        illustrationFor={props.illustrationFor ?? (() => null)}
      />
    )
  );
}

describe("helpers", () => {
  it("search is case and accent insensitive; numbers are whole numbers from 1 to N", () => {
    expect(searchable("  Constitución  ÉTAT ")).toBe("constitucion etat");
    expect(findQuestions(static2008, "SUPREME").map((r) => r.entry.id)).toContain("2008-001");
    expect(questionIndexFor("12", 90)).toBe(11);
    for (const bad of ["0", "91", "-1", "1.5", "abc", "", "1e2"]) expect(questionIndexFor(bad, 90), bad).toBeNull();
  });

  /** Lay the cards out as the grid does (in order, no dense packing); the filled cells of each row. */
  function layout(kinds: readonly string[], columns: number): number[] {
    const tall = columns >= 4 ? 2 : 1;
    const taken = new Set<string>();
    let row = 0;
    let col = 0;
    for (const kind of kinds) {
      while (taken.has(`${row},${col}`)) {
        col++;
        if (col >= columns) {
          col = 0;
          row++;
        }
      }
      const w = kind === "feature" ? 2 : 1;
      const h = kind === "feature" ? tall : 1;
      expect(col + w, "a card does not run past the last column").toBeLessThanOrEqual(columns);
      for (let dr = 0; dr < h; dr++) for (let dc = 0; dc < w; dc++) taken.add(`${row + dr},${col + dc}`);
      col += w;
      if (col >= columns) {
        col = 0;
        row++;
      }
    }
    const rows: number[] = [];
    for (const cell of taken) {
      const r = Number(cell.split(",")[0]);
      rows[r] = (rows[r] ?? 0) + 1;
    }
    return rows;
  }
  /** Question lists with pictures in different places (some with none at all). */
  const patterns: Array<(i: number) => boolean> = [
    () => true,
    (i) => i % 3 !== 2,
    (i) => i % 2 === 1,
    (i) => i % 5 === 0,
    (i) => i > 3,
    () => false,
  ];
  const listOf = (hasPicture: (i: number) => boolean, length: number): LibraryItem[] =>
    static2025.slice(0, length).map((entry, i) => ({ entry, number: i + 1, picture: hasPicture(i) ? PHOTO : null, star: false }));

  it("a feature card starts in the first column; at 2 and 4 columns no cell is left empty before the last row", () => {
    for (const columns of [2, 4]) {
      for (const [p, hasPicture] of patterns.entries()) {
        for (const length of [1, 5, 9, 24, 48, 120]) {
          const items = listOf(hasPicture, length);
          const kinds = cardKinds(items, columns);
          const rows = layout(kinds, columns);
          rows.slice(0, -1).forEach((filled, r) => expect(filled, `${columns} columns, pattern ${p}, ${length} cards, row ${r}`).toBe(columns));
          // Number order: a card is never placed before an earlier one (no dense packing is used).
          items.forEach((item, i) => expect(kinds[i] === "plain").toBe(item.picture === null));
        }
      }
    }
  });

  it("the 1st, 8th, 15th... picture card asks for a feature card; one that cannot start a row gives way to the next", () => {
    // Every card has a picture: the 1st is a feature card; with 2 columns the 8th starts a row too.
    const all = cardKinds(listOf(() => true, 24), 2);
    expect(all[0]).toBe("feature");
    expect(all.filter((k) => k === "feature").length).toBeGreaterThanOrEqual(3);
    // The first picture is card 2, which would start in the second column: card 3 (first column) takes it.
    const second = cardKinds(listOf((i) => i >= 1, 10), 2);
    expect(second[1]).toBe("picture");
    expect(second[2]).toBe("feature");
    // Four columns: a feature card needs four more cards beside it, so none in a list of four.
    expect(cardKinds(listOf(() => true, 4), 4)).not.toContain("feature");
    expect(cardKinds(listOf(() => true, 5), 4)[0]).toBe("feature");
  });

  it("one column (320px with extra large text): no feature cards", () => {
    for (const hasPicture of patterns) expect(cardKinds(listOf(hasPicture, 30), 1)).not.toContain("feature");
    expect(gridColumns((q) => q === "(max-width: 360px)", false)).toBe(1);
    expect(gridColumns((q) => q === "(max-width: 480px)", true)).toBe(1);
    expect(gridColumns((q) => q === "(max-width: 480px)", false)).toBe(2);
    expect(gridColumns((q) => q === "(min-width: 720px)", true)).toBe(4);
    expect(gridColumns(() => false, false)).toBe(2);
  });

  it("filters: all, with pictures, 65/20; the search applies on top", () => {
    const all: LibraryItem[] = static2025.map((entry, i) => ({ entry, number: i + 1, picture: pictureForQuestion(entry.id), star: designatedQuestionIds("2025").includes(entry.id) }));
    expect(libraryItems(all, "all", "")).toHaveLength(all.length);
    expect(libraryItems(all, "pictures", "").every((i) => i.picture !== null)).toBe(true);
    expect(libraryItems(all, "star", "").map((i) => i.entry.id)).toEqual(special2025.map((e) => e.id));
    expect(libraryItems(all, "all", "SENATOR").every((i) => searchable(i.entry.questionText).includes("senator"))).toBe(true);
  });
});

describe("official numbers", () => {
  it("a question's number comes from its id", () => {
    expect(officialNumber("2025-024")).toBe(24);
    expect(officialNumber("2008-005")).toBe(5);
    expect(officialNumber("2025-128")).toBe(128);
    for (const bad of ["x", "2025-", "2025-000", "24"]) expect(officialNumber(bad), bad).toBeNull();
    expect(findQuestions(static2025, "").find((r) => r.entry.id === "2025-024")!.number).toBe(24);
  });
  it("card 24 shows 24 and the 2025-024 question, though 23 is left out", async () => {
    await study("2025");
    expect(key2025.get("2025-023")!.answerType).not.toBe("static");
    const card = cards().find((c) => c.getAttribute("aria-label") === `Question 24: ${key2025.get("2025-024")!.questionText}`)!;
    expect(card).toBeTruthy();
    expect(card.querySelector(".study-card__badge, .study-card__number")!.textContent).toBe("24");
    expect(cards().some((c) => c.getAttribute("aria-label")!.startsWith("Question 23:"))).toBe(false);
    // The search results keep the official number too.
    fireEvent.change(screen.getByLabelText(EN["study.list.search"]), { target: { value: key2025.get("2025-024")!.questionText } });
    expect(cards()[0]!.getAttribute("aria-label")!.startsWith("Question 24:")).toBe(true);
  });
  it("Go to 23 explains why it is not here; Go to 24 opens 2025-024, '24 / 128'; Next from 22 is 24", async () => {
    await study("2025");
    const box = screen.getByLabelText(EN["study.go.label"]) as HTMLInputElement;
    fireEvent.change(box, { target: { value: "23" } });
    fireEvent.submit(box.closest("form")!);
    const message = document.getElementById(box.getAttribute("aria-describedby")!)!;
    expect(message.textContent).toContain(`of the ${key2025.size} questions have answers that change`);
    expect(box.getAttribute("aria-invalid")).toBe("false");
    expect(document.querySelector(".study-detail")).toBeNull();
    fireEvent.change(box, { target: { value: "24" } });
    fireEvent.submit(box.closest("form")!);
    expect(prompt()).toBe(key2025.get("2025-024")!.questionText);
    expect(screen.getByText(`24 / ${key2025.size}`)).toBeTruthy();
    expect(screen.getByText(EN["n400.number"].replace("{current}", "24"))).toBeTruthy();
    // Previous follows the list: 24 back to 22 (23 is not shown).
    fireEvent.click(screen.getByRole("button", { name: EN["study.prev"] }));
    expect(prompt()).toBe(key2025.get("2025-022")!.questionText);
    fireEvent.click(button(EN["civics.next"]));
    expect(prompt()).toBe(key2025.get("2025-024")!.questionText);
  });
});
describe("counts match", () => {
  it("the Home Study tile shows the number of questions Study shows (not the full bank)", async () => {
    render(
      <AppProviders>
        <PracticeApp now={() => "2026-11-28T10:00:00.000Z"} seed={() => 7} />
      </AppProviders>
    );
    await waitFor(() => expect(document.querySelector(".home-tile--bank .action-card__figure")?.textContent).toBe(String(static2025.length)));
    expect(static2025.length).toBeLessThan(key2025.size);
  });

  it("the library says how many questions are left out and why; hidden with the 65/20 filter", async () => {
    await study("2025");
    const leftOut = key2025.size - static2025.length;
    const line = () => document.querySelector(".study-lib__left-out");
    expect(line()!.textContent).toContain(`${leftOut} of the ${key2025.size} questions have answers that change`);
    fireEvent.click(chip(EN["home.tile.star"]));
    expect(line()).toBeNull();
    // The 65/20 note says it for the starred questions, once.
    expect(document.body.textContent!.split("questions have answers that change").length - 1).toBe(1);
  });
});

describe("the library", () => {
  it("shows the hero, the chips and one primary button; cards are named 'Question n: text'", async () => {
    await study("2008");
    expect(document.querySelector(".study-lib__title")!.textContent).toBe(`${static2008.length} questions`);
    expect(chip(EN["study.lib.filter.all"].replace("{count}", String(static2008.length))).getAttribute("aria-pressed")).toBe("true");
    expect(primaries().map((b) => b.textContent)).toEqual([EN["study.lib.start"]]);
    expect(cards()[0]!.getAttribute("aria-label")).toBe(`Question 1: ${static2008[0]!.questionText}`);
    // The pictures in the cards are decorative: the card's name is the question.
    for (const img of document.querySelectorAll(".study-card img")) {
      expect(img.getAttribute("alt")).toBe("");
      expect(img.getAttribute("loading")).toBe("lazy");
      expect(img.getAttribute("decoding")).toBe("async");
      expect(img.getAttribute("width")).toMatch(/^\d+$/);
    }
  });

  it("card variants: picture, feature, and no-picture", () => {
    const withPicture = new Set(["2008-001", "2008-003", "2008-004"]);
    library({ pictureFor: (id) => (withPicture.has(id) ? PHOTO : null) });
    const byNumber = (n: number) => cards().find((c) => c.getAttribute("aria-label")!.startsWith(`Question ${n}:`))!;
    expect(byNumber(1).className).toContain("study-card--feature");
    expect(byNumber(3).className).toContain("study-card--picture");
    expect(byNumber(4).className).toContain("study-card--picture");
    for (const n of [2, 5, 6]) {
      expect(byNumber(n).className, `card ${n}`).toContain("study-card--plain");
      expect(byNumber(n).querySelector("img"), `card ${n}`).toBeNull();
    }
    // The tints take turns on the cards with no picture.
    expect(byNumber(2).className).toContain("study-card--blue");
    expect(byNumber(5).className).toContain("study-card--orange");
  });
  it("a reviewed AI illustration is a picture card (never a feature card) with its visible label", () => {
    const drawn = new Set(["2008-001", "2008-002"]);
    library({ pictureFor: (id) => (id === "2008-003" ? PHOTO : null), illustrationFor: (id) => (drawn.has(id) ? AI : null) });
    const byNumber = (n: number) => cards().find((c) => c.getAttribute("aria-label")!.startsWith(`Question ${n}:`))!;
    for (const n of [1, 2]) {
      const card = byNumber(n);
      expect(card.className, `card ${n}`).toContain("study-card--picture");
      expect(card.querySelector("img")!.getAttribute("src")).toContain(AI.file);
      expect(card.querySelector("img")!.getAttribute("alt")).toBe("");
      const label = card.querySelector(".illustration-chip")!;
      expect(label.textContent).toBe(EN["illustration.label"]);
      expect(card.getAttribute("aria-describedby")).toBe(label.id);
    }
    // The first federal picture (card 3, first column) is the feature card; illustrations never are.
    expect(byNumber(3).className).toContain("study-card--feature");
    expect(byNumber(4).className).toContain("study-card--plain");
    // "With pictures" keeps the illustrated questions.
    fireEvent.click(chip(EN["study.lib.filter.pictures"]));
    expect(cards().map((c) => c.getAttribute("aria-label")!.split(":")[0])).toEqual(["Question 1", "Question 2", "Question 3"]);
  });
  it("an unreviewed AI illustration stays a plain card, with no picture and no label", () => {
    library({ illustrationFor: () => UNREVIEWED_AI });
    expect(document.querySelectorAll(".study-card--picture, .study-card--feature")).toHaveLength(0);
    expect(document.querySelector(".study-card img")).toBeNull();
    expect(document.querySelector(".illustration-chip")).toBeNull();
    fireEvent.click(chip(EN["study.lib.filter.pictures"]));
    expect(cards()).toHaveLength(0);
  });

  it("shows 24 cards, then 'Show more questions' adds 24 at a time", async () => {
    await study("2025");
    expect(cards()).toHaveLength(PAGE_SIZE);
    fireEvent.click(button(EN["study.lib.more"]));
    expect(cards()).toHaveLength(PAGE_SIZE * 2);
    while (screen.queryAllByRole("button", { name: EN["study.lib.more"] }).length > 0) fireEvent.click(button(EN["study.lib.more"]));
    expect(cards()).toHaveLength(static2025.length);
  });

  it("filters (one chip pressed at a time), the search, and the empty result", async () => {
    await study("2025");
    fireEvent.click(chip(EN["study.lib.filter.pictures"]));
    expect(chip(EN["study.lib.filter.pictures"]).getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelectorAll(".study-card--plain")).toHaveLength(0);
    fireEvent.click(chip(EN["home.tile.star"]));
    expect(chip(EN["study.lib.filter.pictures"]).getAttribute("aria-pressed")).toBe("false");
    expect(cards()).toHaveLength(special2025.length);
    fireEvent.change(screen.getByLabelText(EN["study.list.search"]), { target: { value: "zzzz" } });
    expect(cards()).toHaveLength(0);
    expect(screen.getByText(EN["study.list.none"])).toBeTruthy();
    expect(primaries()).toHaveLength(0);
  });

  it("Go to question number opens that question, and explains a wrong number", async () => {
    await study("2008");
    const box = screen.getByLabelText(EN["study.go.label"]) as HTMLInputElement;
    expect(box.getAttribute("inputmode")).toBe("numeric");
    for (const bad of ["0", String(key2008.size + 1), "abc"]) {
      fireEvent.change(box, { target: { value: bad } });
      fireEvent.submit(box.closest("form")!);
      expect(screen.getByText(EN["study.go.invalid"].replace("{total}", String(key2008.size)), { exact: false })).toBeTruthy();
      expect(box.getAttribute("aria-invalid")).toBe("true");
    }
    fireEvent.change(box, { target: { value: "12" } });
    fireEvent.click(button(EN["study.go.submit"]));
    expect(prompt()).toBe(key2008.get("2008-012")!.questionText);
    expect(screen.getByText(`12 / ${key2008.size}`)).toBeTruthy();
  });
});

describe("a question (Detail)", () => {
  it("Back returns to the library with the same filter, cards and scroll position, and one history entry", async () => {
    await study("2025");
    fireEvent.click(chip(EN["study.lib.filter.pictures"]));
    fireEvent.click(button(EN["study.lib.more"]));
    const shown = cards().length;
    const sectionLength = window.history.length;
    Object.defineProperty(window, "scrollY", { value: 640, configurable: true });
    fireEvent.click(cards()[shown - 1]!);
    expect(window.history.length).toBe(sectionLength + 1);
    expect((window.history.state as Record<string, unknown>)["languageLabStudyDetail"]).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: (n) => n.includes(EN["study.lib.back"].replace("{count}", String(static2025.length))) }));
    await waitFor(() => expect(cards().length).toBe(shown));
    expect(chip(EN["study.lib.filter.pictures"]).getAttribute("aria-pressed")).toBe("true");
    expect(scrollTo).toHaveBeenCalledWith(0, 640);
    // Focus is back on the card that was opened.
    expect(document.activeElement).toBe(cards()[shown - 1]);
    // The browser's Back does the same.
    fireEvent.click(cards()[0]!);
    window.history.back();
    await waitFor(() => expect(cards().length).toBe(shown));
    await settle();
    expect(window.history.length).toBe(sectionLength + 1);
  });

  it("Previous and Next follow the library's filter", async () => {
    await study("2025");
    fireEvent.click(chip(EN["home.tile.star"]));
    fireEvent.click(button(EN["study.lib.start"]));
    expect(prompt()).toBe(special2025[0]!.questionText);
    fireEvent.click(button(EN["civics.next"]));
    expect(prompt()).toBe(special2025[1]!.questionText);
    fireEvent.click(screen.getByRole("button", { name: EN["study.prev"] }));
    expect(prompt()).toBe(special2025[0]!.questionText);
    // At the last question of the filter: Back to home instead of Next.
    for (let i = 1; i < special2025.length; i++) fireEvent.click(button(EN["civics.next"]));
    expect(prompt()).toBe(special2025.at(-1)!.questionText);
    expect(screen.queryAllByRole("button", { name: EN["civics.next"] })).toHaveLength(0);
  });

  it("with a picture: the picture first, focused; without one: no picture band, the question focused", () => {
    library({ pictureFor: (id) => (id === "2008-001" ? PHOTO : null) });
    fireEvent.click(cards()[0]!);
    const hero = document.querySelector<HTMLElement>(".question-hero")!;
    expect(hero).not.toBeNull();
    expect(document.activeElement).toBe(hero);
    expect(hero.textContent).toContain(PHOTO.creator);
    expect(hero.textContent).toContain(PHOTO.rights);
    expect(screen.getByRole("button", { name: EN["picture.zoom.label"] })).toBeTruthy();
    fireEvent.click(button(EN["civics.next"]));
    expect(document.querySelector(".question-hero")).toBeNull();
    expect(document.activeElement).toBe(document.querySelector("main .prompt") ?? document.querySelector(".prompt"));
  });

  it("an AI illustration keeps its visible label in Detail, and is not the picture band", () => {
    library({ illustrationFor: (id) => (id === "2008-001" ? AI : null) });
    fireEvent.click(cards()[0]!);
    expect(document.querySelector(".question-hero")).toBeNull();
    expect(document.body.textContent).toContain(EN["illustration.label"]);
  });

  it("leaving Study from a question leaves no extra history entry", async () => {
    await study("2008");
    fireEvent.click(cards()[1]!);
    fireEvent.click(document.querySelector<HTMLButtonElement>("main .back-home__button")!);
    await waitFor(() => expect(document.querySelector(".screen--home")).not.toBeNull());
    await waitFor(() => {
      const state = window.history.state as Record<string, unknown> | null;
      expect(state?.["languageLabStudyDetail"]).toBeUndefined();
      expect(state?.["languageLabSection"]).toBeUndefined();
    });
  });
});

describe("Test myself", () => {
  async function firstQuestion() {
    await study("2008");
    fireEvent.click(button(EN["study.lib.start"]));
  }

  it("hides the answers and the picture until Check; Correct shows them; Try again hides them again", async () => {
    await firstQuestion();
    expect((screen.getByLabelText(EN["study.mode.see"]) as HTMLInputElement).checked).toBe(true);
    expect(document.querySelector("main .answer-list")).not.toBeNull();
    expect(document.querySelector("main .question-hero")).not.toBeNull();
    expect(primaries()).toHaveLength(1);
    fireEvent.click(screen.getByLabelText(EN["study.mode.test"]));
    expect(prompt()).toBe(static2008[0]!.questionText);
    expect(document.querySelector("main .answer-list")).toBeNull();
    expect(document.querySelector("main .question-hero")).toBeNull();
    expect(primaries().map((b) => b.textContent)).toEqual([EN["study.check"]]);
    fireEvent.change(document.querySelector("textarea")!, { target: { value: "the Constitution" } });
    fireEvent.click(button(EN["study.check"]));
    expect(await screen.findByRole("heading", { name: EN["civics.correct"] })).toBeTruthy();
    expect(document.querySelector("main .panel--correct svg")).not.toBeNull();
    expect(document.querySelector("main .answer-list")!.textContent).toContain("the Constitution");
    expect(document.querySelector("main .question-hero")).not.toBeNull();
    expect(primaries().map((b) => b.textContent)).toEqual([EN["civics.next"]]);
    fireEvent.click(button(EN["study.tryAgain"]));
    expect(document.querySelector("main .answer-list")).toBeNull();
    expect(document.querySelector("main .question-hero")).toBeNull();
    expect(document.querySelector("textarea")!.value).toBe("");
  });

  it("an incorrect answer is Not yet, with the official answers", async () => {
    await firstQuestion();
    fireEvent.click(screen.getByLabelText(EN["study.mode.test"]));
    fireEvent.change(document.querySelector("textarea")!, { target: { value: "the Bill of Rights" } });
    fireEvent.click(button(EN["study.check"]));
    expect(await screen.findByRole("heading", { name: EN["civics.notYet"] })).toBeTruthy();
    expect(document.querySelector("main .panel--wrong svg")).not.toBeNull();
    expect(document.querySelector("main .answer-list")).not.toBeNull();
    fireEvent.click(button(EN["civics.next"]));
    expect(prompt()).toBe(static2008[1]!.questionText);
    expect(document.querySelector("main .answer-list")).toBeNull();
  });

  it("switching the mode keeps the question; nothing is fetched or stored", async () => {
    await study("2008");
    const fetchesBefore = fetchSpy.mock.calls.length;
    fireEvent.change(screen.getByLabelText(EN["study.go.label"]), { target: { value: "21" } });
    fireEvent.click(button(EN["study.go.submit"]));
    fireEvent.click(screen.getByLabelText(EN["study.mode.test"]));
    expect(prompt()).toBe(key2008.get("2008-021")!.questionText);
    fireEvent.change(document.querySelector("textarea")!, { target: { value: "anything" } });
    fireEvent.click(button(EN["study.check"]));
    await screen.findByRole("heading", { name: (n) => n === EN["civics.correct"] || n === EN["civics.notYet"] });
    fireEvent.click(screen.getByLabelText(EN["study.mode.see"]));
    expect(prompt()).toBe(key2008.get("2008-021")!.questionText);
    expect(document.querySelector("main .result-headline")).toBeNull();
    expect(fetchSpy.mock.calls.length).toBe(fetchesBefore);
    expect(localStorage.length + sessionStorage.length).toBe(0);
    expect(document.body.textContent).not.toMatch(/\d+ (of|out of) \d+ correct/i);
  });
});

describe("questions to review in a report", () => {
  it("each question row is a button that opens that question", () => {
    const opened: string[] = [];
    const question = static2025[0]!.questionText;
    render(
      <SettingsProvider initialLanguage="en">
        <I18nProvider language="en">
          <PartReportScreen
            report={{ part: "civics", passed: false, correct: 0, scored: 1, needed: 6, asked: 1, stopReason: "none", reviewItems: [question], unscored: [], exception: "none", generatedAt: "2026-11-28T10:00:00.000Z" } as never}
            onHome={() => {}}
            openQuestion={(text) => (text === question ? () => opened.push(text) : undefined)}
          />
        </I18nProvider>
      </SettingsProvider>
    );
    fireEvent.click(screen.getByRole("button", { name: (n) => n.includes(question) }));
    expect(opened).toEqual([question]);
  });
});
