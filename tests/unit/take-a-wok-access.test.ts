import { beforeEach, describe, expect, it } from "vitest";
import {
  continueAsGuestSession,
  getPortalTicketById,
  getPortalTickets,
  getTakeAWokSession,
  registerCustomerAccount,
  signInCustomerAccount,
  signInRoleById,
  signOutTakeAWok,
  submitTrayOrderTicket,
  updateCustomerOrderInfo,
  updatePortalTicketStatus,
} from "@/lib/auth/take-a-wok-access";

describe("Take A Wok privacy-first access engine", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("registers a customer with Name + Password (no email) and generates recovery code", async () => {
    const res = await registerCustomerAccount("MarkG", "wokpass");
    expect(res.ok).toBe(true);
    expect(res.isNewAccount).toBe(true);
    expect(res.session?.role).toBe("customer");
    expect(res.session?.displayName).toBe("MarkG");
    expect(res.session?.recoveryCode).toMatch(/^WOK-\d{4}$/);

    // Duplicate handle suggests alternatives instead of overwriting
    const dup = await registerCustomerAccount("markg", "otherpass");
    expect(dup.ok).toBe(false);
    expect(dup.suggestions?.length).toBeGreaterThan(0);
  });

  it("signs in returning customers and returns unified error on wrong password", async () => {
    await registerCustomerAccount("JessaR", "secret42");
    signOutTakeAWok();
    expect(getTakeAWokSession()).toBeNull();

    const bad = await signInCustomerAccount("JessaR", "wrongpass");
    expect(bad.ok).toBe(false);
    expect(bad.error).toMatch(/invalid name or password/i);

    const good = await signInCustomerAccount("jessar", "secret42");
    expect(good.ok).toBe(true);
    expect(good.session?.displayName).toBe("JessaR");
  });

  it("authenticates Employee ID and Owner Admin ID cleanly", async () => {
    const emp = await signInRoleById("employee", "taw-emp-104", "wok104");
    expect(emp.ok).toBe(true);
    expect(emp.session?.role).toBe("employee");
    expect(emp.session?.identifier).toBe("TAW-EMP-104");

    const wrongRole = await signInRoleById("admin", "TAW-EMP-104", "wok104");
    expect(wrongRole.ok).toBe(false);

    const adm = await signInRoleById("admin", "TAW-ADM-001", "owner2027");
    expect(adm.ok).toBe(true);
    expect(adm.session?.role).toBe("admin");
  });

  it("supports guest mode and persists Step 2 quick order info", async () => {
    await registerCustomerAccount("PaoloD", "fire88");
    const updated = updateCustomerOrderInfo({
      orderMode: "dine-in",
      locationNote: "Table 4",
      kitchenNote: "Extra chili oil",
    });
    expect(updated?.orderInfo.orderMode).toBe("dine-in");
    expect(updated?.orderInfo.locationNote).toBe("Table 4");

    const guest = continueAsGuestSession();
    expect(guest.role).toBe("guest");
    expect(getTakeAWokSession()?.role).toBe("guest");
  });

  it("submits tray tickets and syncs approve/ready and decline transitions", () => {
    const ticket = submitTrayOrderTicket({
      id: "TAW-556",
      customerName: "Mark Galicia",
      orderMode: "delivery",
      locationNote: "148 Aurora Blvd, San Juan",
      itemsSummary: "TAW 3-Item Feast Bundle + Strawberry Soda",
      totalPhp: 765,
      isFeastBundle: true,
      status: "new",
      createdAtLabel: "Just now",
      phone: "0917 555 0192",
      kitchenNote: "Extra chili oil",
      savingsPhp: 25,
      itemCount: 2,
    });

    expect(ticket.id).toBe("TAW-556");
    expect(getPortalTickets()[0]?.id).toBe("TAW-556");
    expect(getPortalTicketById("TAW-556")?.status).toBe("new");

    updatePortalTicketStatus("TAW-556", "declined", {
      declineReason: "Item sold out — please swap",
    });
    expect(getPortalTicketById("TAW-556")?.status).toBe("declined");
    expect(getPortalTicketById("TAW-556")?.declineReason).toMatch(/sold out/i);

    updatePortalTicketStatus("TAW-556", "firing", {
      approvedBy: "Chef Marco",
      approvedAtLabel: "10:52 PM",
    });
    const approved = getPortalTicketById("TAW-556");
    expect(approved?.status).toBe("firing");
    expect(approved?.approvedBy).toBe("Chef Marco");
    expect(approved?.declineReason).toBeUndefined();

    updatePortalTicketStatus("TAW-556", "ready");
    expect(getPortalTicketById("TAW-556")?.status).toBe("ready");
  });
});
