import { expect, open, test } from "nsh/test";
import {
  formatKpiNumber,
  formatKpiValue,
  kpiDeltaIcon,
  kpiHeroFontSize,
  kpiSparklineGeometry,
} from "nsh-tone";

test("ToneKpiCard formats numbers, deltas, sparkline geometry and hero sizes", () => {
  // Numbers: comma grouping, fixed decimals or up to 3 fraction digits, U+2212 minus, em-dash fallback.
  expect(formatKpiNumber(0)).toBe("0");
  expect(formatKpiNumber(1482)).toBe("1,482");
  expect(formatKpiNumber(1234.5678)).toBe("1,234.568");
  expect(formatKpiNumber(1234.5, { decimals: 2 })).toBe("1,234.50");
  expect(formatKpiNumber(0.42, { decimals: 2 })).toBe("0.42");
  expect(formatKpiNumber(-12.3)).toBe("−12.3");
  expect(formatKpiNumber(-0.0004)).toBe("0");
  expect(formatKpiNumber(Number.NaN)).toBe("—");
  expect(formatKpiNumber(Number.POSITIVE_INFINITY)).toBe("—");
  expect(formatKpiNumber(null)).toBe("—");
  expect(formatKpiNumber(12.5, { fallback: "n/a" })).toBe("12.5");

  // Values: prefix/suffix for numbers and strings.
  expect(formatKpiValue(37, { suffix: " ms" })).toBe("37 ms");
  expect(formatKpiValue(1234.5, { prefix: "$", suffix: " USD", decimals: 2 })).toBe("$1,234.50 USD");
  expect(formatKpiValue("12ms")).toBe("12ms");
  expect(formatKpiValue("12", { prefix: "$", suffix: "k" })).toBe("$12k");
  expect(formatKpiValue(Number.NaN)).toBe("—");

  // Delta arrows: explicit sign wins, then tone (destructive → down, neutral → dash, success → up).
  expect(kpiDeltaIcon("+1.83%", "success")).toBe("up");
  expect(kpiDeltaIcon("-14 ms", "success")).toBe("down");
  expect(kpiDeltaIcon("−3.2%", "danger")).toBe("down");
  expect(kpiDeltaIcon("12.4%", "destructive")).toBe("down");
  expect(kpiDeltaIcon("flat", "neutral")).toBe("flat");
  expect(kpiDeltaIcon("0.0%", undefined)).toBe("up");
  expect(kpiDeltaIcon(undefined, "neutral")).toBe("flat");

  // Sparkline geometry: 96×28 box, 2pt padding, flat lines centred, end dot on the last sample.
  expect(kpiSparklineGeometry([])).toBeNull();
  expect(kpiSparklineGeometry([1])).toBeNull();
  expect(kpiSparklineGeometry(undefined)).toBeNull();
  const rising = kpiSparklineGeometry([1, 2, 3])!;
  expect(rising.width).toBe(96);
  expect(rising.height).toBe(28);
  expect(rising.linePath).toBe("M 2.0,26.0 L 48.0,14.0 L 94.0,2.0");
  expect(rising.areaPath).toBe("M 2.0,26.0 L 48.0,14.0 L 94.0,2.0 L 94.0,28 L 2,28 Z");
  expect(rising.last).toEqual({ x: 94, y: 2 });
  const flat = kpiSparklineGeometry([5, 5, 5])!;
  expect(flat.last).toEqual({ x: 94, y: 14 });
  expect(flat.linePath).toBe("M 2.0,14.0 L 48.0,14.0 L 94.0,14.0");

  // Hero fluid size: clamp(36, 30.4 + 1.4vw, 52).
  expect(kpiHeroFontSize(300)).toBe(36);
  expect(kpiHeroFontSize(390)).toBe(36);
  expect(kpiHeroFontSize(900)).toBe(43);
  expect(kpiHeroFontSize(1280)).toBe(48.32);
  expect(kpiHeroFontSize(2000)).toBe(52);
});

