/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import {
  TAW_CATEGORIES,
  type TawCategory,
  type TawDrillItem,
} from "@/lib/menu/take-a-wok-menu-data";
import type { TawCartEntry } from "@/lib/menu/take-a-wok-cart-types";
import { cn } from "@/lib/utils/cn";
import "./take-a-wok-bento-menu.css";

interface TakeAWokBentoMenuProps {
  activeCategoryId: string;
  onSelectCategory: (catId: string) => void;
  cart: TawCartEntry[];
  onAddToCart: (item: Omit<TawCartEntry, "qty">, sourceEl?: Element) => void;
}

const CATEGORY_STAGE_BG: Record<string, string> = {
  "yang-chao": "#961c16",
  burgers: "#b41f18",
  wings: "#be7212",
  snacks: "#cf8f19",
  drinks: "#145c38",
};

type CardTone = "cream" | "parchment" | "gold" | "crimson" | "espresso";
type CardSpan = "default" | "hero-left" | "hero-right" | "wide";

function getCardStyle(catId: string, index: number): { tone: CardTone; span: CardSpan } {
  if (catId === "drinks") {
    if (index === 0) return { tone: "cream", span: "wide" };
    if (index === 1) return { tone: "crimson", span: "wide" };
    if (index === 2) return { tone: "parchment", span: "wide" };
    return { tone: "gold", span: "wide" };
  }

  if (catId === "snacks" || catId === "wings") {
    if (index === 0) return { tone: "crimson", span: "hero-left" };
    if (index === 1) return { tone: "cream", span: "default" };
    if (index === 2) return { tone: "espresso", span: "default" };
    if (index === 3) return { tone: "gold", span: "hero-right" };
    if (index === 4) return { tone: "cream", span: "default" };
    if (index === 5) return { tone: "parchment", span: "default" };
    return { tone: index % 2 === 0 ? "cream" : "parchment", span: "default" };
  }

  // Yang Chao & Burgers (Video 1 Burgers asymmetric bento pattern)
  if (index === 0) return { tone: "parchment", span: "hero-left" };
  if (index === 1) return { tone: "cream", span: "wide" };
  if (index === 2) return { tone: "gold", span: "default" };
  if (index === 3) return { tone: "cream", span: "default" };
  if (index === 4) return { tone: "cream", span: "default" };
  if (index === 5) return { tone: "espresso", span: "default" };
  const tones: CardTone[] = ["cream", "parchment", "espresso", "gold"];
  return { tone: tones[index % tones.length]!, span: "default" };
}

const WING_PACKS = [
  { id: "2pcs", label: "2pcs + Rice", price: 110 },
  { id: "4pcs", label: "4pcs", price: 150 },
  { id: "6pcs", label: "6pcs", price: 215 },
] as const;

const FRIES_FLAVORS = ["Cheese", "Sour Cream", "BBQ"] as const;

function getCategoryAddOns(cat: TawCategory): Array<{ name: string; price: number }> {
  const addons: Array<{ name: string; price: number }> = [];
  for (const sec of cat.sections) {
    if (sec.compact) {
      for (const item of sec.items) {
        if (typeof item.price === "number") {
          addons.push({ name: item.name, price: item.price });
        }
      }
    }
  }
  return addons;
}

