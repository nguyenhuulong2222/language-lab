/**
 * One "question to review" row: the question's thumbnail when it has a picture (decorative, the
 * English question is beside it), a neutral review marker when it does not. With `onOpen`, the
 * whole row is a button that opens the question in Study.
 */
import type { PictureEntry } from "../../engine/question-images";
import { ReviewIcon } from "./icons";
import { QuestionThumb } from "./QuestionPicture";

export function ReviewRow({ text, picture, onOpen }: { text: string; picture: PictureEntry | null; onOpen?: (() => void) | undefined }) {
  const body = (
    <>
      {picture !== null ? <QuestionThumb picture={picture} /> : <ReviewIcon className="review-row__icon" />}
      <span className="review-row__text">{text}</span>
    </>
  );
  return (
    <li className="review-row">
      {onOpen === undefined ? (
        body
      ) : (
        <button type="button" className="review-row__button" onClick={onOpen}>
          {body}
        </button>
      )}
    </li>
  );
}
