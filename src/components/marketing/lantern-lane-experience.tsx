/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  MapPin,
  PlusCircle,
  Search,
  ShoppingBag,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { LaneCamera } from "@/components/marketing/lantern-lane-camera";
import { LanternDishDetail } from "@/components/marketing/lantern-lane-dish-detail";
import {
  formatPhp,
  formatProductPriceLabel,
  LANTERN_STATIONS,
  type LanternCounterPage,
  type LanternProduct,
} from "@/lib/menu/lantern-lane-catalog";
import type { TawCartEntry } from "@/lib/menu/take-a-wok-cart-types";
import { cn } from "@/lib/utils/cn";
import "./lantern-lane-experience.css";

export type LanternNavState = "overview" | "walking" | "atStation" | "dishDetail" | "returning";

interface LanternLaneExperienceProps {
  totalCartQty: number;
  onAddToCart: (item: Omit<TawCartEntry, "qty">, qty?: number) => void;
  onOpenTray: () => void;
  externalStationRequest?: { catIdx: number; nonce: number } | null;
}

// Exact stall coordinates, click zone, walk length (m), and walk duration (ms) from prototype/scene.js
// Order matches LANTERN_STATIONS: [0: Yang Chao, 1: Burgers, 2: Wings, 3: Snacks, 4: Drinks]
const STALL_ROUTES: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
  [834, 492, 456, 175, 4.52, 3260], // 0: Yang Chao (center-back)
  [181, 525, 359, 224, 1.34, 2490], // 1: Burgers (near-left)
  [1515, 537, 339, 216, 1.34, 2490], // 2: Wings (near-right)
  [467, 485, 217, 160, 3.45, 2940], // 3: Snacks (deep-left)
  [1217, 484, 208, 153, 3.45, 2940], // 4: Drinks (deep-right)
];

