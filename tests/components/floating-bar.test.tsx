import { expect, open, test } from "nsh/test";

test("ToneFloatingBar renders inline selection bars with pill, label, actions and clear button", async () => {
  const app = await open("./entries/floating-bar.tsx", { colorScheme: "light", width: 900, height: 1600, platform: "linux" });
  await app.waitFor("text:Floating bar fixtures", { timeout: 3000 });

  // Basic bar: region role, localized name, floating glass surface, pill corners.
  expect(app.shows("id:fb-basic")).toBe(true);
  const region = app.accessibility("id:fb-basic")!;
  expect(region.role).toBe("region");
  expect(region.label).toBe("Floating action bar");
  const bar = app.viewStyle("id:fb-basic")!;
  expect(bar.backgroundColor).toBe("#ffffffff");
  expect(bar.borderColors![0]).toBe("#e8e8ebff");
  expect(bar.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(bar.opacity).toBe(1);
  expect(app.layout("id:fb-basic")!.height).toBe(42);

  // Count pill: 20pt tall, primary fill, 12pt/600 ink-on-primary tabular number.
  expect(app.shows("id:fb-basic-count")).toBe(true);
  const pill = app.layout("id:fb-basic-count-pill")!;
  expect(pill.height).toBe(20);
  expect(pill.width).toBeGreaterThanOrEqual(20);
  expect(app.viewStyle("id:fb-basic-count-pill")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:fb-basic-count-pill")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.texts("id:fb-basic-count-value")).toContain("3");
  const countText = app.spanStyle("id:fb-basic-count-value >> text:3 >> nth=0")!;
  expect(countText.fontSize).toBe(12);
  expect(countText.fontWeight).toBe(600);
  expect(countText.color).toBe("#ffffffff");

  // Supporting label: 13pt/500 ink.
  expect(app.texts("id:fb-basic-label")).toContain("selected");
  const labelText = app.spanStyle("id:fb-basic-label >> text:selected >> nth=0")!;
  expect(labelText.fontSize).toBe(13);
  expect(labelText.fontWeight).toBe(500);
  expect(labelText.color).toBe("#09090bff");

  // Actions live in the content row; clear is a 24pt ghost icon button labelled for screen readers.
  expect(app.shows("id:fb-basic-content")).toBe(true);
  await app.press("id:fb-basic-archive");
  expect(app.texts("id:fb-basic-log")).toContain("basic archive 3");
  await app.press("id:fb-basic-tag");
  expect(app.texts("id:fb-basic-log")).toContain("basic tag 3");
  const clear = app.accessibility("id:fb-basic-clear")!;
  expect(clear.role).toBe("button");
  expect(clear.label).toBe("Clear selection");
  const clearBox = app.layout("id:fb-basic-clear")!;
  expect(clearBox.width).toBe(24);
  expect(clearBox.height).toBe(24);

  // Clear logs, zeroes the count and lets the controlled app close the bar.
  await app.press("id:fb-basic-clear");
  expect(app.texts("id:fb-basic-log")).toContain("basic clear 3");
  await app.waitUntil(() => !app.shows("id:fb-basic"), { timeout: 1500 });
  expect(app.texts("id:fb-react-status")).toBeDefined();

  // Reopen from the fixture toggle: shown at count 0, then increments update the pill and bar width.
  await app.press("id:fb-basic-toggle");
  await app.waitFor("id:fb-basic", { timeout: 1500 });
  await app.waitUntil(() => app.viewStyle("id:fb-basic")?.opacity === 1, { timeout: 1500 });
  expect(app.texts("id:fb-basic-count-value")).toContain("0");
  const singleWidth = app.layout("id:fb-basic")!.width;
  await app.press("id:fb-basic-add");
  await app.waitUntil(() => app.texts("id:fb-basic-count-value").includes("1"), { timeout: 1500 });
  expect(app.layout("id:fb-basic-count-pill")!.width).toBe(20);
  expect(app.layout("id:fb-basic")!.width).toBe(singleWidth);

  // No count, no clear, custom accessible name.
  expect(app.shows("id:fb-nocount-count")).toBe(false);
  // The supporting label belongs to the count group: it hides when count is unset.
  expect(app.shows("id:fb-nocount-label")).toBe(false);
  expect(app.shows("id:fb-nocount-clear")).toBe(false);
  expect(app.accessibility("id:fb-nocount")!.label).toBe("Sync actions");
  expect(app.shows("id:fb-nocount-content")).toBe(true);

  // Chinese chrome copy via locale.
  expect(app.accessibility("id:fb-zh")!.label).toBe("浮动操作栏");
  expect(app.accessibility("id:fb-zh-clear")!.label).toBe("清除选择");
  expect(app.texts("id:fb-zh-label")).toContain("项已选");
  expect(app.texts("id:fb-zh-archive")).toContain("归档");

  // Style override merges over the look (a 40pt leading margin shifts the bar).
  expect(app.layout("id:fb-style")!.x).toBe(60);
});

test("ToneFloatingBar animates enter/exit, opts into Escape and animates count resizes", async () => {
  const app = await open("./entries/floating-bar.tsx", { colorScheme: "light", width: 900, height: 1600, platform: "linux" });
  await app.waitFor("text:Floating bar fixtures", { timeout: 3000 });

  // Initially closed bars render nothing.
  expect(app.shows("id:fb-closed")).toBe(false);
  expect(app.shows("id:fb-closed-dock")).toBe(false);

  // Enter: shown at once, then transitions to opacity 1.
  await app.press("id:fb-closed-toggle");
  await app.waitFor("id:fb-closed", { timeout: 1500 });
  await app.waitUntil(() => app.viewStyle("id:fb-closed")?.opacity === 1, { timeout: 1500 });
  expect(app.texts("id:fb-closed-count-value")).toContain("2");
  expect(app.texts("id:fb-closed-label")).toContain("items");
  await app.press("id:fb-closed-done");
  expect(app.texts("id:fb-closed-log")).toContain("closed done");

  // Exit: fades out, then unmounts.
  await app.press("id:fb-closed-toggle");
  await app.waitUntil(() => app.viewStyle("id:fb-closed")?.opacity === 0, { timeout: 1500 });
  await app.waitUntil(() => !app.shows("id:fb-closed"), { timeout: 1500 });

  // Escape: only the opt-in bar clears; the default bar keeps its selection.
  expect(app.shows("id:fb-esc-off")).toBe(true);
  expect(app.shows("id:fb-esc-on")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts("id:fb-esc-log").includes("esc on clear"), { timeout: 1500 });
  await app.waitUntil(() => !app.shows("id:fb-esc-on"), { timeout: 1500 });
  expect(app.shows("id:fb-esc-off")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts("id:fb-esc-log").includes("esc on clear"), { timeout: 500 });
  expect(app.shows("id:fb-esc-off")).toBe(true);

  // Count resize: 9 → 10 widens the pill and bar; export logs the live count.
  expect(app.texts("id:fb-react-status")).toContain("react open 9 · none");
  expect(app.layout("id:fb-react-count-pill")!.width).toBe(20);
  const narrow = app.layout("id:fb-react")!.width;
  await app.press("id:fb-react-add");
  await app.waitUntil(() => app.texts("id:fb-react-count-value").includes("10"), { timeout: 1500 });
  expect(app.texts("id:fb-react-status")).toContain("react open 10 · none");
  expect(app.layout("id:fb-react-count-pill")!.width).toBeGreaterThan(20);
  await app.waitUntil(() => app.layout("id:fb-react")!.width > narrow, { timeout: 2000 });
  await app.press("id:fb-react-go");
  expect(app.texts("id:fb-react-status").join(" ")).toContain("export 10");

  // Close then reopen from the external add button.
  await app.press("id:fb-react-close");
  await app.waitUntil(() => !app.shows("id:fb-react"), { timeout: 1500 });
  await app.press("id:fb-react-add");
  await app.waitFor("id:fb-react", { timeout: 1500 });
  await app.waitUntil(() => app.viewStyle("id:fb-react")?.opacity === 1, { timeout: 1500 });
  expect(app.texts("id:fb-react-count-value")).toContain("11");
});

test("ToneFloatingBar docks fixed bars bottom-centre and wraps on narrow screens", async () => {
  const app = await open("./entries/floating-bar.tsx", { colorScheme: "light", width: 900, height: 1600, platform: "linux" });
  await app.waitFor("text:Floating bar fixtures", { timeout: 3000 });

  // Default fixed dock: bottom offset 20, centred horizontally over the window.
  const dock = app.layout("id:fb-fixed-dock")!;
  expect(dock.width).toBe(900);
  const fixedBar = app.layout("id:fb-fixed")!;
  expect(Math.abs(fixedBar.x + fixedBar.width / 2 - 450)).toBeLessThanOrEqual(1);
  expect(Math.abs(fixedBar.y + fixedBar.height + 20 - 1600)).toBeLessThanOrEqual(1);
  // Custom bottom offset 44.
  const offsetBar = app.layout("id:fb-fixed-offset")!;
  expect(Math.abs(offsetBar.y + offsetBar.height + 44 - 1600)).toBeLessThanOrEqual(1);
  expect(app.shows("id:fb-fixed-count-clear")).toBe(false);
  // Fixed bars do not enter the flow: the fixture note sits above the dock area.
  const note = app.layout("id:fixture-muted")!;
  expect(note.y).toBeLessThan(fixedBar.y);

  // Narrow screen: the bar clamps to window − 32 and wraps its actions onto more rows.
  const narrow = await open("./entries/floating-bar-narrow.tsx", { colorScheme: "light", width: 390, height: 700, platform: "linux" });
  await narrow.waitFor("text:narrow floating bar fixture", { timeout: 3000 });
  const wrapped = narrow.layout("id:fb-narrow")!;
  expect(wrapped.width).toBeLessThanOrEqual(358);
  expect(wrapped.height).toBeGreaterThan(42);
  expect(narrow.shows("id:fb-narrow-content")).toBe(true);
  const narrowFixed = narrow.layout("id:fb-narrow-fixed")!;
  expect(Math.abs(narrowFixed.x + narrowFixed.width / 2 - 195)).toBeLessThanOrEqual(1);
  expect(Math.abs(narrowFixed.y + narrowFixed.height + 20 - 700)).toBeLessThanOrEqual(1);
  expect(narrow.layout("id:fb-narrow-fixed")!.width).toBeLessThanOrEqual(358);
  expect(narrow.texts("id:fb-narrow-fixed-count-value")).toContain("7");
});

test("ToneFloatingBar recolours its glass surface, count pill and label in dark scheme", async () => {
  const app = await open("./entries/floating-bar.tsx", { colorScheme: "light", width: 900, height: 1600, platform: "linux" });
  await app.waitFor("text:Floating bar fixtures", { timeout: 3000 });
  expect(app.viewStyle("id:fb-basic")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:fb-basic")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:fb-basic")!.boxShadow!.length).toBe(2);
  expect(app.viewStyle("id:fb-basic-count-pill")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("id:fb-basic-count-value >> text:3 >> nth=0")!.color).toBe("#ffffffff");
  expect(app.spanStyle("id:fb-basic-label >> text:selected >> nth=0")!.color).toBe("#09090bff");

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:fb-basic")?.backgroundColor === "#1d1d20ff", { timeout: 1500 });
  const darkBar = app.viewStyle("id:fb-basic")!;
  expect(darkBar.borderColors![0]).toBe("#3f3f44ff");
  expect(app.viewStyle("id:fb-basic-count-pill")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:fb-basic-count-value >> text:3 >> nth=0")!.color).toBe("#0a0a0bff");
  expect(app.spanStyle("id:fb-basic-label >> text:selected >> nth=0")!.color).toBe("#fafafaff");

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:fb-basic")?.backgroundColor === "#ffffffff", { timeout: 1500 });
  expect(app.viewStyle("id:fb-basic-count-pill")!.backgroundColor).toBe("#09090bff");
});
