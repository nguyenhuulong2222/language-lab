/**
 * A picture for a civics question, with a short caption (ours, or the source's own title).
 *
 * Shown only after an answer is graded (the feedback panel) and in "Study first". Never render
 * it in a question view: a picture can give the answer away (spec BS-20). The caption, the
 * creator and the date stay in English.
 *
 * QuestionIllustration is the same for an AI illustration of a CONCEPT question. It always shows
 * the visible label "AI-generated illustration" (a legal line: English until the language is
 * reviewed) above the caption, and it is only ever given a reviewed entry
 * (illustrationForQuestion in src/engine/illustrations.ts).
 *
 * Every picture (federal picture, diagram, AI illustration) fills the content column and is a
 * button: a tap opens the same file full screen in a native modal <dialog>, with the caption and
 * the credit under it. The dialog closes with Close, Esc, a tap outside the picture, or Back: it
 * adds one history entry when it opens and takes it away again when it closes, so the section's
 * own Back handling (src/ui/section-history.ts) is not disturbed. Pinch-zoom is never blocked.
 */
import { useId, type ReactNode } from "react";
import { illustrationUrl, type IllustrationEntry } from "../../engine/illustrations";
import { pictureUrl, type PictureEntry } from "../../engine/question-images";
import { useT } from "../../i18n/react";
import { MagnifierIcon } from "./icons";
import { LegalText } from "./LegalText";
import { useModalDialog } from "./use-modal-dialog";
import "./QuestionPicture.css";

/** The history entry of an open picture (with the section flag: see use-modal-dialog.ts). */
const PICTURE_STATE = { languageLabSection: true, languageLabPicture: true } as const;

interface ZoomablePictureProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Language of the alt text (English). */
  altLang: string;
  /** Extra class of the figure. */
  figureClass?: string;
  /** The caption and credit, shown under the picture and again in the full-screen view. */
  caption: ReactNode;
}

/** The full-screen view of a picture: the same file, its caption and credit, one Close button. */
function ZoomDialog({ modal, src, alt, width, height, altLang, caption }: { modal: ReturnType<typeof useModalDialog>; src: string; alt: string; width: number; height: number; altLang: string; caption: ReactNode }) {
  const t = useT();
  const captionId = useId();
  return (
    <dialog
      ref={modal.dialogRef}
      className="picture-dialog"
      aria-labelledby={captionId}
      // A tap outside the picture and its caption (the dark backdrop) closes it.
      onClick={modal.onDialogClick}
    >
      <div className="picture-dialog__bar">
        <button ref={modal.closeRef} type="button" className="btn btn--primary picture-dialog__close" onClick={() => modal.close()}>
          {t("picture.zoom.close")}
        </button>
      </div>
      <img className="picture-dialog__image" src={src} alt={alt} lang={altLang} width={width} height={height} loading="lazy" decoding="async" />
      <div id={captionId} className="picture-dialog__caption">
        {caption}
      </div>
    </dialog>
  );
}

function ZoomablePicture({ src, alt, width, height, altLang, figureClass, caption }: ZoomablePictureProps) {
  const t = useT();
  const modal = useModalDialog(PICTURE_STATE);
  const { open } = modal;
  const captionId = useId();

  return (
    <figure className={figureClass === undefined ? "question-picture" : `question-picture ${figureClass}`}>
      <button
        type="button"
        className="question-picture__button"
        aria-label={t("picture.zoom.label")}
        aria-describedby={captionId}
        aria-haspopup="dialog"
        onClick={(event) => open(event.currentTarget)}
      >
        <img
          className="question-picture__image"
          src={src}
          alt={alt}
          lang={altLang}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
        />
        <span className="question-picture__zoom" aria-hidden="true">
          <MagnifierIcon className="question-picture__zoom-icon" />
        </span>
      </button>
      <p className="question-picture__hint">
        {t("picture.zoom.hint")}
      </p>
      <figcaption id={captionId} className="question-picture__caption">
        {caption}
      </figcaption>
      <ZoomDialog modal={modal} src={src} alt={alt} width={width} height={height} altLang={altLang} caption={caption} />
    </figure>
  );
}

/** The caption and credit of a picture, in English. */
function pictureCaption(picture: PictureEntry): ReactNode {
  return (
    <span lang="en">
      {picture.caption}
      <span className="question-picture__credit">
        {" "}
        {/* A diagram's credit line is the whole credit ("Drawn from U.S. Census Bureau data"). */}
        {picture.kind === "diagram" ? `(${picture.creator})` : `(${picture.creator}, ${picture.date})`}
      </span>
    </span>
  );
}

export function QuestionPicture({ picture }: { picture: PictureEntry }) {
  return (
    <ZoomablePicture
      src={pictureUrl(picture)}
      alt={picture.alt}
      width={picture.width}
      height={picture.height}
      altLang="en"
      caption={pictureCaption(picture)}
    />
  );
}

