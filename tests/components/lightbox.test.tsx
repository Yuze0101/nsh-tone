import { expect, open, test } from "nsh/test";

test("ToneLightbox renders the always-dark fullscreen viewer, header, stage, capsule and thumbnails", async () => {
  const app = await open("./entries/lightbox.tsx", {
    colorScheme: "light",
    width: 900,
    height: 650,
    platform: "linux",
  });
  await app.wait(40);
  await app.press("id:open-gallery");
  await app.wait(100);

  const dialog = app.accessibility("role:dialog")!;
  expect(dialog).toMatchObject({ role: "dialog", label: "Mountain lake" });
  expect(app.texts("id:lb-gallery-root")).toEqual([
    "1 / 4Mountain lakeDawn over the ridge1:1",
  ]);

  // Fullscreen always-dark scrim even while the app is in light mode.
  expect(app.layout("id:lb-gallery-root")).toMatchObject({ x: 0, y: 0, width: 900, height: 650 });
  expect(app.viewStyle("id:lb-gallery-root")!.backgroundColor).toBe("#0a0a0beb");

  // Header: 58pt with counter pill, title/caption column and 36pt glass close.
  expect(app.layout("id:lb-gallery-header")).toMatchObject({ x: 0, y: 0, width: 900, height: 58 });
  const counter = app.layout("id:lb-gallery-counter")!;
  expect(counter).toMatchObject({ x: 16, y: 21, width: 58, height: 22 });
  const counterStyle = app.viewStyle("id:lb-gallery-counter")!;
  expect(counterStyle.backgroundColor).toBe("#18181be6");
  expect(counterStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(counterStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(counterStyle.borderColors?.[0]).toBe("#ffffff24");
  expect(counterStyle.boxShadow).toEqual([
    { x: 0, y: 1, blur: 0, spread: 0, color: "#ffffff1a", inset: true },
    { x: 0, y: 0, blur: 0, spread: 1, color: "#ffffff0d", inset: true },
    { x: 0, y: 18, blur: 44, spread: -10, color: "#0000007a", inset: false },
    { x: 0, y: 4, blur: 12, spread: -2, color: "#00000047", inset: false },
  ]);
  expect(app.accessibility("id:lb-gallery-counter")!.name).toBe("1 / 4");
  expect(app.layout("id:lb-gallery-title")).toMatchObject({ x: 84, y: 16, width: 136, height: 17 });
  expect(app.layout("id:lb-gallery-caption")).toMatchObject({ x: 84, y: 33, width: 136, height: 15 });
  expect(app.spanStyle("id:lb-gallery-title >> text:Mountain lake >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#fafafaff",
  });
  expect(app.spanStyle("id:lb-gallery-caption >> text:Dawn over the ridge >> nth=0")).toMatchObject({
    fontSize: 13,
    fontWeight: 400,
    color: "#b4b4baff",
  });
  const close = app.layout("id:lb-gallery-close")!;
  expect(close).toMatchObject({ x: 848, y: 14, width: 36, height: 36 });
  const closeStyle = app.viewStyle("id:lb-gallery-close")!;
  expect(closeStyle.backgroundColor).toBe("#18181be6");
  expect(closeStyle.cornerRadii).toEqual([18, 18, 18, 18]);
  expect(closeStyle.borderColors?.[0]).toBe("#ffffff24");
  expect(app.accessibility("id:lb-gallery-close")).toMatchObject({
    role: "button",
    label: "Close lightbox",
  });

  // Stage: 460pt tall, circular glass prev/next, centered loading frame.
  expect(app.layout("id:lb-gallery-stage")).toMatchObject({ x: 0, y: 58, width: 900, height: 460 });
  const prev = app.layout("id:lb-gallery-prev")!;
  const next = app.layout("id:lb-gallery-next")!;
  expect(prev).toMatchObject({ x: 20, y: 268, width: 40, height: 40 });
  expect(next).toMatchObject({ x: 840, y: 268, width: 40, height: 40 });
  expect(app.viewStyle("id:lb-gallery-prev")!.cornerRadii).toEqual([20, 20, 20, 20]);
  expect(app.viewStyle("id:lb-gallery-prev")!.backgroundColor).toBe("#18181be6");
  expect(app.accessibility("id:lb-gallery-prev")).toMatchObject({ label: "Previous image" });
  expect(app.accessibility("id:lb-gallery-next")).toMatchObject({ label: "Next image" });
  expect(app.layout("id:lb-gallery-frame")).toMatchObject({ x: 290, y: 188, width: 320, height: 200 });
  const image = app.layout("id:lb-gallery-image")!;
  expect(image).toMatchObject({ x: 290, y: 188, width: 320, height: 200 });
  const imageStyle = app.viewStyle("id:lb-gallery-image")!;
  expect(imageStyle.opacity).toBe(0);
  expect(imageStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(imageStyle.boxShadow).toEqual([
    { x: 0, y: 18, blur: 42, spread: -10, color: "#000000a3", inset: false },
  ]);
  expect(app.accessibility("id:lb-gallery-image")!.label).toBe("Mountain lake at dawn");
  expect(app.layout("id:lb-gallery-loading")).toMatchObject({ x: 290, y: 188, width: 320, height: 200 });
  const ring = app.viewStyle("id:lb-gallery-loading-ring")!;
  expect(ring.borderWidths).toEqual([2, 2, 2, 2]);
  expect(ring.borderColors?.[0]).toBe("#fafafaff");
  expect(ring.borderColors?.[1]).toBe("#fafafa38");
  expect(app.layout("id:lb-gallery-error")).toBeNull();

  // Footer: floating capsule (340×50) with 36pt actions and a 52pt 1:1 pill.
  expect(app.layout("id:lb-gallery-footer")).toMatchObject({ x: 0, y: 518, width: 900, height: 132 });
  expect(app.layout("id:lb-gallery-toolbar")).toMatchObject({ x: 280, y: 526, width: 340, height: 50 });
  const toolbarStyle = app.viewStyle("id:lb-gallery-toolbar")!;
  expect(toolbarStyle.backgroundColor).toBe("#18181be6");
  expect(toolbarStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(toolbarStyle.borderColors?.[0]).toBe("#ffffff24");
  expect(app.accessibility("id:lb-gallery-toolbar")).toMatchObject({
    role: "toolbar",
    label: "Image controls",
  });
  for (const [id, x] of [
    ["toolbar-prev", 287],
    ["toolbar-next", 329],
    ["zoom-out", 382],
    ["zoom-in", 482],
    ["rotate", 535],
    ["download", 577],
  ] as const) {
    expect(app.layout(`id:lb-gallery-${id}`)).toMatchObject({ x, y: 533, width: 36, height: 36 });
  }
  expect(app.layout("id:lb-gallery-zoom-reset")).toMatchObject({ x: 424, y: 533, width: 52, height: 36 });
  expect(app.viewStyle("id:lb-gallery-zoom-reset")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.spanStyle("id:lb-gallery-zoom-reset >> text:1:1 >> nth=0")).toMatchObject({
    fontSize: 13,
    fontWeight: 500,
    color: "#fafafaff",
  });
  expect(app.accessibility("id:lb-gallery-toolbar-prev")).toMatchObject({ label: "Previous", disabled: false });
  expect(app.accessibility("id:lb-gallery-toolbar-next")).toMatchObject({ label: "Next", disabled: false });
  expect(app.accessibility("id:lb-gallery-zoom-out")).toMatchObject({ label: "Zoom out", disabled: false });
  expect(app.accessibility("id:lb-gallery-zoom-in")).toMatchObject({ label: "Zoom in", disabled: false });
  expect(app.accessibility("id:lb-gallery-rotate")).toMatchObject({ label: "Rotate 90 degrees" });
  expect(app.accessibility("id:lb-gallery-download")).toMatchObject({ label: "Download image" });

  // Thumbnail rail: 44pt tabs, active ink edge 100%, inactive border 55%.
  expect(app.layout("id:lb-gallery-thumbs")).toMatchObject({ x: 345, y: 586, width: 210, height: 48 });
  expect(app.layout("id:lb-gallery-thumb-0")).toMatchObject({ x: 353, y: 588, width: 44, height: 44 });
  expect(app.layout("id:lb-gallery-thumb-1")).toMatchObject({ x: 403, y: 588, width: 44, height: 44 });
  const activeThumb = app.viewStyle("id:lb-gallery-thumb-0")!;
  expect(activeThumb.opacity).toBe(1);
  expect(activeThumb.borderColors?.[0]).toBe("#fafafaff");
  expect(activeThumb.cornerRadii).toEqual([6, 6, 6, 6]);
  const inactiveThumb = app.viewStyle("id:lb-gallery-thumb-1")!;
  expect(inactiveThumb.opacity).toBeCloseTo(0.55);
  expect(inactiveThumb.borderColors?.[0]).toBe("#262629ff");
  expect(app.accessibility("id:lb-gallery-thumbs")).toMatchObject({ role: "tablist", label: "Thumbnails" });
  expect(app.accessibility("id:lb-gallery-thumb-0")).toMatchObject({
    role: "tab",
    label: "Mountain lake",
    selected: true,
  });
  expect(app.accessibility("id:lb-gallery-thumb-1")).toMatchObject({
    role: "tab",
    label: "Forest path",
    selected: false,
  });
  expect(app.count("role:tab")).toBe(4);

  // Close button closes and reports through onClose.
  await app.press("id:lb-gallery-close");
  await app.wait(100);
  expect(app.accessibility("role:dialog")).toBeNull();
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 0 · changes 0 · downloads none · closed gallery",
  ]);
});

test("ToneLightbox navigates with buttons, thumbnails, keys and horizontal drags", async () => {
  const app = await open("./entries/lightbox.tsx", {
    colorScheme: "light",
    width: 900,
    height: 650,
    platform: "linux",
  });
  await app.wait(40);
  await app.press("id:open-gallery");
  await app.wait(100);

  // Stage next/prev and controlled index log.
  await app.press("id:lb-gallery-next");
  await app.wait(30);
  expect(app.texts("id:lb-gallery-root")).toEqual([
    "2 / 4Forest pathLight through the pines1:1",
  ]);
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 1 · changes 1 · downloads none · closed none",
  ]);
  expect(app.accessibility("id:lb-gallery-thumb-1")!.selected).toBe(true);
  expect(app.accessibility("id:lb-gallery-thumb-0")!.selected).toBe(false);
  expect(app.viewStyle("id:lb-gallery-thumb-1")!.opacity).toBe(1);
  expect(app.viewStyle("id:lb-gallery-thumb-0")!.opacity).toBeCloseTo(0.55);
  await app.press("id:lb-gallery-prev");
  await app.wait(30);
  expect(app.texts("id:lb-gallery-root")).toEqual([
    "1 / 4Mountain lakeDawn over the ridge1:1",
  ]);
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 0 · changes 2 · downloads none · closed none",
  ]);

  // Wrap around from the first slide to the last.
  await app.press("id:lb-gallery-prev");
  await app.wait(30);
  expect(app.texts("id:lb-gallery-root")).toEqual([
    "4 / 4Ocean cliffsWaves below the headland1:1",
  ]);
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 3 · changes 3 · downloads none · closed none",
  ]);

  // Thumbnail press jumps directly.
  await app.press("id:lb-gallery-thumb-2");
  await app.wait(30);
  expect(app.texts("id:lb-gallery-root")).toEqual([
    "3 / 4Desert dunesWind-carved ridges1:1",
  ]);
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 2 · changes 4 · downloads none · closed none",
  ]);

  // Initial keyboard focus is inside the dialog: arrows, Home/End navigate.
  await app.keyboard.press("right");
  await app.wait(30);
  expect(app.texts("id:lb-gallery-root")).toEqual([
    "4 / 4Ocean cliffsWaves below the headland1:1",
  ]);
  await app.keyboard.press("home");
  await app.wait(30);
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 0 · changes 6 · downloads none · closed none",
  ]);
  await app.keyboard.press("end");
  await app.wait(30);
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 3 · changes 7 · downloads none · closed none",
  ]);
  await app.keyboard.press("left");
  await app.wait(30);
  expect(app.texts("id:lb-gallery-root")).toEqual([
    "3 / 4Desert dunesWind-carved ridges1:1",
  ]);
  await app.keyboard.press("home");
  await app.wait(30);
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 0 · changes 9 · downloads none · closed none",
  ]);

  // Horizontal drag at 1× swipes to the next slide; a vertical drag closes.
  await app.drag("id:lb-gallery-frame", { x: -120, y: 0 });
  await app.wait(40);
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 1 · changes 10 · downloads none · closed none",
  ]);
  expect(app.texts("id:lb-gallery-root")).toEqual([
    "2 / 4Forest pathLight through the pines1:1",
  ]);
  await app.drag("id:lb-gallery-frame", { x: 0, y: 140 });
  await app.wait(100);
  expect(app.accessibility("role:dialog")).toBeNull();
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 1 · changes 10 · downloads none · closed gallery",
  ]);
});

