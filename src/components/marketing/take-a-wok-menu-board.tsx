/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import {
  TAW_CATEGORIES,
  type TawCategory,
  type TawMenuItem,
} from "@/lib/menu/take-a-wok-menu-data";
import type { TawCartEntry } from "@/lib/menu/take-a-wok-cart-types";
import { cn } from "@/lib/utils/cn";

interface TakeAWokMenuBoardProps {
  activeFilter: string;
  onSelectFilter: (filterId: string, shouldScroll?: boolean) => void;
  cart: TawCartEntry[];
  onAddToCart: (item: Omit<TawCartEntry, "qty">, sourceEl?: Element) => void;
  onInspectIn3D: (catIdx: number, dishIdx: number) => void;
}

export function TakeAWokMenuBoard({
  activeFilter,
  onSelectFilter,
  cart,
  onAddToCart,
  onInspectIn3D,
}: TakeAWokMenuBoardProps) {
  const [selectedFlavors, setSelectedFlavors] = React.useState<Record<string, string>>({});
  const [animEpoch, setAnimEpoch] = React.useState(0);
  const blocksWrapRef = React.useRef<HTMLDivElement | null>(null);

  const totalDishCount = React.useMemo(
    () => TAW_CATEGORIES.reduce((s, c) => s + c.drillItems.length, 0),
    []
  );

  const bestSellerCount = React.useMemo(() => {
    let n = 0;
    for (const c of TAW_CATEGORIES) {
      for (const sec of c.sections) {
        for (const it of sec.items) {
          if (it.badge) n++;
        }
      }
    }
    return n;
  }, []);

  const filterDefs = React.useMemo(
    () => [
      { id: "all", label: "All", count: totalDishCount },
      { id: "best-sellers", label: "★ Best Sellers", count: bestSellerCount },
      ...TAW_CATEGORIES.map((c) => ({
        id: c.id,
        label: c.shortLabel,
        count: c.drillItems.length,
      })),
    ],
    [totalDishCount, bestSellerCount]
  );

  const visibleCategories = React.useMemo(() => {
    if (activeFilter === "all") return TAW_CATEGORIES;
    if (activeFilter === "best-sellers") {
      return TAW_CATEGORIES.map((cat) => ({
        ...cat,
        sections: cat.sections
          .map((sec) => ({
            ...sec,
            items: sec.items.filter((it) => Boolean(it.badge)),
          }))
          .filter((sec) => sec.items.length > 0),
      })).filter((cat) => cat.sections.length > 0);
    }
    return TAW_CATEGORIES.filter((c) => c.id === activeFilter);
  }, [activeFilter]);

  const handleFilterClick = (filterId: string) => {
    onSelectFilter(filterId, true);
    setAnimEpoch((e) => e + 1);
    const blocks = blocksWrapRef.current;
    if (blocks) {
      const navH = window.innerWidth < 820 ? 58 : 66;
      const targetY = Math.max(0, window.scrollY + blocks.getBoundingClientRect().top - navH - 68);
      if (Math.abs(window.scrollY - targetY) > 48) {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    }
  };

  const getQtyForItem = (cat: TawCategory, item: TawMenuItem) => {
    const basePrefix = `${cat.id}-${item.name}`;
    return cart
      .filter(
        (c) =>
          c.key === basePrefix ||
          c.key.startsWith(`${basePrefix}-`) ||
          c.key === `w2-${item.name}` ||
          c.key === `w4-${item.name}` ||
          c.key === `w6-${item.name}`
      )
      .reduce((sum, c) => sum + c.qty, 0);
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.innerWidth < 820) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--mx", `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${y.toFixed(1)}%`);
  };

  let runningCardIdx = 0;

  return (
    <>
      {/* Sticky Obsidian-Gold Category Filter Bar */}
      <div className="taw-board-sticky-nav" id="boardStickyNav">
        <div className="taw-filter-bar" role="tablist" aria-label="Filter menu by category">
          {filterDefs.map((f) => {
            const isAct = f.id === activeFilter;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={isAct}
                data-filter={f.id}
                className={cn("taw-filter-btn", isAct && "active")}
                onClick={() => handleFilterClick(f.id)}
              >
                <span>{f.label}</span>
                <span className="taw-filter-count">{f.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Category Blocks */}
      <div
        key={`${activeFilter}-${animEpoch}`}
        className="taw-cat-blocks"
        ref={blocksWrapRef}
        data-active-filter={activeFilter}
      >
        {visibleCategories.map((cat) => {
          const catIdx = TAW_CATEGORIES.findIndex((c) => c.id === cat.id);
          return (
            <div
              key={cat.id}
              className="taw-cat-block taw-cat-block-enter"
              data-cat-block={cat.id}
              style={{ "--c": cat.accent } as React.CSSProperties}
            >
              <div className="taw-cat-banner">
                <div>
                  <div className="taw-cat-banner-num">
                    CATEGORY {cat.num} · STARTING AT ₱{cat.startingPrice}
                  </div>
                  <h4 className="taw-cat-banner-name">{cat.name}</h4>
                  <p className="taw-cat-banner-sub">{cat.tagline}</p>
                </div>
                <button
                  type="button"
                  className="taw-cta-gold"
                  onClick={() => onInspectIn3D(catIdx, 0)}
                >
                  View {cat.shortLabel} in 3D ↑
                </button>
              </div>

              <div className="taw-cat-sections">
                {cat.sections.map((sec) => (
                  <div key={sec.title}>
                    <div className="taw-subsec-title">{sec.title}</div>
                    <div className={cn("taw-dish-grid", sec.compact && "compact")}>
                      {sec.items.map((item) => {
                        const cardOrder = runningCardIdx++;
                        const inTrayQty = getQtyForItem(cat, item);
                        const flavorKey = `${cat.id}:${item.name}`;
                        const chosenFlavor = selectedFlavors[flavorKey] ?? item.flavors?.[0] ?? "";
                        const isNewBadge = item.badge?.toLowerCase().includes("new");

                        const inspectDish = () => {
                          const dIdx = cat.drillItems.findIndex(
                            (d) =>
                              d.image === item.image ||
                              d.name.toLowerCase() === item.name.toLowerCase()
                          );
                          onInspectIn3D(catIdx, Math.max(0, dIdx));
                        };

                        return (
                          <div
                            key={`${sec.title}-${item.name}`}
                            className={cn(
                              "taw-dish-card",
                              "taw-dish-card-enter",
                              item.image && "has-photo",
                              inTrayQty > 0 && "in-tray"
                            )}
                            style={
                              {
                                "--card-i": Math.min(cardOrder, 14),
                              } as React.CSSProperties
                            }
                            onPointerMove={handleCardPointerMove}
                            data-dish-name={item.name}
                          >
                            {item.image ? (
                              <div
                                className="taw-dish-photo-wrap"
                                role="button"
                                tabIndex={0}
                                aria-label={`Inspect ${item.name} in 3D`}
                                onClick={inspectDish}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    inspectDish();
                                  }
                                }}
                              >
                                <img src={item.image} alt={item.name} loading="lazy" />
                                <span className="taw-dish-3d-cue" aria-hidden="true">
                                  3D View ↑
                                </span>
                                {inTrayQty > 0 ? (
                                  <span
                                    className="taw-dish-qty-pill"
                                    aria-label={`${inTrayQty} in tray`}
                                  >
                                    ✓ {inTrayQty}
                                  </span>
                                ) : null}
                              </div>
                            ) : null}

                            <div className="taw-dish-body">
                              {sec.dualPricing ? (
                                <>
                                  <div>
                                    <div className="taw-dish-top">
                                      <div className="taw-dish-name">
                                        {item.name}
                                        {item.badge ? (
                                          <span
                                            className={cn(
                                              "taw-dish-inline-badge",
                                              isNewBadge && "new"
                                            )}
                                          >
                                            {item.badge}
                                          </span>
                                        ) : null}
                                      </div>
                                      <span className="taw-dish-price-tag">
                                        {item.alaCarte ? `₱${item.alaCarte} / ` : ""}₱
                                        {item.withYangChao}
                                      </span>
                                    </div>
                                    <p className="taw-dish-desc" style={{ marginTop: "4px" }}>
                                      {item.alaCarte
                                        ? "Served hot Ala Carte or over wok-hei Yang Chao."
                                        : "Served hot over smoky wok-hei Yang Chao fried rice."}
                                    </p>
                                  </div>
                                  <div className="taw-dish-actions">
                                    {item.alaCarte ? (
                                      <button
                                        type="button"
                                        className="taw-mini-add"
                                        onClick={(e) => {
                                          const card = e.currentTarget.closest(".taw-dish-card");
                                          const src =
                                            card?.querySelector(".taw-dish-photo-wrap") ??
                                            e.currentTarget;
                                          onAddToCart(
                                            {
                                              key: `${cat.id}-${item.name}-ala`,
                                              name: `${item.name} (Ala Carte)`,
                                              detail: cat.name,
                                              price: item.alaCarte!,
                                              image: item.image || cat.image,
                                              categoryId: cat.id,
                                            },
                                            src
                                          );
                                        }}
                                      >
                                        + Ala ₱{item.alaCarte}
                                      </button>
                                    ) : null}
                                    {item.withYangChao ? (
                                      <button
                                        type="button"
                                        className="taw-mini-add primary"
                                        onClick={(e) => {
                                          const card = e.currentTarget.closest(".taw-dish-card");
                                          const src =
                                            card?.querySelector(".taw-dish-photo-wrap") ??
                                            e.currentTarget;
                                          onAddToCart(
                                            {
                                              key: `${cat.id}-${item.name}-yc`,
                                              name: `${item.name} w/ Yang Chao`,
                                              detail: cat.name,
                                              price: item.withYangChao!,
                                              image: item.image || cat.image,
                                              categoryId: cat.id,
                                            },
                                            src
                                          );
                                        }}
                                      >
                                        + w/ YC ₱{item.withYangChao}
                                      </button>
                                    ) : null}
                                  </div>
                                </>
                              ) : sec.wingFlavors ? (
                                <>
                                  <div>
                                    <div className="taw-dish-top">
                                      <div className="taw-dish-name">
                                        {item.name}
                                        {item.badge ? (
                                          <span
                                            className={cn(
                                              "taw-dish-inline-badge",
                                              isNewBadge && "new"
                                            )}
                                          >
                                            {item.badge}
                                          </span>
                                        ) : null}
                                      </div>
                                      <span className="taw-dish-price-tag">₱110–₱215</span>
                                    </div>
                                    <p className="taw-dish-desc" style={{ marginTop: "4px" }}>
                                      {item.description ?? ""}
                                    </p>
                                  </div>
                                  <div className="taw-dish-actions">
                                    {(
                                      [
                                        {
                                          sz: "2",
                                          label: "2pc ₱110",
                                          name: "Wings 2 pcs w/ Garlic Rice",
                                          price: 110,
                                          primary: false,
                                        },
                                        {
                                          sz: "4",
                                          label: "4pc ₱150",
                                          name: "Wings 4 pcs",
                                          price: 150,
                                          primary: false,
                                        },
                                        {
                                          sz: "6",
                                          label: "6pc ₱215",
                                          name: "Wings 6 pcs",
                                          price: 215,
                                          primary: true,
                                        },
                                      ] as const
                                    ).map((pack) => (
                                      <button
                                        key={pack.sz}
                                        type="button"
                                        className={cn("taw-mini-add", pack.primary && "primary")}
                                        onClick={(e) => {
                                          const card = e.currentTarget.closest(".taw-dish-card");
                                          const src =
                                            card?.querySelector(".taw-dish-photo-wrap") ??
                                            e.currentTarget;
                                          onAddToCart(
                                            {
                                              key: `w${pack.sz}-${item.name}`,
                                              name: pack.name,
                                              detail: item.name,
                                              price: pack.price,
                                              image: item.image || cat.image,
                                              categoryId: cat.id,
                                            },
                                            src
                                          );
                                        }}
                                      >
                                        {pack.label}
                                      </button>
                                    ))}
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div>
                                    <div className="taw-dish-top">
                                      <div className="taw-dish-name">
                                        {item.name}
                                        {item.badge ? (
                                          <span
                                            className={cn(
                                              "taw-dish-inline-badge",
                                              isNewBadge && "new"
                                            )}
                                          >
                                            {item.badge}
                                          </span>
                                        ) : null}
                                      </div>
                                      <span className="taw-dish-price-tag">₱{item.price ?? 0}</span>
                                    </div>
                                    {item.description ? (
                                      <p className="taw-dish-desc" style={{ marginTop: "4px" }}>
                                        {item.description}
                                      </p>
                                    ) : null}
                                  </div>
                                  {item.flavors ? (
                                    <select
                                      className="taw-flavor-select"
                                      aria-label={`Select flavor for ${item.name}`}
                                      value={chosenFlavor}
                                      onChange={(e) =>
                                        setSelectedFlavors((prev) => ({
                                          ...prev,
                                          [flavorKey]: e.target.value,
                                        }))
                                      }
                                    >
                                      {item.flavors.map((fl) => (
                                        <option key={fl} value={fl}>
                                          {fl}
                                        </option>
                                      ))}
                                    </select>
                                  ) : null}
                                  <div className="taw-dish-actions">
                                    <button
                                      type="button"
                                      className="taw-mini-add primary"
                                      onClick={(e) => {
                                        const card = e.currentTarget.closest(".taw-dish-card");
                                        const src =
                                          card?.querySelector(".taw-dish-photo-wrap") ??
                                          e.currentTarget;
                                        onAddToCart(
                                          {
                                            key: `${cat.id}-${item.name}-${chosenFlavor}`,
                                            name: item.name,
                                            detail: chosenFlavor
                                              ? `${cat.name} · ${chosenFlavor}`
                                              : cat.name,
                                            price: item.price ?? 0,
                                            image: item.image || cat.image,
                                            categoryId: cat.id,
                                          },
                                          src
                                        );
                                      }}
                                    >
                                      + Add · ₱{item.price ?? 0}
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
