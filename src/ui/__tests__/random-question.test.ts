/**
 * The Home random-question tile never picks a question whose picture is a NUMBER diagram: the
 * diagram states the answer (27 amendments, 6 years...), and the tile keeps the answers hidden until
 * the learner asks. The real answer key, classes and pictures.
 */
import { describe, expect, it } from "vitest";
import { loadAnswerKey } from "../../engine/civics-answer-key";
import { QUESTION_CLASSES } from "../../engine/illustrations";
import { pictureForQuestion, PICTURE_MANIFEST } from "../../engine/question-images";
import { randomTileCandidates } from "../random-question";
import { studyQuestions } from "../screens/StudyScreen";
import practiceAppSource from "../PracticeApp.tsx?raw";

const questions = studyQuestions(loadAnswerKey("2025", { production: false }));
const numberIds = Object.entries(QUESTION_CLASSES.classes)
  .filter(([id, cls]) => cls === "NUMBER" && id.startsWith("2025-"))
  .map(([id]) => id);

describe("the Home random-question tile", () => {
  it("never offers a NUMBER question, though those now have a reviewed diagram", () => {
    expect(numberIds).toHaveLength(10);
    // The diagrams are approved, so without the rule these questions would be offered.
    for (const id of numberIds) expect(pictureForQuestion(id)?.kind, id).toBe("diagram");
    const offered = new Set(randomTileCandidates(questions).map((c) => c.entry.id));
    for (const id of numberIds) expect(offered.has(id), id).toBe(false);
  });
  it("still offers questions with a federal picture, with their official number", () => {
    const candidates = randomTileCandidates(questions);
    expect(candidates.length).toBeGreaterThan(50);
    expect(candidates.every((c) => c.picture !== null)).toBe(true);
    const signing = candidates.find((c) => c.entry.id === "2025-043")!;
    expect(signing.number).toBe(43);
    expect(PICTURE_MANIFEST.images.some((p) => p.id === signing.picture.id)).toBe(true);
  });
  it("leaves out a NUMBER question even when its picture is not a diagram", () => {
    const photo = PICTURE_MANIFEST.images[0]!;
    const offered = randomTileCandidates(questions, () => photo).map((c) => c.entry.id);
    for (const id of numberIds) expect(offered).not.toContain(id);
  });
  it("is the list the tile picks from (source check)", () => {
    expect(practiceAppSource).toContain("randomTileCandidates(questions)");
  });
});
