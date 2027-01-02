/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChefHat,
  Crown,
  Flame,
  IdCard,
  LogOut,
  Plus,
  ShoppingBag,
  Sparkles,
  Store,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  getPortalTickets,
  getSoldOutDishIds,
  openTakeAWokSignInModal,
  savePortalTickets,
  saveSoldOutDishIds,
  signOutTakeAWok,
  TAW_STAFF_PRESETS,
  TICKETS_EVENT,
  updatePortalTicketStatus,
  useTakeAWokAccess,
  type TawPortalOrderTicket,
} from "@/lib/auth/take-a-wok-access";
import { TAW_CATEGORIES } from "@/lib/menu/take-a-wok-menu-data";
import { cn } from "@/lib/utils/cn";
import "./take-a-wok-portal-view.css";

const DECLINE_REASONS = [
  "Item sold out — please swap",
  "Delivery address needs landmark",
  "Kitchen at peak — confirm 25m wait",
] as const;

const NEXT_STATUS: Record<TawPortalOrderTicket["status"], TawPortalOrderTicket["status"]> = {
  new: "firing",
  firing: "ready",
  ready: "completed",
  completed: "completed",
  declined: "firing",
};

const NEXT_LABEL: Record<TawPortalOrderTicket["status"], string> = {
  new: "Approve & Fire Wok",
  firing: "Mark Ready",
  ready: "Complete Order",
  completed: "Completed",
  declined: "Re-Approve & Fire",
};

const STATUS_LABEL: Record<TawPortalOrderTicket["status"], string> = {
  new: "New Ticket",
  firing: "Wok Firing",
  ready: "Ready",
  completed: "Done",
  declined: "Needs Info",
};

function formatShortTime(): string {
  try {
    return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } catch {
    return "Just now";
  }
}

const FEATURED_STOCK_ITEMS = TAW_CATEGORIES.flatMap((cat) =>
  cat.drillItems.slice(0, 2).map((item) => ({
    id: item.id,
    name: item.name,
    category: cat.shortLabel,
    price: item.price,
    image: item.image,
  }))
);

