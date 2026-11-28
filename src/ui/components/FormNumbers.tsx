/**
 * Form numbers ("N-400", "I-485") never break across lines: each one is wrapped in a span that
 * does not wrap (.no-break, base.css). Use it for any text that may hold a form number; other text
 * passes through unchanged. tools/layout-check fails when a form number wraps.
 */
import type { ReactNode } from "react";

/** A form number: one capital letter, a hyphen and three digits. */
const FORM_NUMBER = /([A-Z]-\d{3})(?!\d)/g;

export function FormNumbers({ text }: { text: string }) {
  const parts = text.split(FORM_NUMBER);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="no-break">
            {part}
          </span>
        ) : (
          part
        )
      )}
    </>
  );
}

/** The same for a node that may be a plain string (titles passed as props). */
export function withFormNumbers(node: ReactNode): ReactNode {
  return typeof node === "string" ? <FormNumbers text={node} /> : node;
}
