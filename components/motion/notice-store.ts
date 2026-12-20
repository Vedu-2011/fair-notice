/**
 * Shared, mutable motion state between the GSAP timeline (motion-provider.tsx) and the 3D notice (home/notice-3d.tsx).
 * Kept in its own tiny file so the motion code never has to import three.js.
 *  - introAt: performance.now() time the notice should start easing in (set by the load timeline).
 *  - travel:  0 → 1 while the page scrolls from the hero to the pinned steps; the notice flies between the two spots.
 *  - step:    0 → (steps - 1) as the pinned steps scrub; each whole step is one half-turn of the notice.
 */
export const noticeMotion = { introAt: Number.POSITIVE_INFINITY, travel: 0, step: 0 };
