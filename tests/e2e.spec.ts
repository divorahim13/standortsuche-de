import { expect, test } from "@playwright/test";

test.describe("StandortSuche DE · Frankfurt PostGIS Workbench", () => {
  test("desktop workflow: radius query, location CRUD, GeoJSON & SQL drawer", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: "StandortSuche DE" })).toBeVisible();
    await expect(page.getByText("by devdivo.my.id")).toBeVisible();
    await expect(
      page.getByTestId("locations-list").getByText("Hub Hauptbahnhof Süd"),
    ).toBeVisible();

    // Wait briefly for MapLibre Carto Positron tiles to settle
    await page.waitForTimeout(1200);
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/standort_desktop.png",
    });

    // Switch category filter to Depot
    await page.getByRole("button", { name: "Depot", exact: true }).click();
    await expect(
      page.getByTestId("locations-list").getByText("Osthafen Logistik-Terminal"),
    ).toBeVisible();

    // Expand back to Alle
    await page.getByRole("button", { name: "Alle", exact: true }).click();
    await page.waitForTimeout(400);

    // Open Add Location modal & save a custom point
    await page.getByRole("button", { name: /Standort hinzufügen/i }).click();
    await page.getByLabel("Standortname").fill("Bornheim City-Depot Test");
    await page.getByLabel("Straße & PLZ").fill("Berger Straße 140, 60385 Frankfurt");
    await page.getByRole("button", { name: /In PostGIS speichern/i }).click();

    await expect(page.getByText("Bornheim City-Depot Test").first()).toBeVisible();

    // Delete the custom test point cleanly
    await page.getByRole("button", { name: /Entfernen Bornheim City-Depot Test/i }).click();
    await expect(page.getByText("Bornheim City-Depot Test")).toHaveCount(0);

    // Open SQL & OpenAPI drawer
    await page.getByRole("button", { name: /SQL · OpenAPI/i }).click();
    await expect(page.getByText(/ST_DWithin/i).first()).toBeVisible();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/standort_drawer.png",
    });
    await page.getByRole("button", { name: "Close inspector" }).click();

    // Verify GeoJSON export & OpenAPI endpoint HTTP 200
    const apiRes = await page.request.get("/api/openapi");
    expect(apiRes.status()).toBe(200);
    const geoRes = await page.request.get("/api/locations/export");
    expect(geoRes.status()).toBe(200);
    const geoBody = await geoRes.json();
    expect(geoBody.type).toBe("FeatureCollection");

    expect(errors).toEqual([]);
  });

  test("mobile responsive layout loads cleanly without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    await expect(page.getByRole("heading", { name: "StandortSuche DE" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(overflow).toBe(false);
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/standort_mobile.png",
    });
  });
});
