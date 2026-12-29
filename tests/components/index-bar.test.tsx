import { expect, open, test } from "nsh/test";
import {
  INDEX_BAR_DEFAULT_HEIGHT,
  resolveIndexBarActiveIndex,
  resolveIndexBarAtBottom,
  resolveIndexBarKeyTarget,
  resolveIndexBarRailIndex,
  resolveIndexBarRailLabel,
} from "nsh-tone";

test("index bar helpers resolve rail label, rail hit index, scroll active, bottom and key targets", () => {
  // Rail label: localized default with optional override.
  expect(INDEX_BAR_DEFAULT_HEIGHT).toBe(360);
  expect(resolveIndexBarRailLabel("en")).toBe("Index rail");
  expect(resolveIndexBarRailLabel("zh-CN")).toBe("字母索引栏");
  expect(resolveIndexBarRailLabel("en", "Jump letters")).toBe("Jump letters");
  expect(resolveIndexBarRailLabel("zh", "快速索引")).toBe("快速索引");
  expect(resolveIndexBarRailLabel("zh", "")).toBe("字母索引栏");
  expect(resolveIndexBarRailLabel("zh", null)).toBe("字母索引栏");

  // Rail hit index: equal bands, clamped at both ends, invalid input -> -1.
  expect(resolveIndexBarRailIndex(0, 100, 5)).toBe(0);
  expect(resolveIndexBarRailIndex(19.9, 100, 5)).toBe(0);
  expect(resolveIndexBarRailIndex(20, 100, 5)).toBe(1);
  expect(resolveIndexBarRailIndex(55, 100, 5)).toBe(2);
  expect(resolveIndexBarRailIndex(99.99, 100, 5)).toBe(4);
  expect(resolveIndexBarRailIndex(100, 100, 5)).toBe(4);
  expect(resolveIndexBarRailIndex(-10, 100, 5)).toBe(0);
  expect(resolveIndexBarRailIndex(250, 100, 5)).toBe(4);
  expect(resolveIndexBarRailIndex(10, 0, 5)).toBe(-1);
  expect(resolveIndexBarRailIndex(10, 100, 0)).toBe(-1);
  expect(resolveIndexBarRailIndex(Number.NaN, 100, 5)).toBe(-1);

  // Bottom detection.
  expect(resolveIndexBarAtBottom(0, 300, 200)).toBe(false);
  expect(resolveIndexBarAtBottom(0, 300, 300)).toBe(false);
  expect(resolveIndexBarAtBottom(98, 300, 400)).toBe(false);
  expect(resolveIndexBarAtBottom(100, 300, 400)).toBe(true);
  expect(resolveIndexBarAtBottom(240, 300, 400)).toBe(true);
  expect(resolveIndexBarAtBottom(0, 0, 400)).toBe(false);

  // Active section from scroll: last section whose top is within scrollY + 4.
  const indices = ["A", "B", "C", "D"];
  const offsets = [0, 120, 260, 400];
  expect(resolveIndexBarActiveIndex([], [], 0)).toBe("");
  expect(resolveIndexBarActiveIndex(indices, offsets, 0)).toBe("A");
  expect(resolveIndexBarActiveIndex(indices, offsets, 115)).toBe("A");
  expect(resolveIndexBarActiveIndex(indices, offsets, 116)).toBe("B");
  expect(resolveIndexBarActiveIndex(indices, offsets, 257)).toBe("C");
  expect(resolveIndexBarActiveIndex(indices, offsets, 999)).toBe("D");
  expect(resolveIndexBarActiveIndex(indices, offsets, 0, true)).toBe("D");
  expect(resolveIndexBarActiveIndex(indices, [undefined, 120, undefined, 400], 130)).toBe("B");
  expect(resolveIndexBarActiveIndex(indices, [undefined, 120, undefined, 400], 999)).toBe("D");

  // Rail keyboard targets: clamped moves, Home/End, other keys ignored.
  expect(resolveIndexBarKeyTarget(0, 4, "ArrowDown")).toBe(1);
  expect(resolveIndexBarKeyTarget(2, 4, "ArrowDown")).toBe(3);
  expect(resolveIndexBarKeyTarget(3, 4, "ArrowDown")).toBe(3);
  expect(resolveIndexBarKeyTarget(0, 4, "ArrowUp")).toBe(0);
  expect(resolveIndexBarKeyTarget(2, 4, "ArrowUp")).toBe(1);
  expect(resolveIndexBarKeyTarget(2, 4, "Home")).toBe(0);
  expect(resolveIndexBarKeyTarget(1, 4, "End")).toBe(3);
  expect(resolveIndexBarKeyTarget(1, 4, "Enter")).toBeNull();
  expect(resolveIndexBarKeyTarget(1, 0, "ArrowDown")).toBeNull();
  expect(resolveIndexBarKeyTarget(-3, 4, "ArrowDown")).toBe(1);
  expect(resolveIndexBarKeyTarget(9, 4, "ArrowUp")).toBe(2);
});