test("ToneKpiCard renders the card surface, typography, value formatting, delta tones and sparkline", async () => {
  const app = await open("./entries/kpi-card.tsx", { colorScheme: "light", width: 900, height: 5200, platform: "linux" });
  await app.waitFor("text:KPI card fixtures", { timeout: 3000 });
  await app.wait(300);

  // Root card surface: card fill, 1pt edge, 16pt continuous corners, card shadow.
  const root = app.viewStyle("id:k-main")!;
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.borderWidths).toEqual([1, 1, 1, 1]);
  expect(root.borderColors![0]).toBe("#e8e8ebff");
  expect(root.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(root.boxShadow!.length).toBe(2);
  expect(app.layout("id:k-main")).toMatchObject({ x: 20, y: 116, width: 420, height: 251 });

  // Header: label + status badge + icon, 8pt below the header sits the value row.
  expect(app.layout("id:k-main-header")).toMatchObject({ x: 41, y: 137, width: 378, height: 22 });
  expect(app.layout("id:k-main-label")).toMatchObject({ x: 41, y: 138, width: 303, height: 21 });
  expect(app.layout("id:k-main-trailing")).toMatchObject({ x: 352, y: 137, width: 67, height: 22 });
  expect(app.layout("id:k-main-badge")).toMatchObject({ x: 352, y: 137, width: 45, height: 22 });
  expect(app.layout("id:k-main-icon")).toMatchObject({ x: 403, y: 140, width: 16, height: 16 });
  expect(app.shows("id:k-main-arrow")).toBe(false);

  // Value row: 25pt value, 8pt-gap delta row, right-pinned 96×28 sparkline.
  expect(app.layout("id:k-main-value-row")).toMatchObject({ x: 41, y: 167, width: 378, height: 53 });
  expect(app.layout("id:k-main-value")).toMatchObject({ x: 41, y: 167, width: 145, height: 25 });
  expect(app.layout("id:k-main-delta-row")).toMatchObject({ x: 41, y: 200, width: 145, height: 20 });
  expect(app.layout("id:k-main-delta")).toMatchObject({ x: 41, y: 203, width: 58, height: 13 });
  expect(app.layout("id:k-main-delta-icon")).toMatchObject({ x: 41, y: 203, width: 13, height: 13 });
  expect(app.layout("id:k-main-delta-text")).toMatchObject({ x: 56, y: 203, width: 43, height: 13 });
  expect(app.layout("id:k-main-comparison")).toMatchObject({ x: 107, y: 200, width: 79, height: 20 });
  expect(app.layout("id:k-main-sparkline")).toMatchObject({ x: 323, y: 192, width: 96, height: 28 });
  expect(app.shows("id:k-main-delta-glyph")).toBe(true);
  expect(app.shows("id:k-main-delta-bar")).toBe(false);

  // Target: 12pt below (readout row + 6pt + 4pt pill track).
  expect(app.layout("id:k-main-target")).toMatchObject({ x: 41, y: 232, width: 378, height: 29 });
  expect(app.layout("id:k-main-target-label")).toMatchObject({ x: 41, y: 232, width: 348, height: 19 });
  expect(app.layout("id:k-main-target-value")).toMatchObject({ x: 397, y: 232, width: 22, height: 19 });
  expect(app.layout("id:k-main-target-bar")).toMatchObject({ x: 41, y: 257, width: 378, height: 4 });
  expect(app.layout("id:k-main-target-fill")).toMatchObject({ x: 41, y: 257, width: 378, height: 4 });
  expect(app.viewStyle("id:k-main-target-bar")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:k-main-target-fill")!.backgroundColor).toBe("#09090bff");
  const progress = app.accessibility("id:k-main-target-bar")!;
  expect(progress.role).toBe("progressbar");
  expect(progress.label).toBe("Active Docs progress");
  expect(progress.value).toBe("74%");

  // Secondary row and footer: 12pt below, hairline + 10pt padding.
  expect(app.layout("id:k-main-secondary")).toMatchObject({ x: 41, y: 273, width: 378, height: 31 });
  expect(app.layout("id:k-main-secondary-label")).toMatchObject({ x: 41, y: 284, width: 93, height: 20 });
  expect(app.layout("id:k-main-secondary-value")).toMatchObject({ x: 390, y: 284, width: 29, height: 20 });
  expect(app.layout("id:k-main-footer")).toMatchObject({ x: 41, y: 316, width: 378, height: 30 });
  expect(app.layout("id:k-main-footer-text")).toMatchObject({ x: 41, y: 327, width: 378, height: 19 });
  const secondaryView = app.viewStyle("id:k-main-secondary")!;
  expect(secondaryView.borderWidths).toEqual([1, 0, 0, 0]);
  expect(secondaryView.borderColors![0]).toBe("#09090b0e");
  expect(app.viewStyle("id:k-main-footer")!.borderColors![0]).toBe("#09090b0e");

  // Typography: label 14/500 muted; value 25/600 ink, display tracking −0.024em, line-height 1;
  // delta 13/500 secondary line-height 13; comparison/rows 13pt muted; secondary value 500 secondary.
  const labelStyle = app.spanStyle("id:k-main-label >> text:Active Docs >> nth=0")!;
  expect(labelStyle.fontSize).toBe(14);
  expect(labelStyle.fontWeight).toBe(500);
  expect(labelStyle.lineHeight).toBeCloseTo(21, 1);
  expect(labelStyle.color).toBe("#4c4c52ff");
  const valueStyle = app.spanStyle("id:k-main-value >> text:1,482 >> nth=0")!;
  expect(valueStyle.fontSize).toBe(25);
  expect(valueStyle.fontWeight).toBe(600);
  expect(valueStyle.lineHeight).toBeCloseTo(25, 1);
  expect(valueStyle.letterSpacing).toBeCloseTo(-0.6, 2);
  expect(valueStyle.color).toBe("#09090bff");
  const deltaStyle = app.spanStyle("id:k-main-delta-text >> text:+1.83% >> nth=0")!;
  expect(deltaStyle.fontSize).toBe(13);
  expect(deltaStyle.fontWeight).toBe(500);
  expect(deltaStyle.lineHeight).toBeCloseTo(13, 1);
  expect(deltaStyle.color).toBe("#323236ff");
  const comparisonStyle = app.spanStyle("id:k-main-comparison >> text:vs last 30d >> nth=0")!;
  expect(comparisonStyle.fontSize).toBe(13);
  expect(comparisonStyle.lineHeight).toBeCloseTo(19.5, 1);
  expect(comparisonStyle.color).toBe("#4c4c52ff");
  expect(app.spanStyle("id:k-main-target-label >> text:1,482 / 2,000 >> nth=0")!.color).toBe("#4c4c52ff");
  const pctStyle = app.spanStyle("id:k-main-target-percent-text >> text:74% >> nth=0")!;
  expect(pctStyle.fontWeight).toBe(600);
  expect(pctStyle.color).toBe("#09090bff");
  expect(app.spanStyle("id:k-main-secondary-label >> text:Weekly growth >> nth=0")!.color).toBe("#4c4c52ff");
  const secValueStyle = app.spanStyle("id:k-main-secondary-value >> text:6.4% >> nth=0")!;
  expect(secValueStyle.fontWeight).toBe(500);
  expect(secValueStyle.color).toBe("#323236ff");
  expect(app.spanStyle("id:k-main-footer-text >> text:Updated 2 min ago >> nth=0")!.color).toBe("#4c4c52ff");
  expect(app.texts("id:k-main")).toEqual([
    "Active DocsLive1,482+1.83%vs last 30d1,482 / 2,00074%Weekly growth6.4%Updated 2 min ago",
  ]);
  expect(app.accessibility("id:k-main")!.name).toBe(
    "Active Docs Live 1,482 +1.83% vs last 30d 1,482 / 2,000 74% Weekly growth 6.4% Updated 2 min ago"
  );

  // Value formatting: string/suffix, fixed decimals + prefix/suffix, grouping + 3 decimals,
  // U+2212 negative, non-finite fallback, string passthrough, rounded-to-zero minus suppression.
  expect(app.texts("id:k-min-value")).toEqual(["37 ms"]);
  expect(app.texts("id:k-format-value")).toEqual(["$1,234.50 USD"]);
  expect(app.texts("id:k-round-value")).toEqual(["1,234.568"]);
  expect(app.texts("id:k-neg-value")).toEqual(["−12.3 ms"]);
  expect(app.texts("id:k-nan-value")).toEqual(["—"]);
  expect(app.texts("id:k-string-value")).toEqual(["12ms"]);
  expect(app.texts("id:k-zero-value")).toEqual(["0"]);
  expect(app.texts("id:k-danger-value")).toEqual(["0.42%"]);

  // Delta tones: destructive/danger → danger ink, neutral → muted; arrows vs neutral dash.
  expect(app.spanStyle("id:k-destr-delta-text >> text:+12.4% >> nth=0")!.color).toBe("#bf2328ff");
  expect(app.shows("id:k-destr-delta-glyph")).toBe(true);
  expect(app.shows("id:k-destr-delta-bar")).toBe(false);
  expect(app.spanStyle("id:k-danger-delta-text >> text:−3.2% >> nth=0")!.color).toBe("#bf2328ff");
  expect(app.shows("id:k-danger-delta-glyph")).toBe(true);
  expect(app.spanStyle("id:k-neutral-delta-text >> text:0.0% >> nth=0")!.color).toBe("#4c4c52ff");
  expect(app.shows("id:k-neutral-delta-glyph")).toBe(false);
  expect(app.shows("id:k-neutral-delta-bar")).toBe(true);
  expect(app.layout("id:k-neutral-delta-bar")).toMatchObject({ width: 9, height: 1 });
  expect(app.viewStyle("id:k-neutral-delta-bar")!.backgroundColor).toBe("#5e5e65ff");
  expect(app.texts("id:k-neutral-delta-text")).toEqual(["0.0%"]);

  // Sparkline presence: 2+ values draw; a single value hides it; subtle variant uses the subtle surface.
  expect(app.shows("id:k-min-sparkline")).toBe(false);
  expect(app.shows("id:k-neutral-sparkline")).toBe(true);
  expect(app.layout("id:k-neutral-sparkline")).toMatchObject({ width: 96, height: 28 });
  expect(app.shows("id:k-subtle-sparkline")).toBe(true);
  const subtle = app.viewStyle("id:k-subtle")!;
  expect(subtle.backgroundColor).toBe("#fafafaff");
  expect(subtle.borderColors![0]).toBe("#09090b0e");
  expect(subtle.boxShadow).toBeUndefined();

  // Minimal card: no delta row, no target/secondary/footer blocks.
  expect(app.layout("id:k-minimal")).toMatchObject({ x: 20, y: 3767, width: 420, height: 96 });
  expect(app.shows("id:k-minimal-delta-row")).toBe(false);
  expect(app.shows("id:k-minimal-target")).toBe(false);
  expect(app.shows("id:k-minimal-secondary")).toBe(false);
  expect(app.shows("id:k-minimal-footer")).toBe(false);
});

test("ToneKpiCard handles target readouts, loading skeletons, locale, dark tokens and hero numerals", async () => {
  const app = await open("./entries/kpi-card.tsx", { colorScheme: "light", width: 900, height: 5200, platform: "linux" });
  await app.waitFor("text:KPI card fixtures", { timeout: 3000 });
  await app.wait(300);

  // Target with a label: label on the left, ratio + percent on the right, bar named by the label.
  expect(app.layout("id:k-target-label")).toMatchObject({ x: 20, y: 1833, width: 420, height: 138 });
  expect(app.layout("id:k-target-label-target")).toMatchObject({ x: 41, y: 1920, width: 378, height: 30 });
  expect(app.layout("id:k-target-label-target-label")).toMatchObject({ x: 41, y: 1920, width: 249, height: 20 });
  expect(app.layout("id:k-target-label-target-value")).toMatchObject({ x: 298, y: 1920, width: 121, height: 20 });
  expect(app.layout("id:k-target-label-target-ratio")).toMatchObject({ x: 298, y: 1920, width: 93, height: 20 });
  expect(app.layout("id:k-target-label-target-percent")).toMatchObject({ x: 397, y: 1920, width: 22, height: 20 });
  expect(app.layout("id:k-target-label-target-bar")).toMatchObject({ x: 41, y: 1946, width: 378, height: 4 });
  expect(app.texts("id:k-target-label-target")).toEqual(["Quarterly goal1,482 / 2,00074%"]);
  expect(app.accessibility("id:k-target-label-target")!.name).toBe("Quarterly goal 1,482 / 2,000 74%");
  const labelledBar = app.accessibility("id:k-target-label-target-bar")!;
  expect(labelledBar.role).toBe("progressbar");
  expect(labelledBar.label).toBe("Quarterly goal");
  expect(labelledBar.value).toBe("74%");

  // Reached goal: check glyph + raw 120%, bar clamped to 100%.
  expect(app.shows("id:k-target-reached-target-check")).toBe(true);
  expect(app.layout("id:k-target-reached-target-check")).toMatchObject({ width: 12, height: 12 });
  expect(app.texts("id:k-target-reached-target")).toEqual(["2,400 / 2,000120%"]);
  expect(app.accessibility("id:k-target-reached-target-bar")!.value).toBe("100%");
  expect(app.accessibility("id:k-target-reached")!.children!.find((c) => c.role === "progressbar")!.value).toBe("100%");

  // showPercent=false: ratio still shown with label, no percent or check; bar 50%.
  expect(app.shows("id:k-target-nopercent-target-percent")).toBe(false);
  expect(app.texts("id:k-target-nopercent-target")).toEqual(["Capacity40 / 80"]);
  expect(app.accessibility("id:k-target-nopercent-target-bar")!.label).toBe("Capacity");
  expect(app.accessibility("id:k-target-nopercent-target-bar")!.value).toBe("50%");

  // Non-positive goal: 0% and no check.
  expect(app.texts("id:k-target-zero-target")).toEqual(["5 / 00%"]);
  expect(app.shows("id:k-target-zero-target-check")).toBe(false);
  expect(app.accessibility("id:k-target-zero-target-bar")!.value).toBe("0%");
  expect(app.accessibility("id:k-target-zero-target-bar")!.label).toBe("Broken progress");

  // Loading: busy status card, skeleton rows only, no metric text or target bar.
  const loadingView = app.viewStyle("id:k-loading")!;
  expect(loadingView.backgroundColor).toBe("#ffffffff");
  expect(loadingView.boxShadow!.length).toBe(2);
  const loadingAcc = app.accessibility("id:k-loading")!;
  expect(loadingAcc.role).toBe("status");
  expect(loadingAcc.label).toBe("Loading Active Docs");
  expect(loadingAcc.busy).toBe(true);
  expect(app.layout("id:k-loading")).toMatchObject({ x: 20, y: 3185, width: 420, height: 140 });
  expect(app.layout("id:k-loading-loading-header")).toMatchObject({ x: 41, y: 3206, width: 378, height: 16 });
  expect(app.layout("id:k-loading-skeleton-label")).toMatchObject({ x: 41, y: 3207, width: 96, height: 14 });
  expect(app.layout("id:k-loading-skeleton-icon")).toMatchObject({ x: 403, y: 3206, width: 16, height: 16 });
  expect(app.layout("id:k-loading-loading-value")).toMatchObject({ x: 41, y: 3234, width: 378, height: 28 });
  expect(app.layout("id:k-loading-skeleton-value")).toMatchObject({ x: 41, y: 3234, width: 112, height: 28 });
  expect(app.layout("id:k-loading-skeleton-delta")).toMatchObject({ x: 363, y: 3242, width: 56, height: 20 });
  expect(app.layout("id:k-loading-skeleton-target")).toMatchObject({ x: 41, y: 3274, width: 378, height: 4 });
  expect(app.layout("id:k-loading-skeleton-extra")).toMatchObject({ x: 41, y: 3290, width: 284, height: 14 });
  expect(app.viewStyle("id:k-loading-skeleton-value")!.backgroundColor).toBe("#09090b0b");
  expect(app.texts("id:k-loading")).toEqual([""]);
  expect(app.shows("id:k-loading-value")).toBe(false);
  expect(app.shows("id:k-loading-target")).toBe(false);

  // Chinese loading label and Chinese target progress label; zh display tracking −0.004em.
  const loadingZh = app.accessibility("id:k-loading-zh")!;
  expect(loadingZh.role).toBe("status");
  expect(loadingZh.label).toBe("活跃文档 加载中");
  expect(loadingZh.busy).toBe(true);
  expect(app.layout("id:k-loading-zh")).toMatchObject({ x: 20, y: 3337, width: 420, height: 98 });
  expect(app.shows("id:k-loading-zh-skeleton-target")).toBe(false);
  expect(app.shows("id:k-loading-zh-skeleton-extra")).toBe(false);
  expect(app.accessibility("id:k-zh-target-bar")!.label).toBe("活跃文档 进度");
  expect(app.accessibility("id:k-zh-target-bar")!.value).toBe("64%");
  expect(app.spanStyle("id:k-zh-value >> text:1,280 >> nth=0")!.letterSpacing).toBeCloseTo(-0.1, 2);
  expect(app.accessibility("id:k-zh")!.name).toBe("活跃文档 1,280 +12.4% 1,280 / 2,000 64%");

  // Hero numerals: light 300, tracking −0.04em, line-height 0.96, fluid 36–52pt (43pt at 900pt).
  const hero = app.spanStyle("id:k-hero-value >> text:22.5° >> nth=0")!;
  expect(hero.fontSize).toBe(43);
  expect(hero.fontWeight).toBe(300);
  expect(hero.lineHeight).toBeCloseTo(41.28, 1);
  expect(hero.letterSpacing).toBeCloseTo(-1.72, 2);
  expect(hero.color).toBe("#09090bff");
  expect(app.layout("id:k-hero-value")).toMatchObject({ x: 41, y: 1627, width: 119, height: 41 });
  expect(app.layout("id:k-hero-delta-row")).toMatchObject({ x: 41, y: 1676, width: 119, height: 13 });

  // Dark tokens and back.
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:k-main")?.backgroundColor === "#171719ff", { timeout: 2000 });
  expect(app.viewStyle("id:k-main")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:k-subtle")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:k-subtle")!.borderColors![0]).toBe("#ffffff0f");
  expect(app.spanStyle("id:k-main-label >> text:Active Docs >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:k-main-value >> text:1,482 >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:k-main-delta-text >> text:+1.83% >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:k-destr-delta-text >> text:+12.4% >> nth=0")!.color).toBe("#ff9592ff");
  expect(app.spanStyle("id:k-neutral-delta-text >> text:0.0% >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:k-main-secondary-value >> text:6.4% >> nth=0")!.color).toBe("#d4d4d8ff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:k-main")?.backgroundColor === "#ffffffff", { timeout: 2000 });
  expect(app.spanStyle("id:k-main-value >> text:1,482 >> nth=0")!.color).toBe("#09090bff");
  expect(app.viewStyle("id:k-main")!.borderColors![0]).toBe("#e8e8ebff");
});

