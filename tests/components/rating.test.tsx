import { expect, open, test } from "nsh/test";

test("ToneRating rest states, labels, readOnly, disabled, errors and scales", async () => {
  const app = await open("./entries/rating.tsx", { colorScheme: "light", width: 1100, height: 700 });
  const texts = app.texts().join("|");
  expect(texts).toContain("Rating fixtures");
  expect(app.texts("id:rate-helpers")[0]).toBe("max 1,10,5,7 · clamp 4,4.5,0,0");

  // Radiogroup and item semantics; initial readout and no active label at 0.
  const group = app.accessibility("id:rate-basic-group")!;
  expect(group.role).toBe("radiogroup");
  expect(group.label).toBe("Rating");
  expect(group.children.length).toBe(5);
  expect(group.children[0]!.role).toBe("radio");
  expect(group.children[0]!.label).toBe("1 / 5 (Poor)");
  expect(app.accessibility("id:rate-basic-item-1")!.checked).toBe("false");
  expect(app.texts("id:rate-basic-value")[0]).toBe("0");
  expect(app.shows("id:rate-basic-label")).toBe(false);
  const item1 = app.layout("id:rate-basic-item-1")!;
  expect(item1.width).toBe(40);
  expect(item1.height).toBe(40);
  const grp = app.layout("id:rate-basic-group")!;
  expect(grp.width).toBe(218);
  expect(grp.height).toBe(42);
  const grpStyle = app.viewStyle("id:rate-basic-group")!;
  expect(grpStyle.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(grpStyle.borderColors?.[0]).toBe("#00000000");
  expect(app.viewStyle("id:rate-basic-item-1")!.cornerRadii).toEqual([6, 6, 6, 6]);

  // Pressing an item commits, updates checked state, value readout and tier label.
  await app.press("id:rate-basic-item-3");
  await app.waitFor("text:Score 3", { timeout: 3000 });
  expect(app.texts("id:rate-basic-value")[0]).toBe("3");
  expect(app.texts("id:rate-basic-label")[0]).toBe("Good");
  expect(app.accessibility("id:rate-basic-item-3")!.checked).toBe("true");
  expect(app.texts("id:rate-log")[0]).toBe("basic:3");
  // Controlled value updated externally.
  await app.press("id:rate-set5");
  await app.waitFor("text:Score 5", { timeout: 3000 });
  expect(app.texts("id:rate-basic-value")[0]).toBe("5");
  expect(app.texts("id:rate-basic-label")[0]).toBe("Excellent");
  expect(app.accessibility("id:rate-basic-item-5")!.checked).toBe("true");

  // ReadOnly: image role labelled with the score; no radio children; compact glyph wrappers.
  const ro = app.accessibility("id:rate-readonly-group")!;
  expect(ro.role).toBe("image");
  expect(ro.label).toBe("Rated 3.5 out of 5");
  expect(ro.children.length).toBe(0);
  expect(app.texts("id:rate-readonly-value")[0]).toBe("3.5");
  expect(app.texts("id:rate-readonly-label")[0]).toBe("Great");
  const roItem = app.layout("id:rate-readonly-item-1")!;
  expect(roItem.width).toBe(24);
  expect(roItem.height).toBe(24);

  // Disabled: group/item disabled, 45% opacity, presses refused; no log entry.
  const dis = app.accessibility("id:rate-disabled-group")!;
  expect(dis.disabled).toBe(true);
  expect(app.accessibility("id:rate-disabled-item-1")!.disabled).toBe(true);
  expect(Math.round((app.viewStyle("id:rate-disabled-group")!.opacity ?? 1) * 100)).toBe(45);
  let code = "";
  try {
    await app.press("id:rate-disabled-item-1");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:rate-log")[0]).not.toContain("disabled:");

  // Error: danger edge, alert row, description on the group; boolean marks invalid without a row.
  const errGroup = app.accessibility("id:rate-error-group")!;
  expect(errGroup.description).toBe("Pick a rating");
  expect(app.texts("id:rate-error-error").join("")).toBe("Pick a rating");
  expect(app.accessibility("id:rate-error-error")!.role).toBe("alert");
  expect(app.viewStyle("id:rate-error-group")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.spanStyle("text:Pick a rating")!.color).toBe("#bf2328ff");
  expect(app.spanStyle("text:Pick a rating")!.fontSize).toBe(13);
  expect(app.spanStyle("text:Pick a rating")!.fontWeight).toBe(500);
  expect(app.viewStyle("id:rate-error-bool-group")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.shows("id:rate-error-bool-error")).toBe(false);

  // Chinese labels and group naming.
  expect(app.accessibility("id:rate-zh-group")!.label).toBe("评分");
  expect(app.accessibility("id:rate-zh-item-2")!.label).toBe("2 / 5 (一般)");
  expect(app.accessibility("id:rate-zh-item-2")!.checked).toBe("true");
  expect(app.texts("id:rate-zh-value")[0]).toBe("2");
  expect(app.texts("id:rate-zh-label")[0]).toBe("一般");
  expect(app.accessibility("id:rate-zh-readonly-group")!.label).toBe("评分 4.5 / 5");

  // Custom aria-label, max clamps and counts, circle/warning shapes render.
  expect(app.accessibility("id:rate-aria-group")!.label).toBe("Service quality");
  expect(app.accessibility("id:rate-aria-item-4")!.label).toBe("4 / 5 (Great)");
  expect(app.accessibility("id:rate-aria-item-4")!.checked).toBe("true");
  expect(app.shows("id:rate-max3-item-3")).toBe(true);
  expect(app.shows("id:rate-max3-item-4")).toBe(false);
  expect(app.accessibility("id:rate-max3-item-1")!.label).toBe("1 / 3 (Bad)");
  expect(app.shows("id:rate-max10-item-10")).toBe(true);
  expect(app.shows("id:rate-max10-item-11")).toBe(false);
  expect(app.texts("id:rate-max10-value")[0]).toBe("7");
  expect(app.accessibility("id:rate-circle-group")!.role).toBe("radiogroup");
  expect(app.accessibility("id:rate-circle-item-4")!.checked).toBe("true");
  expect(app.texts("id:rate-circle-value")[0]).toBe("4");
});

test("ToneRating pointer half steps, clearable reset and hover preview", async () => {
  const app = await open("./entries/rating.tsx", { colorScheme: "light", width: 1100, height: 700, platform: "linux" });
  // Pointer item sizes: 32pt for sm/md, 34pt for lg (26 glyph + 8 padding).
  expect(app.layout("id:rate-sm-item-1")!.width).toBe(32);
  expect(app.layout("id:rate-md-item-1")!.width).toBe(32);
  expect(app.layout("id:rate-lg-item-1")!.width).toBe(34);

  // Half steps: left half of item 3 commits 2.5, right half commits 3.
  expect(app.texts("id:rate-half-value")[0]).toBe("1.5");
  expect(app.texts("id:rate-half-label")[0]).toBe("Fair");
  expect(app.accessibility("id:rate-half-item-2")!.checked).toBe("true");
  expect(app.accessibility("id:rate-half-item-2")!.label).toBe("1.5 / 5 (Fair)");
  await app.press("id:rate-half-item-3", { position: { x: 4, y: 16 } });
  await app.waitUntil(() => app.texts("id:rate-half-value")[0] === "2.5", { timeout: 3000 });
  expect(app.texts("id:rate-half-label")[0]).toBe("Good");
  expect(app.accessibility("id:rate-half-item-3")!.checked).toBe("true");
  expect(app.texts("id:rate-log")[0]).toBe("half:2.5");
  await app.press("id:rate-half-item-3", { position: { x: 28, y: 16 } });
  await app.waitUntil(() => app.texts("id:rate-half-value")[0] === "3.0", { timeout: 3000 });
  expect(app.texts("id:rate-log")[0]).toBe("half:2.5 | half:3");

  // Hover preview updates the readout and label without committing; leaving resets it.
  await app.hover("id:rate-basic-item-4");
  await app.waitUntil(() => app.texts("id:rate-basic-value")[0] === "4", { timeout: 3000 });
  expect(app.texts("id:rate-basic-label")[0]).toBe("Great");
  expect(app.texts("id:rate-basic-out")[0]).toBe("Score 0");
  expect(app.texts("id:rate-log")[0]).not.toContain("basic:");
  await app.hover("text:Rating fixtures");
  await app.waitUntil(() => app.texts("id:rate-basic-value")[0] === "0", { timeout: 3000 });
  expect(app.shows("id:rate-basic-label")).toBe(false);

  // Clearable: pressing the current score clears to 0; pressing it again sets it.
  expect(app.texts("id:rate-clearable-value")[0]).toBe("2");
  await app.press("id:rate-clearable-item-2");
  await app.waitUntil(() => app.texts("id:rate-clearable-value")[0] === "0", { timeout: 3000 });
  await app.press("id:rate-clearable-item-2");
  await app.waitUntil(() => app.texts("id:rate-clearable-value")[0] === "2", { timeout: 3000 });
  expect(app.texts("id:rate-log")[0]).toContain("clear:0");
  expect(app.texts("id:rate-log")[0]).toContain("clear:2");
});

test("ToneRating radiogroup keyboard navigation", async () => {
  const app = await open("./entries/rating.tsx", { colorScheme: "light", width: 1100, height: 700, platform: "linux" });
  await app.keyboard.press("tab");
  await app.wait(50);
  expect(app.viewStyle("id:rate-keys-item-1")!.boxShadow).toBeDefined();
  expect(app.viewStyle("id:rate-keys-item-2")!.boxShadow).toBeUndefined();
  // ArrowRight/ArrowUp increment by 0.5 when allowHalf; ArrowLeft/ArrowDown decrement.
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:rate-keys-value")[0] === "2.5", { timeout: 3000 });
  expect(app.texts("id:rate-keys-label")[0]).toBe("Good");
  expect(app.texts("id:rate-log")[0]).toBe("keys:2.5");
  expect(app.viewStyle("id:rate-keys-item-3")!.boxShadow).toBeDefined();
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:rate-keys-value")[0] === "3.0", { timeout: 3000 });
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:rate-keys-value")[0] === "2.5", { timeout: 3000 });
  // Home reaches 0 because clearable; End reaches max.
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:rate-keys-value")[0] === "0.0", { timeout: 3000 });
  await app.keyboard.press("end");
  await app.waitUntil(() => app.texts("id:rate-keys-value")[0] === "5.0", { timeout: 3000 });
  // Digits jump to a tier (focusing it); 0 clears when clearable.
  await app.keyboard.press("4");
  await app.waitUntil(() => app.texts("id:rate-keys-value")[0] === "4.0", { timeout: 3000 });
  expect(app.viewStyle("id:rate-keys-item-4")!.boxShadow).toBeDefined();
  await app.keyboard.press("0");
  await app.waitUntil(() => app.texts("id:rate-keys-value")[0] === "0.0", { timeout: 3000 });
  // Space activates the focused item (item 4) once; ArrowDown steps back.
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:rate-keys-value")[0] === "4.0", { timeout: 3000 });
  const afterSpace = app.texts("id:rate-log")[0]!.split(" | ");
  expect(afterSpace[afterSpace.length - 1]).toBe("keys:4");
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts("id:rate-keys-value")[0] === "3.5", { timeout: 3000 });
  expect(app.texts("id:rate-log")[0]).toContain("keys:3.5");
});

test("ToneRating dark palette", async () => {
  const app = await open("./entries/rating.tsx", { colorScheme: "dark", width: 1100, height: 700 });
  expect(app.spanStyle("text:Pick a rating")!.color).toBe("#ff9592ff");
  expect(app.viewStyle("id:rate-error-group")!.borderColors?.[0]).toBe("#cb3c41ff");
  // Labels use ink-muted in dark; the readOnly value keeps ink.
  expect(app.spanStyle("text:一般")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("text:3.5")!.color).toBe("#fafafaff");
});
