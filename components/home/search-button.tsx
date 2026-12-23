"use client";

/** The closing button: back to the one search box at the top, ready to type in. */
export function SearchButton({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="button"
      data-magnetic
      className="button-light"
      onClick={() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        document.querySelector<HTMLInputElement>(".hero-search input")?.focus({ preventScroll: true });
      }}
    >
      {children}
    </button>
  );
}
