import { test, expect } from "@playwright/test";

for (const route of ["/store-a.html", "/store-b.html"]) {
  test(`${route}: calculate and recover the same demo order after reload`, async ({
    page,
  }) => {
    await page.goto(route);
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.locator('input[name="size"][value="M"]').check();
    await page.locator('input[name="quantity"]').fill("2");
    await expect(page.locator("[data-total]")).toHaveText("$56.00");
    await page.locator('input[name="demoName"]').fill("Demo Customer");
    await page.locator('input[name="demoEmail"]').fill("customer@example.test");
    await page.getByRole("button", { name: /place demo order/i }).click();

    const saved = page.locator(".history-order").first();
    await expect(saved).toContainText("Size M · Quantity 2 · Total $56.00");
    const reference = await saved.locator("strong").textContent();
    await page.reload();
    await expect(page.locator(".history-order").first()).toContainText(
      reference,
    );
    await expect(page.locator(".history-order").first()).toContainText(
      "$56.00",
    );
    await page.getByRole("button", { name: "Clear demo history" }).click();
    await expect(page.locator(".empty-history")).toBeVisible();
  });

  test(`${route}: invalid size or quantity does not save an order`, async ({
    page,
  }) => {
    await page.goto(route);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.locator('input[name="demoName"]').fill("Demo Customer");
    await page.locator('input[name="demoEmail"]').fill("customer@example.test");
    await page.getByRole("button", { name: /place demo order/i }).click();
    await expect(page.locator("[data-error]")).toContainText("Choose a size");
    await expect(page.locator(".history-order")).toHaveCount(0);

    await page.locator('input[name="size"][value="M"]').check();
    await page.locator('input[name="quantity"]').fill("0");
    await page.getByRole("button", { name: /place demo order/i }).click();
    await expect(page.locator("[data-error]")).toContainText("1 to 10");
    await expect(page.locator(".history-order")).toHaveCount(0);
  });
}
