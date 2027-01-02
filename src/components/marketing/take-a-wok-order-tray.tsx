/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Check,
  Clock,
  Flame,
  MapPin,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import {
  submitTrayOrderTicket,
  updatePortalTicketStatus,
  usePortalTicket,
  useTakeAWokAccess,
  type TawAccessSession,
  type TawOrderMode,
  type TawPortalOrderTicket,
} from "@/lib/auth/take-a-wok-access";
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

type TrayStage = "review" | "pending" | "stamping" | "approved" | "declined";

const MODE_OPTIONS: Array<{
  id: TawOrderMode;
  label: string;
  receiptBadge: string;
  icon: typeof Truck;
}> = [
  { id: "delivery", label: "Delivery", receiptBadge: "DELIVERY", icon: Truck },
  { id: "pickup", label: "Pick-Up", receiptBadge: "PICK-UP", icon: Store },
  { id: "dine-in", label: "Dine-In", receiptBadge: "DINE-IN", icon: UtensilsCrossed },
];

const PICKUP_TIME_PRESETS = ["ASAP (~15m)", "In 30m", "In 45m"] as const;

function formatReceiptTime(): string {
  try {
    return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } catch {
    return "Just now";
  }
}

function getModeLabel(mode: TawOrderMode): string {
  if (mode === "delivery") return "Delivery";
  if (mode === "pickup") return "Pick-Up";
  return "Dine-In";
}

function isColdDrink(entry: TawCartEntry): boolean {
  return (
    entry.categoryId === "drinks" ||
    /soda|slush|drink|gulaman|iced|berry/i.test(entry.name) ||
    /drinks/i.test(entry.detail)
  );
}

export function TakeAWokOrderTray({
  open,
  cart,
  onClose,
  onIncrement,
  onDecrement,
  onClearCart,
}: TakeAWokOrderTrayProps) {
  const session = useTakeAWokAccess();
  const [openCount, setOpenCount] = React.useState(0);
  const prevOpenRef = React.useRef(false);

  React.useEffect(() => {
    if (open && !prevOpenRef.current) {
      const id = window.requestAnimationFrame(() => setOpenCount((n) => n + 1));
      prevOpenRef.current = true;
      return () => window.cancelAnimationFrame(id);
    }
    if (!open) {
      prevOpenRef.current = false;
    }
  }, [open]);

  if (!open) return null;

  return (
    <TakeAWokOrderTrayInner
      key={`tray-${openCount}-${session?.identifier ?? "anon"}`}
      session={session}
      cart={cart}
      onClose={onClose}
      onIncrement={onIncrement}
      onDecrement={onDecrement}
      onClearCart={onClearCart}
    />
  );
}

interface InnerProps {
  session: TawAccessSession | null;
  cart: TawCartEntry[];
  onClose: () => void;
  onIncrement: (key: string) => void;
  onDecrement: (key: string) => void;
  onClearCart: () => void;
}

