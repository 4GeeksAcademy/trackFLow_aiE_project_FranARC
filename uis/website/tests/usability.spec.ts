import { test, expect, type Page } from "@playwright/test";

// ── Helpers ──────────────────────────────────────────────────────────────

async function switchLanguage(page: Page, lang: "es" | "en") {
  const button = page.locator(`[data-language="${lang}"]`);
  await button.click();
  // Wait for the language change to propagate
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
}

async function expectBasicAccessibility(page: Page) {
  // Check that images have alt attributes
  const images = page.locator("img");
  const count = await images.count();
  for (let i = 0; i < count; i++) {
    await expect(images.nth(i)).toHaveAttribute("alt");
  }
  // Check that pages have at least one heading
  await expect(page.locator("h1, h2, h3")).not.toHaveCount(0);
  // Check lang attribute
  await expect(page.locator("html")).toHaveAttribute("lang");
}

// ── Landing Page ─────────────────────────────────────────────────────────

test.describe("Landing page (index.html)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("loads with correct title in Spanish", async ({ page }) => {
    await expect(page).toHaveTitle(/TrackFlow/);
    await expect(page.locator("h1")).toBeVisible();
  });

  test("switches to English and back to Spanish", async ({ page }) => {
    // Default: Spanish
    await expect(page.locator("html")).toHaveAttribute("lang", "es");

    // Switch to English
    await switchLanguage(page, "en");
    await expect(page.locator('[data-i18n="heroTitle"]')).toHaveText(
      /Every delivery deserves a clear answer/
    );

    // Switch back to Spanish
    await switchLanguage(page, "es");
    await expect(page.locator('[data-i18n="heroTitle"]')).toHaveText(
      /Cada envío merece una respuesta clara/
    );
  });

  test("navigation links are present", async ({ page }) => {
    const navLinks = page.locator("nav a");
    const count = await navLinks.count();
    expect(count).toBeGreaterThanOrEqual(3);
  });

  test("hero CTA for recipients links to form with route=b2c", async ({ page }) => {
    const helpLink = page.locator('[data-i18n="heroPrimary"]');
    await expect(helpLink).toHaveAttribute("href", /application\.html\?route=b2c/);
  });

  test("hero CTA for brands scrolls to brands section", async ({ page }) => {
    const brandLink = page.locator('[data-i18n="heroSecondary"]');
    await expect(brandLink).toHaveAttribute("href", "#marcas");
  });

  test("footer contains privacy policy link", async ({ page }) => {
    const privacyLink = page.locator('footer a[href="./privacy.html"]');
    await expect(privacyLink).toBeVisible();
  });

  test("SEO meta tags are present", async ({ page }) => {
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /./
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      /./
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /.+/);
  });

  test("skip link is present", async ({ page }) => {
    const skipLink = page.locator('a[href="#contenido"]');
    await expect(skipLink).toBeVisible();
  });

  test("demo badge is present", async ({ page }) => {
    const badge = page.locator(".badge-demo");
    await expect(badge).toBeVisible();
  });

  test("all images load successfully", async ({ page }) => {
    const images = page.locator("img");
    const count = await images.count();
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      const naturalWidth = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
      expect(naturalWidth).toBeGreaterThan(0);
    }
  });

  test("basic accessibility checks pass", async ({ page }) => {
    await expectBasicAccessibility(page);
  });
});

// ── Form Page ────────────────────────────────────────────────────────────

