"use client";

import * as React from "react";
import { ArrowDown, Pause, Play, RotateCcw } from "lucide-react";

interface CinematicManifest {
  count: number;
  duration: number;
  finaleStartU: number;
  finaleFullU: number;
  width: number;
  height: number;
  format?: "webp" | "jpg";
}

declare global {
  interface Window {
    __TAKE_A_WOK_READY__?: boolean;
  }
}

const DEFAULT_MANIFEST: CinematicManifest = {
  count: 571,
  duration: 28.53,
  finaleStartU: 0.96,
  finaleFullU: 0.985,
  width: 1280,
  height: 720,
  format: "webp",
};

interface MobileCameraShot {
  u: number;
  cx: number;
  cy: number;
  fill: number;
  zoom: number;
  rot: number;
}

// Last pure liquid-gold-ribbon frame BEFORE the horizontal 16:9 letters appear (f-486 of 571).
// Portrait maps 0%..86% scroll across f-000..f-486 so chopped horizontal letters NEVER appear,
// then cross-dissolves directly from the swirling golden oil ring into the native 9:16 24K gold logo.
const MOBILE_MAX_RAW_U = 0.852;

// Smart-directed 9:16 portrait camera path across all cooking stages (f-000 -> f-486):
// expands edge-to-edge, dynamically shifts angles per stage, crops baked desktop text cleanly,
// and tilts the final liquid gold oil ribbon upright into the vertical 9:16 logo reveal.
const MOBILE_CAMERA_KEYS: readonly MobileCameraShot[] = [
  { u: 0.0, cx: 0.5, cy: 0.48, fill: 1.0, zoom: 1.0, rot: 0 },
  { u: 0.07, cx: 0.55, cy: 0.54, fill: 1.0, zoom: 1.12, rot: -1.5 },
  { u: 0.14, cx: 0.5, cy: 0.58, fill: 1.0, zoom: 1.14, rot: 0 },
  { u: 0.21, cx: 0.49, cy: 0.63, fill: 1.0, zoom: 1.24, rot: 2.0 },
  { u: 0.3, cx: 0.48, cy: 0.53, fill: 0.98, zoom: 1.08, rot: -1.8 },
  { u: 0.44, cx: 0.52, cy: 0.47, fill: 1.0, zoom: 1.05, rot: 1.4 },
  { u: 0.54, cx: 0.54, cy: 0.53, fill: 0.98, zoom: 1.06, rot: -1.4 },
  { u: 0.62, cx: 0.61, cy: 0.5, fill: 0.98, zoom: 1.08, rot: 1.8 },
  { u: 0.7, cx: 0.6, cy: 0.5, fill: 0.98, zoom: 1.08, rot: -1.2 },
  { u: 0.76, cx: 0.5, cy: 0.5, fill: 0.84, zoom: 1.0, rot: 0 },
  { u: 0.82, cx: 0.52, cy: 0.5, fill: 0.92, zoom: 1.02, rot: 22 },
  { u: 0.852, cx: 0.5, cy: 0.5, fill: 0.96, zoom: 1.04, rot: 62 },
];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number) => x * x * (3 - 2 * x);

function sampleMobileCamera(frameU: number): MobileCameraShot {
  const u = clamp(frameU, 0, 1);
  for (let i = 0; i < MOBILE_CAMERA_KEYS.length - 1; i++) {
    const a = MOBILE_CAMERA_KEYS[i]!;
    const b = MOBILE_CAMERA_KEYS[i + 1]!;
    if (u <= b.u) {
      const t = smooth(clamp((u - a.u) / Math.max(0.0001, b.u - a.u), 0, 1));
      return {
        u,
        cx: lerp(a.cx, b.cx, t),
        cy: lerp(a.cy, b.cy, t),
        fill: lerp(a.fill, b.fill, t),
        zoom: lerp(a.zoom, b.zoom, t),
        rot: lerp(a.rot, b.rot, t),
      };
    }
  }
  return MOBILE_CAMERA_KEYS[MOBILE_CAMERA_KEYS.length - 1]!;
}