test("ToneLightbox zooms, rotates, resets, wheel-zooms and toggles 2× on double click", async () => {
  const app = await open("./entries/lightbox.tsx", {
    colorScheme: "light",
    width: 900,
    height: 650,
    platform: "linux",
  });
  await app.wait(40);
  await app.press("id:open-gallery");
  await app.wait(100);
  const resetText = () => app.texts("id:lb-gallery-root")[0];

  // Zoom buttons step by 25%; zoom-out disables at 50%, zoom-in at 400%.
  await app.press("id:lb-gallery-zoom-in");
  await app.wait(20);
  expect(resetText()).toContain("125%");
  await app.press("id:lb-gallery-zoom-out");
  await app.wait(20);
  expect(resetText()).toContain("1:1");
  await app.press("id:lb-gallery-zoom-out");
  await app.press("id:lb-gallery-zoom-out");
  await app.wait(20);
  expect(resetText()).toContain("50%");
  expect(app.accessibility("id:lb-gallery-zoom-out")).toMatchObject({ disabled: true });
  await app.press("id:lb-gallery-zoom-reset");
  await app.wait(20);
  expect(resetText()).toContain("1:1");
  for (let i = 0; i < 12; i++) await app.press("id:lb-gallery-zoom-in");
  await app.wait(20);
  expect(resetText()).toContain("400%");
  expect(app.accessibility("id:lb-gallery-zoom-in")).toMatchObject({ disabled: true });
  expect(app.accessibility("id:lb-gallery-zoom-out")).toMatchObject({ disabled: false });
  await app.press("id:lb-gallery-zoom-reset");
  await app.wait(20);

  // Rotate: at 1× a quarter turn shows 100% (not 1:1); reset restores 1:1.
  await app.press("id:lb-gallery-rotate");
  await app.wait(20);
  expect(resetText()).toContain("100%");
  expect(app.texts("id:lb-gallery-root")).toEqual([
    "1 / 4Mountain lakeDawn over the ridge100%",
  ]);
  await app.press("id:lb-gallery-zoom-reset");
  await app.wait(20);
  expect(resetText()).toContain("1:1");

  // Wheel: up zooms in one 25% step, down zooms back out.
  await app.wheel("id:lb-gallery-stage", { y: -120 });
  await app.wait(30);
  expect(resetText()).toContain("125%");
  await app.wheel("id:lb-gallery-stage", { y: 120 });
  await app.wait(30);
  expect(resetText()).toContain("1:1");

  // Keyboard +/− and R/0.
  await app.keyboard.press("plus");
  await app.wait(20);
  expect(resetText()).toContain("125%");
  await app.keyboard.press("minus");
  await app.wait(20);
  expect(resetText()).toContain("1:1");
  await app.keyboard.press("r");
  await app.wait(20);
  expect(resetText()).toContain("100%");
  await app.keyboard.press("0");
  await app.wait(20);
  expect(resetText()).toContain("1:1");

  // Double click toggles 2× and back to 1:1.
  await app.press("id:lb-gallery-frame");
  await app.press("id:lb-gallery-frame");
  await app.wait(30);
  expect(resetText()).toContain("200%");
  await app.wait(400);
  await app.press("id:lb-gallery-frame");
  await app.press("id:lb-gallery-frame");
  await app.wait(30);
  expect(resetText()).toContain("1:1");
});