test.describe("Form page (form.html)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/form.html");
  });

  test("loads and shows step 1 with route selection", async ({ page }) => {
    await expect(page.locator('[data-step="1"]')).toBeVisible();
    await expect(page.locator('[data-i18n="stepChoose"]')).toBeVisible();
    const radios = page.locator('input[name="route"]');
    await expect(radios).toHaveCount(3);
  });

  test("selecting B2C route and completing the full flow", async ({ page }) => {
    // Step 1: select B2C (recipient)
    await page.locator('input[name="route"][value="b2c"]').check({ force: true });
    await page.locator("#next-button").click();

    // Step 2: fill contact details
    await expect(page.locator('[data-step="2"]')).toBeVisible();
    await page.locator("#name").fill("María López");
    await page.locator("#email").fill("maria@example.com");
    await page.locator("#next-button").click();

    // Step 3: fill details — tracking should be visible for B2C
    await expect(page.locator('[data-step="3"]')).toBeVisible();
    await expect(page.locator("#tracking-group")).toBeVisible();
    await page.locator("#reason").selectOption("shipment");
    await page.locator("#tracking").fill("TF-12345");
    await page.locator("#message").fill("Necesito información sobre el estado de mi envío.");
    await page.locator("#next-button").click();

    // Step 4: review
    await expect(page.locator('[data-step="4"]')).toBeVisible();
    await expect(page.locator("#review-list")).toBeVisible();
    await expect(page.locator("#review-list")).toContainText("María López");

    // Submit (demo mode)
    await page.locator("#finish-button").click();
    await expect(page.locator('[data-step="success"]')).toBeVisible();
    await expect(page.locator('[data-i18n="successMessage"]')).toContainText(
      /no se ha enviado/i
    );
  });

  test("B2B support route shows company field but not country", async ({ page }) => {
    await page.locator('input[name="route"][value="b2b-support"]').check({ force: true });
    await page.locator("#next-button").click();

    await expect(page.locator('[data-step="2"]')).toBeVisible();
    await expect(page.locator("#company")).toBeVisible();
    await expect(page.locator("#country")).toBeHidden();
  });

  test("B2B sales route shows both company and country fields", async ({ page }) => {
    await page.locator('input[name="route"][value="b2b-sales"]').check({ force: true });
    await page.locator("#next-button").click();

    await expect(page.locator('[data-step="2"]')).toBeVisible();
    await expect(page.locator("#company")).toBeVisible();
    await expect(page.locator("#country")).toBeVisible();
  });

  test("tracking field visibility depends on reason for B2B support", async ({ page }) => {
    await page.locator('input[name="route"][value="b2b-support"]').check({ force: true });
    await page.locator("#next-button").click();
    // Fill required fields on step 2
    await page.locator("#name").fill("Empresa SL");
    await page.locator("#email").fill("contacto@empresa.com");
    await page.locator("#company").fill("Empresa SL");
    await page.locator("#next-button").click();

    // Step 3: With default empty reason, tracking should be hidden
    await expect(page.locator("#tracking-group")).toBeHidden();

    // Select shipment → tracking appears
    await page.locator("#reason").selectOption("shipment");
    await expect(page.locator("#tracking-group")).toBeVisible();

    // Select other → tracking disappears
    await page.locator("#reason").selectOption("other");
    await expect(page.locator("#tracking-group")).toBeHidden();
  });

  test("validation errors show when submitting without selecting route", async ({ page }) => {
    await page.locator("#next-button").click();
    await expect(page.locator("#error-summary")).toBeVisible();
  });

  test("validation error for short name and invalid email on step 2", async ({ page }) => {
    await page.locator('input[name="route"][value="b2c"]').check({ force: true });
    await page.locator("#next-button").click();

    // Fill with invalid data
    await page.locator("#name").fill("A");
    await page.locator("#email").fill("not-an-email");
    await page.locator("#next-button").click();

    // Error summary should appear
    await expect(page.locator("#error-summary")).toBeVisible();
    // Individual field errors should be visible
    await expect(page.locator("#name-error")).not.toBeHidden();
    await expect(page.locator("#email-error")).not.toBeHidden();
  });

  test("progress bar updates correctly", async ({ page }) => {
    // Step 1: 25%
    await expect(page.locator("#progress-bar")).toHaveAttribute("style", /width:\s*25%/);

    await page.locator('input[name="route"][value="b2c"]').check({ force: true });
    await page.locator("#next-button").click();
    // Step 2: 50%
    await expect(page.locator("#progress-bar")).toHaveAttribute("style", /width:\s*50%/);
  });

  test("back button works correctly", async ({ page }) => {
    await page.locator('input[name="route"][value="b2c"]').check({ force: true });
    await page.locator("#next-button").click();

    // Step 2 visible
    await expect(page.locator('[data-step="2"]')).toBeVisible();

    // Go back
    await page.locator("#back-button").click();
    await expect(page.locator('[data-step="1"]')).toBeVisible();
  });

  test("reset button goes back to step 1 with confirm", async ({ page }) => {
    // Fill some data on step 2
    await page.locator('input[name="route"][value="b2c"]').check({ force: true });
    await page.locator("#next-button").click();
    await page.locator("#name").fill("Test User");

    // Accept confirm dialog and reset
    page.once("dialog", (dialog) => dialog.accept());
    await page.locator("#reset-button").click();

    // Should be back to step 1
    await expect(page.locator('[data-step="1"]')).toBeVisible();
  });

  test("restart button works after success", async ({ page }) => {
    // Complete the flow
    await page.locator('input[name="route"][value="b2c"]').check({ force: true });
    await page.locator("#next-button").click();
    await page.locator("#name").fill("Test User");
    await page.locator("#email").fill("test@example.com");
    await page.locator("#next-button").click();
    await page.locator("#reason").selectOption("shipment");
    await page.locator("#tracking").fill("TF-12345");
    await page.locator("#message").fill("This is a test message for validation.");
    await page.locator("#next-button").click();
    await page.locator("#finish-button").click();

    // Success state
    await expect(page.locator('[data-step="success"]')).toBeVisible();
    await expect(page.locator("#restart-button")).toBeVisible();

    // Click restart
    await page.locator("#restart-button").click();
    await expect(page.locator('[data-step="1"]')).toBeVisible();
    await expect(page.locator("#reset-button")).toBeVisible();
  });

  test("language switch works in form", async ({ page }) => {
    await switchLanguage(page, "en");
    await expect(page.locator('[data-i18n="formTitle"]')).toHaveText(
      /Tell us how we can help/
    );

    await switchLanguage(page, "es");
    await expect(page.locator('[data-i18n="formTitle"]')).toHaveText(
      /Cuéntanos cómo podemos orientarte/
    );
  });

  test("skip link is present in form", async ({ page }) => {
    const skipLink = page.locator('a[href="#contenido"]');
    await expect(skipLink).toBeVisible();
  });

  test("basic accessibility checks pass", async ({ page }) => {
    await expectBasicAccessibility(page);
  });

  test("form privacy notice is visible", async ({ page }) => {
    const notice = page.locator('[role="note"]');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText(/demostración|demo/i);
  });

  test("direct route query param skips to step 2", async ({ page }) => {
    await page.goto("/form.html?route=b2c");
    // Should skip to step 2 (showStep(2, false))
    await expect(page.locator('[data-step="2"]')).toBeVisible();
    // B2C radio should be pre-selected
    await expect(page.locator('input[name="route"][value="b2c"]')).toBeChecked();
  });

  test("valid route param works for all routes", async ({ page }) => {
    const routes = ["b2c", "b2b-support", "b2b-sales"];
    for (const route of routes) {
      await page.goto(`/form.html?route=${route}`);
      await expect(page.locator(`input[name="route"][value="${route}"]`)).toBeChecked();
    }
  });

  test("footer contains privacy link", async ({ page }) => {
    const privacyLink = page.locator('footer a[href="./privacy.html"]');
    await expect(privacyLink).toBeVisible();
  });

  test("review step shows collected data", async ({ page }) => {
    // Complete form with known data
    await page.locator('input[name="route"][value="b2c"]').check({ force: true });
    await page.locator("#next-button").click();
    await page.locator("#name").fill("Ana García");
    await page.locator("#email").fill("ana@example.com");
    await page.locator("#next-button").click();
    await page.locator("#reason").selectOption("delivery");
    await page.locator("#tracking").fill("TF-98765");
    await page.locator("#message").fill("Problema con la entrega del paquete.");
    await page.locator("#next-button").click();

    // Step 4: verify review content
    await expect(page.locator("#review-list")).toContainText("Ana García");
    await expect(page.locator("#review-list")).toContainText("ana@example.com");
    await expect(page.locator("#review-list")).toContainText("TF-98765");
  });
});

