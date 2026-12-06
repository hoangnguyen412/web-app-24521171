import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("renders, plays, scrolls, filters and compares zones", async ({
  page,
}, testInfo) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const feed = page.getByRole("main");
  const videos = page.locator("video");
  await expect(page.getByRole("article")).toHaveCount(3);
  await expect(page.getByText("DEMO · NOT EVIDENCE")).toHaveCount(3);
  const controls = page.getByRole("button", {
    name: "Unmute Every frame has a story.",
    exact: true,
  });
  await controls.click();
  await expect
    .poll(() => videos.first().evaluate((v) => v.readyState))
    .toBeGreaterThanOrEqual(2);
  await expect.poll(() => videos.first().evaluate((v) => !v.paused)).toBe(true);
  await expect.poll(() => videos.nth(1).evaluate((v) => v.paused)).toBe(true);
  const styles = await feed.evaluate((el) => ({
    height: el.clientHeight,
    viewport: window.innerHeight,
    snap: getComputedStyle(el).scrollSnapType,
  }));
  expect(Math.abs(styles.height - styles.viewport)).toBeLessThanOrEqual(1);
  expect(styles.snap).toBe("y mandatory");
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-initial.png`,
    fullPage: true,
  });
  await feed.evaluate((el) => {
    el.scrollTop = el.querySelector("article").clientHeight;
  });
  await expect.poll(() => videos.first().evaluate((v) => v.paused)).toBe(true);
  await expect.poll(() => videos.nth(1).evaluate((v) => !v.paused)).toBe(true);
  await page.getByRole("button", { name: "Himass", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(
    page.getByRole("button", {
      name: "Mute Every frame has a story.",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Finals", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByText("DESYNC", { exact: true })).toBeVisible();
  await page
    .getByLabel("Comparison zone (demo baselines)")
    .selectOption("europe");
  await expect(page.getByText("+3.3°", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "TanVuu", exact: true }).click();
  await page.getByRole("button", { name: "Group stage", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "No clips here yet." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByRole("article")).toHaveCount(3);
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("keyboard, reduced motion, aria state and automated WCAG checks", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("article")).toHaveCount(3);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to reels" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  expect(
    await page
      .locator("video")
      .first()
      .evaluate((video) => video.paused),
  ).toBe(true);
  const player = page.getByRole("button", { name: "Himass", exact: true });
  await player.focus();
  await page.keyboard.press("Enter");
  await expect(player).toHaveAttribute("aria-pressed", "true");
  const firstPlay = page.getByRole("button", {
    name: "Play Every frame has a story.",
    exact: true,
  });
  await firstPlay.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Pause Every frame has a story." }),
  ).toHaveAttribute("aria-pressed", "true");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-accessibility.png`,
    fullPage: true,
  });
});

test("loading, HTTP failure, invalid payload and retry are visible", async ({
  page,
}) => {
  let phase = "loading";
  let release;
  const loadingGate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/fixtures/reels.json", async (route) => {
    const requestPhase = phase;
    if (requestPhase === "loading") {
      await loadingGate;
      await route.fulfill({ status: 503, body: "unavailable" });
    } else if (requestPhase === "invalid") {
      await route.fulfill({ json: { invalid: true } });
    } else await route.fulfill({ json: [] });
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByText("Loading the archive…", { exact: true }),
  ).toBeVisible();
  release();
  await expect(page.getByRole("alert")).toContainText("HTTP 503");
  phase = "invalid";
  await page.getByRole("button", { name: "Retry loading" }).click();
  await expect(page.getByRole("alert")).toContainText("Expected a reels array");
  phase = "empty";
  await page.getByRole("button", { name: "Retry loading" }).click();
  await expect(
    page.getByRole("heading", { name: "No clips here yet." }),
  ).toBeVisible();
});
