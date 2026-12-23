"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Fan, FanSheet, FanTone } from "@/components/home/fan-types";
import { noticeMotion } from "@/components/motion/notice-store";

/** A letter-size sheet in scene units (8.5 x 11), and how far its side edges curl toward the viewer. */
const SHEET = { w: 1.7, h: 2.2, curl: 0.1 } as const;
/** Face drawings, letter ratio, sharp enough for a 560 px tall sheet on a 2x screen. */
const PX = { w: 1020, h: 1320 } as const;
const LABEL_PX = { w: 1020, h: 180 } as const;
const MARGIN = 84;
const POINTER_TILT = 0.16;
const INTRO_MS = 1300;
const STAGGER_MS = 130;
const INK = "#14181d";
const TONE: Record<FanTone, string> = { missing: "#B3261E", unknown: "#465063", found: "#1C6B3A" };

const clamp01 = (k: number) => Math.min(1, Math.max(0, k));
const easeOut = (k: number) => 1 - Math.pow(1 - k, 4);
const smooth = (k: number) => k * k * (3 - 2 * k);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const SWAY_MS = 4500;

/** Where one sheet is: x and y in sheet widths from the middle of its box, z toward the viewer, turns in radians. */
interface Pose { x: number; y: number; z: number; ry: number; rz: number }

const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z: mix(a.z, b.z, t), ry: mix(a.ry, b.ry, t), rz: mix(a.rz, b.rz, t),
});

/** The hero: English in front, the owed languages fanned out behind it to the right. */
const heroPose = (i: number): Pose => ({ x: -0.92 + i * 0.92, y: -0.05 + i * 0.045, z: 0.3 - i * 0.2, ry: -0.24 + i * 0.1, rz: 0.08 - i * 0.08 });
/** Step 1: all sheets side by side. */
const rowPose = (i: number, n: number): Pose => ({ x: (i - (n - 1) / 2) * 1.03, y: 0, z: 0, ry: ((n - 1) / 2 - i) * 0.16, rz: 0 });
/** Step 2: the found one steps forward, the missing ones sink back. */
const resultPose = (i: number, n: number, found: boolean): Pose => {
  const r = rowPose(i, n);
  return { ...r, y: found ? 0.08 : -0.07, z: found ? 0.3 : -0.35, rz: found ? -0.02 : (i % 2 ? 0.04 : -0.05) };
};
/** Step 3: English comes forward and turns over in its own lane; the others slide back to the right, never across it. */
const checkPose = (i: number): Pose =>
  i === 0 ? { x: -0.72, y: 0, z: 1, ry: Math.PI, rz: 0 } : { x: -0.42 + i * 0.9, y: 0.02, z: -0.9, ry: -0.12, rz: i % 2 ? -0.03 : 0.03 };

function cssVar(name: string, fallback: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function drawn(w: number, h: number, draw: (g: CanvasRenderingContext2D, display: string, sans: string) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (g) draw(g, cssVar("--font-display", "system-ui"), cssVar("--font-sans", "system-ui"));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** The largest size, up to `max`, at which the text fits the width. */
function fitFont(g: CanvasRenderingContext2D, text: string, weight: number, max: number, family: string, width: number) {
  g.font = `${weight} ${max}px ${family}`;
  const w = g.measureText(text).width;
  if (w > width) g.font = `${weight} ${Math.floor((max * width) / w)}px ${family}`;
}

/** A drawn check, cross or question mark, so the label never relies on color alone. */
function mark(g: CanvasRenderingContext2D, tone: FanTone, x: number, y: number, s: number) {
  g.strokeStyle = "#ffffff";
  g.lineWidth = s * 0.32;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  if (tone === "found") {
    g.moveTo(x - s, y);
    g.lineTo(x - s * 0.25, y + s * 0.75);
    g.lineTo(x + s, y - s * 0.75);
  } else if (tone === "missing") {
    g.moveTo(x - s * 0.8, y - s * 0.8);
    g.lineTo(x + s * 0.8, y + s * 0.8);
    g.moveTo(x + s * 0.8, y - s * 0.8);
    g.lineTo(x - s * 0.8, y + s * 0.8);
  } else {
    g.arc(x, y - s * 0.35, s * 0.6, Math.PI, Math.PI * 2.5);
    g.lineTo(x, y + s * 0.45);
    g.moveTo(x, y + s);
    g.lineTo(x, y + s);
  }
  g.stroke();
}

function heading(g: CanvasRenderingContext2D, s: FanSheet, display: string, sans: string, ink: string, soft: string) {
  g.fillStyle = soft;
  fitFont(g, s.from, 600, 46, sans, PX.w - MARGIN * 2);
  g.fillText(s.from, MARGIN, 140);
  g.fillStyle = ink;
  g.letterSpacing = "-6px";
  fitFont(g, s.name, 800, 210, display, PX.w - MARGIN * 2);
  g.fillText(s.name, MARGIN - 6, 340);
  g.letterSpacing = "0px";
}

/** The posted notice: white paper, its language in big crisp type, and the blurred real page under it. */
function paperFace(s: FanSheet): THREE.CanvasTexture {
  const tex = drawn(PX.w, PX.h, (g, display, sans) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, PX.w, PX.h);
    heading(g, s, display, sans, INK, "#47505e");
  });
  if (s.src) {
    const img = new Image();
    img.onload = () => {
      const g = (tex.image as HTMLCanvasElement).getContext("2d");
      if (!g) return;
      const w = PX.w - MARGIN * 2;
      g.drawImage(img, 0, img.height * 0.06, img.width, img.height * 0.94, MARGIN, 440, w, (w * img.height * 0.94) / img.width);
      tex.needsUpdate = true;
    };
    img.src = s.src;
  }
  return tex;
}

