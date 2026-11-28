/**
 * Small inline icon set. All icons are decorative: callers must pair them with
 * a text label (visible or screen-reader-only) so status never relies on the
 * icon or its color alone.
 */
import type { ReactNode } from "react";

interface IconProps {
  className?: string;
}

/** A check mark — used for "on track" / "completed" status. */
export function CheckIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 12.5l4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A bookmark/flag — used for "review this" status (encouraging, not punitive). */
export function ReviewIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M7 4.5h10v15l-5-3-5 3z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A globe: marks the language menu button. Always paired with the language's name. */
export function GlobeIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
/** An arrow pointing left: "Back to Home". Always next to its words. */
export function ArrowLeftIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" focusable="false">
      <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
/** An arrow pointing right: marks a card or row that opens something. Always next to a verb. */
export function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" focusable="false">
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
/** An "i" in a circle: marks an information line (the AI-translation notice). */
export function InfoIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.5" strokeLinecap="round" />
    </svg>
  );
}
/** A person: "Most people" on Home. */
export function PersonIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" />
    </svg>
  );
}
/** A star: the 65/20 questions are marked with a star in the official list. */
export function StarIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" strokeLinejoin="round" />
    </svg>
  );
}
/** A calendar: the 50/20 and 55/15 choices (age and years at the time of filing). */
export function CalendarIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" strokeLinecap="round" />
    </svg>
  );
}

/** A magnifier with a plus: "see the picture larger". Decorative; the button has its own name. */
export function MagnifierIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" strokeLinecap="round" />
    </svg>
  );
}

/** The part tiles on Home: 24px line icons drawn at 32px. Decorative; the tile has its title. */
function LineIcon({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}
/** A speech bubble: the N-400 interview. */
export function ChatIcon({ className }: IconProps) {
  return (
    <LineIcon {...(className === undefined ? {} : { className })}>
      <path d="M4 5h16v11H9l-5 4z" />
    </LineIcon>
  );
}
/** An open book: reading. */
export function BookIcon({ className }: IconProps) {
  return (
    <LineIcon {...(className === undefined ? {} : { className })}>
      <path d="M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1zM21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z" />
    </LineIcon>
  );
}
/** A pencil: writing. */
export function PencilIcon({ className }: IconProps) {
  return (
    <LineIcon {...(className === undefined ? {} : { className })}>
      <path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" />
    </LineIcon>
  );
}
/** A building with columns: civics. */
export function CapitolIcon({ className }: IconProps) {
  return (
    <LineIcon {...(className === undefined ? {} : { className })}>
      <path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />
    </LineIcon>
  );
}
