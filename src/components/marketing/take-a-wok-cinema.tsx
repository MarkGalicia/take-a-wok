"use client";

/* eslint-disable @next/next/no-img-element */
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

const MOBILE_STORY_ACTS = [
  {
    until: 0.24,
    label: "ACT 01 · GOLDEN OIL",
    caption: "First drop hits blistering carbon steel — crown splash & spiral coat.",
  },
  {
    until: 0.58,
    label: "ACT 02 · WOK VORTEX",
    caption: "Jasmine rice, golden egg & scallions pulled into a high-heat whirlpool.",
  },
  {
    until: 0.86,
    label: "ACT 03 · 420°C FLAME TOSS",
    caption: "Tossed high above roaring burners for authentic smoky wok hei.",
  },
  {
    until: 1.0,
    label: "ACT 04 · SIGNATURE BOWL",
    caption: "Plated steaming hot — scroll down for our interactive 3D menu.",
  },
] as const;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (x: number) => x * x * (3 - 2 * x);

export function TakeAWokCinema() {
  const trackRef = React.useRef<HTMLElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const finaleRef = React.useRef<HTMLDivElement | null>(null);
  const hintRef = React.useRef<HTMLDivElement | null>(null);
  const exploreCueRef = React.useRef<HTMLAnchorElement | null>(null);
  const controlsRef = React.useRef<HTMLDivElement | null>(null);
  const loaderRef = React.useRef<HTMLDivElement | null>(null);
  const scrubRef = React.useRef<HTMLInputElement | null>(null);
  const pctRef = React.useRef<HTMLSpanElement | null>(null);
  const mobileActWrapRef = React.useRef<HTMLDivElement | null>(null);
  const mobileActLabelRef = React.useRef<HTMLParagraphElement | null>(null);
  const mobileActCaptionRef = React.useRef<HTMLParagraphElement | null>(null);
  const lastMobileActRef = React.useRef(-1);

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
    let lastTs = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(window.innerWidth * dpr);
      const h = Math.round(window.innerHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawnIdx = -1;
      }
    };

    const drawFrame = (img: HTMLImageElement) => {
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

      // Portrait mobile theater framing: show 100% UNCROPPED 16:9 cooking process
      // with soft ambient glow bleed above & below instead of zoom-cropping the wok!
      ctx.fillStyle = "#050302";
      ctx.fillRect(0, 0, W, H);

      const coverScale = Math.max(W / iw, H / ih);
      const cw = iw * coverScale;
      const ch = ih * coverScale;
      ctx.save();
      ctx.globalAlpha = 0.24;
      if ("filter" in ctx) {
        ctx.filter = "blur(24px)";
      }
      ctx.drawImage(img, (W - cw) / 2, (H - ch) / 2, cw, ch);
      ctx.restore();

      const scrim = ctx.createLinearGradient(0, 0, 0, H);
      scrim.addColorStop(0, "rgba(5, 3, 2, 0.72)");
      scrim.addColorStop(0.28, "rgba(5, 3, 2, 0.36)");
      scrim.addColorStop(0.72, "rgba(5, 3, 2, 0.42)");
      scrim.addColorStop(1, "rgba(5, 3, 2, 0.82)");
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, W, H);

      const fitScale = Math.min(W / iw, (H * 0.56) / ih);
      const dw = iw * fitScale;
      const dh = ih * fitScale;
      const dx = (W - dw) / 2;
      const dy = Math.round(H * 0.46 - dh / 2);

      ctx.drawImage(img, dx, dy, dw, dh);

      // Subtle brushed-gold theater hairline borders above & below the uncropped 16:9 frame
      ctx.fillStyle = "rgba(232, 190, 102, 0.34)";
      ctx.fillRect(0, dy, W, Math.max(1, Math.round(window.devicePixelRatio || 1)));
      ctx.fillRect(0, dy + dh, W, Math.max(1, Math.round(window.devicePixelRatio || 1)));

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
      const idx = Math.min(totalFrames - 1, Math.max(0, Math.round(u * (totalFrames - 1))));
      const img = findNearestLoaded(idx);
      if (img && (idx !== lastDrawnIdx || img === frames[idx])) {
        drawFrame(img);
        lastDrawnIdx = idx;
      }

      // Mobile-only editorial act overlay (zero React re-renders per frame; fades out before finale)
      if (mobileActWrapRef.current) {
        const actFade = u >= 0.94 ? clamp(1 - (u - 0.94) / 0.03, 0, 1) : 1;
        mobileActWrapRef.current.style.opacity = actFade.toFixed(3);
      }
      const actIdx = MOBILE_STORY_ACTS.findIndex((a) => u <= a.until);
      const safeActIdx = actIdx === -1 ? MOBILE_STORY_ACTS.length - 1 : actIdx;
      if (safeActIdx !== lastMobileActRef.current) {
        lastMobileActRef.current = safeActIdx;
        const act = MOBILE_STORY_ACTS[safeActIdx]!;
        if (mobileActLabelRef.current) mobileActLabelRef.current.textContent = act.label;
        if (mobileActCaptionRef.current) mobileActCaptionRef.current.textContent = act.caption;
      }

      // Pixel-aligned native 2K brushed-gold lock-in once the 3D oil ribbon animation lands
      const p = clamp((u - finaleStartU) / Math.max(0.005, finaleFullU - finaleStartU), 0, 1);
      const op = smooth(p);
      if (finaleRef.current) {
        finaleRef.current.style.opacity = op.toFixed(4);
      }

      if (exploreCueRef.current) {
        const cueVisible = u >= 0.985;
        exploreCueRef.current.style.opacity = cueVisible ? "1" : "0";
        exploreCueRef.current.style.pointerEvents = cueVisible ? "auto" : "none";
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
          <img
            src="/cinematic/take-a-wok-logo-finale.jpg"
            alt="TAKE A WOK — 3D Brushed 24K Gold Emblem"
            className="mx-auto aspect-video w-full object-contain"
          />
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
      className="taw-snap-full relative h-[480vh] bg-[#050302] md:h-[950vh]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#050302]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-label="TAKE A WOK continuous 3D cooking experience"
        />

        {/* Mobile-only portrait theater act title & caption (fades cleanly before gold logo finale) */}
        <div
          ref={mobileActWrapRef}
          className="pointer-events-none absolute inset-x-0 top-[104px] bottom-[104px] z-10 flex flex-col items-center justify-between px-5 text-center transition-opacity duration-300 md:hidden"
        >
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E8BE66] uppercase">
              Take A Wok · 3D Cooking Film
            </p>
            <p
              ref={mobileActLabelRef}
              className="font-display text-xl font-bold tracking-[0.08em] text-[#FCF0CC]"
            >
              {MOBILE_STORY_ACTS[0].label}
            </p>
          </div>
          <p
            ref={mobileActCaptionRef}
            className="max-w-xs text-xs leading-relaxed text-[#EED6A8]/88"
          >
            {MOBILE_STORY_ACTS[0].caption}
          </p>
        </div>

        {/* Native 2K Brushed 24K Gold Lock-In Layer (pixel-aligned over canvas end frame) */}
        <div
          ref={finaleRef}
          className="finale-gold-sheen pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-black"
          style={{ opacity: 0, willChange: "opacity" }}
          aria-hidden="true"
        >
          <img
            src="/cinematic/take-a-wok-logo-finale.jpg"
            alt="TAKE A WOK — 3D Brushed 24K Gold Emblem"
            className="finale-logo-img select-none"
            decoding="async"
          />
        </div>

        {/* Subtle frame-loading indicator (auto-hides once all frames ready) */}
        <div
          ref={loaderRef}
          className="pointer-events-none absolute top-[62px] right-3 z-30 rounded-full border border-[#E8BE66]/35 bg-[#0A0705]/85 px-2.5 py-0.5 font-mono text-[10px] text-[#F6C762] transition-opacity duration-500 sm:top-20 sm:right-6 sm:px-3 sm:py-1 sm:text-[11px]"
        >
          Frames 0%
        </div>

        {/* Bottom-left subtle scroll cue */}
        <div
          ref={hintRef}
          className="pointer-events-none absolute bottom-20 left-4 z-30 flex items-center gap-2 rounded-full bg-[#050302]/65 px-3 py-1 text-[11px] font-medium tracking-[0.16em] text-[#F7E3BA]/85 uppercase backdrop-blur-sm transition-opacity duration-500 sm:bottom-6 sm:left-6 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none"
        >
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#E8BE66]" />
          <span>Scroll to cook · 0% → 100%</span>
        </div>

        {/* Bottom-center post-finale continuation cue */}
        <a
          ref={exploreCueRef}
          href="#flavors"
          className="absolute bottom-20 left-1/2 z-30 inline-flex min-h-[44px] -translate-x-1/2 items-center gap-2 rounded-full border border-[#E8BE66]/45 bg-[#080503]/80 px-5 py-2 text-xs font-semibold tracking-[0.14em] whitespace-nowrap text-[#F7E3BA] uppercase backdrop-blur-md transition-opacity duration-500 hover:border-[#E8BE66] hover:bg-[#E8BE66]/15 sm:bottom-6"
          style={{ opacity: 0, pointerEvents: "none" }}
        >
          Explore the 3D Menu
          <ArrowDown className="h-3.5 w-3.5 text-[#E8BE66]" aria-hidden="true" />
        </a>

        {/* Bottom-right compact obsidian-gold playback control pill */}
        <div
          ref={controlsRef}
          className="absolute right-3 bottom-3 left-3 z-30 flex items-center justify-between gap-2.5 rounded-full border border-[#E8BE66]/35 bg-[#0A0705]/85 px-2.5 py-1.5 text-xs font-semibold text-[#F7E3BA] backdrop-blur-md transition-opacity duration-300 sm:right-6 sm:bottom-5 sm:left-auto sm:justify-start sm:px-3.5"
        >
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#E8BE66] px-3.5 py-1.5 text-xs font-bold text-[#0A0705] transition hover:bg-[#F5D383] sm:min-h-[34px]"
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