export function TakeAWokBentoMenu({
  activeCategoryId,
  onSelectCategory,
  cart,
  onAddToCart,
}: TakeAWokBentoMenuProps) {
  const resolvedId = TAW_CATEGORIES.some((c) => c.id === activeCategoryId)
    ? activeCategoryId
    : TAW_CATEGORIES[0]!.id;

  const [displayCatId, setDisplayCatId] = React.useState(resolvedId);
  const [animEpoch, setAnimEpoch] = React.useState(0);
  const [selectedVariant, setSelectedVariant] = React.useState<Record<string, string>>({});
  const exiting = resolvedId !== displayCatId;

  // Sync external/tab category changes with 3D swing transition (no synchronous setState in effect)
  React.useEffect(() => {
    if (resolvedId === displayCatId) return;
    const timer = window.setTimeout(() => {
      setDisplayCatId(resolvedId);
      setAnimEpoch((e) => e + 1);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [resolvedId, displayCatId]);

  const activeCategory = TAW_CATEGORIES.find((c) => c.id === displayCatId) ?? TAW_CATEGORIES[0]!;
  const bgColor = CATEGORY_STAGE_BG[resolvedId] ?? "#961c16";
  const addOns = React.useMemo(() => getCategoryAddOns(activeCategory), [activeCategory]);

  const getDishResolution = (dish: TawDrillItem) => {
    const choice = selectedVariant[dish.id];
    if (dish.wingPack) {
      const pack = WING_PACKS.find((p) => p.id === choice) ?? WING_PACKS[1];
      return {
        key: `bento-${dish.id}-${pack.id}`,
        name: `${dish.name} (${pack.label})`,
        detail: `${activeCategory.shortLabel} · ${pack.label}`,
        price: pack.price,
        subLabel: pack.label,
      };
    }
    if (dish.alaCarte) {
      const isAla = choice === "ala";
      return {
        key: `bento-${dish.id}-${isAla ? "ala" : "yc"}`,
        name: isAla ? `${dish.name} (Ala Carte)` : `${dish.name} w/ Yang Chao`,
        detail: isAla ? "Ala Carte Topping" : "With Yang Chao Fried Rice",
        price: isAla ? dish.alaCarte : dish.price,
        subLabel: isAla ? "Ala Carte" : "w/ Yang Chao",
      };
    }
    if (dish.id === "snack-fries-lover") {
      const flav = choice || FRIES_FLAVORS[0];
      return {
        key: `bento-${dish.id}-${flav.toLowerCase()}`,
        name: `${dish.name} (${flav})`,
        detail: `Crispy Snacks · ${flav} Flavor`,
        price: dish.price,
        subLabel: flav,
      };
    }
    return {
      key: `bento-${dish.id}`,
      name: dish.name,
      detail: activeCategory.shortLabel,
      price: dish.price,
      subLabel: dish.subtitle,
    };
  };

  const getDishQtyInCart = (dish: TawDrillItem) => {
    const prefix = `bento-${dish.id}`;
    return cart
      .filter((entry) => entry.key === prefix || entry.key.startsWith(`${prefix}-`))
      .reduce((sum, entry) => sum + entry.qty, 0);
  };

  return (
    <div
      className="taw-bento-shell"
      style={{ "--bento-bg": bgColor } as React.CSSProperties}
      data-active-category={activeCategory.id}
    >
      <div className="taw-bento-ambient" aria-hidden="true" />
      <div className="taw-bento-inner">
        {/* Top Category Tabs Bar with Active Dish Thumbnail Icon */}
        <div className="taw-bento-header">
          <div className="taw-bento-tabs" role="tablist" aria-label="Menu categories">
            {TAW_CATEGORIES.map((cat) => {
              const isAct = cat.id === resolvedId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  data-bento-tab={cat.id}
                  className={cn("taw-bento-tab", isAct && "active")}
                  onClick={() => onSelectCategory(cat.id)}
                >
                  {isAct ? (
                    <img
                      key={`icon-${cat.id}`}
                      src={cat.image}
                      alt=""
                      className="taw-bento-tab-icon"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{cat.shortLabel}</span>
                </button>
              );
            })}
          </div>
          <p className="taw-bento-prompt">
            {activeCategory.drillItems.length} signature items. Tap + and it flies straight into
            your Take A Wok tray.
          </p>
        </div>

        {/* Asymmetric 3D-Swing Bento Grid */}
        <div className={cn("taw-bento-stage", exiting && "exiting")}>
          <div key={`${activeCategory.id}-${animEpoch}`} className="taw-bento-grid">
            {activeCategory.drillItems.map((dish, idx) => {
              const { tone, span } = getCardStyle(activeCategory.id, idx);
              const resolved = getDishResolution(dish);
              const qty = getDishQtyInCart(dish);
              const spanClass = span === "default" ? "" : `span-${span}`;

              return (
                <article
                  key={dish.id}
                  className={cn("taw-bento-card", `tone-${tone}`, spanClass)}
                  style={{ "--card-idx": idx } as React.CSSProperties}
                  data-bento-dish={dish.id}
                >
                  <div className="taw-bento-media">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="taw-bento-img"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>

                  <div className="taw-bento-content">
                    <div className="taw-bento-title-row">
                      <h4 className="taw-bento-name">{dish.name}</h4>
                      {dish.badge ? <span className="taw-bento-badge">{dish.badge}</span> : null}
                    </div>

                    <p className="taw-bento-desc">{dish.description}</p>

                    {/* Quick Variant Selector (Wing Packs, Yang Chao Dual Pricing, Fries Flavors) */}
                    {dish.wingPack ? (
                      <div className="taw-bento-variants" role="group" aria-label="Wing pack size">
                        {WING_PACKS.map((p) => {
                          const activePack = (selectedVariant[dish.id] ?? "4pcs") === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              className={cn("taw-bento-vpill", activePack && "active")}
                              onClick={() =>
                                setSelectedVariant((prev) => ({ ...prev, [dish.id]: p.id }))
                              }
                            >
                              {p.label}
                            </button>
                          );
                        })}
                      </div>
                    ) : dish.alaCarte ? (
                      <div className="taw-bento-variants" role="group" aria-label="Serving style">
                        <button
                          type="button"
                          className={cn(
                            "taw-bento-vpill",
                            (selectedVariant[dish.id] ?? "yc") === "yc" && "active"
                          )}
                          onClick={() =>
                            setSelectedVariant((prev) => ({ ...prev, [dish.id]: "yc" }))
                          }
                        >
                          w/ Yang Chao
                        </button>
                        <button
                          type="button"
                          className={cn(
                            "taw-bento-vpill",
                            selectedVariant[dish.id] === "ala" && "active"
                          )}
                          onClick={() =>
                            setSelectedVariant((prev) => ({ ...prev, [dish.id]: "ala" }))
                          }
                        >
                          Ala Carte
                        </button>
                      </div>
                    ) : dish.id === "snack-fries-lover" ? (
                      <div className="taw-bento-variants" role="group" aria-label="Fries flavor">
                        {FRIES_FLAVORS.map((flav) => {
                          const activeFlav =
                            (selectedVariant[dish.id] ?? FRIES_FLAVORS[0]) === flav;
                          return (
                            <button
                              key={flav}
                              type="button"
                              className={cn("taw-bento-vpill", activeFlav && "active")}
                              onClick={() =>
                                setSelectedVariant((prev) => ({ ...prev, [dish.id]: flav }))
                              }
                            >
                              {flav}
                            </button>
                          );
                        })}
                      </div>
                    ) : null}

                    <div className="taw-bento-foot">
                      <div className="taw-bento-price-wrap">
                        <span className="taw-bento-price">₱{resolved.price}</span>
                        {resolved.subLabel ? (
                          <span className="taw-bento-subprice">{resolved.subLabel}</span>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        className={cn("taw-bento-add-btn", qty > 0 && "has-qty")}
                        aria-label={`Add ${resolved.name} to tray`}
                        onClick={(e) => {
                          const cardEl = e.currentTarget.closest(".taw-bento-card");
                          const imgEl = cardEl?.querySelector(".taw-bento-img") ?? e.currentTarget;
                          onAddToCart(
                            {
                              key: resolved.key,
                              name: resolved.name,
                              detail: resolved.detail,
                              price: resolved.price,
                              image: dish.image,
                              categoryId: activeCategory.id,
                            },
                            imgEl
                          );
                        }}
                      >
                        {qty > 0 ? qty : "+"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Add-Ons & Extras Quick Strip */}
        {addOns.length > 0 ? (
          <div className="taw-bento-addons">
            <span className="taw-bento-addons-label">Quick Add-Ons:</span>
            {addOns.map((ao) => (
              <button
                key={ao.name}
                type="button"
                className="taw-bento-addon-pill"
                onClick={(e) =>
                  onAddToCart(
                    {
                      key: `addon-${activeCategory.id}-${ao.name.toLowerCase().replace(/\s+/g, "-")}`,
                      name: ao.name,
                      detail: `${activeCategory.shortLabel} Add-On`,
                      price: ao.price,
                      image: activeCategory.image,
                      categoryId: activeCategory.id,
                    },
                    e.currentTarget
                  )
                }
              >
                <span>+ {ao.name}</span>
                <span className="taw-bento-addon-price">₱{ao.price}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
