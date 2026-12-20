"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { noticeMotion } from "@/components/motion/notice-store";

type Tone = "missing" | "unknown" | "found";

/** Everything the notice's faces show, already in the page's language. Every value comes from the district's real data. */
export interface NoticeFaces {
  /** The real first page of the district's English notice (public/thumbs/*.webp). */
  frontSrc: string;
  /** Step 1: the languages the state's school counts say the district owes. */
  owed: { title: string; rows: { name: string; detail: string }[] };
  /** Step 2: what the website search found, one label per language. */
  search: { rows: { name: string; label: string; tone: Tone }[] };
  /** Step 3: the three plain checks on the English PDF. */
  pdf: { title: string; rows: { label: string; ok: boolean }[] };
}

/** A letter-size sheet in scene units (8.5 x 11), and how far its side edges curl toward the viewer. */
const SHEET = { w: 1.7, h: 2.2, curl: 0.085 } as const;
/** Face drawings, letter ratio, sharp enough for a 560 px tall sheet on a 2x screen. */
const FACE_PX = { w: 1020, h: 1320 } as const;
const POINTER_TILT = 0.2;
/** The idle sway in the hero: small, slow, never enough to show the back. */
const SWAY = { amount: 0.16, speed: 0.55 } as const;
/** The entrance: how long the sheet takes to rise, turn and settle once the load timeline starts it. */
const INTRO_MS = 1150;
/** How much of its anchor box the sheet fills. */
const FILL = 0.92;

const TONE: Record<Tone, string> = { missing: "#B3261E", unknown: "#465063", found: "#1C6B3A" };
const INK = "#14181d";

