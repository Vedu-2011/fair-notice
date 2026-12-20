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
 *  - data-hero-title  the hero question; its [data-split] lines rise and sharpen from a blur.
 *  - data-hero-item   hero pieces that rise into place after the question, in page order.
 *  - data-count       a number that counts up from 0 to the number already written in it.
 *  - data-motif       the warm page outline behind the 3D notice; it draws itself.
 *  - data-split       any other heading whose lines rise out of a mask on load.
 *  - data-fill        a big paragraph whose words fill from dim to white as it scrolls through.
 *  - data-rise        a heading that rises into place when it scrolls into view.
 *  - data-steps       the pinned "how it works" block (how-it-works.tsx); it also drives the 3D notice.
 *  - data-wall        the light wall sheet; the edge glow fades when it arrives.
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
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/** Jumping to an #anchor stops this many pixels short, so the floating nav never covers the heading. */
const NAV_OFFSET = 104;
/** Share of a step's scroll each half of the hand-off (leave, then arrive) takes. */
const STEP_HALF = 0.4;
/** If the page hydrates later than this (slow phone), the opening is skipped and everything shows at once. */
const LATE_MS = 1600;
/** The opening, in seconds from its start. Ends by ~2.3 s with the curtain, ~1.8 s without. */
const OPEN = { bar: 0.32, wipe: 0.36, title: 0.12, items: 0.42, count: 0.55, countFor: 1.25, sheet: 0.3, motif: 0.6, motifFor: 1.1 } as const;
const DIM_WORD = "#7890a8";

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

/** Shows every opening piece in its final state at once (late hydration). */
function showOpeningNow(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => (el.style.visibility = "visible"));
  root.querySelectorAll<HTMLElement>("[data-hero-item]").forEach((el) => (el.style.opacity = "1"));
  root.querySelectorAll<SVGElement>("[data-motif]").forEach((el) => (el.style.strokeDashoffset = "0"));
  document.querySelector<HTMLElement>("[data-preloader]")?.style.setProperty("display", "none");
  noticeMotion.introAt = performance.now();
}

/**
 * The first seconds, as one timeline: the curtain's bar fills and the curtain wipes up; the question's lines rise and
 * sharpen from a blur; the summary, search and count follow; the statewide number counts up; the 3D notice eases in; the
 * motif draws itself. Every piece ends in its final state, the same one reduced motion shows.
 */
function opening(hero: HTMLElement, format: Intl.NumberFormat): gsap.core.Timeline | null {
  if (performance.now() > LATE_MS) {
    showOpeningNow(hero);
    return null;
  }
  const tl = gsap.timeline({ defaults: { ease: "fn-expo" } });
  const curtain = document.documentElement.classList.contains("first-visit") ? document.querySelector<HTMLElement>("[data-preloader]") : null;
  let t0 = 0;
  if (curtain) {
    tl.to(curtain.querySelector("[data-preloader-bar]"), { scaleX: 1, duration: OPEN.bar, ease: "fn-move" }, 0)
      // The whole curtain slides up as one panel (a clipped edge sweeping empty navy read as a glitch).
      .to(curtain, { yPercent: -100, duration: 0.7, ease: "fn-move" }, OPEN.wipe)
      .set(curtain, { display: "none" });
    t0 = OPEN.wipe + 0.05;
  }
  hero.querySelectorAll<HTMLElement>("[data-hero-title] [data-split]").forEach((line, i) => {
    SplitText.create(line, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit: (s) => {
        line.style.visibility = "visible";
        return gsap.fromTo(
          s.lines,
          { yPercent: 115, filter: "blur(5px)" },
          { yPercent: 0, filter: "blur(0px)", duration: 1.05, ease: "fn-expo", stagger: 0.08, delay: t0 + OPEN.title + i * 0.1, clearProps: "filter" },
        );
      },
    });
  });
  const items = gsap.utils.toArray<HTMLElement>(hero.querySelectorAll("[data-hero-item]"));
  tl.fromTo(items, { opacity: 0, y: 28, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, stagger: 0.06, clearProps: "filter,transform" }, t0 + OPEN.items);
  hero.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const tw = countUp(el, format, OPEN.countFor);
    if (tw) tl.add(tw, t0 + OPEN.count);
  });
  noticeMotion.introAt = performance.now() + (t0 + OPEN.sheet) * 1000;
  hero.querySelectorAll<SVGElement>("[data-motif]").forEach((el) => {
    tl.fromTo(el, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: OPEN.motifFor, ease: "fn-move" }, t0 + OPEN.motif);
  });
  // The motif may mount a moment after this runs (it waits for the fonts); draw it on arrival, finishing by the same time.
  const end = performance.now() + (t0 + OPEN.motif + OPEN.motifFor) * 1000;
  const watch = new MutationObserver(() => {
    const el = hero.querySelector<SVGElement>("[data-motif]");
    if (!el || el.dataset.drawn) return;
    el.dataset.drawn = "true";
    const left = Math.max(0.3, (end - performance.now()) / 1000);
    gsap.fromTo(el, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: left, ease: "fn-move" });
    watch.disconnect();
  });
  watch.observe(hero, { childList: true, subtree: true });
  gsap.delayedCall(3, () => watch.disconnect());
  return tl;
}