/** A language with no notice to show: a pane of tinted glass where the page should be. */
function glassFace(s: FanSheet): THREE.CanvasTexture {
  return drawn(PX.w, PX.h, (g, display, sans) => {
    const fill = g.createLinearGradient(0, 0, PX.w, PX.h);
    fill.addColorStop(0, "rgba(196,216,236,0.42)");
    fill.addColorStop(0.55, "rgba(120,152,186,0.26)");
    fill.addColorStop(1, "rgba(243,181,98,0.38)");
    g.fillStyle = fill;
    g.fillRect(0, 0, PX.w, PX.h);
    heading(g, s, display, sans, "#ffffff", "#e6eef6");
  });
}

/** The back of the English notice: the three checks on its PDF. */
function checksFace(fan: Fan): THREE.CanvasTexture {
  const tex = drawn(PX.w, PX.h, (g, display, sans) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, PX.w, PX.h);
    g.fillStyle = INK;
    fitFont(g, fan.checksTitle, 800, 130, display, PX.w - MARGIN * 2);
    g.fillText(fan.checksTitle, MARGIN, 230);
    // One size for all three, set by the longest.
    const longest = fan.checks.reduce((a, c) => (c.label.length > a.length ? c.label : a), "");
    fitFont(g, longest, 700, 74, sans, PX.w - MARGIN * 2 - 230);
    fan.checks.forEach((c, i) => {
      const y = 350 + i * 290;
      g.fillStyle = c.ok ? "#e1f0e6" : "#f9e3e1";
      g.beginPath();
      g.roundRect(MARGIN, y, PX.w - MARGIN * 2, 250, 26);
      g.fill();
      g.fillStyle = TONE[c.ok ? "found" : "missing"];
      g.beginPath();
      g.roundRect(MARGIN + 40, y + 65, 120, 120, 20);
      g.fill();
      mark(g, c.ok ? "found" : "missing", MARGIN + 100, y + 125, 32);
      g.fillStyle = INK;
      g.textBaseline = "middle";
      g.fillText(c.label, MARGIN + 200, y + 128);
      g.textBaseline = "alphabetic";
    });
  });
  // Seen from behind, a picture is mirrored; mirror it back so it reads the right way round.
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.x = -1;
  return tex;
}

function labelFace(s: FanSheet): THREE.CanvasTexture {
  return drawn(LABEL_PX.w, LABEL_PX.h, (g, _display, sans) => {
    fitFont(g, s.label, 700, 84, sans, LABEL_PX.w - 250);
    const w = g.measureText(s.label).width + 210;
    g.fillStyle = TONE[s.tone];
    g.beginPath();
    g.roundRect(0, 10, w, 160, 26);
    g.fill();
    g.fillStyle = "#ffffff";
    g.textBaseline = "middle";
    g.fillText(s.label, 160, 94);
    mark(g, s.tone, 86, 90, 30);
  });
}

function detailFace(s: FanSheet): THREE.CanvasTexture {
  return drawn(LABEL_PX.w, LABEL_PX.h, (g, display) => {
    g.fillStyle = s.tone === "found" ? INK : "#ffffff";
    g.textBaseline = "middle";
    fitFont(g, s.detail, 700, 96, display, LABEL_PX.w - 40);
    g.fillText(s.detail, 0, 94);
  });
}