export function TakeAWokPortalView() {
  const session = useTakeAWokAccess();
  const [tickets, setTickets] = React.useState<TawPortalOrderTicket[]>([]);
  const [soldOutIds, setSoldOutIds] = React.useState<string[]>([]);
  const [declineOpenId, setDeclineOpenId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const syncTickets = () => {
      setTickets(getPortalTickets());
    };
    const id = window.requestAnimationFrame(() => {
      syncTickets();
      setSoldOutIds(getSoldOutDishIds());
    });
    window.addEventListener(TICKETS_EVENT, syncTickets);
    window.addEventListener("storage", syncTickets);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener(TICKETS_EVENT, syncTickets);
      window.removeEventListener("storage", syncTickets);
    };
  }, []);

  const isEmployee = session?.role === "employee";
  const isAdmin = session?.role === "admin";
  const hasAccess = isEmployee || isAdmin;

  const advanceTicket = (ticket: TawPortalOrderTicket) => {
    const targetStatus = NEXT_STATUS[ticket.status];
    const extra =
      targetStatus === "firing"
        ? {
            approvedBy: session?.displayName ?? "Kitchen Staff",
            approvedAtLabel: formatShortTime(),
          }
        : undefined;
    const next = updatePortalTicketStatus(ticket.id, targetStatus, extra);
    setTickets(next);
    if (declineOpenId === ticket.id) setDeclineOpenId(null);
  };

  const declineTicket = (ticketId: string, reason: string) => {
    const next = updatePortalTicketStatus(ticketId, "declined", { declineReason: reason });
    setTickets(next);
    setDeclineOpenId(null);
  };

  const addWalkInTicket = () => {
    const idNum = Math.floor(850 + Math.random() * 140);
    const walkIn: TawPortalOrderTicket = {
      id: `WOK-${idNum}`,
      customerName: "Walk-In Counter",
      orderMode: "dine-in",
      locationNote: "Counter Order · Extra egg",
      itemsSummary: "Siomai Yang Chao + Gulaman Slush",
      totalPhp: 165,
      isFeastBundle: false,
      status: "new",
      createdAtLabel: "Just now",
    };
    setTickets((prev) => {
      const next = [walkIn, ...prev];
      savePortalTickets(next);
      return next;
    });
  };

  const toggleSoldOut = (dishId: string) => {
    setSoldOutIds((prev) => {
      const next = prev.includes(dishId) ? prev.filter((id) => id !== dishId) : [...prev, dishId];
      saveSoldOutDishIds(next);
      return next;
    });
  };

  if (!hasAccess) {
    return (
      <section className="taw-portal-gate">
        <div className="taw-portal-gate-card">
          <img
            src="/brand/take-a-wok-crest.png"
            alt="TAKE A WOK"
            className="taw-portal-gate-crest"
          />
          <h1 className="taw-portal-gate-title">STAFF &amp; OWNER PORTAL</h1>
          <p className="taw-portal-gate-sub">
            Sign in with your dedicated Employee ID for the Live Kitchen Queue, or your Owner Admin
            ID for full store operations.
          </p>
          <div className="taw-portal-gate-actions">
            <button
              type="button"
              className="taw-portal-btn-primary"
              onClick={() => openTakeAWokSignInModal("employee")}
            >
              <IdCard className="h-4 w-4" aria-hidden="true" />
              <span>Employee ID Sign In</span>
            </button>
            <button
              type="button"
              className="taw-portal-btn-gold"
              onClick={() => openTakeAWokSignInModal("admin")}
            >
              <Crown className="h-4 w-4" aria-hidden="true" />
              <span>Owner Admin Sign In</span>
            </button>
          </div>
          <Link href="/#menuBoard" className="taw-portal-back-link">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Take A Wok Menu</span>
          </Link>
        </div>
      </section>
    );
  }

  const activeCount = tickets.filter((t) => t.status !== "completed").length;
  const feastCount = tickets.filter((t) => t.isFeastBundle).length;
  const totalRevenue = tickets.reduce((sum, t) => sum + t.totalPhp, 0);

  return (
    <section className="taw-portal-wrap">
      <div className="taw-portal-container">
        {/* Top Persistent Shift / Owner Identity Header */}
        <header className="taw-portal-header">
          <div>
            <div className={cn("taw-portal-role-badge", isAdmin && "is-admin")}>
              {isAdmin ? (
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {isAdmin ? "Owner Admin Mode" : "Employee Shift Active"} · {session.identifier}
              </span>
            </div>
            <h1 className="taw-portal-h1">
              {isAdmin ? "OWNER OPERATIONS CONSOLE" : "LIVE KITCHEN & COUNTER QUEUE"}
            </h1>
            <p className="taw-portal-sub">
              Signed in as <strong>{session.displayName}</strong> ({session.titleLabel})
            </p>
          </div>

          <div className="taw-portal-head-btns">
            <button
              type="button"
              className="taw-portal-btn-outline"
              onClick={() => openTakeAWokSignInModal(isAdmin ? "employee" : "admin")}
            >
              Switch Role
            </button>
            <button
              type="button"
              className="taw-portal-btn-outline is-danger"
              onClick={() => signOutTakeAWok()}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Owner KPI Summary Strip (Admin Only) */}
        {isAdmin ? (
          <div className="taw-kpi-grid">
            <div className="taw-kpi-card">
              <div className="taw-kpi-label">
                <ShoppingBag className="h-4 w-4 text-[#FFE29C]" aria-hidden="true" />
                <span>Total Tickets</span>
              </div>
              <strong className="taw-kpi-val">{tickets.length}</strong>
              <span className="taw-kpi-note">{activeCount} active in queue</span>
            </div>
            <div className="taw-kpi-card">
              <div className="taw-kpi-label">
                <TrendingUp className="h-4 w-4 text-[#FFE29C]" aria-hidden="true" />
                <span>Shift Sales</span>
              </div>
              <strong className="taw-kpi-val">₱{totalRevenue.toLocaleString()}</strong>
              <span className="taw-kpi-note">Live tray &amp; queue total</span>
            </div>
            <div className="taw-kpi-card">
              <div className="taw-kpi-label">
                <Sparkles className="h-4 w-4 text-[#FFE29C]" aria-hidden="true" />
                <span>₱25 Feast Bundles</span>
              </div>
              <strong className="taw-kpi-val">{feastCount}</strong>
              <span className="taw-kpi-note">3-item marble feasts</span>
            </div>
            <div className="taw-kpi-card">
              <div className="taw-kpi-label">
                <Users className="h-4 w-4 text-[#FFE29C]" aria-hidden="true" />
                <span>Staff Accounts</span>
              </div>
              <strong className="taw-kpi-val">
                {TAW_STAFF_PRESETS.filter((p) => p.role === "employee").length}
              </strong>
              <span className="taw-kpi-note">Active store IDs</span>
            </div>
          </div>
        ) : null}

        {/* Live Kitchen & Counter Order Queue (Employee + Admin) */}
        <div className="taw-portal-panel">
          <div className="taw-panel-head">
            <div>
              <h2 className="taw-panel-title">Incoming Order Tickets</h2>
              <p className="taw-panel-desc">
                One-tap ticket progression from New → Wok Firing → Ready → Done.
              </p>
            </div>
            <button type="button" className="taw-portal-btn-gold" onClick={addWalkInTicket}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Walk-In Ticket</span>
            </button>
          </div>

          <div className="taw-ticket-grid">
            {tickets.map((ticket) => (
              <article
                key={ticket.id}
                className={cn("taw-ticket-card", `status-${ticket.status}`)}
                data-portal-ticket={ticket.id}
              >
                <div className="taw-ticket-top">
                  <span className="taw-ticket-id">{ticket.id}</span>
                  <span className={cn("taw-ticket-status", `status-${ticket.status}`)}>
                    {STATUS_LABEL[ticket.status]}
                  </span>
                </div>

                <div className="taw-ticket-meta">
                  <strong>{ticket.customerName}</strong>
                  <span>
                    {ticket.orderMode.toUpperCase()} · {ticket.locationNote}
                  </span>
                  {ticket.phone ? <span className="taw-ticket-contact">{ticket.phone}</span> : null}
                  {ticket.kitchenNote ? (
                    <span className="taw-ticket-note">Note: {ticket.kitchenNote}</span>
                  ) : null}
                </div>

                <p className="taw-ticket-items">{ticket.itemsSummary}</p>

                {ticket.status === "declined" && ticket.declineReason ? (
                  <p className="taw-ticket-decline-msg">Flagged: {ticket.declineReason}</p>
                ) : null}

                {ticket.status === "new" && declineOpenId === ticket.id ? (
                  <div className="taw-decline-chips" role="group" aria-label="Select reason">
                    {DECLINE_REASONS.map((reason) => (
                      <button
                        key={reason}
                        type="button"
                        className="taw-decline-chip"
                        onClick={() => declineTicket(ticket.id, reason)}
                      >
                        {reason}
                      </button>
                    ))}
                  </div>
                ) : null}

                <div className="taw-ticket-foot">
                  <div>
                    <span className="taw-ticket-price">₱{ticket.totalPhp}</span>
                    <span className="taw-ticket-time">
                      {ticket.approvedBy && ticket.status !== "new" && ticket.status !== "declined"
                        ? `Approved by ${ticket.approvedBy}`
                        : ticket.createdAtLabel}
                    </span>
                  </div>
                  <div className="taw-ticket-btn-group">
                    {ticket.status === "new" ? (
                      <button
                        type="button"
                        className="taw-ticket-decline-btn"
                        data-ticket-decline={ticket.id}
                        onClick={() =>
                          setDeclineOpenId((cur) => (cur === ticket.id ? null : ticket.id))
                        }
                      >
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{declineOpenId === ticket.id ? "Cancel" : "Flag"}</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={ticket.status === "completed"}
                      className={cn(
                        "taw-ticket-action",
                        ticket.status === "completed" && "is-done"
                      )}
                      data-ticket-approve={ticket.id}
                      onClick={() => advanceTicket(ticket)}
                    >
                      {ticket.status === "completed" ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Flame className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{NEXT_LABEL[ticket.status]}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Owner-Only: 1-Tap Menu Stock Toggles + Staff ID Roster */}
        {isAdmin ? (
          <div className="taw-admin-split">
            <div className="taw-portal-panel">
              <div className="taw-panel-head">
                <div>
                  <h2 className="taw-panel-title">Quick Menu Availability</h2>
                  <p className="taw-panel-desc">Mark featured dishes In Stock or Sold Out.</p>
                </div>
                <Store className="h-5 w-5 text-[#FFE29C]" aria-hidden="true" />
              </div>

              <div className="taw-stock-list">
                {FEATURED_STOCK_ITEMS.map((item) => {
                  const isSoldOut = soldOutIds.includes(item.id);
                  return (
                    <div key={item.id} className="taw-stock-row">
                      <img src={item.image} alt={item.name} />
                      <div className="taw-stock-meta">
                        <strong>{item.name}</strong>
                        <span>
                          {item.category} · ₱{item.price}
                        </span>
                      </div>
                      <button
                        type="button"
                        data-stock-toggle={item.id}
                        className={cn("taw-stock-pill", isSoldOut && "is-out")}
                        onClick={() => toggleSoldOut(item.id)}
                      >
                        {isSoldOut ? "Sold Out" : "In Stock"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="taw-portal-panel">
              <div className="taw-panel-head">
                <div>
                  <h2 className="taw-panel-title">Staff &amp; Owner Roster</h2>
                  <p className="taw-panel-desc">Dedicated IDs for fast shift access.</p>
                </div>
                <Users className="h-5 w-5 text-[#FFE29C]" aria-hidden="true" />
              </div>

              <div className="taw-roster-list">
                {TAW_STAFF_PRESETS.map((member) => (
                  <div key={member.id} className="taw-roster-row">
                    <div>
                      <strong>{member.displayName}</strong>
                      <span>{member.titleLabel}</span>
                    </div>
                    <span className="taw-roster-id">{member.id}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
