/**
 * A civics question's official USCIS number, from its id: "2025-024" is question 24, "2008-005" is
 * question 5. Study, Home and the reports show this number, never a position in a filtered list.
 */
export function officialNumber(questionId: string): number | null {
  const match = /^\d{4}-(\d+)$/.exec(questionId);
  if (match === null) return null;
  const n = Number(match[1]);
  return n >= 1 ? n : null;
}
