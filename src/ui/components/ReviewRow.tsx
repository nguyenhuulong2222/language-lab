/**
 * One "question to review" row: the question's thumbnail when it has a picture (decorative, the
 * English question is beside it), a neutral review marker when it does not.
 */
import type { PictureEntry } from "../../engine/question-images";
import { ReviewIcon } from "./icons";
import { QuestionThumb } from "./QuestionPicture";

export function ReviewRow({ text, picture }: { text: string; picture: PictureEntry | null }) {
  return (
    <li className="review-row">
      {picture !== null ? <QuestionThumb picture={picture} /> : <ReviewIcon className="review-row__icon" />}
      <span className="review-row__text">{text}</span>
    </li>
  );
}
