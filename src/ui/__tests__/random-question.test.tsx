// @vitest-environment jsdom
/**
 * The Home random-question tile (pass 1c): "See the answers" and "Next question", both secondary.
 * "Next question" shows another question with a picture (never the same one twice in a row), hides
 * the answers again, moves focus to the new question (announced politely), and does not touch the
 * practice: no seed is used.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, waitFor, within } from "@testing-library/react";
import { ENGLISH_MESSAGES as EN } from "../../i18n";
import { AppProviders } from "../AppProviders";
import { PracticeApp } from "../PracticeApp";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 500 })));
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  vi.stubGlobal("speechSynthesis", { cancel() {}, speak() {}, pause() {}, resume() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {} });
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
  Element.prototype.scrollIntoView = () => {};
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const tile = () => document.querySelector<HTMLElement>(".home-tile--random")!;
const questionText = () => tile().querySelector<HTMLElement>(".home-tile__question")!;

describe("the random question tile", () => {
  it("Next question shows a different question with its picture, collapses the answers, and moves focus to it", async () => {
    const seed = vi.fn(() => 7);
    render(
      <AppProviders>
        <PracticeApp now={() => "2026-11-28T10:00:00.000Z"} seed={seed} />
      </AppProviders>
    );
    await waitFor(() => expect(document.querySelector(".home-tile--random")).not.toBeNull());
    const t = within(tile());
    const see = t.getByRole("button", { name: EN["study.mode.see"] });
    const next = t.getByRole("button", { name: EN["civics.next"] });
    // Both secondary; the tile adds no primary button.
    for (const b of [see, next]) expect(b.className).toContain("btn--secondary");
    expect(tile().querySelectorAll(".btn--primary")).toHaveLength(0);
    expect(questionText().getAttribute("aria-live")).toBe("polite");
    expect(questionText().getAttribute("tabindex")).toBe("-1");

    for (let round = 0; round < 5; round++) {
      // Open the answers, then ask for another question.
      fireEvent.click(t.getByRole("button", { name: EN["study.mode.see"] }));
      expect(t.getByRole("button", { name: EN["study.mode.see"] }).getAttribute("aria-expanded")).toBe("true");
      expect(tile().querySelector(".home-tile__answers")).not.toBeNull();
      const before = questionText().textContent;
      fireEvent.click(t.getByRole("button", { name: EN["civics.next"] }));
      await waitFor(() => expect(questionText().textContent).not.toBe(before));
      // The answers are hidden again, the new question has its picture, focus is on the question.
      // (Some questions share a picture, so the file itself may stay the same.)
      expect(tile().querySelector(".home-tile__answers")).toBeNull();
      expect(t.getByRole("button", { name: EN["study.mode.see"] }).getAttribute("aria-expanded")).toBe("false");
      expect(tile().querySelector("img")!.getAttribute("src")).toMatch(/^\/images\//);
      expect(document.activeElement).toBe(questionText());
    }
    // The tile never used the practice's seed.
    expect(seed).not.toHaveBeenCalled();
  });
});
