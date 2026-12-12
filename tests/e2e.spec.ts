import { expect, test } from "@playwright/test";

test.describe("StandortSuche DE · Production PostGIS Workbench", () => {
  test("desktop production workflow: RBAC 401 guard, Admin login, CRUD, Audit log, legal pages", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: /StandortSuche\.?DE/i }).first()).toBeVisible();
    await expect(page.getByText("devdivo.my.id").first()).toBeVisible();
    await expect(
      page.getByTestId("locations-list").getByText("Hub Hauptbahnhof Süd"),
    ).toBeVisible();

    // Unauthenticated write API must reject cleanly with 401
    const unauthRes = await page.request.post("/api/locations", {
      data: {
        name: "Unauthorized Check",
        category: "Depot",
        city: "Frankfurt am Main",
        address: "Zeil 1",
        status: "Aktiv",
        notes: "",
        lat: 50.11,
        lng: 8.68,
      },
    });
    expect(unauthRes.status()).toBe(401);

    // Unlock Admin via 1-Click Recruiter Demo Admin modal
    await page.getByRole("button", { name: /Standort hinzufügen/i }).click();
    await expect(page.getByRole("heading", { name: /Admin/i })).toBeVisible();
    await page.getByRole("button", { name: /Demo-Admin anmelden/i }).click();

    // Add Location modal opens seamlessly after auth
    await expect(page.getByLabel("Standortname")).toBeVisible();
    await page.getByLabel("Standortname").fill("Bornheim City-Depot E2E");
    await page.getByLabel("Straße & PLZ").fill("Berger Straße 140, 60385 Frankfurt");
    await page.getByRole("button", { name: /In PostGIS speichern/i }).click();

    await expect(
      page.getByTestId("locations-list").getByText("Bornheim City-Depot E2E"),
    ).toBeVisible();

    await page.waitForTimeout(800);
    // Regression check: zooming in must not drift location markers off their coordinates
    const newPin = page.locator('[data-location-pin="true"][aria-label="Bornheim City-Depot E2E"]');
    const transitionProp = await newPin.evaluate((el) => getComputedStyle(el).transitionProperty);
    expect(transitionProp).not.toContain("transform");
    const zoomInBtn = page.getByRole("button", { name: /Vergrößern|Zoom in|Perbesar peta/i });
    await zoomInBtn.click();
    await page.waitForTimeout(350);
    await zoomInBtn.click();
    await page.waitForTimeout(350);
    const centerBox = await page.getByTestId("map-center-pin").boundingBox();
    const pinBox = await newPin.boundingBox();
    expect(centerBox).not.toBeNull();
    expect(pinBox).not.toBeNull();
    if (centerBox && pinBox) {
      const dx = Math.abs(centerBox.x + centerBox.width / 2 - (pinBox.x + pinBox.width / 2));
      const dy = Math.abs(centerBox.y + centerBox.height / 2 - (pinBox.y + pinBox.height / 2));
      expect(dx).toBeLessThan(3);
      expect(dy).toBeLessThan(3);
    }

    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/standort_v2_desktop.png",
    });

    // Delete custom test location
    await page.getByRole("button", { name: /Entfernen Bornheim City-Depot E2E/i }).click();
    await expect(page.getByTestId("locations-list").getByText("Bornheim City-Depot E2E")).toHaveCount(
      0,
    );

    // Expand & restore map size toggle
    await page.getByRole("button", { name: "Expand map" }).click();
    await expect(page.getByRole("button", { name: "Restore map size" })).toBeVisible();
    await page.getByRole("button", { name: "Restore map size" }).click();

    // Test Liste / Karte view toggle
    await page.getByRole("button", { name: "Liste", exact: true }).click();
    await expect(page.getByText(/Treffer im Umkreis/i).first()).toBeVisible();
    await page.getByRole("button", { name: "Karte", exact: true }).click();

    // Open CSV Import modal and confirm Zod preview parses sample rows
    await page.getByRole("button", { name: /CSV Import/i }).first().click();
    await expect(page.getByText(/gültige Zeilen/i)).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: /Abbrechen/i }).last().click();

    // Open SQL · Audit · API drawer, confirm support email divo732@gmail.com & Audit Log tab
    await page.getByRole("button", { name: /SQL · Audit · API/i }).click();
    await expect(page.getByText(/ST_DWithin/i).first()).toBeVisible();
    await expect(page.getByText("divo732@gmail.com")).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: /Audit-Log/i }).click();
    await expect(page.getByTestId("audit-log-list").getByText(/Bornheim City-Depot E2E/i).first()).toBeVisible();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/standort_v2_audit.png",
    });
    await page.getByRole("button", { name: /Inspektor schließen|Close inspector|Tutup inspektor/i }).click();

    // Switch to Bahasa Indonesia (ID) and verify full localization
    await page.getByRole("button", { name: "ID", exact: true }).click();
    await expect(page.getByRole("button", { name: /Tambah Lokasi/i })).toBeVisible();
    await expect(page.getByText(/Lokasi dalam Radius/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Pengisian EV/i }).first()).toBeVisible();
    await expect(page.locator('[data-location-pin="true"][data-category="Ladepunkt"]').first()).toBeAttached();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/standort_v2_id.png",
    });

    // Switch to English (EN) and back to German (DE)
    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page.getByRole("button", { name: /Add Location/i })).toBeVisible();
    await page.getByRole("button", { name: "DE", exact: true }).click();
    await expect(page.getByRole("button", { name: /Standort hinzufügen/i })).toBeVisible();

    // Check geocode, route-estimate, legal pages, OpenAPI, and GeoJSON export
    const geoSearch = await page.request.get("/api/geocode?q=Messe");
    expect(geoSearch.status()).toBe(200);
    const routeRes = await page.request.get(
      "/api/route-estimate?fromLat=50.1109&fromLng=8.6821&toLat=50.1065&toLng=8.6621",
    );
    expect(routeRes.status()).toBe(200);
    const impRes = await page.request.get("/impressum");
    expect(impRes.status()).toBe(200);
    const dsRes = await page.request.get("/datenschutz");
    expect(dsRes.status()).toBe(200);
    const apiRes = await page.request.get("/api/openapi");
    expect(apiRes.status()).toBe(200);
    await page.goto("/impressum", { waitUntil: "networkidle" });
    await expect(page.getByText("divo732@gmail.com")).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("tablet and mobile responsive layouts load cleanly without overflow", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const tabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(tabletOverflow).toBe(false);
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/qa_768_after.png",
      fullPage: true,
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { name: /StandortSuche\.?DE/i }).first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(overflow).toBe(false);
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/standort_v2_mobile.png",
    });
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/qa_390_after.png",
      fullPage: true,
    });
  });
});
