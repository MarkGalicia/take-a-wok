/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import {
  buildLanternCartKey,
  formatPhp,
  resolveProductBySectionItem,
  slugifyPart,
  type LanternProduct,
} from "@/lib/menu/lantern-lane-catalog";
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
  onAddToCart: (item: Omit<TawCartEntry, "qty">, qty?: number) => void;
  onInspectProduct: (product: LanternProduct) => void;
  onWalkToStation: (catIdx: number) => void;
}

export function TakeAWokMenuBoard({
  activeFilter,
  onSelectFilter,
  cart,
  onAddToCart,
  onInspectProduct,
  onWalkToStation,
}: TakeAWokMenuBoardProps) {
  const [selectedFlavors, setSelectedFlavors] = React.useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = React.useState("");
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
    const q = searchQuery.trim().toLowerCase();
    const baseCats =
      activeFilter === "all" || activeFilter === "best-sellers"
        ? TAW_CATEGORIES
        : TAW_CATEGORIES.filter((c) => c.id === activeFilter);

    return baseCats
      .map((cat) => ({
        ...cat,
        sections: cat.sections
          .map((sec) => ({
            ...sec,
            items: sec.items.filter((it) => {
              if (activeFilter === "best-sellers" && !it.badge) return false;
              if (!q) return true;
              const hay = [
                it.name,
                it.description ?? "",
                cat.name,
                sec.title,
                ...(it.flavors ?? []),
              ]
                .join(" ")
                .toLowerCase();
              return hay.includes(q);
            }),
          }))
          .filter((sec) => sec.items.length > 0),
      }))
      .filter((cat) => cat.sections.length > 0);
  }, [activeFilter, searchQuery]);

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

  const getQtyForItem = (cat: TawCategory, item: TawMenuItem, isAddon: boolean) => {
    const resolved = resolveProductBySectionItem(cat.id, item.name, isAddon);
    if (!resolved) return 0;
    const prefix = `ll::${resolved.id}::`;
    return cart.filter((c) => c.key.startsWith(prefix)).reduce((sum, c) => sum + c.qty, 0);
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
      {/* Sticky Obsidian-Gold Category Filter & Search Bar */}
      <div className="taw-board-sticky-nav" id="boardStickyNav">
        <div className="taw-board-nav-row">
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

          <label className="taw-board-search" aria-label="Search full menu">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#E8BE66]" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search dishes or add-ons…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-menu-search
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="taw-search-clear"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </label>
        </div>
      </div>

      {/* Animated Category Blocks */}
      <div
        key={`${activeFilter}-${animEpoch}`}
        className="taw-cat-blocks"
        ref={blocksWrapRef}
        data-active-filter={activeFilter}
      >
        {visibleCategories.length === 0 ? (
          <div className="rounded-2xl border border-[#E8BE66]/20 bg-[#0D0906] p-8 text-center text-sm text-[#EED6A8]/75">
            No matching dishes or add-ons found for &ldquo;{searchQuery}&rdquo;. Try another search
            or switch category.
          </div>
        ) : null}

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
                    CATEGORY {cat.num} · STARTING AT {formatPhp(cat.startingPrice)}
                  </div>
                  <h4 className="taw-cat-banner-name">{cat.name}</h4>
                  <p className="taw-cat-banner-sub">{cat.tagline}</p>
                </div>
                <button
                  type="button"
                  className="taw-cta-gold"
                  onClick={() => onWalkToStation(catIdx)}
                >
                  Walk to {cat.shortLabel} ↑
                </button>
              </div>

              <div className="taw-cat-sections">
                {cat.sections.map((sec) => (
                  <div key={sec.title}>
                    <div className="taw-subsec-title">{sec.title}</div>
                    <div className={cn("taw-dish-grid", sec.compact && "compact")}>
                      {sec.items.map((item) => {
                        const cardOrder = runningCardIdx++;
                        const isAddon = Boolean(sec.compact);
                        const canonical = resolveProductBySectionItem(cat.id, item.name, isAddon);
                        const inTrayQty = getQtyForItem(cat, item, isAddon);
                        const flavorKey = `${cat.id}:${item.name}`;
                        const chosenFlavor = selectedFlavors[flavorKey] ?? item.flavors?.[0] ?? "";
                        const isNewBadge = item.badge?.toLowerCase().includes("new");

                        const inspectExactProduct = () => {
                          if (canonical) {
                            onInspectProduct(canonical);
                          }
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
                            data-canonical-id={canonical?.id ?? ""}
                          >
                            {item.image ? (
                              <div
                                className="taw-dish-photo-wrap"
                                role="button"
                                tabIndex={0}
                                aria-label={`Inspect ${item.name} details`}
                                onClick={inspectExactProduct}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    inspectExactProduct();
                                  }
                                }}
                              >
                                <img src={item.image} alt={item.name} loading="lazy" />
                                <span className="taw-dish-3d-cue" aria-hidden="true">
                                  Inspect ↑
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
                                      <button
                                        type="button"
                                        className="taw-dish-name text-left hover:underline"
                                        onClick={inspectExactProduct}
                                      >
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
                                      </button>
                                      <span className="taw-dish-price-tag">
                                        {item.alaCarte ? `${formatPhp(item.alaCarte)} / ` : ""}
                                        {formatPhp(item.withYangChao ?? 0)}
                                      </span>
                                    </div>
                                    <p className="taw-dish-desc" style={{ marginTop: "4px" }}>
                                      {item.alaCarte
                                        ? "Served hot Ala Carte or over wok-hei Yang Chao."
                                        : "Served hot over smoky wok-hei Yang Chao fried rice (Ala Carte not available)."}
                                    </p>
                                  </div>
                                  <div className="taw-dish-actions">
                                    {item.alaCarte && canonical ? (
                                      <button
                                        type="button"
                                        className="taw-mini-add"
                                        onClick={() =>
                                          onAddToCart({
                                            key: buildLanternCartKey(canonical.id, "ala-carte"),
                                            name: canonical.name,
                                            detail: "Ala Carte",
                                            price: item.alaCarte!,
                                            image: item.image || cat.image,
                                            categoryId: cat.id,
                                          })
                                        }
                                      >
                                        + Ala {formatPhp(item.alaCarte)}
                                      </button>
                                    ) : null}
                                    {item.withYangChao && canonical ? (
                                      <button
                                        type="button"
                                        className="taw-mini-add primary"
                                        onClick={() =>
                                          onAddToCart({
                                            key: buildLanternCartKey(
                                              canonical.id,
                                              "with-yang-chao"
                                            ),
                                            name: canonical.name,
                                            detail: "With Yang Chao",
                                            price: item.withYangChao!,
                                            image: item.image || cat.image,
                                            categoryId: cat.id,
                                          })
                                        }
                                      >
                                        + w/ YC {formatPhp(item.withYangChao)}
                                      </button>
                                    ) : null}
                                  </div>
                                </>
                              ) : sec.wingFlavors ? (
                                <>
                                  <div>
                                    <div className="taw-dish-top">
                                      <button
                                        type="button"
                                        className="taw-dish-name text-left hover:underline"
                                        onClick={inspectExactProduct}
                                      >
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
                                      </button>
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
                                          optId: "2pcs-garlic-rice",
                                          label: "2pc ₱110",
                                          detail: "2 pcs w/ Garlic Rice",
                                          price: 110,
                                          primary: false,
                                        },
                                        {
                                          optId: "4pcs",
                                          label: "4pc ₱150",
                                          detail: "4 pcs",
                                          price: 150,
                                          primary: false,
                                        },
                                        {
                                          optId: "6pcs",
                                          label: "6pc ₱215",
                                          detail: "6 pcs",
                                          price: 215,
                                          primary: true,
                                        },
                                      ] as const
                                    ).map((pack) => (
                                      <button
                                        key={pack.optId}
                                        type="button"
                                        className={cn("taw-mini-add", pack.primary && "primary")}
                                        onClick={() => {
                                          if (!canonical) return;
                                          onAddToCart({
                                            key: buildLanternCartKey(canonical.id, pack.optId),
                                            name: canonical.name,
                                            detail: pack.detail,
                                            price: pack.price,
                                            image: item.image || cat.image,
                                            categoryId: cat.id,
                                          });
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
                                      <button
                                        type="button"
                                        className="taw-dish-name text-left hover:underline"
                                        onClick={inspectExactProduct}
                                      >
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
                                      </button>
                                      <span className="taw-dish-price-tag">
                                        {formatPhp(item.price ?? 0)}
                                      </span>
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
                                      aria-label={`Select option for ${item.name}`}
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
                                      onClick={() => {
                                        if (!canonical) return;
                                        const optId = chosenFlavor
                                          ? slugifyPart(chosenFlavor)
                                          : isAddon
                                            ? "addon"
                                            : "regular";
                                        onAddToCart({
                                          key: buildLanternCartKey(canonical.id, optId),
                                          name: canonical.name,
                                          detail: chosenFlavor
                                            ? `${cat.shortLabel} · ${chosenFlavor}`
                                            : isAddon
                                              ? `${cat.shortLabel} Add-On`
                                              : cat.shortLabel,
                                          price: item.price ?? 0,
                                          image: item.image || cat.image,
                                          categoryId: cat.id,
                                        });
                                      }}
                                    >
                                      + Add · {formatPhp(item.price ?? 0)}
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