export function TakeAWokCinema() {
  const trackRef = React.useRef<HTMLElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const finaleRef = React.useRef<HTMLDivElement | null>(null);
  const heroIntroRef = React.useRef<HTMLDivElement | null>(null);
  const hintRef = React.useRef<HTMLDivElement | null>(null);
  const exploreCueRef = React.useRef<HTMLAnchorElement | null>(null);
  const controlsRef = React.useRef<HTMLDivElement | null>(null);
  const loaderRef = React.useRef<HTMLDivElement | null>(null);
  const scrubRef = React.useRef<HTMLInputElement | null>(null);
  const pctRef = React.useRef<HTMLSpanElement | null>(null);

  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [playState, setPlayState] = React.useState<"idle" | "playing" | "ended">("idle");

  // Mutable engine refs shared between event handlers and rAF loop (zero React re-renders per frame)
  const playingRef = React.useRef(false);
  const goalRef = React.useRef(0);
  const curRef = React.useRef(0);
  const durationRef = React.useRef(DEFAULT_MANIFEST.duration);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const getTrackMetrics = React.useCallback(() => {
    const track = trackRef.current;
    if (!track) return { top: 0, maxTrackScroll: 1, inView: true };
    const rect = track.getBoundingClientRect();
    const maxTrackScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const trackAbsTop = window.scrollY + rect.top;
    // Controls are visible while the sticky stage is active on screen (fade out cleanly before #flavors enters)
    const inView = rect.bottom > window.innerHeight * 0.55 && rect.top <= window.innerHeight * 0.5;
    return { rect, top: trackAbsTop, maxTrackScroll, inView };
  }, []);

  const handleTogglePlay = React.useCallback(() => {
    const { top, maxTrackScroll } = getTrackMetrics();
    if (playingRef.current) {
      playingRef.current = false;
      setPlayState("idle");
      return;
    }
    if (curRef.current >= 0.99) {
      curRef.current = 0;
      goalRef.current = 0;
      window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
    }
    // Ensure we jump into the track if user is below it
    if (window.scrollY > top + maxTrackScroll) {
      window.scrollTo({
        top: top + curRef.current * maxTrackScroll,
        behavior: "instant" as ScrollBehavior,
      });
    }
    playingRef.current = true;
    setPlayState("playing");
  }, [getTrackMetrics]);

  const handleScrub = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = Number(event.target.value) / 1000;
      playingRef.current = false;
      setPlayState(value >= 0.995 ? "ended" : "idle");
      goalRef.current = clamp(value, 0, 1);
      const { top, maxTrackScroll } = getTrackMetrics();
      window.scrollTo({
        top: top + goalRef.current * maxTrackScroll,
        behavior: "instant" as ScrollBehavior,
      });
    },
    [getTrackMetrics]
  );

  React.useEffect(() => {
    if (reducedMotion) {
      window.__TAKE_A_WOK_READY__ = true;
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let cancelled = false;
    let rafId = 0;
    let totalFrames = DEFAULT_MANIFEST.count;
    let finaleStartU = DEFAULT_MANIFEST.finaleStartU;
    let finaleFullU = DEFAULT_MANIFEST.finaleFullU;
    let format = DEFAULT_MANIFEST.format ?? "webp";
    const frames: Array<HTMLImageElement | undefined> = [];
    let loadedCount = 0;
    let lastDrawnIdx = -1;
    let lastDrawnU = -1;
    let lastTs = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(window.innerWidth * dpr);
      const h = Math.round(window.innerHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawnIdx = -1;
        lastDrawnU = -1;
      }
    };

    const drawFrame = (img: HTMLImageElement, frameU: number) => {
      if (!img.complete || !img.naturalWidth) return false;
      const W = canvas.width;
      const H = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const isPortrait = W / H < 1.15;

      if (!isPortrait) {
        const s = Math.max(W / iw, H / ih);
        const dw = iw * s;
        const dh = ih * s;
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, W, H);
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        return true;
      }

      // Full-bleed 9:16 portrait virtual camera with smooth per-act angle tracking
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, W, H);

      const shot = sampleMobileCamera(frameU);
      const targetH = H * shot.fill;
      const rotComp = 1 + Math.min(0.18, Math.abs(shot.rot) * 0.012);
      const baseScale = Math.max(W / iw, targetH / ih) * shot.zoom * rotComp;
      const dw = iw * baseScale;
      const dh = ih * baseScale;

      const dx = clamp(W * 0.5 - shot.cx * dw, W - dw, 0);
      const dy = dh >= H ? clamp(H * 0.5 - shot.cy * dh, H - dh, 0) : (H - dh) * 0.48;

      ctx.save();
      if (Math.abs(shot.rot) > 0.01) {
        ctx.translate(W * 0.5, H * 0.5);
        ctx.rotate((shot.rot * Math.PI) / 180);
        ctx.translate(-W * 0.5, -H * 0.5);
      }
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();

      // Seamless obsidian top/bottom atmospheric melt when adaptive fill < 98% (e.g., Hero Bowl)
      if (dh < H * 0.99) {
        const feather = Math.max(H * 0.09, 44);
        const topEdge = Math.max(0, dy);
        const botEdge = Math.min(H, dy + dh);

        const meltTop = ctx.createLinearGradient(0, topEdge, 0, topEdge + feather);
        meltTop.addColorStop(0, "rgba(0, 0, 0, 1)");
        meltTop.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = meltTop;
        ctx.fillRect(0, topEdge - 2, W, feather + 4);

        const meltBot = ctx.createLinearGradient(0, botEdge - feather, 0, botEdge);
        meltBot.addColorStop(0, "rgba(0, 0, 0, 0)");
        meltBot.addColorStop(1, "rgba(0, 0, 0, 1)");
        ctx.fillStyle = meltBot;
        ctx.fillRect(0, botEdge - feather - 2, W, feather + 4);
      }

      // Clean top vignette (deepens slightly during overhead vortex f-100..f-140 to hide baked top header text)
      const vortexMask =
        frameU >= 0.16 && frameU <= 0.26 ? Math.sin(((frameU - 0.16) / 0.1) * Math.PI) : 0;
      const topScrimH = H * (0.14 + vortexMask * 0.12);
      const topScrim = ctx.createLinearGradient(0, 0, 0, topScrimH);
      topScrim.addColorStop(0, "rgba(0, 0, 0, 0.94)");
      topScrim.addColorStop(0.55, `rgba(0, 0, 0, ${(0.28 + vortexMask * 0.62).toFixed(2)})`);
      topScrim.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, W, topScrimH);

      const botScrim = ctx.createLinearGradient(0, H * 0.84, 0, H);
      botScrim.addColorStop(0, "rgba(5, 3, 2, 0)");
      botScrim.addColorStop(1, "rgba(5, 3, 2, 0.86)");
      ctx.fillStyle = botScrim;
      ctx.fillRect(0, H * 0.84, W, H * 0.16);

      return true;
    };

    const findNearestLoaded = (targetIdx: number): HTMLImageElement | null => {
      const exact = frames[targetIdx];
      if (exact?.complete && exact.naturalWidth) return exact;
      for (let d = 1; d < totalFrames; d++) {
        const prev = frames[targetIdx - d];
        if (prev?.complete && prev.naturalWidth) return prev;
        const next = frames[targetIdx + d];
        if (next?.complete && next.naturalWidth) return next;
      }
      return null;
    };

    const renderProgress = (u: number) => {
      const isPortrait = canvas.width / Math.max(1, canvas.height) < 1.15;
      // On mobile portrait, map scroll 0%..86% cleanly across f-000..f-486 (pure cooking + liquid
      // gold ribbon BEFORE horizontal text appears), then cross-dissolve directly into the
      // native 9:16 vertical 24K brushed-gold TAKE A WOK logo held from 87%..100%.
      const frameU = isPortrait ? clamp(u / 0.86, 0, 1) * MOBILE_MAX_RAW_U : u;
      const idx = Math.min(totalFrames - 1, Math.max(0, Math.round(frameU * (totalFrames - 1))));
      const img = findNearestLoaded(idx);
      const cameraMoved = isPortrait && Math.abs(frameU - lastDrawnU) > 0.0005;
      if (img && (idx !== lastDrawnIdx || img === frames[idx] || cameraMoved)) {
        drawFrame(img, frameU);
        lastDrawnIdx = idx;
        lastDrawnU = frameU;
      }

      // Native 2K brushed-gold lock-in:
      // Portrait morphs in over 80% -> 87% with a subtle 3D zoom-settle and holds through 100%.
      // Desktop keeps exact pixel-aligned finaleStartU -> finaleFullU lock-in.
      const fStart = isPortrait ? 0.8 : finaleStartU;
      const fFull = isPortrait ? 0.87 : finaleFullU;
      const p = clamp((u - fStart) / Math.max(0.005, fFull - fStart), 0, 1);
      const op = smooth(p);
      if (finaleRef.current) {
        finaleRef.current.style.opacity = op.toFixed(4);
        const scale = isPortrait ? lerp(1.06, 1.0, op) : 1;
        finaleRef.current.style.transform = isPortrait ? `scale(${scale.toFixed(4)})` : "";
      }

      if (exploreCueRef.current) {
        const cueVisible = u >= (isPortrait ? 0.87 : 0.985);
        exploreCueRef.current.style.opacity = cueVisible ? "1" : "0";
        exploreCueRef.current.style.pointerEvents = cueVisible ? "auto" : "none";
      }

      if (heroIntroRef.current) {
        const introFade = clamp(1 - (u - 0.004) / 0.03, 0, 1);
        heroIntroRef.current.style.opacity = introFade.toFixed(3);
        heroIntroRef.current.style.pointerEvents = introFade > 0.15 ? "auto" : "none";
      }

      if (hintRef.current) {
        hintRef.current.style.opacity = goalRef.current > 0.02 ? "0" : "1";
      }
    };

    const syncScrollGoal = () => {
      if (playingRef.current) return;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const maxTrackScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      goalRef.current = clamp(-rect.top / maxTrackScroll, 0, 1);
    };

    const updateControlsVisibility = () => {
      if (!controlsRef.current) return;
      const { inView } = getTrackMetrics();
      controlsRef.current.style.opacity = inView ? "1" : "0";
      controlsRef.current.style.pointerEvents = inView ? "auto" : "none";
    };

    const onScroll = () => {
      syncScrollGoal();
      updateControlsVisibility();
    };

    const onResize = () => {
      resize();
      syncScrollGoal();
      updateControlsVisibility();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    resize();
    syncScrollGoal();
    updateControlsVisibility();

    // Progressive stride loader so frame 0 and coarse scrub points render immediately
    const boot = async () => {
      window.__TAKE_A_WOK_READY__ = false;
      try {
        const res = await fetch("/cinematic/manifest.json", { cache: "force-cache" });
        if (res.ok) {
          const manifest = (await res.json()) as CinematicManifest;
          totalFrames = manifest.count || totalFrames;
          durationRef.current = manifest.duration || durationRef.current;
          if (typeof manifest.finaleStartU === "number") finaleStartU = manifest.finaleStartU;
          if (typeof manifest.finaleFullU === "number") finaleFullU = manifest.finaleFullU;
          if (manifest.format === "webp" || manifest.format === "jpg") format = manifest.format;
        }
      } catch {
        // Fallback to defaults if manifest fetch fails transiently
      }

      if (cancelled) return;

      const order: number[] = [];
      const seen = new Set<number>();
      const push = (i: number) => {
        if (i >= 0 && i < totalFrames && !seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
      };

      push(0);
      for (let step = 16; step >= 1; step = Math.floor(step / 2)) {
        for (let i = 0; i < totalFrames; i += step) push(i);
        if (step === 1) break;
      }

      let cursor = 0;
      const CONCURRENCY = 16;
      const worker = async () => {
        while (cursor < order.length && !cancelled) {
          const idx = order[cursor++];
          if (idx === undefined) break;
          await new Promise<void>((resolve) => {
            const im = new Image();
            im.decoding = "async";
            im.onload = () => {
              if (cancelled) {
                resolve();
                return;
              }
              frames[idx] = im;
              loadedCount++;
              const p = Math.round((loadedCount / totalFrames) * 100);
              if (loaderRef.current) {
                loaderRef.current.textContent = `Frames ${p}%`;
              }
              if (idx === 0 || loadedCount === totalFrames) {
                lastDrawnIdx = -1;
                renderProgress(curRef.current);
              }
              if (loadedCount >= totalFrames) {
                if (loaderRef.current) {
                  loaderRef.current.style.opacity = "0";
                }
                window.__TAKE_A_WOK_READY__ = true;
              }
              resolve();
            };
            im.onerror = () => resolve();
            im.src = `/cinematic/frames/f-${String(idx).padStart(3, "0")}.${format}`;
          });
        }
      };

      for (let w = 0; w < CONCURRENCY; w++) {
        void worker();
      }
    };

    const tick = (ts: number) => {
      if (cancelled) return;
      const dt = Math.min(64, ts - lastTs);
      lastTs = ts;

      if (playingRef.current) {
        const nextGoal = Math.min(1, goalRef.current + dt / (durationRef.current * 1000));
        goalRef.current = nextGoal;
        const { top, maxTrackScroll } = getTrackMetrics();
        window.scrollTo({
          top: top + nextGoal * maxTrackScroll,
          behavior: "instant" as ScrollBehavior,
        });
        if (nextGoal >= 1) {
          playingRef.current = false;
          setPlayState("ended");
        }
      }

      curRef.current += (goalRef.current - curRef.current) * (1 - Math.exp(-dt / 120));
      if (Math.abs(goalRef.current - curRef.current) < 0.0001) {
        curRef.current = goalRef.current;
      }

      renderProgress(curRef.current);

      if (scrubRef.current) {
        scrubRef.current.value = String(Math.round(curRef.current * 1000));
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${Math.round(curRef.current * 100)}%`;
      }

      rafId = requestAnimationFrame(tick);
    };

    void boot();
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [reducedMotion, getTrackMetrics]);

  // Accessible reduced-motion static hero
  if (reducedMotion) {
    return (
      <section
        id="story"
        className="taw-snap-full relative flex min-h-[100svh] flex-col items-center justify-center bg-black px-4 pt-20 pb-12 text-center"
      >
        <div className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-[#E8BE66]/20 bg-black">
          <picture className="block w-full">
            <source
              media="(max-aspect-ratio: 115/100)"
              srcSet="/cinematic/take-a-wok-logo-finale-mobile.jpg"
            />
            <img
              src="/cinematic/take-a-wok-logo-finale.jpg"
              alt="TAKE A WOK — 3D Brushed 24K Gold Emblem"
              className="mx-auto max-h-[68svh] w-full object-contain"
            />
          </picture>
        </div>
        <p className="mt-6 max-w-xl text-sm tracking-[0.18em] text-[#EED6A8]/80 uppercase">
          Crafted in Flame · 420°C Wok Hei Fried Rice
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#flavors"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E8BE66] px-6 py-2.5 text-sm font-semibold text-[#080503] transition hover:bg-[#F4CE7C]"
          >
            Explore the 3D Menu
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href="#menuBoard"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#E8BE66]/40 px-6 py-2.5 text-sm font-medium text-[#F7E3BA] transition hover:border-[#E8BE66] hover:bg-[#E8BE66]/10"
          >
            Full Menu
          </a>
        </div>
      </section>
    );
  }

  return (
    <section
      id="story"
      ref={trackRef}
      aria-label="TAKE A WOK cinematic cooking story"
      className="taw-snap-full relative h-[720vh] bg-[#050302] md:h-[950vh]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#050302]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-label="TAKE A WOK continuous 3D cooking experience"
        />

        {/* Native 2K Brushed 24K Gold Lock-In Layer (9:16 monumental portrait on phones, 16:9 on desktop) */}
        <div
          ref={finaleRef}
          className="finale-gold-sheen pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-black"
          style={{ opacity: 0, willChange: "opacity, transform" }}
          aria-hidden="true"
        >
          <picture className="block h-full w-full">
            <source
              media="(max-aspect-ratio: 115/100)"
              srcSet="/cinematic/take-a-wok-logo-finale-mobile.jpg"
            />
            <img
              src="/cinematic/take-a-wok-logo-finale.jpg"
              alt="TAKE A WOK — 3D Brushed 24K Gold Emblem"
              className="finale-logo-img select-none"
              decoding="async"
            />
          </picture>
        </div>

        {/* Subtle frame-loading indicator (auto-hides once all frames ready) */}
        <div
          ref={loaderRef}
          className="pointer-events-none absolute top-[62px] right-3 z-30 rounded-full border border-[#E8BE66]/35 bg-[#0A0705]/85 px-2.5 py-0.5 font-mono text-[10px] text-[#F6C762] transition-opacity duration-500 sm:top-20 sm:right-6 sm:px-3 sm:py-1 sm:text-[11px]"
        >
          Frames 0%
        </div>

        {/* Above-the-fold Hero Value Prop & Direct Menu CTA (fades cleanly by 3.5% scroll so film stays pure) */}
        <div
          ref={heroIntroRef}
          className="pointer-events-none absolute inset-x-0 top-[68px] bottom-[66px] z-20 flex flex-col items-center justify-between px-4 text-center transition-opacity duration-300 sm:top-24 sm:bottom-20"
        >
          <div className="max-w-2xl space-y-2 rounded-2xl bg-gradient-to-b from-[#070504]/80 via-[#070504]/55 to-transparent px-4 py-3 sm:space-y-3">
            <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#E8BE66] uppercase sm:text-xs">
              420°C Wok-Fired Kitchen · From ₱30
            </p>
            <h1 className="font-display text-3xl leading-[1.08] font-bold tracking-[0.04em] text-[#FFF7E8] drop-shadow-[0_6px_22px_rgba(0,0,0,0.9)] sm:text-5xl lg:text-6xl">
              Smoky Yang Chao, Burgers &amp; Wings
            </h1>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-[#FBF3E4]/88 sm:text-sm">
              Scroll to watch the wok fire — or jump straight into our 45-dish interactive menu.
            </p>
          </div>

          <div className="pointer-events-auto flex flex-col items-center gap-2.5">
            <a
              href="#menuBoard"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#FFD48C]/50 bg-gradient-to-r from-[#C8321B] to-[#961608] px-7 py-2.5 text-xs font-extrabold tracking-[0.1em] whitespace-nowrap text-[#FFF9EF] uppercase shadow-[0_12px_30px_rgba(150,22,8,0.55)] transition hover:from-[#D63920] hover:to-[#A81C0C] sm:min-h-[48px] sm:px-8 sm:text-sm"
            >
              Order Now · 45 Dishes →
            </a>
            <div
              ref={hintRef}
              className="pointer-events-none flex items-center gap-2 rounded-full bg-[#070504]/72 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E8BE66]/92 uppercase backdrop-blur-sm transition-opacity duration-300"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#E8BE66]" />
              <span>Scroll to cook · 0% → 100%</span>
            </div>
          </div>
        </div>

        {/* Bottom-center post-finale continuation cue */}
        <a
          ref={exploreCueRef}
          href="#flavors"
          className="absolute bottom-[66px] left-1/2 z-30 inline-flex min-h-[40px] -translate-x-1/2 items-center gap-2 rounded-full border border-[#FFD48C]/50 bg-gradient-to-r from-[#C8321B] to-[#961608] px-5 py-2 text-xs font-bold tracking-[0.12em] whitespace-nowrap text-[#FFF9EF] uppercase shadow-[0_10px_28px_rgba(150,22,8,0.5)] transition-opacity duration-500 hover:from-[#D63920] hover:to-[#A81C0C] sm:bottom-[74px] sm:min-h-[44px] lg:bottom-6"
          style={{ opacity: 0, pointerEvents: "none" }}
        >
          Explore the 3D Menu
          <ArrowDown className="h-3.5 w-3.5 text-[#FFE5A8]" aria-hidden="true" />
        </a>

        {/* Bottom-right compact obsidian-gold playback control pill */}
        <div
          ref={controlsRef}
          className="absolute right-3 bottom-3 left-3 z-30 flex items-center justify-between gap-2.5 rounded-full border border-[#E8BE66]/30 bg-[#15100C]/90 px-2.5 py-1.5 text-xs font-semibold text-[#F7E3BA] backdrop-blur-md transition-opacity duration-300 sm:right-6 sm:bottom-5 sm:left-auto sm:justify-start sm:px-3.5"
        >
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#E8BE66]/50 bg-[#1E1611] px-3.5 py-1.5 text-xs font-bold text-[#F6CF77] transition hover:bg-[#E8BE66]/15 sm:min-h-[34px]"
          >
            {playState === "playing" ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : playState === "ended" ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replay</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Auto-Play</span>
              </>
            )}
          </button>

          <input
            ref={scrubRef}
            type="range"
            min={0}
            max={1000}
            defaultValue={0}
            onChange={handleScrub}
            aria-label="Scrub cooking animation progress"
            className="h-6 min-w-0 flex-1 cursor-pointer accent-[#E8BE66] sm:w-32 sm:flex-none"
          />

          <span
            ref={pctRef}
            className="min-w-[36px] text-right font-mono text-[11px] text-[#F6C762]"
          >
            0%
          </span>

          <a
            href="#flavors"
            className="border-l border-[#E8BE66]/25 pl-2.5 text-[11px] font-medium whitespace-nowrap text-[#EED6A8]/80 transition hover:text-[#F7E3BA]"
          >
            Skip
          </a>
        </div>
      </div>
    </section>
  );
}
