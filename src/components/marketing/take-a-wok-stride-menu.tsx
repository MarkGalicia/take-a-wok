/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import {
  FEAST_DISCOUNT_PHP,
  TAW_CATEGORIES,
  type TawCategory,
  type TawDrillItem,
} from "@/lib/menu/take-a-wok-menu-data";
import { formatPhp, type LanternProduct } from "@/lib/menu/lantern-lane-catalog";
import type { TawCartEntry } from "@/lib/menu/take-a-wok-cart-types";
import { LanternLaneExperience } from "@/components/marketing/lantern-lane-experience";
import { TakeAWokMenuBoard } from "@/components/marketing/take-a-wok-menu-board";
import { TakeAWokOrderTray } from "@/components/marketing/take-a-wok-order-tray";
import { cn } from "@/lib/utils/cn";
import "./take-a-wok-stride-menu.css";

interface FeastDishPick {
  dishId: string;
  catId: string;
  name: string;
  price: number;
  image: string;
  glowRgb: string;
}

declare global {
  interface Window {
    __TAW_MENU_READY__?: boolean;
  }
}

function makeFeastPick(cat: TawCategory, dish: TawDrillItem): FeastDishPick {
  return {
    dishId: dish.id,
    catId: cat.id,
    name: dish.name,
    price: dish.price,
    image: dish.image,
    glowRgb: cat.glowRgb,
  };
}

