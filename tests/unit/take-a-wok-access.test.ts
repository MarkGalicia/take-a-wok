import { beforeEach, describe, expect, it } from "vitest";
import {
  continueAsGuestSession,
  getTakeAWokSession,
  registerCustomerAccount,
  signInCustomerAccount,
  signInRoleById,
  signOutTakeAWok,
  updateCustomerOrderInfo,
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
});
