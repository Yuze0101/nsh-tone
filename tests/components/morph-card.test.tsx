import { expect, open, test } from "nsh/test";
import {
  MORPH_CARD_CLIP_ENTER_SCALE,
  MORPH_CARD_CLIP_EXIT_SCALE,
  MORPH_CARD_DETAIL_ENTER_OFFSET,
  MORPH_CARD_DETAIL_EXIT_OFFSET,
  MORPH_CARD_ENTER_PHASE_MS,
  MORPH_CARD_EXIT_MS,
  MORPH_CARD_GENTLE_SPRING,
  MORPH_CARD_MAX_ASPECT_DELTA,
  MORPH_CARD_MIN_SOURCE_HEIGHT,
  MORPH_CARD_MIN_SOURCE_WIDTH,
  MORPH_CARD_PRESS_SCALE,
  MORPH_CARD_REDUCED_MS,
  MORPH_CARD_SCRIM_PADDING,
  MORPH_CARD_SPRING_SETTLE_MS,
  MORPH_CARD_STAGGER_MS,
  MORPH_CARD_WIDTH_PX,
  resolveMorphCardCloseLabel,
  resolveMorphCardMaxWidth,
  resolveMorphCardMode,
  resolveMorphCardWidth,
} from "nsh-tone";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/morph-card.tsx", {
    colorScheme,
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:MorphCard fixtures", { timeout: 3000 });
  return app;
}

function textOf(app: any, id: string): string {
  return app.texts(`id:${id}`)[0] ?? "";
}

test("Morph card helpers: widths, close labels, aspect guardrail and metrics", () => {
  expect(resolveMorphCardMaxWidth(undefined)).toBe("md");
  expect(resolveMorphCardMaxWidth("sm")).toBe("sm");
  expect(resolveMorphCardMaxWidth("md")).toBe("md");
  expect(resolveMorphCardMaxWidth("lg")).toBe("lg");
  expect(resolveMorphCardMaxWidth("xl")).toBe("xl");
  expect(resolveMorphCardMaxWidth("2xl")).toBe("md");
  expect(MORPH_CARD_WIDTH_PX).toEqual({ sm: 384, md: 448, lg: 512, xl: 576 });
  expect(resolveMorphCardWidth("sm")).toBe(384);
  expect(resolveMorphCardWidth("md")).toBe(448);
  expect(resolveMorphCardWidth("lg")).toBe(512);
  expect(resolveMorphCardWidth("xl")).toBe(576);
  expect(resolveMorphCardWidth(undefined)).toBe(448);

  expect(resolveMorphCardCloseLabel("en")).toBe("Close");
  expect(resolveMorphCardCloseLabel(undefined)).toBe("Close");
  expect(resolveMorphCardCloseLabel("zh")).toBe("关闭");
  expect(resolveMorphCardCloseLabel("zh-CN")).toBe("关闭");
  expect(resolveMorphCardCloseLabel("zh-TW")).toBe("关闭");
  expect(resolveMorphCardCloseLabel("ja")).toBe("Close");

  // Guardrail: common card shapes keep the shared-bounds layout; diverging strips switch to clip.
  expect(resolveMorphCardMode(260, 188, 1000, 900, "md")).toBe("layout");
  expect(resolveMorphCardMode(200, 160, 1000, 900, "md")).toBe("layout");
  expect(resolveMorphCardMode(200, 120, 1000, 900, "md")).toBe("layout");
  expect(resolveMorphCardMode(200, 100, 1000, 900, "md")).toBe("clip");
  expect(resolveMorphCardMode(480, 120, 1000, 900, "md")).toBe("clip");
  expect(resolveMorphCardMode(260, 143, 1000, 900, "sm")).toBe("clip");
  expect(resolveMorphCardMode(200, 160, 1000, 900, "sm")).toBe("layout");
  // Below the 80×40 minimum the guardrail stays off (layout).
  expect(resolveMorphCardMode(60, 20, 1000, 900, "md")).toBe("layout");
  expect(resolveMorphCardMode(200, 30, 1000, 900, "md")).toBe("layout");
  expect(resolveMorphCardMode(Number.NaN, 120, 1000, 900, "md")).toBe("layout");
  // Narrow viewport clamps the target width, changing the target ratio.
  expect(resolveMorphCardMode(200, 160, 360, 600, "md")).toBe("layout");
  expect(resolveMorphCardMode(260, 188, 360, 600, "md")).toBe("clip");

  expect(MORPH_CARD_MAX_ASPECT_DELTA).toBe(1.25);
  expect(MORPH_CARD_SCRIM_PADDING).toBe(16);
  expect(MORPH_CARD_MIN_SOURCE_WIDTH).toBe(80);
  expect(MORPH_CARD_MIN_SOURCE_HEIGHT).toBe(40);
  expect(MORPH_CARD_CLIP_ENTER_SCALE).toBe(0.96);
  expect(MORPH_CARD_CLIP_EXIT_SCALE).toBe(0.97);
  expect(MORPH_CARD_DETAIL_ENTER_OFFSET).toBe(6);
  expect(MORPH_CARD_DETAIL_EXIT_OFFSET).toBe(4);
  expect(MORPH_CARD_STAGGER_MS).toBe(40);
  expect(MORPH_CARD_ENTER_PHASE_MS).toBe(16);
  expect(MORPH_CARD_SPRING_SETTLE_MS).toBe(370);
  expect(MORPH_CARD_EXIT_MS).toBe(120);
  expect(MORPH_CARD_REDUCED_MS).toBe(120);
  expect(MORPH_CARD_PRESS_SCALE).toBe(0.99);
  expect(MORPH_CARD_GENTLE_SPRING).toEqual({ type: "spring", stiffness: 320, damping: 34, mass: 1 });
});