/** Other [data-split] headings (not the hero): lines rise out of their own mask on load. */
function splitReveals(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
    if (el.closest("[data-hero-title]")) return;
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit: (s) => {
        el.style.visibility = "visible";
        return gsap.from(s.lines, { yPercent: 110, duration: 1, ease: "fn-in", stagger: 0.08, delay: Number(el.dataset.delay ?? 0) });
      },
    });
  });
}

/** The hero question drifts up a little slower than the page as it scrolls away: depth without moving the text you read. */
function heroParallax(hero: HTMLElement) {
  const title = hero.querySelector("[data-hero-title]");
  if (!title) return;
  gsap.to(title, { yPercent: -22, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
}

/** Words of each [data-fill] paragraph fill from dim to white as the paragraph scrolls through the middle of the screen. */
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
          { color: DIM_WORD },
          { color: "#ffffff", ease: "none", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 48%", scrub: true } },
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

/** The wall sheet rises a little as it arrives, and the warm edge light fades out over it (it read as a stain on light). */
function wallArrival(root: ParentNode) {
  const wall = root.querySelector<HTMLElement>("[data-wall]");
  if (!wall) return;
  gsap.fromTo(wall, { y: 90 }, { y: 0, ease: "none", scrollTrigger: { trigger: wall, start: "top bottom", end: "top 35%", scrub: true } });
  const glow = document.querySelector(".edge-glow");
  if (glow) gsap.to(glow, { autoAlpha: 0, ease: "none", scrollTrigger: { trigger: wall, start: "top 70%", end: "top 15%", scrub: true } });
}

/** How far through the steps a pinned timeline is: 0 on step 1, 1 on step 2, 2 on step 3 (each hand-off eased in between). */
function stepProgress(time: number, count: number): number {
  let s = 0;
  for (let i = 1; i < count; i++) s += gsap.utils.clamp(0, 1, (time - (i - 0.6)) / (STEP_HALF * 1.6));
  return s;
}

/**
 * The pinned "how it works" block: on laptops the block pins and each step takes its turn as you scroll. The step rail fills,
 * and the 3D notice (if on) flies down from the hero as the block arrives, then turns one half-turn per step.
 * Markup: [data-steps] > [data-step-text] items and [data-step-shot] items, same order; [data-step-rail] segments.
 */
function pinnedSteps(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-steps]").forEach((block) => {
    const texts = gsap.utils.toArray<HTMLElement>(block.querySelectorAll("[data-step-text]"));
    const shots = gsap.utils.toArray<HTMLElement>(block.querySelectorAll("[data-step-shot]"));
    const rail = gsap.utils.toArray<HTMLElement>(block.querySelectorAll("[data-step-rail]"));
    if (texts.length < 2 || texts.length !== shots.length) return;
    block.dataset.pinned = "true";
    const setRail = (s: number) => rail.forEach((seg, i) => seg.style.setProperty("--fill", String(gsap.utils.clamp(0, 1, s + 1 - i))));
    const tl = gsap.timeline({
      defaults: { ease: "fn-move", duration: 1 },
      scrollTrigger: { trigger: block, start: "top top", end: `+=${texts.length * 80}%`, pin: true, scrub: 0.6 },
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
      // The new step arrives as the old one is almost gone: never two full steps on top of each other, never an empty frame.
      // Step words fade with opacity only, so screen readers still read every step wherever the scroll is.
      tl.to(texts[i - 1], { opacity: 0, yPercent: -30, filter: "blur(6px)", duration: STEP_HALF }, out)
        .to(shots[i - 1], { autoAlpha: 0, scale: 0.96, yPercent: -6, duration: STEP_HALF }, out)
        .fromTo(text, { opacity: 0, yPercent: 30, filter: "blur(6px)" }, { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: STEP_HALF }, into)
        .fromTo(shots[i], { autoAlpha: 0, scale: 1.03, yPercent: 6 }, { autoAlpha: 1, scale: 1, yPercent: 0, duration: STEP_HALF }, into);
    });
    tl.to({}, { duration: 0.5 });
    // The flight: from the hero's spot to the steps' landing box, while the block scrolls up to its pinned place.
    ScrollTrigger.create({
      trigger: block,
      start: "top 75%",
      end: "top top",
      scrub: 0.8,
      onUpdate: (st) => {
        noticeMotion.travel = st.progress;
      },
    });
  });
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
    let offMagnetic = () => {};
    const ctx = gsap.context(() => {
      const hero = document.querySelector<HTMLElement>(".hero-door");
      if (hero) {
        opening(hero, format);
        heroParallax(hero);
      }
      splitReveals(document);
      riseOnEnter(document);
      wallArrival(document);
      if (!hero) document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => countUp(el, format, 1.4)?.delay(0.35));
    });
    mm.add(LAPTOP, () => {
      wordFills(document);
      pinnedSteps(document);
    });
    mm.add(FINE_POINTER, () => {
      offMagnetic = magnetic(document);
      return () => offMagnetic();
    });
    ScrollTrigger.refresh();
    return () => {
      ctx.revert();
      mm.revert();
      noticeMotion.travel = 0;
      noticeMotion.step = 0;
    };
  }, [locale]);

  return null;
}
