import { expect, open, test } from "nsh/test";

test("ToneTagInput light structure, chips, sizes, invalid, disabled, focus and hover", async () => {
  const app = await open("./entries/tag-input.tsx", { colorScheme: "light", width: 900, height: 1300, platform: "linux" });
  const texts = app.texts().join("|");
  for (const s of ["react", "tailwind", "base-ui", "Stack react,tailwind,base-ui · log start", "alpha", "Free alpha", "locked", "readonly", "one", "At least one valid tag is required", "k"]) {
    expect(texts).toContain(s);
  }
  expect(app.shows("text:Type tag and press Enter...")).toBe(true);
  expect(app.shows("text:输入标签后回车...")).toBe(true);

  const field = app.viewStyle("id:ti-stack-field")!;
  expect(field.backgroundColor).toBe("#ffffffff");
  expect(field.borderColors?.[0]).toBe("#8c8c91ff");
  expect(field.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(field.borderWidths).toEqual([1, 1, 1, 1]);
  expect(field.boxShadow).toEqual([{ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06", inset: false }]);
  expect(app.layout("id:ti-stack-field")!.height).toBe(36);
  const react = app.viewStyle("id:ti-stack-chip-react")!;
  expect(react.backgroundColor).toBe("#fafafaff");
  expect(react.borderColors?.[0]).toBe("#e8e8ebff");
  expect(react.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(react.borderWidths).toEqual([1, 1, 1, 1]);
  const reactLayout = app.layout("id:ti-stack-chip-react")!;
  expect(reactLayout.height).toBe(24);
  expect(reactLayout.y).toBe(25);
  expect(app.accessibility("id:ti-stack-chip-react-remove")!.role).toBe("button");
  expect(app.accessibility("id:ti-stack-chip-react-remove")!.label).toBe("Remove react");
  expect(app.layout("id:ti-stack-chip-react-remove")).toMatchObject({ width: 16, height: 16 });
  expect(app.viewStyle("id:ti-stack-chip-react-remove")!.cornerRadii).toEqual([6, 6, 6, 6]);
  const t = app.layout("id:ti-stack-chip-tailwind")!;
  const b = app.layout("id:ti-stack-chip-base-ui")!;
  expect(t.x).toBe(reactLayout.x + reactLayout.width + 6);
  expect(b.x).toBe(t.x + t.width + 6);
  const inputLayout = app.layout("id:ti-stack")!;
  expect(inputLayout.x).toBe(b.x + b.width + 6);
  expect(inputLayout.height).toBe(20);
  expect(inputLayout.y).toBe(27);

  // Sizes: sm 32 / md 36 / lg 42 on pointer.
  expect(app.layout("id:ti-sm-field")!.height).toBe(32);
  expect(app.layout("id:ti-md-field")!.height).toBe(36);
  expect(app.layout("id:ti-lg-field")!.height).toBe(42);
  expect(app.viewStyle("id:ti-sm-field")!.cornerRadii).toEqual([10, 10, 10, 10]);

  // Disabled: bg-disabled fill, plain border, disabled input and remove buttons.
  const off = app.viewStyle("id:ti-disabled-field")!;
  expect(off.backgroundColor).toBe("#09090b0a");
  expect(off.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.enabled("id:ti-disabled")).toBe(false);
  const offRemove = app.accessibility("id:ti-disabled-chip-locked-remove")!;
  expect(offRemove.disabled).toBe(true);
  expect(offRemove.label).toBe("移除 locked");
  expect(app.viewStyle("id:ti-disabled-chip-locked")!.backgroundColor).toBe("#fafafaff");

  // Invalid: danger edge, alert row, description and aria aliases.
  const err = app.viewStyle("id:ti-error-field")!;
  expect(err.borderColors?.[0]).toBe("#ce2d32ff");
  expect(err.backgroundColor).toBe("#ffffffff");
  const alert = app.accessibility("id:ti-error-error")!;
  expect(alert.role).toBe("alert");
  expect(alert.name).toBe("At least one valid tag is required");
  expect(app.count("role:alert")).toBe(1);
  expect(app.accessibility("id:ti-error")!.description).toBe("At least one valid tag is required");
  const errSpan = app.spanStyle("text:At least one valid tag is required");
  expect(errSpan.color).toBe("#bf2328ff");
  expect(errSpan.fontSize).toBe(13);
  expect(errSpan.fontWeight).toBe(500);
  expect(app.viewStyle("id:ti-aria-field")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.accessibility("id:ti-aria")!.label).toBe("Keywords");
  expect(app.accessibility("id:ti-free")!.label).toBe("Free tags");
  expect(app.accessibility("id:ti-free")!.description).toBe("Type comma to split");

  // Hover idle fields changes the edge; invalid and disabled fields keep theirs.
  await app.hover("id:ti-free-field");
  expect(app.viewStyle("id:ti-free-field")!.borderColors?.[0]).toBe("#717176ff");
  await app.hover("id:ti-error-field");
  expect(app.viewStyle("id:ti-error-field")!.borderColors?.[0]).toBe("#ce2d32ff");
  await app.hover("id:ti-disabled-field");
  expect(app.viewStyle("id:ti-disabled-field")!.borderColors?.[0]).toBe("#e8e8ebff");

  // Focus-within: accent edge + 3pt halo; invalid focus keeps danger edge + danger halo.
  await app.type("id:ti-stack", "draft");
  expect(app.viewStyle("id:ti-stack-field")!.borderColors?.[0]).toBe("#09090bff");
  expect(app.viewStyle("id:ti-stack-field")!.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06", inset: false },
    { x: 0, y: 0, blur: 0, spread: 3, color: "#09090b29", inset: false },
  ]);
  await app.type("id:ti-error", "bad");
  expect(app.viewStyle("id:ti-error-field")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:ti-error-field")!.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06", inset: false },
    { x: 0, y: 0, blur: 0, spread: 3, color: "#ce2d322e", inset: false },
  ]);
});

test("ToneTagInput commits Enter, comma, paste and removes chips", async () => {
  const app = await open("./entries/tag-input.tsx", { colorScheme: "light", width: 900, height: 1300, platform: "linux" });

  await app.type("id:ti-stack", "motion");
  await app.keyboard.press("enter");
  await app.waitFor("text:Stack react,tailwind,base-ui,motion · log start | react+tailwind+base-ui+motion", { timeout: 3000 });
  expect(app.value("id:ti-stack")).toBe("");
  expect(app.texts("id:ti-stack-live")[0]).toBe("Added motion");
  expect(app.shows("id:ti-stack-chip-motion")).toBe(true);
  expect(app.shows("text:Add...")).toBe(true);

  // Comma (typed separately so the controlled draft clears before the next word).
  await app.type("id:ti-stack", "one");
  await app.wait(60);
  await app.type("id:ti-stack", ",");
  await app.waitFor("text:Stack react,tailwind,base-ui,motion,one · log start | react+tailwind+base-ui+motion | react+tailwind+base-ui+motion+one", { timeout: 3000 });
  expect(app.value("id:ti-stack")).toBe("");
  expect(app.texts("id:ti-stack-live")[0]).toBe("Added one");
  expect(app.shows("id:ti-stack-chip-one")).toBe(true);

  // Remove via chip button (focus returns/stays on the field).
  await app.press("id:ti-stack-chip-react-remove");
  await app.waitFor("text:Stack tailwind,base-ui,motion,one · log start | react+tailwind+base-ui+motion | react+tailwind+base-ui+motion+one | tailwind+base-ui+motion+one", { timeout: 3000 });
  expect(app.shows("id:ti-stack-chip-react")).toBe(false);
  expect(app.texts("id:ti-stack-live")[0]).toBe("Removed react");

  // Backspace with a non-empty draft deletes text; then on an empty draft it arms the last chip and removes it.
  await app.type("id:ti-stack", "x");
  await app.keyboard.press("backspace");
  expect(app.value("id:ti-stack")).toBe("");
  expect(app.viewStyle("id:ti-stack-chip-one")!.backgroundColor).toBe("#fafafaff");
  await app.keyboard.press("backspace");
  expect(app.viewStyle("id:ti-stack-chip-one")!.backgroundColor).toBe("#fdf1f2ff");
  expect(app.viewStyle("id:ti-stack-chip-one")!.borderColors?.[0]).toBe("#ce2d32ff");
  await app.keyboard.press("backspace");
  await app.waitFor("text:Stack tailwind,base-ui,motion · log start | react+tailwind+base-ui+motion | react+tailwind+base-ui+motion+one | tailwind+base-ui+motion+one | tailwind+base-ui+motion", { timeout: 3000 });
  expect(app.shows("id:ti-stack-chip-one")).toBe(false);
  expect(app.texts("id:ti-stack-live")[0]).toBe("Removed one");

  // Uncontrolled field: single paste inserts into the draft; Enter commits; multi paste splits.
  await app.paste("id:ti-free", { text: "Zed" });
  expect(app.value("id:ti-free")).toBe("Zed");
  await app.keyboard.press("enter");
  await app.waitFor("text:Free alpha,Zed", { timeout: 3000 });
  expect(app.texts("id:ti-free-live")[0]).toBe("Added Zed");
  await app.paste("id:ti-free", { text: "red;green\nblue,red" });
  await app.waitFor("text:Free alpha,Zed,red,green,blue", { timeout: 3000 });
  expect(app.texts("id:ti-free-live")[0]).toBe("Added red, green, blue");
  await app.press("id:ti-free-chip-alpha-remove");
  await app.waitFor("text:Free Zed,red,green,blue", { timeout: 3000 });

  // Pressing the field surface focuses the input.
  await app.press("id:ti-free-field");
  await app.type("id:ti-free", "focus");
  expect(app.value("id:ti-free")).toBe("focus");
  expect(app.viewStyle("id:ti-free-field")!.borderColors?.[0]).toBe("#09090bff");
});

test("ToneTagInput caps maxTags, strips hashes and announces limits", async () => {
  const app = await open("./entries/tag-input.tsx", { colorScheme: "light", width: 900, height: 1300, platform: "linux" });
  await app.type("id:ti-limit", "#design");
  await app.keyboard.press("enter");
  await app.waitFor("text:Limit design · log start | design", { timeout: 3000 });
  expect(app.texts("id:ti-limit-live")[0]).toBe("Added design");
  expect(app.shows("id:ti-limit-chip-design")).toBe(true);
  await app.paste("id:ti-limit", { text: "#alpha, #beta, #gamma" });
  await app.waitFor("text:Limit design,alpha · log start | design | design+alpha", { timeout: 3000 });
  expect(app.texts("id:ti-limit-live")[0]).toBe("Added alpha. Reached maximum of 2 tags");
  expect(app.shows("id:ti-limit-chip-alpha")).toBe(true);
  expect(app.shows("id:ti-limit-chip-beta")).toBe(false);
  expect(app.shows("id:ti-limit-chip-gamma")).toBe(false);
  expect(app.texts("id:ti-limit-count")[0]).toBe("2/2");
  expect(app.shows("text:Max 2")).toBe(true);
  await app.paste("id:ti-limit", { text: "gamma" });
  await app.keyboard.press("enter");
  await app.waitFor("text:Maximum of 2 tags reached", { timeout: 3000 });
  expect(app.texts("id:ti-limit-mirror")[0]).toBe("Limit design,alpha · log start | design | design+alpha");
  expect(app.value("id:ti-limit")).toBe("");
  await app.press("id:ti-limit-chip-alpha-remove");
  await app.waitFor("text:Limit design · log start | design | design+alpha | design", { timeout: 3000 });
  expect(app.texts("id:ti-limit-live")[0]).toBe("Removed alpha");
  expect(app.shows("id:ti-limit-count")).toBe(false);
});

test("ToneTagInput Chinese locale, touch sizing and disabled remove guard", async () => {
  const app = await open("./entries/tag-input.tsx", { colorScheme: "light", width: 900, height: 1300 });
  expect(app.shows("text:输入标签后回车...")).toBe(true);
  expect(app.layout("id:ti-zh")!.height).toBe(24);
  expect(app.layout("id:ti-sm-field")!.height).toBe(34);
  expect(app.layout("id:ti-md-field")!.height).toBe(36);
  expect(app.layout("id:ti-lg-field")!.height).toBe(42);
  await app.type("id:ti-zh", "标签");
  await app.keyboard.press("enter");
  await app.waitFor("text:已添加 标签", { timeout: 3000 });
  const remove = app.accessibility("label:移除 标签")!;
  expect(remove.role).toBe("button");
  expect(remove.label).toBe("移除 标签");
  await app.press("label:移除 标签");
  await app.waitFor("text:已移除 标签", { timeout: 3000 });
  expect(app.shows("label:移除 标签")).toBe(false);

  let code = "";
  try {
    await app.press("id:ti-disabled-chip-locked-remove");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
});

test("ToneTagInput follows dark scheme", async () => {
  const app = await open("./entries/tag-input.tsx", { colorScheme: "light", width: 900, height: 1300, platform: "linux" });
  await app.press("id:toggle-scheme");
  const field = app.viewStyle("id:ti-stack-field")!;
  expect(field.backgroundColor).toBe("#121213ff");
  expect(field.borderColors?.[0]).toBe("#6d6d73ff");
  expect(field.boxShadow).toEqual([{ x: 0, y: 1, blur: 1.5, spread: 0, color: "#0000003d", inset: true }]);
  const chip = app.viewStyle("id:ti-stack-chip-react")!;
  expect(chip.backgroundColor).toBe("#121213ff");
  expect(chip.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:ti-disabled-field")!.backgroundColor).toBe("#ffffff0b");
  expect(app.viewStyle("id:ti-disabled-field")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:ti-error-field")!.borderColors?.[0]).toBe("#cb3c41ff");
  expect(app.viewStyle("id:ti-error-field")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:ti-aria-field")!.borderColors?.[0]).toBe("#cb3c41ff");
  expect(app.spanStyle("text:At least one valid tag is required").color).toBe("#ff9592ff");
});
