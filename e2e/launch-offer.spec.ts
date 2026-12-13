import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

/* The launch offer on /pricing — free Pro for the first 50 students — at a
   phone width and a desktop width, against the test backend
   (playwright.config.ts). Every number on screen comes from that backend. */

const BACKEND = `http://localhost:${process.env.E2E_BACKEND_PORT ?? 3011}`;
const PASSWORD = "e2e-password-123";
const STUDENT = { fresh: "fresh@e2e.test", returning: "returning@e2e.test" };

async function reset(request: APIRequestContext, body: { claimed?: number; cap?: number } = {}) {
  const res = await request.post(`${BACKEND}/__e2e/reset`, { data: body });
  expect(res.ok()).toBeTruthy();
}

/** Other students' claims only: whoever is signed in stays signed in. */
async function setClaimed(request: APIRequestContext, claimed: number) {
  const res = await request.post(`${BACKEND}/__e2e/claims`, { data: { claimed } });
  expect(res.ok()).toBeTruthy();
}

const proCard = (page: Page) => page.locator("#plan-pro");
const counter = (page: Page) => page.getByTestId("offer-counter");

async function signIn(page: Page, email: string) {
  // Arrives in sign-up mode (a new visitor's likely case): switch to sign in.
  const toggle = page.getByRole("button", { name: "Sign in", exact: true });
  if (await toggle.isVisible()) await toggle.click();
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(PASSWORD);
  await page.locator("form").getByRole("button", { name: "Sign in" }).click();
}

test.beforeEach(async ({ request }) => {
  await reset(request);
});

test("a visitor sees the real counter on the Pro card", async ({ page }) => {
  await page.goto("/pricing");
  const pro = proCard(page);
  await expect(counter(page)).toHaveText("37 of 50 claimed");
  await expect(pro.getByText("Launch offer")).toBeVisible();
  await expect(pro.getByText("for the first 50 students")).toBeVisible();
  await expect(pro.getByTestId("offer-price")).toContainText("₹399");
  await expect(pro.getByTestId("offer-price")).toContainText("₹0");
  await expect(pro.getByRole("button", { name: "Claim free Pro" })).toBeVisible();

  const bar = pro.getByRole("progressbar");
  await expect(bar).toHaveAttribute("aria-valuenow", "37");
  await expect(bar).toHaveAttribute("aria-valuemax", "50");
  await expect(counter(page)).toHaveAttribute("aria-live", "polite");
});

test("sign in from the card, claim, and Pro is active", async ({ page }) => {
  await page.goto("/pricing");
  await proCard(page).getByRole("button", { name: "Claim free Pro" }).click();
  await expect(page).toHaveURL(/\/login\?mode=signup&next=/);
  await signIn(page, STUDENT.fresh);

  // Back on /pricing, the claim carries on by itself.
  await expect(page).toHaveURL(/\/pricing\?offer=launch_free$/);
  await expect(page.getByTestId("offer-claimed")).toContainText("Free Pro is yours until");
  await expect(proCard(page).getByRole("button", { name: "Go to app" })).toBeVisible();

  // The account the app reads (GET /user) is on Pro now.
  const me = await page.request.get(`${BACKEND}/user`);
  expect(me.ok()).toBeTruthy();
  const { membership } = await me.json();
  expect(membership?.plan?.name).toBe("Pro");
  expect(membership?.plan?.price).toBeGreaterThan(0);

  // And the public counter moved with it.
  const pub = await (await page.request.get(`${BACKEND}/api/offers/launch-free`)).json();
  expect(pub.claimed).toBe(38);

  // Claiming again changes nothing.
  await page.reload();
  await expect(page.getByTestId("offer-claimed")).toBeVisible();
  await expect(proCard(page).getByRole("button", { name: "Claim free Pro" })).toHaveCount(0);
});

test("not eligible: told why, offered Pro at ₹399", async ({ page }) => {
  await page.goto("/login?mode=signin&next=%2Fpricing");
  await signIn(page, STUDENT.returning);
  await expect(page).toHaveURL(/\/pricing$/);
  const pro = proCard(page);
  await expect(pro.getByTestId("offer-ineligible")).toContainText("has had a paid plan before");
  await expect(pro.getByRole("link", { name: "Upgrade to Pro" })).toBeVisible();
  await expect(pro.getByTestId("offer-price")).toHaveCount(0);
  await expect(pro).toContainText("₹399");
  await expect(counter(page)).toHaveText("37 of 50 claimed");
});

