/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import { Check, Minus, Plus, ShoppingBag, UtensilsCrossed, X } from "lucide-react";
import {
  buildLanternCartKey,
  formatPhp,
  getServingIngredients,
  LANTERN_STATIONS,
  type LanternProduct,
} from "@/lib/menu/lantern-lane-catalog";
import type { TawCartEntry } from "@/lib/menu/take-a-wok-cart-types";
import { cn } from "@/lib/utils/cn";

interface LanternDishDetailProps {
  product: LanternProduct | null;
  onClose: () => void;
  onAddToCart: (item: Omit<TawCartEntry, "qty">, qty?: number) => void;
  onOpenTray: () => void;
}

export function LanternDishDetail({
  product,
  onClose,
  onAddToCart,
  onOpenTray,
}: LanternDishDetailProps) {
  const [selectedOptionIdx, setSelectedOptionIdx] = React.useState(0);
  const [selectedAddonIds, setSelectedAddonIds] = React.useState<string[]>([]);
  const [qty, setQty] = React.useState(1);
  const [justAdded, setJustAdded] = React.useState(false);
  const [imgError, setImgError] = React.useState(false);
  const closeBtnRef = React.useRef<HTMLButtonElement | null>(null);

  // Focus close button on open & close on Escape
  React.useEffect(() => {
    if (!product) return;
    const prevActive = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus({ preventScroll: true });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      prevActive?.focus?.({ preventScroll: true });
    };
  }, [product, onClose]);

  if (!product) return null;

  const station = LANTERN_STATIONS[product.categoryIdx];
  const availableAddons = product.kind === "main" ? (station?.addons ?? []) : [];
  const activeOption = product.options[selectedOptionIdx] ?? product.options[0]!;
  const chosenAddons = availableAddons.filter((a) => selectedAddonIds.includes(a.id));
  const unitPrice = activeOption.price + chosenAddons.reduce((s, a) => s + a.priceMin, 0);
  const lineTotal = unitPrice * qty;
  const { items: ingredientItems, note: ingredientNote } = getServingIngredients(
    product,
    activeOption
  );

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setJustAdded(false);
  };

  const handleAdd = () => {
    const detailParts = [
      activeOption.detailLabel,
      ...chosenAddons.map((a) => `+ ${a.name}`),
    ].filter(Boolean);

    const key = buildLanternCartKey(product.id, activeOption.id, selectedAddonIds);
    onAddToCart(
      {
        key,
        name: product.name,
        detail: detailParts.join(" · "),
        price: unitPrice,
        image: product.image ?? station?.heroImage ?? "/menu-assets/menu-yang-chao.webp",
        categoryId: product.categoryId,
      },
      qty
    );
    setJustAdded(true);
  };

  return (
    <div
      className="ll-detail-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ll-detail-title"
      data-dish-detail-id={product.id}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ll-detail-dialog">
        <button
          ref={closeBtnRef}
          type="button"
          className="ll-detail-close"
          onClick={onClose}
          aria-label="Close dish details"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="ll-detail-grid">
          {/* Dish Photo (Canonical image or honest icon affordance for standalone add-ons) */}
          <div className="ll-detail-media">
            {product.image && !imgError ? (
              <img
                src={product.image}
                alt={product.name}
                onError={() => setImgError(true)}
                className="ll-detail-img"
              />
            ) : (
              <div className="ll-detail-placeholder">
                <UtensilsCrossed className="h-10 w-10 text-[#E8BE66]/75" aria-hidden="true" />
                <span>
                  {product.kind === "addon"
                    ? "Standalone Add-On · Photo not provided"
                    : "Dish photo unavailable"}
                </span>
              </div>
            )}
          </div>

          {/* Product Details, Options, Ingredients & Add to Tray */}
          <div className="ll-detail-body">
            <div className="ll-detail-kicker">
              <span>{product.categoryShortLabel}</span>
              {product.badge ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="ll-detail-badge">{product.badge}</span>
                </>
              ) : null}
            </div>

            <h2 id="ll-detail-title" className="ll-detail-title">
              {product.name}
            </h2>

            <div className="ll-detail-price" data-testid="ll-detail-unit-price">
              {formatPhp(unitPrice)}
            </div>

            <p className="ll-detail-desc">
              {activeOption.isAlaCarte
                ? `${product.name} served on its own, without Yang Chao fried rice.`
                : product.description}
            </p>

            {/* Verified Ingredients */}
            <div className="ll-detail-section">
              <h3 className="ll-detail-sec-title">Ingredients</h3>
              {ingredientItems.length > 0 ? (
                <p className="ll-detail-ingredients">{ingredientItems.join(" · ")}</p>
              ) : null}
              {ingredientNote ? <p className="ll-detail-note">{ingredientNote}</p> : null}
            </div>

            {/* Serving / Pack / Flavor Choices */}
            {product.options.length > 1 || product.hasUnavailableAlaCarte ? (
              <div className="ll-detail-section">
                <h3 className="ll-detail-sec-title">{product.optionPrompt ?? "Serving"}</h3>
                <div
                  className="ll-detail-options"
                  role="radiogroup"
                  aria-label={product.optionPrompt ?? "Serving options"}
                >
                  {product.options.map((opt, idx) => {
                    const active = idx === selectedOptionIdx;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        data-option-id={opt.id}
                        className={cn("ll-opt-pill", active && "active")}
                        onClick={() => {
                          setSelectedOptionIdx(idx);
                          setJustAdded(false);
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                  {product.hasUnavailableAlaCarte ? (
                    <button
                      type="button"
                      disabled
                      className="ll-opt-pill unavailable"
                      aria-disabled="true"
                    >
                      Ala Carte · Not available
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Optional Add-Ons (Only for categories that have verified add-ons) */}
            {availableAddons.length > 0 ? (
              <details className="ll-detail-addons">
                <summary>Optional add-ons ({availableAddons.length})</summary>
                <div className="ll-detail-addon-list">
                  {availableAddons.map((ao) => {
                    const checked = selectedAddonIds.includes(ao.id);
                    return (
                      <label key={ao.id} className="ll-addon-check">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(ao.id)}
                        />
                        <span>{ao.name}</span>
                        <b>+{formatPhp(ao.priceMin)}</b>
                      </label>
                    );
                  })}
                </div>
              </details>
            ) : null}

            {/* Quantity & Primary Add to Tray Action */}
            <div className="ll-detail-actions">
              <div className="ll-qty-stepper">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={qty <= 1}
                  onClick={() => {
                    setQty((q) => Math.max(1, q - 1));
                    setJustAdded(false);
                  }}
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span aria-live="polite">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={qty >= 99}
                  onClick={() => {
                    setQty((q) => Math.min(99, q + 1));
                    setJustAdded(false);
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button type="button" className="ll-add-cta" onClick={handleAdd} data-detail-add-btn>
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Added · Add more ({formatPhp(lineTotal)})</span>
                  </>
                ) : (
                  <span>Add to tray · {formatPhp(lineTotal)}</span>
                )}
              </button>
            </div>

            {justAdded ? (
              <div className="ll-added-bar" role="status" aria-live="polite">
                <span>Added to your Take A Wok tray.</span>
                <div className="ll-added-links">
                  <button type="button" onClick={onClose}>
                    Continue exploring
                  </button>
                  <button
                    type="button"
                    className="ll-view-tray-link"
                    onClick={() => {
                      onClose();
                      onOpenTray();
                    }}
                  >
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View tray</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