const PIN_DISPLAY_ORDER = [1, 3, 0, 4, 2] as const;

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function LanternLaneExperience({
  totalCartQty,
  onAddToCart,
  onOpenTray,
  externalStationRequest = null,
}: LanternLaneExperienceProps) {
  const stageRef = React.useRef<HTMLElement | null>(null);
  const worldRef = React.useRef<HTMLDivElement | null>(null);
  const hallRef = React.useRef<HTMLDivElement | null>(null);
  const washRef = React.useRef<HTMLDivElement | null>(null);
  const tablesRef = React.useRef<HTMLDivElement | null>(null);
  const directoryRef = React.useRef<HTMLDivElement | null>(null);
  const introRef = React.useRef<HTMLDivElement | null>(null);
  const focusedRef = React.useRef<HTMLDivElement | null>(null);
  const pictureRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const headingRef = React.useRef<HTMLDivElement | null>(null);
  const controlsRef = React.useRef<HTMLDivElement | null>(null);
  const orderbarRef = React.useRef<HTMLDivElement | null>(null);
  const pinBtnRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const stationTitleRef = React.useRef<HTMLHeadingElement | null>(null);

  const [navState, setNavState] = React.useState<LanternNavState>("overview");
  const [inStation, setInStation] = React.useState(false);
  const [activeStationIdx, setActiveStationIdx] = React.useState<number>(0);
  const [activeDishIdx, setActiveDishIdx] = React.useState<number>(0);
  const [closeup, setCloseup] = React.useState(false);
  const [motionOverride, setMotionOverride] = React.useState<boolean | null>(null);
  const [isTall, setIsTall] = React.useState(false);
  const [showAddonsShelf, setShowAddonsShelf] = React.useState(false);
  const [internalDetailProduct, setInternalDetailProduct] = React.useState<LanternProduct | null>(
    null
  );
  const [fullMenuOpen, setFullMenuOpen] = React.useState(false);
  const [fullMenuCategory, setFullMenuCategory] = React.useState<string>("all");
  const [fullMenuQuery, setFullMenuQuery] = React.useState("");
  const [liveStatus, setLiveStatus] = React.useState("");
  const [stepAdvanced, setStepAdvanced] = React.useState(false);

  const systemReducedMotion = React.useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
  const reducedMotion = motionOverride ?? systemReducedMotion;

  const detailProduct = internalDetailProduct;
  const isDetailOpen = Boolean(detailProduct);

  // Imperative animation engine refs (zero per-frame React state writes)
  const cameraRef = React.useRef<LaneCamera | null>(null);
  const animStateRef = React.useRef({
    W: 1280,
    H: 720,
    mobile: false,
    scale: 1,
    dy: 0,
    dirty: true,
    zoom: false,
    focus: 0,
    step: 0,
    goal: 0,
    tilt: 0,
    look: 0,
    lastFocus: 0,
    catIdx: 0,
    dishIdx: 0,
    closeup: false,
    reduced: false,
    visible: true,
  });

  React.useEffect(() => {
    animStateRef.current.reduced = reducedMotion;
    animStateRef.current.closeup = closeup;
    animStateRef.current.catIdx = activeStationIdx;
    animStateRef.current.dishIdx = activeDishIdx;
    animStateRef.current.dirty = true;
  }, [reducedMotion, closeup, activeStationIdx, activeDishIdx]);

  const activeStation = LANTERN_STATIONS[activeStationIdx] ?? LANTERN_STATIONS[0]!;
  const activeDish = activeStation.mains[activeDishIdx] ?? activeStation.mains[0]!;
  const activePage: LanternCounterPage =
    activeStation.pages.find(
      (p) => activeDishIdx >= p.startOffset && activeDishIdx < p.startOffset + p.products.length
    ) ?? activeStation.pages[0]!;

  // Prefetch a station's scene WebP on hover/focus
  const prefetchedRef = React.useRef(new Set<string>());
  const prefetchStation = React.useCallback((catIdx: number) => {
    const st = LANTERN_STATIONS[catIdx];
    if (!st) return;
    for (const pg of st.pages) {
      if (!pg.sceneImage || prefetchedRef.current.has(pg.sceneImage)) continue;
      prefetchedRef.current.add(pg.sceneImage);
      const im = new Image();
      im.src = `/menu-assets/lantern-lane/${pg.sceneImage}.webp`;
    }
  }, []);

  const panTable = React.useCallback((animated: boolean) => {
    const track = trackRef.current;
    if (!track) return;
    const s = animStateRef.current;
    const st = LANTERN_STATIONS[s.catIdx] ?? LANTERN_STATIONS[0]!;
    const pg =
      st.pages.find(
        (p) => s.dishIdx >= p.startOffset && s.dishIdx < p.startOffset + p.products.length
      ) ?? st.pages[0]!;
    const shot = pg.points[s.dishIdx - pg.startOffset] ?? { x: 50, y: 55, w: 24, h: 32, base: 74 };

    const width = s.mobile
      ? Math.max(s.W * 1.32, Math.min(s.W * 2.75, s.H * 1.26))
      : Math.max(s.W * 1.064, Math.min(s.H * 1.56, s.W * 1.31));
    const height = (width * 665) / 1182;
    const shift = s.W - width;

    let x = s.mobile
      ? Math.min(0, Math.max(shift, s.W * 0.5 - (shot.x * width) / 100))
      : (shift * shot.x) / 100;
    let y = s.mobile
      ? s.H * 0.44 - (shot.y * height) / 100
      : s.H * 0.47 - height * 0.51 + (55 - shot.y) * 0.0015 * height;

    const mag = s.closeup
      ? s.mobile
        ? 1.26
        : Math.max(1.31, Math.min(2.18, (0.49 * s.H) / ((height * shot.h) / 100)))
      : 1;

    if (s.closeup) {
      x = Math.min(0, Math.max(s.W - width * mag, s.W * 0.5 - (shot.x * width * mag) / 100));
      y = s.H * (s.mobile ? 0.44 : 0.49) - (shot.y * height * mag) / 100;
    }

    track.style.width = `${width}px`;
    track.style.height = `${height}px`;
    track.style.transition =
      animated && !s.reduced ? "transform 0.52s cubic-bezier(0.21, 0.76, 0.18, 1)" : "none";
    track.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${mag})`;
  }, []);

  // Re-pan when dish, station, or closeup changes
  React.useEffect(() => {
    panTable(true);
    animStateRef.current.dirty = true;
  }, [activeStationIdx, activeDishIdx, closeup, panTable]);

  // Mount LaneCamera + RAF loop + ResizeObserver + IntersectionObserver
  React.useEffect(() => {
    const stage = stageRef.current;
    const hall = hallRef.current;
    if (!stage || !hall) return;

    const cam = new LaneCamera(hall);
    cameraRef.current = cam;
    const s = animStateRef.current;

    const updateLayout = () => {
      s.W = stage.clientWidth || window.innerWidth;
      s.H = stage.clientHeight || window.innerHeight;
      s.mobile = s.W / s.H < 1.06;
      setIsTall(s.mobile);
      s.scale = s.mobile
        ? Math.max(s.W / 1672, Math.min((s.W * 1.75) / 1672, (s.H * 0.68) / 941))
        : Math.max(s.W / 1672, Math.min((s.W * 1.046) / 1672, s.H / 941));
      s.dy = s.mobile
        ? s.H * 0.345 - 470 * s.scale
        : s.H * 0.5 - (s.W / s.H > 2 ? 450 : 470) * s.scale;
      hall.style.transform = `translate3d(${s.W / 2 - 836 * s.scale}px, ${s.dy}px, 0) scale(${s.scale})`;
      panTable(false);
      s.dirty = true;
    };

    const projectPins = () => {
      STALL_ROUTES.forEach(([x, y, width, height], cat) => {
        const el = pinBtnRefs.current[cat];
        if (!el) return;
        const depth =
          cat === 1 ? cam.nearL(x) : cat === 2 ? cam.nearR(x) : cat === 0 ? 1 / 6.78 : 1 / 5.32;
        const [u, v, w] = cam.point(x, y, depth);
        const pos = s.W * 0.5 + s.scale * (u / w - 836);
        const py = s.dy + (v / w) * s.scale;
        const px = s.mobile ? pos : Math.max(s.W * 0.083, Math.min(s.W * 0.917, pos));
        const top = s.mobile
          ? py - (cat === 0 ? 130 : 94) * s.scale
          : s.dy + (cat >= 3 ? 339 : 293) * s.scale;
        const marker = Math.min(
          py - 47 * s.scale,
          s.dy + s.scale * ([431, 413, 437, 420, 408][cat] ?? 420)
        );
        el.style.left = `${px}px`;
        el.style.top = `${top}px`;
        el.style.width = `${width * s.scale}px`;
        el.style.height = `${py - top + height * s.scale * 0.52}px`;
        el.style.setProperty("--drop", `${Math.max(33, marker - top)}px`);
      });
    };

    const renderFrame = () => {
      const p = s.focus;
      const c = s.catIdx;
      const near = c === 1 || c === 2;
      const dir = c === 0 ? 0 : c === 1 || c === 3 ? -1 : 1;
      const stride = ease(p / 0.97);
      const turn = ease((p - (near ? 0.14 : 0.28)) / 0.58);
      const travel =
        s.step * 0.39 * (1 - stride) * (s.zoom ? 1 : ease(p / 0.55)) + stride * STALL_ROUTES[c]![4];
      const bob = Math.sin(p * Math.PI) ** 2;
      const sway = 0.021 * Math.sin(p * Math.PI * (near ? 4 : 6)) * bob;
      const bounce =
        0.014 * Math.sin(p * Math.PI * (near ? 8 : 12)) * bob +
        0.008 * Math.sin(s.step * 2 * Math.PI);
      const x = dir * (near ? 0.34 : 0.52) * turn + sway;
      const lens =
        1 +
        (near ? 1.28 : c === 0 ? 0.23 : 0.45) *
          ease((p - (near ? 0.23 : 0.15)) / (near ? 0.6 : 0.69));
      const edge =
        Math.atan2(0.789 - Math.abs(x) * 0.421, 1 - travel * 0.421) -
        Math.atan((s.mobile ? 0.495 : 0.81) / lens) -
        0.02;
      const yaw =
        dir * (near ? Math.min((s.mobile ? 0.71 : 0.51) * turn, Math.max(0, edge)) : 0.55 * turn);
      const pitch = (near ? 0.105 : 0.14) * turn;
      const blend = ease((p - (near ? 0.577 : c === 0 ? 0.67 : 0.645)) / (near ? 0.157 : 0.124));

      if (blend < 1) {
        cam.draw(x, bounce, travel, yaw, pitch, lens);
        if (p < 0.18) projectPins();
      }

      const labels = 1 - ease(p / 0.15);
      const rack = 4 * blend * (1 - blend);
      hall.style.filter = rack > 0.01 ? `blur(${(rack * 7).toFixed(2)}px)` : "";

      if (pictureRef.current) {
        pictureRef.current.style.filter = rack > 0.01 ? `blur(${(rack * 5).toFixed(2)}px)` : "";
        const close = ease((p - 0.6) / 0.4);
        const q = 1 - close;
        pictureRef.current.style.transform = `perspective(1150px) translate3d(${dir * q * s.W * (near ? 0.032 : 0.064)}px, ${q * s.H * 0.018}px, 0) rotateY(${-dir * q * 12 + s.look * 0.84}deg) rotateX(${q * (c === 3 ? 16 : 6)}deg) scale(${1 + q * (near ? 0.21 : 0.27) + Math.abs(s.look) * 0.009})`;
      }

      if (worldRef.current) worldRef.current.style.opacity = blend === 1 ? "0" : "1";
      if (washRef.current) washRef.current.style.opacity = String(labels);
      if (tablesRef.current) {
        const tablesInteractive = !s.zoom && p === 0;
        tablesRef.current.style.opacity = String(labels);
        tablesRef.current.dataset.interactive = String(tablesInteractive);
      }
      if (directoryRef.current) {
        directoryRef.current.style.opacity = String(labels);
        directoryRef.current.style.pointerEvents = !s.zoom && p === 0 ? "auto" : "none";
      }
      if (introRef.current) {
        introRef.current.style.opacity = String(labels);
        introRef.current.style.pointerEvents = !s.zoom && p === 0 ? "auto" : "none";
      }
      if (focusedRef.current) {
        const focusedInteractive = s.zoom && p > 0.9;
        focusedRef.current.style.opacity = String(blend);
        focusedRef.current.style.visibility = blend > 0.005 ? "visible" : "hidden";
        focusedRef.current.dataset.interactive = String(focusedInteractive);
      }

      const ui = ease((p - 0.77) / 0.2);
      if (headingRef.current) headingRef.current.style.opacity = String(ui);
      if (controlsRef.current) controlsRef.current.style.opacity = String(ui);
      if (orderbarRef.current) orderbarRef.current.style.opacity = String(ui);

      // State transitions at exact arrival / return completion
      if (p === 1 && s.zoom && s.lastFocus !== 1) {
        setNavState("atStation");
        const st = LANTERN_STATIONS[s.catIdx]!;
        setLiveStatus(`${st.shortLabel} kitchen. Select a dish or use arrow keys.`);
        stationTitleRef.current?.focus({ preventScroll: true });
      } else if (p === 0 && !s.zoom && s.lastFocus > 0) {
        setNavState("overview");
        setLiveStatus("Back in Lantern Lane. Choose a kitchen.");
      }
      s.lastFocus = p;
    };

    updateLayout();
    renderFrame();

    const ro = new ResizeObserver(updateLayout);
    ro.observe(stage);

    const io = new IntersectionObserver(
      (entries) => {
        s.visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(stage);

    let rafId = 0;
    let prevTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(210, now - prevTime);
      prevTime = now;

      if (s.visible) {
        const approach = (v: number, end: number, ms: number) =>
          s.reduced || Math.abs(v - end) < 0.0001
            ? end
            : v + Math.sign(end - v) * Math.min(Math.abs(end - v), dt / ms);

        const dur = s.zoom ? STALL_ROUTES[s.catIdx]![5] : 1650;
        const nextFocus = approach(s.focus, s.zoom ? 1 : 0, dur);
        if (nextFocus === 0 && s.focus > 0) {
          s.goal = 0;
          s.step = 0;
          setStepAdvanced(false);
        }
        const nextStep = approach(s.step, s.goal, 870);
        const nextLook = s.reduced
          ? 0
          : Math.abs(s.tilt - s.look) < 0.005
            ? s.tilt
            : mix(s.look, s.tilt, 0.13);

        if (nextStep !== s.step || nextFocus !== s.focus || nextLook !== s.look || s.dirty) {
          s.step = nextStep;
          s.focus = nextFocus;
          s.look = nextLook;
          renderFrame();
          s.dirty = false;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      cam.destroy();
      cameraRef.current = null;
    };
  }, [panTable]);

  // Actions
  const visitStation = React.useCallback(
    (catIdx: number) => {
      const s = animStateRef.current;
      prefetchStation(catIdx);
      setActiveStationIdx(catIdx);
      setActiveDishIdx(0);
      setCloseup(false);
      setShowAddonsShelf(false);
      setInStation(true);
      s.catIdx = catIdx;
      s.dishIdx = 0;
      s.goal = s.step;
      s.zoom = true;
      s.tilt = 0;
      s.dirty = true;
      if (s.reduced) {
        s.focus = 1;
        setNavState("atStation");
      } else {
        setNavState("walking");
      }
      setLiveStatus(`Walking to ${LANTERN_STATIONS[catIdx]!.shortLabel}`);
    },
    [prefetchStation]
  );

  const returnToLane = React.useCallback(() => {
    const s = animStateRef.current;
    setCloseup(false);
    setShowAddonsShelf(false);
    setInStation(false);
    s.zoom = false;
    s.tilt = 0;
    s.dirty = true;
    if (s.reduced || s.focus === 0) {
      s.focus = 0;
      s.step = 0;
      s.goal = 0;
      setStepAdvanced(false);
      setNavState("overview");
    } else {
      setNavState("returning");
    }
  }, []);

  const skipWalk = React.useCallback(() => {
    const s = animStateRef.current;
    if (s.zoom) {
      s.focus = 1;
      setNavState("atStation");
    } else {
      s.focus = 0;
      s.step = 0;
      s.goal = 0;
      setStepAdvanced(false);
      setNavState("overview");
    }
    s.dirty = true;
  }, []);

  const advanceLaneStep = React.useCallback(() => {
    const s = animStateRef.current;
    if (s.zoom) return;
    if (s.goal > 0.85) {
      visitStation(0); // Walk straight into Yang Chao
      return;
    }
    s.goal = 1;
    s.dirty = true;
    setStepAdvanced(true);
  }, [visitStation]);

  const stepBackLane = React.useCallback(() => {
    const s = animStateRef.current;
    s.goal = 0;
    s.dirty = true;
    setStepAdvanced(false);
  }, []);

  const cycleDish = React.useCallback(
    (dir: -1 | 1) => {
      const len = activeStation.mains.length;
      setActiveDishIdx((prev) => (prev + dir + len) % len);
    },
    [activeStation.mains.length]
  );

  const openDish = React.useCallback((product: LanternProduct) => {
    setFullMenuOpen(false);
    setInternalDetailProduct(product);
    setNavState("dishDetail");
  }, []);

  const closeDetail = React.useCallback(() => {
    setInternalDetailProduct(null);
    setNavState(animStateRef.current.zoom ? "atStation" : "overview");
  }, []);

  const openFullMenuModal = React.useCallback((categoryId = "all") => {
    setFullMenuCategory(categoryId);
    setFullMenuQuery("");
    setFullMenuOpen(true);
  }, []);

  // Respond when user clicks a card in THE TAW LINEUP above
  const lastReqNonceRef = React.useRef<number>(0);
  React.useEffect(() => {
    if (!externalStationRequest || externalStationRequest.nonce === lastReqNonceRef.current) return;
    lastReqNonceRef.current = externalStationRequest.nonce;
    const catIdx = externalStationRequest.catIdx;
    const timer = window.setTimeout(() => {
      visitStation(catIdx);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [externalStationRequest, visitStation]);

  // Keyboard navigation when focused inside Lantern Lane (disabled when detail modal open)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isDetailOpen) return;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.6 && rect.bottom > window.innerHeight * 0.4;
      if (!inView) return;

      if (animStateRef.current.zoom) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          cycleDish(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          cycleDish(1);
        } else if (e.key === "Escape") {
          returnToLane();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDetailOpen, cycleDish, returnToLane]);

  const effectiveState: LanternNavState = isDetailOpen ? "dishDetail" : navState;
  const isAtOrWalkingToStation =
    effectiveState === "walking" ||
    effectiveState === "atStation" ||
    effectiveState === "returning" ||
    (effectiveState === "dishDetail" && inStation);

  return (
    <>
      <div
        ref={stageRef as React.RefObject<HTMLDivElement>}
        className={cn("ll-section", reducedMotion && "ll-still", isTall && "ll-tall")}
        role="region"
        aria-label="TAKE A WOK Lantern Lane interactive 3D walking menu"
        data-lane-state={effectiveState}
        data-active-station={activeStation.categoryId}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse" && animStateRef.current.zoom && !isDetailOpen) {
            animStateRef.current.tilt = (e.clientX / (animStateRef.current.W || 1280)) * 2 - 1;
          }
        }}
      >
        {/* 2.5D Perspective Layered World (kitchen.webp + lane.webp + wok fire + embers) */}
        <div className="ll-world" ref={worldRef} aria-hidden="true">
          <div className="ll-hall" ref={hallRef} />
        </div>
        <div className="ll-wash" ref={washRef} aria-hidden="true" />

        {/* Scoped Controls Bar (Restrained: Complete Menu badge / All kitchens / Full menu / Tray) */}
        <div className="ll-topbar">
          <div className="ll-topbar-group">
            {isAtOrWalkingToStation ? (
              <button type="button" className="ll-pill-btn" onClick={returnToLane} data-ll-back>
                <LayoutGrid className="h-4 w-4 text-[#f4cb7e]" aria-hidden="true" />
                <span>All kitchens</span>
              </button>
            ) : (
              <span className="ll-overview-kicker">Complete Menu · 45 Items</span>
            )}
          </div>

          <div className="ll-topbar-group">
            <button
              type="button"
              className="ll-pill-btn"
              onClick={() => openFullMenuModal("all")}
              data-ll-full-menu
            >
              <Search className="h-4 w-4 text-[#f4cb7e]" aria-hidden="true" />
              <span>Full menu</span>
            </button>
            <button
              type="button"
              className="ll-pill-btn"
              onClick={onOpenTray}
              aria-label={`Open order tray with ${totalCartQty} items`}
              data-ll-tray
            >
              <ShoppingBag className="h-4 w-4 text-[#f4cb7e]" aria-hidden="true" />
              <span>Tray</span>
              <span className="ll-tray-count">{totalCartQty}</span>
            </button>
          </div>
        </div>

        {/* 5 Physical Station Pins on Wide Lane */}
        <div
          className="ll-tables"
          ref={tablesRef}
          data-interactive="true"
          role="group"
          aria-label="Choose a kitchen"
        >
          {PIN_DISPLAY_ORDER.map((catIdx) => {
            const st = LANTERN_STATIONS[catIdx]!;
            return (
              <button
                key={st.categoryId}
                ref={(el) => {
                  pinBtnRefs.current[catIdx] = el;
                }}
                type="button"
                className={cn("ll-pin-btn", catIdx === 0 && "ll-pin-primary")}
                aria-label={`Walk to ${st.shortLabel}`}
                data-station-pin={st.categoryId}
                onClick={() => visitStation(catIdx)}
                onPointerEnter={() => prefetchStation(catIdx)}
                onFocus={() => prefetchStation(catIdx)}
              >
                <span className="ll-pin-label">
                  <MapPin aria-hidden="true" />
                  {st.shortLabel}
                </span>
                <i className="ll-pin-stem" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {/* Wide Lane Prompt ("Explore the kitchens" / "Scroll to walk") */}
        <div className="ll-intro" ref={introRef}>
          <h2 className="ll-intro-title">Explore the kitchens</h2>
          <button type="button" className="ll-cue-btn" onClick={advanceLaneStep}>
            <span className="ll-mouse" aria-hidden="true" />
            <span>
              {stepAdvanced
                ? "Visit Yang Chao"
                : isTall
                  ? "Tap to walk in"
                  : "Scroll or click to walk"}
            </span>
          </button>
        </div>

        {/* Mobile Portrait Circular Directory (all 5 kitchens immediately reachable) */}
        <div className="ll-directory" ref={directoryRef} aria-label="Walk to a kitchen">
          <div className="ll-directory-rows">
            {PIN_DISPLAY_ORDER.map((catIdx) => {
              const st = LANTERN_STATIONS[catIdx]!;
              return (
                <button
                  key={st.categoryId}
                  type="button"
                  className="ll-dir-btn"
                  data-station-dir={st.categoryId}
                  aria-label={`Walk to ${st.shortLabel}`}
                  onClick={() => visitStation(catIdx)}
                >
                  <img src={st.heroImage} alt="" loading="lazy" />
                  <span>{st.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Focused Counter Close-Up View (Arrived at Station) */}
        <div
          className="ll-focused"
          ref={focusedRef}
          data-interactive="false"
          style={{ opacity: 0, visibility: "hidden" }}
          aria-label={`${activeStation.shortLabel} counter`}
        >
          <div className="ll-picture" ref={pictureRef}>
            <div className="ll-track" ref={trackRef}>
              {activePage.sceneImage ? (
                <div
                  key={activePage.id}
                  className="ll-composition"
                  style={{
                    backgroundImage: `url(/menu-assets/lantern-lane/${activePage.sceneImage}.webp)`,
                    backgroundPosition: `50% ${activePage.sceneSide ? "99.8%" : "0.2%"}`,
                  }}
                >
                  {activePage.points.map((pt, j) => {
                    const dish = activePage.products[j];
                    if (!dish) return null;
                    const globalIdx = activePage.startOffset + j;
                    const isSelected = globalIdx === activeDishIdx;
                    return (
                      <button
                        key={dish.id}
                        type="button"
                        className="ll-hotspot"
                        aria-pressed={isSelected}
                        aria-label={`${dish.name} ${formatProductPriceLabel(dish)}`}
                        data-plate-id={dish.id}
                        style={
                          {
                            left: `${pt.x}%`,
                            top: `${pt.y}%`,
                            width: `${pt.w}%`,
                            height: `${pt.h}%`,
                            "--edge": `${50 + (100 * (pt.base - pt.y)) / pt.h}%`,
                            "--round":
                              activeStationIdx === 3
                                ? "31%"
                                : activeStationIdx === 4
                                  ? "10%"
                                  : activeStationIdx === 2
                                    ? "24%"
                                    : "17%",
                          } as React.CSSProperties
                        }
                        onPointerEnter={(e) => {
                          if (!isTall && !closeup && e.pointerType === "mouse") {
                            setActiveDishIdx(globalIdx);
                          }
                        }}
                        onClick={() => {
                          if (isTall && !isSelected) {
                            setActiveDishIdx(globalIdx);
                            return;
                          }
                          setActiveDishIdx(globalIdx);
                          openDish(dish);
                        }}
                      >
                        <i aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>

          <div className="ll-focus-shade" aria-hidden="true" />

          {/* Station Title & Tools */}
          <div className="ll-station-head" ref={headingRef} style={{ opacity: 0 }}>
            <h2 className="ll-station-title" ref={stationTitleRef} tabIndex={-1}>
              {activeStation.shortLabel}
            </h2>
            <div className="ll-station-tools">
              <button
                type="button"
                className="ll-tool-link"
                onClick={() => openFullMenuModal(activeStation.categoryId)}
              >
                All {activeStation.mains.length} dishes
              </button>
              <button
                type="button"
                className="ll-tool-link"
                aria-pressed={closeup}
                onClick={() => setCloseup((c) => !c)}
              >
                {closeup ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Table view</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Close-up</span>
                  </>
                )}
              </button>
              {activeStation.addons.length > 0 ? (
                <button
                  type="button"
                  className="ll-tool-link"
                  aria-pressed={showAddonsShelf}
                  data-ll-addons-toggle
                  onClick={() => setShowAddonsShelf((v) => !v)}
                >
                  <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add-ons ({activeStation.addons.length})</span>
                </button>
              ) : null}
            </div>
          </div>

          {/* Prev / Next Arrows */}
          <div ref={controlsRef} style={{ opacity: 0 }}>
            <button
              type="button"
              className="ll-nav-arrow ll-nav-prev"
              aria-label="Previous dish"
              data-ll-prev
              onClick={() => cycleDish(-1)}
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ll-nav-arrow ll-nav-next"
              aria-label="Next dish"
              data-ll-next
              onClick={() => cycleDish(1)}
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {/* Reachable Standalone Add-Ons Shelf (for Yang Chao & Burgers) */}
          {showAddonsShelf && activeStation.addons.length > 0 ? (
            <div
              className="ll-addons-shelf"
              role="region"
              aria-label={`${activeStation.shortLabel} add-ons`}
            >
              <div className="ll-addons-shelf-head">
                <h3>{activeStation.shortLabel} Add-Ons</h3>
                <button
                  type="button"
                  className="ll-tool-link"
                  onClick={() => setShowAddonsShelf(false)}
                >
                  Close
                </button>
              </div>
              <div className="ll-addons-shelf-list">
                {activeStation.addons.map((ao) => (
                  <button
                    key={ao.id}
                    type="button"
                    className="ll-addon-tile"
                    data-addon-id={ao.id}
                    onClick={() => openDish(ao)}
                  >
                    <span>{ao.name}</span>
                    <b>{formatPhp(ao.priceMin)}</b>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Bottom Dish Selection Bar */}
          <div className="ll-orderbar" ref={orderbarRef} style={{ opacity: 0 }}>
            <div aria-live="polite">
              <div className="ll-selection-meta">
                Dish {activeDishIdx + 1} of {activeStation.mains.length} · Page{" "}
                {activePage.pageIdx + 1}/{activeStation.pages.length}
              </div>
              <div className="ll-selection-row">
                <h3 className="ll-selection-name" data-ll-dish-name>
                  {activeDish.name}
                </h3>
                <span className="ll-selection-price">{formatProductPriceLabel(activeDish)}</span>
              </div>
            </div>

            <button
              type="button"
              className="ll-primary-cta"
              data-ll-choose-btn
              onClick={() => openDish(activeDish)}
            >
              {activeDish.options.length > 1 ? "Choose options" : "View dish"}
            </button>
          </div>
        </div>

        {/* Footer Controls: Motion On/Off + Step Back + Skip Walk */}
        <div className="ll-footer">
          <button
            type="button"
            className="ll-foot-btn"
            aria-pressed={!reducedMotion}
            data-ll-motion-btn
            onClick={() => setMotionOverride(!reducedMotion)}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#f4cb7e]" aria-hidden="true" />
            <span>Motion {reducedMotion ? "off" : "on"}</span>
          </button>

          <div style={{ display: "inline-flex", gap: "8px" }}>
            {stepAdvanced && effectiveState === "overview" ? (
              <button type="button" className="ll-foot-btn" onClick={stepBackLane}>
                Step back
              </button>
            ) : null}
            {(effectiveState === "walking" || effectiveState === "returning") && !reducedMotion ? (
              <button type="button" className="ll-foot-btn" onClick={skipWalk} data-ll-skip-walk>
                {effectiveState === "walking" ? "Skip walk" : "Skip return"}
              </button>
            ) : null}
          </div>
        </div>

        <div className="sr-only" role="status" aria-live="polite">
          {liveStatus}
        </div>
      </div>

      {/* Searchable Full Menu Overlay (all 45 canonical dishes & add-ons) */}
      {fullMenuOpen ? (
        <div
          className="ll-detail-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Full Take A Wok menu search"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFullMenuOpen(false);
          }}
        >
          <div className="ll-fullmenu-dialog">
            <button
              type="button"
              className="ll-detail-close"
              aria-label="Close full menu"
              onClick={() => setFullMenuOpen(false)}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <h2 className="ll-detail-title" style={{ paddingRight: "44px" }}>
              Full Menu
            </h2>

            <label className="ll-fullmenu-search" aria-label="Search all 45 dishes and add-ons">
              <Search className="h-4 w-4 text-[#f4cb7e]" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search 37 dishes & 8 add-ons…"
                value={fullMenuQuery}
                onChange={(e) => setFullMenuQuery(e.target.value)}
                data-ll-search-input
                autoFocus
              />
            </label>

            <div className="ll-fullmenu-filters" role="tablist" aria-label="Filter full menu">
              {[
                { id: "all", label: "All (45)" },
                { id: "best-sellers", label: "★ Best Sellers" },
                ...LANTERN_STATIONS.map((s) => ({
                  id: s.categoryId,
                  label: s.shortLabel,
                })),
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={fullMenuCategory === tab.id}
                  className={cn("ll-opt-pill", fullMenuCategory === tab.id && "active")}
                  onClick={() => setFullMenuCategory(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="ll-fullmenu-results">
              {LANTERN_STATIONS.filter(
                (st) =>
                  fullMenuQuery.trim().length > 0 ||
                  fullMenuCategory === "all" ||
                  fullMenuCategory === "best-sellers" ||
                  st.categoryId === fullMenuCategory
              ).map((st) => {
                const q = fullMenuQuery.trim().toLowerCase();
                const combined = [...st.mains, ...st.addons].filter((p) => {
                  if (fullMenuCategory === "best-sellers" && !p.badge) return false;
                  if (!q) return true;
                  return [p.name, p.description, st.name, ...p.ingredients]
                    .join(" ")
                    .toLowerCase()
                    .includes(q);
                });
                if (combined.length === 0) return null;
                return (
                  <React.Fragment key={st.categoryId}>
                    <h3 className="ll-fullmenu-cat-head">{st.shortLabel}</h3>
                    {combined.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        className="ll-fullmenu-row"
                        data-fullmenu-id={prod.id}
                        onClick={() => openDish(prod)}
                      >
                        {prod.image ? (
                          <img src={prod.image} alt="" loading="lazy" />
                        ) : (
                          <span className="ll-fullmenu-addon-icon">ADD</span>
                        )}
                        <span>
                          <strong style={{ display: "block", fontSize: "14px" }}>
                            {prod.name}
                          </strong>
                          <small style={{ color: "rgba(255,244,223,0.62)", fontSize: "11.5px" }}>
                            {prod.kind === "addon"
                              ? "Standalone add-on"
                              : (prod.badge ?? st.shortLabel)}
                          </small>
                        </span>
                        <b>{formatProductPriceLabel(prod)}</b>
                      </button>
                    ))}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* Reusable Accessible Dish Detail Modal */}
      <LanternDishDetail
        key={detailProduct?.id ?? "closed"}
        product={detailProduct}
        onClose={closeDetail}
        onAddToCart={onAddToCart}
        onOpenTray={onOpenTray}
      />
    </>
  );
}
