import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/meter.tsx", { colorScheme, width: 600, height: 900, platform: "linux" });
  await app.waitFor("text:Meter fixtures", { timeout: 3000 });
  return app;
}

test("ToneMeter renders the usage gauge with header, track, fill and reactive tone changes", async () => {
  const app = await boot();
  const acc = app.accessibility("id:m-usage")!;
  expect(acc.role).toBe("progressbar");
  expect(acc.label).toBe("Persistent volume");
  expect(acc.value).toBe("68%");
  // Header: 13pt/500 ink-secondary label, 13pt/600 ink tabular value.
  expect(app.texts("id:m-usage-label")[0]).toBe("Persistent volume");
  expect(app.texts("id:m-usage-value")[0]).toBe("68%");
  expect(app.spanStyle("id:m-usage >> text:Persistent volume")!.fontSize).toBe(13);
  expect(app.spanStyle("id:m-usage >> text:Persistent volume")!.fontWeight).toBe(500);
  expect(app.spanStyle("id:m-usage >> text:Persistent volume")!.color).toBe("#323236ff");
  expect(app.spanStyle("text:68%")!.fontWeight).toBe(600);
  expect(app.spanStyle("text:68%")!.color).toBe("#09090bff");
  // Track and fill geometry/tokens.
  const root = app.layout("id:m-usage")!;
  const track = app.layout("id:m-usage-track")!;
  const ind = app.layout("id:m-usage-indicator")!;
  expect(root.width).toBe(480);
  expect(track.width).toBe(480);
  expect(track.height).toBe(10);
  expect(ind.height).toBe(10);
  expect(app.accessibility("id:m-usage")!.value).toBe("68%");
  const trackStyle = app.viewStyle("id:m-usage-track")!;
  expect(trackStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(trackStyle.backgroundColor).toBe("#09090b0b");
  const indStyle = app.viewStyle("id:m-usage-indicator")!;
  expect(indStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(indStyle.backgroundColor).toBe("#1a7e64ff"); // usage 68% < 70 → success
  // Reactive bump: 68 → 93% crosses the 90% usage threshold to destructive.
  await app.press("id:m-bump");
  await app.waitFor("text:Usage: 93 · Log: none", { timeout: 3000 });
  await app.waitFor("text:93%", { timeout: 3000 });
  expect(app.accessibility("id:m-usage")!.value).toBe("93%");
  expect(app.viewStyle("id:m-usage-indicator")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.layout("id:m-usage-indicator")!.height).toBe(10);
});

test("ToneMeter supports completion thresholds, segments, formatting, clamping and bare gauges", async () => {
  const app = await boot();
  // Completion 72% → warning; sm height 6; threshold ticks and legend.
  const compTrack = app.layout("id:m-completion-track")!;
  expect(compTrack.height).toBe(6);
  expect(app.viewStyle("id:m-completion-indicator")!.backgroundColor).toBe("#b87700ff");
  expect(app.texts("id:m-completion-value")[0]).toBe("72%");
  expect(app.texts("id:m-completion-legend-0")[0]).toBe("40%");
  expect(app.texts("id:m-completion-legend-1")[0]).toBe("75%");
  const tick0 = app.layout("id:m-completion-tick-0")!;
  const tick1 = app.layout("id:m-completion-tick-1")!;
  expect(tick0.x).toBe(20 + Math.round(480 * 0.4));
  expect(tick0.y).toBe(compTrack.y - 3);
  expect(tick0.width).toBe(2);
  expect(tick0.height).toBe(12);
  expect(tick1.x).toBe(20 + Math.round(480 * 0.75));
  expect(app.viewStyle("id:m-completion-tick-0")!.backgroundColor).toBe("#b87700ff");
  expect(app.viewStyle("id:m-completion-tick-1")!.backgroundColor).toBe("#1a7e64ff");
  // Tick outside [min, max] (0 / 100) are filtered; bare gauge has no header.
  expect(app.shows("id:m-bare-value")).toBe(false);
  expect(app.shows("id:m-bare-label")).toBe(false);
  expect(app.layout("id:m-bare-tick-0")!.x).toBe(20 + 240);
  expect(app.layout("id:m-bare-tick-0")!.height).toBe(16);
  expect(app.accessibility("id:m-bare")!.label).toBe("Bare gauge");
  expect(app.accessibility("id:m-zh")!.label).toBe("仪表");
  expect(app.texts("id:m-zh-value")[0]).toBe("42%");

  // Segments: lg 14pt, 6pt corners, 25% of 0..200, accent fill, custom formatValue.
  expect(app.texts("id:m-segments-value")[0]).toBe("50 of 200 · 25%");
  expect(app.layout("id:m-segments-track")!.height).toBe(14);
  expect(app.viewStyle("id:m-segments-track")!.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.layout("id:m-segments-indicator")!.height).toBe(14);
  expect(app.viewStyle("id:m-segments-indicator")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:m-segments-indicator")!.cornerRadii).toEqual([6, 6, 6, 6]);
  // format option uses Intl grouping + fraction digits; tone info.
  expect(app.texts("id:m-format-value")[0]).toBe("1,234.5");
  expect(app.viewStyle("id:m-format-indicator")!.backgroundColor).toBe("#2563a8ff");
  // Upper clamp 999 → 50 gives 100%; lower clamp -5 → 10 gives 0% (width 0).
  expect(app.texts("id:m-plain-value")[0]).toBe("100%");
  expect(app.viewStyle("id:m-plain-indicator")!.backgroundColor).toBe("#ce2d32ff");
  const lowerAcc = app.accessibility("id:m-minmax")!;
  expect(lowerAcc.label).toBe("Warning gauge");
  expect(lowerAcc.value ?? null).toBeNull();
  expect(app.shows("id:m-minmax-value")).toBe(false);
  expect(app.layout("id:m-minmax-track")!.height).toBe(10);
  expect(app.texts("id:m-minmax-label")[0]).toBe("Clamped");
});

test("ToneMeter recolours with the dark scheme and live toggle", async () => {
  const app = await boot();
  expect(app.viewStyle("id:m-usage-track")!.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:m-usage-indicator")!.backgroundColor).toBe("#1a7e64ff");
  expect(app.viewStyle("id:m-completion-tick-0")!.backgroundColor).toBe("#b87700ff");
  expect(app.viewStyle("id:m-format-indicator")!.backgroundColor).toBe("#2563a8ff");
  expect(app.spanStyle("id:m-usage >> text:Persistent volume")!.color).toBe("#323236ff");
  expect(app.spanStyle("text:68%")!.color).toBe("#09090bff");
  await app.press("id:toggle-scheme");
  await app.wait(120);
  expect(app.viewStyle("id:m-usage-track")!.backgroundColor).toBe("#ffffff13");
  expect(app.viewStyle("id:m-usage-indicator")!.backgroundColor).toBe("#237f66ff");
  expect(app.viewStyle("id:m-completion-tick-0")!.backgroundColor).toBe("#ffc53dff");
  expect(app.viewStyle("id:m-format-indicator")!.backgroundColor).toBe("#1273c4ff");
  expect(app.spanStyle("id:m-usage >> text:Persistent volume")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("text:68%")!.color).toBe("#fafafaff");
  await app.press("id:toggle-scheme");
  await app.wait(120);
  expect(app.viewStyle("id:m-usage-track")!.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:m-usage-indicator")!.backgroundColor).toBe("#1a7e64ff");
});