export function TakeAWokStrideMenu() {
  const menuBoardRef = React.useRef<HTMLDivElement | null>(null);
  const trayFabRef = React.useRef<HTMLButtonElement | null>(null);

  // Authoritative single shared cart across Lantern Lane, Full Menu (#menuBoard), Add-ons, and Feast Builder (#range)
  const [cart, setCart] = React.useState<TawCartEntry[]>([]);
  const [trayOpen, setTrayOpen] = React.useState(false);
  const [menuFilter, setMenuFilter] = React.useState<string>("all");
  const [externalInspectProduct, setExternalInspectProduct] = React.useState<LanternProduct | null>(
    null
  );

  // Feast Builder state (3-item bundle with ₱25 discount across all 37 dishes)
  const [feastCatIdx, setFeastCatIdx] = React.useState(0);
  const [feastSlots, setFeastSlots] = React.useState<Array<FeastDishPick | null>>(() => {
    const yc = TAW_CATEGORIES[0]!;
    const bg = TAW_CATEGORIES[1]!;
    const dr = TAW_CATEGORIES[4]!;
    return [
      makeFeastPick(yc, yc.drillItems[0]!),
      makeFeastPick(bg, bg.drillItems[1] ?? bg.drillItems[0]!),
      makeFeastPick(dr, dr.drillItems[0]!),
    ];
  });
  const [feastAddedToast, setFeastAddedToast] = React.useState(false);
  const [dockVisible, setDockVisible] = React.useState(false);
  const [activeDockSec, setActiveDockSec] = React.useState<"flavors" | "shop" | "range">("flavors");

  const totalCartQty = React.useMemo(() => cart.reduce((s, it) => s + it.qty, 0), [cart]);

  React.useEffect(() => {
    window.__TAW_MENU_READY__ = true;
    return () => {
      window.__TAW_MENU_READY__ = false;
    };
  }, []);

  // Show floating Tray FAB & mobile bottom dock once scrolled into #flavors or below
  React.useEffect(() => {
    const onScroll = () => {
      const flavors = document.getElementById("flavors");
      const shop = document.getElementById("shop");
      const range = document.getElementById("range");
      if (!flavors) return;
      const fr = flavors.getBoundingClientRect();
      setDockVisible(fr.top < window.innerHeight * 0.55);

      if (range && range.getBoundingClientRect().top < window.innerHeight * 0.5) {
        setActiveDockSec("range");
      } else if (shop && shop.getBoundingClientRect().top < window.innerHeight * 0.5) {
        setActiveDockSec("shop");
      } else {
        setActiveDockSec("flavors");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const bumpTrayFab = React.useCallback(() => {
    const fab = trayFabRef.current;
    if (!fab) return;
    fab.classList.remove("bump");
    void fab.offsetWidth;
    fab.classList.add("bump");
  }, []);

  const handleAddToCart = React.useCallback(
    (item: Omit<TawCartEntry, "qty">, qty = 1) => {
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.key === item.key);
        if (idx >= 0) {
          return prev.map((c, i) => (i === idx ? { ...c, qty: c.qty + qty } : c));
        }
        return [...prev, { ...item, qty }];
      });
      bumpTrayFab();
    },
    [bumpTrayFab]
  );

  const handleIncrementCart = React.useCallback((key: string) => {
    setCart((prev) => prev.map((c) => (c.key === key ? { ...c, qty: c.qty + 1 } : c)));
  }, []);

  const handleDecrementCart = React.useCallback((key: string) => {
    setCart((prev) =>
      prev.map((c) => (c.key === key ? { ...c, qty: c.qty - 1 } : c)).filter((c) => c.qty > 0)
    );
  }, []);

  const handleClearCart = React.useCallback(() => {
    setCart([]);
  }, []);

  const jumpToFullMenu = React.useCallback((categoryId = "all") => {
    setMenuFilter(categoryId);
    const board = menuBoardRef.current;
    if (board) {
      const navH = window.innerWidth < 820 ? 58 : 72;
      const top = Math.max(0, window.scrollY + board.getBoundingClientRect().top - navH);
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  const walkToStationFromMenu = React.useCallback((catIdx: number) => {
    const el = document.getElementById("flavors");
    el?.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => {
      const cat = TAW_CATEGORIES[catIdx];
      if (!cat) return;
      const btn = document.querySelector<HTMLButtonElement>(
        `[data-station-pin="${cat.id}"], [data-station-dir="${cat.id}"]`
      );
      btn?.click();
    }, 350);
  }, []);

  // Feast Builder computed values
  const feastCat = TAW_CATEGORIES[feastCatIdx] ?? TAW_CATEGORIES[0]!;
  const filledFeast = feastSlots.filter((s): s is FeastDishPick => s !== null);
  const feastRemaining = 3 - filledFeast.length;
  const feastRawSum = filledFeast.reduce((s, item) => s + item.price, 0);
  const feastFinalPrice = Math.max(0, feastRawSum - FEAST_DISCOUNT_PHP);

  const handlePickFeastDish = (dish: TawDrillItem) => {
    const emptyIdx = feastSlots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    setFeastSlots((prev) =>
      prev.map((s, i) => (i === emptyIdx ? makeFeastPick(feastCat, dish) : s))
    );
  };

  const handleRemoveFeastSlot = (slotIdx: number) => {
    setFeastSlots((prev) => prev.map((s, i) => (i === slotIdx ? null : s)));
  };

  const handleAddFeastBundle = () => {
    if (feastRemaining > 0) return;
    const names = filledFeast.map((f) => f.name).join(" + ");
    const sortedIds = filledFeast
      .map((f) => f.dishId)
      .sort()
      .join(",");
    handleAddToCart({
      key: `ll::feast-bundle::${sortedIds}`,
      name: "TAW 3-Item Feast Bundle",
      detail: `${names} (Save ${formatPhp(FEAST_DISCOUNT_PHP)})`,
      price: feastFinalPrice,
      image: filledFeast[0]!.image,
    });
    setFeastSlots([null, null, null]);
    setFeastAddedToast(true);
    window.setTimeout(() => setFeastAddedToast(false), 1800);
  };

  return (
    <div className="taw-stride-root">
      {/* Desktop Floating Order Tray Pill */}
      <button
        type="button"
        className={cn("taw-tray-fab", dockVisible && "visible")}
        ref={trayFabRef}
        aria-label="Open order tray"
        onClick={() => setTrayOpen(true)}
      >
        <span>Tray</span>
        <span className="taw-cart-badge">{totalCartQty}</span>
      </button>

      {/* Mobile Floating Bottom Section Switcher + Tray Pill */}
      <nav className={cn("taw-mobile-dock", dockVisible && "visible")} aria-label="Menu navigation">
        <a href="#flavors" className={cn(activeDockSec === "flavors" && "active")}>
          Kitchens
        </a>
        <a href="#menuBoard" className={cn(activeDockSec === "shop" && "active")}>
          Full Menu
        </a>
        <a href="#range" className={cn(activeDockSec === "range" && "active")}>
          Feast
        </a>
        <button
          type="button"
          data-open-tray="1"
          aria-label="Open order tray"
          onClick={() => setTrayOpen(true)}
        >
          Tray <span className="taw-cart-badge">{totalCartQty}</span>
        </button>
      </nav>

      {/* Act 2A: Lantern Lane Immersive Walking Kitchens (#flavors) */}
      <LanternLaneExperience
        totalCartQty={totalCartQty}
        onAddToCart={handleAddToCart}
        onOpenTray={() => setTrayOpen(true)}
        onJumpToFullMenu={jumpToFullMenu}
        externalProduct={externalInspectProduct}
        onCloseExternalProduct={() => setExternalInspectProduct(null)}
      />

      {/* Act 2B: Complete Searchable & Filterable Take A Wok Menu (#shop / #menuBoard) */}
      <section id="shop" className="taw-shop" aria-label="TAKE A WOK full visual menu">
        <div className="taw-shop-inner">
          <div
            className="taw-menu-board"
            id="menuBoard"
            ref={menuBoardRef}
            style={{ marginTop: 0, paddingTop: 0, borderTop: "none" }}
          >
            <div className="taw-board-header">
              <h3 className="taw-board-title">COMPLETE TAKE A WOK MENU</h3>
              <span className="taw-board-hint">
                SEARCH, FILTER, INSPECT, OR ADD STRAIGHT TO TRAY ↓
              </span>
            </div>

            <TakeAWokMenuBoard
              activeFilter={menuFilter}
              onSelectFilter={(filterId) => setMenuFilter(filterId)}
              cart={cart}
              onAddToCart={handleAddToCart}
              onInspectProduct={(prod) => setExternalInspectProduct(prod)}
              onWalkToStation={walkToStationFromMenu}
            />
          </div>
        </div>
      </section>

      {/* Act 2C: Build Your 3-Item TAW Feast (#range — Preserved 37-Dish Bundle + ₱25 Savings) */}
      <section id="range" className="taw-range" aria-label="Build your 3-item TAW Feast">
        <div className="taw-range-grid">
          <div>
            <h2 className="taw-range-head">
              BUILD YOUR
              <br />
              <span className="taw-num-box">3</span> FEAST &amp;
              <br />
              SAVE {formatPhp(FEAST_DISCOUNT_PHP)}
            </h2>
            <p className="taw-range-sub">
              Pick ANY three specific dishes across all 37 TAKE A WOK favorites — Yang Chao,
              Burgers, Wings, Crispy Snacks, or Drinks — and save {formatPhp(FEAST_DISCOUNT_PHP)} on
              your custom bundle.
            </p>

            <div className="taw-feast-tabs" role="tablist" aria-label="Choose feast dish category">
              {TAW_CATEGORIES.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === feastCatIdx}
                  data-feast-cat={cat.id}
                  className={cn("taw-feast-tab", idx === feastCatIdx && "active")}
                  onClick={() => setFeastCatIdx(idx)}
                >
                  <span>{cat.shortLabel}</span>
                  <span className="mono" style={{ opacity: 0.72, fontSize: "10px" }}>
                    {cat.drillItems.length}
                  </span>
                </button>
              ))}
            </div>

            <div className="taw-thumbs">
              {feastCat.drillItems.map((dish) => {
                const count = filledFeast.filter((s) => s.dishId === dish.id).length;
                return (
                  <button
                    key={dish.id}
                    type="button"
                    className="taw-thumb"
                    data-dish-id={dish.id}
                    style={{ "--c": feastCat.accent } as React.CSSProperties}
                    onClick={() => handlePickFeastDish(dish)}
                  >
                    <span className={cn("taw-thumb-count", count > 0 && "on")} aria-hidden="true">
                      {count > 1 ? String(count) : count === 1 ? "✓" : ""}
                    </span>
                    <span className="taw-thumb-box">
                      <img src={dish.image} alt={dish.name} loading="lazy" />
                    </span>
                    <span className="taw-thumb-name">
                      {dish.name}
                      <br />
                      <span className="mono" style={{ color: "#e8be66" }}>
                        {formatPhp(dish.price)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="taw-feast-actions">
              <button
                type="button"
                className={cn("taw-buy-btn", feastAddedToast && "added")}
                disabled={!feastAddedToast && feastRemaining > 0}
                onClick={handleAddFeastBundle}
              >
                <span>
                  {feastAddedToast
                    ? "Feast Added to Tray ✓"
                    : feastRemaining > 0
                      ? `Pick ${feastRemaining} more`
                      : "Add 3-Item Feast to Tray"}
                </span>
                {!feastAddedToast && feastRemaining === 0 ? (
                  <span className="mono" style={{ opacity: 0.78 }}>
                    {formatPhp(feastFinalPrice)} (Save {formatPhp(FEAST_DISCOUNT_PHP)})
                  </span>
                ) : null}
              </button>

              {filledFeast.length > 0 ? (
                <button
                  type="button"
                  className="taw-feast-clear"
                  style={{ display: "inline-flex" }}
                  onClick={() => setFeastSlots([null, null, null])}
                >
                  Clear All
                </button>
              ) : null}
            </div>
          </div>

          <div className="taw-glow-stage">
            <div className="taw-glow-orb" />
            {feastSlots.map((slot, idx) => (
              <div key={idx} className={cn("taw-slot", slot && "filled")} data-slot={idx}>
                {slot ? (
                  <>
                    <div className="taw-slot-card">
                      <img src={slot.image} alt={slot.name} />
                      <div className="taw-slot-caption">
                        <span className="taw-slot-cap-name">{slot.name}</span>
                        <span className="taw-slot-cap-price">{formatPhp(slot.price)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="taw-slot-x"
                      aria-label={`Remove ${slot.name} from feast slot ${idx + 1}`}
                      onClick={() => handleRemoveFeastSlot(idx)}
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="taw-slot-x"
                    aria-label={`Empty feast slot ${idx + 1}`}
                    onClick={() => {
                      const nextDish = feastCat.drillItems[idx % feastCat.drillItems.length];
                      if (nextDish) handlePickFeastDish(nextDish);
                    }}
                  >
                    +
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full-Screen Interactive Order Tray, Paper Receipt & Packing Theater */}
      <TakeAWokOrderTray
        open={trayOpen}
        cart={cart}
        onClose={() => setTrayOpen(false)}
        onIncrement={handleIncrementCart}
        onDecrement={handleDecrementCart}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