test("ToneKpiCard supports click, safe link, sanitized href fallback, JSX slots and reactive loading", async () => {
  const app = await open("./entries/kpi-card.tsx", { colorScheme: "light", width: 900, height: 5200, platform: "linux" });
  await app.waitFor("text:KPI card fixtures", { timeout: 3000 });
  await app.wait(300);

  // Interactive arrow: only on click/link/href cards, 13pt box in the trailing corner.
  expect(app.shows("id:k-click-arrow")).toBe(true);
  expect(app.layout("id:k-click-arrow")).toMatchObject({ x: 406, y: 2456, width: 13, height: 13 });
  expect(app.layout("id:k-click-label")).toMatchObject({ x: 41, y: 2452, width: 357, height: 21 });
  expect(app.shows("id:k-link-arrow")).toBe(true);
  expect(app.shows("id:k-unsafe-arrow")).toBe(true);

  // Roles: onClick → button, safe href → link, unsafe href without onClick → plain card,
  // unsafe href with onClick → button.
  expect(app.accessibility("id:k-click")!.role).toBe("button");
  expect(app.accessibility("id:k-click")!.name).toBe("Open report 42 +2%");
  expect(app.accessibility("id:k-link")!.role).toBe("link");
  expect(app.accessibility("id:k-link")!.name).toBe("Open dashboard v3.4.2");
  expect(app.accessibility("id:k-unsafe")!.role).toBeUndefined();
  expect(app.accessibility("id:k-unsafe")!.name).toBe("Unsafe 1");
  expect(app.accessibility("id:k-unsafe-click")!.role).toBe("button");
  expect(app.accessibility("id:k-unsafe-click")!.name).toBe("Unsafe click 2");

  // Hover edge/shadow on the interactive card; presses fire onClick.
  await app.hover("id:k-click");
  await app.waitUntil(() => app.viewStyle("id:k-click")?.borderColors?.[0] === "#717176ff", { timeout: 2000 });
  expect(app.viewStyle("id:k-click")!.boxShadow!.some((s) => s.blur === 10)).toBe(true);
  await app.press("id:k-click");
  await app.waitUntil(() => (app.texts("id:k-log")[0] ?? "").includes("opens 1"), { timeout: 2000 });
  expect(app.texts("id:k-log")).toEqual(["opens 1 · action click"]);
  await app.press("id:k-click");
  await app.waitUntil(() => (app.texts("id:k-log")[0] ?? "").includes("opens 2"), { timeout: 2000 });
  expect(app.texts("id:k-log")).toEqual(["opens 2 · action click"]);

  // Link press and unsafe-href button press.
  await app.press("id:k-link");
  await app.waitUntil(() => (app.texts("id:k-log")[0] ?? "").includes("link-click"), { timeout: 2000 });
  expect(app.texts("id:k-log")).toEqual(["opens 2 · action link-click"]);
  await app.press("id:k-unsafe-click");
  await app.waitUntil(() => (app.texts("id:k-log")[0] ?? "").includes("unsafe-click"), { timeout: 2000 });
  expect(app.texts("id:k-log")).toEqual(["opens 2 · action unsafe-click"]);

  // Reactive loading: status role + label + skeletons replace content, then restore.
  expect(app.accessibility("id:k-toggle")!.role).toBeUndefined();
  expect(app.layout("id:k-toggle")).toMatchObject({ x: 20, y: 3447, width: 420, height: 138 });
  await app.press("id:toggle-loading");
  await app.waitUntil(() => app.accessibility("id:k-toggle")!.role === "status", { timeout: 2000 });
  const toggled = app.accessibility("id:k-toggle")!;
  expect(toggled.label).toBe("Loading Toggle metric");
  expect(toggled.busy).toBe(true);
  expect(app.shows("id:k-toggle-skeleton-label")).toBe(true);
  expect(app.shows("id:k-toggle-skeleton-target")).toBe(true);
  expect(app.shows("id:k-toggle-value")).toBe(false);
  expect(app.shows("id:k-toggle-target")).toBe(false);
  expect(app.layout("id:k-toggle")).toMatchObject({ x: 20, y: 3447, width: 420, height: 114 });
  await app.press("id:toggle-loading");
  await app.waitUntil(() => app.shows("id:k-toggle-value"), { timeout: 2000 });
  expect(app.accessibility("id:k-toggle")!.role).toBeUndefined();
  expect(app.accessibility("id:k-toggle")!.label).toBeUndefined();
  expect(app.accessibility("id:k-toggle")!.busy).toBe(false);
  expect(app.texts("id:k-toggle-value")).toEqual(["11"]);
  expect(app.shows("id:k-toggle-skeleton-label")).toBe(false);
  expect(app.layout("id:k-toggle")).toMatchObject({ x: 20, y: 3447, width: 420, height: 138 });

  // JSX slots: custom icon, JSX secondary value and JSX footer.
  expect(app.shows("id:k-jsx-icon-glyph")).toBe(true);
  expect(app.layout("id:k-jsx-icon-glyph")).toMatchObject({ x: 411, y: 2907, width: 8, height: 17 });
  expect(app.shows("id:k-jsx-secondary-badge")).toBe(true);
  expect(app.layout("id:k-jsx-secondary-badge")).toMatchObject({ x: 361, y: 3090, width: 58, height: 22 });
  expect(app.texts("id:k-jsx-slots-secondary")).toEqual(["Channelstable"]);
  expect(app.shows("id:k-jsx-footer-text")).toBe(true);
  expect(app.texts("id:k-jsx-slots-footer")).toEqual(["Last deploy · 4 min ago"]);
  expect(app.layout("id:k-jsx-slots")).toMatchObject({ x: 20, y: 2992, width: 420, height: 181 });
  const jsxFooter = app.viewStyle("id:k-jsx-slots-footer")!;
  expect(jsxFooter.borderWidths).toEqual([1, 0, 0, 0]);
  expect(jsxFooter.borderColors![0]).toBe("#09090b0e");
});