test("ToneMorphCard renders trigger cards with light tokens, metrics, hover and accessibility state", async () => {
  const app = await boot();
  const texts = app.texts().join("|");
  for (const s of [
    "MorphCard fixtures",
    "Release notes",
    "12 updates",
    "Pass",
    "Unified optical tokens and keyboard polish across every component, ready to review in one place.",
    "设计令牌审计",
    "今日更新",
    "点击卡片平滑展开详情，比例差异大时自动切换为无拉伸裁切过渡。",
    "RTL card",
    "Right to left layout card with mirrored header order and start alignment.",
    "Controlled card",
    "Remote open",
    "New",
    "Wide strip card 480",
    "Custom slots",
    "XL panel",
  ]) {
    expect(texts).toContain(s);
  }

  // Trigger cards are card surfaces: 260pt wide with 1pt edges and 16pt continuous corners.
  expect(app.layout("id:mc-basic-root")).toMatchObject({ x: 20, y: 65, width: 260, height: 188 });
  expect(app.layout("id:mc-basic")).toMatchObject({ x: 20, y: 65, width: 260, height: 188 });
  expect(app.layout("id:mc-basic-header")).toMatchObject({ x: 41, y: 86, width: 218, height: 46 });
  expect(app.layout("id:mc-basic-title")).toMatchObject({ x: 41, y: 86, height: 22 });
  expect(app.layout("id:mc-basic-meta")).toMatchObject({ x: 41, y: 110, height: 22 });
  expect(app.layout("id:mc-basic-badge")).toMatchObject({ x: 232, y: 86, width: 27, height: 14 });
  expect(app.layout("id:mc-basic-summary")).toMatchObject({ x: 41, y: 142, width: 218, height: 90 });
  expect(app.layout("id:mc-zh")).toMatchObject({ x: 300, y: 65, width: 260, height: 143 });
  expect(app.layout("id:mc-zh-title")).toMatchObject({ x: 321, y: 86 });
  expect(app.layout("id:mc-zh-summary")).toMatchObject({ x: 321, y: 142, width: 218, height: 45 });
  expect(app.layout("id:mc-rtl")).toMatchObject({ x: 580, y: 65, width: 260, height: 166 });
  expect(app.layout("id:mc-rtl-title")).toMatchObject({ x: 601, y: 86 });
  expect(app.layout("id:mc-rtl-summary")).toMatchObject({ x: 601, y: 142, width: 218, height: 68 });
  expect(app.layout("id:mc-controlled")).toMatchObject({ x: 20, y: 269, width: 280, height: 166 });
  expect(app.layout("id:mc-wide")).toMatchObject({ x: 320, y: 269, width: 480, height: 120 });
  expect(app.layout("id:mc-xl")).toMatchObject({ x: 300, y: 451, width: 240, height: 189 });
  expect(app.layout("id:mc-jsx")).toMatchObject({ x: 20, y: 451, width: 260, height: 129 });
  expect(app.layout("id:mc-jsx-summary-text")).toMatchObject({ x: 41, y: 528, width: 218, height: 31 });

  const triggerStyle = app.viewStyle("id:mc-basic")!;
  expect(triggerStyle.backgroundColor).toBe("#ffffffff");
  expect(triggerStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(triggerStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(triggerStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(triggerStyle.boxShadow).toHaveLength(2);
  expect(triggerStyle.boxShadow![0]).toMatchObject({ y: 1, blur: 2, color: "#09090b09" });

  const title = app.spanStyle("id:mc-basic-title >> text:Release notes")!;
  expect(title).toMatchObject({ color: "#09090bff", fontSize: 14, fontWeight: 600 });
  expect(title.lineHeight).toBeCloseTo(22.68, 1);
  const meta = app.spanStyle("id:mc-basic-meta >> text:12 updates")!;
  expect(meta).toMatchObject({ color: "#505056ff", fontSize: 13, fontWeight: 400 });
  expect(meta.lineHeight).toBeCloseTo(21.06, 1);
  expect(meta.fontFamily).toContain("ui-monospace");
  const summary = app.spanStyle(
    "id:mc-basic-summary >> text:Unified optical tokens and keyboard polish across every component, ready to review in one place.",
  )!;
  expect(summary).toMatchObject({ color: "#505056ff", fontSize: 14, fontWeight: 400 });
  expect(summary.lineHeight).toBeCloseTo(22.68, 1);

  // Accessibility: the closed trigger is a button named by title + meta + badge + summary.
  expect(app.accessibility("id:mc-basic")).toMatchObject({
    role: "button",
    name: "Release notes 12 updates Pass Unified optical tokens and keyboard polish across every component, ready to review in one place.",
    expanded: false,
  });
  expect(app.accessibility("id:mc-controlled")).toMatchObject({
    role: "button",
    expanded: false,
  });
  expect(app.accessibility("id:mc-controlled")!.name).toContain("Controlled card Remote open New");
  expect(app.layout("id:mc-basic-dialog")).toBeNull();
  expect(app.accessibility("role:dialog")).toBeNull();

  // Hover raises the edge (#717176) and swaps to shadowSm; leaving restores the hairline.
  await app.hover("id:mc-basic");
  await app.waitUntil(() => app.viewStyle("id:mc-basic")?.borderColors?.[0] === "#717176ff", { timeout: 2000 });
  expect(app.viewStyle("id:mc-basic")!.boxShadow).toHaveLength(2);
  expect(app.viewStyle("id:mc-basic")!.boxShadow![1]).toMatchObject({ y: 4, blur: 10, spread: -3 });
  await app.hover("id:mc-scheme");
  await app.waitUntil(() => app.viewStyle("id:mc-basic")?.borderColors?.[0] === "#e8e8ebff", { timeout: 2000 });
});

test("ToneMorphCard expands into a centered dialog with shared source clone on open and close", async () => {
  const app = await boot();

  await app.press("id:mc-basic");
  await app.waitFor("id:mc-basic-panel", { timeout: 2000 });
  expect(textOf(app, "mc-log")).toBe("basic:true");
  await app.waitUntil(() => app.viewStyle("id:mc-basic-backdrop")?.opacity === 1, { timeout: 2000 });

  // The trigger placeholder keeps its layout box but is invisible and out of the accessibility tree.
  expect(app.layout("id:mc-basic")).toMatchObject({ x: 20, y: 65, width: 260, height: 188 });
  expect(app.viewStyle("id:mc-basic")!.opacity).toBe(0);
  expect(app.accessibility("id:mc-basic")).toBeNull();
  expect(app.accessibility("id:mc-basic-backdrop")).toBeNull();

  // Dialog semantics and the centered md panel (448 × 186) over the full-window scrim.
  expect(app.accessibility("role:dialog")).toMatchObject({ role: "dialog", label: "Release notes" });
  expect(app.layout("id:mc-basic-dialog")).toMatchObject({ x: 0, y: 0, width: 1000, height: 900 });
  expect(app.layout("id:mc-basic-layer")).toMatchObject({ x: 0, y: 0, width: 1000, height: 900 });
  expect(app.layout("id:mc-basic-backdrop")).toMatchObject({ x: 0, y: 0, width: 1000, height: 900 });
  const backdrop = app.viewStyle("id:mc-basic-backdrop")!;
  expect(backdrop.backgroundColor).toBe("#09090b3d");

  expect(app.layout("id:mc-basic-panel")).toMatchObject({ x: 276, y: 357, width: 448, height: 186 });
  const panelStyle = app.viewStyle("id:mc-basic-panel")!;
  expect(panelStyle.backgroundColor).toBe("#ffffffff");
  expect(panelStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(panelStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(panelStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(panelStyle.boxShadow).toHaveLength(2);
  expect(panelStyle.boxShadow![0]).toMatchObject({ y: 2, blur: 6, spread: -1, color: "#09090b0d" });
  expect(panelStyle.boxShadow![1]).toMatchObject({ y: 12, blur: 28, spread: -8, color: "#09090b1c" });

  // Header: 24pt sides, 20pt top, 16pt bottom; title 15/600, mono meta 13/400, badge + 28pt ghost close.
  expect(app.layout("id:mc-basic-panel-header")).toMatchObject({ x: 277, y: 358, width: 446, height: 84 });
  expect(app.layout("id:mc-basic-panel-title")).toMatchObject({ x: 301, y: 378, width: 323, height: 24 });
  expect(app.layout("id:mc-basic-panel-meta")).toMatchObject({ x: 301, y: 404, width: 323, height: 21 });
  expect(app.layout("id:mc-basic-close")).toMatchObject({ x: 671, y: 378, width: 28, height: 28 });
  expect(app.spanStyle("id:mc-basic-panel-title >> text:Release notes")).toMatchObject({
    color: "#09090bff",
    fontSize: 15,
    fontWeight: 600,
  });
  expect(app.spanStyle("id:mc-basic-panel-title >> text:Release notes")!.lineHeight).toBeCloseTo(24.3, 1);
  expect(app.spanStyle("id:mc-basic-panel-meta >> text:12 updates")).toMatchObject({
    color: "#505056ff",
    fontSize: 13,
    fontWeight: 400,
  });
  expect(app.texts("id:mc-basic-panel-meta")[0]).toBe("12 updates");
  expect(textOf(app, "mc-log")).toBe("basic:true");

  // Detail: 24/16pt padding, 14pt secondary text; the badge JSX follows into the panel.
  expect(app.layout("id:mc-basic-detail")).toMatchObject({ x: 277, y: 442, width: 446, height: 100 });
  const detail = app.spanStyle(
    "id:mc-basic-detail >> text:Full changelog and migration guide inside. Every semantic colour, radius, shadow and motion parameter derives from the shared schema.",
  )!;
  expect(detail).toMatchObject({ color: "#323236ff", fontSize: 14, fontWeight: 400 });
  expect(detail.lineHeight).toBeCloseTo(22.68, 1);
  expect(app.texts().join("|")).toContain("Pass");
  expect(app.accessibility("id:mc-basic-close")).toMatchObject({ role: "button", label: "Close" });

  // Pressing the panel body is absorbed (it must not reach the scrim behind it).
  await app.press("id:mc-basic-panel");
  await sleep(80);
  expect(app.layout("id:mc-basic-panel")).not.toBeNull();
  expect(textOf(app, "mc-log")).toBe("basic:true");

  // Close button: reports false, reverse shared-bounds clone appears at the trigger rect, then unmounts.
  await app.press("id:mc-basic-close");
  expect(textOf(app, "mc-log")).toBe("basic:true|basic:false");
  await app.waitUntil(() => app.layout("id:mc-basic-source") !== null, { timeout: 1000 });
  expect(app.layout("id:mc-basic-source")).toMatchObject({ x: 20, y: 65, width: 260, height: 188 });
  expect(app.layout("id:mc-basic-panel")).toBeNull();
  expect(app.layout("id:mc-basic-dialog")).not.toBeNull();
  await app.waitUntil(() => app.layout("id:mc-basic-dialog") === null, { timeout: 2000 });
  expect(app.layout("id:mc-basic")).toMatchObject({ x: 20, y: 65, width: 260, height: 188 });
  expect(app.viewStyle("id:mc-basic")!.opacity).toBe(1);
  expect(app.accessibility("id:mc-basic")).toMatchObject({ role: "button", expanded: false });
  expect(textOf(app, "mc-log")).toBe("basic:true|basic:false");
});

test("ToneMorphCard uses the clip guardrail and scrim/Escape dismissal on wide and zh cards", async () => {
  const app = await boot();

  // Wide strip (480×120, aspect delta > 1.25): clip mode, panel 448×144 centered.
  await app.press("id:mc-wide");
  await app.waitFor("id:mc-wide-panel", { timeout: 2000 });
  expect(textOf(app, "mc-log")).toBe("wide:true");
  expect(app.layout("id:mc-wide-panel")).toMatchObject({ x: 276, y: 378, width: 448, height: 144 });
  expect(app.layout("id:mc-wide")).toMatchObject({ x: 320, y: 269, width: 480, height: 120 });
  expect(app.viewStyle("id:mc-wide")!.opacity).toBe(0);

  // Escape closes; clip mode exits the panel in place (no shared-bounds source clone).
  await app.keyboard.press("escape");
  expect(textOf(app, "mc-log")).toBe("wide:true|wide:false");
  expect(app.layout("id:mc-wide-source")).toBeNull();
  await app.waitUntil(() => app.layout("id:mc-wide-dialog") === null, { timeout: 2000 });

  // Reopen and dismiss by pressing the scrim outside the panel.
  await app.press("id:mc-wide");
  await app.waitFor("id:mc-wide-panel", { timeout: 2000 });
  expect(app.layout("id:mc-wide-source")).toBeNull();
  await app.press("id:mc-wide-backdrop", { position: { x: 5, y: 5 } });
  expect(textOf(app, "mc-log")).toBe("wide:true|wide:false|wide:true|wide:false");
  await app.waitUntil(() => app.layout("id:mc-wide-dialog") === null, { timeout: 2000 });

  // zh card (sm width 384) closes with the localized label and fades in clip/reduced style.
  await app.press("id:mc-zh");
  await app.waitFor("id:mc-zh-panel", { timeout: 2000 });
  expect(app.layout("id:mc-zh-panel")).toMatchObject({ x: 308, y: 368, width: 384, height: 164 });
  expect(app.accessibility("role:dialog")).toMatchObject({ role: "dialog", label: "设计令牌审计" });
  expect(app.accessibility("id:mc-zh-close")).toMatchObject({ role: "button", label: "关闭" });
  expect(app.spanStyle("id:mc-zh-panel-title >> text:设计令牌审计")).toMatchObject({
    color: "#09090bff",
    fontSize: 15,
    fontWeight: 600,
  });
  await app.press("id:mc-zh-close");
  expect(textOf(app, "mc-log")).toBe("wide:true|wide:false|wide:true|wide:false|zh:true|zh:false");
  await app.waitUntil(() => app.layout("id:mc-zh-dialog") === null, { timeout: 2000 });
  expect(app.layout("id:mc-zh")).toMatchObject({ x: 300, y: 65, width: 260, height: 143 });
});

test("ToneMorphCard supports controlled open, xl width, RTL and custom JSX slots", async () => {
  const app = await boot();

  // Controlled external open leaves onOpenChange untouched; the lg panel is 512pt wide.
  await app.press("id:mc-open-controlled");
  await app.waitFor("id:mc-controlled-panel", { timeout: 2000 });
  expect(textOf(app, "mc-log")).toBe("none");
  expect(app.layout("id:mc-controlled-panel")).toMatchObject({ x: 244, y: 368, width: 512, height: 164 });
  expect(app.layout("id:mc-controlled-panel-badge")).toMatchObject({ x: 673, y: 393, width: 22, height: 21 });
  expect(app.texts("id:mc-controlled-panel-badge")[0]).toBe("New");
  // Closing reports false; the parent's open signal flips and the dialog unmounts.
  await app.press("id:mc-controlled-close");
  expect(textOf(app, "mc-log")).toBe("controlled:false");
  await app.waitUntil(() => app.layout("id:mc-controlled-dialog") === null, { timeout: 2000 });
  expect(app.layout("id:mc-controlled")).toMatchObject({ x: 20, y: 269, width: 280, height: 166 });

  // xl max width: 576pt centered in the 1000pt window.
  await app.press("id:mc-xl");
  await app.waitFor("id:mc-xl-panel", { timeout: 2000 });
  expect(app.layout("id:mc-xl-panel")).toMatchObject({ x: 212, y: 368, width: 576, height: 164 });
  expect(app.layout("id:mc-xl-panel-header")).toMatchObject({ width: 574 });
  await app.press("id:mc-xl-close");
  await app.waitUntil(() => app.layout("id:mc-xl-dialog") === null, { timeout: 2000 });

  // RTL (locale ar): the close button moves to the physical left and the title block to the right.
  await app.press("id:mc-rtl");
  await app.waitFor("id:mc-rtl-panel", { timeout: 2000 });
  expect(app.layout("id:mc-rtl-panel")).toMatchObject({ x: 276, y: 379, width: 448, height: 142 });
  expect(app.layout("id:mc-rtl-close")).toMatchObject({ x: 301, y: 400, width: 28, height: 28 });
  expect(app.layout("id:mc-rtl-panel-title")).toMatchObject({ x: 341, y: 400, width: 358 });
  expect(app.accessibility("id:mc-rtl-close")).toMatchObject({ role: "button", label: "Close" });
  await app.press("id:mc-rtl-backdrop", { position: { x: 5, y: 5 } });
  expect(textOf(app, "mc-log")).toBe("controlled:false|xl:true|xl:false|rtl:true|rtl:false");
  await app.waitUntil(() => app.layout("id:mc-rtl-dialog") === null, { timeout: 2000 });

  // Custom JSX summary/detail render as passed (the caller styles them).
  expect(app.layout("id:mc-jsx-summary-text")).not.toBeNull();
  await app.press("id:mc-jsx");
  await app.waitFor("id:mc-jsx-panel", { timeout: 2000 });
  await app.waitFor("id:mc-jsx-detail-text", { timeout: 2000 });
  expect(app.texts("id:mc-jsx-detail-text")[0]).toBe("Custom expanded detail rendered as passed");
  expect(app.spanStyle("text:Custom expanded detail rendered as passed")).toMatchObject({ color: "#09090bff", fontSize: 14 });
  expect(app.layout("id:mc-jsx-detail")).not.toBeNull();
  await app.press("id:mc-jsx-close");
  await app.waitUntil(() => app.layout("id:mc-jsx-dialog") === null, { timeout: 2000 });
});

test("ToneMorphCard keyboard open/close, focus trap, Escape and focus restoration", async () => {
  const app = await boot();

  // Tab ×2: scheme → basic trigger; the card shows its double focus ring.
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  const focused = app.viewStyle("id:mc-basic")!;
  expect(focused.boxShadow).toHaveLength(5);
  expect(focused.boxShadow![3]).toMatchObject({ spread: 4, color: "#09090bff" });

  // Enter opens; the close button receives initial focus with its ring; Space activates it.
  await app.keyboard.press("enter");
  await app.waitFor("id:mc-basic-panel", { timeout: 2000 });
  await sleep(60);
  const closeFocused = app.viewStyle("id:mc-basic-close")!;
  expect(closeFocused.boxShadow).toHaveLength(3);
  expect(closeFocused.boxShadow![1]).toMatchObject({ spread: 4, color: "#09090bff" });
  expect(textOf(app, "mc-log")).toBe("basic:true");
  await app.keyboard.press("space");
  expect(textOf(app, "mc-log")).toBe("basic:true|basic:false");
  await app.waitUntil(() => app.layout("id:mc-basic-dialog") === null, { timeout: 2000 });

  // Focus returns to the trigger: Enter reopens, Tab stays inside the dialog, Escape closes.
  await app.keyboard.press("enter");
  await app.waitFor("id:mc-basic-panel", { timeout: 2000 });
  expect(textOf(app, "mc-log")).toBe("basic:true|basic:false|basic:true");
  await sleep(60);
  await app.keyboard.press("tab");
  await keyboardTabCheck(app);
  await app.keyboard.press("escape");
  expect(textOf(app, "mc-log")).toBe("basic:true|basic:false|basic:true|basic:false");
  await app.waitUntil(() => app.layout("id:mc-basic-dialog") === null, { timeout: 2000 });

  // Trigger focus restored again; Enter opens once more.
  await app.keyboard.press("enter");
  await app.waitFor("id:mc-basic-panel", { timeout: 2000 });
  expect(textOf(app, "mc-log")).toBe("basic:true|basic:false|basic:true|basic:false|basic:true");
  await sleep(60);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:mc-basic-dialog") === null, { timeout: 2000 });

  function keyboardTabCheck(a: any) {
    // With one focusable control, Tab keeps the focus on the close button inside the modal.
    const close = a.viewStyle("id:mc-basic-close");
    expect(close.boxShadow).toHaveLength(3);
    expect(close.boxShadow[1]).toMatchObject({ spread: 4, color: "#09090bff" });
    expect(a.layout("id:mc-basic-dialog")).not.toBeNull();
    expect(a.accessibility("id:mc-basic")).toBeNull();
  }
});

test("ToneMorphCard follows dark theme tokens", async () => {
  const app = await boot("light");
  await app.press("id:mc-scheme");
  await sleep(80);

  const triggerStyle = app.viewStyle("id:mc-basic")!;
  expect(triggerStyle.backgroundColor).toBe("#171719ff");
  expect(triggerStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(triggerStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(triggerStyle.boxShadow).toHaveLength(1);
  expect(triggerStyle.boxShadow![0]).toMatchObject({ color: "#00000052" });

  await app.press("id:mc-basic");
  await app.waitFor("id:mc-basic-panel", { timeout: 2000 });
  await app.waitUntil(() => app.viewStyle("id:mc-basic-backdrop")?.opacity === 1, { timeout: 2000 });

  expect(app.viewStyle("id:mc-basic-backdrop")!.backgroundColor).toBe("#00000094");
  const panelStyle = app.viewStyle("id:mc-basic-panel")!;
  expect(panelStyle.backgroundColor).toBe("#1d1d20ff");
  expect(panelStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(panelStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(panelStyle.boxShadow).toHaveLength(2);
  expect(panelStyle.boxShadow![0]).toMatchObject({ y: 12, blur: 32, spread: -8, color: "#0000008f" });
  expect(panelStyle.boxShadow![1]).toMatchObject({ y: 4, blur: 10, spread: -2, color: "#00000057" });

  expect(app.spanStyle("id:mc-basic-panel-title >> text:Release notes")).toMatchObject({
    color: "#fafafaff",
    fontSize: 15,
    fontWeight: 600,
  });
  expect(app.spanStyle("id:mc-basic-panel-meta >> text:12 updates")).toMatchObject({
    color: "#b4b4baff",
    fontSize: 13,
    fontWeight: 400,
  });
  expect(
    app.spanStyle(
      "id:mc-basic-detail >> text:Full changelog and migration guide inside. Every semantic colour, radius, shadow and motion parameter derives from the shared schema.",
    ),
  ).toMatchObject({ color: "#d4d4d8ff", fontSize: 14, fontWeight: 400 });
  expect(app.accessibility("role:dialog")).toMatchObject({ role: "dialog", label: "Release notes" });
  expect(app.accessibility("id:mc-basic-close")).toMatchObject({ role: "button", label: "Close" });

  await app.press("id:mc-basic-close");
  await app.waitUntil(() => app.layout("id:mc-basic-dialog") === null, { timeout: 2000 });
  expect(textOf(app, "mc-log")).toBe("basic:true|basic:false");
});

test("ToneMorphCard reduced motion opens in place without shared-bounds clones", async () => {
  const app = await open("./entries/morph-card.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
    reducedMotion: true,
  });
  await app.waitFor("text:MorphCard fixtures", { timeout: 3000 });

  await app.press("id:mc-basic");
  await app.waitFor("id:mc-basic-panel", { timeout: 2000 });
  expect(app.layout("id:mc-basic-source")).toBeNull();
  expect(app.layout("id:mc-basic-panel")).toMatchObject({ x: 276, y: 357, width: 448, height: 186 });
  await app.waitUntil(() => app.viewStyle("id:mc-basic-panel")?.opacity === 1, { timeout: 2000 });
  expect(app.viewStyle("id:mc-basic-backdrop")!.opacity).toBe(1);
  expect(textOf(app, "mc-log")).toBe("basic:true");

  // Closing fades in place: no source clone at the trigger, then the dialog unmounts.
  await app.keyboard.press("escape");
  expect(textOf(app, "mc-log")).toBe("basic:true|basic:false");
  expect(app.layout("id:mc-basic-source")).toBeNull();
  await app.waitUntil(() => app.layout("id:mc-basic-dialog") === null, { timeout: 2000 });
  expect(app.layout("id:mc-basic")).toMatchObject({ x: 20, y: 65, width: 260, height: 188 });
  expect(app.viewStyle("id:mc-basic")!.opacity).toBe(1);
});