function cssVar(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

/** Fast start, long soft landing: the same feel as the page's "fn-in" ease. */
const easeOut = (k: number) => 1 - Math.pow(1 - k, 4);
const easeInOut = (k: number) => (k < 0.5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2);
const clamp01 = (k: number) => Math.min(1, Math.max(0, k));

function face(draw: (g: CanvasRenderingContext2D, fonts: { display: string; sans: string }) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = FACE_PX.w;
  c.height = FACE_PX.h;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, c.width, c.height);
    draw(g, { display: cssVar("--font-display", "system-ui"), sans: cssVar("--font-sans", "system-ui") });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** A filled rounded label with a drawn mark (check / cross / question) and its word, like the labels in the page. */
function label(g: CanvasRenderingContext2D, sans: string, text: string, tone: Tone, right: number, cy: number) {
  g.font = `700 40px ${sans}`;
  // An empty text draws an icon-only badge (the PDF checks: the row already names what passed or failed).
  const w = text ? g.measureText(text).width + 112 : 88;
  const x = right - w;
  g.fillStyle = TONE[tone];
  g.beginPath();
  g.roundRect(x, cy - 34, w, 68, 12);
  g.fill();
  g.strokeStyle = "#ffffff";
  g.lineWidth = 6;
  g.lineCap = "round";
  g.beginPath();
  const mx = x + 44;
  if (tone === "found") {
    g.moveTo(mx - 13, cy + 1);
    g.lineTo(mx - 3, cy + 11);
    g.lineTo(mx + 14, cy - 10);
  } else if (tone === "missing") {
    g.moveTo(mx - 11, cy - 11);
    g.lineTo(mx + 11, cy + 11);
    g.moveTo(mx + 11, cy - 11);
    g.lineTo(mx - 11, cy + 11);
  } else {
    g.arc(mx, cy - 4, 9, Math.PI, Math.PI * 2.4);
  }
  g.stroke();
  g.fillStyle = "#ffffff";
  g.textBaseline = "middle";
  g.fillText(text, x + 76, cy + 2);
}

function useFaces(faces: NoticeFaces) {
  const textures = useMemo(() => {
    const L = 84;
    const R = FACE_PX.w - 84;
    const owed = face((g, f) => {
      g.fillStyle = INK;
      g.font = `800 76px ${f.display}`;
      g.fillText(faces.owed.title, L, 190, R - L);
      faces.owed.rows.forEach((row, i) => {
        const y = 330 + i * 190;
        g.fillStyle = "rgba(20,24,29,0.06)";
        g.beginPath();
        g.roundRect(L, y, R - L, 150, 18);
        g.fill();
        g.fillStyle = INK;
        g.font = `800 64px ${f.display}`;
        g.fillText(row.name, L + 40, y + 70, R - L - 80);
        g.font = `400 36px ${f.sans}`;
        g.fillStyle = "#3a4350";
        g.fillText(row.detail, L + 40, y + 122, R - L - 80);
      });
    });
    const search = face((g, f) => {
      faces.search.rows.forEach((row, i) => {
        const y = 230 + i * 150;
        g.fillStyle = INK;
        g.font = `800 60px ${f.display}`;
        g.textBaseline = "middle";
        g.fillText(row.name, L, y, R - L - 420);
        label(g, f.sans, row.label, row.tone, R, y);
      });
    });
    const pdf = face((g, f) => {
      g.fillStyle = INK;
      g.textBaseline = "alphabetic";
      g.font = `800 76px ${f.display}`;
      g.fillText(faces.pdf.title, L, 190, R - L);
      faces.pdf.rows.forEach((row, i) => {
        const y = 300 + i * 170;
        g.fillStyle = "rgba(20,24,29,0.06)";
        g.beginPath();
        g.roundRect(L, y, R - L, 130, 18);
        g.fill();
        g.fillStyle = INK;
        g.font = `700 46px ${f.sans}`;
        g.textBaseline = "middle";
        g.fillText(row.label, L + 40, y + 66, R - L - 200);
        label(g, f.sans, "", row.ok ? "found" : "missing", R - 30, y + 65);
      });
    });
    // The real page: loaded once, then drawn into the search face too (its top half, under the labels).
    const real = new THREE.TextureLoader().load(faces.frontSrc, (loaded) => {
      const img = loaded.image as HTMLImageElement;
      const g = (search.image as HTMLCanvasElement).getContext("2d");
      if (!g) return;
      const top = 230 + faces.search.rows.length * 150;
      const h = FACE_PX.h - top - 60;
      g.save();
      g.globalAlpha = 0.9;
      g.drawImage(img, 0, 0, img.width, img.height * (h / FACE_PX.h), 84, top, FACE_PX.w - 168, h);
      g.restore();
      search.needsUpdate = true;
    });
    real.colorSpace = THREE.SRGBColorSpace;
    real.anisotropy = 8;
    return { real, owed, search, pdf };
  }, [faces]);

  useEffect(() => () => Object.values(textures).forEach((t) => t.dispose()), [textures]);
  return textures;
}

/** A plane bent so its side edges curl a little toward the viewer, like a page lifted off the door. */
function useCurledPlane(): THREE.PlaneGeometry {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(SHEET.w, SHEET.h, 28, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / (SHEET.w / 2);
      pos.setZ(i, SHEET.curl * x * x);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return geo;
}

/** Warm light behind the sheet: a soft radial glow that travels with it. */
function useGlow(color: string): THREE.CanvasTexture {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    if (g) {
      const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [color]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

function rectOf(el: Element | null): DOMRect | null {
  return el ? el.getBoundingClientRect() : null;
}

/** The sheet: placed each frame over its anchor box in the page, flown between the hero and the steps, turned by the scroll. */
function Sheet({ faces }: { faces: NoticeFaces }) {
  const group = useRef<THREE.Group>(null);
  const frontMat = useRef<THREE.MeshStandardMaterial>(null);
  const backMat = useRef<THREE.MeshStandardMaterial>(null);
  const glowMat = useRef<THREE.MeshBasicMaterial>(null);
  const tex = useFaces(faces);
  const geo = useCurledPlane();
  const glow = useGlow(cssVar("--hall-light", "#F3B562"));
  const { size, viewport } = useThree();
  const anchors = useRef<{ hero: Element | null; steps: Element | null }>({ hero: null, steps: null });
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });

  // The back face is the same curled surface seen from behind; mirror its pictures so they read the right way round.
  useEffect(() => {
    for (const t of [tex.owed, tex.pdf]) {
      t.wrapS = THREE.RepeatWrapping;
      t.repeat.x = -1;
      t.needsUpdate = true;
    }
  }, [tex.owed, tex.pdf]);

  useEffect(() => {
    // If the load timeline never set a start time (it skips itself on a slow load), ease in now.
    if (!Number.isFinite(noticeMotion.introAt)) noticeMotion.introAt = performance.now() + 100;
    // The canvas never takes clicks, so the pointer is read from the whole window.
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const a = anchors.current;
    if (!a.hero?.isConnected) a.hero = document.querySelector('[data-notice-anchor="hero"]');
    if (!a.steps?.isConnected) a.steps = document.querySelector('[data-notice-anchor="steps"]');
    const ra = rectOf(a.hero);
    if (!ra) {
      g.visible = false;
      return;
    }
    const rb = rectOf(a.steps) ?? ra;
    const t = easeInOut(clamp01(noticeMotion.travel));
    const lerp = (p: number, q: number) => p + (q - p) * t;
    const top = lerp(ra.top, rb.top);
    const height = lerp(ra.height, rb.height);
    const left = lerp(ra.left, rb.left);
    const width = lerp(ra.width, rb.width);
    const k = clamp01((performance.now() - noticeMotion.introAt) / INTRO_MS);
    // Off screen, or not started yet: draw nothing.
    g.visible = k > 0 && top + height > -80 && top < size.height + 80;
    if (!g.visible) return;

    const e = easeOut(k);
    const perPx = viewport.height / size.height;
    const fit = Math.min((height * perPx * FILL) / SHEET.h, (width * perPx * FILL) / SHEET.w);
    g.position.set((left + width / 2 - size.width / 2) * perPx, -(top + height / 2 - size.height / 2) * perPx - (1 - e) * 0.35, 0);
    g.scale.setScalar(fit * (0.84 + 0.16 * e));

    const p = pointer.current;
    p.sx += (p.x - p.sx) * 0.06;
    p.sy += (p.y - p.sy) * 0.06;
    const calm = 1 - t * 0.6;
    // u counts half-turns: 0 = the real page (hero), 1 = languages owed, 2 = search results, 3 = PDF checks.
    const u = t + noticeMotion.step;
    const sway = Math.sin(clock.elapsedTime * SWAY.speed) * SWAY.amount * (1 - t);
    g.rotation.y = u * Math.PI + sway + p.sx * POINTER_TILT * calm - (1 - e) * 1.1;
    g.rotation.x = -p.sy * POINTER_TILT * 0.5 * calm + (1 - e) * 0.25;
    g.rotation.z = (1 - e) * -0.12 + 0.03 * (1 - t);

    // A face changes picture only while it is turned away, so the swap is never seen.
    const front = u < 1 ? tex.real : tex.search;
    const back = u < 2 ? tex.owed : tex.pdf;
    if (frontMat.current && frontMat.current.map !== front) {
      frontMat.current.map = front;
      frontMat.current.needsUpdate = true;
    }
    if (backMat.current && backMat.current.map !== back) {
      backMat.current.map = back;
      backMat.current.needsUpdate = true;
    }
    if (glowMat.current) glowMat.current.opacity = 0.3 * e;
  });

  // Warm off-white paper, lit bright enough that it reads as paper, not a gray card.
  const paper = { roughness: 0.7, metalness: 0, color: "#fffaf1" } as const;
  return (
    <group ref={group} visible={false}>
      <mesh position={[0, 0, -0.9]} scale={[3.4, 3.4, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={glowMat} map={glow} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh geometry={geo}>
        <meshStandardMaterial ref={frontMat} {...paper} map={tex.real} side={THREE.FrontSide} />
      </mesh>
      <mesh geometry={geo} position={[0, 0, -0.004]}>
        <meshStandardMaterial ref={backMat} {...paper} map={tex.owed} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

/**
 * The home page's 3D signature object: the district's real notice. It eases in during the load sequence, sways with the
 * pointer in the hero, then flies into the pinned "three steps" and turns one half-turn per step, showing each step's real
 * result on its faces. One full-screen transparent canvas that never takes clicks; the same facts are in the page as text.
 */
export default function Notice3D({ faces }: { faces: NoticeFaces }) {
  const rim = cssVar("--hall-light", "#F3B562");
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 20 }}
    >
      <ambientLight intensity={1.15} />
      <directionalLight position={[2.5, 3, 5]} intensity={2.3} />
      {/* Warm rim from behind on both sides: the hallway light catching the paper's edges. */}
      <pointLight position={[-2.4, 1.6, -1.2]} intensity={16} color={rim} distance={10} />
      <pointLight position={[2.4, -1.4, -1.2]} intensity={12} color={rim} distance={10} />
      <Sheet faces={faces} />
    </Canvas>
  );
}
