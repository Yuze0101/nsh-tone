import { expect, open, test } from "nsh/test";

async function disabledPress(app: Awaited<ReturnType<typeof open>>, selector: string): Promise<string> {
  try {
    await app.press(selector);
    return "";
  } catch (e) {
    return String((e as { code?: string }).code ?? e);
  }
}

test("ToneStepper renders horizontal steps with status badges, labels, meta and clickable navigation", async () => {
  const app = await open("./entries/stepper.tsx", { colorScheme: "light", width: 900, height: 1600, platform: "linux" });
  await app.waitFor("text:Stepper fixtures", { timeout: 3000 });

  // Root landmark and three clickable step buttons.
  const root = app.accessibility("id:st-basic")!;
  expect(root.role).toBe("list");
  expect(root.label).toBe("Steps");
  expect(app.accessibility("id:st-basic-step-repo")!.role).toBe("button");
  expect(app.accessibility("id:st-basic-step-repo")!.label).toBe("Completed Repository GitHub");
  expect(app.accessibility("id:st-basic-step-build")!.label).toBe("2 Build Vite 8");
  expect(app.accessibility("id:st-basic-step-build")!.current).toBe("step");
  expect(app.accessibility("id:st-basic-step-deploy")!.label).toBe("3 Deploy Workers");
  expect(app.accessibility("id:st-basic-step-deploy")!.current).toBeUndefined();
  expect(app.accessibility("id:st-basic-step-build")!.disabled).toBe(false);

  // Done badge: primary fill + border, check icon, no number.
  const doneBadge = app.layout("id:st-basic-step-repo-badge")!;
  expect(doneBadge.width).toBe(24);
  expect(doneBadge.height).toBe(24);
  expect(app.viewStyle("id:st-basic-step-repo-badge")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:st-basic-step-repo-badge")!.borderColors![0]).toBe("#09090bff");
  expect(app.viewStyle("id:st-basic-step-repo-badge")!.cornerRadii).toEqual([12, 12, 12, 12]);
  expect(app.shows("id:st-basic-step-repo-badge-icon")).toBe(true);
  expect(app.shows("id:st-basic-step-repo-badge-index")).toBe(false);

  // Active badge: surface fill, primary border, 3pt selected ring, scale 1.05, index 2.
  const activeBadge = app.viewStyle("id:st-basic-step-build-badge")!;
  expect(activeBadge.backgroundColor).toBe("#ffffffff");
  expect(activeBadge.borderColors![0]).toBe("#09090bff");
  expect(activeBadge.boxShadow![0]!.spread).toBe(3);
  expect(activeBadge.boxShadow![0]!.color).toBe("#09090b0f");
  expect(app.texts("id:st-basic-step-build-badge-index")).toContain("2");
  const activeText = app.spanStyle("id:st-basic-step-build-badge-index >> text:2 >> nth=0")!;
  expect(activeText.fontSize).toBe(12);
  expect(activeText.fontWeight).toBe(600);
  expect(activeText.color).toBe("#09090bff");

  // Pending badge: surface fill, strong border, muted index 3.
  const pendingBadge = app.viewStyle("id:st-basic-step-deploy-badge")!;
  expect(pendingBadge.backgroundColor).toBe("#ffffffff");
  expect(pendingBadge.borderColors![0]).toBe("#d4d4d8ff");
  const pendingText = app.spanStyle("id:st-basic-step-deploy-badge-index >> text:3 >> nth=0")!;
  expect(pendingText.color).toBe("#505056ff");

  // Labels and meta typography/colors.
  const activeLabel = app.spanStyle("id:st-basic-step-build-label >> text:Build >> nth=0")!;
  expect(activeLabel.fontSize).toBe(14);
  expect(activeLabel.fontWeight).toBe(500);
  expect(activeLabel.color).toBe("#09090bff");
  const pendingLabel = app.spanStyle("id:st-basic-step-deploy-label >> text:Deploy >> nth=0")!;
  expect(pendingLabel.color).toBe("#323236ff");
  const meta = app.spanStyle("id:st-basic-step-build-meta >> text:Vite 8 >> nth=0")!;
  expect(meta.fontSize).toBe(13);
  expect(meta.color).toBe("#505056ff");

  // Connectors: two rails, their fills coloured primary; done fill full, active/pending hidden via scale.
  expect(app.shows("id:st-basic-connector-0")).toBe(true);
  expect(app.shows("id:st-basic-connector-1")).toBe(true);
  expect(app.shows("id:st-basic-connector-2")).toBe(false);
  expect(app.viewStyle("id:st-basic-connector-0")!.backgroundColor).toBe("#e8e8ebff");
  expect(app.viewStyle("id:st-basic-connector-0-fill")!.backgroundColor).toBe("#09090bff");
  expect(app.layout("id:st-basic-connector-0")!.height).toBeLessThanOrEqual(2);
  expect(app.layout("id:st-basic-connector-0")!.width).toBeGreaterThanOrEqual(20);

  // Horizontal layout: badges share a row; clickable steps press, update currentIndex and log.
  expect(app.layout("id:st-basic-step-repo-badge")!.y).toBe(app.layout("id:st-basic-step-build-badge")!.y);
  expect(app.layout("id:st-basic-step-build")!.x).toBeGreaterThan(app.layout("id:st-basic-step-repo")!.x);
  expect(app.texts("id:st-basic-status")).toContain("index 1 · log none");
  await app.press("id:st-basic-step-deploy");
  await app.waitUntil(() => app.texts("id:st-basic-status").includes("index 2 · log click 2"), { timeout: 1500 });
  expect(app.accessibility("id:st-basic-step-deploy")!.current).toBe("step");
  expect(app.accessibility("id:st-basic-step-build")!.label).toBe("Completed Build Vite 8");
  expect(app.accessibility("id:st-basic-step-repo")!.label).toBe("Completed Repository GitHub");
  await app.press("id:st-basic-step-repo");
  await app.waitUntil(() => app.texts("id:st-basic-status").includes("index 0 · log click 0"), { timeout: 1500 });
  expect(app.accessibility("id:st-basic-step-repo")!.current).toBe("step");
  expect(app.accessibility("id:st-basic-step-build")!.label).toBe("2 Build Vite 8");

  // Hover on a clickable pending step lifts its label to ink; leaving restores secondary.
  await app.press("id:st-basic-step-build");
  await app.waitUntil(() => app.texts("id:st-basic-status").includes("index 1 · log click 1"), { timeout: 1500 });
  expect(app.spanStyle("id:st-basic-step-deploy-label >> text:Deploy >> nth=0")!.color).toBe("#323236ff");
  await app.hover("id:st-basic-step-deploy");
  await app.waitUntil(
    () => app.spanStyle("id:st-basic-step-deploy-label >> text:Deploy >> nth=0")!.color === "#09090bff",
    { timeout: 1500 }
  );
  await app.hover("id:root-title");
  await app.waitUntil(
    () => app.spanStyle("id:st-basic-step-deploy-label >> text:Deploy >> nth=0")!.color === "#323236ff",
    { timeout: 1500 }
  );
});

test("ToneStepper supports explicit statuses, vertical descriptions and error connectors", async () => {
  const app = await open("./entries/stepper.tsx", { colorScheme: "light", width: 900, height: 1600, platform: "linux" });
  await app.waitFor("text:Stepper fixtures", { timeout: 3000 });

  // Explicit statuses override currentIndex 0.
  expect(app.accessibility("id:st-explicit-step-a")!.label).toBe("Completed Done A1");
  expect(app.accessibility("id:st-explicit-step-b")!.label).toBe("Error Failed Fix the build");
  expect(app.accessibility("id:st-explicit-step-d")!.label).toBe("4 Active");
  expect(app.accessibility("id:st-explicit-step-d")!.current).toBe("step");
  expect(app.accessibility("id:st-explicit-step-a")!.current).toBeUndefined();
  expect(app.texts("id:st-explicit-step-c-badge-index")).toContain("3");

  // Error badge: danger-soft fill, danger border, alert icon and danger label/description.
  const errorBadge = app.viewStyle("id:st-explicit-step-b-badge")!;
  expect(errorBadge.backgroundColor).toBe("#fdf1f2ff");
  expect(errorBadge.borderColors![0]).toBe("#ce2d32ff");
  expect(app.shows("id:st-explicit-step-b-badge-icon")).toBe(true);
  const errorLabel = app.spanStyle("id:st-explicit-step-b-label >> text:Failed >> nth=0")!;
  expect(errorLabel.color).toBe("#bf2328ff");
  expect(app.texts("id:st-explicit-step-b-desc")).toContain("Fix the build");
  expect(app.spanStyle("id:st-explicit-step-b-desc >> text:Fix the build >> nth=0")!.fontSize).toBe(14);
  expect(app.spanStyle("id:st-explicit-step-b-desc >> text:Fix the build >> nth=0")!.color).toBe("#505056ff");

  // Done connector fill primary; error fill danger; active/pending connector fills primary (hidden scale).
  expect(app.viewStyle("id:st-explicit-connector-0-fill")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:st-explicit-connector-1-fill")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:st-explicit-connector-2-fill")!.backgroundColor).toBe("#09090bff");

  await app.press("id:st-explicit-step-c");
  await app.waitUntil(() => app.texts("id:st-explicit-log").includes("explicit explicit 2"), { timeout: 1500 });

  // Vertical stack: statuses, absolute connectors, descriptions and clickability.
  const vroot = app.accessibility("id:st-vertical")!;
  expect(vroot.role).toBe("list");
  expect(vroot.label).toBe("Steps");
  expect(app.accessibility("id:st-vertical-step-build")!.current).toBe("step");
  expect(app.accessibility("id:st-vertical-step-build")!.label).toBe("2 Build Vite 8 Compile assets");
  expect(app.accessibility("id:st-vertical-step-deploy")!.label).toBe("Error Deploy Retry the upload");
  expect(app.texts("id:st-vertical-step-repo-desc")).toContain("Pick a source");
  expect(app.texts("id:st-vertical-step-build-desc")).toContain("Compile assets");
  expect(app.texts("id:st-vertical-step-deploy-desc")).toContain("Retry the upload");
  const repoBadge = app.layout("id:st-vertical-step-repo-badge")!;
  const buildBadge = app.layout("id:st-vertical-step-build-badge")!;
  expect(buildBadge.y).toBeGreaterThan(repoBadge.y);
  expect(buildBadge.x).toBe(repoBadge.x);
  // Vertical connector sits between the badges at x = row + 11 with a 1.5pt width.
  const row = app.layout("id:st-vertical-item-0")!;
  const conn0 = app.layout("id:st-vertical-connector-0")!;
  expect(conn0.x).toBeCloseTo(row.x + 11, 1);
  expect(conn0.width).toBeLessThanOrEqual(2);
  expect(conn0.height).toBeGreaterThan(20);
  expect(app.shows("id:st-vertical-connector-3")).toBe(false);
  // Vertical description line height is relaxed (22) and sits under the label.
  expect(app.spanStyle("id:st-vertical-step-build-desc >> text:Compile assets >> nth=0")!.lineHeight).toBe(22);
  expect(app.layout("id:st-vertical-step-build-desc")!.y).toBeGreaterThan(app.layout("id:st-vertical-step-build-label")!.y);
  await app.press("id:st-vertical-step-review");
  await app.waitUntil(() => app.texts("id:st-vertical-log").includes("vertical v 2"), { timeout: 1500 });
});

