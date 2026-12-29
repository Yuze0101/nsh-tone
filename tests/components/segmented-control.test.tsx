import { expect, open, test } from "nsh/test";

test("ToneSegmentedControl renders floating segments, icons, labels and states in light", async () => {
  const app = await open("./entries/segmented-control.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2000,
    platform: "linux",
  });
  await app.waitFor("text:segmented fixture ready", { timeout: 3000 });

  const root = app.accessibility("id:sg-default")!;
  expect(root.role).toBe("radiogroup");
  expect(root.label).toBe("Segmented control");
  expect(app.accessibility("id:sg-default-item-day")!.role).toBe("radio");
  expect(app.accessibility("id:sg-default-item-day")!.checked).toBe("true");
  expect(app.accessibility("id:sg-default-item-week")!.checked).toBe("false");
  expect(app.accessibility("id:sg-default-item-month")!.checked).toBe("false");
  expect(app.texts("id:sg-default-item-day-label")).toEqual(["Day"]);
  expect(app.texts("id:sg-default-item-week-label")).toEqual(["Week"]);

  // Default value is the first option; the active capsule sits inside Day.
  const dayBox = app.layout("id:sg-default-item-day")!;
  const pillBox = app.layout("id:sg-default-pill")!;
  expect(pillBox.x).toBe(dayBox.x);
  expect(pillBox.y).toBe(dayBox.y);
  expect(pillBox.width).toBe(dayBox.width);
  expect(pillBox.height).toBe(dayBox.height);
  const pillStyle = app.viewStyle("id:sg-default-pill")!;
  expect(pillStyle.backgroundColor).toBe("#ffffffff");
  expect(pillStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(pillStyle.cornerRadii?.[0]).toBe(9999);
  expect(pillStyle.boxShadow).toEqual([{ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b0a", inset: false }]);

  // Active label is 600 ink; inactive is 500 secondary; the sizer stays invisible.
  expect(app.spanStyle("id:sg-default-item-day >> text:Day >> nth=0")!.fontWeight).toBe(600);
  expect(app.spanStyle("id:sg-default-item-day >> text:Day >> nth=0")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:sg-default-item-week >> text:Week >> nth=0")!.fontWeight).toBe(500);
  expect(app.spanStyle("id:sg-default-item-week >> text:Week >> nth=0")!.color).toBe("#323236ff");

  // Floating host is transparent, 32pt segments with 2pt row padding and 2pt gaps.
  const rootStyle = app.viewStyle("id:sg-default")!;
  expect(rootStyle.backgroundColor).toBeUndefined();
  expect(rootStyle.boxShadow).toBeUndefined();
  expect(rootStyle.cornerRadii?.[0]).toBe(9999);
  expect(dayBox.height).toBe(32);
  expect(app.layout("id:sg-default")!.height).toBe(36);
  expect(app.spanStyle("id:sg-default-item-day >> text:Day >> nth=0")!.fontSize).toBe(13);

  // Sizes: sm 32, md 36, lg 42; host heights add the 2pt vertical padding.
  expect(app.layout("id:sg-sm")!.height).toBe(36);
  expect(app.layout("id:sg-md")!.height).toBe(40);
  expect(app.layout("id:sg-lg")!.height).toBe(46);
  expect(app.layout("id:sg-md-item-week")!.height).toBe(36);
  expect(app.layout("id:sg-lg-item-month")!.height).toBe(42);
  expect(app.spanStyle("id:sg-md-item-week >> text:Week >> nth=0")!.fontSize).toBe(14);
  expect(app.spanStyle("id:sg-lg-item-month >> text:Month >> nth=0")!.fontSize).toBe(15);
  expect(app.layout("id:sg-lg-item-month")!.width).toBeGreaterThan(app.layout("id:sg-sm-item-day")!.width);

  // Track variant: recessed trough, 4pt inset, input trough shadow, 4pt gaps.
  const trackStyle = app.viewStyle("id:sg-track")!;
  expect(trackStyle.backgroundColor).toBe("#09090b0e");
  expect(trackStyle.boxShadow).toBeDefined();
  expect(trackStyle.cornerRadii?.[0]).toBe(9999);
  const trackRoot = app.layout("id:sg-track")!;
  const trackList = app.layout("id:sg-track-item-list")!;
  const trackItem = app.layout("id:sg-track-item-board")!;
  expect(trackRoot.height).toBe(44);
  expect(trackItem.height).toBe(36);
  expect(trackList.x).toBe(trackRoot.x + 4);
  expect(trackList.y).toBe(trackRoot.y + 4);
  expect(trackItem.x).toBe(trackList.x + trackList.width + 4);
  expect(app.spanStyle("id:sg-track-item-board >> text:Board >> nth=0")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:sg-track-item-board >> text:Board >> nth=0")!.fontWeight).toBe(600);

  // Full width: fills 300pt and splits into equal segments.
  const fullRoot = app.layout("id:sg-full")!;
  expect(fullRoot.width).toBe(300);
  const fullItems = ["list", "board", "timeline"].map((v) => app.layout(`id:sg-full-item-${v}`)!);
  expect(Math.abs(fullItems[0]!.width - fullItems[1]!.width)).toBeLessThan(1.5);
  expect(Math.abs(fullItems[1]!.width - fullItems[2]!.width)).toBeLessThan(1.5);
  expect(fullItems[0]!.x).toBe(fullRoot.x);
  expect(fullItems[2]!.x + fullItems[2]!.width).toBe(fullRoot.x + fullRoot.width);

  // Disabled group dims 45%, reports disabled and refuses presses.
  expect(app.accessibility("id:sg-disabled")!.disabled).toBe(true);
  expect(app.accessibility("id:sg-disabled-item-week")!.disabled).toBe(true);
  expect(Math.round((app.viewStyle("id:sg-disabled")!.opacity ?? 1) * 100)).toBe(45);
  let code = "";
  try {
    await app.press("id:sg-disabled-item-week");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");

  // An all-disabled option list still keeps the root at normal opacity and marks each option disabled.
  expect(app.accessibility("id:sg-all-disabled-item-a")!.disabled).toBe(true);
  expect(app.accessibility("id:sg-all-disabled-item-a")!.checked).toBe("true");
  expect(app.viewStyle("id:sg-all-disabled")!.opacity).toBe(1);
  expect(Math.round((app.viewStyle("id:sg-all-disabled-item-a")!.opacity ?? 1) * 100)).toBe(45);
  expect(app.accessibility("id:sg-all-disabled")!.disabled).toBe(false);

  // Chinese default group name and labels.
  expect(app.accessibility("id:sg-zh")!.label).toBe("分段控制");
  expect(app.texts("id:sg-zh-item-week-label")).toEqual(["周"]);
  expect(app.accessibility("id:sg-zh-item-week")!.checked).toBe("true");

  // Custom JSX icon option renders alongside its label.
  expect(app.shows("id:sg-custom-icon-item-dot")).toBe(true);
  expect(app.texts("id:sg-custom-icon-item-dot-label")).toEqual(["Dot"]);
  expect(app.layout("id:sg-custom-icon-item-dot")!.height).toBe(32);
});

test("ToneSegmentedControl selects on press in controlled and uncontrolled modes", async () => {
  const app = await open("./entries/segmented-control.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2000,
    platform: "linux",
  });
  await app.waitFor("text:segmented fixture ready", { timeout: 3000 });

  expect(app.texts("id:default-mirror")[0]).toBe("Default none");
  await app.press("id:sg-default-item-week");
  await app.waitUntil(() => app.texts("id:default-mirror")[0] === "Default none > week", { timeout: 2000 });
  expect(app.accessibility("id:sg-default-item-day")!.checked).toBe("false");
  expect(app.accessibility("id:sg-default-item-week")!.checked).toBe("true");
  // Capsule moved into Week.
  const weekPill = app.viewStyle("id:sg-default-pill")!;
  expect(weekPill.backgroundColor).toBe("#ffffffff");
  expect(app.layout("id:sg-default-pill")!.x).toBe(app.layout("id:sg-default-item-week")!.x);
  expect(app.spanStyle("id:sg-default-item-week >> text:Week >> nth=0")!.fontWeight).toBe(600);
  expect(app.spanStyle("id:sg-default-item-day >> text:Day >> nth=0")!.fontWeight).toBe(500);

  // Pressing the active option again emits nothing.
  await app.press("id:sg-default-item-week");
  await app.wait(40);
  expect(app.texts("id:default-mirror")[0]).toBe("Default none > week");

  // Controlled via onValueChange alias: initial Pro, press Team updates controller.
  expect(app.texts("id:controlled-mirror")[0]).toBe("Controlled pro log none");
  expect(app.accessibility("id:sg-controlled-item-pro")!.checked).toBe("true");
  await app.press("id:sg-controlled-item-team");
  await app.waitUntil(
    () => app.texts("id:controlled-mirror")[0] === "Controlled team log none > team",
    { timeout: 2000 }
  );
  expect(app.accessibility("id:sg-controlled-item-team")!.checked).toBe("true");
  expect(app.accessibility("id:sg-controlled-item-pro")!.checked).toBe("false");

  // A disabled option refuses presses and keeps the controlled value.
  let code = "";
  try {
    await app.press("id:sg-controlled-item-scale");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:controlled-mirror")[0]).toBe("Controlled team log none > team");

  // Track variant uncontrolled selection updates and moves the capsule.
  expect(app.texts("id:track-mirror")[0]).toBe("Track none");
  await app.press("id:sg-track-item-timeline");
  await app.waitUntil(() => app.texts("id:track-mirror")[0] === "Track none > timeline", { timeout: 2000 });
  expect(app.accessibility("id:sg-track-item-timeline")!.checked).toBe("true");
  expect(app.layout("id:sg-track-pill")!.x).toBe(app.layout("id:sg-track-item-timeline")!.x);
});

test("ToneSegmentedControl keyboard roving, wrapping, skipping disabled and Tab stops", async () => {
  const app = await open("./entries/segmented-control.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2000,
    platform: "linux",
  });
  await app.waitFor("text:segmented fixture ready", { timeout: 3000 });

  expect(app.texts("id:keys-mirror")[0]).toBe("Keys none");
  expect(app.accessibility("id:sg-keys-item-b")!.checked).toBe("true");

  // Press focuses the active segment; one Tab moves to the next group's active segment.
  await app.press("id:sg-default-item-day");
  await app.wait(20);
  await app.keyboard.press("tab");
  await app.wait(20);
  await app.keyboard.press("right");
  await app.waitUntil(
    () => app.texts("id:controlled-mirror")[0] === "Controlled team log none > team",
    { timeout: 2000 }
  );

  // Move across the disabled Gamma in the keys group.
  await app.press("id:sg-keys-item-b");
  await app.wait(20);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:keys-mirror")[0] === "Keys none > d", { timeout: 2000 });
  expect(app.accessibility("id:sg-keys-item-d")!.checked).toBe("true");
  expect(app.accessibility("id:sg-keys-item-c")!.checked).toBe("false");

  // Wrapping end → start and start → end.
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:keys-mirror")[0] === "Keys none > d > a", { timeout: 2000 });
  expect(app.accessibility("id:sg-keys-item-a")!.checked).toBe("true");
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:keys-mirror")[0] === "Keys none > d > a > d", { timeout: 2000 });

  // Vertical arrows mirror horizontal and skip disabled Gamma backwards too.
  await app.keyboard.press("up");
  await app.waitUntil(() => app.texts("id:keys-mirror")[0] === "Keys none > d > a > d > b", { timeout: 2000 });
  await app.keyboard.press("up");
  await app.waitUntil(() => app.texts("id:keys-mirror")[0] === "Keys none > d > a > d > b > a", { timeout: 2000 });
  // Home on the first enabled is a no-op; End jumps to Delta; Down wraps to Alpha.
  await app.keyboard.press("home");
  await app.wait(30);
  expect(app.texts("id:keys-mirror")[0]).toBe("Keys none > d > a > d > b > a");
  await app.keyboard.press("end");
  await app.waitUntil(
    () => app.texts("id:keys-mirror")[0] === "Keys none > d > a > d > b > a > d",
    { timeout: 2000 }
  );
  await app.keyboard.press("down");
  await app.waitUntil(
    () => app.texts("id:keys-mirror")[0] === "Keys none > d > a > d > b > a > d > a",
    { timeout: 2000 }
  );

  // Space and Enter on the focused segment are no-ops (already active).
  await app.keyboard.press("space");
  await app.keyboard.press("enter");
  await app.wait(40);
  expect(app.texts("id:keys-mirror")[0]).toBe("Keys none > d > a > d > b > a > d > a");
  expect(app.accessibility("id:sg-keys-item-a")!.checked).toBe("true");
});

test("ToneSegmentedControl hover, keyboard focus ring and dark tokens", async () => {
  const app = await open("./entries/segmented-control.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2000,
    platform: "linux",
  });
  await app.waitFor("text:segmented fixture ready", { timeout: 3000 });

  // Hover on an inactive segment: bg-hover fill and label rises to ink.
  await app.hover("id:sg-default-item-week");
  await app.wait(40);
  expect(app.viewStyle("id:sg-default-item-week")!.backgroundColor).toBe("#09090b0a");
  expect(app.spanStyle("id:sg-default-item-week >> text:Week >> nth=0")!.color).toBe("#09090bff");

  // Keyboard focus ring: white cutout + accent ring + soft halo.
  await app.press("id:sg-keys-item-b");
  await app.wait(20);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:keys-mirror")[0] === "Keys none > d", { timeout: 2000 });
  const focused = app.viewStyle("id:sg-keys-item-d")!;
  expect(focused.boxShadow?.length).toBe(3);
  expect(focused.boxShadow?.[0]).toMatchObject({ spread: 2, color: "#f4f4f5ff" });
  expect(focused.boxShadow?.[1]).toMatchObject({ spread: 4, color: "#09090bff" });
  expect(focused.boxShadow?.[2]).toMatchObject({ spread: 6, color: "#09090b2e" });

  // Dark scheme: floating/track tokens, capsule surface, label ink and track fill.
  await app.hover("id:toggle-scheme");
  await app.press("id:toggle-scheme");
  await app.wait(140);
  expect(app.viewStyle("id:root")!.backgroundColor).toBe("#0a0a0bff");
  expect(app.viewStyle("id:sg-default")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:sg-default-pill")!.backgroundColor).toBe("#222225ff");
  expect(app.viewStyle("id:sg-default-pill")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.spanStyle("id:sg-default-item-day >> text:Day >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:sg-default-item-week >> text:Week >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:sg-track")!.backgroundColor).toBe("#ffffff14");
  await app.hover("id:sg-default-item-week");
  await app.wait(40);
  expect(app.viewStyle("id:sg-default-item-week")!.backgroundColor).toBe("#ffffff11");
  expect(app.spanStyle("id:sg-default-item-week >> text:Week >> nth=0")!.color).toBe("#fafafaff");

  // Back to light restores tokens live.
  await app.press("id:toggle-scheme");
  await app.wait(140);
  expect(app.viewStyle("id:root")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:sg-default-pill")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:sg-track")!.backgroundColor).toBe("#09090b0e");
});

test("ToneSegmentedControl overflows inside a constrained parent and keyboard scrolling reveals segments", async () => {
  const app = await open("./entries/segmented-control.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2000,
    platform: "linux",
  });
  await app.waitFor("text:segmented fixture ready", { timeout: 3000 });

  const root = app.layout("id:sg-overflow")!;
  expect(root.width).toBe(180);
  // Long options do not widen the constrained parent; Billing starts clipped offscreen.
  const billingBefore = app.layout("id:sg-overflow-item-billing")!;
  expect(billingBefore.x + billingBefore.width).toBeGreaterThan(root.x + root.width);

  // Wheel scroll moves the row sideways inside the fixed viewport.
  const firstBefore = app.layout("id:sg-overflow-item-overview")!.x;
  await app.wheel("id:sg-overflow", { x: 120 });
  await app.waitUntil(
    () => (app.layout("id:sg-overflow-item-overview")?.x ?? firstBefore) < firstBefore,
    { timeout: 3000 }
  );

  // Keyboard End selects Billing and scrolls it into view.
  await app.press("id:sg-overflow-item-overview");
  await app.wait(20);
  await app.keyboard.press("end");
  await app.waitUntil(() => app.accessibility("id:sg-overflow-item-billing")?.checked === "true", {
    timeout: 2000,
  });
  await app.waitUntil(
    () => {
      const box = app.layout("id:sg-overflow-item-billing");
      if (!box) return false;
      return box.x + box.width <= root.x + root.width + 0.5 && box.x >= root.x - 0.5;
    },
    { timeout: 2000 }
  );
  expect(app.layout("id:sg-overflow-item-billing")!.clipped).toBeFalsy();

  // Home jumps back to Overview and scrolls the row to the start.
  await app.keyboard.press("home");
  await app.waitUntil(() => app.accessibility("id:sg-overflow-item-overview")?.checked === "true", {
    timeout: 2000,
  });
  await app.waitUntil(() => (app.layout("id:sg-overflow-item-overview")?.x ?? Infinity) <= root.x + 0.5, {
    timeout: 2000,
  });
  expect(app.layout("id:sg-overflow-item-overview")!.x).toBe(root.x);
});