test("ToneLightbox closes on backdrop/Escape, respects no-chrome options and single-item mode", async () => {
  const app = await open("./entries/lightbox.tsx", {
    colorScheme: "light",
    width: 900,
    height: 650,
    platform: "linux",
  });
  await app.wait(40);

  // Stage empty-space press closes (backdrop click).
  await app.press("id:open-gallery");
  await app.wait(100);
  await app.press("id:lb-gallery-stage", { position: { x: 4, y: 4 } });
  await app.wait(100);
  expect(app.accessibility("role:dialog")).toBeNull();
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 0 · changes 0 · downloads none · closed gallery",
  ]);

  // Escape closes via the base Dialog.
  await app.press("id:open-gallery");
  await app.wait(100);
  await app.keyboard.press("escape");
  await app.wait(120);
  expect(app.accessibility("role:dialog")).toBeNull();
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 0 · changes 0 · downloads none · closed gallery",
  ]);

  // No-chrome variant: loop=false, hidden thumbnails, no download, backdrop off.
  await app.press("id:open-nochrome");
  await app.wait(100);
  expect(app.texts("id:lb-nochrome-root")).toEqual([
    "1 / 3Mountain lakeDawn over the ridge1:1",
  ]);
  expect(app.accessibility("id:lb-nochrome-prev")).toBeNull();
  expect(app.accessibility("id:lb-nochrome-next")).toMatchObject({ label: "Next image" });
  expect(app.layout("id:lb-nochrome-thumbs")).toBeNull();
  expect(app.layout("id:lb-nochrome-download")).toBeNull();
  expect(app.accessibility("id:lb-nochrome-toolbar-prev")).toMatchObject({ disabled: true });
  expect(app.viewStyle("id:lb-nochrome-toolbar-prev")!.opacity).toBeCloseTo(0.45);
  expect(app.layout("id:lb-nochrome-toolbar")).toMatchObject({ x: 301, y: 584, width: 298, height: 50 });
  // Pressing the frame/image does not close when closeOnBackdropClick is false.
  await app.press("id:lb-nochrome-frame");
  await app.wait(60);
  expect(app.accessibility("role:dialog")).not.toBeNull();
  // Advance to the last slide: next disappears, prev appears and is enabled.
  await app.press("id:lb-nochrome-next");
  await app.wait(30);
  expect(app.accessibility("id:lb-nochrome-prev")).toMatchObject({ label: "Previous image" });
  await app.press("id:lb-nochrome-next");
  await app.wait(30);
  expect(app.texts("id:lb-nochrome-root")).toEqual([
    "3 / 3Desert dunesWind-carved ridges1:1",
  ]);
  expect(app.accessibility("id:lb-nochrome-next")).toBeNull();
  expect(app.accessibility("id:lb-nochrome-toolbar-next")).toMatchObject({ disabled: true });
  expect(app.viewStyle("id:lb-nochrome-toolbar-next")!.opacity).toBeCloseTo(0.45);
  await app.press("id:lb-nochrome-close");
  await app.wait(100);
  expect(app.accessibility("role:dialog")).toBeNull();

  // Single item: no counter, stage arrows or thumbnail rail; download opens the URL.
  await app.press("id:open-single");
  await app.wait(100);
  expect(app.texts("id:lb-single-root")).toEqual(["SoloOne image1:1"]);
  expect(app.accessibility("role:dialog")!.label).toBe("Solo");
  expect(app.layout("id:lb-single-counter")).toBeNull();
  expect(app.layout("id:lb-single-thumbs")).toBeNull();
  expect(app.accessibility("id:lb-single-prev")).toBeNull();
  expect(app.accessibility("id:lb-single-next")).toBeNull();
  expect(app.accessibility("id:lb-single-toolbar-prev")).toBeNull();
  expect(app.accessibility("id:lb-single-toolbar-next")).toBeNull();
  await app.press("id:lb-single-download");
  await app.wait(100);
  expect(app.openedUrls()).toContain("https://example.com/solo.png");
  await app.press("id:lb-single-close");
  await app.wait(100);
});