test("full: the offer is gone and Pro is ₹399 as usual", async ({ page, request }) => {
  await reset(request, { claimed: 50 });
  await page.goto("/pricing");
  const pro = proCard(page);
  await expect(pro.getByRole("button", { name: "Upgrade to Pro" })).toBeVisible();
  await expect(pro.getByTestId("launch-offer")).toHaveCount(0);
  await expect(pro).toContainText("₹399");
  await expect(pro.getByText("₹0")).toHaveCount(0);
});

test("spots run out while the page is open: the card says so and nobody is charged", async ({ page, request }) => {
  await page.goto("/login?mode=signin&next=%2Fpricing");
  await signIn(page, STUDENT.fresh);
  await expect(counter(page)).toHaveText("37 of 50 claimed");
  // Meanwhile the last spots go to others (the page doesn't know yet).
  await setClaimed(request, 50);
  await proCard(page).getByRole("button", { name: "Claim free Pro" }).click();
  await expect(page.getByTestId("offer-notice")).toContainText("claimed just now");
  await expect(page.getByTestId("offer-notice")).toContainText("haven't been charged");
  await expect(proCard(page).getByRole("link", { name: "Upgrade to Pro" })).toBeVisible();
  await expect(page).toHaveURL(/\/pricing$/); // never sent to checkout by itself
});

test("when the counter can't be read, the offer is hidden — never a guess", async ({ page }) => {
  await page.route("**/api/offers/launch-free", (route) => route.fulfill({ status: 503, body: "{}" }));
  await page.goto("/pricing");
  const pro = proCard(page);
  await expect(pro.getByTestId("launch-offer")).toHaveCount(0);
  await expect(pro.getByRole("button", { name: "Upgrade to Pro" })).toBeVisible();
  await expect(pro).toContainText("₹399");
});

test("numbers that don't add up are not shown", async ({ page }) => {
  await page.route("**/api/offers/launch-free", (route) =>
    route.fulfill({ json: { success: true, enabled: true, cap: 50, claimed: 38, remaining: 30, endsAt: null, days: 30 } }),
  );
  await page.goto("/pricing");
  await expect(proCard(page).getByTestId("launch-offer")).toHaveCount(0);
});

test("the counter refreshes while the tab is open", async ({ page, request }) => {
  await page.clock.install();
  await page.goto("/pricing");
  await expect(counter(page)).toHaveText("37 of 50 claimed");
  await setClaimed(request, 41);
  await page.clock.runFor(46_000);
  await expect(counter(page)).toHaveText("41 of 50 claimed");
  await expect(proCard(page).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "41");
});

test("responsive: every width, Pro first when stacked, no sideways scroll, 44px targets", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-1440", "walks every width itself");
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pricing");
    await expect(counter(page)).toHaveText("37 of 50 claimed");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `sideways scroll at ${width}px`).toBeLessThanOrEqual(0);

    const pro = await proCard(page).boundingBox();
    const free = await page.getByRole("heading", { name: "Free", exact: true }).boundingBox();
    if (width < 1024) expect(pro!.y, `Pro first at ${width}px`).toBeLessThan(free!.y);
    else expect(pro!.x, `Pro last, side by side, at ${width}px`).toBeGreaterThan(free!.x);

    for (const button of await page.locator("#pricing").getByRole("button").all()) {
      const box = await button.boundingBox();
      expect(box!.height, `tap target at ${width}px`).toBeGreaterThanOrEqual(44);
    }
    await page.screenshot({ path: info.outputPath(`pricing-${width}.png`), fullPage: true });
  }
});

test("keyboard: the claim button shows focus", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-1440", "keyboard on desktop");
  await page.goto("/pricing");
  const claim = proCard(page).getByRole("button", { name: "Claim free Pro" });
  await claim.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(claim).toBeFocused();
  const ring = await claim.evaluate((el) => getComputedStyle(el).boxShadow);
  expect(ring).not.toBe("none");
});

test("dark colour scheme: the offer keeps its contrast", async ({ page }, info) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/pricing");
  await expect(counter(page)).toHaveText("37 of 50 claimed");
  const colours = await page.getByTestId("launch-offer").evaluate((el) => {
    const badge = el.querySelector("p")!;
    return { badgeText: getComputedStyle(badge).color, badgeBg: getComputedStyle(badge).backgroundColor };
  });
  // The site is light-only: the offer must not pick up dark-mode colours.
  expect(colours.badgeText).toBe("rgb(26, 24, 21)");
  expect(colours.badgeBg).toBe("rgb(243, 239, 230)");
  await proCard(page).screenshot({ path: info.outputPath("pro-dark.png") });
});