/**
 * The picture at the top of a Study question (Detail): the whole picture on a dark band
 * (object-fit: contain, so portraits are not cropped), a tap opens the full-screen view, and the
 * credit sits on a solid chip in the corner. `children`: the pills floating over the band (back,
 * position). Study only: the practice question view never shows a picture before grading.
 */
export function QuestionHero({
  picture,
  credit,
  children,
  ref,
}: {
  picture: PictureEntry;
  credit: string;
  children?: ReactNode;
  /** Takes focus when the question opens, so a screen reader starts at the top (audit A11Y-05). */
  ref?: React.Ref<HTMLElement>;
}) {
  const t = useT();
  const modal = useModalDialog(PICTURE_STATE);
  return (
    <section className="question-hero" ref={ref} tabIndex={-1} aria-label={picture.alt}>
      <button
        type="button"
        className="question-hero__zoom"
        aria-label={t("picture.zoom.label")}
        aria-haspopup="dialog"
        onClick={(event) => modal.open(event.currentTarget)}
      >
        <img
          className="question-hero__image"
          src={pictureUrl(picture)}
          alt={picture.alt}
          lang="en"
          width={picture.width}
          height={picture.height}
          decoding="async"
        />
      </button>
      {children}
      <p className="question-hero__credit" lang="en">
        {credit}
      </p>
      <ZoomDialog
        modal={modal}
        src={pictureUrl(picture)}
        alt={picture.alt}
        width={picture.width}
        height={picture.height}
        altLang="en"
        caption={pictureCaption(picture)}
      />
    </section>
  );
}

export function QuestionIllustration({ illustration }: { illustration: IllustrationEntry }) {
  // Defence in depth: the engine already returns reviewed entries only.
  if (illustration.reviewed !== true) return null;
  return (
    <ZoomablePicture
      src={illustrationUrl(illustration)}
      alt={illustration.alt}
      width={illustration.width}
      height={illustration.height}
      altLang="en"
      figureClass="question-picture--ai"
      caption={
        <>
          <span className="question-picture__label">
            <LegalText messageKey="illustration.label" />
            <span className="ll-sr-only">: </span>
          </span>
          <span lang="en">{illustration.caption}</span>
        </>
      }
    />
  );
}

/**
 * A small square thumbnail of a question's picture (Study list rows, Report review rows, the Home
 * collage). The same file and manifest entry as QuestionPicture, so its credit stays on the credits
 * screen. Decorative (alt="") because the question text is always right beside it. Federal pictures
 * and diagrams only: an AI illustration always needs its visible label, so it gets no thumbnail.
 */
export function QuestionThumb({ picture, size = 56 }: { picture: PictureEntry; size?: number }) {
  return (
    <img
      className="question-thumb"
      src={pictureUrl(picture)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
    />
  );
}

/**
 * A reviewed AI illustration as a cover (a Study library card): the same file, cropped, always with
 * its visible label "AI-generated illustration" on a solid navy chip over the picture. The picture
 * and the label come together or not at all, and an unreviewed illustration never renders.
 * Decorative (alt=""): the question is printed beside it. `labelId`: the chip's id, so the card can
 * point to it (aria-describedby).
 */
export function IllustrationCover({ illustration, className, labelId }: { illustration: IllustrationEntry; className?: string; labelId?: string }) {
  // Defence in depth: the library is only given reviewed entries.
  if (illustration.reviewed !== true) return null;
  const classes = ["question-cover", illustration.height > illustration.width ? "question-cover--portrait" : "", className ?? ""].filter((c) => c !== "").join(" ");
  return (
    <>
      <img
        className={classes}
        src={illustrationUrl(illustration)}
        alt=""
        width={illustration.width}
        height={illustration.height}
        loading="lazy"
        decoding="async"
      />
      <span className="illustration-chip" {...(labelId === undefined ? {} : { id: labelId })}>
        <LegalText messageKey="illustration.label" />
      </span>
    </>
  );
}

/**
 * A cover picture: the same file, cropped to fill its box (object-fit: cover). Used by the Home
 * tiles, the Study library cards, its hero and mosaic. Decorative (alt=""): the question or the
 * title is printed beside it.
 */
export function QuestionCover({ picture, className }: { picture: PictureEntry; className?: string }) {
  // A portrait is cropped from the top, so faces stay in the frame.
  const classes = ["question-cover", picture.height > picture.width ? "question-cover--portrait" : "", className ?? ""].filter((c) => c !== "").join(" ");
  return (
    <img
      className={classes}
      src={pictureUrl(picture)}
      alt=""
      width={picture.width}
      height={picture.height}
      loading="lazy"
      decoding="async"
    />
  );
}
