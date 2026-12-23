"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Phones and small tablets: the four links sit behind one "Menu" button, so the capsule is a single row and the first
 * screen belongs to the headline. From 1024px the links are always shown and the button is gone.
 * Escape, a click outside, or picking a link closes it.
 */
export function NavMenu({ label, menuWord, children }: { label: string; menuWord: string; children: React.ReactNode }) {
  const [openOn, setOpenOn] = useState<string | null>(null);
  const pathname = usePathname() ?? "/";
  // "Open" belongs to one page: going to another page closes it without an effect.
  const open = openOn === pathname;
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      button.current?.focus();
    };
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpenOn(null);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", away);
    };
  }, [open]);

  return (
    <div ref={root}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpenOn(open ? null : pathname)}
        className="min-h-11 rounded-[9px] bg-on-door/15 px-3.5 text-base font-semibold transition-transform active:scale-[0.97] lg:hidden"
      >
        {menuWord}
      </button>
      <nav
        id="site-nav"
        aria-label={label}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpenOn(null);
        }}
        className={`${open ? "block" : "hidden"} nav-panel absolute inset-x-0 top-[calc(100%+0.5rem)] rounded-[16px] bg-door p-3 text-lg font-semibold lg:static lg:block lg:rounded-none lg:bg-transparent lg:p-0 lg:text-base lg:shadow-none`}
      >
        {children}
      </nav>
    </div>
  );
}
