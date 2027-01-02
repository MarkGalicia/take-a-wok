/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Crown,
  Eye,
  EyeOff,
  Flame,
  IdCard,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  Utensils,
  X,
} from "lucide-react";
import {
  continueAsGuestSession,
  registerCustomerAccount,
  signInCustomerAccount,
  signInRoleById,
  TAW_STAFF_PRESETS,
  updateCustomerOrderInfo,
  useTakeAWokAccess,
  type TawOrderMode,
} from "@/lib/auth/take-a-wok-access";
import { cn } from "@/lib/utils/cn";
import "./take-a-wok-signin-modal.css";

export type SignInTabRole = "customer" | "employee" | "admin";

export interface TakeAWokSignInModalProps {
  open: boolean;
  mode?: "overlay" | "page";
  initialTab?: SignInTabRole;
  initialCustomerMode?: "signin" | "signup";
  onClose?: () => void;
}

function BrassCornerFiligree({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  return (
    <svg viewBox="0 0 36 36" className={cn("taw-auth-corner", pos)} fill="none" aria-hidden="true">
      <path
        d="M2 2h30v3.5H5.5V32H2V2Zm7.5 7.5h17v3H12.5V26.5h-3v-17Zm7.5 7.5h8v2.5h-5.5V25H17v-8Z"
        fill="#E8BE66"
        fillOpacity="0.88"
      />
    </svg>
  );
}

function ScallopPlaqueBg() {
  return (
    <svg
      viewBox="0 0 220 44"
      preserveAspectRatio="none"
      className="taw-auth-scallop"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="tawAuthPlaqueStroke"
          x1="0"
          y1="0"
          x2="220"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#B88128" />
          <stop offset="32%" stopColor="#F6D586" />
          <stop offset="50%" stopColor="#FFF6D6" />
          <stop offset="72%" stopColor="#E4B358" />
          <stop offset="100%" stopColor="#9A681B" />
        </linearGradient>
        <linearGradient
          id="tawAuthPlaqueFill"
          x1="0"
          y1="0"
          x2="0"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="rgba(82, 44, 18, 0.92)" />
          <stop offset="55%" stopColor="rgba(28, 15, 8, 0.97)" />
          <stop offset="100%" stopColor="rgba(56, 26, 10, 0.94)" />
        </linearGradient>
      </defs>
      <path
        d="M13 2H207C207 8.5 211.5 13 218 13V31C211.5 31 207 35.5 207 42H13C13 35.5 8.5 31 2 31V13C8.5 13 13 8.5 13 2Z"
        fill="url(#tawAuthPlaqueFill)"
        stroke="url(#tawAuthPlaqueStroke)"
        strokeWidth="2"
      />
      <path
        d="M16.5 5.5H203.5C204 10.5 208 14.5 214.5 15V29C208 29.5 204 33.5 203.5 38.5H16.5C16 33.5 12 29.5 5.5 29V15C12 14.5 16 10.5 16.5 5.5Z"
        stroke="rgba(255, 235, 176, 0.42)"
        strokeWidth="0.9"
      />
    </svg>
  );
}

export function TakeAWokSignInModal(props: TakeAWokSignInModalProps) {
  if (!props.open) return null;
  const resetKey = `${props.mode ?? "overlay"}-${props.initialTab ?? "customer"}-${props.initialCustomerMode ?? "signin"}`;
  return <TakeAWokSignInModalInner key={resetKey} {...props} />;
}

function TakeAWokSignInModalInner({
  mode = "overlay",
  initialTab = "customer",
  initialCustomerMode = "signin",
  onClose,
}: TakeAWokSignInModalProps) {
  const router = useRouter();
  const existingSession = useTakeAWokAccess();

  const [roleTab, setRoleTab] = React.useState<SignInTabRole>(initialTab);
  const [customerMode, setCustomerMode] = React.useState<"signin" | "signup">(initialCustomerMode);
  const [step, setStep] = React.useState<1 | 2>(1);

  const [identifier, setIdentifier] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [showDemoIds, setShowDemoIds] = React.useState(false);

  const [orderMode, setOrderMode] = React.useState<TawOrderMode>(() =>
    existingSession?.role === "customer" ? existingSession.orderInfo.orderMode : "pickup"
  );
  const [locationNote, setLocationNote] = React.useState(() =>
    existingSession?.role === "customer" ? existingSession.orderInfo.locationNote : ""
  );
  const [kitchenNote, setKitchenNote] = React.useState(() =>
    existingSession?.role === "customer" ? existingSession.orderInfo.kitchenNote : ""
  );
  const [recoveryCode, setRecoveryCode] = React.useState<string | null>(null);
  const [signedInName, setSignedInName] = React.useState<string>("");

  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [shakeTick, setShakeTick] = React.useState(0);

  React.useEffect(() => {
    if (mode !== "overlay") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [mode, onClose]);

  const triggerError = (msg: string, nameSuggestions: string[] = []) => {
    setErrorMsg(msg);
    setSuggestions(nameSuggestions);
    setShakeTick((n) => n + 1);
  };

  const handleRoleChange = (nextRole: SignInTabRole) => {
    setRoleTab(nextRole);
    setStep(1);
    setErrorMsg(null);
    setSuggestions([]);
    setIdentifier("");
    setPassword("");
    setShowDemoIds(false);
  };

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuggestions([]);
    setSubmitting(true);

    try {
      if (roleTab === "customer") {
        const res =
          customerMode === "signup"
            ? await registerCustomerAccount(identifier, password)
            : await signInCustomerAccount(identifier, password);

        if (!res.ok || !res.session) {
          triggerError(res.error ?? "Could not sign in.", res.suggestions);
          return;
        }

        setSignedInName(res.session.displayName);
        setRecoveryCode(res.isNewAccount ? (res.session.recoveryCode ?? null) : null);
        setOrderMode(res.session.orderInfo.orderMode);
        setLocationNote(res.session.orderInfo.locationNote);
        setKitchenNote(res.session.orderInfo.kitchenNote);
        setStep(2);
        return;
      }

      const staffRes = await signInRoleById(roleTab, identifier, password);
      if (!staffRes.ok || !staffRes.session) {
        triggerError(staffRes.error ?? "Invalid ID or password.");
        return;
      }

      onClose?.();
      router.push("/portal");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStep2Complete = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerOrderInfo({
      orderMode,
      locationNote,
      kitchenNote,
    });
    if (mode === "overlay") {
      onClose?.();
      const menuEl = document.getElementById("menuBoard");
      if (menuEl) {
        menuEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      router.push("/#menuBoard");
    }
  };

  const handleGuestContinue = () => {
    continueAsGuestSession();
    if (mode === "overlay") {
      onClose?.();
      const menuEl = document.getElementById("menuBoard");
      if (menuEl) {
        menuEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      router.push("/#menuBoard");
    }
  };

  const handleFillDemo = (id: string, demoPass: string) => {
    setIdentifier(id);
    setPassword(demoPass);
    setErrorMsg(null);
  };

  const isOverlay = mode === "overlay";
  const activePresets = TAW_STAFF_PRESETS.filter((p) => p.role === roleTab);

  return (
    <div
      className={cn("taw-auth-backdrop", isOverlay ? "is-overlay" : "is-page")}
      role={isOverlay ? "dialog" : undefined}
      aria-modal={isOverlay ? true : undefined}
      aria-label="Take A Wok Sign In Sanctuary"
      onClick={(e) => {
        if (isOverlay && e.target === e.currentTarget) onClose?.();
      }}
    >
      {!isOverlay ? (
        <img
          src="/menu-assets/lantern-lane/lane.webp"
          alt=""
          aria-hidden="true"
          className="taw-auth-page-bg"
        />
      ) : null}

      <div className="taw-auth-modal" data-signin-modal>
        <BrassCornerFiligree pos="tl" />
        <BrassCornerFiligree pos="tr" />
        <BrassCornerFiligree pos="bl" />
        <BrassCornerFiligree pos="br" />

        {/* Mobile overhanging 24K Pavilion Crest (visible < 860px) */}
        <img
          src="/brand/take-a-wok-crest.png"
          alt="TAKE A WOK"
          className="taw-auth-mob-crest"
          width={294}
          height={350}
        />

        {isOverlay ? (
          <button
            type="button"
            className="taw-auth-close"
            aria-label="Close sign in window"
            onClick={onClose}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}

        {/* LEFT COLUMN (Desktop >= 860px): Live Culinary Trust, 3-Step Guide & Bold Guest Card */}
        <aside className="taw-auth-left">
          <div className="taw-auth-brand-row">
            <img
              src="/brand/take-a-wok-crest.png"
              alt="TAKE A WOK"
              className="taw-auth-desk-crest"
              width={294}
              height={350}
            />
            <div>
              <h2 className="taw-auth-left-title">STAY ON YOUR MENU</h2>
              <p className="taw-auth-left-sub">Zero page jump · Order Tray synced live</p>
            </div>
          </div>

          <div className="taw-auth-guide-box">
            <div className="taw-auth-guide-head">
              <ShieldCheck className="h-4 w-4 text-[#FFE29C]" aria-hidden="true" />
              <span>How Safe Ordering Works</span>
            </div>
            <ol className="taw-auth-guide-list">
              <li>
                <strong>1.</strong> Sign in with just your <strong>Name &amp; Password</strong> — no
                email ever required.
              </li>
              <li>
                <strong>2.</strong> Pick <strong>Pickup, Dine-In, or Delivery</strong> and add an
                optional table or kitchen note.
              </li>
              <li>
                <strong>3.</strong> Fire your 45-dish order or <strong>₱25 Feast Bundle</strong>{" "}
                with live wok status!
              </li>
            </ol>
          </div>

          <div className="taw-auth-dish-pair">
            <div className="taw-auth-dish-mini">
              <img src="/menu-assets/dishes/yc-siomai.webp" alt="Siomai Yang Chao" />
              <div>
                <span className="taw-auth-dish-name">Siomai Bowl</span>
                <span className="taw-auth-dish-price">₱110</span>
              </div>
            </div>
            <div className="taw-auth-dish-mini">
              <img src="/menu-assets/dishes/burger-beef.webp" alt="Beef Burger" />
              <div>
                <span className="taw-auth-dish-name">Beef Burger</span>
                <span className="taw-auth-dish-price">₱115</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="taw-guest-card"
            data-guest-continue
            onClick={handleGuestContinue}
          >
            <span className="taw-guest-thumbs" aria-hidden="true">
              <img src="/menu-assets/dishes/yc-siomai.webp" alt="" />
              <img src="/menu-assets/dishes/burger-beef.webp" alt="" />
            </span>
            <span className="taw-guest-copy">
              <strong>Just Hungry? Order as Guest</strong>
              <span>Skip sign-in · Order immediately</span>
            </span>
            <span className="taw-guest-pill">
              Guest <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </aside>

        {/* RIGHT COLUMN: Guided 3-Step Sign-In -> Order Info -> Order Live */}
        <div className="taw-auth-right">
          <div className="taw-auth-mob-head">
            <h2 className="taw-auth-mob-title">TAKE A WOK ACCESS</h2>
            <p className="taw-auth-mob-sub">Private ordering · Staff &amp; Owner access</p>
          </div>

          <div className="taw-auth-stepper" aria-label="Ordering steps">
            <div className={cn("taw-step-item", step === 1 && "active", step > 1 && "done")}>
              <span className="taw-step-num">
                {step > 1 ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : "1"}
              </span>
              <span className="taw-step-text">
                <strong>Sign In</strong>
                <small>{roleTab === "customer" ? "Name + Pass" : "Role ID"}</small>
              </span>
            </div>
            <div className={cn("taw-step-item", step === 2 && "active")}>
              <span className="taw-step-num">2</span>
              <span className="taw-step-text">
                <strong>Order Info</strong>
                <small>Pickup / Table</small>
              </span>
            </div>
            <div className="taw-step-item">
              <span className="taw-step-num">3</span>
              <span className="taw-step-text">
                <strong>Order Live</strong>
                <small>45 Dishes</small>
              </span>
            </div>
          </div>

          {step === 1 ? (
            <div className="taw-auth-roles" role="tablist" aria-label="Choose account role">
              {(
                [
                  { id: "customer", label: "Customer", Icon: Utensils },
                  { id: "employee", label: "Staff ID", Icon: IdCard },
                  { id: "admin", label: "Admin", Icon: Crown },
                ] as const
              ).map(({ id, label, Icon }) => {
                const isActive = roleTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-role-tab={id}
                    className={cn("taw-role-btn", isActive && "active")}
                    onClick={() => handleRoleChange(id)}
                  >
                    {isActive ? <ScallopPlaqueBg /> : null}
                    <span className="taw-role-btn-inner">
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {step === 1 ? (
            <form
              key={`step1-${roleTab}-${shakeTick}`}
              onSubmit={handleStep1Submit}
              className={cn("taw-auth-form", errorMsg && "has-shake")}
              noValidate
            >
              {roleTab === "customer" ? (
                <div className="taw-mode-tabs" role="tablist" aria-label="Customer mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={customerMode === "signin"}
                    data-customer-mode="signin"
                    className={cn("taw-mode-tab", customerMode === "signin" && "active")}
                    onClick={() => {
                      setCustomerMode("signin");
                      setErrorMsg(null);
                      setSuggestions([]);
                    }}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={customerMode === "signup"}
                    data-customer-mode="signup"
                    className={cn("taw-mode-tab", customerMode === "signup" && "active")}
                    onClick={() => {
                      setCustomerMode("signup");
                      setErrorMsg(null);
                      setSuggestions([]);
                    }}
                  >
                    Create Account (5s)
                  </button>
                </div>
              ) : (
                <div className="taw-staff-note-bar">
                  <span className="taw-staff-note-txt">
                    {roleTab === "employee"
                      ? "Kitchen & Front Counter Shift Access"
                      : "Store Owner & Live Operations Console"}
                  </span>
                  <button
                    type="button"
                    className="taw-demo-toggle"
                    onClick={() => setShowDemoIds((v) => !v)}
                  >
                    {showDemoIds ? "Hide Demo IDs" : "Demo IDs"}
                  </button>
                </div>
              )}

              {roleTab !== "customer" && showDemoIds ? (
                <div className="taw-demo-box">
                  {activePresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className="taw-demo-chip"
                      onClick={() => handleFillDemo(preset.id, preset.demoPass)}
                    >
                      <span>
                        <strong>{preset.id}</strong> · {preset.titleLabel}
                      </span>
                      <span className="taw-demo-pass">Pass: {preset.demoPass}</span>
                    </button>
                  ))}
                </div>
              ) : null}

              {errorMsg ? (
                <div className="taw-auth-error" role="alert">
                  <p>{errorMsg}</p>
                  {suggestions.length > 0 ? (
                    <div className="taw-suggest-row">
                      {suggestions.map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          className="taw-suggest-pill"
                          onClick={() => {
                            setIdentifier(sug);
                            setErrorMsg(null);
                            setSuggestions([]);
                          }}
                        >
                          Use {sug}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="taw-field-block">
                <label htmlFor="taw-auth-identifier" className="taw-field-label">
                  <span>
                    {roleTab === "customer"
                      ? "Your Name / Handle"
                      : roleTab === "employee"
                        ? "Employee ID"
                        : "Admin ID"}
                  </span>
                  {roleTab === "customer" ? (
                    <span className="taw-field-badge">
                      <Lock className="h-3 w-3" aria-hidden="true" /> No Email Needed
                    </span>
                  ) : null}
                </label>
                <input
                  id="taw-auth-identifier"
                  type="text"
                  autoComplete="username"
                  className="taw-field-input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    roleTab === "customer"
                      ? "e.g., MarkG or ChefMark"
                      : roleTab === "employee"
                        ? "e.g., TAW-EMP-104"
                        : "e.g., TAW-ADM-001"
                  }
                />
              </div>

              <div className="taw-field-block">
                <label htmlFor="taw-auth-password" className="taw-field-label">
                  <span>{roleTab === "employee" ? "Shift Password / PIN" : "Password"}</span>
                  <span className="taw-field-hint">
                    {roleTab === "customer" && customerMode === "signup"
                      ? "At least 4 characters"
                      : "Private & encrypted"}
                  </span>
                </label>
                <div className="taw-pass-wrap">
                  <input
                    id="taw-auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      roleTab === "customer" && customerMode === "signup"
                        ? "new-password"
                        : "current-password"
                    }
                    className="taw-field-input taw-pass-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="taw-pass-eye"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="taw-trust-bar">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#FFE29C]" aria-hidden="true" />
                <span>
                  {roleTab === "customer"
                    ? "Private restaurant profile · Zero email · Zero spam"
                    : roleTab === "employee"
                      ? "Direct access to Live Kitchen & Counter Order Queue"
                      : "Direct access to Owner Sales, Menu & Staff Console"}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                data-auth-submit
                className={cn("taw-submit-cta", roleTab !== "customer" && "is-gold")}
              >
                <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {submitting
                    ? "Opening Take A Wok..."
                    : roleTab === "customer"
                      ? customerMode === "signup"
                        ? "Create Account & Add Order Info →"
                        : "Sign In & Confirm Order Info →"
                      : roleTab === "employee"
                        ? "Enter Kitchen & Counter Queue →"
                        : "Open Owner Admin Console →"}
                </span>
              </button>

              <button
                type="button"
                className="taw-guest-card taw-guest-mob-only"
                data-guest-continue-mobile
                onClick={handleGuestContinue}
              >
                <span className="taw-guest-thumbs" aria-hidden="true">
                  <img src="/menu-assets/dishes/yc-siomai.webp" alt="" />
                  <img src="/menu-assets/dishes/burger-beef.webp" alt="" />
                </span>
                <span className="taw-guest-copy">
                  <strong>Just Hungry? Order as Guest</strong>
                  <span>Skip sign-in · Order in 10s</span>
                </span>
                <span className="taw-guest-pill">
                  Go <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleStep2Complete} className="taw-auth-form taw-step2-enter">
              <div className="taw-welcome-banner">
                <BadgeCheck className="h-5 w-5 shrink-0 text-[#FFE29C]" aria-hidden="true" />
                <div>
                  <strong>Welcome, {signedInName}!</strong>
                  <span>Confirm how you want your wok order prepared.</span>
                </div>
              </div>

              {recoveryCode ? (
                <div className="taw-recovery-pill">
                  <KeyRound className="h-4 w-4 shrink-0 text-[#FFE29C]" aria-hidden="true" />
                  <span>
                    Save recovery code: <strong>{recoveryCode}</strong> (no email stored)
                  </span>
                </div>
              ) : null}

              <div className="taw-field-block">
                <span className="taw-field-label">
                  <span>How Are You Ordering Today?</span>
                </span>
                <div className="taw-order-modes">
                  {(
                    [
                      { id: "pickup", label: "Pickup", Icon: Store },
                      { id: "dine-in", label: "Dine-In", Icon: Utensils },
                      { id: "delivery", label: "Delivery", Icon: Truck },
                    ] as const
                  ).map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      data-order-mode={id}
                      className={cn("taw-order-mode-btn", orderMode === id && "active")}
                      onClick={() => setOrderMode(id)}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="taw-field-block">
                <label htmlFor="taw-order-location" className="taw-field-label">
                  <span>
                    {orderMode === "pickup"
                      ? "Preferred Pickup Time (Optional)"
                      : orderMode === "dine-in"
                        ? "Table Number (Optional)"
                        : "Delivery Landmark / Gate (Optional)"}
                  </span>
                </label>
                <input
                  id="taw-order-location"
                  type="text"
                  className="taw-field-input"
                  value={locationNote}
                  onChange={(e) => setLocationNote(e.target.value)}
                  placeholder={
                    orderMode === "pickup"
                      ? "e.g., Pickup in 15 mins / 7:30 PM"
                      : orderMode === "dine-in"
                        ? "e.g., Table 4"
                        : "e.g., Gate 2 Lobby or Street Landmark"
                  }
                />
              </div>

              <div className="taw-field-block">
                <label htmlFor="taw-kitchen-note" className="taw-field-label">
                  <span>Kitchen Preference (Optional)</span>
                </label>
                <input
                  id="taw-kitchen-note"
                  type="text"
                  className="taw-field-input"
                  value={kitchenNote}
                  onChange={(e) => setKitchenNote(e.target.value)}
                  placeholder="e.g., Extra chili oil, less ice, no scallions"
                />
              </div>

              <button type="submit" data-step2-finish className="taw-submit-cta">
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Start Ordering · 45 Wok Dishes →</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