test("ToneStepper handles disabled steps, static steps, locale copy, labels and bounds", async () => {
  const app = await open("./entries/stepper.tsx", { colorScheme: "light", width: 900, height: 1600, platform: "linux" });
  await app.waitFor("text:Stepper fixtures", { timeout: 3000 });

  // Disabled step: 45% opacity, disabled state, refuses presses; neighbours stay clickable.
  expect(app.viewStyle("id:st-disabled-step-b")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.accessibility("id:st-disabled-step-b")!.disabled).toBe(true);
  expect(app.accessibility("id:st-disabled-step-a")!.disabled).toBe(false);
  expect(await disabledPress(app, "id:st-disabled-step-b")).toBe("ERR_NSH_TEST_DISABLED");
  await app.press("id:st-disabled-step-c");
  await app.waitUntil(() => app.texts("id:st-disabled-log").includes("disabled enabled 2"), { timeout: 1500 });
  await app.press("id:st-disabled-step-a");
  await app.waitUntil(() => app.texts("id:st-disabled-log").includes("disabled enabled 0"), { timeout: 1500 });

  // Without onStepClick every step is a disabled button (no 45% dim) and cannot be pressed.
  expect(app.viewStyle("id:st-static-step-three")!.opacity).toBe(1);
  expect(app.accessibility("id:st-static-step-two")!.disabled).toBe(true);
  expect(app.accessibility("id:st-static-step-two")!.current).toBe("step");
  expect(app.accessibility("id:st-static-step-two")!.label).toBe("2 Two");
  expect(await disabledPress(app, "id:st-static-step-three")).toBe("ERR_NSH_TEST_DISABLED");
  // Static pending label does not lift on hover.
  await app.hover("id:st-static-step-three");
  await new Promise((r) => setTimeout(r, 120));
  expect(app.spanStyle("id:st-static-step-three-label >> text:Three >> nth=0")!.color).toBe("#323236ff");
  await app.hover("id:root-title");

  // Chinese copy and accessible labels.
  expect(app.accessibility("id:st-zh")!.label).toBe("步骤进度");
  expect(app.accessibility("id:st-zh-step-repo")!.label).toBe("已完成 选择仓库 GitHub");
  expect(app.accessibility("id:st-zh-step-build")!.label).toBe("2 构建配置 Vite 8");
  expect(app.accessibility("id:st-zh-step-deploy")!.label).toBe("3 部署上线 Workers");

  // Label overrides (ariaLabel wins) and bounds: negative currentIndex all pending; past end all done.
  expect(app.accessibility("id:st-aria")!.label).toBe("Checkout steps");
  expect(app.accessibility("id:st-bounds-step-a")!.label).toBe("1 A");
  expect(app.accessibility("id:st-bounds-step-a")!.current).toBeUndefined();
  expect(app.accessibility("id:st-over-step-a")!.label).toBe("Completed A");
  expect(app.accessibility("id:st-over-step-b")!.label).toBe("Completed B");

  // Custom JSX description renders as given under the badge column.
  expect(app.shows("id:st-desc-custom")).toBe(true);
  expect(app.texts("id:st-desc-custom")).toContain("Rich description");
  expect(app.layout("id:st-desc-custom")!.x).toBeGreaterThan(app.layout("id:st-custom-desc-step-a-badge")!.x);
});

