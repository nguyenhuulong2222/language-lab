/**
 * renderToString for tests that look for visible text in the HTML: the same output, with the
 * no-break span around a form number (FormNumbers.tsx: <span class="no-break">N-400</span>)
 * left out, so "N-400 interview" is found as one string. Nothing else is changed.
 */
import type { ReactNode } from "react";
import { renderToString as renderRaw } from "react-dom/server";

export function renderToString(node: ReactNode): string {
  return renderRaw(node).replace(/<span class="no-break">([^<]*)<\/span>/g, "$1");
}
