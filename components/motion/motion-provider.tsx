"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";
import { noticeMotion } from "@/components/motion/notice-store";

/**
 * The one motion system for the whole site (round 3, job 030).
 *
 * Pages stay server-rendered and opt in with data attributes, so nothing here owns any words or numbers:
 *  - data-preloader   the opening curtain (first visit on laptops; page-shell marks it).
 *  - data-hero-line   the lines of the hero question; they rise out of masks and sharpen from a blur (laptops).
 *  - data-hero-item   the search box; it slides up after the question and can be typed in the whole time.
 *  - data-hero-light  the warm light at the bottom right; it opens up.
 *  - data-count       a number that counts up to the number already written in it when it scrolls into view.
 *  - data-fill        a big sentence whose words fill from dim to full as it scrolls through.
 *  - data-rise        a heading that rises into place when it scrolls into view.
 *  - data-steps       the pinned "how it works" block (how-it-works.tsx); it also drives the 3D sheets.
 *  - data-drift       a row that drifts sideways with the scroll (laptops).
 *  - data-close-word  the giant quiet word behind the closing question.
 *  - data-light       a light sheet; the edge glow warms up while one fills the screen.
 *  - data-magnetic    a button that leans toward the pointer.
 *
 * Reduced motion: none of this runs; the HTML is already in its final state.
 * The opening ends by 2.5 s after load; every scroll scene is scrubbed, so it is always exactly where the scroll is.
 */

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

/** Things arriving: fast start, long soft landing. Things moving across the screen: even in and out. */
CustomEase.create("fn-in", "0.23, 1, 0.32, 1");
CustomEase.create("fn-move", "0.65, 0, 0.35, 1");
/** Expo-like settle for the big type: almost all of the travel in the first third. */
CustomEase.create("fn-expo", "0.16, 1, 0.3, 1");

const REDUCED = "(prefers-reduced-motion: reduce)";
const LAPTOP = "(min-width: 1024px)";
/** Pinned scenes need a tall enough window for their words. */
const CAN_PIN = "(min-width: 1024px) and (min-height: 640px)";
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/** Jumping to an #anchor stops this many pixels short, so the floating nav never covers the heading. */
const NAV_OFFSET = 104;
/** Share of a step's scroll each half of the hand-off (leave, then arrive) takes. */
const STEP_HALF = 0.4;
/** If the page hydrates later than this (slow phone), the opening is skipped and everything shows at once. */
const LATE_MS = 1600;
/** The opening, in seconds from its start. Everything has landed by ~2.2 s with the curtain, ~1.8 s without. */
const OPEN = { bar: 0.32, wipe: 0.36, title: 0.12, item: 0.5, light: 0.15, sheets: 0.25 } as const;
const COUNT_S = 1.4;
/** Words not read yet, on the light sheet. Only the fill color changes; the text's real color stays full strength. */
const DIM_WORD = "#76828f"; // 3.4:1 on the light sheet: large text stays readable before it fills in
const FULL_WORD = "#14181d";
/** The nav hides only after this much scrolling, so it never flickers on the first screen. */
const NAV_HIDE_AFTER = 240;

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

function countUp(el: HTMLElement, format: Intl.NumberFormat, duration: number): gsap.core.Tween | null {
  const to = Number(el.dataset.count);
  if (!Number.isFinite(to) || to <= 0) return null;
  const state = { v: 0 };
  el.textContent = format.format(0);
  return gsap.to(state, {
    v: to,
    duration,
    ease: "power3.out",
    onUpdate: () => {
      el.textContent = format.format(Math.round(state.v));
    },
    onComplete: () => {
      el.textContent = format.format(to);
    },
  });
}

/**
 * The first seconds, as one timeline: the curtain's bar fills and the curtain wipes up; the question's lines rise out of
 * their masks; the light opens; the search box slides up; the sheets of paper fan out. Every piece ends in its final state,
 * the same one reduced motion shows. Nothing is hidden before this runs except by the curtain, so the page can't get stuck.
 */
