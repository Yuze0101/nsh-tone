import { expect, open, test } from "nsh/test";
import {
  MOBILE_HEADER_BACK_GAP,
  MOBILE_HEADER_BACK_ICON,
  MOBILE_HEADER_BORDER_WIDTH,
  MOBILE_HEADER_DEFAULT_HEIGHT,
  MOBILE_HEADER_GAP,
  MOBILE_HEADER_HEADING_TRACKING,
  MOBILE_HEADER_ICON_BUTTON,
  MOBILE_HEADER_ICON_MIN_WIDTH,
  MOBILE_HEADER_RIGHT_GAP,
  MOBILE_HEADER_SIDE_PAD,
  MOBILE_HEADER_SLOTS_MIN,
  MOBILE_HEADER_TITLE_GAP,
  MOBILE_HEADER_TITLE_PAD_X,
  MOBILE_HEADER_TITLE_PAD_Y,
  mobileHeaderLook,
  mobileHeaderSidePadding,
  resolveMobileHeaderAlign,
  resolveMobileHeaderBackLabel,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("mobile-header foundation: constants, alignment, back label, side padding and look styles", () => {
  expect(MOBILE_HEADER_DEFAULT_HEIGHT).toBe(52);
  expect(MOBILE_HEADER_GAP).toBe(8);
  expect(MOBILE_HEADER_SIDE_PAD).toBe(12);
  expect(MOBILE_HEADER_ICON_BUTTON).toBe(44);
  expect(MOBILE_HEADER_ICON_MIN_WIDTH).toBe(44);
  expect(MOBILE_HEADER_BACK_ICON).toBe(18);
  expect(MOBILE_HEADER_BACK_GAP).toBe(2);
  expect(MOBILE_HEADER_RIGHT_GAP).toBe(4);
  expect(MOBILE_HEADER_TITLE_PAD_X).toBe(6);
  expect(MOBILE_HEADER_TITLE_PAD_Y).toBe(2);
  expect(MOBILE_HEADER_BORDER_WIDTH).toBe(1);
  expect(MOBILE_HEADER_HEADING_TRACKING).toBe(-0.015);
  expect(MOBILE_HEADER_SLOTS_MIN).toBe(44);
  expect(MOBILE_HEADER_TITLE_GAP).toBe(0);

  // Alignment: explicit wins; default centre when a leading slot exists, else left.
  expect(resolveMobileHeaderAlign(undefined, false)).toBe("left");
  expect(resolveMobileHeaderAlign(undefined, true)).toBe("center");
  expect(resolveMobileHeaderAlign("left", true)).toBe("left");
  expect(resolveMobileHeaderAlign("center", false)).toBe("center");

  // Back label: explicit non-empty wins, else 返回 / Back by locale.
  expect(resolveMobileHeaderBackLabel(undefined, "en")).toBe("Back");
  expect(resolveMobileHeaderBackLabel(undefined, "zh")).toBe("返回");
  expect(resolveMobileHeaderBackLabel(undefined, "zh-TW")).toBe("返回");
  expect(resolveMobileHeaderBackLabel(undefined, undefined)).toBe("Back");
  expect(resolveMobileHeaderBackLabel("Go back", "zh")).toBe("Go back");
  expect(resolveMobileHeaderBackLabel("", "zh")).toBe("返回");

  // Side padding: max(12, safe inset).
  expect(mobileHeaderSidePadding(undefined)).toBe(12);
  expect(mobileHeaderSidePadding(0)).toBe(12);
  expect(mobileHeaderSidePadding(8)).toBe(12);
  expect(mobileHeaderSidePadding(24)).toBe(24);
  expect(mobileHeaderSidePadding(Number.NaN)).toBe(12);

  // Look: default (no leading slot) → left aligned, sticky, bordered, height floor 52, bar paper and bar hairline shadow.
  const look = mobileHeaderLook();
  expect(look.hasLeft).toBe(false);
  expect(look.align).toBe("left");
  expect(look.sticky).toBe(true);
  expect(look.bordered).toBe(true);
  expect(look.safeTop).toBe(false);
  expect(look.rtl).toBe(false);
  expect(look.minHeight).toBe(52);
  expect(look.backLabel).toBe("Back");
  const root = rec(look.rootStyle);
  expect(root).toMatchObject({
    zIndex: 30,
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    flexShrink: 0,
    gap: 8,
    minHeight: 52,
    paddingLeft: 12,
    paddingRight: 12,
    position: "sticky",
    top: 0,
    backgroundColor: "#ffffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#09090b11",
  });
  expect(root.boxShadow).toEqual(toneFinishes().glass.barShadow);
  expect(root.paddingTop).toBeUndefined();

  // Left slot with the same options: centred default, leading/trailing slots get the 44pt floor.
  const centered = mobileHeaderLook({ hasLeft: true });
  expect(centered.align).toBe("center");
  expect(rec(centered.leftSlotStyle)).toMatchObject({ minWidth: 44, flexShrink: 0, alignItems: "center", justifyContent: "flex-start" });
  expect(rec(centered.rightSlotStyle)).toMatchObject({ minWidth: 44, justifyContent: "flex-end", gap: 4 });
  expect(rec(centered.titleBlockStyle)).toMatchObject({ flexGrow: 1, flexShrink: 1, minWidth: 0, alignItems: "center" });
  // Left aligned: slots shrink-wrap, title block start-aligned.
  expect(rec(look.leftSlotStyle).minWidth).toBeUndefined();
  expect(rec(look.rightSlotStyle).minWidth).toBeUndefined();
  expect(rec(look.titleBlockStyle).alignItems).toBe("flex-start");

  // Title and subtitle text: 15/600 ink with heading tracking; 13 muted.
  const title = rec(look.titleStyle);
  expect(title).toMatchObject({ fontSize: 15, fontWeight: 600, lineHeight: 20, color: "#09090bff", numberOfLines: 1 });
  expect(title.letterSpacing).toBeCloseTo(-0.225, 6);
  expect(title.textAlign).toBeUndefined();
  expect(rec(centered.titleStyle).textAlign).toBe("center");
  expect(rec(look.subtitleStyle)).toMatchObject({ fontSize: 13, lineHeight: 18, color: toneColor("tone-ink-muted"), numberOfLines: 1 });
  expect(rec(centered.subtitleStyle).textAlign).toBe("center");

  // Back button: 44 tall / 44 min width, radii.md (10) corners, 4pt horizontal padding, 2pt gap, ink glyph tint; hover → hover fill.
  expect(rec(look.backButtonStyle(false))).toMatchObject({
    height: 44,
    minWidth: 44,
    borderRadius: 10,
    paddingHorizontal: 4,
    gap: 2,
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: "#00000000",
  });
  expect(rec(look.backButtonStyle(true)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(look.backIconTint).toBe("#09090bff");
  expect(rec(look.focusVisibleStyle).boxShadow).toBeTruthy();

  // Title button: 44pt min height, radii.md corners, 6×2pt padding, aligned with the block, hover fill.
  const tbtn = rec(centered.titleButtonStyle(false));
  expect(tbtn).toMatchObject({
    minHeight: 44,
    maxWidth: "100%",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: "#00000000",
  });
  expect(rec(look.titleButtonStyle(true)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.titleButtonStyle(false)).alignItems).toBe("flex-start");

  // Options: sticky false → relative; bordered false → no bottom rule; safeTop → top inset padding; rtl from locale; back label.
  const bare = rec(mobileHeaderLook({ sticky: false, bordered: false }).rootStyle);
  expect(bare.position).toBe("relative");
  expect(bare.top).toBeUndefined();
  expect(bare.borderBottomWidth).toBeUndefined();
  expect(bare.boxShadow).toEqual(toneFinishes().glass.barShadow);
  const safe = rec(mobileHeaderLook({ safeTop: true }).rootStyle);
  expect(safe.paddingTop).toBe(0);
  expect(rec(mobileHeaderLook({ locale: "zh" }).backLabel)).toBe("返回");
  expect(mobileHeaderLook({ locale: "zh" }).backLabel).toBe("返回");
  expect(mobileHeaderLook({ locale: "ar" }).rtl).toBe(true);
  // Extra style merges last.
  const styled = rec(mobileHeaderLook({ style: { backgroundColor: "#123456" } }).rootStyle);
  expect(styled.backgroundColor).toBe("#123456");

  // Edge feather: absolute fill above the bar paper, pointer-transparent; wash on backdrop-less native; no slices; 4 slices when backdrop supported (web).
  const edge = rec(look.edgeLayerStyle);
  expect(edge).toMatchObject({ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" });
  // Platform-dependent: on backdrop-less platforms the wash is drawn and no slices are rendered; on backdrop platforms the wash is absent and four slices are rendered.
  if (look.edgeSliceCount > 0) {
    expect(look.edgeSliceCount).toBe(4);
    expect(edge.backgroundImage).toBeUndefined();
  } else {
    expect(String(edge.backgroundImage)).toContain("linear-gradient");
  }
  // Slice style is still defined (4 slices) for backdrop platforms: absolute fill with blur + top mask.
  const slice = rec(look.edgeSliceStyle(0));
  expect(slice).toMatchObject({ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, pointerEvents: "none" });
  expect(String(slice.backdropFilter)).toContain("blur(");
  expect(String(slice.maskImage)).toContain("linear-gradient");
  expect(rec(look.edgeSliceStyle(3)).backdropFilter).toBeTruthy();
  expect(rec(look.edgeSliceStyle(99)).backdropFilter).toBeTruthy();
});

test("mobile-header static light: centred sticky header, back button, title block, right slot, left/no-slot/bare variants", async () => {
  const app = await open("./entries/mobile-header.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1400,
    platform: "linux",
  });
  await app.waitFor("id:mh-center", { timeout: 3000 });
  await app.wait(300);

  // Phone frame 340×260; header fills the inner 338×52 at the top.
  expect(b(app.layout("id:mh-frame"))).toEqual([20, 116, 340, 260]);
  expect(b(app.layout("id:mh-center"))).toEqual([21, 117, 338, 52]);
  // Edge feather layer covers the bar (51pt inner height, excluding the 1pt bottom border).
  expect(b(app.layout("id:mh-center-edge"))).toEqual([21, 117, 338, 51]);
  expect(app.layout("id:mh-center-edge-slice-0")).toBeNull();
  // Centred layout: 44pt leading slot (back 44×44 at 12pt padding), title block grows, 44pt-min trailing slot at the end.
  expect(b(app.layout("id:mh-center-left"))).toEqual([33, 121, 44, 44]);
  expect(b(app.layout("id:mh-center-back"))).toEqual([33, 121, 44, 44]);
  expect(b(app.layout("id:mh-center-back-icon"))).toEqual([37, 134, 18, 18]);
  expect(b(app.layout("id:mh-center-title-block"))).toEqual([85, 124, 199, 38]);
  expect(b(app.layout("id:mh-center-title"))).toEqual([143, 124, 83, 20]);
  expect(b(app.layout("id:mh-center-subtitle"))).toEqual([124, 144, 122, 18]);
  expect(b(app.layout("id:mh-center-right"))).toEqual([292, 129, 55, 28]);
  expect(b(app.layout("id:mh-right"))).toEqual([292, 129, 55, 28]);
  expect(app.texts("id:mh-center")).toEqual(["Edge NodesGlobal throughputDone"]);
  expect(app.texts("id:mh-center-title")).toEqual(["Edge Nodes"]);
  expect(app.texts("id:mh-center-subtitle")).toEqual(["Global throughput"]);

  // Bar: bar paper surface with 1pt tone-rail bottom rule and the 1pt bar hairline shadow.
  const bar = app.viewStyle("id:mh-center")!;
  expect(bar.backgroundColor).toBe("#ffffffff");
  expect(bar.borderWidths).toEqual([0, 0, 1, 0]);
  expect(bar.borderColors![2]).toBe("#09090b11");
  expect(bar.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#09090b0a", inset: false }]);
  // Back button: radii.md 10pt corners, no fill at rest.
  const back = app.viewStyle("id:mh-center-back")!;
  expect(back.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(back.backgroundColor).toBeUndefined();
  // Title 15/600 ink with −0.015em tracking; subtitle 13 muted.
  const titleSpan = rec(app.spanStyle("id:mh-center-title >> text:Edge Nodes >> nth=0"));
  expect(titleSpan).toMatchObject({ color: "#09090bff", fontSize: 15, fontWeight: 600, lineHeight: 20 });
  expect(Math.abs(titleSpan.letterSpacing - -0.225)).toBeLessThan(0.001);
  const subSpan = rec(app.spanStyle("id:mh-center-subtitle >> text:Global throughput >> nth=0"));
  expect(subSpan).toMatchObject({ color: "#505056ff", fontSize: 13, fontWeight: 400, lineHeight: 18 });

  // Accessibility: bar is a header region; back and right controls are labelled buttons; the edge layer is hidden.
  const centerAcc = app.accessibility("id:mh-center")!;
  expect(centerAcc.role).toBe("header");
  expect(centerAcc.children.map((c) => [c.role, c.label])).toEqual([
    ["button", "Back"],
    ["button", "Done"],
  ]);
  expect(app.accessibility("id:mh-center-back")).toMatchObject({ role: "button", label: "Back" });
  expect(app.accessibility("id:mh-center-edge")).toBeNull();

  // Left-aligned without a leading slot: no spacers, title block spans the bar, title button wraps the title block at 44pt min height.
  expect(b(app.layout("id:mh-left"))).toEqual([20, 392, 340, 52]);
  expect(app.layout("id:mh-left-left-spacer")).toBeNull();
  expect(app.layout("id:mh-left-right-spacer")).toBeNull();
  expect(b(app.layout("id:mh-left-title-block"))).toEqual([32, 396, 316, 44]);
  expect(b(app.layout("id:mh-left-title-button"))).toEqual([32, 396, 87, 44]);
  expect(b(app.layout("id:mh-left-title"))).toEqual([38, 399, 75, 20]);
  expect(b(app.layout("id:mh-left-subtitle"))).toEqual([38, 419, 58, 18]);
  expect(app.texts("id:mh-left")).toEqual(["Workspace12 nodes"]);
  expect(app.viewStyle("id:mh-left-title-button")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.accessibility("id:mh-left-title-button")).toMatchObject({ role: "button", label: "Workspace" });

  // Left slot + right slot, centred: leading custom node, trailing text.
  expect(b(app.layout("id:mh-plain"))).toEqual([20, 460, 340, 52]);
  expect(b(app.layout("id:mh-left-btn"))).toEqual([32, 472, 55, 28]);
  expect(b(app.layout("id:mh-plain-title-block"))).toEqual([95, 476, 201, 20]);
  expect(b(app.layout("id:mh-plain-right"))).toEqual([304, 478, 44, 15]);
  expect(app.texts("id:mh-plain")).toEqual(["MenuCenter titleR"]);

  // align="center" with no leading slot and no trailing slot: 44pt spacer slots both sides keep the title block centred.
  const bareBar = b(app.layout("id:mh-bare"));
  expect(bareBar).toEqual([20, 528, 340, 52]);
  const bareTitleBlock = b(app.layout("id:mh-bare-title-block"));
  expect(bareTitleBlock[2]).toBe(212);
  expect(bareTitleBlock[0] + bareTitleBlock[2] / 2).toBe(bareBar[0] + bareBar[2] / 2);
  expect(app.texts("id:mh-bare")).toEqual(["Bare"]);
  // bordered=false: no bottom rule; sticky=false keeps the same relative box.
  const bare = app.viewStyle("id:mh-bare")!;
  expect(bare.borderWidths).toBeUndefined();
  expect(bare.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#09090b0a", inset: false }]);

  // safeTop with a custom back label: back button 44×44 with label "Go back"; no top inset on Linux (0).
  expect(b(app.layout("id:mh-safe"))).toEqual([20, 596, 340, 52]);
  expect(b(app.layout("id:mh-safe-back"))).toEqual([32, 600, 44, 44]);
  expect(app.accessibility("id:mh-safe-back")).toMatchObject({ role: "button", label: "Go back" });
});

test("mobile-header interactions and dark theme: back/title/right callbacks, hover fills, locale, sticky scroll, dark tokens", async () => {
  const app = await open("./entries/mobile-header.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1400,
    platform: "linux",
  });
  await app.waitFor("id:mh-center", { timeout: 3000 });
  await app.wait(300);

  // Back button press → onBack; hover raises the hover fill.
  await app.press("id:mh-center-back");
  await app.wait(100);
  expect(app.texts("id:mh-log")).toEqual(["log:back"]);
  await app.hover("id:mh-center-back");
  await app.wait(200);
  expect(app.viewStyle("id:mh-center-back")!.backgroundColor).toBe("#09090b0a");
  await app.hover("id:mh-center-title");
  await app.wait(150);
  expect(app.viewStyle("id:mh-center-back")!.backgroundColor).toBeUndefined();

  // Right slot button: toggles Saved and logs done:true.
  await app.press("id:mh-right", { position: { x: 1, y: 1 } });
  await app.wait(120);
  expect(app.texts("id:mh-log")).toEqual(["log:done:true"]);
  expect(app.texts("id:mh-right")).toEqual(["Saved"]);
  expect(app.accessibility("id:mh-right")!.label).toBe("Saved");

  // Title button press → onTitleClick; custom left slot press → menu.
  await app.press("id:mh-left-title-button");
  await app.wait(100);
  expect(app.texts("id:mh-log")).toEqual(["log:title"]);
  await app.press("id:mh-left-btn", { position: { x: 1, y: 1 } });
  await app.wait(100);
  expect(app.texts("id:mh-log")).toEqual(["log:menu"]);
  await app.press("id:mh-safe-back");
  await app.wait(100);
  expect(app.texts("id:mh-log")).toEqual(["log:safe-back"]);

  // Locale switch to zh: title, right label and button text localize.
  await app.press("id:mh-locale", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:mh-center-title")[0] === "节点监控", { timeout: 3000 });
  expect(app.texts("id:mh-center-title")).toEqual(["节点监控"]);
  expect(app.texts("id:mh-center-subtitle")).toEqual(["Global throughput"]);
  expect(app.texts("id:mh-right")).toEqual(["已保存"]);
  // Reset restores log and saved.
  await app.press("id:mh-reset", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:mh-log")[0] === "log:none", { timeout: 3000 });
  expect(app.texts("id:mh-right")).toEqual(["完成"]);

  // Sticky: scrolling the phone content keeps the header pinned at the top of the frame.
  const before = b(app.layout("id:mh-center"));
  await app.scroll("id:mh-scroll", 200);
  await app.wait(300);
  expect(b(app.layout("id:mh-center"))).toEqual(before);
  expect(app.layout("id:mh-center")!.y).toBe(117);
});

test("mobile-header dark scheme: dark bar paper, rail rule and hairline shadow", async () => {
  const app = await open("./entries/mobile-header.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 1400,
    platform: "linux",
  });
  await app.waitFor("id:mh-center", { timeout: 3000 });
  await app.wait(300);
  const bar = app.viewStyle("id:mh-center")!;
  expect(bar.backgroundColor).toBe("#0a0a0bff");
  expect(bar.borderColors![2]).toBe("#ffffff14");
  expect(bar.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#ffffff0f", inset: false }]);
  const bare = app.viewStyle("id:mh-bare")!;
  expect(bare.backgroundColor).toBe("#0a0a0bff");
  expect(bare.borderWidths).toBeUndefined();
});
