/**
 * The questions the Home random-question tile may pick: static questions with a picture (a federal
 * picture or a reviewed diagram), each with its official number. Never a NUMBER question: its
 * picture is a diagram that states the answer (27 amendments, 6 years...), and on this tile the
 * answers stay hidden until the learner asks for them.
 */
import type { CivicsAnswerEntry } from "../engine/civics-answer-key";
import { QUESTION_CLASSES } from "../engine/illustrations";
import { pictureForQuestion, type PictureEntry } from "../engine/question-images";
import { officialNumber } from "./question-number";

export interface RandomTileCandidate {
  entry: CivicsAnswerEntry;
  number: number;
  picture: PictureEntry;
}

export function randomTileCandidates(
  questions: readonly CivicsAnswerEntry[],
  pictureFor: (questionId: string) => PictureEntry | null = pictureForQuestion,
  classes: Readonly<Record<string, string>> = QUESTION_CLASSES.classes
): RandomTileCandidate[] {
  return questions.flatMap((entry, i) => {
    if (classes[entry.id] === "NUMBER") return [];
    const picture = pictureFor(entry.id);
    return picture === null ? [] : [{ entry, number: officialNumber(entry.id) ?? i + 1, picture }];
  });
}