function TakeAWokOrderTrayInner({
  session,
  cart,
  onClose,
  onIncrement,
  onDecrement,
  onClearCart,
}: InnerProps) {
  const isSignedInCustomer = session?.role === "customer";
  const initialMode: TawOrderMode = session?.orderInfo?.orderMode ?? "delivery";
  const initialLocation = session?.orderInfo?.locationNote ?? "";
  const initialNote = session?.orderInfo?.kitchenNote ?? "";

  const [mode, setMode] = React.useState<TawOrderMode>(initialMode);
  const [customerName, setCustomerName] = React.useState(
    isSignedInCustomer ? session.displayName : ""
  );
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [deliveryAddress, setDeliveryAddress] = React.useState(
    initialMode === "delivery" ? initialLocation : ""
  );
  const [pickupTime, setPickupTime] = React.useState<string>(PICKUP_TIME_PRESETS[0]);
  const [tableNumber, setTableNumber] = React.useState(
    initialMode === "dine-in" ? initialLocation : ""
  );
  const [kitchenNote, setKitchenNote] = React.useState(initialNote);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Tactile animation pulses
  const [modeFlipKey, setModeFlipKey] = React.useState(0);
  const [inkPulseKey, setInkPulseKey] = React.useState(0);
  const [steamBoostKey, setSteamBoostKey] = React.useState(0);

  // Approval state machine & live /portal ticket link
  const [stage, setStage] = React.useState<TrayStage>("review");
  const [activeTicketId, setActiveTicketId] = React.useState<string | null>(null);
  const [draftOrderCode] = React.useState(() => `TAW-${500 + Math.floor(Math.random() * 489)}`);
  const [submittedAt, setSubmittedAt] = React.useState<string>(() => formatReceiptTime());
  const [snapshotItems, setSnapshotItems] = React.useState<TawCartEntry[]>([]);
  const [snapshotTotal, setSnapshotTotal] = React.useState(0);
  const [snapshotSavings, setSnapshotSavings] = React.useState(0);
  const [snapshotQty, setSnapshotQty] = React.useState(0);
  const [stampTriggeredForId, setStampTriggeredForId] = React.useState<string | null>(null);
  const [recoilActive, setRecoilActive] = React.useState(false);

  const timersRef = React.useRef<number[]>([]);
  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  React.useEffect(() => () => clearTimers(), [clearTimers]);

  // Body scroll lock & Escape close
  React.useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const liveTicket = usePortalTicket(activeTicketId);

  // Trigger dramatic wax-seal descent whenever linked /portal ticket is approved or declined
  React.useEffect(() => {
    if (!liveTicket || !activeTicketId) return;
    if (stage === "review") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (
      (liveTicket.status === "firing" ||
        liveTicket.status === "ready" ||
        liveTicket.status === "completed") &&
      stampTriggeredForId !== `${liveTicket.id}-approved`
    ) {
      const id = window.requestAnimationFrame(() => {
        setStampTriggeredForId(`${liveTicket.id}-approved`);
        if (reducedMotion) {
          setStage("approved");
          return;
        }
        setStage("stamping");
        const t1 = window.setTimeout(() => {
          setStage("approved");
          setRecoilActive(true);
          try {
            navigator.vibrate?.(25);
          } catch {
            // Ignore devices without vibration API
          }
          const t2 = window.setTimeout(() => setRecoilActive(false), 360);
          timersRef.current.push(t2);
        }, 680);
        timersRef.current.push(t1);
      });
      return () => window.cancelAnimationFrame(id);
    }

    if (liveTicket.status === "declined" && stampTriggeredForId !== `${liveTicket.id}-declined`) {
      const id = window.requestAnimationFrame(() => {
        setStampTriggeredForId(`${liveTicket.id}-declined`);
        clearTimers();
        setStage("declined");
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [liveTicket, activeTicketId, stage, stampTriggeredForId, clearTimers]);

  const totalQty = React.useMemo(() => cart.reduce((s, it) => s + it.qty, 0), [cart]);
  const totalPhp = React.useMemo(() => cart.reduce((s, it) => s + it.price * it.qty, 0), [cart]);
  const feastSavingsPhp = React.useMemo(
    () => cart.reduce((sum, it) => (/feast/i.test(it.name) ? sum + 25 * it.qty : sum), 0),
    [cart]
  );

  const isReview = stage === "review";
  const receiptItems = isReview ? cart : snapshotItems;
  const receiptTotal = isReview ? totalPhp : snapshotTotal;
  const receiptSavings = isReview ? feastSavingsPhp : snapshotSavings;
  const receiptQty = isReview ? totalQty : snapshotQty;
  const receiptOrderId = activeTicketId ?? draftOrderCode;
  const hasColdDrink = receiptItems.some(isColdDrink);
  const activeModeMeta = MODE_OPTIONS.find((m) => m.id === mode) ?? {
    id: "delivery" as const,
    label: "Delivery",
    receiptBadge: "DELIVERY",
    icon: Truck,
  };

  const destinationSummary = React.useMemo(() => {
    if (mode === "delivery") return deliveryAddress.trim() || "Add street & landmark";
    if (mode === "pickup") return `Pick-Up · ${pickupTime}`;
    return tableNumber.trim() || "Add table number";
  }, [mode, deliveryAddress, pickupTime, tableNumber]);

  const handleModeSwitch = (nextMode: TawOrderMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setFormError(null);
    setModeFlipKey((k) => k + 1);
    setInkPulseKey((k) => k + 1);
  };

  const bumpInkPulse = () => {
    setInkPulseKey((k) => k + 1);
    if (formError) setFormError(null);
  };

  const handleQtyIncrement = (key: string) => {
    onIncrement(key);
    setSteamBoostKey((k) => k + 1);
    setInkPulseKey((k) => k + 1);
  };

  const handleQtyDecrement = (key: string) => {
    onDecrement(key);
    setInkPulseKey((k) => k + 1);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setFormError("Add at least one dish to your tray first.");
      return;
    }
    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();
    if (cleanName.length < 2) {
      setFormError("Please enter your name so the kitchen knows whose ticket this is.");
      return;
    }
    if (mode !== "dine-in" && cleanPhone.length < 7) {
      setFormError("Please enter a phone number for order approval & ready updates.");
      return;
    }
    if (mode === "delivery" && deliveryAddress.trim().length < 5) {
      setFormError("Please enter your delivery location or nearest landmark.");
      return;
    }
    if (mode === "dine-in" && tableNumber.trim().length < 1) {
      setFormError("Please enter your table number (e.g., Table 4).");
      return;
    }

    setFormError(null);
    clearTimers();
    const orderId = draftOrderCode;
    const nowLabel = formatReceiptTime();
    const locationNote =
      mode === "delivery"
        ? deliveryAddress.trim()
        : mode === "pickup"
          ? `Pickup · ${pickupTime}`
          : tableNumber.trim();

    const itemsSummary = cart
      .map((item) => (item.qty > 1 ? `${item.qty}x ${item.name}` : item.name))
      .join(" + ");

    const ticket: TawPortalOrderTicket = {
      id: orderId,
      customerName: cleanName,
      orderMode: mode,
      locationNote,
      itemsSummary,
      totalPhp,
      isFeastBundle: feastSavingsPhp > 0,
      status: "new",
      createdAtLabel: "Just now",
      phone: cleanPhone || undefined,
      kitchenNote: kitchenNote.trim() || undefined,
      savingsPhp: feastSavingsPhp > 0 ? feastSavingsPhp : undefined,
      itemCount: totalQty,
    };

    submitTrayOrderTicket(ticket);
    setSubmittedAt(nowLabel);
    setSnapshotItems(cart.map((it) => ({ ...it })));
    setSnapshotTotal(totalPhp);
    setSnapshotSavings(feastSavingsPhp);
    setSnapshotQty(totalQty);
    setActiveTicketId(orderId);
    setStampTriggeredForId(null);
    setStage("pending");
  };

  const handleSimulateApprove = () => {
    if (!activeTicketId) return;
    updatePortalTicketStatus(activeTicketId, "firing", {
      approvedBy: "Chef Marco",
      approvedAtLabel: formatReceiptTime(),
    });
  };

  const handleSimulateDecline = () => {
    if (!activeTicketId) return;
    updatePortalTicketStatus(activeTicketId, "declined", {
      declineReason: "Honey Soy Wings just sold out — swap flavor or adjust order.",
    });
  };

  const handleEditAndResubmit = () => {
    clearTimers();
    setActiveTicketId(null);
    setStampTriggeredForId(null);
    setStage("review");
    setInkPulseKey((k) => k + 1);
  };

  const handleStartNewOrder = () => {
    clearTimers();
    onClearCart();
    setActiveTicketId(null);
    setStampTriggeredForId(null);
    setStage("review");
    onClose();
  };

  const handlePrintReceipt = () => {
    try {
      window.print();
    } catch {
      // Ignore print errors in headless environments
    }
  };

  const trackerStage =
    liveTicket?.status === "ready" || liveTicket?.status === "completed"
      ? 4
      : stage === "approved"
        ? 3
        : stage === "stamping"
          ? 2
          : stage === "pending"
            ? 1
            : 0;

  return (
    <div
      className="taw-imp-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="TAKE A WOK Imperial Order Tray and Approval Pass"
      data-tray-phase={stage}
      data-tray-mode={mode}
    >
      {/* Dimmed Lantern Lane + Emerald Marble Counter Stage */}
      <div className="taw-imp-backdrop-lane" aria-hidden="true" />
      <div className="taw-imp-backdrop-marble" aria-hidden="true" />
      <div className="taw-imp-vignette" aria-hidden="true" />

      {/* Top Sticky Control Bar */}
      <div className="taw-imp-topbar">
        <button type="button" className="taw-imp-back-btn" onClick={onClose}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Menu</span>
        </button>

        <div className="taw-imp-top-status" aria-live="polite">
          <span
            className={cn(
              "taw-imp-top-dot",
              stage === "pending" && "is-amber",
              stage === "declined" && "is-warn"
            )}
          />
          <span>
            {stage === "review" && "Imperial Wok Pass · Ready to Dispatch"}
            {stage === "pending" && `Awaiting Kitchen Approval · #${receiptOrderId}`}
            {stage === "stamping" && `Chef Signing #${receiptOrderId} at 420°C...`}
            {stage === "approved" && `Approved & Firing · #${receiptOrderId}`}
            {stage === "declined" && `Action Needed · #${receiptOrderId}`}
          </span>
        </div>
      </div>

      {/* Main 3-Zone Emerald Marble Stage */}
      <div className="taw-imp-stage">
        <div className="taw-imp-grid">
          {/* LEFT ZONE: Photorealistic Lacquer Bento + Active Steam/Mist + Dish Chips */}
          <aside className="taw-imp-counter-col" aria-label="Order presentation">
            <div className={cn("taw-imp-bento-frame", stage === "approved" && "is-sealed")}>
              <img
                src="/menu-assets/tray-lacquer-bento.webp"
                alt="Take A Wok matte-black and 24K gold lacquer bento, insulated carrier bag, steaming Yang Chao, and chilled strawberry soda on dark emerald marble"
                className="taw-imp-bento-img"
              />

              {/* Subtle animated wok steam wisps */}
              <div
                key={`steam-${steamBoostKey}`}
                className={cn("taw-imp-steam-layer", steamBoostKey > 0 && "is-boosted")}
                aria-hidden="true"
              >
                <span className="taw-imp-steam s1" />
                <span className="taw-imp-steam s2" />
                <span className="taw-imp-steam s3" />
              </div>

              {/* Chilled frost mist shimmer when drinks are in tray */}
              {hasColdDrink ? (
                <div className="taw-imp-frost-layer" aria-hidden="true">
                  <span className="taw-imp-frost f1" />
                  <span className="taw-imp-frost f2" />
                </div>
              ) : null}

              {/* Golden halo pulse when user clicks + */}
              {steamBoostKey > 0 ? (
                <div key={`halo-${steamBoostKey}`} className="taw-imp-halo" aria-hidden="true" />
              ) : null}

              {/* Frame 06 Sealed Medallion */}
              {stage === "approved" ? (
                <div className="taw-imp-sealed-medallion" data-sealed-badge>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>SEALED · #{receiptOrderId}</span>
                </div>
              ) : (
                <div className="taw-imp-counter-badge">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {receiptQty} {receiptQty === 1 ? "Dish" : "Dishes"} · 420°C Pass
                  </span>
                </div>
              )}
            </div>

            {/* Active Dish Preview Strip (up to 3 items from cart/snapshot) */}
            {receiptItems.length > 0 ? (
              <div className="taw-imp-dish-chips">
                {receiptItems.slice(0, 3).map((item) => {
                  const cold = isColdDrink(item);
                  return (
                    <div key={item.key} className="taw-imp-dish-chip">
                      <img src={item.image} alt={item.name} />
                      <div className="taw-imp-dish-chip-copy">
                        <strong>
                          {item.qty > 1 ? `${item.qty}× ` : ""}
                          {item.name}
                        </strong>
                        <span>
                          {stage === "approved"
                            ? cold
                              ? "Chilled Mist · Cold Sleeve"
                              : "Firing Hot · 420°C Steam"
                            : cold
                              ? "Chilled Beverage"
                              : `₱${item.price * item.qty} · Ready to Fire`}
                        </span>
                      </div>
                    </div>
                  );
                })}
                {receiptItems.length > 3 ? (
                  <div className="taw-imp-dish-more">
                    +{receiptItems.length - 3} more{" "}
                    {receiptItems.length - 3 === 1 ? "item" : "items"} on receipt
                  </div>
                ) : null}
              </div>
            ) : null}
          </aside>

          {/* CENTER ZONE: Imperial Cotton-Parchment Receipt with Hammered-Brass Scroll Roller */}
          <section
            className={cn(
              "taw-imp-receipt-col",
              recoilActive && "is-recoiling",
              stage === "pending" && "is-spotlight"
            )}
            aria-label="Live order receipt"
          >
            {/* Hammered Brushed-Brass Scroll Roller */}
            <div className="taw-imp-brass-roller" aria-hidden="true">
              <span className="taw-imp-rivet left" />
              <span className="taw-imp-rivet right" />
            </div>

            <div className="taw-imp-parchment">
              {/* Perforated tear edge header */}
              <div className="taw-imp-perforation" aria-hidden="true" />

              {/* Receipt Crest + Meta + Embossed 3D Mode Badge */}
              <header className="taw-imp-r-head">
                <div className="taw-imp-r-brand-wrap">
                  <img
                    src="/brand/take-a-wok-crest.png"
                    alt="TAKE A WOK"
                    className="taw-imp-r-crest"
                  />
                  <div>
                    <div className="taw-imp-r-brand">TAKE A WOK</div>
                    <div className="taw-imp-r-meta">
                      ORDER #{receiptOrderId} · {submittedAt}
                    </div>
                  </div>
                </div>

                <span
                  key={`mode-${modeFlipKey}`}
                  className={cn("taw-imp-mode-seal", modeFlipKey > 0 && "is-flipping")}
                  data-receipt-mode-badge
                >
                  {activeModeMeta.receiptBadge}
                </span>
              </header>

              {/* Itemized Food Rows */}
              {receiptItems.length === 0 ? (
                <div className="taw-imp-empty">
                  <p>Your Imperial Wok tray is empty.</p>
                  <span>
                    Close this pass and tap + on any dish in Lantern Lane or the 3D Feast Builder.
                  </span>
                </div>
              ) : (
                <div className="taw-imp-r-items">
                  {receiptItems.map((item, idx) => (
                    <div
                      key={item.key}
                      className="taw-imp-r-row"
                      style={{ animationDelay: `${Math.min(idx * 45, 220)}ms` }}
                    >
                      <img src={item.image} alt="" className="taw-imp-r-thumb" />
                      <div className="taw-imp-r-item-info">
                        <strong>{item.name}</strong>
                        {item.detail ? <span>{item.detail}</span> : null}
                      </div>

                      {isReview ? (
                        <div className="taw-imp-stepper">
                          <button
                            type="button"
                            aria-label={`Remove one ${item.name}`}
                            onClick={() => handleQtyDecrement(item.key)}
                          >
                            −
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            aria-label={`Add one ${item.name}`}
                            onClick={() => handleQtyIncrement(item.key)}
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <span className="taw-imp-r-qty">×{item.qty}</span>
                      )}

                      <span className="taw-imp-r-price">
                        ₱{(item.price * item.qty).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Automatic 3-Feast Savings Row */}
              {receiptSavings > 0 ? (
                <div className="taw-imp-savings-row">
                  <span>3-Feast Bundle Savings</span>
                  <strong>−₱{receiptSavings.toLocaleString()}</strong>
                </div>
              ) : null}

              {/* Framed Gold-Hairline Customer & Dispatch Block (Live Synced) */}
              <div
                key={`ink-${inkPulseKey}`}
                className={cn(
                  "taw-imp-dispatch-box",
                  inkPulseKey > 0 && "is-ink-pulsing",
                  (stage === "stamping" || stage === "approved" || stage === "declined") &&
                    "has-seal-clearance"
                )}
                data-receipt-dispatch
              >
                <div className="taw-imp-dispatch-title">Customer &amp; Dispatch Details</div>
                <dl className="taw-imp-dispatch-grid">
                  <dt>Name</dt>
                  <dd data-receipt-name>{customerName.trim() || "—"}</dd>
                  <dt>Phone</dt>
                  <dd data-receipt-phone>
                    {customerPhone.trim() || (mode === "dine-in" ? "Optional (Dine-In)" : "—")}
                  </dd>
                  <dt>Mode</dt>
                  <dd data-receipt-mode>
                    {getModeLabel(mode)}
                    {mode === "delivery" ? " (Est. 15 mins)" : ""}
                  </dd>
                  <dt>
                    {mode === "dine-in" ? "Table" : mode === "pickup" ? "Schedule" : "Location"}
                  </dt>
                  <dd data-receipt-location>{destinationSummary}</dd>
                  {kitchenNote.trim() ? (
                    <>
                      <dt>Note</dt>
                      <dd>{kitchenNote.trim()}</dd>
                    </>
                  ) : null}
                </dl>
              </div>

              {/* Total + Dedicated Seal Bay (Zero Overlap with Price or Details!) */}
              <div className="taw-imp-r-footer">
                <div className="taw-imp-total-block">
                  <div className="taw-imp-total-row">
                    <span>
                      TOTAL ({receiptQty} {receiptQty === 1 ? "item" : "items"})
                    </span>
                    <strong data-receipt-total>₱{receiptTotal.toLocaleString()}</strong>
                  </div>

                  {stage === "review" ? (
                    <div className="taw-imp-status-pill is-ready">READY TO SEND</div>
                  ) : null}
                  {stage === "pending" ? (
                    <div className="taw-imp-status-pill is-pending">
                      <span className="taw-imp-pulse-ember" aria-hidden="true" />
                      PENDING KITCHEN REVIEW
                    </div>
                  ) : null}
                  {stage === "stamping" ? (
                    <div className="taw-imp-status-pill is-pending">SIGNING AT 420°C PASS...</div>
                  ) : null}
                  {stage === "approved" ? (
                    <div className="taw-imp-approved-meta" data-receipt-approved-meta>
                      <strong>
                        APPROVED BY {(liveTicket?.approvedBy ?? "CHEF MARCO").toUpperCase()}
                      </strong>
                      <span>
                        Wok Station #2 · {liveTicket?.approvedAtLabel ?? submittedAt} · Est. 12–15
                        mins
                      </span>
                    </div>
                  ) : null}
                  {stage === "declined" ? (
                    <div className="taw-imp-declined-meta" data-receipt-declined-meta>
                      <strong>KITCHEN NOTE:</strong>{" "}
                      {liveTicket?.declineReason ??
                        "Please confirm your item selection or location."}
                    </div>
                  ) : null}
                </div>

                {/* Dedicated Wax Seal Bay (Never overlaps TOTAL or dispatch text) */}
                {stage === "stamping" || stage === "approved" || stage === "declined" ? (
                  <div className="taw-imp-seal-bay" aria-live="polite">
                    {stage === "stamping" ? (
                      <>
                        <div className="taw-imp-molten-pool" aria-hidden="true" />
                        <div className="taw-imp-signet-rig" aria-hidden="true">
                          <div className="taw-imp-signet-handle" />
                          <div className="taw-imp-signet-collar" />
                          <div className="taw-imp-signet-head">
                            <img src="/brand/take-a-wok-crest.png" alt="" />
                          </div>
                        </div>
                      </>
                    ) : null}

                    {stage === "approved" ? (
                      <>
                        <div className="taw-imp-shockwave" aria-hidden="true" />
                        <div className="taw-imp-wax-seal" data-wax-seal="approved">
                          <img src="/brand/take-a-wok-crest.png" alt="" />
                          <span className="taw-imp-wax-main">APPROVED</span>
                          <span className="taw-imp-wax-sub">WOK FIRING 420°C</span>
                          <i className="taw-imp-wax-sheen" aria-hidden="true" />
                        </div>
                      </>
                    ) : null}

                    {stage === "declined" ? (
                      <div className="taw-imp-wax-seal is-amber" data-wax-seal="declined">
                        <AlertTriangle className="h-5 w-5 text-[#ffe6a8]" aria-hidden="true" />
                        <span className="taw-imp-wax-main">NEEDS</span>
                        <span className="taw-imp-wax-sub">ATTENTION</span>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {/* Serrated parchment tear bottom */}
              <div className="taw-imp-zig" aria-hidden="true" />
            </div>
          </section>

          {/* RIGHT ZONE: Order Details Form (Frame 02) / Live Kitchen Beacon (Frame 03) / Tracker (Frame 06) */}
          <aside className="taw-imp-console-col">
            {stage === "review" ? (
              <form className="taw-imp-console" onSubmit={handleSubmitOrder} noValidate>
                <div className="taw-imp-console-head">
                  <h2>ORDER DETAILS</h2>
                  {isSignedInCustomer ? (
                    <span className="taw-imp-sync-pill">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Synced from {session.displayName}
                    </span>
                  ) : null}
                </div>

                {/* 3-Way Segmented Mode Toggle */}
                <div className="taw-imp-mode-tabs" role="group" aria-label="Order fulfillment mode">
                  {MODE_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = mode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-mode-btn={opt.id}
                        aria-pressed={active}
                        className={cn("taw-imp-mode-tab", active && "is-active")}
                        onClick={() => handleModeSwitch(opt.id)}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="taw-imp-field">
                  <label htmlFor="taw-imp-name">Full Name</label>
                  <input
                    id="taw-imp-name"
                    type="text"
                    placeholder="Mark Galicia"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      bumpInkPulse();
                    }}
                    autoComplete="name"
                  />
                </div>

                <div className="taw-imp-field">
                  <label htmlFor="taw-imp-phone">
                    Phone Number {mode === "dine-in" ? <em>(optional)</em> : null}
                  </label>
                  <input
                    id="taw-imp-phone"
                    type="tel"
                    placeholder="0917 555 0192"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      bumpInkPulse();
                    }}
                    autoComplete="tel"
                  />
                </div>

                {mode === "delivery" ? (
                  <div className="taw-imp-field">
                    <label htmlFor="taw-imp-address">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      Delivery Location / Landmark
                    </label>
                    <input
                      id="taw-imp-address"
                      type="text"
                      placeholder="148 Aurora Blvd, San Juan"
                      value={deliveryAddress}
                      onChange={(e) => {
                        setDeliveryAddress(e.target.value);
                        bumpInkPulse();
                      }}
                      autoComplete="street-address"
                    />
                  </div>
                ) : null}

                {mode === "pickup" ? (
                  <div className="taw-imp-field">
                    <label>
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Pickup Time
                    </label>
                    <div className="taw-imp-pickup-pills" role="group" aria-label="Pickup time">
                      {PICKUP_TIME_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className={cn(
                            "taw-imp-pickup-pill",
                            pickupTime === preset && "is-active"
                          )}
                          onClick={() => {
                            setPickupTime(preset);
                            bumpInkPulse();
                          }}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {mode === "dine-in" ? (
                  <div className="taw-imp-field">
                    <label htmlFor="taw-imp-table">
                      <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
                      Table Number
                    </label>
                    <input
                      id="taw-imp-table"
                      type="text"
                      placeholder="e.g., Table 4"
                      value={tableNumber}
                      onChange={(e) => {
                        setTableNumber(e.target.value);
                        bumpInkPulse();
                      }}
                    />
                  </div>
                ) : null}

                <div className="taw-imp-field">
                  <label htmlFor="taw-imp-note">
                    Kitchen Note <em>(optional)</em>
                  </label>
                  <input
                    id="taw-imp-note"
                    type="text"
                    placeholder="Extra chili oil, no scallions..."
                    value={kitchenNote}
                    onChange={(e) => {
                      setKitchenNote(e.target.value);
                      bumpInkPulse();
                    }}
                  />
                </div>

                {formError ? (
                  <div className="taw-imp-error" role="alert">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                ) : null}

                <button
                  type="submit"
                  className="taw-imp-submit-btn"
                  disabled={cart.length === 0}
                  data-place-order-btn
                >
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {cart.length === 0
                      ? "Add a dish first"
                      : `Send to Wok Kitchen · ₱${totalPhp.toLocaleString()}`}
                  </span>
                </button>
              </form>
            ) : null}

            {/* Frame 03: Live Kitchen Link Beacon */}
            {stage === "pending" || stage === "stamping" ? (
              <div className="taw-imp-console taw-imp-beacon" aria-live="polite">
                <div className="taw-imp-console-head">
                  <h2>LIVE KITCHEN LINK</h2>
                  <span className="taw-imp-ticket-chip">#{receiptOrderId}</span>
                </div>

                <div className="taw-imp-flame-ring-wrap">
                  <div className="taw-imp-flame-ring">
                    <div className="taw-imp-bell-wrap" aria-hidden="true">
                      <span className="taw-imp-bell-wave w1" />
                      <span className="taw-imp-bell-wave w2" />
                      <Bell className="h-6 w-6 text-[#FFE29C]" />
                    </div>
                    <strong>{stage === "stamping" ? "CHEF APPROVED!" : "SENT TO KITCHEN"}</strong>
                    <span>
                      {stage === "stamping" ? "Stamping 420°C wax seal..." : "Awaiting Approval"}
                    </span>
                  </div>
                </div>

                <p className="taw-imp-beacon-note">
                  Ticket <strong>#{receiptOrderId}</strong> is now live inside the Staff &amp; Owner{" "}
                  <strong>/portal</strong> queue. Approve or flag it there in real time—or preview
                  both outcomes below:
                </p>

                {stage === "pending" ? (
                  <div className="taw-imp-sim-actions">
                    <button
                      type="button"
                      className="taw-imp-sim-approve"
                      data-simulate-approve
                      onClick={handleSimulateApprove}
                    >
                      <Flame className="h-4 w-4" aria-hidden="true" />
                      <span>Simulate Chef Approval</span>
                    </button>
                    <button
                      type="button"
                      className="taw-imp-sim-decline"
                      data-simulate-decline
                      onClick={handleSimulateDecline}
                    >
                      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                      <span>Simulate Needs Attention</span>
                    </button>
                    <button
                      type="button"
                      className="taw-imp-sim-cancel"
                      onClick={handleEditAndResubmit}
                    >
                      Cancel / Edit Order Info
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Frame 06: Approved Live Tracker Console */}
            {stage === "approved" ? (
              <div className="taw-imp-console taw-imp-live-pass" aria-live="polite">
                <div className="taw-imp-console-head">
                  <h2>ORDER APPROVED</h2>
                  <span className="taw-imp-ticket-chip is-gold">420°C LIVE</span>
                </div>

                <div className="taw-imp-tracker" role="list" aria-label="Order approval progress">
                  {[
                    { idx: 1, title: "Sent to Pass", sub: submittedAt },
                    {
                      idx: 2,
                      title: "Kitchen Approved",
                      sub: liveTicket?.approvedBy ?? "Chef Marco",
                    },
                    {
                      idx: 3,
                      title: "Wok Firing",
                      sub: trackerStage >= 4 ? "Finished" : "Est. 12–15 mins",
                    },
                    {
                      idx: 4,
                      title: mode === "delivery" ? "Ready / Dispatch" : "Ready for Claim",
                      sub:
                        trackerStage >= 4
                          ? "Ready now!"
                          : mode === "dine-in"
                            ? tableNumber
                            : mode === "pickup"
                              ? pickupTime
                              : "Rider standby",
                    },
                  ].map((step) => {
                    const done = trackerStage > step.idx || (step.idx === 4 && trackerStage >= 4);
                    const live = trackerStage === step.idx && step.idx < 4;
                    return (
                      <div
                        key={step.idx}
                        role="listitem"
                        className={cn("taw-imp-t-step", done && "is-done", live && "is-live")}
                      >
                        <div className="taw-imp-t-dot">
                          {done ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : live ? (
                            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            step.idx
                          )}
                        </div>
                        <div className="taw-imp-t-copy">
                          <strong>{step.title}</strong>
                          <span>{step.sub}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="taw-imp-demo-disclaimer">
                  Preview connected locally to <strong>/portal</strong> (no payment charged yet).
                </p>

                <div className="taw-imp-final-actions">
                  <button type="button" className="taw-imp-btn-gold" onClick={handlePrintReceipt}>
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Save / Print Receipt</span>
                  </button>
                  <button
                    type="button"
                    className="taw-imp-btn-dark"
                    data-new-order-btn
                    onClick={handleStartNewOrder}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Start New Order</span>
                  </button>
                </div>
              </div>
            ) : null}

            {/* Alternate Declined / Needs Confirmation Console */}
            {stage === "declined" ? (
              <div className="taw-imp-console taw-imp-declined-console" aria-live="polite">
                <div className="taw-imp-console-head">
                  <h2>NEEDS CONFIRMATION</h2>
                  <span className="taw-imp-ticket-chip is-warn">#{receiptOrderId}</span>
                </div>

                <div className="taw-imp-declined-card">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-[#ffb85c]" aria-hidden="true" />
                  <div>
                    <strong>Kitchen flagged this ticket</strong>
                    <p>
                      {liveTicket?.declineReason ??
                        "One item or detail needs quick confirmation before firing."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="taw-imp-submit-btn"
                  data-edit-resubmit-btn
                  onClick={handleEditAndResubmit}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Edit &amp; Resubmit Order</span>
                </button>
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
