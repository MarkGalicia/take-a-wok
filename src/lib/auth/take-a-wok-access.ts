"use client";

import * as React from "react";

export type TawAccessRole = "customer" | "employee" | "admin" | "guest";
export type TawOrderMode = "pickup" | "dine-in" | "delivery";

export interface TawOrderInfo {
  orderMode: TawOrderMode;
  locationNote: string;
  kitchenNote: string;
}

export interface TawAccessSession {
  role: TawAccessRole;
  displayName: string;
  identifier: string;
  titleLabel: string;
  recoveryCode?: string;
  orderInfo: TawOrderInfo;
  signedInAt: string;
}

interface StoredCustomerAccount {
  normalizedName: string;
  displayName: string;
  salt: string;
  passwordHash: string;
  recoveryCode: string;
  orderInfo: TawOrderInfo;
  createdAt: string;
}

export interface TawAccessResult {
  ok: boolean;
  error?: string;
  suggestions?: string[];
  session?: TawAccessSession;
  isNewAccount?: boolean;
}

export interface TawStaffPreset {
  id: string;
  role: "employee" | "admin";
  displayName: string;
  titleLabel: string;
  demoPass: string;
}

export const TAW_STAFF_PRESETS: readonly TawStaffPreset[] = [
  {
    id: "TAW-EMP-101",
    role: "employee",
    displayName: "Chef Marco",
    titleLabel: "Wok Station · Kitchen",
    demoPass: "wok101",
  },
  {
    id: "TAW-EMP-104",
    role: "employee",
    displayName: "Aira Santos",
    titleLabel: "Front Counter · Cashier",
    demoPass: "wok104",
  },
  {
    id: "TAW-ADM-001",
    role: "admin",
    displayName: "Mark Galicia",
    titleLabel: "Store Owner · Admin",
    demoPass: "owner2027",
  },
] as const;

export interface TawPortalOrderTicket {
  id: string;
  customerName: string;
  orderMode: TawOrderMode;
  locationNote: string;
  itemsSummary: string;
  totalPhp: number;
  isFeastBundle: boolean;
  status: "new" | "firing" | "ready" | "completed" | "declined";
  createdAtLabel: string;
  phone?: string;
  kitchenNote?: string;
  approvedBy?: string;
  approvedAtLabel?: string;
  declineReason?: string;
  savingsPhp?: number;
  itemCount?: number;
}

const ACCOUNTS_KEY = "taw_access_accounts_v1";
const SESSION_KEY = "taw_access_session_v1";
const TICKETS_KEY = "taw_portal_tickets_v1";
const SOLD_OUT_KEY = "taw_portal_sold_out_v1";
const ACCESS_EVENT = "taw:access-changed";
export const TICKETS_EVENT = "taw:tickets-changed";
const OPEN_MODAL_EVENT = "taw:open-signin-modal";

const DEFAULT_ORDER_INFO: TawOrderInfo = {
  orderMode: "pickup",
  locationNote: "",
  kitchenNote: "",
};

const SEEDED_TICKETS: TawPortalOrderTicket[] = [
  {
    id: "WOK-841",
    customerName: "MarkG",
    orderMode: "pickup",
    locationNote: "Pickup · 7:15 PM",
    itemsSummary: "TAW 3-Item Feast (Siomai + Strawberry Soda + Beef Burger)",
    totalPhp: 255,
    isFeastBundle: true,
    status: "firing",
    createdAtLabel: "2m ago",
  },
  {
    id: "WOK-842",
    customerName: "JessaR",
    orderMode: "dine-in",
    locationNote: "Table 4 · Extra chili oil",
    itemsSummary: "Combo 9 Yang Chao + Honey Soy Garlic Wings (4pcs)",
    totalPhp: 285,
    isFeastBundle: false,
    status: "new",
    createdAtLabel: "Just now",
  },
  {
    id: "WOK-839",
    customerName: "PaoloD",
    orderMode: "delivery",
    locationNote: "Gate 2 Lobby",
    itemsSummary: "Crispy Porkchop Yang Chao + Cheese Burger + Blueberry Soda",
    totalPhp: 315,
    isFeastBundle: true,
    status: "ready",
    createdAtLabel: "8m ago",
  },
];

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function emitAccessChanged(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(ACCESS_EVENT));
}

export function openTakeAWokSignInModal(initialTab?: "customer" | "employee" | "admin"): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(OPEN_MODAL_EVENT, { detail: { initialTab } }));
}