test("ToneStepper hinges horizontally on narrow screens and recolours in dark scheme", async () => {
  const app = await open("./entries/stepper-narrow.tsx", { colorScheme: "light", width: 390, height: 400, platform: "linux" });
  await app.waitFor("text:narrow stepper fixture", { timeout: 3000 });
  const root = app.layout("id:st-narrow")!;
  expect(root.width).toBeLessThanOrEqual(358);
  const row = app.layout("id:st-narrow-row")!;
  expect(row.width).toBeGreaterThan(root.width);
  // All five step badges stay on one horizontal row (scrolling instead of wrapping).
  const ys = [0, 1, 2, 3, 4].map((i) => app.layout(`id:st-narrow-item-${i}`)!.y);
  expect(new Set(ys).size).toBe(1);
  expect(app.layout("id:st-narrow-item-4")!.x).toBeGreaterThan(root.width);

  const dark = await open("./entries/stepper.tsx", { colorScheme: "dark", width: 900, height: 1600, platform: "linux" });
  await dark.waitFor("text:Stepper fixtures", { timeout: 3000 });
  expect(dark.viewStyle("id:st-basic-step-repo-badge")!.backgroundColor).toBe("#fafafaff");
  expect(dark.spanStyle("id:st-basic-step-build-label >> text:Build >> nth=0")!.color).toBe("#fafafaff");
  expect(dark.spanStyle("id:st-basic-step-deploy-label >> text:Deploy >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(dark.viewStyle("id:st-basic-step-deploy-badge")!.borderColors![0]).toBe("#3f3f44ff");
  expect(dark.spanStyle("id:st-basic-step-deploy-badge-index >> text:3 >> nth=0")!.color).toBe("#b4b4baff");
  expect(dark.viewStyle("id:st-basic-connector-0")!.backgroundColor).toBe("#262629ff");
  expect(dark.viewStyle("id:st-basic-connector-0-fill")!.backgroundColor).toBe("#fafafaff");
  await dark.press("id:toggle-scheme");
  await dark.waitUntil(() => dark.viewStyle("id:st-basic-step-repo-badge")?.backgroundColor === "#09090bff", { timeout: 1500 });
  expect(dark.spanStyle("id:st-basic-step-build-label >> text:Build >> nth=0")!.color).toBe("#09090bff");
});
