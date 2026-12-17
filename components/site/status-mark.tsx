/** Small drawn marks that repeat a status word by shape, so color is never the only signal. Always aria-hidden: the word is the label. */
export type MarkShape = "check" | "cross" | "question" | "half" | "dash";

const SIZE = "1em";

export function StatusMark({ shape }: { shape: MarkShape }) {
  return (
    <svg aria-hidden="true" focusable="false" width={SIZE} height={SIZE} viewBox="0 0 16 16" className="shrink-0">
      {shape === "check" ? (
        <>
          <circle cx="8" cy="8" r="7.5" fill="currentColor" />
          <path d="M4.6 8.3l2.2 2.2 4.6-4.9" fill="none" stroke="var(--mark-cut, var(--background))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
      {shape === "cross" ? (
        <>
          <rect x="0.5" y="0.5" width="15" height="15" rx="2" fill="currentColor" />
          <path d="M5 5l6 6M11 5l-6 6" stroke="var(--mark-cut, var(--background))" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : null}
      {shape === "question" ? (
        <>
          <circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="2.6 1.9" />
          <path d="M6.2 6.3a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="8" cy="11.6" r="1" fill="currentColor" />
        </>
      ) : null}
      {shape === "half" ? (
        <>
          <circle cx="8" cy="8" r="6.7" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 1.3a6.7 6.7 0 0 1 0 13.4z" fill="currentColor" />
        </>
      ) : null}
      {shape === "dash" ? (
        <>
          <circle cx="8" cy="8" r="6.7" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M5 8h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
}
