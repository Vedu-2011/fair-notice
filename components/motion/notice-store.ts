/**
 * Shared, mutable motion state between the GSAP timelines (motion-provider.tsx) and the 3D sheets (home/notice-3d.tsx).
 * Kept in its own tiny file so the motion code never has to import three.js.
 *  - introAt: performance.now() time the sheets should start fanning out (set by the load timeline).
 *  - step:    0 → (steps - 1) as the pinned steps scrub: spread, labels, English turned over.
 */
export const noticeMotion = { introAt: Number.POSITIVE_INFINITY, step: 0 };
