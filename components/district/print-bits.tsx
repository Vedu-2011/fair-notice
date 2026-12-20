"use client";

import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/** The page address people can type, printed on the sheet. The origin is only known in the browser, so the server writes the path. */
export function PageAddress({ path }: { path: string }) {
  const origin = useSyncExternalStore(noSubscribe, () => window.location.origin, () => "");
  const href = `${origin}${path}`;
  return (
    <a href={path} className="break-all text-primary underline">
      {href}
    </a>
  );
}

const PRINT_BUTTON =
  "rounded-[3px] bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground shadow-[inset_0_-3px_0_var(--door-deep)] transition-colors hover:bg-door-deep active:translate-y-px focus-visible:outline-3";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={PRINT_BUTTON}>
      {label}
    </button>
  );
}