/** A soft dark spot, used as the shadow under the front sheet. */
function shadowFace(): THREE.CanvasTexture {
  return drawn(256, 256, (g) => {
    const grad = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    grad.addColorStop(0, "rgba(5,12,20,0.75)");
    grad.addColorStop(1, "rgba(5,12,20,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  });
}

/** A plane bent so its side edges curl a little toward the viewer, like a page lifted off a door. */
function curledPlane(): THREE.PlaneGeometry {
  const g = new THREE.PlaneGeometry(SHEET.w, SHEET.h, 28, 1);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / (SHEET.w / 2);
    pos.setZ(i, SHEET.curl * x * x);
  }
  g.computeVertexNormals();
  return g;
}

function Sheets({ fan, onReady }: { fan: Fan; onReady: () => void }) {
  const n = fan.sheets.length;
  const all = useRef<THREE.Group>(null);
  const items = useRef<(THREE.Group | null)[]>([]);
  const labels = useRef<(THREE.Mesh | null)[]>([]);
  const details = useRef<(THREE.Mesh | null)[]>([]);
  const { size, viewport } = useThree();
  const anchors = useRef<{ hero: Element | null; steps: Element | null }>({ hero: null, steps: null });
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const ready = useRef(false);

  const art = useMemo(
    () => ({
      geo: curledPlane(),
      shadow: shadowFace(),
      checks: checksFace(fan),
      sheets: fan.sheets.map((s) => ({ face: s.tone === "found" ? paperFace(s) : glassFace(s), label: labelFace(s), detail: detailFace(s) })),
    }),
    [fan],
  );
  useEffect(
    () => () => {
      art.geo.dispose();
      art.shadow.dispose();
      art.checks.dispose();
      art.sheets.forEach((s) => Object.values(s).forEach((t) => t.dispose()));
    },
    [art],
  );

  useEffect(() => {
    // If the load timeline never set a start time (it skips itself on a slow load), fan out now.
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
    const g = all.current;
    if (!g) return;
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    const a = anchors.current;
    if (!a.hero?.isConnected) a.hero = document.querySelector('[data-notice-anchor="hero"]');
    if (!a.steps?.isConnected) a.steps = document.querySelector('[data-notice-anchor="steps"]');
    const hero = a.hero?.getBoundingClientRect();
    const steps = a.steps?.getBoundingClientRect();
    const inHero = Boolean(hero && hero.bottom > 0);
    const box = inHero ? hero : steps;
    g.visible = Boolean(box && box.width > 0 && box.bottom > -120 && box.top < size.height + 120);
    if (!box || !g.visible) return;

    const perPx = viewport.height / size.height;
    const fit = inHero
      ? Math.min((box.height * perPx) / SHEET.h, (box.width * perPx) / (SHEET.w * 2.9))
      : Math.min((box.height * perPx * 0.95) / SHEET.h, (box.width * perPx) / (SHEET.w * (1.03 * n)));
    g.position.set((box.left + box.width / 2 - size.width / 2) * perPx, -(box.top + box.height / 2 - size.height / 2) * perPx, 0);
    g.scale.setScalar(fit);

    const p = pointer.current;
    p.sx += (p.x - p.sx) * 0.06;
    p.sy += (p.y - p.sy) * 0.06;
    g.rotation.y = p.sx * POINTER_TILT;
    g.rotation.x = -p.sy * POINTER_TILT * 0.6;

    const now = performance.now() - noticeMotion.introAt;
    const time = clock.elapsedTime;
    // The sheets sway as they land, then rest: nothing keeps moving by itself for more than 5 seconds.
    const sway = 1 - smooth(clamp01((now - SWAY_MS / 2) / (SWAY_MS / 2)));
    // How far the hero has scrolled away (0 to 1), and how far the steps' box has come up from below (0 to 1).
    const leaving = hero ? clamp01(window.scrollY / Math.max(1, size.height)) : 0;
    const arriving = steps ? smooth(clamp01(1.25 - steps.top / size.height)) : 1;
    const s = noticeMotion.step;
    const toResult = smooth(clamp01(s));
    const toChecks = smooth(clamp01(s - 1));

    for (let i = 0; i < n; i++) {
      const item = items.current[i];
      if (!item) continue;
      let pose: Pose;
      if (inHero) {
        // Opening: a closed stack rises from below, then fans out one sheet after another.
        const k = easeOut(clamp01((now - i * STAGGER_MS) / INTRO_MS));
        const h = heroPose(i);
        const stack: Pose = { x: 0.1, y: -1.5, z: -i * 0.05, ry: -1.3, rz: -0.3 };
        pose = mixPose(stack, h, k);
        pose.y += Math.sin(time * 0.8 + i * 1.3) * 0.018 * sway;
        pose.ry += Math.sin(time * 0.55 + i) * 0.05 * sway + leaving * 0.7;
        pose.x += leaving * (i - 0.5) * 0.4;
      } else {
        const low: Pose = { x: (i - (n - 1) / 2) * 0.3, y: 0.55, z: -i * 0.3, ry: 1.2, rz: 0.35 - i * 0.2 };
        pose = mixPose(low, rowPose(i, n), arriving);
        pose = mixPose(pose, resultPose(i, n, fan.sheets[i].tone === "found"), toResult);
        pose = mixPose(pose, checkPose(i), toChecks);
      }
      item.position.set(pose.x * SHEET.w, pose.y * SHEET.h, pose.z);
      item.rotation.set(0, pose.ry, pose.rz);

      // Step 1 writes the count on each sheet; step 2 stamps the result over it, one after another.
      const detail = details.current[i];
      if (detail) {
        const show = inHero ? 0 : smooth(clamp01(arriving * 3 - 2 - i * 0.15));
        (detail.material as THREE.MeshBasicMaterial).opacity = show;
        detail.visible = show > 0.01;
      }
      const label = labels.current[i];
      if (label) {
        const stamp = inHero ? 0 : clamp01((s - 0.35 - i * 0.12) / 0.3);
        label.visible = stamp > 0;
        label.scale.setScalar(1 + (1 - easeOut(stamp)) * 0.9);
        (label.material as THREE.MeshBasicMaterial).opacity = clamp01(stamp * 2);
      }
    }
  });

  const small = [SHEET.w * 0.835, (SHEET.w * 0.835 * LABEL_PX.h) / LABEL_PX.w] as const;
  return (
    <group ref={all} visible={false}>
      {fan.sheets.map((s, i) => {
        const found = s.tone === "found";
        const a = art.sheets[i];
        return (
          <group key={s.name} ref={(el) => void (items.current[i] = el)}>
            <mesh position={[0.06, -0.12, -0.14]} scale={[SHEET.w * 1.5, SHEET.h * 1.4, 1]} visible={found} renderOrder={0}>
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial map={art.shadow} transparent depthWrite={false} />
            </mesh>
            <mesh geometry={art.geo}>
              {found ? (
                <meshStandardMaterial map={a.face} color="#fffaf1" roughness={0.75} />
              ) : (
                <meshBasicMaterial map={a.face} transparent side={THREE.DoubleSide} depthWrite={false} />
              )}
            </mesh>
            {i === 0 ? (
              <mesh geometry={art.geo} position={[0, 0, -0.004]}>
                <meshStandardMaterial map={art.checks} color="#fffaf1" roughness={0.75} side={THREE.BackSide} />
              </mesh>
            ) : null}
            <mesh ref={(el) => void (details.current[i] = el)} position={[0, found ? -0.62 : 0.24, 0.1]} visible={false}>
              <planeGeometry args={[small[0], small[1]]} />
              <meshBasicMaterial map={a.detail} transparent opacity={0} depthWrite={false} />
            </mesh>
            <mesh ref={(el) => void (labels.current[i] = el)} position={[0, -0.88, 0.13]} visible={false}>
              <planeGeometry args={[small[0], small[1]]} />
              <meshBasicMaterial map={a.label} transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * The home page's 3D signature object: one district's notices as sheets of paper. In the hero they fan out behind the English
 * one; in the pinned "three steps" they line up, get their results stamped on, and the English one turns over to show the
 * three checks on its PDF. One full-screen transparent canvas that never takes clicks; the same facts are in the page as text.
 */
export default function Notice3D({ fan, onReady }: { fan: Fan; onReady: () => void }) {
  const warm = cssVar("--hall-light", "#F3B562");
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 20 }}
    >
      <ambientLight intensity={2.5} />
      <directionalLight position={[-2, 3, 5]} intensity={2.3} />
      {/* The hallway light: warm, from behind on the right, catching the paper's edge. */}
      <pointLight position={[3, -0.6, 1.4]} intensity={9} color={warm} distance={9} />
      <Sheets fan={fan} onReady={onReady} />
    </Canvas>
  );
}
