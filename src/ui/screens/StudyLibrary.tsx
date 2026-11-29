/**
 * The Study library: every question of one test as a picture-first grid (design
 * docs/design/study-library-2026-11-28/). A navy hero with the number of questions over the
 * Capitol (a mosaic beside it from 720px), the test switch, search, "Go to question number", the
 * filter chips, the one primary button "Study from question 1", then the cards. A card opens the
 * question (Detail). The first 24 cards are shown, "Show more questions" adds 24.
 *
 * Cards: a picture card (federal picture or diagram, cropped, the number on a white chip); a feature
 * card across two columns (and two rows from 720px); a question whose only picture is a reviewed AI
 * illustration is a picture card too (never a feature card), with the visible "AI-generated
 * illustration" chip on the picture; a question with no picture is a tinted card with its number.
 * Numbers are the official USCIS numbers (2025-024 is 24). The 1st, 8th, 15th... picture card is a feature card only where it starts in the grid's
 * first column and the cells beside it will be filled; otherwise the next picture card is tried. So
 * the cards stay in number order and no cell is left empty (cardKinds follows the grid's placement). Pictures are decorative (alt=""):
 * the card's name is "Question {n}: {question}". Nothing is stored.
 */
import { useEffect, useId, useRef, useState } from "react";
import { useSettings } from "../settings";
import type { CivicsAnswerEntry } from "../../engine/civics-answer-key";
import type { IllustrationEntry } from "../../engine/illustrations";
import type { PictureEntry } from "../../engine/question-images";
import type { CivicsTestVersion } from "../../engine/version-selector";
import { useT } from "../../i18n/react";
import { EnglishNotice } from "../components/EnglishNotice";
import { ReviewIcon, StarIcon } from "../components/icons";
import { LegalText } from "../components/LegalText";
import { IllustrationCover, QuestionCover } from "../components/QuestionPicture";
import { SpecialLanguageLine } from "../components/SpecialConsiderationNote";
import "../components/Screen.css";
import "./StudyLibrary.css";

export type LibraryFilter = "all" | "pictures" | "star";

/** One question in the library. `number`: its official USCIS number (2025-024 is 24). */
export interface LibraryItem {
  entry: CivicsAnswerEntry;
  number: number;
  /** A federal picture or a diagram (never an AI illustration). */
  picture: PictureEntry | null;
  /** A reviewed AI illustration, only when there is no picture; optional in tests. */
  illustration?: IllustrationEntry | null;
  star: boolean;
}

/** "Go to question number": opened, not a question number of this test, or a question Study does not show. */
export type GoToResult = "open" | "invalid" | "dynamic";

/** Cards shown at first, and added by "Show more questions". */
export const PAGE_SIZE = 24;

export type CardKind = "picture" | "feature" | "plain";

/**
 * The kind of each card in a grid of `columns` columns. It follows the grid's own placement (in
 * order, no dense packing): a feature card is 2 columns wide, and 2 rows tall with 4 columns. The
 * 1st, 8th, 15th... picture card asks for a feature card; it gets one only where it starts in the
 * first column and enough cards follow to fill the cells beside it; otherwise the next picture card
 * is tried. One column: no feature cards. An AI illustration card is a picture card, never a feature
 * card, and does not count towards the feature cards.
 */
export function cardKinds(items: readonly LibraryItem[], columns: number): CardKind[] {
  const drawn = (item: LibraryItem) => item.picture === null && (item.illustration ?? null) !== null;
  if (columns < 2) return items.map((item) => (item.picture !== null || drawn(item) ? "picture" : "plain"));
  const tall = columns >= 4 ? 2 : 1;
  const taken = new Set<string>();
  const free = (r: number, c: number) => !taken.has(`${r},${c}`);
  let row = 0;
  let col = 0;
  let pictures = 0;
  let wanted = false;
  return items.map((item, i) => {
    while (!free(row, col)) {
      col++;
      if (col >= columns) {
        col = 0;
        row++;
      }
    }
    let kind: CardKind = item.picture !== null || drawn(item) ? "picture" : "plain";
    if (item.picture !== null) {
      if (pictures % 7 === 0) wanted = true;
      pictures++;
      // The cells beside the feature card, on each of its rows, must be filled by the cards after it.
      const following = items.length - i - 1;
      if (wanted && col === 0 && following >= (columns - 2) * tall) {
        kind = "feature";
        wanted = false;
      }
    }
    const width = kind === "feature" ? 2 : 1;
    const height = kind === "feature" ? tall : 1;
    for (let dr = 0; dr < height; dr++) for (let dc = 0; dc < width; dc++) taken.add(`${row + dr},${col + dc}`);
    col += width;
    if (col >= columns) {
      col = 0;
      row++;
    }
    return kind;
  });
}

/**
 * The columns of the card grid now, by the same rules as StudyLibrary.css: 4 from 720px; 1 at 360px
 * and narrower, and with large or extra large text up to 480px; 2 otherwise.
 */
