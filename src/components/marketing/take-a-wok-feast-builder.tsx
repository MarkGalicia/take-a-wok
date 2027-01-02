/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import { Check, ChevronLeft, ChevronRight, Flame, Snowflake, X } from "lucide-react";
import {
  FEAST_DISCOUNT_PHP,
  TAW_CATEGORIES,
  type TawCategory,
  type TawDrillItem,
} from "@/lib/menu/take-a-wok-menu-data";
import type { TawCartEntry } from "@/lib/menu/take-a-wok-cart-types";
import { cn } from "@/lib/utils/cn";
import "./take-a-wok-feast-builder.css";

interface FeastSlotPick {
  id: string;
  name: string;
  price: number;
  image: string;
  catId: string;
  isColdDrink: boolean;
  dropNonce: number;
}

export interface TakeAWokFeastBuilderProps {
  onAddFeastToCart: (item: Omit<TawCartEntry, "qty">) => void;
}

export function TakeAWokFeastBuilder({ onAddFeastToCart }: TakeAWokFeastBuilderProps) {
  // Always starts 100% EMPTY (0 of 3) — zero forced pre-filled items!
  const [slots, setSlots] = React.useState<Array<FeastSlotPick | null>>([null, null, null]);
  const [activeCatIdx, setActiveCatIdx] = React.useState(0);
  const [justAdded, setJustAdded] = React.useState(false);
  const stripRef = React.useRef<HTMLDivElement | null>(null);
  const nonceRef = React.useRef(0);

  const activeCat: TawCategory = TAW_CATEGORIES[activeCatIdx] ?? TAW_CATEGORIES[0]!;
  const filledPicks = slots.filter((s): s is FeastSlotPick => s !== null);
  const filledCount = filledPicks.length;
  const remaining = 3 - filledCount;
  const nextEmptyIdx = slots.findIndex((s) => s === null);

  const rawSum = filledPicks.reduce((sum, item) => sum + item.price, 0);
  const finalPrice = Math.max(0, rawSum - FEAST_DISCOUNT_PHP);

  const handlePickDish = (cat: TawCategory, dish: TawDrillItem) => {
    setSlots((prev) => {
      const idx = prev.findIndex((s) => s === null);
      if (idx === -1) return prev;
      nonceRef.current += 1;
      const next = [...prev];
      next[idx] = {
        id: dish.id,
        name: dish.name,
        price: dish.price,
        image: dish.image,
        catId: cat.id,
        isColdDrink: cat.id === "drinks",
        dropNonce: nonceRef.current,
      };
      return next;
    });
  };

  const handleRemoveSlot = (slotIdx: number) => {
    setSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
  };

  const handleClearAll = () => {
    setSlots([null, null, null]);
  };

  const handleScrollStrip = (dir: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.6), behavior: "smooth" });
  };

  const handleConfirmFeast = () => {
    if (remaining > 0) return;
    const chosen = slots as FeastSlotPick[];
    const detail = chosen.map((c) => c.name).join(" + ");
    onAddFeastToCart({
      key: `feast-${Date.now()}`,
      name: "TAW 3-Item Feast Bundle",
      detail,
      price: finalPrice,
      image: chosen[0]!.image,
    });
    setJustAdded(true);
    window.setTimeout(() => {
      setJustAdded(false);
      setSlots([null, null, null]);
    }, 1150);
  };

  return (
    <section
      id="range"
      className="taw-feast-section taw-snap-section"
      aria-label="Build your 3-item TAW Feast on the 3D Marble Counter"
    >
      <div className="taw-feast-frame">
        <div className="taw-feast-backdrop" aria-hidden="true" />

        {/* Compact Single-Row Top Bar (Zero Copy Bloat) */}
        <div className="taw-feast-top">
          <div className="taw-feast-title-group">
            <h2 className="taw-feast-title">BUILD YOUR 3 FEAST</h2>
            <span className="taw-feast-save-pill">Pick Any 3 · Save ₱{FEAST_DISCOUNT_PHP}</span>
          </div>

          <div className="taw-feast-status" aria-live="polite">
            <span className="taw-feast-counter-txt">{filledCount} of 3 Selected</span>
            <span className="taw-feast-dots" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span key={i} className={cn("taw-feast-dot", slots[i] && "on")} />
              ))}
            </span>
            {filledCount > 0 ? (
              <button
                type="button"
                className="taw-feast-clear-mini"
                onClick={handleClearAll}
                data-feast-clear
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>

        {/* Center 3D Emerald-Obsidian Marble Counter Stage */}
        <div className="taw-marble-stage">
          <div className="taw-marble-slab" aria-hidden="true" />
          <div className="taw-marble-brass-edge" aria-hidden="true" />

          <div className="taw-marble-slots">
            {slots.map((pick, idx) => {
              const mode = pick ? (pick.isColdDrink ? "cold" : "hot") : "";
              return (
                <div
                  key={idx}
                  className={cn(
                    "taw-plate-slot",
                    pick && "filled",
                    mode,
                    !pick && idx === nextEmptyIdx && "next-empty"
                  )}
                  data-feast-slot={idx}
                  data-feast-vfx={mode || "empty"}
                >
                  {pick ? (
                    <div key={pick.dropNonce} className="taw-dish-land-wrap">
                      <div className={cn("taw-feast-beam", mode)} aria-hidden="true" />
                      <div className={cn("taw-feast-ripple", mode)} aria-hidden="true" />

                      {/* Hot food -> rising warm wok steam; Cold drink -> sinking chilled frost mist */}
                      {pick.isColdDrink ? (
                        <div className="taw-feast-frost" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </div>
                      ) : (
                        <div className="taw-feast-steam" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </div>
                      )}

                      <div className="taw-landed-dish">
                        {pick.isColdDrink ? (
                          <span className="taw-cold-badge">
                            <Snowflake className="mr-0.5 inline h-2.5 w-2.5" aria-hidden="true" />
                            Chilled
                          </span>
                        ) : null}
                        <img src={pick.image} alt={pick.name} />
                      </div>

                      <button
                        type="button"
                        className="taw-dish-remove"
                        aria-label={`Remove ${pick.name} from Dish ${idx + 1}`}
                        onClick={() => handleRemoveSlot(idx)}
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}

                  <div className="taw-plate-ring">
                    {!pick ? (
                      <span className="taw-plate-empty-label">
                        {idx === nextEmptyIdx ? "Tap Dish" : `Dish ${idx + 1}`}
                      </span>
                    ) : null}
                  </div>

                  <div className="taw-plate-slot-tag">
                    {pick ? `${pick.name} · ₱${pick.price}` : `DISH ${idx + 1}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Single-Row Swipeable Dish Dock + Ember Crimson Bundle CTA */}
        <div className="taw-feast-dock">
          <div
            className="taw-feast-dock-tabs"
            role="tablist"
            aria-label="Choose feast dish category"
          >
            {TAW_CATEGORIES.map((cat, i) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCatIdx === i}
                className={cn("taw-feast-cat-btn", activeCatIdx === i && "active")}
                onClick={() => {
                  setActiveCatIdx(i);
                  stripRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                }}
              >
                <span>{cat.shortLabel}</span>
                <span style={{ opacity: 0.72 }}>{cat.drillItems.length}</span>
              </button>
            ))}
          </div>

          <div className="taw-feast-dock-row">
            <div className="taw-feast-strip-wrap">
              <button
                type="button"
                className="taw-strip-arrow"
                aria-label="Scroll dishes left"
                onClick={() => handleScrollStrip(-1)}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="taw-feast-strip" ref={stripRef}>
                {activeCat.drillItems.map((dish) => {
                  const pickCount = filledPicks.filter((p) => p.id === dish.id).length;
                  return (
                    <button
                      key={dish.id}
                      type="button"
                      className={cn("taw-feast-chip", pickCount > 0 && "picked")}
                      data-feast-dish={dish.id}
                      disabled={remaining === 0}
                      onClick={() => handlePickDish(activeCat, dish)}
                    >
                      <img src={dish.image} alt={dish.name} loading="lazy" />
                      <span className="taw-feast-chip-meta">
                        <span className="taw-feast-chip-name">{dish.name}</span>
                        <span className="taw-feast-chip-price">₱{dish.price}</span>
                      </span>
                      {pickCount > 0 ? (
                        <span className="taw-feast-chip-badge" aria-hidden="true">
                          {pickCount === 1 ? "✓" : pickCount}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="taw-strip-arrow"
                aria-label="Scroll dishes right"
                onClick={() => handleScrollStrip(1)}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              className={cn("taw-feast-cta", justAdded && "added")}
              disabled={remaining > 0 && !justAdded}
              data-feast-confirm
              onClick={handleConfirmFeast}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Added to Tray!</span>
                </>
              ) : remaining > 0 ? (
                <>
                  <Flame className="h-4 w-4 text-[#FFE29A]" aria-hidden="true" />
                  <span>
                    Pick {remaining} to Save ₱{FEAST_DISCOUNT_PHP}
                  </span>
                </>
              ) : (
                <>
                  <Flame className="h-4 w-4 text-[#FFE29A]" aria-hidden="true" />
                  <span>
                    Add Feast · ₱{finalPrice} (Save ₱{FEAST_DISCOUNT_PHP})
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