test("ToneKpiCard narrow 390pt layout clamps hero size, truncates target labels and wraps the footer", async () => {
  const app = await open("./entries/kpi-card-narrow.tsx", { colorScheme: "light", width: 390, height: 900, platform: "linux" });
  await app.waitFor("text:narrow kpi fixture", { timeout: 3000 });
  await app.wait(300);

  expect(app.layout("id:k-narrow")).toMatchObject({ x: 16, y: 45, width: 358, height: 269 });
  expect(app.layout("id:k-narrow-header")).toMatchObject({ x: 37, y: 66, width: 316, height: 21 });
  expect(app.layout("id:k-narrow-label")).toMatchObject({ x: 37, y: 66, width: 316, height: 21 });
  expect(app.layout("id:k-narrow-value-row")).toMatchObject({ x: 37, y: 95, width: 316, height: 52 });
  expect(app.layout("id:k-narrow-value-block")).toMatchObject({ x: 37, y: 95, width: 202, height: 52 });
  expect(app.layout("id:k-narrow-value")).toMatchObject({ x: 37, y: 95, width: 202, height: 25 });
  expect(app.layout("id:k-narrow-delta-row")).toMatchObject({ x: 37, y: 128, width: 202, height: 19 });
  expect(app.layout("id:k-narrow-sparkline")).toMatchObject({ x: 257, y: 119, width: 96, height: 28 });
  expect(app.texts("id:k-narrow-value")).toEqual(["1,234,567"]);

  // Long target label truncates; ratio + percent stay right-aligned inside the 316pt content box.
  expect(app.layout("id:k-narrow-target")).toMatchObject({ x: 37, y: 159, width: 316, height: 30 });
  expect(app.layout("id:k-narrow-target-label")).toMatchObject({ x: 37, y: 159, width: 129, height: 20 });
  expect(app.layout("id:k-narrow-target-value")).toMatchObject({ x: 174, y: 159, width: 179, height: 20 });
  expect(app.layout("id:k-narrow-target-bar")).toMatchObject({ x: 37, y: 185, width: 316, height: 4 });
  expect(app.texts("id:k-narrow-target")).toEqual([
    "Monthly workspace capacity target1,234,567 / 2,000,00062%",
  ]);
  expect(app.accessibility("id:k-narrow-target-bar")!.label).toBe("Monthly workspace capacity target");
  expect(app.accessibility("id:k-narrow-target-bar")!.value).toBe("62%");

  // Secondary row fits on one line; the footer wraps to two lines.
  expect(app.layout("id:k-narrow-secondary")).toMatchObject({ x: 37, y: 201, width: 316, height: 30 });
  expect(app.layout("id:k-narrow-secondary-label")).toMatchObject({ x: 37, y: 212, width: 151, height: 19 });
  expect(app.layout("id:k-narrow-secondary-value")).toMatchObject({ x: 281, y: 212, width: 72, height: 19 });
  expect(app.layout("id:k-narrow-footer")).toMatchObject({ x: 37, y: 243, width: 316, height: 50 });
  expect(app.layout("id:k-narrow-footer-text")).toMatchObject({ x: 37, y: 254, width: 316, height: 39 });

  // Hero at 390pt clamps to 36pt light, tracking −1.44, line-height 34.56.
  expect(app.layout("id:k-narrow-hero")).toMatchObject({ x: 16, y: 326, width: 358, height: 127 });
  expect(app.layout("id:k-narrow-hero-value")).toMatchObject({ x: 37, y: 376, width: 99, height: 35 });
  const hero = app.spanStyle("id:k-narrow-hero-value >> text:22.5° >> nth=0")!;
  expect(hero.fontSize).toBe(36);
  expect(hero.fontWeight).toBe(300);
  expect(hero.lineHeight).toBeCloseTo(34.56, 1);
  expect(hero.letterSpacing).toBeCloseTo(-1.44, 2);
});