// ── Privacy Page ─────────────────────────────────────────────────────────

test.describe("Privacy page (privacy.html)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/privacy.html");
  });

  test("loads with correct title in Spanish", async ({ page }) => {
    const esBlock = page.locator('[data-i18n-container="es"]');
    await expect(esBlock.locator("h1")).toContainText(/Política de privacidad/);
  });

  test("switches language and shows correct content block", async ({ page }) => {
    // Spanish visible by default
    const esBlock = page.locator('[data-i18n-container="es"]');
    await expect(esBlock).toBeVisible();

    // Switch to English
    await switchLanguage(page, "en");
    const enBlock = page.locator('[data-i18n-container="en"]');
    await expect(enBlock).toBeVisible();
    await expect(esBlock).toBeHidden();
    await expect(enBlock.locator("h1")).toContainText(/Privacy Policy/);
  });

  test("demo banner is visible", async ({ page }) => {
    const banner = page.locator(".bg-amber-50");
    await expect(banner.first()).toBeVisible();
  });

  test("privacy sections are present in Spanish", async ({ page }) => {
    const headings = page.locator('[data-i18n-container="es"] h2');
    const count = await headings.count();
    expect(count).toBeGreaterThanOrEqual(6);
  });

  test("email links are present", async ({ page }) => {
    const emailLinks = page.locator('a[href^="mailto:"]');
    await expect(emailLinks.first()).toBeVisible();
  });

  test("back to home link works", async ({ page }) => {
    const homeLink = page.locator('a[href="./index.html"]').first();
    await expect(homeLink).toBeVisible();
  });

  test("basic accessibility checks pass", async ({ page }) => {
    await expectBasicAccessibility(page);
  });

  test("footer contains privacy link", async ({ page }) => {
    const footerLink = page.locator('footer a[href="./privacy.html"]');
    await expect(footerLink).toBeVisible();
  });
});

