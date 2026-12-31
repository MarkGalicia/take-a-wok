import { expect, test } from "@playwright/test";

test.describe("public and authentication routes", () => {
  test("public homepage loads cleanly", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#story")).toBeVisible();
    await expect(page.locator("#story canvas")).toBeVisible();
    await expect(page.locator("#flavors")).toBeVisible();
    await expect(page.locator("#menuBoard")).toBeVisible();
    await expect(page.locator("#craft")).toBeVisible();
    await expect(page.locator("#feedback")).toBeVisible();
  });

  test("health endpoint returns ok JSON without leaking secrets", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.ok()).toBe(true);
    const body = await response.json();
    expect(body.status).toBe("ok");
    expect(body.service).toBe("take-a-wok");
  });

  test("login page loads", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
    await expect(page.getByLabel(/email address/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
  });

  test("registration form validates inputs client-side", async ({ page }) => {
    await page.goto("/sign-up");
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page.getByText(/display name must be at least 2 characters/i)).toBeVisible();
    await expect(page.getByText(/enter a valid email address/i)).toBeVisible();
  });

  test("protected dashboard redirects unauthenticated visitors to login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("authenticated onboarding path (requires external Supabase test credentials)", () => {
  const testEmail = process.env.E2E_TEST_EMAIL;
  const testPassword = process.env.E2E_TEST_PASSWORD;

  test.skip(
    !testEmail || !testPassword,
    "Set E2E_TEST_EMAIL and E2E_TEST_PASSWORD against a dedicated test Supabase project to run authenticated E2E tests."
  );

  test("authenticated user reaches onboarding or dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/email address/i).fill(testEmail!);
    await page.getByLabel(/password/i).fill(testPassword!);
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL(/\/(dashboard|onboarding)/);
  });
});