export function onOpenTakeAWokSignInModal(
  handler: (initialTab?: "customer" | "employee" | "admin") => void
): () => void {
  if (!isBrowser()) return () => undefined;
  const listener = (ev: Event) => {
    const custom = ev as CustomEvent<{ initialTab?: "customer" | "employee" | "admin" }>;
    handler(custom.detail?.initialTab);
  };
  window.addEventListener(OPEN_MODAL_EVENT, listener);
  return () => window.removeEventListener(OPEN_MODAL_EVENT, listener);
}

export function normalizeHandle(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

async function hashSecret(secret: string, salt: string): Promise<string> {
  const payload = `${salt}::${secret}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const bytes = new TextEncoder().encode(payload);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

function generateRecoveryCode(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `WOK-${digits}`;
}

function readAccounts(): StoredCustomerAccount[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredCustomerAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredCustomerAccount[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function getTakeAWokSession(): TawAccessSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TawAccessSession;
  } catch {
    return null;
  }
}

function saveSession(session: TawAccessSession | null): void {
  if (!isBrowser()) return;
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }
  emitAccessChanged();
}

export async function registerCustomerAccount(
  rawName: string,
  password: string
): Promise<TawAccessResult> {
  const displayName = rawName.trim();
  const normalized = normalizeHandle(displayName);
  if (displayName.length < 2) {
    return { ok: false, error: "Please enter a name with at least 2 characters." };
  }
  if (password.length < 4) {
    return { ok: false, error: "Please choose a password with at least 4 characters." };
  }

  const accounts = readAccounts();
  if (accounts.some((a) => a.normalizedName === normalized)) {
    const base = displayName.replace(/\s+/g, "");
    const suggestions = [`${base}_24`, `${base}Wok`, `${base}_88`];
    return {
      ok: false,
      error: "That name is already taken. Try one of these quick handles or sign in instead.",
      suggestions,
    };
  }

  const salt = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const passwordHash = await hashSecret(password, salt);
  const recoveryCode = generateRecoveryCode();

  const record: StoredCustomerAccount = {
    normalizedName: normalized,
    displayName,
    salt,
    passwordHash,
    recoveryCode,
    orderInfo: { ...DEFAULT_ORDER_INFO },
    createdAt: new Date().toISOString(),
  };

  writeAccounts([...accounts, record]);

  const session: TawAccessSession = {
    role: "customer",
    displayName,
    identifier: displayName,
    titleLabel: "Private Customer",
    recoveryCode,
    orderInfo: { ...DEFAULT_ORDER_INFO },
    signedInAt: new Date().toISOString(),
  };
  saveSession(session);
  return { ok: true, session, isNewAccount: true };
}

export async function signInCustomerAccount(
  rawName: string,
  password: string
): Promise<TawAccessResult> {
  const displayName = rawName.trim();
  const normalized = normalizeHandle(displayName);
  if (!displayName || !password) {
    return { ok: false, error: "Enter both your name and password to sign in." };
  }

  const accounts = readAccounts();
  const match = accounts.find((a) => a.normalizedName === normalized);
  if (!match) {
    return { ok: false, error: "Invalid name or password. New here? Tap Create Account (5s)." };
  }

  const candidateHash = await hashSecret(password, match.salt);
  if (candidateHash !== match.passwordHash) {
    return { ok: false, error: "Invalid name or password. New here? Tap Create Account (5s)." };
  }

  const session: TawAccessSession = {
    role: "customer",
    displayName: match.displayName,
    identifier: match.displayName,
    titleLabel: "Private Customer",
    recoveryCode: match.recoveryCode,
    orderInfo: match.orderInfo ?? { ...DEFAULT_ORDER_INFO },
    signedInAt: new Date().toISOString(),
  };
  saveSession(session);
  return { ok: true, session, isNewAccount: false };
}

export async function signInRoleById(
  expectedRole: "employee" | "admin",
  rawId: string,
  password: string
): Promise<TawAccessResult> {
  const normalizedId = rawId.trim().toUpperCase();
  if (!normalizedId || !password.trim()) {
    return {
      ok: false,
      error:
        expectedRole === "employee"
          ? "Enter your Employee ID and shift password."
          : "Enter your Admin ID and password.",
    };
  }

  const preset = TAW_STAFF_PRESETS.find(
    (item) => item.role === expectedRole && item.id.toUpperCase() === normalizedId
  );
  if (!preset || preset.demoPass !== password.trim()) {
    return {
      ok: false,
      error:
        expectedRole === "employee"
          ? "Invalid Employee ID or shift password."
          : "Invalid Admin ID or password.",
    };
  }

  const session: TawAccessSession = {
    role: preset.role,
    displayName: preset.displayName,
    identifier: preset.id,
    titleLabel: preset.titleLabel,
    orderInfo: { ...DEFAULT_ORDER_INFO },
    signedInAt: new Date().toISOString(),
  };
  saveSession(session);
  return { ok: true, session };
}

export function continueAsGuestSession(): TawAccessSession {
  const session: TawAccessSession = {
    role: "guest",
    displayName: "Guest Diner",
    identifier: "GUEST",
    titleLabel: "Guest Order Mode",
    orderInfo: { ...DEFAULT_ORDER_INFO },
    signedInAt: new Date().toISOString(),
  };
  saveSession(session);
  return session;
}

export function updateCustomerOrderInfo(orderInfo: TawOrderInfo): TawAccessSession | null {
  const current = getTakeAWokSession();
  if (!current) return null;
  const updated: TawAccessSession = {
    ...current,
    orderInfo: {
      orderMode: orderInfo.orderMode,
      locationNote: orderInfo.locationNote.trim(),
      kitchenNote: orderInfo.kitchenNote.trim(),
    },
  };
  saveSession(updated);

  if (current.role === "customer") {
    const accounts = readAccounts();
    const norm = normalizeHandle(current.displayName);
    const nextAccounts = accounts.map((a) =>
      a.normalizedName === norm ? { ...a, orderInfo: updated.orderInfo } : a
    );
    writeAccounts(nextAccounts);
  }
  return updated;
}

export function signOutTakeAWok(): void {
  saveSession(null);
}

export function getPortalTickets(): TawPortalOrderTicket[] {
  if (!isBrowser()) return SEEDED_TICKETS;
  try {
    const raw = window.localStorage.getItem(TICKETS_KEY);
    if (!raw) {
      window.localStorage.setItem(TICKETS_KEY, JSON.stringify(SEEDED_TICKETS));
      return SEEDED_TICKETS;
    }
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as TawPortalOrderTicket[])
      : SEEDED_TICKETS;
  } catch {
    return SEEDED_TICKETS;
  }
}

export function savePortalTickets(tickets: TawPortalOrderTicket[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
    window.dispatchEvent(new CustomEvent(TICKETS_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function getPortalTicketById(ticketId: string): TawPortalOrderTicket | null {
  if (!ticketId) return null;
  const tickets = getPortalTickets();
  return tickets.find((t) => t.id === ticketId) ?? null;
}

export function submitTrayOrderTicket(ticket: TawPortalOrderTicket): TawPortalOrderTicket {
  const existing = getPortalTickets().filter((t) => t.id !== ticket.id);
  savePortalTickets([ticket, ...existing]);
  return ticket;
}

export function updatePortalTicketStatus(
  ticketId: string,
  status: TawPortalOrderTicket["status"],
  extra?: { approvedBy?: string; approvedAtLabel?: string; declineReason?: string }
): TawPortalOrderTicket[] {
  const current = getPortalTickets();
  const next = current.map((t) => {
    if (t.id !== ticketId) return t;
    return {
      ...t,
      status,
      ...(extra?.approvedBy !== undefined ? { approvedBy: extra.approvedBy } : {}),
      ...(extra?.approvedAtLabel !== undefined ? { approvedAtLabel: extra.approvedAtLabel } : {}),
      ...(extra?.declineReason !== undefined ? { declineReason: extra.declineReason } : {}),
      ...(status === "firing" ? { declineReason: undefined } : {}),
    };
  });
  savePortalTickets(next);
  return next;
}

export function usePortalTicket(ticketId: string | null): TawPortalOrderTicket | null {
  const [ticket, setTicket] = React.useState<TawPortalOrderTicket | null>(null);

  React.useEffect(() => {
    if (!ticketId) {
      const clearId = window.requestAnimationFrame(() => setTicket(null));
      return () => window.cancelAnimationFrame(clearId);
    }
    const sync = () => setTicket(getPortalTicketById(ticketId));
    const initId = window.requestAnimationFrame(sync);
    window.addEventListener(TICKETS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.cancelAnimationFrame(initId);
      window.removeEventListener(TICKETS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [ticketId]);

  return ticketId ? ticket : null;
}

export function getSoldOutDishIds(): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(SOLD_OUT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function saveSoldOutDishIds(ids: string[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(SOLD_OUT_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function useTakeAWokAccess(): TawAccessSession | null {
  const [session, setSession] = React.useState<TawAccessSession | null>(null);

  React.useEffect(() => {
    const sync = () => setSession(getTakeAWokSession());
    sync();
    window.addEventListener(ACCESS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(ACCESS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return session;
}
