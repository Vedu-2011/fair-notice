"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";

/**
 * The one motion system for the whole site (docs/DESIGN-DIRECTION.md, round 2).
 *
 * Pages stay server-rendered and opt in with data attributes, so nothing here owns any words or numbers:
 *  - data-split      a heading whose lines rise out of a mask on page load (SplitText).
 *  - data-count      a number that counts up from 0 to the number already written in it.
 *  - data-magnetic   a button that leans a little toward the pointer.
 *  - data-steps      the pinned "how it works" block (see how-it-works.tsx for its markup).
 *
 * Reduced motion: no Lenis, no reveals, no count-up; everything is already in its final state in the HTML.
 * Every page-load animation is finished by 2.5 s, so screenshots and screen recordings always look done.
 */

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

/** Things arriving: fast start, long soft landing. Things moving across the screen: even in and out. */
CustomEase.create("fn-in", "0.23, 1, 0.32, 1");
CustomEase.create("fn-move", "0.65, 0, 0.35, 1");

const REDUCED = "(prefers-reduced-motion: reduce)";
/** Hover effects only where there is a real pointer. */
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const COUNT_SECONDS = 1.4;
const LINE_STAGGER = 0.08;
/** Jumping to an #anchor stops this many pixels short, so the floating nav never covers the heading. */
/** Share of a step's scroll each half of the hand-off (leave, then arrive) takes. */
const STEP_HALF = 0.4;
const NAV_OFFSET = 104;

function startLenis(): () => void {
  const lenis = new Lenis({ autoRaf: false, anchors: { offset: -NAV_OFFSET }, lerp: 0.12 });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}

/** Lines of each [data-split] heading rise out of their own mask, one after another. No opacity: full contrast every frame. */
function splitReveals(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
    const delay = Number(el.dataset.delay ?? 0);
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit: (s) => {
        el.style.visibility = "visible";
        return gsap.from(s.lines, { yPercent: 110, duration: 1, ease: "fn-in", stagger: LINE_STAGGER, delay });
      },
    });
  });
}

/** Counts each [data-count] from 0 up to its written value, in the page's own number format. */
function countUps(root: ParentNode, locale: string) {
  const format = new Intl.NumberFormat(locale);
  root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const to = Number(el.dataset.count);
    if (!Number.isFinite(to) || to <= 0) return;
    const state = { v: 0 };
    el.textContent = format.format(0);
    gsap.to(state, {
      v: to,
      duration: COUNT_SECONDS,
      delay: Number(el.dataset.delay ?? 0.35),
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = format.format(Math.round(state.v));
      },
      onComplete: () => {
        el.textContent = format.format(to);
      },
    });
  });
}

/** Buttons lean toward the pointer by up to a few pixels and spring back when it leaves. */
function magnets(root: ParentNode): () => void {
  const offs: Array<() => void> = [];
  root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "fn-in" });
    const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "fn-in" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * 0.18);
      y((e.clientY - (r.top + r.height / 2)) * 0.25);
    };
    const leave = () => {
      x(0);
      y(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    });
  });
  return () => offs.forEach((off) => off());
}

/**
 * The pinned "how it works" block: on laptops the block pins and each step's real screen takes its turn as you scroll.
 * Markup: [data-steps] > [data-step-text] items and [data-step-shot] items, same order.
 */
function pinnedSteps(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-steps]").forEach((block) => {
    const texts = gsap.utils.toArray<HTMLElement>(block.querySelectorAll("[data-step-text]"));
    const shots = gsap.utils.toArray<HTMLElement>(block.querySelectorAll("[data-step-shot]"));
    if (texts.length < 2 || texts.length !== shots.length) return;
    block.dataset.pinned = "true";
    const tl = gsap.timeline({
      defaults: { ease: "fn-move", duration: 1 },
      scrollTrigger: { trigger: block, start: "top top", end: `+=${texts.length * 70}%`, pin: true, scrub: 0.6 },
    });
    texts.forEach((text, i) => {
      if (i === 0) return;
      const out = i - 0.6;
      const into = out + STEP_HALF;
      // The old step leaves before the new one arrives, so two steps never sit on top of each other mid-scroll.
      // Step words fade with opacity only, so screen readers still read every step wherever the scroll is.
      tl.to(texts[i - 1], { opacity: 0, yPercent: -30, duration: STEP_HALF }, out)
        .to(shots[i - 1], { autoAlpha: 0, scale: 0.96, yPercent: -6, duration: STEP_HALF }, out)
        .fromTo(text, { opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: STEP_HALF }, into)
        .fromTo(shots[i], { autoAlpha: 0, scale: 1.03, yPercent: 6 }, { autoAlpha: 1, scale: 1, yPercent: 0, duration: STEP_HALF }, into);
    });
    tl.to({}, { duration: 0.5 });
  });
}

/** Mount once in the page shell: smooth scroll for every page. It never touches page text, so it is safe during hydration. */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia(REDUCED).matches;
    if (reduced) return;
    return startLenis();
  }, []);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [pathname]);

  return null;
}

/**
 * Put at the END of a page's own content (inside the same tree as the headings and numbers it animates). Its effect runs
 * only after everything before it has hydrated, so splitting text and counting numbers never clash with React.
 */
export function Reveals({ locale }: { locale: string }) {
  useEffect(() => {
    if (window.matchMedia(REDUCED).matches) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      splitReveals(document);
      countUps(document, locale === "es" ? "es-US" : "en-US");
    });
    mm.add(FINE_POINTER, () => magnets(document));
    mm.add("(min-width: 1024px)", () => {
      pinnedSteps(document);
    });
    ScrollTrigger.refresh();
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [locale]);

  return null;
}