test("ToneLightbox localizes Chinese copy and shows the error fallback", async () => {
  const app = await open("./entries/lightbox.tsx", {
    colorScheme: "light",
    width: 900,
    height: 650,
    platform: "linux",
  });
  await app.wait(40);

  await app.press("id:open-zh");
  await app.wait(100);
  const dialog = app.accessibility("role:dialog")!;
  expect(dialog.label).toBe("雪山湖泊");
  expect(app.texts("id:lb-zh-root")).toEqual(["1 / 2雪山湖泊清晨的山脊1:1"]);
  expect(app.accessibility("id:lb-zh-close")).toMatchObject({ label: "关闭预览" });
  expect(app.accessibility("id:lb-zh-prev")).toMatchObject({ label: "上一张" });
  expect(app.accessibility("id:lb-zh-next")).toMatchObject({ label: "下一张" });
  expect(app.accessibility("id:lb-zh-toolbar")).toMatchObject({
    role: "toolbar",
    label: "图片控制栏",
  });
  expect(app.accessibility("id:lb-zh-toolbar-prev")).toMatchObject({ label: "上一张" });
  expect(app.accessibility("id:lb-zh-toolbar-next")).toMatchObject({ label: "下一张" });
  expect(app.accessibility("id:lb-zh-zoom-out")).toMatchObject({ label: "缩小" });
  expect(app.accessibility("id:lb-zh-zoom-reset")).toMatchObject({ label: "重置 1:1 比例" });
  expect(app.accessibility("id:lb-zh-zoom-in")).toMatchObject({ label: "放大" });
  expect(app.accessibility("id:lb-zh-rotate")).toMatchObject({ label: "顺时针旋转 90°" });
  expect(app.accessibility("id:lb-zh-download")).toMatchObject({ label: "下载原图" });
  expect(app.accessibility("id:lb-zh-thumbs")).toMatchObject({ role: "tablist", label: "缩略图列表" });
  expect(app.accessibility("id:lb-zh-thumb-0")).toMatchObject({ role: "tab", label: "雪山湖泊", selected: true });
  expect(app.accessibility("id:lb-zh-thumb-1")).toMatchObject({ role: "tab", label: "森林小径", selected: false });
  await app.press("id:lb-zh-next");
  await app.wait(30);
  expect(app.texts("id:lb-zh-root")).toEqual(["2 / 2森林小径松林透光1:1"]);
  await app.press("id:lb-zh-close");
  await app.wait(100);

  // Failed image: role=alert card with the dark surface, strong border and ink.
  await app.failImages("https://example.com/missing.png");
  await app.press("id:open-error");
  await app.waitFor("role:alert[Failed to load image]", { timeout: 3000 });
  expect(app.accessibility("role:dialog")!.label).toBe("Missing");
  expect(app.texts("id:lb-error-root")).toEqual(["MissingNever loadsFailed to load image1:1"]);
  const error = app.layout("id:lb-error-error")!;
  expect(error).toMatchObject({ x: 340, y: 252, width: 220, height: 130 });
  const errorStyle = app.viewStyle("id:lb-error-error")!;
  expect(errorStyle.backgroundColor).toBe("#171719ff");
  expect(errorStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(errorStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(errorStyle.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.spanStyle("id:lb-error-error >> text:Failed to load image >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#fafafaff",
  });
  expect(app.layout("id:lb-error-loading")).toBeNull();
  await app.press("id:lb-error-close");
  await app.wait(100);
});

test("ToneLightbox stays dark in either app scheme and reports downloads", async () => {
  const app = await open("./entries/lightbox.tsx", {
    colorScheme: "light",
    width: 900,
    height: 650,
    platform: "linux",
  });
  await app.wait(40);
  await app.press("id:open-gallery");
  await app.wait(100);
  expect(app.viewStyle("id:lb-gallery-root")!.backgroundColor).toBe("#0a0a0beb");
  await app.press("id:lb-gallery-download");
  await app.wait(30);
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 0 · changes 0 · downloads Mountain lake:0 · closed none",
  ]);
  await app.press("id:lb-gallery-thumb-2");
  await app.wait(30);
  await app.press("id:lb-gallery-download");
  await app.wait(30);
  expect(app.texts("id:gallery-mirror")).toEqual([
    "Index 2 · changes 1 · downloads Desert dunes:2 · closed none",
  ]);
  await app.press("id:lb-gallery-close");
  await app.wait(100);

  // Switch the app to dark and reopen: identical forced-dark tokens.
  await app.press("id:toggle-scheme");
  await app.wait(60);
  await app.press("id:open-gallery");
  await app.wait(100);
  expect(app.viewStyle("id:lb-gallery-root")!.backgroundColor).toBe("#0a0a0beb");
  expect(app.viewStyle("id:lb-gallery-close")!.backgroundColor).toBe("#18181be6");
  expect(app.viewStyle("id:lb-gallery-toolbar")!.backgroundColor).toBe("#18181be6");
  expect(app.spanStyle("id:lb-gallery-title >> text:Desert dunes >> nth=0")).toMatchObject({
    color: "#fafafaff",
  });
  expect(app.spanStyle("id:lb-gallery-zoom-reset >> text:1:1 >> nth=0")).toMatchObject({
    fontSize: 13,
    color: "#fafafaff",
  });
  await app.press("id:lb-gallery-close");
  await app.wait(100);
});
