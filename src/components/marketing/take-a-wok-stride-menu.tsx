"use client";

import * as React from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  FEAST_DISCOUNT_PHP,
  TAW_CATEGORIES,
  type TawBackCard,
  type TawCategory,
  type TawDrillItem,
} from "@/lib/menu/take-a-wok-menu-data";
import "./take-a-wok-stride-menu.css";

interface DeckItem {
  key: string;
  kind: "category" | "dish";
  catIdx: number;
  cat: TawCategory;
  dish?: TawDrillItem;
  name: string;
  num: string;
  cardLabel: string;
  cardSub: string;
  subtitle: string;
  priceLabel: string;
  ingredients: string[];
  image: string;
  bgImage: string;
  accent: string;
  accentSoft: string;
  backCard: TawBackCard;
}

interface CartEntry {
  key: string;
  name: string;
  detail: string;
  price: number;
  image: string;
  qty: number;
}

interface DishMeshBar {
  group: THREE.Group;
  frontMat: THREE.MeshPhysicalMaterial;
  backMat: THREE.MeshPhysicalMaterial;
  shadowMesh: THREE.Mesh;
  shadowMat: THREE.MeshBasicMaterial;
  texKey: string | null;
  slotK: number;
}

interface CardPlacement {
  x: number;
  y: number;
  h: number;
  rz: number;
  ry: number;
  rx: number;
  z: number;
  op: number;
  shadow: number;
  sx?: number;
  sy?: number;
}

interface SlideTween {
  from: number;
  to: number;
  start: number;
  dur: number;
  firedUI: boolean;
  dir: number;
  nextMod: number;
}

interface FeastDishPick {
  id: string;
  name: string;
  price: number;
  image: string;
  catName: string;
  accent: string;
  glowRgb: string;
}

interface FlipTween {
  from: number;
  to: number;
  start: number;
  dur: number;
  swapped: boolean;
  step: number;
}

declare global {
  interface Window {
    __TAW_MENU_READY__?: boolean;
    __TAW_HERO_CARD_BOUNDS__?: {
      top: number;
      bottom: number;
      left: number;
      right: number;
      h: number;
    } | null;
    __TAW_INSIDE_CARD_BOUNDS__?: {
      top: number;
      bottom: number;
      left: number;
      right: number;
      h: number;
    } | null;
  }
}

const CATS = TAW_CATEGORIES;
const BH = 1.44;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const sineIO = (t: number) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;
const mod = (n: number, m: number) => ((n % m) + m) % m;

function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number) {
  const ax = 3 * p1x - 3 * p2x + 1;
  const bx = 3 * p2x - 6 * p1x;
  const cx = 3 * p1x;
  const ay = 3 * p1y - 3 * p2y + 1;
  const by = 3 * p2y - 6 * p1y;
  const cy = 3 * p1y;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x: number) => {
    let t = clamp(x);
    for (let i = 0; i < 6; i++) {
      const err = sx(t) - x;
      if (Math.abs(err) < 1e-4) break;
      const d = dx(t);
      if (Math.abs(d) < 1e-5) break;
      t -= err / d;
    }
    return sy(clamp(t));
  };
}

const glideEase = cubicBezier(0.25, 0.75, 0.2, 1);

const ARC_SLOTS = [
  { dx: 0, dy: 0, h: 404, rz: 0, ry: 0 },
  { dx: 268, dy: 20, h: 310, rz: 5, ry: 18 },
  { dx: 494, dy: 42, h: 282, rz: 9, ry: 28 },
  { dx: 708, dy: 68, h: 262, rz: 13, ry: 36 },
  { dx: 904, dy: 96, h: 246, rz: 16, ry: 42 },
];

const STEP_ANGLES = [0, 180, 360];
const STEP_TITLES = ["VISUALIZATION", "DETAILS & INGREDIENTS", "3D SPIN SHOWCASE"];
const STEP_SCROLL_TARGETS = [0.12, 0.46, 0.72];

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function buildCategoryDeck(): DeckItem[] {
  return CATS.map((cat, idx) => ({
    key: `cat-${cat.id}`,
    kind: "category",
    catIdx: idx,
    cat,
    name: cat.name,
    num: cat.num,
    cardLabel: cat.name,
    cardSub: `FROM ₱${cat.startingPrice} · ${cat.drillItems.length} ITEMS`,
    subtitle: `${cat.tagline} · Starting at ₱${cat.startingPrice}`,
    priceLabel: `FROM ₱${cat.startingPrice}`,
    ingredients: cat.ingredients,
    image: cat.image,
    bgImage: cat.bgImage,
    accent: cat.accent,
    accentSoft: cat.accentSoft,
    backCard: cat.backCard,
  }));
}

function buildDishDeck(catIdx: number): DeckItem[] {
  const cat = CATS[catIdx]!;
  return cat.drillItems.map((dish, idx) => {
    const priceStr = dish.wingPack
      ? "₱110 / ₱150 / ₱215"
      : dish.alaCarte
        ? `₱${dish.alaCarte} / ₱${dish.price}`
        : `₱${dish.price}`;
    const rows = dish.wingPack
      ? [
          { label: "Wings 2 pcs w/ Garlic Rice", value: "₱110" },
          { label: "Wings 4 pcs Pack", value: "₱150" },
          { label: "Wings 6 pcs Pack", value: "₱215" },
          { label: "Combo 10 (YC + Noodles + 2pcs)", value: "₱185" },
        ]
      : dish.alaCarte
        ? [
            { label: `${dish.name} (Ala Carte)`, value: `₱${dish.alaCarte}` },
            { label: `${dish.name} w/ Yang Chao`, value: `₱${dish.price}` },
            { label: "Add Plain Rice", value: "₱25" },
            { label: "Add Garlic Rice", value: "₱30" },
            { label: "Add Fried Noodles", value: "₱40" },
          ]
        : [
            { label: dish.name, value: `₱${dish.price}` },
            { label: `Category: ${cat.name}`, value: "MADE TO ORDER" },
            ...(cat.id === "burgers"
              ? [
                  { label: "Add Sliced Cheddar", value: "₱25" },
                  { label: "Add Crispy Bacon Strip", value: "₱55" },
                  { label: "Add Side Fries", value: "₱30" },
                ]
              : []),
          ];
    return {
      key: `dish-${dish.id}`,
      kind: "dish",
      catIdx,
      cat,
      dish,
      name: dish.name,
      num: String(idx + 1).padStart(2, "0"),
      cardLabel: dish.name,
      cardSub: priceStr,
      subtitle: dish.description || dish.subtitle,
      priceLabel: priceStr,
      ingredients: dish.ingredients || cat.ingredients,
      image: dish.image,
      bgImage: cat.bgImage,
      accent: cat.accent,
      accentSoft: cat.accentSoft,
      backCard: {
        subtitle: `${cat.name} · DISH DETAILS`,
        rows,
        comboTitle: dish.badge ? `${dish.badge.toUpperCase()} · ${priceStr}` : priceStr,
        comboNote: dish.description || dish.subtitle,
        footerNote: "TAKE A WOK · FRESHLY PREPARED TO ORDER",
      },
    };
  });
}

function buildFrontTexture(item: DeckItem, img: HTMLImageElement) {
  const W = 720;
  const H = Math.round(W * BH);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  // 3-zone frameless obsidian card:
  //   Top header strip (10..80) -> Category label + pill badge (NEVER touches photo!)
  //   Center food photo (80..H-152) -> 100% UNOBSTRUCTED dish photography
  //   Bottom caption band (H-152..H-10) -> Clean dish name + price only
  const headerH = 82;
  const footerH = 152;
  const photoTop = headerH;
  const photoH = H - headerH - footerH;

  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundedRectPath(ctx, 8, 8, W - 16, H - 16, 42);
  ctx.clip();

  // Solid obsidian base for top & bottom bands
  ctx.fillStyle = "#0A0705";
  ctx.fillRect(0, 0, W, H);

  // Center food photo zone — zero badges or text over the burger/food!
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, photoTop, W, photoH);
  ctx.clip();
  const s = Math.max(W / img.naturalWidth, photoH / img.naturalHeight);
  const dw = img.naturalWidth * s;
  const dh = img.naturalHeight * s;
  ctx.drawImage(img, (W - dw) / 2, photoTop + (photoH - dh) / 2, dw, dh);
  // Subtle edge vignette only at very top & bottom seam (never obscures food)
  const topFade = ctx.createLinearGradient(0, photoTop, 0, photoTop + 28);
  topFade.addColorStop(0, "rgba(10,7,5,0.65)");
  topFade.addColorStop(1, "rgba(10,7,5,0)");
  ctx.fillStyle = topFade;
  ctx.fillRect(0, photoTop, W, 28);
  const botFade = ctx.createLinearGradient(0, photoTop + photoH - 36, 0, photoTop + photoH);
  botFade.addColorStop(0, "rgba(10,7,5,0)");
  botFade.addColorStop(1, "rgba(10,7,5,0.75)");
  ctx.fillStyle = botFade;
  ctx.fillRect(0, photoTop + photoH - 36, W, 36);
  ctx.restore();

  // Gold hairline dividers framing the food window cleanly
  ctx.strokeStyle = "rgba(232, 190, 102, 0.32)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(26, photoTop);
  ctx.lineTo(W - 26, photoTop);
  ctx.moveTo(26, photoTop + photoH);
  ctx.lineTo(W - 26, photoTop + photoH);
  ctx.stroke();

  // Top Header Strip: category label + optional badge cleanly separated
  const badgeText = item.dish?.badge ? item.dish.badge.toUpperCase() : "";
  const catText = item.kind === "dish" ? item.cat.name : "TAKE A WOK";
  if (badgeText) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#E8BE66";
    ctx.font = '700 20px Georgia, "Times New Roman", serif';
    ctx.fillText(catText, 38, 52);

    const isNew = badgeText.includes("NEW");
    ctx.font = "800 18px ui-monospace, Consolas, monospace";
    const label = isNew ? badgeText : `★ ${badgeText}`;
    const bw = ctx.measureText(label).width + 32;
    const bx = W - 36 - bw;
    const by = 22;
    roundedRectPath(ctx, bx, by, bw, 38, 19);
    ctx.fillStyle = isNew ? "#2A110E" : "#140E08";
    ctx.fill();
    ctx.strokeStyle = isNew ? "#F27868" : "#E8BE66";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = isNew ? "#FFDAD5" : "#F7CE72";
    ctx.fillText(label, bx + bw / 2, by + 25);
  } else {
    ctx.textAlign = "center";
    ctx.fillStyle = "#E8BE66";
    ctx.font = '700 21px Georgia, "Times New Roman", serif';
    ctx.fillText(catText, W / 2, 52);
  }

  // Bottom Caption Band: crisp dish name + clean price only
  ctx.textAlign = "center";
  let fontSize = 40;
  ctx.font = `800 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
  while (ctx.measureText(item.cardLabel).width > W - 88 && fontSize > 24) {
    fontSize -= 2;
    ctx.font = `800 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
  }
  ctx.fillStyle = "#FFF4D8";
  ctx.fillText(item.cardLabel, W / 2, H - 84);

  ctx.fillStyle = "#F2C767";
  ctx.font = "700 23px ui-monospace, Consolas, monospace";
  ctx.fillText(item.cardSub, W / 2, H - 38);

  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, 10, 10, W - 20, H - 20, 40);
  const rim = ctx.createLinearGradient(0, 0, W, H);
  rim.addColorStop(0, "#FFF4D8");
  rim.addColorStop(0.35, "#E8BE66");
  rim.addColorStop(0.7, "#A96C1C");
  rim.addColorStop(1, "#F4CE7C");
  ctx.strokeStyle = rim;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function buildBackTexture(item: DeckItem) {
  const W = 720;
  const H = Math.round(W * BH);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundedRectPath(ctx, 8, 8, W - 16, H - 16, 42);
  ctx.clip();

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#17110C");
  bg.addColorStop(0.5, "#0B0806");
  bg.addColorStop(1, "#160F0A");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 160, 20, W / 2, 160, 420);
  glow.addColorStop(0, item.accentSoft);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.fillStyle = "#FFF4D8";
  ctx.font = '700 38px Georgia, "Times New Roman", serif';
  ctx.fillText("TAKE A WOK", W / 2, 86);

  ctx.fillStyle = "#E8BE66";
  ctx.font = "700 22px ui-monospace, Consolas, monospace";
  ctx.fillText(item.cardLabel, W / 2, 126);

  const px = 46;
  const py = 156;
  const pw = W - 92;
  const rows = item.backCard.rows;
  const rowGap = rows.length <= 5 ? 58 : Math.min(54, Math.floor(390 / rows.length));
  const ph = Math.min(485, 86 + rows.length * rowGap + 14);

  roundedRectPath(ctx, px, py, pw, ph, 22);
  ctx.fillStyle = "rgba(7, 5, 4, 0.9)";
  ctx.fill();
  ctx.strokeStyle = "rgba(232, 190, 102, 0.44)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#E8BE66";
  ctx.font = "700 19px ui-monospace, Consolas, monospace";
  ctx.fillText(item.backCard.subtitle, px + 28, py + 42);

  ctx.strokeStyle = "rgba(232, 190, 102, 0.36)";
  ctx.beginPath();
  ctx.moveTo(px + 28, py + 60);
  ctx.lineTo(px + pw - 28, py + 60);
  ctx.stroke();

  rows.forEach((r, idx) => {
    const y = py + 104 + idx * rowGap;
    ctx.textAlign = "left";
    ctx.fillStyle = "#FFF4D8";
    ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(r.label, px + 28, y);

    ctx.textAlign = "right";
    ctx.fillStyle = "#F2C767";
    ctx.font = "700 25px ui-monospace, Consolas, monospace";
    ctx.fillText(r.value, px + pw - 28, y);

    if (idx < rows.length - 1) {
      ctx.strokeStyle = "rgba(232, 190, 102, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 28, y + 18);
      ctx.lineTo(px + pw - 28, y + 18);
      ctx.stroke();
    }
  });

  let nextY = py + ph + 20;
  const ingredients = item.ingredients || [];
  if (ingredients.length && nextY + 170 < H - 230) {
    const ih = 158;
    roundedRectPath(ctx, px, nextY, pw, ih, 20);
    ctx.fillStyle = "rgba(18, 12, 8, 0.94)";
    ctx.fill();
    ctx.strokeStyle = "rgba(232, 190, 102, 0.38)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#E8BE66";
    ctx.font = "700 19px ui-monospace, Consolas, monospace";
    ctx.fillText("SIGNATURE INGREDIENTS", px + 28, nextY + 38);

    ctx.fillStyle = "#FFF4D8";
    ctx.font = '600 22px "Segoe UI", system-ui, sans-serif';
    const ingLine = ingredients.join("  •  ");
    const words = ingLine.split(" ");
    let line = "";
    let ly = nextY + 80;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > pw - 56) {
        ctx.fillText(line, px + 28, ly);
        line = w;
        ly += 33;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, px + 28, ly);
    nextY += ih + 20;
  }

  const ch = Math.max(150, H - nextY - 84);
  roundedRectPath(ctx, px, nextY, pw, ch, 22);
  ctx.fillStyle = "rgba(232, 190, 102, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(232, 190, 102, 0.58)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#FFF4D8";
  ctx.font = "700 24px ui-monospace, Consolas, monospace";
  ctx.fillText(item.backCard.comboTitle, W / 2, nextY + 46);

  ctx.fillStyle = "rgba(255, 244, 216, 0.94)";
  ctx.font = '500 22px "Segoe UI", system-ui, sans-serif';
  const words = item.backCard.comboNote.split(" ");
  let line = "";
  let ly = nextY + 88;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > pw - 58) {
      ctx.fillText(line, W / 2, ly);
      line = w;
      ly += 31;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, W / 2, ly);

  ctx.fillStyle = "rgba(232, 190, 102, 0.85)";
  ctx.font = "600 16px ui-monospace, Consolas, monospace";
  ctx.fillText(item.backCard.footerNote, W / 2, H - 46);

  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, 10, 10, W - 20, H - 20, 40);
  ctx.strokeStyle = "#E8BE66";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCardGeometries() {
  const mkSurf = (sign: number) => {
    const g = new THREE.PlaneGeometry(1, BH, 28, 42);
    const posAttr = g.attributes.position!;
    const uvAttr = g.attributes.uv!;
    for (let i = 0; i < posAttr.count; i++) {
      const u = uvAttr.getX(i);
      const v = uvAttr.getY(i);
      const ex = Math.abs(2 * u - 1);
      const ey = Math.abs(2 * v - 1);
      const bx = Math.pow(Math.max(0, 1 - Math.pow(ex, 8)), 0.4);
      const by = Math.pow(Math.max(0, 1 - Math.pow(ey, 8)), 0.4);
      posAttr.setZ(i, (0.008 + 0.042 * bx * by) * sign);
      if (sign < 0) uvAttr.setX(i, 1 - u);
    }
    if (sign < 0 && g.index) {
      const idx = g.index;
      for (let i = 0; i < idx.count; i += 3) {
        const b = idx.getX(i + 1);
        idx.setX(i + 1, idx.getX(i + 2));
        idx.setX(i + 2, b);
      }
    }
    g.computeVertexNormals();
    return g;
  };
  return { front: mkSurf(1), back: mkSurf(-1) };
}

function createShadowTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
  g.addColorStop(0, "rgba(0,0,0,0.68)");
  g.addColorStop(0.55, "rgba(0,0,0,0.26)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function TakeAWokStrideMenu() {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const ambientRef = React.useRef<HTMLCanvasElement | null>(null);
  const glRef = React.useRef<HTMLCanvasElement | null>(null);
  const flavorsRef = React.useRef<HTMLElement | null>(null);
  const flavorsPinRef = React.useRef<HTMLDivElement | null>(null);
  const heroBgBaseRef = React.useRef<HTMLDivElement | null>(null);
  const heroBgRevealRef = React.useRef<HTMLDivElement | null>(null);
  const insideBgBaseRef = React.useRef<HTMLDivElement | null>(null);
  const insideBgRevealRef = React.useRef<HTMLDivElement | null>(null);
  const heroTopbarRef = React.useRef<HTMLDivElement | null>(null);
  const backToCatsBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const arcRef = React.useRef<HTMLDivElement | null>(null);
  const heroFooterRef = React.useRef<HTMLDivElement | null>(null);
  const titleRef = React.useRef<HTMLHeadingElement | null>(null);
  const heroSubRef = React.useRef<HTMLParagraphElement | null>(null);
  const heroActionsRef = React.useRef<HTMLDivElement | null>(null);
  const countRef = React.useRef<HTMLDivElement | null>(null);
  const prevBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const nextBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const insideRef = React.useRef<HTMLElement | null>(null);
  const inDarkRef = React.useRef<HTMLDivElement | null>(null);
  const inFrontRef = React.useRef<HTMLDivElement | null>(null);
  const inStageRef = React.useRef<HTMLDivElement | null>(null);
  const inKickerRef = React.useRef<HTMLDivElement | null>(null);
  const inPricePillRef = React.useRef<HTMLSpanElement | null>(null);
  const inNumRef = React.useRef<HTMLDivElement | null>(null);
  const inHeadRef = React.useRef<HTMLHeadingElement | null>(null);
  const inDescRef = React.useRef<HTMLParagraphElement | null>(null);
  const inIngLabelRef = React.useRef<HTMLDivElement | null>(null);
  const inIngListRef = React.useRef<HTMLDivElement | null>(null);
  const inAddBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const inFlipBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const inStepListRef = React.useRef<HTMLDivElement | null>(null);
  const inPairingsRef = React.useRef<HTMLDivElement | null>(null);
  const inBarRef = React.useRef<HTMLDivElement | null>(null);
  const stormRef = React.useRef<HTMLDivElement | null>(null);
  const shopRef = React.useRef<HTMLElement | null>(null);
  const cardsRef = React.useRef<HTMLDivElement | null>(null);
  const boardStickyNavRef = React.useRef<HTMLDivElement | null>(null);
  const filterBarRef = React.useRef<HTMLDivElement | null>(null);
  const catBlocksRef = React.useRef<HTMLDivElement | null>(null);
  const rangeRef = React.useRef<HTMLElement | null>(null);
  const feastTabsRef = React.useRef<HTMLDivElement | null>(null);
  const thumbsRef = React.useRef<HTMLDivElement | null>(null);
  const buyBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const buyLabelRef = React.useRef<HTMLSpanElement | null>(null);
  const buyPriceRef = React.useRef<HTMLSpanElement | null>(null);
  const feastClearBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const trayFabRef = React.useRef<HTMLButtonElement | null>(null);
  const mobileDockRef = React.useRef<HTMLElement | null>(null);
  const trayBackdropRef = React.useRef<HTMLDivElement | null>(null);
  const trayRef = React.useRef<HTMLElement | null>(null);
  const trayCloseRef = React.useRef<HTMLButtonElement | null>(null);
  const trayListRef = React.useRef<HTMLDivElement | null>(null);
  const trayTotalRef = React.useRef<HTMLSpanElement | null>(null);
  const slot0Ref = React.useRef<HTMLDivElement | null>(null);
  const slot1Ref = React.useRef<HTMLDivElement | null>(null);
  const slot2Ref = React.useRef<HTMLDivElement | null>(null);
  const fabBadgeRef = React.useRef<HTMLSpanElement | null>(null);
  const dockBadgeRef = React.useRef<HTMLSpanElement | null>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    const ambientCanvas = ambientRef.current;
    const glCanvas = glRef.current;
    const flavorsEl = flavorsRef.current;
    const flavorsPinEl = flavorsPinRef.current;
    const heroBgBase = heroBgBaseRef.current;
    const heroBgReveal = heroBgRevealRef.current;
    const insideBgBase = insideBgBaseRef.current;
    const insideBgReveal = insideBgRevealRef.current;
    const heroTopbar = heroTopbarRef.current;
    const backToCatsBtn = backToCatsBtnRef.current;
    const arcEl = arcRef.current;
    const heroFooterEl = heroFooterRef.current;
    const titleEl = titleRef.current;
    const heroSubEl = heroSubRef.current;
    const heroActionsEl = heroActionsRef.current;
    const countEl = countRef.current;
    const prevBtn = prevBtnRef.current;
    const nextBtn = nextBtnRef.current;
    const insideEl = insideRef.current;
    const inDark = inDarkRef.current;
    const inFront = inFrontRef.current;
    const inStage = inStageRef.current;
    const inKicker = inKickerRef.current;
    const inPricePill = inPricePillRef.current;
    const inNum = inNumRef.current;
    const inHead = inHeadRef.current;
    const inDesc = inDescRef.current;
    const inIngLabel = inIngLabelRef.current;
    const inIngList = inIngListRef.current;
    const inAddBtn = inAddBtnRef.current;
    const inFlipBtn = inFlipBtnRef.current;
    const inStepList = inStepListRef.current;
    const inPairings = inPairingsRef.current;
    const inBar = inBarRef.current;
    const stormEl = stormRef.current;
    const shopEl = shopRef.current;
    const cardsEl = cardsRef.current;
    const boardStickyNav = boardStickyNavRef.current;
    const filterBarEl = filterBarRef.current;
    const catBlocksEl = catBlocksRef.current;
    const rangeEl = rangeRef.current;
    const feastTabsEl = feastTabsRef.current;
    const thumbsEl = thumbsRef.current;
    const buyBtn = buyBtnRef.current;
    const buyLabel = buyLabelRef.current;
    const buyPrice = buyPriceRef.current;
    const feastClearBtn = feastClearBtnRef.current;
    const trayFab = trayFabRef.current;
    const mobileDock = mobileDockRef.current;
    const trayBackdrop = trayBackdropRef.current;
    const trayEl = trayRef.current;
    const trayClose = trayCloseRef.current;
    const trayList = trayListRef.current;
    const trayTotal = trayTotalRef.current;
    const fabBadge = fabBadgeRef.current;
    const dockBadge = dockBadgeRef.current;
    const slotEls = [slot0Ref.current!, slot1Ref.current!, slot2Ref.current!];

    if (
      !root ||
      !ambientCanvas ||
      !glCanvas ||
      !flavorsEl ||
      !flavorsPinEl ||
      !heroBgBase ||
      !heroBgReveal ||
      !insideBgBase ||
      !insideBgReveal ||
      !heroTopbar ||
      !backToCatsBtn ||
      !arcEl ||
      !heroFooterEl ||
      !titleEl ||
      !heroSubEl ||
      !heroActionsEl ||
      !countEl ||
      !prevBtn ||
      !nextBtn ||
      !insideEl ||
      !inDark ||
      !inFront ||
      !inStage ||
      !inKicker ||
      !inPricePill ||
      !inNum ||
      !inHead ||
      !inDesc ||
      !inIngLabel ||
      !inIngList ||
      !inAddBtn ||
      !inFlipBtn ||
      !inStepList ||
      !inPairings ||
      !inBar ||
      !stormEl ||
      !shopEl ||
      !cardsEl ||
      !boardStickyNav ||
      !filterBarEl ||
      !catBlocksEl ||
      !rangeEl ||
      !feastTabsEl ||
      !thumbsEl ||
      !buyBtn ||
      !buyLabel ||
      !buyPrice ||
      !feastClearBtn ||
      !trayFab ||
      !mobileDock ||
      !trayBackdrop ||
      !trayEl ||
      !trayClose ||
      !trayList ||
      !trayTotal ||
      !fabBadge ||
      !dockBadge
    ) {
      return;
    }

    const ambientCtx = ambientCanvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inStepPills = Array.from(
      inStepList.querySelectorAll<HTMLButtonElement>(".taw-step-pill")
    );
    const dockLinks = Array.from(mobileDock.querySelectorAll<HTMLAnchorElement>("a[data-sec]"));

    let disposed = false;
    let rafId = 0;

    // Live Ambient Particle Engine
    let particleMode: TawCategory["particleMode"] = "fire";
    const PARTICLES = Array.from({ length: 40 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.2 + Math.random() * 2.6,
      vy: 0.00018 + Math.random() * 0.00036,
      sway: 0.5 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.52,
    }));

    const resizeAmbient = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      ambientCanvas.width = Math.round(window.innerWidth * dpr);
      ambientCanvas.height = Math.round(window.innerHeight * dpr);
    };
    resizeAmbient();

    const drawAmbient = (now: number, visible: boolean) => {
      if (!ambientCtx) return;
      ambientCanvas.style.visibility = visible ? "visible" : "hidden";
      if (!visible || reducedMotion) return;
      const W = ambientCanvas.width;
      const H = ambientCanvas.height;
      ambientCtx.clearRect(0, 0, W, H);
      const isBubbles = particleMode === "bubbles";
      const palette =
        particleMode === "crimson"
          ? ["rgba(255, 118, 72,", "rgba(255, 194, 120,"]
          : particleMode === "amber"
            ? ["rgba(255, 166, 66,", "rgba(255, 224, 146,"]
            : particleMode === "bubbles"
              ? ["rgba(140, 238, 240,", "rgba(218, 248, 255,"]
              : ["rgba(246, 198, 92,", "rgba(255, 236, 178,"];

      for (let i = 0; i < PARTICLES.length; i++) {
        const p = PARTICLES[i]!;
        p.y -= p.vy * 16;
        if (p.y < -0.05) {
          p.y = 1.05;
          p.x = Math.random();
        }
        const swayX = Math.sin(now * 0.0012 * p.sway + p.phase) * 0.014;
        const px = (p.x + swayX) * W;
        const py = p.y * H;
        const edgeFade = Math.sin(clamp(p.y, 0, 1) * Math.PI);
        const a = p.alpha * edgeFade * 0.7;
        const col = palette[i % 2]!;

        if (isBubbles) {
          ambientCtx.beginPath();
          ambientCtx.arc(px, py, p.r * 1.4, 0, Math.PI * 2);
          ambientCtx.strokeStyle = `${col}${a.toFixed(3)})`;
          ambientCtx.lineWidth = 1.1;
          ambientCtx.stroke();
          ambientCtx.fillStyle = `rgba(255,255,255,${(a * 0.55).toFixed(3)})`;
          ambientCtx.beginPath();
          ambientCtx.arc(px - p.r * 0.4, py - p.r * 0.4, p.r * 0.36, 0, Math.PI * 2);
          ambientCtx.fill();
        } else {
          const rad = p.r * 3.3;
          const g = ambientCtx.createRadialGradient(px, py, 0, px, py, rad);
          g.addColorStop(0, `${col}${a.toFixed(3)})`);
          g.addColorStop(0.45, `${col}${(a * 0.45).toFixed(3)})`);
          g.addColorStop(1, `${col}0)`);
          ambientCtx.fillStyle = g;
          ambientCtx.beginPath();
          ambientCtx.arc(px, py, rad, 0, Math.PI * 2);
          ambientCtx.fill();
        }
      }
    };

    // Persistent 2K Backdrop Engine
    let currentBgUrl = "";
    let bgRevealAnim: { targetUrl: string; start: number; dur: number } | null = null;
    CATS.forEach((c) => {
      const im = new Image();
      im.src = c.bgImage;
    });

    const setBackdropImmediate = (bgUrl: string) => {
      currentBgUrl = bgUrl;
      const css = `url("${bgUrl}")`;
      heroBgBase.style.backgroundImage = css;
      insideBgBase.style.backgroundImage = css;
      heroBgReveal.style.opacity = "0";
      insideBgReveal.style.opacity = "0";
    };

    const revealNewBackdrop = (bgUrl: string) => {
      if (!bgUrl) return;
      if (!currentBgUrl || reducedMotion) {
        setBackdropImmediate(bgUrl);
        return;
      }
      if (bgUrl === currentBgUrl) return;
      if (bgRevealAnim) setBackdropImmediate(bgRevealAnim.targetUrl);
      const css = `url("${bgUrl}")`;
      heroBgReveal.style.backgroundImage = css;
      insideBgReveal.style.backgroundImage = css;
      heroBgReveal.style.opacity = "1";
      insideBgReveal.style.opacity = "1";
      bgRevealAnim = { targetUrl: bgUrl, start: performance.now(), dur: 540 };
    };

    // Carousel & UI State
    let viewMode: "categories" | "dishes" = "categories";
    let activeCatIdx = 0;
    let deck: DeckItem[] = [];
    let target = 0;
    let pos = 0;
    let slideTween: SlideTween | null = null;
    let navToken = 0;
    let activeStep = 0;
    let flipAngle = 0;
    let flipTween: FlipTween | null = null;
    let manualFlipOffset = 0;
    let step3SpinDeg = 0;
    let lastFrameNow = performance.now();
    let cardPoke = { idx: -1, start: 0 };
    let hoverCardIdx = -1;
    let hoverTilt = { x: 0, y: 0 };
    let activeFilter = "all";
    const cart: CartEntry[] = [];
    let feastSlots: Array<FeastDishPick | null> = [null, null, null];
    let feastTouched = false;
    let feastAutoFilled = false;

    window.__TAW_HERO_CARD_BOUNDS__ = null;
    window.__TAW_INSIDE_CARD_BOUNDS__ = null;

    // Clear dynamic containers on mount (safe for React StrictMode double-mount)
    heroTopbar.querySelectorAll("[data-dynamic-tab]").forEach((el) => el.remove());
    cardsEl.innerHTML = "";
    filterBarEl.innerHTML = "";
    feastTabsEl.innerHTML = "";
    thumbsEl.innerHTML = "";
    stormEl.innerHTML = "";
    inStage.dataset.step = "0";

    const renderTray = () => {
      if (!cart.length) {
        trayList.innerHTML = `<p style="color: rgba(246,232,206,0.65); font-size: 13.5px; text-align: center; margin-top: 40px">Your tray is empty. Explore any category above or add dishes from the menu below.</p>`;
        trayTotal.textContent = "₱0";
        return;
      }
      trayList.innerHTML = "";
      let sum = 0;
      cart.forEach((it, idx) => {
        sum += it.price * it.qty;
        const row = document.createElement("div");
        row.className = "taw-tray-item";
        row.innerHTML = `
          <div style="display:flex; align-items:center; gap:10px; min-width:0">
            <img src="${it.image}" alt="" style="width:44px; height:44px; border-radius:8px; object-fit:cover; border:1px solid rgba(232,190,102,0.35); flex-shrink:0" />
            <div style="min-width:0">
              <div style="font-weight:700; font-size:13.5px; color:#fff4d8">${it.name}</div>
              ${it.detail ? `<div style="font-size:11.5px; color:rgba(246,232,206,0.7); margin-top:2px">${it.detail}</div>` : ""}
              <div class="mono" style="font-size:12px; color:#e8be66; margin-top:3px">₱${it.price * it.qty}</div>
            </div>
          </div>
          <div class="taw-tray-qty">
            <button type="button" data-act="dec" aria-label="Decrease quantity">−</button>
            <span class="mono" style="min-width:18px; text-align:center; font-size:12px">${it.qty}</span>
            <button type="button" data-act="inc" aria-label="Increase quantity">+</button>
          </div>
        `;
        row.querySelector<HTMLButtonElement>('[data-act="dec"]')!.onclick = () => {
          it.qty--;
          if (it.qty <= 0) cart.splice(idx, 1);
          updateCartUI(false);
        };
        row.querySelector<HTMLButtonElement>('[data-act="inc"]')!.onclick = () => {
          it.qty++;
          updateCartUI(false);
        };
        trayList.appendChild(row);
      });
      trayTotal.textContent = `₱${sum}`;
    };

    const updateCartUI = (pop = true) => {
      const totalQty = cart.reduce((s, it) => s + it.qty, 0);
      fabBadge.textContent = String(totalQty);
      dockBadge.textContent = String(totalQty);
      if (pop && totalQty > 0) {
        trayFab.classList.remove("bump");
        void trayFab.offsetWidth;
        trayFab.classList.add("bump");
      }
      renderTray();
    };

    const flyToCart = (
      sourceEl: Element,
      imgSrc: string,
      onDone?: (() => void) | null,
      delayMs = 0
    ) => {
      const srcRect = sourceEl.getBoundingClientRect();
      const targetEl = window.innerWidth < 820 ? mobileDock : trayFab;
      const dstRect = targetEl.getBoundingClientRect();
      const ghost = document.createElement("img");
      ghost.src = imgSrc;
      Object.assign(ghost.style, {
        position: "fixed",
        left: `${srcRect.left}px`,
        top: `${srcRect.top}px`,
        width: `${Math.max(44, Math.min(96, srcRect.width))}px`,
        height: `${Math.max(44, Math.min(110, srcRect.height))}px`,
        objectFit: "cover",
        borderRadius: "12px",
        border: "1.5px solid #e8be66",
        boxShadow: "0 12px 24px rgba(0,0,0,0.48)",
        zIndex: "95",
        pointerEvents: "none",
      });
      document.body.appendChild(ghost);
      const dx = dstRect.left + dstRect.width / 2 - (srcRect.left + srcRect.width / 2);
      const dy = dstRect.top + dstRect.height / 2 - (srcRect.top + srcRect.height / 2);
      const lift = Math.min(150, 0.35 * Math.abs(dy) + 56);
      const anim = ghost.animate(
        [
          { transform: "translate(0px, 0px) scale(1) rotate(0deg)", opacity: 1 },
          {
            transform: `translate(${dx * 0.4}px, ${dy * 0.4 - lift}px) scale(0.65) rotate(-10deg)`,
            opacity: 1,
            offset: 0.45,
          },
          { transform: `translate(${dx}px, ${dy}px) scale(0.22) rotate(-18deg)`, opacity: 0.15 },
        ],
        {
          duration: 700,
          delay: delayMs,
          easing: "cubic-bezier(0.5, 0, 0.2, 1)",
          fill: "forwards",
        }
      );
      anim.onfinish = () => {
        ghost.remove();
        if (onDone) onDone();
      };
    };

    const addToCart = (item: Omit<CartEntry, "qty">, sourceEl?: Element) => {
      const existing = cart.find((c) => c.key === item.key);
      if (existing) existing.qty += 1;
      else cart.push({ ...item, qty: 1 });
      if (sourceEl && !reducedMotion) {
        flyToCart(sourceEl, item.image, () => updateCartUI(true));
      } else {
        updateCartUI(true);
      }
    };

    const openTray = () => {
      trayBackdrop.classList.add("open");
      trayEl.classList.add("open");
    };
    const closeTray = () => {
      trayBackdrop.classList.remove("open");
      trayEl.classList.remove("open");
    };
    trayFab.onclick = openTray;
    const dockTrayBtn = mobileDock.querySelector<HTMLButtonElement>("[data-open-tray]");
    if (dockTrayBtn) dockTrayBtn.onclick = openTray;
    trayClose.onclick = closeTray;
    trayBackdrop.onclick = closeTray;

    // Three.js Setup
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let envRT: THREE.WebGLRenderTarget | null = null;
    let sharedGeos: { front: THREE.PlaneGeometry; back: THREE.PlaneGeometry } | null = null;
    let sharedShadowTex: THREE.CanvasTexture | null = null;
    const textureCache = new Map<
      string,
      { front: THREE.CanvasTexture; back: THREE.CanvasTexture }
    >();
    const imgCache = new Map<string, Promise<HTMLImageElement>>();
    const poolBars: DishMeshBar[] = [];
    let travellerBar: DishMeshBar | null = null;
    let glReady = false;

    const loadImage = (src: string) => {
      if (imgCache.has(src)) return imgCache.get(src)!;
      const p = new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = src;
      });
      imgCache.set(src, p);
      return p;
    };

    const ensureDeckTextures = async (items: DeckItem[]) => {
      await Promise.all(
        items.map(async (item) => {
          if (textureCache.has(item.key)) return;
          const img = await loadImage(item.image);
          if (disposed) return;
          textureCache.set(item.key, {
            front: buildFrontTexture(item, img),
            back: buildBackTexture(item),
          });
        })
      );
    };

    const setBarItem = (bar: DishMeshBar | null, item: DeckItem | undefined) => {
      if (!bar || !item) return;
      const pair = textureCache.get(item.key);
      if (!pair || bar.texKey === item.key) return;
      bar.texKey = item.key;
      bar.frontMat.map = pair.front;
      bar.backMat.map = pair.back;
      bar.frontMat.needsUpdate = true;
      bar.backMat.needsUpdate = true;
    };

    const placeBar = (bar: DishMeshBar, st: CardPlacement, vw: number, vh: number) => {
      if (!st || st.op <= 0.01) {
        bar.group.visible = false;
        bar.shadowMesh.visible = false;
        return;
      }
      bar.group.visible = true;
      bar.shadowMesh.visible = (st.shadow ?? 1) > 0.01;
      const scale = st.h / BH;
      bar.group.position.set(st.x - vw / 2, vh / 2 - st.y, st.z ?? 0);
      bar.group.scale.set(scale * (st.sx ?? 1), scale * (st.sy ?? 1), scale);
      bar.group.rotation.set(
        ((st.rx ?? 0) * Math.PI) / 180,
        ((st.ry ?? 0) * Math.PI) / 180,
        (-(st.rz ?? 0) * Math.PI) / 180
      );
      bar.frontMat.opacity = st.op;
      bar.backMat.opacity = st.op;
      const cosRy = Math.max(0.28, Math.abs(Math.cos(((st.ry ?? 0) * Math.PI) / 180)));
      bar.shadowMesh.position.set(
        st.x - vw / 2,
        vh / 2 - (st.y + st.h * 0.05),
        (st.z ?? 0) - st.h * 0.28
      );
      bar.shadowMesh.scale.set(scale * cosRy, scale, 1);
      bar.shadowMesh.rotation.set(0, 0, (-(st.rz ?? 0) * Math.PI) / 180);
      bar.shadowMat.opacity = 0.56 * st.op * (st.shadow ?? 1);
    };

    const updateCamera = () => {
      if (!camera || !renderer) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const D = clamp(1500 * Math.min(vw / 1440, vh / 900), 1000, 2200);
      camera.fov = (2 * Math.atan(vh / 2 / D) * 180) / Math.PI;
      camera.aspect = vw / vh;
      camera.near = 10;
      camera.far = 4 * D;
      camera.position.set(0, 0, D);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, vw < 820 ? 1.75 : 2));
      renderer.setSize(vw, vh, false);
    };

    const syncTopbarTabs = () => {
      backToCatsBtn.classList.toggle("show", viewMode === "dishes");
      const activeId = viewMode === "categories" ? "all" : CATS[activeCatIdx]!.id;
      heroTopbar.querySelectorAll<HTMLButtonElement>(".taw-cat-tab").forEach((el) => {
        el.classList.toggle("active", el.dataset.tab === activeId);
      });
    };

    // Cards & Menu Board
    const cardEls: HTMLElement[] = [];
    const pkEls: HTMLElement[] = [];
    const filterBtns: Array<{ id: string; el: HTMLButtonElement }> = [];

    const scrollToMenuContent = () => {
      const navH = window.innerWidth < 820 ? 56 : 64;
      const stickyH = boardStickyNav.offsetHeight || 54;
      const blocksTop = window.scrollY + catBlocksEl.getBoundingClientRect().top;
      const targetY = Math.max(0, blocksTop - navH - stickyH - 12);
      if (Math.abs(window.scrollY - targetY) > 40) {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    };

    const renderMenuBoard = () => {
      catBlocksEl.innerHTML = "";
      const visibleCats = activeFilter === "all" ? CATS : CATS.filter((c) => c.id === activeFilter);
      visibleCats.forEach((cat) => {
        const catIdx = CATS.findIndex((c) => c.id === cat.id);
        const block = document.createElement("div");
        block.className = "taw-cat-block";
        block.dataset.catBlock = cat.id;
        block.style.setProperty("--c", cat.accent);

        const banner = document.createElement("div");
        banner.className = "taw-cat-banner";
        banner.innerHTML = `
          <div>
            <div class="taw-cat-banner-num">CATEGORY ${cat.num} · STARTING AT ₱${cat.startingPrice}</div>
            <h4 class="taw-cat-banner-name">${cat.name}</h4>
            <p class="taw-cat-banner-sub">${cat.tagline}</p>
          </div>
          <button type="button" class="taw-cta-gold" data-view3d="${catIdx}">View ${cat.shortLabel} in 3D ↑</button>
        `;
        banner.querySelector<HTMLButtonElement>("[data-view3d]")!.onclick = () => {
          void enterDishMode(catIdx, 0);
          flavorsEl.scrollIntoView({ behavior: "smooth" });
        };
        block.appendChild(banner);

        const secsWrap = document.createElement("div");
        secsWrap.className = "taw-cat-sections";

        cat.sections.forEach((sec) => {
          const sub = document.createElement("div");
          const heading = document.createElement("div");
          heading.className = "taw-subsec-title";
          heading.textContent = sec.title;
          sub.appendChild(heading);

          const grid = document.createElement("div");
          grid.className = "taw-dish-grid" + (sec.compact ? " compact" : "");

          sec.items.forEach((item) => {
            const card = document.createElement("div");
            card.className = "taw-dish-card" + (item.image ? " has-photo" : "");
            const photoHtml = item.image
              ? `<div class="taw-dish-photo-wrap">
                  <img src="${item.image}" alt="${item.name}" loading="lazy" />
                </div>`
              : "";
            const inlineBadgeHtml = item.badge
              ? `<span class="taw-dish-inline-badge${item.badge.toLowerCase().includes("new") ? " new" : ""}">${item.badge}</span>`
              : "";

            if (sec.dualPricing) {
              const subNote = item.alaCarte
                ? "Served hot Ala Carte or over wok-hei Yang Chao."
                : "Served hot over smoky wok-hei Yang Chao fried rice.";
              card.innerHTML = `
                ${photoHtml}
                <div class="taw-dish-body">
                  <div>
                    <div class="taw-dish-top">
                      <div class="taw-dish-name">${item.name}${inlineBadgeHtml}</div>
                      <span class="taw-dish-price-tag">${item.alaCarte ? `₱${item.alaCarte} / ` : ""}₱${item.withYangChao}</span>
                    </div>
                    <p class="taw-dish-desc" style="margin-top:4px">${subNote}</p>
                  </div>
                  <div class="taw-dish-actions">
                    ${
                      item.alaCarte
                        ? `<button type="button" class="taw-mini-add" data-mode="ala">+ Ala ₱${item.alaCarte}</button>`
                        : ""
                    }
                    <button type="button" class="taw-mini-add primary" data-mode="yc">+ w/ YC ₱${item.withYangChao}</button>
                  </div>
                </div>
              `;
              const imgTarget = card.querySelector(".taw-dish-photo-wrap") ?? card;
              const alaBtn = card.querySelector<HTMLButtonElement>('[data-mode="ala"]');
              const ycBtn = card.querySelector<HTMLButtonElement>('[data-mode="yc"]');
              if (alaBtn && item.alaCarte) {
                alaBtn.onclick = () =>
                  addToCart(
                    {
                      key: `${cat.id}-${item.name}-ala`,
                      name: `${item.name} (Ala Carte)`,
                      detail: cat.name,
                      price: item.alaCarte!,
                      image: item.image || cat.image,
                    },
                    imgTarget
                  );
              }
              if (ycBtn && item.withYangChao) {
                ycBtn.onclick = () =>
                  addToCart(
                    {
                      key: `${cat.id}-${item.name}-yc`,
                      name: `${item.name} w/ Yang Chao`,
                      detail: cat.name,
                      price: item.withYangChao!,
                      image: item.image || cat.image,
                    },
                    imgTarget
                  );
              }
            } else if (sec.wingFlavors) {
              card.innerHTML = `
                ${photoHtml}
                <div class="taw-dish-body">
                  <div>
                    <div class="taw-dish-top">
                      <div class="taw-dish-name">${item.name}${inlineBadgeHtml}</div>
                      <span class="taw-dish-price-tag">₱110–₱215</span>
                    </div>
                    <p class="taw-dish-desc" style="margin-top:4px">${item.description ?? ""}</p>
                  </div>
                  <div class="taw-dish-actions">
                    <button type="button" class="taw-mini-add" data-sz="2">2pc ₱110</button>
                    <button type="button" class="taw-mini-add" data-sz="4">4pc ₱150</button>
                    <button type="button" class="taw-mini-add primary" data-sz="6">6pc ₱215</button>
                  </div>
                </div>
              `;
              const imgTarget = card.querySelector(".taw-dish-photo-wrap") ?? card;
              card.querySelector<HTMLButtonElement>('[data-sz="2"]')!.onclick = () =>
                addToCart(
                  {
                    key: `w2-${item.name}`,
                    name: "Wings 2 pcs w/ Garlic Rice",
                    detail: item.name,
                    price: 110,
                    image: item.image || cat.image,
                  },
                  imgTarget
                );
              card.querySelector<HTMLButtonElement>('[data-sz="4"]')!.onclick = () =>
                addToCart(
                  {
                    key: `w4-${item.name}`,
                    name: "Wings 4 pcs",
                    detail: item.name,
                    price: 150,
                    image: item.image || cat.image,
                  },
                  imgTarget
                );
              card.querySelector<HTMLButtonElement>('[data-sz="6"]')!.onclick = () =>
                addToCart(
                  {
                    key: `w6-${item.name}`,
                    name: "Wings 6 pcs",
                    detail: item.name,
                    price: 215,
                    image: item.image || cat.image,
                  },
                  imgTarget
                );
            } else {
              const flavorHtml = item.flavors
                ? `<select class="taw-flavor-select" aria-label="Select flavor for ${item.name}">
                    ${item.flavors.map((fl) => `<option value="${fl}">${fl}</option>`).join("")}
                  </select>`
                : "";
              card.innerHTML = `
                ${photoHtml}
                <div class="taw-dish-body">
                  <div>
                    <div class="taw-dish-top">
                      <div class="taw-dish-name">${item.name}${inlineBadgeHtml}</div>
                      <span class="taw-dish-price-tag">₱${item.price ?? 0}</span>
                    </div>
                    ${item.description ? `<p class="taw-dish-desc" style="margin-top:4px">${item.description}</p>` : ""}
                  </div>
                  ${flavorHtml}
                  <div class="taw-dish-actions">
                    <button type="button" class="taw-mini-add primary">+ Add · ₱${item.price ?? 0}</button>
                  </div>
                </div>
              `;
              const imgTarget = card.querySelector(".taw-dish-photo-wrap") ?? card;
              const sel = card.querySelector("select");
              card.querySelector<HTMLButtonElement>(".taw-mini-add")!.onclick = () => {
                const chosen = sel ? sel.value : "";
                addToCart(
                  {
                    key: `${cat.id}-${item.name}-${chosen}`,
                    name: item.name,
                    detail: chosen ? `${cat.name} · ${chosen}` : cat.name,
                    price: item.price ?? 0,
                    image: item.image || cat.image,
                  },
                  imgTarget
                );
              };
            }

            const photoWrap = card.querySelector<HTMLElement>(".taw-dish-photo-wrap");
            if (photoWrap) {
              photoWrap.onclick = () => {
                const dIdx = cat.drillItems.findIndex(
                  (d) => d.image === item.image || d.name.toLowerCase() === item.name.toLowerCase()
                );
                void enterDishMode(catIdx, Math.max(0, dIdx));
                flavorsEl.scrollIntoView({ behavior: "smooth" });
              };
            }
            grid.appendChild(card);
          });

          sub.appendChild(grid);
          secsWrap.appendChild(sub);
        });

        block.appendChild(secsWrap);
        catBlocksEl.appendChild(block);
      });
    };

    const setMenuFilter = (catId: string, scrollToTopOfList = false) => {
      activeFilter = catId;
      filterBtns.forEach((f) => {
        const isAct = f.id === catId;
        f.el.classList.toggle("active", isAct);
        if (isAct && scrollToTopOfList) {
          f.el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
      renderMenuBoard();
      if (scrollToTopOfList) {
        requestAnimationFrame(() => scrollToMenuContent());
      }
    };

    CATS.forEach((cat, i) => {
      const card = document.createElement("article");
      card.className = "taw-card" + (i === 0 ? " live selected" : "");
      card.style.setProperty("--c", cat.accent);
      card.innerHTML = `
        <h3 class="taw-card-name">${cat.shortLines.join("<br/>")}</h3>
        <span class="taw-card-price">FROM ₱${cat.startingPrice} · ${cat.drillItems.length} ITEMS</span>
        <div class="taw-pk"><img src="${cat.image}" alt="${cat.name}" decoding="async" /></div>
        <button type="button" class="taw-add-btn" aria-label="Add ${cat.signatureItem.name} to tray">+</button>
      `;
      const pk = card.querySelector<HTMLElement>(".taw-pk")!;
      const addBtn = card.querySelector<HTMLButtonElement>(".taw-add-btn")!;

      card.addEventListener("pointermove", (e) => {
        if (window.innerWidth < 820) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        hoverCardIdx = i;
        hoverTilt = { x, y };
        card.style.transform = `translateY(-8px) rotateX(${(-y * 12).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg)`;
        card.style.boxShadow = "0 24px 42px -16px rgba(0,0,0,0.65)";
      });
      card.addEventListener("pointerleave", () => {
        if (hoverCardIdx === i) {
          hoverCardIdx = -1;
          hoverTilt = { x: 0, y: 0 };
        }
        card.style.transform = "";
        card.style.boxShadow = "";
      });
      card.addEventListener("click", (e) => {
        if ((e.target as HTMLElement).closest(".taw-add-btn")) return;
        cardPoke = { idx: i, start: performance.now() };
        activeCatIdx = i;
        cardEls.forEach((el, k) => {
          el.classList.toggle("live", k === i);
          el.classList.toggle("selected", k === i);
        });
        setMenuFilter(cat.id, true);
      });
      addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        addToCart(
          {
            key: `sig-${cat.id}`,
            name: cat.signatureItem.name,
            detail: cat.name,
            price: cat.signatureItem.price,
            image: cat.image,
          },
          pk
        );
      });
      cardsEl.appendChild(card);
      cardEls.push(card);
      pkEls.push(pk);
    });

    const totalDishCount = CATS.reduce((s, c) => s + c.drillItems.length, 0);
    const filterDefs = [
      { id: "all", label: "All", count: totalDishCount },
      ...CATS.map((c) => ({ id: c.id, label: c.shortLabel, count: c.drillItems.length })),
    ];
    filterDefs.forEach((f) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "taw-filter-btn" + (f.id === "all" ? " active" : "");
      b.dataset.filter = f.id;
      b.innerHTML = `<span>${f.label}</span><span class="taw-filter-count">${f.count}</span>`;
      b.onclick = () => setMenuFilter(f.id, true);
      filterBarEl.appendChild(b);
      filterBtns.push({ id: f.id, el: b });
    });
    renderMenuBoard();

    // Custom 37-Dish Feast Builder (choose ANY specific dish across all 5 categories!)
    const feastTabBtns: HTMLButtonElement[] = [];
    const dishThumbMap = new Map<string, HTMLElement>();

    const makeFeastPick = (cat: TawCategory, dish: TawDrillItem): FeastDishPick => ({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      image: dish.image,
      catName: cat.shortLabel,
      accent: cat.accent,
      glowRgb: cat.glowRgb,
    });

    const syncFeastThumbCounts = () => {
      dishThumbMap.forEach((badgeEl, dishId) => {
        const c = feastSlots.filter((s) => s?.id === dishId).length;
        badgeEl.classList.toggle("on", c > 0);
        badgeEl.textContent = c === 1 ? "✓" : c > 1 ? String(c) : "";
      });
    };

    const renderFeast = () => {
      slotEls.forEach((slotEl, idx) => {
        const pick = feastSlots[idx] ?? null;
        slotEl.innerHTML = "";
        if (!pick) {
          slotEl.classList.remove("filled");
          const emptyMark = document.createElement("div");
          emptyMark.className = "taw-slot-x";
          emptyMark.textContent = "+";
          emptyMark.style.opacity = "0.45";
          emptyMark.style.pointerEvents = "none";
          slotEl.appendChild(emptyMark);
        } else {
          slotEl.classList.add("filled");
          const card = document.createElement("div");
          card.className = "taw-slot-card";
          card.innerHTML = `
            <img src="${pick.image}" alt="${pick.name}" />
            <div class="taw-slot-caption">
              <span class="taw-slot-cap-name">${pick.name}</span>
              <span class="taw-slot-cap-price">₱${pick.price}</span>
            </div>
          `;
          const rm = document.createElement("button");
          rm.type = "button";
          rm.className = "taw-slot-x";
          rm.setAttribute("aria-label", `Remove ${pick.name}`);
          rm.textContent = "×";
          rm.onclick = () => {
            feastTouched = true;
            feastSlots[idx] = null;
            renderFeast();
          };
          slotEl.appendChild(card);
          slotEl.appendChild(rm);
        }
      });

      syncFeastThumbCounts();

      const filled = feastSlots.filter((s): s is FeastDishPick => s !== null);
      const remaining = 3 - filled.length;
      feastClearBtn.style.display = filled.length > 0 ? "inline-flex" : "none";

      if (remaining > 0) {
        buyBtn.disabled = true;
        buyLabel.textContent = `Pick ${remaining} more`;
        buyPrice.textContent = "";
      } else {
        const rawSum = filled.reduce((s, item) => s + item.price, 0);
        const finalPrice = Math.max(0, rawSum - FEAST_DISCOUNT_PHP);
        buyBtn.disabled = false;
        buyLabel.textContent = "Add 3-Item Feast to Tray";
        buyPrice.textContent = `₱${finalPrice} (Save ₱${FEAST_DISCOUNT_PHP})`;
      }
    };

    const renderFeastCategoryDishes = (catIdx: number) => {
      feastTabBtns.forEach((tb, i) => tb.classList.toggle("active", i === catIdx));
      thumbsEl.innerHTML = "";
      dishThumbMap.clear();
      const cat = CATS[catIdx]!;
      cat.drillItems.forEach((dish) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "taw-thumb";
        btn.dataset.dishId = dish.id;
        btn.style.setProperty("--c", cat.accent);
        btn.innerHTML = `
          <span class="taw-thumb-count" aria-hidden="true"></span>
          <span class="taw-thumb-box"><img src="${dish.image}" alt="${dish.name}" loading="lazy" /></span>
          <span class="taw-thumb-name">${dish.name}<br/><span class="mono" style="color:#e8be66">₱${dish.price}</span></span>
        `;
        btn.onclick = () => {
          feastTouched = true;
          const emptyIdx = feastSlots.findIndex((s) => s === null);
          if (emptyIdx === -1) return;
          feastSlots[emptyIdx] = makeFeastPick(cat, dish);
          root.style.setProperty("--taw-g", `rgba(${cat.glowRgb}, 0.56)`);
          renderFeast();
        };
        thumbsEl.appendChild(btn);
        dishThumbMap.set(dish.id, btn.querySelector<HTMLElement>(".taw-thumb-count")!);
      });
      syncFeastThumbCounts();
    };

    CATS.forEach((cat, i) => {
      const tb = document.createElement("button");
      tb.type = "button";
      tb.className = "taw-feast-tab" + (i === 0 ? " active" : "");
      tb.dataset.feastCat = cat.id;
      tb.innerHTML = `<span>${cat.shortLabel}</span><span class="taw-filter-count">${cat.drillItems.length}</span>`;
      tb.onclick = () => renderFeastCategoryDishes(i);
      feastTabsEl.appendChild(tb);
      feastTabBtns.push(tb);
    });

    feastClearBtn.onclick = () => {
      feastTouched = true;
      feastSlots = [null, null, null];
      renderFeast();
    };

    renderFeastCategoryDishes(0);
    renderFeast();

    buyBtn.onclick = () => {
      if (feastSlots.some((s) => s === null)) return;
      const chosen = feastSlots as FeastDishPick[];
      const rawSum = chosen.reduce((s, item) => s + item.price, 0);
      const finalPrice = Math.max(0, rawSum - FEAST_DISCOUNT_PHP);
      const names = chosen.map((item) => item.name).join(" + ");
      chosen.forEach((item, k) => {
        const src = slotEls[k]!.querySelector(".taw-slot-card") ?? slotEls[k]!;
        flyToCart(
          src,
          item.image,
          k === chosen.length - 1
            ? () => {
                cart.push({
                  key: `feast-${Date.now()}`,
                  name: "TAW 3-Item Feast Bundle",
                  detail: names,
                  price: finalPrice,
                  image: chosen[0]!.image,
                  qty: 1,
                });
                updateCartUI(true);
              }
            : null,
          k * 120
        );
      });
      window.setTimeout(() => {
        feastSlots = [null, null, null];
        renderFeast();
        buyBtn.classList.add("added");
        buyBtn.disabled = false;
        buyLabel.textContent = "Feast Added to Tray ✓";
        buyPrice.textContent = "";
        window.setTimeout(() => {
          buyBtn.classList.remove("added");
          renderFeast();
        }, 1600);
      }, 80);
    };

    // Storm Particles
    let seed = 29;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const stormPieces = Array.from({ length: 20 }, (_, i) => {
      const el = document.createElement("span");
      el.className = "taw-storm-piece";
      stormEl.appendChild(el);
      return {
        el,
        angle: rnd() * Math.PI * 2,
        ph: i / 20 + rnd() * 0.03,
        spin: (rnd() < 0.5 ? -1 : 1) * (180 + rnd() * 220),
        size: 0.65 + rnd() * 0.85,
      };
    });

    // Inside Panel Update
    const updateInsidePanel = (stepIdx: number, animate = true) => {
      if (!deck.length) return;
      const item = deck[mod(target, deck.length)]!;
      const cat = item.cat;
      const numStr = `0${stepIdx + 1}`;
      let headLines: string[];
      let descText: string;

      if (item.kind === "dish" && item.dish) {
        const d = item.dish;
        const dishSteps = [
          { head: [d.name], desc: d.description || d.subtitle },
          {
            head: ["DETAILS &", "INGREDIENTS"],
            desc: `${d.name} (${item.priceLabel}) — freshly cooked to order with authentic TAKE A WOK seasoning.`,
          },
          {
            head: ["360° DISH", "SHOWCASE"],
            desc: `Enjoy the live 3D spin of ${d.name}, or scroll down to explore all dishes & combos.`,
          },
        ];
        headLines = dishSteps[stepIdx]!.head;
        descText = dishSteps[stepIdx]!.desc;
      } else {
        const st = cat.insideSteps[stepIdx] ?? cat.insideSteps[0]!;
        headLines = st.head;
        descText = st.cap.join(" ");
      }

      inKicker.textContent = `${numStr} · ${STEP_TITLES[stepIdx]}`;
      inPricePill.textContent = item.priceLabel;
      inNum.textContent = numStr;
      inHead.innerHTML = headLines.join("<br/>");
      inDesc.textContent = descText;
      inStage.dataset.step = String(stepIdx);
      inStepPills.forEach((b, i) => b.classList.toggle("active", i === stepIdx));

      if (stepIdx === 1) {
        inIngLabel.textContent = "KEY INGREDIENTS";
        const ings = (item.ingredients || cat.ingredients || []).slice(0, 5);
        inIngList.innerHTML = ings
          .map((ig) => `<span class="taw-in-ing-tag">${ig}</span>`)
          .join("");
      } else {
        inIngLabel.textContent = stepIdx === 2 ? "LIVE 3D SPIN ACTIVE" : "CRAFT HIGHLIGHTS";
        inIngList.innerHTML = cat.specChips
          .map((ch) => `<span class="taw-in-ing-tag">${ch}</span>`)
          .join("");
      }

      const featuredName =
        item.kind === "dish" && item.dish ? item.dish.name : cat.signatureItem.name;
      const featuredPrice =
        item.kind === "dish" && item.dish ? item.dish.price : cat.signatureItem.price;
      inAddBtn.textContent = `+ Add · ₱${featuredPrice}`;
      inAddBtn.onclick = () =>
        addToCart(
          {
            key: `in-${item.key}`,
            name: featuredName,
            detail: cat.name,
            price: featuredPrice,
            image: item.image,
          },
          inAddBtn
        );

      inPairings.innerHTML = "";
      (cat.pairings || []).forEach((pr) => {
        const row = document.createElement("div");
        row.className = "taw-pairing-row";
        row.innerHTML = `
          <img src="${pr.image}" alt="${pr.name}" loading="lazy" />
          <div class="taw-pairing-info">
            <div class="taw-pairing-name">${pr.name}</div>
            <div class="taw-pairing-price">₱${pr.price}</div>
          </div>
          <button type="button" class="taw-pairing-add" aria-label="Add ${pr.name} to tray">+</button>
        `;
        row.querySelector<HTMLButtonElement>(".taw-pairing-add")!.onclick = () =>
          addToCart(
            {
              key: `pair-${pr.name}`,
              name: pr.name,
              detail: `${cat.name} Pairing`,
              price: pr.price,
              image: pr.image,
            },
            row
          );
        inPairings.appendChild(row);
      });

      if (animate && !reducedMotion) {
        [inHead, inDesc, inIngList].forEach((el) => {
          el.getAnimations().forEach((a) => a.cancel());
          el.animate(
            [
              { opacity: 0, translate: "0 8px" },
              { opacity: 1, translate: "0 0" },
            ],
            { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" }
          );
        });
      }
    };

    const setStep = (nextStep: number) => {
      if (nextStep === activeStep) return;
      activeStep = nextStep;
      inStage.dataset.step = String(nextStep);
      if (nextStep !== 2) step3SpinDeg = 0;
      const destAngle = STEP_ANGLES[nextStep]! + manualFlipOffset;
      if (reducedMotion) {
        flipAngle = destAngle;
        updateInsidePanel(nextStep, false);
        return;
      }
      const halfTurns = clamp(Math.abs(destAngle - flipAngle) / 180, 0.45, 1.5);
      flipTween = {
        from: flipAngle,
        to: destAngle,
        start: performance.now(),
        dur: 640 * halfTurns,
        swapped: false,
        step: nextStep,
      };
    };

    inFlipBtn.onclick = () => {
      manualFlipOffset = manualFlipOffset === 0 ? 180 : 0;
      const destAngle = STEP_ANGLES[activeStep]! + manualFlipOffset;
      if (reducedMotion) {
        flipAngle = destAngle;
        return;
      }
      flipTween = {
        from: flipAngle,
        to: destAngle,
        start: performance.now(),
        dur: 620,
        swapped: true,
        step: activeStep,
      };
    };

    inStepPills.forEach((btn, idx) => {
      btn.onclick = () => {
        const secTop = window.scrollY + insideEl.getBoundingClientRect().top;
        const span = insideEl.offsetHeight - window.innerHeight;
        window.scrollTo({
          top: secTop + STEP_SCROLL_TARGETS[idx]! * span,
          behavior: "smooth",
        });
      };
    });

    const renderTitleLetters = (text: string, dir = 1) => {
      titleEl.getAnimations().forEach((a) => a.cancel());
      titleEl.innerHTML = text
        .split(" ")
        .map(
          (w) =>
            `<span class="word">${w
              .split("")
              .map((ch) => `<span class="ch">${ch}</span>`)
              .join("")}</span>`
        )
        .join(" ");
      if (reducedMotion) return;
      Array.from(titleEl.querySelectorAll(".ch")).forEach((sp, idx) => {
        sp.animate(
          [
            { transform: `translateY(${dir > 0 ? "50%" : "-50%"})`, opacity: 0 },
            { transform: "translateY(0%)", opacity: 1 },
          ],
          {
            duration: 380,
            delay: idx * 11,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "none",
          }
        );
      });
    };

    const renderHeroActions = (item: DeckItem) => {
      heroActionsEl.innerHTML = "";
      if (item.kind === "category") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "taw-cta-gold";
        btn.innerHTML = `<span>Explore ${item.cat.name} (${item.cat.drillItems.length})</span><span>→</span>`;
        btn.onclick = () => void enterDishMode(item.catIdx, 0);
        heroActionsEl.appendChild(btn);
        return;
      }
      const d = item.dish!;
      if (d.wingPack) {
        const opts = [
          { label: "2pcs + Rice", name: "Wings 2 pcs w/ Garlic Rice", price: 110 },
          { label: "4pcs", name: "Wings 4 pcs", price: 150 },
          { label: "6pcs", name: "Wings 6 pcs", price: 215 },
        ];
        let chosen = 1;
        const grp = document.createElement("div");
        grp.className = "taw-opt-group";
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "taw-cta-gold";
        const syncBtn = () => (addBtn.textContent = `+ Add · ₱${opts[chosen]!.price}`);
        opts.forEach((o, i) => {
          const ob = document.createElement("button");
          ob.type = "button";
          ob.className = "taw-opt-btn" + (i === chosen ? " active" : "");
          ob.textContent = o.label;
          ob.onclick = () => {
            chosen = i;
            grp
              .querySelectorAll(".taw-opt-btn")
              .forEach((el, k) => el.classList.toggle("active", k === i));
            syncBtn();
          };
          grp.appendChild(ob);
        });
        syncBtn();
        addBtn.onclick = () =>
          addToCart(
            {
              key: `${d.id}-${opts[chosen]!.price}`,
              name: opts[chosen]!.name,
              detail: d.name,
              price: opts[chosen]!.price,
              image: d.image,
            },
            addBtn
          );
        heroActionsEl.appendChild(grp);
        heroActionsEl.appendChild(addBtn);
      } else if (d.alaCarte) {
        const opts = [
          { label: "Ala Carte", name: `${d.name} (Ala Carte)`, price: d.alaCarte },
          { label: "w/ Yang Chao", name: `${d.name} w/ Yang Chao`, price: d.price },
        ];
        let chosen = 1;
        const grp = document.createElement("div");
        grp.className = "taw-opt-group";
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "taw-cta-gold";
        const syncBtn = () => (addBtn.textContent = `+ Add · ₱${opts[chosen]!.price}`);
        opts.forEach((o, i) => {
          const ob = document.createElement("button");
          ob.type = "button";
          ob.className = "taw-opt-btn" + (i === chosen ? " active" : "");
          ob.textContent = o.label;
          ob.onclick = () => {
            chosen = i;
            grp
              .querySelectorAll(".taw-opt-btn")
              .forEach((el, k) => el.classList.toggle("active", k === i));
            syncBtn();
          };
          grp.appendChild(ob);
        });
        syncBtn();
        addBtn.onclick = () =>
          addToCart(
            {
              key: `${d.id}-${chosen}`,
              name: opts[chosen]!.name,
              detail: item.cat.name,
              price: opts[chosen]!.price,
              image: d.image,
            },
            addBtn
          );
        heroActionsEl.appendChild(grp);
        heroActionsEl.appendChild(addBtn);
      } else {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "taw-cta-gold";
        addBtn.textContent = `+ Add · ₱${d.price}`;
        addBtn.onclick = () =>
          addToCart(
            {
              key: d.id,
              name: d.name,
              detail: item.cat.name,
              price: d.price,
              image: d.image,
            },
            addBtn
          );
        heroActionsEl.appendChild(addBtn);
      }
    };

    const applyActiveItemUI = (itemIdx: number, dir = 1, animate = true) => {
      if (!deck.length) return;
      const idx = mod(itemIdx, deck.length);
      const item = deck[idx]!;
      activeCatIdx = item.catIdx;

      root.style.setProperty("--taw-accent", item.accent);
      root.style.setProperty("--taw-accent-soft", item.accentSoft);
      particleMode = item.cat.particleMode || "fire";
      if (animate) revealNewBackdrop(item.bgImage);
      else setBackdropImmediate(item.bgImage);

      renderTitleLetters(item.name, dir);
      countEl.textContent = item.num;
      heroSubEl.textContent = item.subtitle;
      renderHeroActions(item);

      cardEls.forEach((el, i) => {
        el.classList.toggle("live", i === activeCatIdx);
        el.classList.toggle("selected", i === activeCatIdx);
      });
      setBarItem(travellerBar, item);
      updateInsidePanel(activeStep, false);
    };

    const enterDishMode = async (catIdx: number, startItemIdx = 0) => {
      const myToken = ++navToken;
      viewMode = "dishes";
      activeCatIdx = mod(catIdx, CATS.length);
      syncTopbarTabs();

      const nextDeck = buildDishDeck(activeCatIdx);
      await ensureDeckTextures(nextDeck);
      if (disposed || myToken !== navToken) return;

      deck = nextDeck;
      target = startItemIdx;
      pos = reducedMotion ? startItemIdx : startItemIdx - 1.5;
      manualFlipOffset = 0;

      setBarItem(travellerBar, deck[mod(target, deck.length)]);
      applyActiveItemUI(mod(target, deck.length), 1, true);
      setMenuFilter(CATS[activeCatIdx]!.id, false);

      if (!reducedMotion) {
        slideTween = {
          from: pos,
          to: target,
          start: performance.now(),
          dur: 700,
          firedUI: true,
          dir: 1,
          nextMod: mod(target, deck.length),
        };
      }
    };

    const enterCategoryMode = async (focusCatIdx = activeCatIdx) => {
      const myToken = ++navToken;
      viewMode = "categories";
      activeCatIdx = mod(focusCatIdx, CATS.length);
      syncTopbarTabs();

      const nextDeck = buildCategoryDeck();
      await ensureDeckTextures(nextDeck);
      if (disposed || myToken !== navToken) return;

      deck = nextDeck;
      target = activeCatIdx;
      pos = reducedMotion ? activeCatIdx : activeCatIdx - 1.3;
      manualFlipOffset = 0;

      setBarItem(travellerBar, deck[activeCatIdx]);
      applyActiveItemUI(activeCatIdx, -1, true);
      setMenuFilter("all", false);

      if (!reducedMotion) {
        slideTween = {
          from: pos,
          to: target,
          start: performance.now(),
          dur: 660,
          firedUI: true,
          dir: -1,
          nextMod: activeCatIdx,
        };
      }
    };

    // Build Dynamic Category Strip Tabs
    CATS.forEach((cat, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "taw-cat-tab";
      b.dataset.tab = cat.id;
      b.dataset.dynamicTab = "1";
      b.textContent = cat.shortLabel;
      b.onclick = () => void enterDishMode(idx, 0);
      heroTopbar.appendChild(b);
    });
    const allTab = heroTopbar.querySelector<HTMLButtonElement>('[data-tab="all"]')!;
    allTab.onclick = () => void enterCategoryMode(activeCatIdx);
    backToCatsBtn.onclick = () => void enterCategoryMode(activeCatIdx);

    const goTo = (newTarget: number) => {
      if (!deck.length) return;
      const dir = newTarget >= target ? 1 : -1;
      const prevMod = mod(target, deck.length);
      const nextMod = mod(newTarget, deck.length);
      target = newTarget;
      setBarItem(travellerBar, deck[nextMod]);
      if (reducedMotion) {
        pos = target;
        if (prevMod !== nextMod) applyActiveItemUI(nextMod, dir, false);
        return;
      }
      const slots = Math.max(1, Math.abs(target - pos));
      slideTween = {
        from: pos,
        to: target,
        start: performance.now(),
        dur: 600 + Math.max(0, slots - 1) * 140,
        firedUI: prevMod === nextMod,
        dir,
        nextMod,
      };
    };

    prevBtn.onclick = () => goTo(target - 1);
    nextBtn.onclick = () => goTo(target + 1);

    // Mathematically Overlap-Proof Hero Corridor
    const computeHeroCorridor = (vw: number, heroRect: DOMRect) => {
      const phone = vw < 820;
      const topRect = heroTopbar.getBoundingClientRect();
      const footRect = heroFooterEl.getBoundingClientRect();
      const topBound = topRect.bottom + (phone ? 12 : 16);
      const botBound = footRect.top - (phone ? 14 : 18);
      const availH = Math.max(120, botBound - topBound);
      const cy = topBound + availH / 2;
      const uBase = phone
        ? Math.min(vw / 520, heroRect.height / 940)
        : Math.min(vw / 1440, heroRect.height / 900);
      const maxSafeH = Math.min(availH * 0.9, phone ? vw * 0.6 * BH : 410 * uBase);
      const hCenter = Math.max(116, Math.min(404 * uBase, maxSafeH));
      return { cy, arcScale: hCenter / 404, phone };
    };

    const sampleArc = (
      k: number,
      vw: number,
      now: number,
      jIdx: number,
      corridor: { cy: number; arcScale: number; phone: boolean }
    ): CardPlacement => {
      const { cy, arcScale, phone } = corridor;
      const cx = vw / 2;
      const spread = phone ? 1.08 : 1;
      const ak = Math.min(4, Math.abs(k));
      const sgn = k < 0 ? -1 : 1;
      const i0 = Math.min(3, Math.floor(ak));
      const frac = ak - i0;
      const a = ARC_SLOTS[i0]!;
      const b = ARC_SLOTS[i0 + 1]!;
      const dx = lerp(a.dx, b.dx, frac) * sgn * arcScale * spread;
      const dy = lerp(a.dy, b.dy, frac) * arcScale * 0.7;
      const h = lerp(a.h, b.h, frac) * arcScale;
      const rz = lerp(a.rz, b.rz, frac) * sgn;
      const ry = lerp(a.ry, b.ry, frac) * sgn;
      const z = -ak * 34 * arcScale;
      const op = ak <= 3.2 ? 1 : clamp(1 - (ak - 3.2) / 0.7);
      let yFloat = 0;
      let rzFloat = 0;
      if (!reducedMotion) {
        const fl = Math.sin((now / 4600) * Math.PI * 2 + 1.37 * jIdx);
        yFloat = fl * (phone ? 3.5 : 5.5);
        rzFloat = 0.3 * fl;
      }
      return {
        x: cx + dx,
        y: cy + dy + yFloat,
        h,
        rz: rz + rzFloat,
        ry,
        rx: 0,
        z,
        op,
        shadow: 1,
      };
    };

    // Drag & Raycast with axis lock so vertical scrolling stays 100% natural on mobile!
    const raycaster = new THREE.Raycaster();
    let drag: {
      id: number;
      startX: number;
      startY: number;
      lastX: number;
      lastT: number;
      pos0: number;
      v: number;
      active: boolean;
      axisLock: "none" | "x" | "y";
    } | null = null;

    const onArcPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastT: performance.now(),
        pos0: pos,
        v: 0,
        active: false,
        axisLock: "none",
      };
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id || drag.axisLock === "y") return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (drag.axisLock === "none") {
        if (Math.hypot(dx, dy) < 7) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.1) {
          drag.axisLock = "x";
        } else {
          drag.axisLock = "y";
          return;
        }
      }
      if (!drag.active) {
        drag.active = true;
        slideTween = null;
        root.classList.add("taw-dragging");
        try {
          arcEl.setPointerCapture(drag.id);
        } catch {
          // ignore
        }
      }
      if (drag.active) {
        const heroRect = flavorsPinEl.getBoundingClientRect();
        const corridor = computeHeroCorridor(window.innerWidth, heroRect);
        const nextPos =
          drag.pos0 - dx / Math.max(76, 268 * corridor.arcScale * (corridor.phone ? 1.08 : 1));
        const now = performance.now();
        const dt = Math.max(8, now - drag.lastT);
        drag.v = lerp(drag.v, (nextPos - pos) / dt, 0.4);
        drag.lastX = e.clientX;
        drag.lastT = now;
        pos = nextPos;
      }
    };

    const onWindowPointerUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasDragging = drag.active;
      const v = drag.v;
      root.classList.remove("taw-dragging");
      drag = null;

      if (wasDragging) {
        goTo(Math.round(pos + clamp(v * 220, -2, 2)));
      } else if (glReady && camera && deck.length) {
        const ndc = new THREE.Vector2(
          (e.clientX / window.innerWidth) * 2 - 1,
          -(e.clientY / window.innerHeight) * 2 + 1
        );
        raycaster.setFromCamera(ndc, camera);
        const candidates = [...poolBars, travellerBar].filter((b): b is DishMeshBar =>
          Boolean(b && b.group.visible)
        );
        const hits = raycaster.intersectObjects(
          candidates.map((b) => b.group),
          true
        );
        if (hits.length) {
          const hitBar = candidates.find((b) => b.group === hits[0]!.object.parent);
          if (hitBar) {
            const offset = Math.round(hitBar.slotK);
            if (offset !== 0) goTo(target + offset);
            else if (viewMode === "categories") void enterDishMode(mod(target, CATS.length), 0);
          }
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const r = flavorsEl.getBoundingClientRect();
      if (r.top >= window.innerHeight * 0.5 || r.bottom <= window.innerHeight * 0.5) return;
      if (e.key === "ArrowRight") goTo(target + 1);
      if (e.key === "ArrowLeft") goTo(target - 1);
      if (e.key === "Escape" && viewMode === "dishes") void enterCategoryMode(activeCatIdx);
    };

    const onResize = () => {
      resizeAmbient();
      updateCamera();
    };

    arcEl.addEventListener("pointerdown", onArcPointerDown);
    window.addEventListener("pointermove", onWindowPointerMove);
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    const createDishMesh = (
      geos: { front: THREE.PlaneGeometry; back: THREE.PlaneGeometry },
      shadowTex: THREE.CanvasTexture
    ): DishMeshBar => {
      const group = new THREE.Group();
      group.rotation.order = "ZYX";
      const frontMat = new THREE.MeshPhysicalMaterial({
        transparent: true,
        alphaTest: 0.35,
        roughness: 0.54,
        metalness: 0.06,
        clearcoat: 0.2,
        clearcoatRoughness: 0.4,
        envMapIntensity: 0.3,
      });
      const backMat = new THREE.MeshPhysicalMaterial({
        transparent: true,
        alphaTest: 0.35,
        roughness: 0.52,
        metalness: 0.1,
        clearcoat: 0.2,
        clearcoatRoughness: 0.4,
        envMapIntensity: 0.32,
      });
      group.add(new THREE.Mesh(geos.front, frontMat), new THREE.Mesh(geos.back, backMat));
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.5,
      });
      const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.12 * BH), shadowMat);
      shadowMesh.renderOrder = -1;
      scene!.add(shadowMesh);
      scene!.add(group);
      return { group, frontMat, backMat, shadowMesh, shadowMat, texKey: null, slotK: 0 };
    };

    const initThree = async () => {
      renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, window.innerWidth < 820 ? 1.75 : 2)
      );
      renderer.setSize(window.innerWidth, window.innerHeight, false);

      scene = new THREE.Scene();
      pmrem = new THREE.PMREMGenerator(renderer);
      envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      scene.add(new THREE.AmbientLight(0xfff5e4, 0.9));
      const key = new THREE.DirectionalLight(0xfff2da, 0.72);
      key.position.set(-0.9, 0.35, 1.8);
      scene.add(key);

      camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 10, 8000);
      updateCamera();

      deck = buildCategoryDeck();
      await ensureDeckTextures(deck);
      if (disposed) return;

      sharedGeos = createCardGeometries();
      sharedShadowTex = createShadowTexture();
      for (let i = 0; i < 11; i++) poolBars.push(createDishMesh(sharedGeos, sharedShadowTex));
      travellerBar = createDishMesh(sharedGeos, sharedShadowTex);
      setBarItem(travellerBar, deck[0]);

      root.classList.add("taw-gl-ready");
      glReady = true;
      applyActiveItemUI(0, 1, false);
      window.__TAW_MENU_READY__ = true;
    };

    const sections = [
      { id: "flavors", el: flavorsEl },
      { id: "inside", el: insideEl },
      { id: "shop", el: shopEl },
      { id: "range", el: rangeEl },
    ];

    const frame = (now: number) => {
      if (disposed) return;
      const dtSec = Math.min(0.05, Math.max(0, (now - lastFrameNow) / 1000));
      lastFrameNow = now;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const heroRect = flavorsEl.getBoundingClientRect();
      const heroPinRect = flavorsPinEl.getBoundingClientRect();
      const inRect = insideEl.getBoundingClientRect();
      const shopRect = shopEl.getBoundingClientRect();
      const rRect = rangeEl.getBoundingClientRect();

      // Critical visibility gates: keep cinema hero 100% unobstructed!
      const menuActive = heroRect.top < vh && shopRect.bottom > -120;
      const ambientVisible =
        heroRect.top < vh && (heroRect.bottom > 0 || (inRect.top < vh && inRect.bottom > 0));
      const dockVisible = heroRect.top <= vh * 0.45 && rRect.bottom >= 80;

      trayFab.classList.toggle("visible", dockVisible);
      mobileDock.classList.toggle("visible", dockVisible);

      let activeDockId = "flavors";
      for (const s of sections) {
        if (s.el.getBoundingClientRect().top <= vh * 0.38) activeDockId = s.id;
      }
      dockLinks.forEach((a) => a.classList.toggle("active", a.dataset.sec === activeDockId));

      drawAmbient(now, ambientVisible);

      if (slideTween) {
        const t = clamp((now - slideTween.start) / slideTween.dur);
        pos = lerp(slideTween.from, slideTween.to, glideEase(t));
        if (!slideTween.firedUI && t >= 0.12) {
          slideTween.firedUI = true;
          applyActiveItemUI(slideTween.nextMod, slideTween.dir, true);
        }
        if (t >= 1) {
          pos = slideTween.to;
          slideTween = null;
        }
      }

      if (bgRevealAnim) {
        const t = clamp((now - bgRevealAnim.start) / bgRevealAnim.dur);
        const cx = vw / 2;
        const cy = vh * 0.45;
        const R = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) * 1.4;
        const r = R * glideEase(t);
        const f = Math.max(70, 0.36 * r);
        const mask = `radial-gradient(circle at ${cx}px ${cy}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`;
        heroBgReveal.style.webkitMaskImage = mask;
        heroBgReveal.style.maskImage = mask;
        insideBgReveal.style.webkitMaskImage = mask;
        insideBgReveal.style.maskImage = mask;
        if (t >= 1) {
          setBackdropImmediate(bgRevealAnim.targetUrl);
          heroBgReveal.style.webkitMaskImage = "";
          heroBgReveal.style.maskImage = "";
          insideBgReveal.style.webkitMaskImage = "";
          insideBgReveal.style.maskImage = "";
          bgRevealAnim = null;
        }
      }

      // 3-Step #inside mapping
      const inSpan = Math.max(1, insideEl.offsetHeight - vh);
      const p2 = clamp(-inRect.top / inSpan, 0, 1);
      const stepNow = p2 < 0.3 ? 0 : p2 < 0.64 ? 1 : 2;
      if (inRect.top <= 10 && inRect.bottom >= vh - 10) setStep(stepNow);

      if (activeStep === 2 && !reducedMotion && inRect.top <= 10 && inRect.bottom > 0) {
        step3SpinDeg = (step3SpinDeg + dtSec * 82) % 360;
      }

      if (flipTween) {
        const t = clamp((now - flipTween.start) / flipTween.dur);
        flipAngle = lerp(flipTween.from, flipTween.to, sineIO(t));
        if (!flipTween.swapped && t >= 0.35) {
          flipTween.swapped = true;
          updateInsidePanel(flipTween.step, true);
        }
        if (t >= 1) {
          flipAngle = flipTween.to;
          flipTween = null;
        }
      }

      const inIntersecting = inRect.bottom > 0 && inRect.top < vh;
      inFront.style.visibility = inIntersecting ? "visible" : "hidden";
      if (inIntersecting) {
        const pinY = inRect.top > 0 ? inRect.top : inRect.bottom < vh ? inRect.bottom - vh : 0;
        inFront.style.transform = `translateY(${pinY.toFixed(1)}px)`;
      }

      const q = clamp((p2 - 0.8) / 0.2, 0, 1);
      const stormFade = 1 - clamp(3.6 * q);
      inStage.style.opacity = String(stormFade.toFixed(3));
      inNum.style.opacity = String(stormFade.toFixed(3));
      inDark.style.opacity = String((clamp(3.2 * q) * 0.54).toFixed(3));

      const stormR = 0.55 * Math.hypot(vw, vh);
      const baseSz = 0.06 * Math.min(vw, vh);
      for (const sp of stormPieces) {
        if (reducedMotion || q <= 0 || q >= 1) {
          sp.el.style.opacity = "0";
          continue;
        }
        const s = clamp((q - 0.45 * sp.ph) / 0.55);
        if (s <= 0 || s >= 1) {
          sp.el.style.opacity = "0";
          continue;
        }
        const rad = (0.06 + Math.pow(s, 1.5) * 0.95) * stormR;
        const x = Math.cos(sp.angle) * rad;
        const y = Math.sin(sp.angle) * rad * 0.8;
        const sc = (0.25 + 1.5 * s) * sp.size;
        const op = Math.sin(Math.PI * s) * clamp(5 * q) * clamp(6 * (1 - q));
        sp.el.style.width = `${baseSz}px`;
        sp.el.style.height = `${baseSz}px`;
        sp.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${(sp.spin * s).toFixed(1)}deg)`;
        sp.el.style.opacity = op.toFixed(3);
      }

      // Auto-fill 3-item Feast with 3 specific popular dishes (replaceable in 1 tap!)
      if (!feastAutoFilled && !feastTouched && rRect.top < vh * 0.72) {
        feastAutoFilled = true;
        const starterPicks = [
          makeFeastPick(CATS[0]!, CATS[0]!.drillItems[0]!), // SIOMAI
          makeFeastPick(CATS[1]!, CATS[1]!.drillItems[1]!), // CHEESE BURGER
          makeFeastPick(CATS[4]!, CATS[4]!.drillItems[0]!), // STRAWBERRY SODA
        ];
        starterPicks.forEach((pick, k) => {
          window.setTimeout(
            () => {
              if (disposed || feastTouched) return;
              feastSlots[k] = pick;
              root.style.setProperty("--taw-g", `rgba(${pick.glowRgb}, 0.56)`);
              renderFeast();
            },
            220 + k * 150
          );
        });
      }

      glCanvas.style.visibility = glReady && menuActive ? "visible" : "hidden";

      if (glReady && menuActive && renderer && scene && camera && travellerBar && deck.length) {
        const jT = Math.round(target);
        const p1 = clamp(1 - inRect.top / vh, 0, 1);
        const p3 = clamp((vh - shopRect.top) / (0.72 * vh), 0, 1);
        const corridor = computeHeroCorridor(vw, heroPinRect);

        const otherFade = 1 - clamp(1.6 * p1);
        const startJ = Math.floor(pos) - 5;
        let poolIdx = 0;
        for (let j = startJ; j <= startJ + 10; j++) {
          if (j === jT) continue;
          const bar = poolBars[poolIdx++];
          if (!bar) break;
          setBarItem(bar, deck[mod(j, deck.length)]);
          const k = j - pos;
          bar.slotK = k;
          const st = sampleArc(k, vw, now, j, corridor);
          st.op *= otherFade;
          placeBar(bar, st, vw, vh);
        }
        for (; poolIdx < poolBars.length; poolIdx++) {
          poolBars[poolIdx]!.group.visible = false;
          poolBars[poolIdx]!.shadowMesh.visible = false;
        }

        const stA = sampleArc(jT - pos, vw, now, jT, corridor);
        window.__TAW_HERO_CARD_BOUNDS__ = {
          top: stA.y - stA.h / 2,
          bottom: stA.y + stA.h / 2,
          left: stA.x - stA.h / (2 * BH),
          right: stA.x + stA.h / (2 * BH),
          h: stA.h,
        };

        const barRect = inBar.getBoundingClientRect();
        const safeInH = Math.max(90, Math.min(barRect.height * 0.9, barRect.width * 0.88 * BH));
        const bob = reducedMotion
          ? 0
          : Math.sin((now / 2600) * Math.PI * 2) * (vw < 960 ? 3.5 : 5.5);
        const stB: CardPlacement = {
          x: barRect.left + barRect.width / 2,
          y: barRect.top + barRect.height / 2 + bob,
          h: safeInH,
          rz: activeStep === 2 ? 0 : 4.5,
          ry: flipAngle + step3SpinDeg + (reducedMotion ? 0 : 540 * q),
          rx: activeStep === 2 && !reducedMotion ? Math.sin(now * 0.0022) * 5 : 0,
          z: 18,
          op: 1,
          shadow: 1,
        };
        window.__TAW_INSIDE_CARD_BOUNDS__ = {
          top: stB.y - stB.h / 2,
          bottom: stB.y + stB.h / 2,
          left: stB.x - stB.h / (2 * BH),
          right: stB.x + stB.h / (2 * BH),
          h: stB.h,
        };

        const pkRect = pkEls[activeCatIdx]!.getBoundingClientRect();
        const nearestTurn = Math.round(stB.ry / 360) * 360;
        const isHover = hoverCardIdx === activeCatIdx;
        const pkInView =
          pkRect.bottom > -40 && pkRect.top < vh + 40 && pkRect.right > 0 && pkRect.left < vw;
        const stC: CardPlacement = {
          x: pkRect.left + pkRect.width / 2,
          y: pkRect.top + pkRect.height / 2,
          h: pkRect.height,
          rz: 0,
          ry: nearestTurn + (isHover ? hoverTilt.x * 14 : 0),
          rx: isHover ? -hoverTilt.y * 14 : 0,
          z: 0,
          op: pkInView ? 1 : 0,
          shadow: 0.65,
        };

        const blend = (u: CardPlacement, v: CardPlacement, t: number): CardPlacement => ({
          x: lerp(u.x, v.x, t),
          y: lerp(u.y, v.y, t),
          h: lerp(u.h, v.h, t),
          rz: lerp(u.rz, v.rz, t),
          ry: lerp(u.ry, v.ry, t),
          rx: lerp(u.rx, v.rx, t),
          z: lerp(u.z, v.z, t),
          op: lerp(u.op, v.op, t),
          shadow: lerp(u.shadow, v.shadow, t),
          sx: 1,
          sy: 1,
        });

        let finalSt = stA;
        if (p1 > 0) finalSt = blend(finalSt, stB, eio(p1));
        if (p3 > 0) finalSt = blend(finalSt, stC, eio(p3));

        if (cardPoke.idx === activeCatIdx && p3 > 0.7) {
          const pt = (now - cardPoke.start) / 500;
          if (pt < 1) {
            if (pt < 0.3) {
              const k = pt / 0.3;
              finalSt.sx = lerp(1, 1.07, k);
              finalSt.sy = lerp(1, 0.93, k);
            } else if (pt < 0.6) {
              const k = (pt - 0.3) / 0.3;
              finalSt.sx = lerp(1.07, 0.97, k);
              finalSt.sy = lerp(0.93, 1.04, k);
            } else {
              const k = (pt - 0.6) / 0.4;
              finalSt.sx = lerp(0.97, 1, k);
              finalSt.sy = lerp(1.04, 1, k);
            }
          }
        }

        travellerBar.slotK = jT - pos;
        placeBar(travellerBar, finalSt, vw, vh);
        renderer.render(scene, camera);
      }

      rafId = requestAnimationFrame(frame);
    };

    syncTopbarTabs();
    void initThree().then(() => {
      if (!disposed) rafId = requestAnimationFrame(frame);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      arcEl.removeEventListener("pointerdown", onArcPointerDown);
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      textureCache.forEach((pair) => {
        pair.front.dispose();
        pair.back.dispose();
      });
      textureCache.clear();
      sharedGeos?.front.dispose();
      sharedGeos?.back.dispose();
      sharedShadowTex?.dispose();
      envRT?.dispose();
      pmrem?.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <div className="taw-stride-root" ref={rootRef}>
      <canvas className="taw-ambient" ref={ambientRef} aria-hidden="true" />
      <canvas className="taw-gl" ref={glRef} aria-hidden="true" />

      {/* Desktop Floating Order Tray Pill */}
      <button type="button" className="taw-tray-fab" ref={trayFabRef} aria-label="Open order tray">
        <span>Tray</span>
        <span className="taw-cart-badge" ref={fabBadgeRef}>
          0
        </span>
      </button>

      {/* Mobile Floating Bottom Section Switcher + Tray Pill */}
      <nav className="taw-mobile-dock" ref={mobileDockRef} aria-label="3D Menu navigation">
        <a href="#flavors" data-sec="flavors" className="active">
          Showcase
        </a>
        <a href="#inside" data-sec="inside">
          Inside
        </a>
        <a href="#menuBoard" data-sec="shop">
          Menu
        </a>
        <a href="#range" data-sec="range">
          Feast
        </a>
        <button type="button" data-open-tray="1" aria-label="Open order tray">
          Tray{" "}
          <span className="taw-cart-badge" ref={dockBadgeRef}>
            0
          </span>
        </button>
      </nav>

      {/* Section 1: Hero 3D Arc (#flavors) with gentle mobile sticky dwell */}
      <section
        id="flavors"
        className="taw-flavors"
        ref={flavorsRef}
        aria-label="Interactive 3D menu showcase"
      >
        <div className="taw-flavors-pin" ref={flavorsPinRef}>
          <div className="taw-stage-bg">
            <div className="taw-bg-layer taw-bg-base" ref={heroBgBaseRef} />
            <div className="taw-bg-layer taw-bg-reveal" ref={heroBgRevealRef} />
            <div className="taw-bg-vignette" />
          </div>

          <div
            className="taw-cat-strip"
            ref={heroTopbarRef}
            role="tablist"
            aria-label="Choose menu category"
          >
            <button type="button" className="taw-cat-tab back-btn" ref={backToCatsBtnRef}>
              ← All
            </button>
            <button type="button" className="taw-cat-tab active" data-tab="all">
              All
            </button>
          </div>

          <div className="taw-arc" ref={arcRef} aria-label="Interactive 3D menu carousel" />

          <button
            type="button"
            className="taw-edge-arrow left"
            ref={prevBtnRef}
            aria-label="Previous dish"
          >
            <svg
              viewBox="0 0 24 24"
              width="26"
              height="26"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="taw-edge-arrow right"
            ref={nextBtnRef}
            aria-label="Next dish"
          >
            <svg
              viewBox="0 0 24 24"
              width="26"
              height="26"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>

          <div className="taw-count" ref={countRef} aria-hidden="true">
            01
          </div>

          <div className="taw-hero-footer" ref={heroFooterRef}>
            <h2 className="taw-title" ref={titleRef} aria-live="polite">
              YANG CHAO
            </h2>
            <p className="taw-hero-sub" ref={heroSubRef}>
              Special Fried Rice with Toppings · From ₱65
            </p>
            <div className="taw-hero-action-bar" ref={heroActionsRef} />
            <p className="taw-hero-mobile-hint">Swipe cards ← → · Scroll ↓ for Inside</p>
          </div>
        </div>
      </section>

      {/* Section 2: 3-Step Interactive Pinned Showcase (#inside) */}
      <section
        id="inside"
        className="taw-inside"
        ref={insideRef}
        aria-label="Inside the dish 3-step showcase"
      >
        <div className="taw-pin">
          <div className="taw-stage-bg">
            <div className="taw-bg-layer taw-bg-base" ref={insideBgBaseRef} />
            <div className="taw-bg-layer taw-bg-reveal" ref={insideBgRevealRef} />
            <div className="taw-bg-vignette" />
          </div>
          <div className="taw-in-dark" ref={inDarkRef} />
          <div className="taw-in-num" ref={inNumRef} aria-hidden="true">
            01
          </div>
        </div>
      </section>

      {/* Fixed Front Layer for #inside — Real CSS Grid/Flexbox Siblings (Zero Overlap Guaranteed) */}
      <div className="taw-in-front" ref={inFrontRef} aria-hidden="false">
        <div className="taw-in-stage" ref={inStageRef}>
          <div className="taw-in-left-panel" id="inLeftPanel">
            <div className="taw-in-meta-row">
              <div className="taw-in-kicker" ref={inKickerRef}>
                01 · VISUALIZATION
              </div>
              <span className="taw-in-price-pill" ref={inPricePillRef}>
                FROM ₱65
              </span>
            </div>
            <h2 className="taw-in-head" ref={inHeadRef}>
              WOK-FIRED
              <br />
              YANG CHAO
            </h2>
            <p className="taw-in-desc" ref={inDescRef}>
              Special fried rice flash-tossed over high heat for smoky wok-hei aroma and golden
              grain separation.
            </p>
            <div className="taw-in-ing-box">
              <div className="taw-in-ing-label" ref={inIngLabelRef}>
                CRAFT HIGHLIGHTS
              </div>
              <div className="taw-in-ing-list" ref={inIngListRef} />
            </div>
            <div className="taw-in-left-actions">
              <button type="button" className="taw-cta-gold" ref={inAddBtnRef}>
                + Add · ₱110
              </button>
              <button type="button" className="taw-cta-ghost" ref={inFlipBtnRef}>
                ↻ Flip
              </button>
            </div>
          </div>

          <div className="taw-in-bar" ref={inBarRef} aria-hidden="true" />

          <div className="taw-in-right-panel" id="inRightPanel">
            <div className="taw-in-steps-card">
              <div className="taw-in-card-label">3-Step Dish Experience</div>
              <div
                className="taw-step-list"
                ref={inStepListRef}
                role="tablist"
                aria-label="3-step showcase"
              >
                <button type="button" className="taw-step-pill active" data-step="0">
                  <span>
                    <span className="taw-step-pill-num">01</span>
                    <span>Visual</span>
                  </span>
                  <span className="taw-step-pill-icon" aria-hidden="true">
                    ●
                  </span>
                </button>
                <button type="button" className="taw-step-pill" data-step="1">
                  <span>
                    <span className="taw-step-pill-num">02</span>
                    <span>Details</span>
                  </span>
                  <span className="taw-step-pill-icon" aria-hidden="true">
                    ↻
                  </span>
                </button>
                <button type="button" className="taw-step-pill" data-step="2">
                  <span>
                    <span className="taw-step-pill-num">03</span>
                    <span>3D Spin</span>
                  </span>
                  <span className="taw-step-pill-icon" aria-hidden="true">
                    ⟳
                  </span>
                </button>
              </div>
            </div>

            <div className="taw-in-pairings-card">
              <div className="taw-in-card-label">Recommended Pairings &amp; Add-Ons</div>
              <div className="taw-pairing-list" ref={inPairingsRef} />
            </div>
          </div>
        </div>
        <div className="taw-storm" ref={stormRef} />
      </div>

      {/* Section 3: TAW Lineup + Sticky Complete Visual Menu (#shop) */}
      <section
        id="shop"
        className="taw-shop"
        ref={shopRef}
        aria-label="TAKE A WOK full visual menu"
      >
        <div className="taw-shop-inner">
          <div className="taw-shop-top">
            <h2 className="taw-shop-head">
              THE TAW
              <br />
              LINEUP
            </h2>
            <p className="taw-shop-cap">
              Tap any category card to filter the visual menu or inspect its dishes in 3D — every
              Yang Chao bowl, burger, wing glaze, snack, and refresher is pictured.
            </p>
          </div>

          <div className="taw-cards" ref={cardsRef} />

          <div className="taw-menu-board" id="menuBoard">
            <div className="taw-board-header">
              <h3 className="taw-board-title">COMPLETE TAKE A WOK MENU</h3>
              <span className="taw-board-hint">SWITCH CATEGORIES ANYTIME BELOW ↓</span>
            </div>

            <div className="taw-board-sticky-nav" id="boardStickyNav" ref={boardStickyNavRef}>
              <div
                className="taw-filter-bar"
                ref={filterBarRef}
                role="tablist"
                aria-label="Filter menu by category"
              />
            </div>

            <div className="taw-cat-blocks" ref={catBlocksRef} />
          </div>
        </div>
      </section>

      {/* Section 4: Build Your 3-Item TAW Feast (#range) */}
      <section
        id="range"
        className="taw-range"
        ref={rangeRef}
        aria-label="Build your 3-item TAW Feast"
      >
        <div className="taw-range-grid">
          <div>
            <h2 className="taw-range-head">
              BUILD YOUR
              <br />
              <span className="taw-num-box">3</span> FEAST &amp;
              <br />
              SAVE ₱25
            </h2>
            <p className="taw-range-sub">
              Pick ANY three specific dishes across all 37 TAKE A WOK favorites — Yang Chao,
              Burgers, Wings, Crispy Snacks, or Drinks — and save ₱25 on your custom bundle.
            </p>

            <div
              className="taw-feast-tabs"
              ref={feastTabsRef}
              role="tablist"
              aria-label="Choose feast dish category"
            />

            <div className="taw-thumbs" ref={thumbsRef} />

            <div className="taw-feast-actions">
              <button type="button" className="taw-buy-btn" ref={buyBtnRef} disabled>
                <span ref={buyLabelRef}>Pick 3 more</span>
                <span className="mono" ref={buyPriceRef} style={{ opacity: 0.78 }} />
              </button>
              <button
                type="button"
                className="taw-feast-clear"
                ref={feastClearBtnRef}
                style={{ display: "none" }}
              >
                Clear All
              </button>
            </div>
          </div>

          <div className="taw-glow-stage">
            <div className="taw-glow-orb" />
            <div className="taw-slot" data-slot="0" ref={slot0Ref} />
            <div className="taw-slot" data-slot="1" ref={slot1Ref} />
            <div className="taw-slot" data-slot="2" ref={slot2Ref} />
          </div>
        </div>
      </section>

      {/* Order Tray Drawer */}
      <div className="taw-tray-backdrop" ref={trayBackdropRef} />
      <aside className="taw-tray" ref={trayRef} aria-label="Order tray">
        <div className="taw-tray-head">
          <div>
            <p
              className="mono"
              style={{
                fontSize: "10.5px",
                letterSpacing: "0.18em",
                color: "#e8be66",
                textTransform: "uppercase",
              }}
            >
              TAKE A WOK · PREVIEW TRAY
            </p>
            <h3 className="serif" style={{ fontSize: "20px", color: "#fff4d8", marginTop: "2px" }}>
              Your Selection
            </h3>
          </div>
          <button
            type="button"
            ref={trayCloseRef}
            aria-label="Close tray"
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "999px",
              border: "1px solid rgba(232,190,102,0.45)",
              background: "transparent",
              color: "#fff4d8",
              fontSize: "18px",
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>
        <div className="taw-tray-list" ref={trayListRef} />
        <div className="taw-tray-foot">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: "10px",
            }}
          >
            <span
              className="mono"
              style={{
                fontSize: "12px",
                letterSpacing: "0.12em",
                color: "rgba(246,232,206,0.75)",
              }}
            >
              ESTIMATED TOTAL
            </span>
            <span
              className="mono"
              ref={trayTotalRef}
              style={{ fontSize: "22px", fontWeight: 700, color: "#e8be66" }}
            >
              ₱0
            </span>
          </div>
          <p style={{ fontSize: "12px", lineHeight: 1.5, color: "rgba(246,232,206,0.65)" }}>
            Preview mode — live ordering &amp; checkout connect next once your friends &amp; family
            feedback is reviewed.
          </p>
        </div>
      </aside>
    </div>
  );
}
