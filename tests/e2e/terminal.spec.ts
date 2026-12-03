import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const SCREENSHOT_DIR = path.resolve(process.cwd(), "artifacts/screenshots");
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

test.describe("THE TERMINAL End-to-End & Visual Verification", () => {
  test("1-2. Homepage renders cleanly & all primary routes resolve without console/page errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`PAGEERROR: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`CONSOLE_ERR: ${msg.text()}`);
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { name: /The journey\s+starts here\./i })).toBeVisible();
    await expect(page.getByText("40+", { exact: true })).toBeVisible();
    await expect(page.getByText("250", { exact: true })).toBeVisible();
    await expect(page.getByText("Station Concourse Directory")).toBeVisible();

    const routes = [
      "/explore",
      "/outlets",
      "/outlets/subway",
      "/events",
      "/events/brahmaputra-night-table",
      "/amenities",
      "/visit",
      "/about",
      "/leasing",
      "/contact",
      "/privacy",
    ];
    for (const r of routes) {
      const resp = await page.goto(r);
      expect(resp?.status()).toBeLessThan(400);
      await expect(page.locator("main")).toBeVisible();
    }
    expect(errors, `Unexpected browser errors: ${errors.join("\n")}`).toHaveLength(0);
  });

  test("3-5. Search Subway, filter pizza, and open outlet detail page", async ({ page }) => {
    await page.goto("/outlets");
    const search = page.getByLabel("Search restaurants");
    await search.fill("Subway");
    await expect(page.getByRole("heading", { name: "Subway" })).toBeVisible();

    await search.fill("");
    await page.getByRole("button", { name: "Pizza & Italian" }).click();
    await expect(page.getByRole("heading", { name: "Domino's" })).toBeVisible();

    await page.goto("/outlets/subway");
    await expect(page.getByRole("heading", { name: "Subway" })).toBeVisible();
    await expect(page.getByText("UNIT A01", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: /Locate in 3D Explorer/i })).toBeVisible();
  });

  test("6-10. Interactive Explorer: navigate to outlet, switch 2D/3D, cutaway, select outlet, reset camera", async ({ page }) => {
    await page.goto("/outlets/subway");
    await page.getByRole("link", { name: /Locate in 3D Explorer/i }).click();
    await expect(page).toHaveURL(/\/explore\?unit=A01/);

    await expect(page.getByRole("heading", { name: "Subway" })).toBeVisible();

    // Activate 2D Plan & verify accessible floorplan SVG
    await page.getByRole("button", { name: /2D Plan/i }).click();
    await expect(page.getByRole("img", { name: /Conceptual 2D Floorplan/i })).toBeVisible();

    // Select another outlet via accessible directory button
    await page.locator("aside").getByRole("button", { name: /Starbucks/i }).click();
    await expect(page.getByRole("heading", { name: "Starbucks" })).toBeVisible();

    // Switch back to 3D View & activate Roof Cutaway + Reset Camera
    await page.getByRole("button", { name: /3D View/i }).click();
    await page.getByRole("button", { name: /Roof Cutaway/i }).click();
    await page.getByRole("button", { name: /Reset Camera/i }).click();
    await expect(page.getByRole("heading", { name: "Starbucks" })).toHaveCount(0);
  });

  test("11-16. Commercial Leasing: select V02, prefill, validate, traverse stages, handle failure & succeed", async ({ page }) => {
    await page.goto("/leasing");
    await page.getByRole("button", { name: /V02 · .*East Atrium Gallery Storefront/i }).first().click();

    // Stage 1 validation check before filling
    await page.getByRole("button", { name: /Next Stage/i }).click();
    await expect(page.getByText("Brand name must be at least 2 characters")).toBeVisible();

    await page.getByLabel(/Brand \/ Concept Name/i).fill("Kamakhya Artisanal Bakehouse");
    await page.getByLabel(/Legal Company Name/i).fill("Brahmaputra Culinary Co.");
    await page.getByRole("button", { name: /Next Stage/i }).click();

    // Stage 2: verify V02 prefilled
    await expect(page.getByLabel(/Preferred Commercial Unit/i)).toHaveValue("V02");
    await page.getByRole("button", { name: /Previous/i }).click();
    await expect(page.getByLabel(/Brand \/ Concept Name/i)).toHaveValue("Kamakhya Artisanal Bakehouse");
    await page.getByRole("button", { name: /Next Stage/i }).click();
    await page.getByRole("button", { name: /Next Stage/i }).click();

    // Stage 3: fill contact & test simulated 500 failure recovery first
    await page.getByLabel(/Full Name/i).fill("Ananya Bora");
    await page.getByLabel(/Business Email/i).fill("ananya@brahmaputrabakes.example");
    await page.getByLabel(/Phone Number/i).fill("+91 98111 22334");
    await page.getByLabel(/Concept Pitch/i).fill("Artisanal sourdough, Assam tea pairings, and midnight viennoiserie counter.");
    await page.getByRole("checkbox").check();

    await page.route("**/api/leasing", async (route) => {
      await route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "Temporary server test failure." }) });
    });
    await page.getByRole("button", { name: /Submit Vendor Enquiry/i }).click();
    await expect(page.getByText(/Temporary server test failure/i)).toBeVisible();

    // Unmock and resubmit cleanly
    await page.unroute("**/api/leasing");
    await page.getByRole("button", { name: /Submit Vendor Enquiry/i }).click();
    await expect(page.getByText(/Your next journey begins\./i)).toBeVisible();
    await expect(page.getByTestId("enquiry-ref")).toContainText(/^TRM-/);
  });

  test("17-19. Mobile nav, reduced motion & responsive viewports without text clipping", async ({ browser }) => {
    test.setTimeout(90_000);

    // Reduced-motion context check
    const reducedCtx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const rPage = await reducedCtx.newPage();
    await rPage.goto("/");
    await expect(rPage.getByRole("button", { name: /Calm Mode/i })).toBeVisible();
    await reducedCtx.close();

    // Multi-viewport responsive + horizontal overflow + hero text clipping check + screenshots
    const viewports = [
      { name: "1440x900", width: 1440, height: 900 },
      { name: "1920x1080", width: 1920, height: 1080 },
      { name: "1280x800", width: 1280, height: 800 },
      { name: "768x1024", width: 768, height: 1024 },
      { name: "390x844", width: 390, height: 844 },
      { name: "360x800", width: 360, height: 800 },
    ];

    for (const vp of viewports) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const p = await ctx.newPage();
      await p.goto("/?progress=0.56");
      await p.waitForSelector('[data-model-ready="true"]', { timeout: 20_000 });
      await p.waitForTimeout(450);

      const layoutIssues = await p.evaluate(() => {
        const vw = window.innerWidth;
        const docOverflow = document.documentElement.scrollWidth > vw + 2;
        const clipped: string[] = [];
        document.querySelectorAll("section h1, section p, section button").forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          // Ignore elements inside intentional horizontal snap rails / pill toolbars
          if (el.closest('[role="group"], [role="tablist"], .snap-x')) return;
          if (rect.right > vw + 2 || rect.left < -2) {
            clipped.push(`${el.tagName}:${(el.textContent || "").slice(0, 32)} right=${Math.round(rect.right)} vw=${vw}`);
          }
        });
        return { docOverflow, clipped };
      });
      expect(layoutIssues.docOverflow, `Horizontal overflow at ${vp.name}`).toBeFalsy();
      expect(layoutIssues.clipped, `Hero text clipping at ${vp.name}: ${layoutIssues.clipped.join("; ")}`).toHaveLength(0);

      await p.screenshot({ path: path.join(SCREENSHOT_DIR, `home-${vp.name}.png`) });

      if (vp.width === 390) {
        await expect(p.getByRole("navigation", { name: "Mobile Quick Dock" })).toBeVisible();
        const menuBtn = p.getByRole("button", { name: /Open navigation menu/i });
        await menuBtn.click();
        await expect(p.getByRole("navigation", { name: "Mobile Navigation" })).toBeVisible();
      }
      await ctx.close();
    }
  });

  test("20. Architectural progress milestones (0.00-1.00) & Explorer/Leasing captures", async ({ browser }) => {
    test.setTimeout(90_000);

    const progCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pPage = await progCtx.newPage();
    await pPage.goto("/");
    await pPage.waitForSelector('[data-model-ready="true"]', { timeout: 20_000 });
    await pPage.waitForTimeout(500);

    for (const prog of ["0.00", "0.33", "0.66", "1.00"]) {
      await pPage.evaluate((val) => {
        window.__TERMINAL_DEBUG__?.setProgress(Number(val));
      }, prog);
      await pPage.waitForTimeout(550);
      await pPage.screenshot({ path: path.join(SCREENSHOT_DIR, `progress-${prog}.png`) });
    }

    await pPage.goto("/outlets");
    await expect(pPage.getByRole("heading", { level: 1 })).toBeVisible();
    await pPage.screenshot({ path: path.join(SCREENSHOT_DIR, "outlets.png") });

    await pPage.goto("/explore");
    await pPage.waitForSelector("canvas", { timeout: 20_000 });
    await pPage.getByRole("button", { name: /Roof Cutaway/i }).click();
    await pPage.waitForTimeout(1200);
    await pPage.screenshot({ path: path.join(SCREENSHOT_DIR, "explore.png") });

    await pPage.goto("/leasing");
    await expect(pPage.getByRole("heading", { name: /The next stop/i })).toBeVisible();
    await pPage.screenshot({ path: path.join(SCREENSHOT_DIR, "leasing.png") });

    await progCtx.close();
  });
});