// ── Cross-page and responsive ────────────────────────────────────────────

test.describe("Cross-page and responsive checks", () => {
  test("all pages have valid HTML lang attribute", async ({ page }) => {
    for (const path of ["/", "/form.html", "/privacy.html"]) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang");
    }
  });

  test("all pages have visible skip links", async ({ page }) => {
    for (const path of ["/", "/form.html", "/privacy.html"]) {
      await page.goto(path);
      const skipLink = page.locator('a[href="#contenido"]');
      await expect(skipLink).toBeVisible();
    }
  });

  test("sitemap.xml is valid", async ({ page }) => {
    const response = await page.goto("/sitemap.xml");
    expect(response?.status()).toBe(200);
    const text = await response?.text();
    expect(text).toContain("<urlset");
    expect(text).toContain("trackflow.example.com");
    expect(text).toContain("privacy");
  });

  test("robots.txt is valid", async ({ page }) => {
    const response = await page.goto("/robots.txt");
    expect(response?.status()).toBe(200);
    const text = await response?.text();
    expect(text).toContain("Sitemap");
  });

  test("mobile viewport renders without errors", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    // The nav is hidden on mobile (md:flex), so check main content is visible
    const main = page.locator("main");
    await expect(main).toBeVisible();
    // All images should still load
    const images = page.locator("img");
    const count = await images.count();
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      const naturalWidth = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
      expect(naturalWidth).toBeGreaterThan(0);
    }
  });
});

// ── API Backend Tests (require API server at $API_URL) ───────────────────

test.describe("Backend API", () => {
  const API_URL = process.env.API_URL || "http://localhost:3001";

  test("POST /api/contact accepts valid submission", async ({ request }) => {
    const response = await request.post(`${API_URL}/api/contact`, {
      data: {
        route: "b2c",
        name: "Test User",
        email: "test@example.com",
        reason: "shipment",
        tracking: "TF-99999",
        message: "This is a test submission for validation purposes.",
      },
    });
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.id).toMatch(/^TF-/);
  });

  test("POST /api/contact rejects invalid submission", async ({ request }) => {
    const response = await request.post(`${API_URL}/api/contact`, {
      data: { route: "invalid" },
    });
    expect(response.status()).toBe(422);
    const body = await response.json();
    expect(body.success).toBe(false);
    expect(body.errors.length).toBeGreaterThan(0);
  });

  test("GET /api/health returns ok", async ({ request }) => {
    const response = await request.get(`${API_URL}/api/health`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.status).toBe("ok");
  });

  test("GET /api/contact returns list", async ({ request }) => {
    const response = await request.get(`${API_URL}/api/contact`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(typeof body.count).toBe("number");
  });
});