function opening(hero: HTMLElement) {
  const curtain = document.documentElement.classList.contains("first-visit") ? document.querySelector<HTMLElement>("[data-preloader]") : null;
  if (performance.now() > LATE_MS) {
    if (curtain) curtain.style.display = "none";
    noticeMotion.introAt = performance.now();
    return;
  }
  const tl = gsap.timeline({ defaults: { ease: "fn-expo" } });
  let t0 = 0;
  if (curtain) {
    tl.to(curtain.querySelector("[data-preloader-bar]"), { scaleX: 1, duration: OPEN.bar, ease: "fn-move" }, 0)
      // The whole curtain slides up as one panel (a clipped edge sweeping empty navy read as a glitch).
      .to(curtain, { yPercent: -100, duration: 0.7, ease: "fn-move" }, OPEN.wipe)
      .set(curtain, { display: "none" });
    t0 = OPEN.wipe + 0.05;
  }
  noticeMotion.introAt = performance.now() + (t0 + OPEN.sheets) * 1000;
  const light = hero.querySelector("[data-hero-light]");
  if (light) tl.fromTo(light, { scale: 0.35 }, { scale: 1, duration: 1.6 }, t0 + OPEN.light);
  // Phones paint the question at once and lift it with CSS alone, so it is readable before any script arrives.
  if (!window.matchMedia(LAPTOP).matches) return;
  tl.fromTo(
    hero.querySelectorAll("[data-hero-line]"),
    { yPercent: 125, filter: "blur(6px)" },
    { yPercent: 0, filter: "blur(0px)", duration: 1.15, stagger: 0.1, clearProps: "transform,filter" },
    t0 + OPEN.title,
  ).fromTo(hero.querySelectorAll("[data-hero-item]"), { y: 60 }, { y: 0, duration: 1, clearProps: "transform" }, t0 + OPEN.item);
}

/** The hero question drifts up a little slower than the page as it scrolls away: depth without moving the text you read. */
function heroParallax(hero: HTMLElement) {
  const title = hero.querySelector("[data-hero-title]");
  if (!title) return;
  gsap.to(title, { yPercent: -22, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
}

/** Words of each [data-fill] paragraph fill from dim to dark as the paragraph scrolls through the middle of the screen. */
function wordFills(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-fill]").forEach((el) => {
    SplitText.create(el, {
      type: "words",
      // "none": the words stay real text, so the <strong> keeps its meaning and no aria-label lands on a <p> (axe flags that).
      aria: "none",
      autoSplit: true,
      onSplit: (s) =>
        gsap.fromTo(
          s.words,
          { webkitTextFillColor: DIM_WORD },
          { webkitTextFillColor: FULL_WORD, ease: "none", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 48%", scrub: true } },
        ),
    });
  });
}

/** [data-rise] headings rise out of a mask when they reach the lower third of the screen. */
function riseOnEnter(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-rise]").forEach((el) => {
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1.1, ease: "fn-expo", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 85%", once: true } }),
    });
  });
}

/** Numbers marked data-count count up once, when they scroll into view. Until then the real number is simply there. */
function countOnEnter(root: ParentNode, format: Intl.NumberFormat) {
  root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: "top 96%", once: true, onEnter: () => countUp(el, format, COUNT_S) });
  });
}

/** While a light sheet holds the middle of the screen, the warm glow around the edges thickens (html.on-light). */
function lightEdges(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-light]").forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: "top 55%", end: "bottom 45%", toggleClass: { targets: document.documentElement, className: "on-light" } });
  });
}

