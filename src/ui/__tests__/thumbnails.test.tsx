/**
 * Pass 1b thumbnails and the Home cover: the same picture files as QuestionPicture, decorative
 * (alt="", the question text is beside them), lazy, with an explicit size; shown only when the
 * question has a picture; review rows fall back to a neutral marker.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { PICTURE_MANIFEST, pictureUrl } from "../../engine/question-images";
import { QuestionCover, QuestionThumb } from "../components/QuestionPicture";
import { ReviewRow } from "../components/ReviewRow";

const picture = PICTURE_MANIFEST.images[0]!;

describe("thumbnails", () => {
  it("are decorative, lazy, sized, and use the picture's own file", () => {
    const html = renderToString(<QuestionThumb picture={picture} />);
    expect(html).toContain(`src="${pictureUrl(picture)}"`);
    expect(html).toContain('alt=""');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('decoding="async"');
    expect(html).toMatch(/width="56" height="56"/);
  });

  it("the cover is decorative and keeps the picture's own size attributes", () => {
    const html = renderToString(<QuestionCover picture={picture} />);
    expect(html).toContain('alt=""');
    expect(html).toContain(`width="${picture.width}" height="${picture.height}"`);
    expect(html).toContain('loading="lazy"');
  });

  it("a review row shows the thumbnail when the question has a picture, a marker when not", () => {
    const withPicture = renderToString(<ReviewRow text="What is the supreme law of the land?" picture={picture} />);
    expect(withPicture).toContain("<img");
    expect(withPicture).toContain("What is the supreme law of the land?");
    const without = renderToString(<ReviewRow text="Name one war." picture={null} />);
    expect(without).not.toContain("<img");
    expect(without).toContain("<svg");
  });
});