export function gridColumns(matches: (query: string) => boolean, largeText: boolean): number {
  if (matches("(min-width: 720px)")) return 4;
  if (matches("(max-width: 360px)") || (largeText && matches("(max-width: 480px)"))) return 1;
  return 2;
}

const COLUMN_QUERIES = ["(min-width: 720px)", "(max-width: 360px)", "(max-width: 480px)"];

function useGridColumns(): number {
  const { textSize } = useSettings();
  const largeText = textSize !== "normal";
  const matches = (query: string) => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches;
  const [columns, setColumns] = useState(() => gridColumns(matches, largeText));
  useEffect(() => {
    const update = () => setColumns(gridColumns(matches, largeText));
    update();
    if (typeof window.matchMedia !== "function") return;
    const lists = COLUMN_QUERIES.map((q) => window.matchMedia(q));
    for (const list of lists) list.addEventListener?.("change", update);
    return () => {
      for (const list of lists) list.removeEventListener?.("change", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [largeText]);
  return columns;
}

interface StudyLibraryProps {
  version: CivicsTestVersion;
  onVersion: (version: CivicsTestVersion) => void;
  /** Questions in the whole test. */
  total: number;
  /** The questions after the filter and the search. */
  items: readonly LibraryItem[];
  filter: LibraryFilter;
  onFilter: (filter: LibraryFilter) => void;
  /** The 65/20 questions of this test, when the 65/20 list applies; null hides the chip. */
  starCount: number | null;
  /** The 65/20 filter is on: how many designated questions are left out (answers that change), of how many. */
  special: { leftOut: number; bank: number } | null;
  /** The questions of the whole test that are left out (answers that change), of how many. */
  leftOut: { count: number; bank: number };
  query: string;
  onQuery: (query: string) => void;
  /** Open a question by its official number. */
  onGoTo: (number: number) => GoToResult;
  onOpen: (questionId: string) => void;
  shown: number;
  onMore: () => void;
  backdrop: PictureEntry | null;
  mosaic: readonly PictureEntry[];
  interpreterNote: boolean;
  /** Opened from "Go to #" on Home: the number box takes focus. */
  focusGoTo: boolean;
  /** Back from a question: that card takes focus again. */
  returnTo: string | null;
}

export function StudyLibrary({
  version,
  onVersion,
  total,
  items,
  filter,
  onFilter,
  starCount,
  special,
  leftOut,
  query,
  onQuery,
  onGoTo,
  onOpen,
  shown,
  onMore,
  backdrop,
  mosaic,
  interpreterNote,
  focusGoTo,
  returnTo,
}: StudyLibraryProps) {
  const t = useT();
  const searchId = useId();
  const numberId = useId();
  const messageId = useId();
  const cardIdBase = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const numberBox = useRef<HTMLInputElement>(null);
  const cards = useRef(new Map<string, HTMLButtonElement>());
  const [typed, setTyped] = useState("");
  const [goTo, setGoTo] = useState<GoToResult>("open");
  const invalid = goTo === "invalid";

  // First focus: the number box (from "Go to #"), the card the learner came back from, or the title.
  useEffect(() => {
    if (returnTo !== null) cards.current.get(returnTo)?.focus({ preventScroll: true });
    else if (focusGoTo) numberBox.current?.focus();
    else titleRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns = useGridColumns();
  const visible = items.slice(0, shown);
  const kinds = cardKinds(visible, columns);
  let plain = 0;
  const yearLabel = t("study.lib.version", { year: version });

  return (
    <div className="screen study-lib">
      <section className="study-lib__top">
        <div className="study-lib__hero">
          {backdrop !== null && <QuestionCover picture={backdrop} className="study-lib__backdrop" />}
          <div className="study-lib__switch" role="group" aria-label={t("study.version.legend")}>
            {(["2025", "2008"] as const).map((v) => (
              <button
                key={v}
                type="button"
                className="study-lib__switch-button"
                aria-pressed={version === v}
                aria-label={t(v === "2008" ? "study.version.2008" : "study.version.2025")}
                onClick={() => onVersion(v)}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="study-lib__panel">
            <p className="study-lib__year">{yearLabel}</p>
            <h1 className="study-lib__title" ref={titleRef} tabIndex={-1}>
              {t("study.lib.title", { count: total })}
            </h1>
            <p className="study-lib__lead">{t("study.lib.lead")}</p>
            {/* The questions not listed, and why. With the 65/20 filter the note below says it. */}
            {special === null && leftOut.count > 0 && (
              <p className="study-lib__left-out">
                <LegalText messageKey="study.special.dynamic" params={{ count: leftOut.count, bank: leftOut.bank }} />
              </p>
            )}
          </div>
        </div>
        {mosaic.length >= 5 && (
          <div className="study-lib__mosaic" aria-hidden="true">
            {mosaic.slice(0, 5).map((picture) => (
              <QuestionCover key={picture.id} picture={picture} className="study-lib__mosaic-picture" />
            ))}
          </div>
        )}
      </section>
      <EnglishNotice />
      <div className="study-lib__tools">
        <div className="study-lib__search">
          <label className="field__label" htmlFor={searchId}>
            {t("study.list.search")}
          </label>
          <input
            id={searchId}
            className="field__input study-lib__search-box"
            type="search"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
          />
        </div>
        <form
          className="study-lib__go"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const trimmed = typed.trim();
            const result = /^\d+$/.test(trimmed) ? onGoTo(Number(trimmed)) : "invalid";
            setGoTo(result);
            if (result === "open") setTyped("");
          }}
        >
          <label className="field__label" htmlFor={numberId}>
            {t("study.go.label")}
          </label>
          <div className="study-lib__go-row">
            <input
              ref={numberBox}
              id={numberId}
              className="field__input study-lib__number"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              value={typed}
              aria-invalid={invalid}
              aria-describedby={messageId}
              onChange={(event) => {
                setTyped(event.target.value);
                setGoTo("open");
              }}
            />
            <button type="submit" className="btn btn--secondary">
              {t("study.go.submit")}
            </button>
          </div>
          {/* A number outside 1..bank: try again. A question with answers that change: why it is not here. */}
          <p id={messageId} className={invalid ? "status status--attention" : goTo === "dynamic" ? "note study-lib__go-note" : "ll-sr-only"} role="status">
            {invalid && <ReviewIcon className="icon-inline icon-inline--attention" />}
            {invalid ? ` ${t("study.go.invalid", { total: leftOut.bank })}` : ""}
            {goTo === "dynamic" && <LegalText messageKey="study.special.dynamic" params={{ count: leftOut.count, bank: leftOut.bank }} />}
          </p>
        </form>
      </div>
      {/* One chip pressed at a time (aria-pressed). */}
      <div className="study-lib__chips">
        <button type="button" className="chip" aria-pressed={filter === "all"} onClick={() => onFilter("all")}>
          {t("study.lib.filter.all", { count: total })}
        </button>
        <button type="button" className="chip" aria-pressed={filter === "pictures"} onClick={() => onFilter("pictures")}>
          {t("study.lib.filter.pictures")}
        </button>
        {starCount !== null && (
          <button type="button" className="chip" aria-pressed={filter === "star"} onClick={() => onFilter("star")}>
            <StarIcon className="chip__star" /> {t("home.tile.star")}
          </button>
        )}
      </div>
      {interpreterNote && special === null && (
        <p className="note">
          <LegalText messageKey="study.exempt.note" />
        </p>
      )}
      {special !== null && (
        <>
          {special.leftOut > 0 && (
            <p className="note">
              <LegalText messageKey="study.special.dynamic" params={{ count: special.leftOut, bank: special.bank }} />
            </p>
          )}
          <SpecialLanguageLine />
        </>
      )}
      {items.length > 0 && (
        <button type="button" className="btn btn--primary study-lib__start" onClick={() => onOpen(items[0]!.entry.id)}>
          {t("study.lib.start")}
        </button>
      )}
      {items.length === 0 ? (
        <p className="status" role="status">
          {t("study.list.none")}
        </p>
      ) : (
        <ul className="study-lib__grid">
          {visible.map((item, i) => {
            const kind = kinds[i]!;
            const tint = kind === "plain" ? (plain++ % 2 === 0 ? "blue" : "orange") : null;
            const drawn = item.picture === null ? (item.illustration ?? null) : null;
            const aiLabelId = `${cardIdBase}-${item.entry.id}-ai`;
            return (
              <li key={item.entry.id} className={`study-card-cell study-card-cell--${kind}`}>
                <button
                  type="button"
                  ref={(el) => {
                    if (el === null) cards.current.delete(item.entry.id);
                    else cards.current.set(item.entry.id, el);
                  }}
                  className={`study-card study-card--${kind}${tint === null ? "" : ` study-card--${tint}`}`}
                  aria-label={t("study.lib.cardName", { n: item.number, text: item.entry.questionText })}
                  {...(drawn !== null ? { "aria-describedby": aiLabelId } : {})}
                  onClick={() => onOpen(item.entry.id)}
                >
                  {item.picture !== null ? (
                    <span className="study-card__media" aria-hidden="true">
                      <QuestionCover picture={item.picture} className="study-card__picture" />
                      <span className="study-card__badge">
                        {item.number}
                        {item.star && <StarIcon className="study-card__star" />}
                      </span>
                    </span>
                  ) : drawn !== null ? (
                    <span className="study-card__media" aria-hidden="true">
                      <IllustrationCover illustration={drawn} className="study-card__picture" labelId={aiLabelId} />
                      <span className="study-card__badge">
                        {item.number}
                        {item.star && <StarIcon className="study-card__star" />}
                      </span>
                    </span>
                  ) : (
                    <span className="study-card__number" aria-hidden="true">
                      {item.number}
                      {item.star && <StarIcon className="study-card__star" />}
                    </span>
                  )}
                  <span className="study-card__text" lang="en" aria-hidden="true">
                    {item.entry.questionText}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {items.length > shown && (
        <button type="button" className="btn btn--secondary study-lib__more" onClick={onMore}>
          {t("study.lib.more")}
        </button>
      )}
    </div>
  );
}