/** The tile row and the giant closing word slide sideways a little with the scroll. */
function drifts(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-drift]").forEach((el) => {
    gsap.fromTo(el, { xPercent: 1.5 }, { xPercent: -1.5, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
  });
  root.querySelectorAll<HTMLElement>("[data-close-word]").forEach((el) => {
    gsap.fromTo(el, { xPercent: 8 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom bottom", scrub: true } });
  });
}

/** How far through the steps a pinned timeline is: 0 on step 1, 1 on step 2, 2 on step 3 (each hand-off eased in between). */
function stepProgress(time: number, count: number): number {
  let s = 0;
  for (let i = 1; i < count; i++) s += gsap.utils.clamp(0, 1, (time - (i - 0.6)) / (STEP_HALF * 1.6));
  return s;
}

const SHOWN = "inset(0% 0% 0% 0%)";
const CUT_TOP = "inset(0% 0% 100% 0%)";
const CUT_BOTTOM = "inset(100% 0% 0% 0%)";

/**
 * The pinned "how it works" block: on laptops the block pins and each step takes its turn as you scroll. The step rail fills
 * and the 3D sheets (if on) line up, get their results stamped on, and the English one turns over to its three PDF checks.
 * Step words are wiped, never faded, so they keep full contrast and stay readable to screen readers.
 * Markup: [data-steps] > [data-step-text] items and [data-step-shot] items, same order; [data-step-rail] segments.
 */
function pinnedSteps(root: ParentNode): () => void {
  const offs: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-steps]").forEach((block) => {
    const texts = gsap.utils.toArray<HTMLElement>(block.querySelectorAll("[data-step-text]"));
    const shots = gsap.utils.toArray<HTMLElement>(block.querySelectorAll("[data-step-shot]"));
    const rail = gsap.utils.toArray<HTMLElement>(block.querySelectorAll("[data-step-rail]"));
    if (texts.length < 2 || texts.length !== shots.length) return;
    const inner = block.querySelector<HTMLElement>("[data-steps-inner]");
    if (!inner) return;
    block.dataset.pinned = "true";
    offs.push(() => delete block.dataset.pinned);
    const setRail = (s: number) => rail.forEach((seg, i) => seg.style.setProperty("--fill", String(gsap.utils.clamp(0, 1, s + 1 - i))));
    const tl = gsap.timeline({
      defaults: { ease: "fn-move", duration: STEP_HALF },
      scrollTrigger: { trigger: block, start: "top top", end: `+=${texts.length * 80}%`, pin: inner, scrub: 0.6 },
      onUpdate: () => {
        const s = stepProgress(tl.time(), texts.length);
        noticeMotion.step = s;
        setRail(s);
      },
    });
    setRail(0);
    texts.forEach((text, i) => {
      if (i === 0) return;
      const out = i - 0.6;
      const into = out + STEP_HALF * 0.6;
      tl.fromTo(texts[i - 1], { clipPath: SHOWN, yPercent: 0 }, { clipPath: CUT_TOP, yPercent: -30, immediateRender: false }, out)
        .fromTo(shots[i - 1], { clipPath: SHOWN }, { clipPath: CUT_TOP, immediateRender: false }, out)
        .fromTo(text, { clipPath: CUT_BOTTOM, yPercent: 30 }, { clipPath: SHOWN, yPercent: 0 }, into)
        .fromTo(shots[i], { clipPath: CUT_BOTTOM }, { clipPath: SHOWN }, into);
    });
    tl.to({}, { duration: 0.5 });
  });
  return () => offs.forEach((off) => off());
}

/** The nav slides away on the way down and comes back on the way up (CSS keeps it out while it has keyboard focus). */
function navAway(): () => void {
  let last = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    if (Math.abs(y - last) < 6) return;
    document.documentElement.classList.toggle("nav-away", y > last && y > NAV_HIDE_AFTER);
    last = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    document.documentElement.classList.remove("nav-away");
  };
}

/** Buttons marked data-magnetic lean a few pixels toward the pointer and spring back when it leaves. */
function magnetic(root: ParentNode): () => void {
  const offs: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "fn-in" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "fn-in" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * 0.25);
      y((e.clientY - (r.top + r.height / 2)) * 0.35);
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
    const format = new Intl.NumberFormat(locale === "es" ? "es-US" : "en-US");
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const hero = document.querySelector<HTMLElement>(".hero-door");
      if (hero) {
        opening(hero);
        heroParallax(hero);
      }
      countOnEnter(document, format);
    });
    // The pinned block adds height, so it is set up before the triggers further down the page.
    mm.add(CAN_PIN, () => pinnedSteps(document));
    mm.add(LAPTOP, () => {
      wordFills(document);
      drifts(document);
    });
    ctx.add(() => {
      riseOnEnter(document);
      lightEdges(document);
    });
    mm.add(FINE_POINTER, () => magnetic(document));
    const offNav = navAway();
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => {
      offNav();
      ctx.revert();
      mm.revert();
      document.documentElement.classList.remove("on-light");
      noticeMotion.step = 0;
    };
  }, [locale]);

  return null;
}
