import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/auth/login");

  const loginButton = page.getByRole("button", { name: "Entrar" });
  const passwordInput = page.getByLabel("Contraseña Maestra");

  await passwordInput.fill("admin");

  await expect(loginButton).toBeEnabled();
  await loginButton.click();
});

test("has title", async ({ page }) => {
  await expect(page).toHaveTitle(/La Casa de las Sillas/);
});

test("has dashboard title", async ({ page }) => {
  await expect(
    page.getByRole("heading", { name: "Panel de Control" }),
  ).toBeVisible();
});