test("ToneIndexBar renders the card list, sticky headers, rows, rail keys and custom renderer", async () => {
  const app = await open("./entries/index-bar.tsx", {
    colorScheme: "light",
    width: 900,
    height: 800,
    platform: "linux",
  });
  await app.wait(300);

  // Root card and inner scroll geometry.
  expect(app.layout("id:index-main")).toMatchObject({ x: 16, y: 16, width: 360, height: 360 });
  const root = app.viewStyle("id:index-main")!;
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.borderColors![0]).toBe("#e8e8ebff");
  expect(root.borderWidths).toEqual([1, 1, 1, 1]);
  expect(root.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(root.boxShadow!.length).toBe(2);
  expect(app.layout("id:index-main-scroll")).toMatchObject({ x: 17, y: 17, width: 358, height: 358 });
  expect(app.layout("id:index-main-content")).toMatchObject({ x: 17, y: 17, width: 358, height: 922 });

  // Sections, headers and rows.
  expect(app.layout("id:index-main-section-A")).toMatchObject({ x: 17, y: 17, width: 326, height: 169 });
  expect(app.layout("id:index-main-section-B")).toMatchObject({ x: 17, y: 186, width: 326, height: 169 });
  expect(app.layout("id:index-main-section-C")).toMatchObject({ x: 17, y: 355, width: 326, height: 123 });
  expect(app.layout("id:index-main-header-A")).toMatchObject({ x: 17, y: 17, width: 326, height: 31 });
  const header = app.viewStyle("id:index-main-header-A")!;
  expect(header.backgroundColor).toBe("#fafafaff");
  expect(header.borderWidths).toEqual([0, 0, 1, 0]);
  expect(header.borderColors![2]).toBe("#09090b0e");
  const heading = app.spanStyle("id:index-main-heading-A >> text:A >> nth=0")!;
  expect(heading.fontSize).toBe(13);
  expect(heading.fontWeight).toBe(600);
  expect(heading.lineHeight).toBe(18);
  expect(heading.color).toBe("#4c4c52ff");
  expect(app.layout("id:index-main-item-a1")).toMatchObject({ x: 17, y: 48, width: 326, height: 46 });
  expect(app.layout("id:index-main-item-a2")).toMatchObject({ x: 17, y: 94, width: 326, height: 46 });
  const rowDivider = app.viewStyle("id:index-main-item-a2")!;
  expect(rowDivider.borderWidths).toEqual([1, 0, 0, 0]);
  expect(rowDivider.borderColors![0]).toBe("#09090b0e");
  const label = app.spanStyle("id:index-main-item-a1-label >> text:Alice Chen >> nth=0")!;
  expect(label.fontSize).toBe(14);
  expect(label.fontWeight).toBe(500);
  expect(label.lineHeight).toBeCloseTo(22.68, 1);
  expect(label.color).toBe("#09090bff");
  const meta = app.spanStyle("id:index-main-item-a1-meta >> text:Design >> nth=0")!;
  expect(meta.fontSize).toBe(13);
  expect(meta.fontWeight).toBe(400);
  expect(meta.lineHeight).toBeCloseTo(21.06, 1);
  expect(meta.color).toBe("#4c4c52ff");
  expect(app.layout("id:index-main-item-a1-label")).toMatchObject({ x: 33, y: 60, width: 77 });
  expect(app.layout("id:index-main-item-a1-meta")).toMatchObject({ x: 284, y: 60, width: 43 });

  // Row hover fill.
  await app.hover("id:index-main-item-a2");
  await app.wait(120);
  expect(app.viewStyle("id:index-main-item-a2")!.backgroundColor).toBe("#09090b0a");

  // Accessibility semantics.
  const sectionAcc = app.accessibility("id:index-main-section-A")!;
  expect(sectionAcc.role).toBe("group");
  expect(sectionAcc.label).toBe("A");
  const itemAcc = app.accessibility("id:index-main-item-a1")!;
  expect(itemAcc.role).toBe("button");
  expect(itemAcc.label).toBe("Alice Chen, Design");

  // Rail column, keys and current highlight.
  expect(app.layout("id:index-main-rail")).toMatchObject({ x: 347, y: 23, width: 24, height: 346 });
  const railAcc = app.accessibility("id:index-main-rail")!;
  expect(railAcc.role).toBe("navigation");
  expect(railAcc.label).toBe("Index rail");
  expect(railAcc.children!.map((c) => c.label)).toEqual(["A", "B", "C", "D", "E", "F"]);
  expect(railAcc.children![0]!.current).toBe("true");
  expect(railAcc.children![1]!.current).toBeUndefined();
  expect(app.layout("id:index-main-key-A")).toMatchObject({ x: 349, y: 136, width: 20, height: 20 });
  expect(app.layout("id:index-main-key-B")).toMatchObject({ x: 349, y: 156, width: 20, height: 20 });
  const activeKey = app.viewStyle("id:index-main-key-A")!;
  expect(activeKey.backgroundColor).toBe("#09090bff");
  expect(activeKey.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  const activeKeyText = app.spanStyle("id:index-main-key-A-text >> text:A >> nth=0")!;
  expect(activeKeyText.fontSize).toBe(12);
  expect(activeKeyText.fontWeight).toBe(600);
  expect(activeKeyText.lineHeight).toBe(12);
  expect(activeKeyText.color).toBe("#ffffffff");
  expect(app.spanStyle("id:index-main-key-B-text >> text:B >> nth=0")!.color).toBe("#323236ff");
  await app.hover("id:index-main-key-B");
  await app.wait(120);
  expect(app.spanStyle("id:index-main-key-B-text >> text:B >> nth=0")!.color).toBe("#09090bff");

  // Custom bar: height, style merge, zh rail label, non-sticky headers, custom rows.
  expect(app.layout("id:index-custom")).toMatchObject({ x: 392, y: 16, width: 360, height: 260 });
  expect(app.viewStyle("id:index-custom")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.accessibility("id:index-custom-rail")!.label).toBe("字母索引栏");
  expect(app.layout("id:index-custom-header-G")).toMatchObject({ x: 393, y: 17, width: 326, height: 31 });
  expect(app.layout("id:custom-row-g1")).toMatchObject({ x: 393, y: 48, width: 326, height: 46 });
  expect(app.texts("id:index-custom-heading-G")).toEqual(["Group G"]);
});

test("ToneIndexBar jumps, scrubs, follows scroll, navigates by keys and adapts to dynamic sections", async () => {
  const app = await open("./entries/index-bar.tsx", {
    colorScheme: "light",
    width: 900,
    height: 800,
    platform: "linux",
  });
  await app.wait(300);
  const mainLog = () => app.texts("id:index-log")[0] ?? "";

  // Pressing rail key C jumps to its top, shows the bubble and updates current.
  await app.press("id:index-main-key-C");
  await app.wait(120);
  expect(mainLog()).toBe("active:C");
  expect(app.shows("id:index-main-bubble")).toBe(true);
  expect(app.texts("id:index-main-bubble-text")).toEqual(["C"]);
  expect(app.layout("id:index-main-header-C")).toMatchObject({ x: 17, y: 17, width: 326, height: 31 });
  expect(app.accessibility("id:index-main-key-C")!.current).toBe("true");
  expect(app.accessibility("id:index-main-key-A")!.current).toBeUndefined();
  expect(app.viewStyle("id:index-main-key-C")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:index-main-key-A")!.backgroundColor).toBeUndefined();
  const bubble = app.layout("id:index-main-bubble")!;
  expect(bubble).toMatchObject({ x: 168, y: 168, width: 56, height: 56 });
  const bubbleStyle = app.viewStyle("id:index-main-bubble")!;
  expect(bubbleStyle.backgroundColor).toBe("#ffffffff");
  expect(bubbleStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(bubbleStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(bubbleStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(bubbleStyle.boxShadow!.length).toBe(2);
  const bubbleText = app.spanStyle("id:index-main-bubble-text >> text:C >> nth=0")!;
  expect(bubbleText.fontSize).toBe(22.5);
  expect(bubbleText.fontWeight).toBe(600);
  expect(bubbleText.lineHeight).toBeCloseTo(28.13, 1);
  expect(bubbleText.color).toBe("#09090bff");

  // Bubble auto-hides after the click delay.
  await app.wait(700);
  expect(app.shows("id:index-main-bubble")).toBe(false);

  // Default row click reports the item and section.
  await app.press("id:index-main-item-a1");
  await app.wait(120);
  expect(app.texts("id:index-click-log")[0]).toBe("click:a1:A");

  // Jumping to an unreachable bottom section clamps the scroll but keeps E active.
  await app.press("id:index-main-key-E");
  await app.wait(120);
  expect(mainLog()).toBe("active:C · active:E");
  expect(app.shows("id:index-main-bubble")).toBe(true);
  expect(app.texts("id:index-main-bubble-text")).toEqual(["E"]);
  expect(app.layout("id:index-main-header-E")).toMatchObject({ x: 17, y: 83, width: 326, height: 31 });
  expect(app.layout("id:index-main-header-F")).toMatchObject({ x: 17, y: 206, width: 326, height: 31 });
  expect(app.accessibility("id:index-main-key-E")!.current).toBe("true");
  await app.wait(700);
  expect(app.shows("id:index-main-bubble")).toBe(false);

  // Hovering keys after a click does not scrub.
  await app.hover("id:index-main-key-D");
  await app.wait(150);
  expect(mainLog()).toBe("active:C · active:E");

  // Focused rail key responds to ArrowDown/ArrowUp/Home/End (clamped, no wrap).
  await app.press("id:index-main-key-C");
  await app.wait(150);
  await app.keyboard.press("ArrowDown");
  await app.wait(120);
  await app.keyboard.press("ArrowDown");
  await app.wait(120);
  expect(mainLog()).toMatch(/active:D · active:E$/);
  await app.keyboard.press("ArrowUp");
  await app.wait(120);
  await app.keyboard.press("End");
  await app.wait(120);
  await app.keyboard.press("Home");
  await app.wait(120);
  expect(mainLog()).toMatch(/active:D · active:F · active:A$/);
  await app.keyboard.press("ArrowUp");
  await app.wait(120);
  expect(mainLog()).toMatch(/active:F · active:A$/);
  expect(app.accessibility("id:index-main-key-A")!.current).toBe("true");
  await app.wait(700);
  expect(app.shows("id:index-main-bubble")).toBe(false);

  // Scrolling follows section tops; sticky header stays at the viewport top.
  await app.scroll("id:index-main-scroll", 200);
  await app.wait(300);
  expect(mainLog()).toMatch(/active:B$/);
  expect(app.accessibility("id:index-main-key-B")!.current).toBe("true");
  expect(app.layout("id:index-main-header-B")).toMatchObject({ x: 17, y: 17, width: 326, height: 31 });
  expect(app.layout("id:index-main-header-A")!.y).toBeLessThan(0);
  expect(app.layout("id:index-main-header-A")!.clipped).toBe(true);

  // Scrolling to the bottom selects the last section.
  await app.scroll("id:index-main-scroll", 600);
  await app.wait(300);
  expect(mainLog()).toMatch(/active:F$/);
  expect(app.accessibility("id:index-main-key-F")!.current).toBe("true");
  expect(app.layout("id:index-main-header-F")).toMatchObject({ x: 17, y: 206, width: 326, height: 31 });

  // A press starting on rail key A selects it; a drag that cancels the press
  // clears the scrub state so later hover does not keep jumping.
  await app.press("id:index-main-key-A");
  await app.wait(120);
  expect(mainLog()).toMatch(/active:A$/);
  await app.wait(600);
  expect(app.shows("id:index-main-bubble")).toBe(false);
  const beforeDrag = mainLog();
  await app.dragAndHold("id:index-main-key-A", { x: 0, y: 24 });
  await app.drop();
  await app.wait(450);
  expect(app.shows("id:index-main-bubble")).toBe(false);
  await app.hover("id:index-main-key-D");
  await app.wait(150);
  expect(mainLog()).toBe(beforeDrag);
  await app.hover("id:index-main-key-F");
  await app.wait(150);
  expect(mainLog()).toBe(beforeDrag);

  // Removing the active section resets the current key without firing a change.
  await app.press("id:index-main-key-B");
  await app.wait(200);
  const beforeRemove = mainLog();
  await app.wait(700);
  await app.press("id:index-remove-b");
  await app.wait(250);
  expect(mainLog()).toBe(beforeRemove);
  expect(app.accessibility("id:index-main-rail")!.children!.map((c) => c.label)).toEqual([
    "A",
    "C",
    "D",
    "E",
    "F",
  ]);
  expect(app.accessibility("id:index-main-key-A")!.current).toBe("true");
  expect(app.accessibility("id:index-main-key-B")).toBeNull();

  // Resetting restores sections; emptying leaves an empty rail without errors.
  await app.press("id:index-reset");
  await app.wait(250);
  expect(app.accessibility("id:index-main-rail")!.children!.map((c) => c.label)).toEqual([
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
  ]);
  await app.press("id:index-empty");
  await app.wait(250);
  expect(app.accessibility("id:index-main-rail")!.children).toEqual([]);
  expect(app.shows("id:index-main-bubble")).toBe(false);
  await app.press("id:index-reset");
  await app.wait(250);

  // Custom bar: rail key jumps, non-sticky header scrolls away, custom row press logs.
  await app.press("id:index-custom-key-H");
  await app.wait(200);
  expect(app.texts("id:index-custom-log")[0]).toBe("active:H");
  expect(app.shows("id:index-custom-bubble")).toBe(true);
  expect(app.texts("id:index-custom-bubble-text")).toEqual(["H"]);
  expect(app.layout("id:index-custom-header-H")).toMatchObject({ x: 393, width: 326, height: 31 });
  expect(app.layout("id:index-custom-header-H")!.y).toBeLessThan(80);
  const customG = app.layout("id:index-custom-header-G")!;
  expect(customG.y).toBeLessThan(0);
  expect(customG.clipped).toBe(true);
  await app.press("id:custom-row-g1");
  await app.wait(150);
  expect(app.texts("id:index-custom-click-log")[0]).toBe("row:g1");
});

test("ToneIndexBar follows dark tokens for card, headers, rows, rail keys and bubble", async () => {
  const app = await open("./entries/index-bar.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 800,
    platform: "linux",
  });
  await app.wait(300);
  const root = app.viewStyle("id:index-main")!;
  expect(root.backgroundColor).toBe("#171719ff");
  expect(root.borderColors![0]).toBe("#262629ff");
  expect(root.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#00000052", inset: false },
  ]);
  const header = app.viewStyle("id:index-main-header-A")!;
  expect(header.backgroundColor).toBe("#121213ff");
  expect(header.borderColors![2]).toBe("#ffffff0f");
  expect(app.spanStyle("id:index-main-item-a1-label >> text:Alice Chen >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:index-main-item-a1-meta >> text:Design >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:index-main-heading-A >> text:A >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:index-main-key-A")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:index-main-key-A-text >> text:A >> nth=0")!.color).toBe("#0a0a0bff");
  expect(app.spanStyle("id:index-main-key-B-text >> text:B >> nth=0")!.color).toBe("#d4d4d8ff");
  await app.hover("id:index-main-key-B");
  await app.wait(120);
  expect(app.spanStyle("id:index-main-key-B-text >> text:B >> nth=0")!.color).toBe("#fafafaff");
  await app.hover("id:index-main-item-a2");
  await app.wait(120);
  expect(app.viewStyle("id:index-main-item-a2")!.backgroundColor).toBe("#ffffff11");
  await app.press("id:index-main-key-C");
  await app.wait(150);
  const bubble = app.viewStyle("id:index-main-bubble")!;
  expect(bubble.backgroundColor).toBe("#1d1d20ff");
  expect(bubble.borderColors![0]).toBe("#3f3f44ff");
  expect(bubble.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.spanStyle("id:index-main-bubble-text >> text:C >> nth=0")!.color).toBe("#fafafaff");
});
