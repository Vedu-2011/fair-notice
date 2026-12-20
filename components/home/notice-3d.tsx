"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/** One back side of the turning notice: a required language and what I found for it. */
export type NoticeBack = { language: string; label: string; tone: "missing" | "unknown" | "found" };

export interface Notice3DProps {
  /** The real first page of the district's English notice (public/thumbs/*.webp). */
  frontSrc: string;
  backs: NoticeBack[];
}

/** A letter-size sheet in scene units (8.5 x 11). */
const SHEET = { w: 1.7, h: 2.2, d: 0.03 } as const;
/** Radians per second of the slow turn, and how far the pointer and the scroll can tip it. */
const SPIN = 0.55;
const POINTER_TILT = 0.22;
const SCROLL_TURN = 1.2;
/** Canvas size for the drawn back pages (letter ratio). */
const BACK_PX = { w: 680, h: 880 } as const;

const TONE: Record<NoticeBack["tone"], string> = { missing: "#B3261E", unknown: "#465063", found: "#1C6B3A" };

function cssVar(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

/** Draws one back page: plain paper, a dashed space where the notice should be, the language name and the stuck-on label. */
function drawBack(back: NoticeBack): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = BACK_PX.w;
  c.height = BACK_PX.h;
  const g = c.getContext("2d");
  if (g) {
    const display = cssVar("--font-display", "Georgia");
    const sans = cssVar("--font-sans", "system-ui");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = back.tone === "found" ? "#c6ced8" : TONE[back.tone];
    g.globalAlpha = 0.55;
    g.lineWidth = 8;
    g.setLineDash([30, 20]);
    g.strokeRect(60, 170, c.width - 120, c.height - 250);
    g.globalAlpha = 1;
    g.setLineDash([]);
    g.fillStyle = "#14181d";
    g.font = `800 76px ${display}`;
    g.textAlign = "center";
    g.fillText(back.language, c.width / 2, 120);
    // The red label, a little crooked, like a sticker someone pressed on.
    g.save();
    g.translate(c.width / 2, c.height / 2 + 40);
    g.rotate(-0.06);
    g.font = `700 52px ${sans}`;
    const tw = Math.min(g.measureText(back.label).width, c.width - 180);
    g.fillStyle = TONE[back.tone];
    g.shadowColor = "rgba(0,0,0,0.25)";
    g.shadowBlur = 18;
    g.shadowOffsetY = 6;
    g.fillRect(-tw / 2 - 34, -50, tw + 68, 100);
    g.shadowColor = "transparent";
    g.fillStyle = "#ffffff";
    g.textBaseline = "middle";
    g.fillText(back.label, 0, 2, c.width - 180);
    g.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function useFront(src: string): THREE.Texture {
  const tex = useMemo(() => {
    const t = new THREE.TextureLoader().load(src);
    t.colorSpace = THREE.SRGBColorSpace;
    // The stored page is small (180 px wide): no mipmaps, so it stays as sharp as it can when the sheet turns.
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.anisotropy = 4;
    return t;
  }, [src]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** The sheet: real front page, drawn back pages that change each time the back is turned away, two strips of tape. */
function Sheet({ frontSrc, backs }: Notice3DProps) {
  const group = useRef<THREE.Group>(null);
  const backMat = useRef<THREE.MeshStandardMaterial>(null);
  const front = useFront(frontSrc);
  const backTextures = useMemo(() => backs.map(drawBack), [backs]);
  useEffect(() => () => backTextures.forEach((t) => t.dispose()), [backTextures]);
  const state = useRef({ angle: -0.5, shown: 0, pointerX: 0, pointerY: 0 });
  // The canvas never takes clicks (it may sit near the search box), so the pointer is read from the whole window.
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: -((e.clientY / window.innerHeight) * 2 - 1) };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const s = state.current;
    const scroll = Math.min(window.scrollY / window.innerHeight, 1);
    s.angle += Math.min(dt, 0.05) * SPIN;
    s.pointerX += (pointer.current.x - s.pointerX) * 0.06;
    s.pointerY += (pointer.current.y - s.pointerY) * 0.06;
    g.rotation.y = s.angle + scroll * SCROLL_TURN + s.pointerX * POINTER_TILT;
    g.rotation.x = -s.pointerY * POINTER_TILT * 0.6 - scroll * 0.25;
    // Swap to the next language only while the back faces away from the viewer, so the change is never seen.
    const turn = Math.floor((g.rotation.y + Math.PI / 2) / (Math.PI * 2));
    const next = ((turn % backTextures.length) + backTextures.length) % backTextures.length;
    if (next !== s.shown && backMat.current && Math.cos(g.rotation.y) > 0.3) {
      s.shown = next;
      backMat.current.map = backTextures[next] ?? null;
      backMat.current.needsUpdate = true;
    }
  });

  const paper = { color: "#ffffff", roughness: 0.62, metalness: 0 } as const;
  return (
    <group ref={group}>
      <RoundedBox args={[SHEET.w, SHEET.h, SHEET.d]} radius={0.012} smoothness={2}>
        <meshStandardMaterial {...paper} color="#f4f1ea" />
      </RoundedBox>
      <mesh position={[0, 0, SHEET.d / 2 + 0.001]}>
        <planeGeometry args={[SHEET.w * 0.985, SHEET.h * 0.985]} />
        <meshStandardMaterial {...paper} map={front} />
      </mesh>
      <mesh position={[0, 0, -SHEET.d / 2 - 0.001]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[SHEET.w * 0.985, SHEET.h * 0.985]} />
        <meshStandardMaterial ref={backMat} {...paper} map={backTextures[0] ?? null} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * SHEET.w * 0.3, SHEET.h / 2 - 0.02, 0]} rotation={[0, 0, side * -0.12]}>
          <boxGeometry args={[0.55, 0.15, SHEET.d + 0.02]} />
          <meshPhysicalMaterial color="#ecdfb6" roughness={0.85} transmission={0.25} thickness={0.05} transparent opacity={0.92} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * The hero's 3D signature object: the district's real notice as a sheet of paper, slowly turning on the door. Each time it
 * turns, its back shows the next language the law asks for, with what I found. Warm hallway light rims its edges.
 * Purely visual: the same facts are in the page as text (the flat door stays in the DOM for screen readers).
 */
export default function Notice3D({ frontSrc, backs }: Notice3DProps) {
  const rim = cssVar("--hall-light", "#F3B562");
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 4.4], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[2.5, 3, 4]} intensity={1.6} />
      {/* Warm rim from behind on both sides: the hallway light catching the paper's edges. */}
      <pointLight position={[-2.6, 1.4, -1.6]} intensity={14} color={rim} distance={9} />
      <pointLight position={[2.6, -1.2, -1.4]} intensity={10} color={rim} distance={9} />
      <Float speed={1.4} rotationIntensity={0.18} floatIntensity={0.5} floatingRange={[-0.06, 0.06]}>
        <Sheet frontSrc={frontSrc} backs={backs} />
      </Float>
    </Canvas>
  );
}
