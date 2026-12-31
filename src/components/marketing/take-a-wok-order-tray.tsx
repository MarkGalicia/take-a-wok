/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import type { TawCartEntry } from "@/lib/menu/take-a-wok-cart-types";
import { cn } from "@/lib/utils/cn";
import "./take-a-wok-order-tray.css";

interface TakeAWokOrderTrayProps {
  open: boolean;
  cart: TawCartEntry[];
  onClose: () => void;
  onIncrement: (key: string) => void;
  onDecrement: (key: string) => void;
  onClearCart: () => void;
}

type OrderPhase = "review" | "packing" | "packed";
type FulfillmentMode = "delivery" | "pickup";

export function TakeAWokOrderTray({
  open,
  cart,
  onClose,
  onIncrement,
  onDecrement,
  onClearCart,
}: TakeAWokOrderTrayProps) {
  const [phase, setPhase] = React.useState<OrderPhase>("review");
  const [mode, setMode] = React.useState<FulfillmentMode>("delivery");
  const [customerName, setCustomerName] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [customerAddress, setCustomerAddress] = React.useState("");
  const bagRef = React.useRef<HTMLDivElement | null>(null);

  // Packing sequence state
  const [orderNumber, setOrderNumber] = React.useState(523);
  const [snapshotItems, setSnapshotItems] = React.useState<TawCartEntry[]>([]);
  const [snapshotTotal, setSnapshotTotal] = React.useState(0);
  const [snapshotQty, setSnapshotQty] = React.useState(0);
  const [checkedKeys, setCheckedKeys] = React.useState<string[]>([]);
  const [boxDishImages, setBoxDishImages] = React.useState<string[]>([]);
  const [boxClosed, setBoxClosed] = React.useState(false);
  const [bagDropped, setBagDropped] = React.useState(false);
  const [flyingBagImg, setFlyingBagImg] = React.useState<{ id: number; src: string } | null>(null);
  const [bagFolded, setBagFolded] = React.useState(false);
  const [sealStamped, setSealStamped] = React.useState(false);

  const timersRef = React.useRef<number[]>([]);

  const clearPackingTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const totalQty = React.useMemo(() => cart.reduce((s, it) => s + it.qty, 0), [cart]);
  const totalPhp = React.useMemo(() => cart.reduce((s, it) => s + it.price * it.qty, 0), [cart]);

  // Subtle bag bounce whenever item count changes in review (DOM class toggle, no setState in effect)
  const prevQtyRef = React.useRef(totalQty);
  React.useEffect(() => {
    if (open && phase === "review" && totalQty !== prevQtyRef.current) {
      const bagEl = bagRef.current;
      if (bagEl) {
        bagEl.classList.remove("bounce");
        void bagEl.offsetWidth;
        bagEl.classList.add("bounce");
      }
    }
    prevQtyRef.current = totalQty;
  }, [totalQty, open, phase]);

  const handleClose = React.useCallback(() => {
    if (phase === "packed") {
      clearPackingTimers();
      setPhase("review");
    }
    onClose();
  }, [phase, clearPackingTimers, onClose]);

  // Lock body scroll & close on Escape while overlay is open
  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, handleClose]);

  // Cleanup timers on unmount
  React.useEffect(() => () => clearPackingTimers(), [clearPackingTimers]);

  const drinkItem = React.useMemo(
    () =>
      cart.find(
        (it) =>
          it.categoryId === "drinks" ||
          /soda|slush|drink|gulaman/i.test(it.name) ||
          /drinks/i.test(it.detail)
      ) ?? null,
    [cart]
  );

  const peekDishes = React.useMemo(() => {
    const nonDrinks = cart.filter((it) => it !== drinkItem);
    const source = nonDrinks.length > 0 ? nonDrinks : cart;
    return source.slice(0, 4);
  }, [cart, drinkItem]);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    clearPackingTimers();
    const orderNo = 500 + Math.floor(Math.random() * 489);
    const itemsCopy = cart.map((c) => ({ ...c }));
    setOrderNumber(orderNo);
    setSnapshotItems(itemsCopy);
    setSnapshotTotal(totalPhp);
    setSnapshotQty(totalQty);
    setCheckedKeys([]);
    setBoxDishImages([]);
    setBoxClosed(false);
    setBagDropped(false);
    setFlyingBagImg(null);
    setBagFolded(false);
    setSealStamped(false);
    setPhase("packing");

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setBoxDishImages(itemsCopy.slice(0, 3).map((i) => i.image));
      setBoxClosed(true);
      setBagDropped(true);
      setBagFolded(true);
      setSealStamped(true);
      setCheckedKeys(itemsCopy.map((i) => i.key));
      setPhase("packed");
      return;
    }

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    // Split items between the kraft box (first half, max 3) and the kraft bag (remaining items)
    const boxCount = Math.min(3, Math.max(1, Math.ceil(itemsCopy.length / 2)));
    const boxItems = itemsCopy.slice(0, boxCount);
    const bagItems = itemsCopy.slice(boxCount);

    let t = 420;
    // 1. Drop box items one by one & tick receipt checkboxes in real time
    boxItems.forEach((item) => {
      schedule(t, () => {
        setBoxDishImages((prev) => [...prev, item.image]);
        setCheckedKeys((prev) => (prev.includes(item.key) ? prev : [...prev, item.key]));
      });
      t += 480;
    });

    // 2. Fold box lid shut ("STILL TOO HOT TO TOUCH")
    schedule(t, () => setBoxClosed(true));
    t += 520;

    // 3. Drop kraft takeout bag onto closed box
    schedule(t, () => setBagDropped(true));
    t += 520;

    // 4. Drop remaining items into the open bag & tick their checkboxes
    bagItems.forEach((item, idx) => {
      schedule(t, () => {
        setFlyingBagImg({ id: idx + 1, src: item.image });
        setCheckedKeys((prev) => (prev.includes(item.key) ? prev : [...prev, item.key]));
      });
      t += 440;
    });

    // 5. Fold top flap of kraft bag
    schedule(t + 80, () => {
      setFlyingBagImg(null);
      setBagFolded(true);
    });
    t += 500;

    // 6. Stamp circular order seal sticker & mark "All packed."
    schedule(t, () => {
      setSealStamped(true);
      setPhase("packed");
    });
  };

  const handleNewOrder = () => {
    clearPackingTimers();
    onClearCart();
    setPhase("review");
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="taw-order-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="TAKE A WOK Order Tray and Checkout"
      data-tray-phase={phase}
    >
      <div className="taw-order-backdrop-art" aria-hidden="true" />

      <div className="taw-order-topbar">
        <button type="button" className="taw-order-close" onClick={handleClose}>
          <span aria-hidden="true">←</span>
          <span>Back to Menu</span>
        </button>
      </div>

      <div className="taw-order-stage">
        {phase === "review" ? (
          <div className="taw-review-grid">
            {/* LEFT: Live Kraft Takeout Bag with Peeking Dishes & Optional Drink */}
            <div className="taw-bag-scene" aria-hidden="true">
              <div className="taw-kraft-bag" ref={bagRef}>
                <div className="taw-bag-peek">
                  {peekDishes.map((dish, idx) => (
                    <img
                      key={dish.key}
                      src={dish.image}
                      alt=""
                      className="taw-bag-peek-item"
                      style={{
                        transform: `rotate(${(idx - (peekDishes.length - 1) / 2) * 8}deg)`,
                      }}
                    />
                  ))}
                </div>
                <div className="taw-bag-logo">
                  <div className="taw-bag-logo-main">
                    TAKE A<br />
                    WOK
                  </div>
                  <div className="taw-bag-logo-sub">420°C WOK HEI</div>
                </div>
              </div>

              {drinkItem ? (
                <div className="taw-bag-drink-cup">
                  <img src={drinkItem.image} alt="" />
                  <div className="taw-bag-drink-tag">ICE COLD</div>
                </div>
              ) : null}
            </div>

            {/* CENTER: Interactive Tilted Paper Receipt */}
            <div className="taw-receipt-wrap">
              <div className="taw-receipt">
                <div className="taw-receipt-head">
                  <div className="taw-receipt-brand">
                    TAKE A<br />
                    WOK
                  </div>
                  <div className="taw-receipt-meta">Your order</div>
                </div>

                {cart.length === 0 ? (
                  <div className="taw-receipt-empty">
                    Your Take A Wok tray is empty. Tap <strong>+</strong> on any dish in the menu to
                    fill your takeout bag!
                  </div>
                ) : (
                  <div className="taw-receipt-items">
                    {cart.map((it) => (
                      <div key={it.key} className="taw-receipt-row">
                        <img src={it.image} alt="" className="taw-receipt-thumb" />
                        <div style={{ minWidth: 0 }}>
                          <div className="taw-receipt-item-name">{it.name}</div>
                          {it.detail ? (
                            <div className="taw-receipt-item-sub">{it.detail}</div>
                          ) : null}
                        </div>
                        <div className="taw-receipt-stepper">
                          <button
                            type="button"
                            aria-label={`Remove one ${it.name}`}
                            onClick={() => onDecrement(it.key)}
                          >
                            −
                          </button>
                          <span>{it.qty}</span>
                          <button
                            type="button"
                            aria-label={`Add one ${it.name}`}
                            onClick={() => onIncrement(it.key)}
                          >
                            +
                          </button>
                        </div>
                        <div className="taw-receipt-line-price">₱{it.price * it.qty}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="taw-receipt-foot">
                  <span className="taw-receipt-count">
                    {totalQty} {totalQty === 1 ? "item" : "items"}
                  </span>
                  <span className="taw-receipt-total">₱{totalPhp.toLocaleString()}</span>
                </div>
              </div>
              <div className="taw-receipt-zig" aria-hidden="true" />
            </div>

            {/* RIGHT: "Where does it land?" Delivery / Pickup Form */}
            <form className="taw-checkout-col" onSubmit={handlePlaceOrder}>
              <h2 className="taw-checkout-heading">
                Where
                <br />
                does it
                <br />
                land?
              </h2>

              <div className="taw-mode-toggle" role="group" aria-label="Fulfillment method">
                <button
                  type="button"
                  className={cn("taw-mode-btn", mode === "delivery" && "active")}
                  onClick={() => setMode("delivery")}
                >
                  Bring it to me
                </button>
                <button
                  type="button"
                  className={cn("taw-mode-btn", mode === "pickup" && "active")}
                  onClick={() => setMode("pickup")}
                >
                  I will pick it up
                </button>
              </div>

              <div className="taw-form-field">
                <label className="taw-form-label" htmlFor="taw-order-name">
                  Name
                </label>
                <input
                  id="taw-order-name"
                  type="text"
                  className="taw-form-input"
                  placeholder="Your name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="taw-form-field">
                <label className="taw-form-label" htmlFor="taw-order-phone">
                  Phone
                </label>
                <input
                  id="taw-order-phone"
                  type="tel"
                  className="taw-form-input"
                  placeholder="0917 555 0192"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              {mode === "delivery" ? (
                <div className="taw-form-field">
                  <label className="taw-form-label" htmlFor="taw-order-address">
                    Address
                  </label>
                  <input
                    id="taw-order-address"
                    type="text"
                    className="taw-form-input"
                    placeholder="Street, Barangay, City"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                  />
                </div>
              ) : null}

              <button
                type="submit"
                className="taw-place-btn"
                disabled={cart.length === 0}
                data-place-order-btn
              >
                {cart.length === 0
                  ? "Add something first"
                  : `Place order, ₱${totalPhp.toLocaleString()}`}
              </button>
            </form>
          </div>
        ) : (
          /* STAGE 2 & 3: LIVE PACKING THEATER + CHECKBOX RECEIPT */
          <div className="taw-pack-grid">
            {/* LEFT: Animated Meal Box -> Lid Close -> Bag Drop -> Items In -> Fold -> Seal Stamp */}
            <div className="taw-pack-theater" aria-live="polite">
              {bagDropped ? (
                <div className={cn("taw-pack-bag-wrap", bagFolded && "folded")}>
                  {flyingBagImg ? (
                    <div className="taw-pack-bag-items-in">
                      <img
                        key={flyingBagImg.id}
                        src={flyingBagImg.src}
                        alt=""
                        className="taw-pack-bag-flying"
                      />
                    </div>
                  ) : null}

                  <div className="taw-kraft-bag">
                    <div className="taw-bag-flap" />
                    {sealStamped ? (
                      <div className="taw-seal-sticker">
                        <span className="taw-seal-ring">SEALED · TAW</span>
                        <span className="taw-seal-num">{orderNumber}</span>
                      </div>
                    ) : null}
                    <div className="taw-bag-logo" style={{ marginTop: sealStamped ? "42px" : "0" }}>
                      <div className="taw-bag-logo-main">
                        TAKE A<br />
                        WOK
                      </div>
                      <div className="taw-bag-logo-sub">FRESHLY SEALED</div>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className={cn("taw-pack-box", boxClosed && "closed")}>
                <div className="taw-box-interior">
                  {boxDishImages.map((src, i) => (
                    <img key={`${src}-${i}`} src={src} alt="" className="taw-box-dish-drop" />
                  ))}
                </div>
                <div className="taw-box-lid">
                  <div className="taw-box-lid-logo">TAKE A WOK</div>
                  <div className="taw-box-lid-tagline">STILL TOO HOT TO TOUCH</div>
                </div>
                <div className="taw-box-base">
                  <span className="taw-box-front-print">TAKE A WOK</span>
                  <span className="taw-box-front-print">TAKE A WOK</span>
                </div>
              </div>
            </div>

            {/* RIGHT: Kitchen Packing Receipt with Live Checkboxes */}
            <div className="taw-receipt-wrap">
              <div className="taw-receipt" style={{ transform: "rotate(-0.6deg)" }}>
                <div className="taw-receipt-head">
                  <div className="taw-receipt-brand">
                    TAKE A<br />
                    WOK
                  </div>
                  <div className="taw-receipt-meta">Order {orderNumber}</div>
                </div>

                <h2 className="taw-pack-title">
                  {phase === "packed" ? "All packed." : "Packing it now."}
                </h2>

                <div className="taw-pack-checklist">
                  {snapshotItems.map((item) => {
                    const isChecked = checkedKeys.includes(item.key);
                    return (
                      <div
                        key={item.key}
                        className={cn("taw-pack-check-row", isChecked && "checked")}
                      >
                        <span className="taw-pack-checkbox" aria-hidden="true">
                          {isChecked ? "✓" : ""}
                        </span>
                        <span>
                          {item.qty > 1 ? `${item.qty} × ` : ""}
                          {item.name}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="taw-receipt-foot">
                  <span className="taw-receipt-count">
                    {snapshotQty} {snapshotQty === 1 ? "item" : "items"}
                    {customerName.trim() ? ` · ${customerName.trim()}` : ""}
                  </span>
                  <span className="taw-receipt-total">₱{snapshotTotal.toLocaleString()}</span>
                </div>

                {phase === "packed" ? (
                  <>
                    <p className="taw-pack-demo-note">
                      This is a demo preview. No kitchen is connected yet, so nothing was sent or
                      charged.
                    </p>
                    <button
                      type="button"
                      className="taw-new-order-btn"
                      onClick={handleNewOrder}
                      data-new-order-btn
                    >
                      New order
                    </button>
                  </>
                ) : null}
              </div>
              <div
                className="taw-receipt-zig"
                style={{ transform: "rotate(-0.6deg)" }}
                aria-hidden="true"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
