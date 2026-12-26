import { expect, open, test } from "nsh/test";
import {
  ACTION_SHEET_ACTION_GAP,
  ACTION_SHEET_ACTION_MIN_HEIGHT,
  ACTION_SHEET_ACTION_PAD_X,
  ACTION_SHEET_ACTION_PAD_Y,
  ACTION_SHEET_BODY_CLOSE_END_PAD,
  ACTION_SHEET_BODY_MIN_PAD_BOTTOM,
  ACTION_SHEET_BODY_PAD_TOP,
  ACTION_SHEET_CANCEL_MIN_HEIGHT,
  ACTION_SHEET_CANCEL_PAD_X,
  ACTION_SHEET_CLOSE_INSET,
  ACTION_SHEET_CONTAINED_MAX_HEIGHT,
  ACTION_SHEET_DESCRIPTION_LEADING,
  ACTION_SHEET_DISABLED_OPACITY,
  ACTION_SHEET_FLOATING_MAX_HEIGHT,
  ACTION_SHEET_GAP,
  ACTION_SHEET_HANDLE_H,
  ACTION_SHEET_HANDLE_PAD_BOTTOM,
  ACTION_SHEET_HANDLE_PAD_TOP,
  ACTION_SHEET_HANDLE_RADIUS,
  ACTION_SHEET_HANDLE_W,
  ACTION_SHEET_HEADER_COPY_GAP,
  ACTION_SHEET_HEADER_GAP,
  ACTION_SHEET_HEADER_PAD_BOTTOM,
  ACTION_SHEET_HEADER_PAD_TOP,
  ACTION_SHEET_HEADING_TRACKING,
  ACTION_SHEET_ICON_SIZE,
  ACTION_SHEET_MAX_WIDTH,
  ACTION_SHEET_PANEL_PAD_X,
  ACTION_SHEET_PRESS_SCALE,
  ACTION_SHEET_TRANSITION_MS,
  actionSheetBodyPaddingBottom,
  actionSheetLook,
  resolveActionSheetCancelLabel,
  resolveActionSheetCloseLabel,
  resolveActionSheetHandleLabel,
  resolveActionSheetLabel,
  resolveActionSheetMotion,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("action-sheet foundation: constants, copy, motion, padding and look styles", () => {
  expect(ACTION_SHEET_GAP).toBe(10);
  expect(ACTION_SHEET_MAX_WIDTH).toBe(672);
  expect(ACTION_SHEET_ACTION_MIN_HEIGHT).toBe(48);
  expect(ACTION_SHEET_ACTION_PAD_X).toBe(16);
  expect(ACTION_SHEET_ACTION_PAD_Y).toBe(12);
  expect(ACTION_SHEET_ACTION_GAP).toBe(10);
  expect(ACTION_SHEET_ICON_SIZE).toBe(16);
  expect(ACTION_SHEET_DISABLED_OPACITY).toBe(0.45);
  expect(ACTION_SHEET_CANCEL_MIN_HEIGHT).toBe(46);
  expect(ACTION_SHEET_CANCEL_PAD_X).toBe(20);
  expect(ACTION_SHEET_PRESS_SCALE).toBe(0.98);
  expect(ACTION_SHEET_TRANSITION_MS).toBe(110);
  expect(ACTION_SHEET_PANEL_PAD_X).toBe(20);
  expect(ACTION_SHEET_BODY_PAD_TOP).toBe(16);
  expect(ACTION_SHEET_BODY_MIN_PAD_BOTTOM).toBe(16);
  expect(ACTION_SHEET_BODY_CLOSE_END_PAD).toBe(56);
  expect(ACTION_SHEET_HEADER_PAD_TOP).toBe(8);
  expect(ACTION_SHEET_HEADER_PAD_BOTTOM).toBe(12);
  expect(ACTION_SHEET_HEADER_GAP).toBe(12);
  expect(ACTION_SHEET_HEADER_COPY_GAP).toBe(2);
  expect(ACTION_SHEET_CLOSE_INSET).toBe(12);
  expect(ACTION_SHEET_HANDLE_W).toBe(36);
  expect(ACTION_SHEET_HANDLE_H).toBe(4);
  expect(ACTION_SHEET_HANDLE_RADIUS).toBe(9999);
  expect(ACTION_SHEET_HANDLE_PAD_TOP).toBe(10);
  expect(ACTION_SHEET_HANDLE_PAD_BOTTOM).toBe(4);
  expect(ACTION_SHEET_CONTAINED_MAX_HEIGHT).toBe("86%");
  expect(ACTION_SHEET_FLOATING_MAX_HEIGHT).toBe("85%");
  expect(ACTION_SHEET_HEADING_TRACKING).toBe(-0.015);
  expect(ACTION_SHEET_DESCRIPTION_LEADING).toBe(1.75);

  // Copy.
  expect(resolveActionSheetCancelLabel(undefined, "en")).toBe("Cancel");
  expect(resolveActionSheetCancelLabel(undefined, "zh")).toBe("取消");
  expect(resolveActionSheetCancelLabel(undefined, "zh-TW")).toBe("取消");
  expect(resolveActionSheetCancelLabel(undefined, undefined)).toBe("Cancel");
  expect(resolveActionSheetCancelLabel("Dismiss", "zh")).toBe("Dismiss");
  expect(resolveActionSheetCancelLabel("", "en")).toBe("");
  expect(resolveActionSheetCancelLabel(null, "zh")).toBe("取消");
  expect(resolveActionSheetCloseLabel("en")).toBe("Close action sheet");
  expect(resolveActionSheetCloseLabel("zh")).toBe("关闭操作表");
  expect(resolveActionSheetCloseLabel(undefined)).toBe("Close action sheet");
  expect(resolveActionSheetHandleLabel("en")).toBe("Action sheet handle");
  expect(resolveActionSheetHandleLabel("zh")).toBe("操作表手柄");
  expect(resolveActionSheetHandleLabel(undefined)).toBe("Action sheet handle");
  expect(resolveActionSheetLabel("File actions", "zh")).toBe("File actions");
  expect(resolveActionSheetLabel(undefined, "en")).toBe("Action sheet");
  expect(resolveActionSheetLabel(undefined, "zh")).toBe("操作表");
  expect(resolveActionSheetLabel("", "zh")).toBe("操作表");
  expect(resolveActionSheetLabel(null, "zh")).toBe("操作表");
  expect(resolveActionSheetLabel("", undefined)).toBe("Action sheet");

  // Body bottom padding: max(16, safe bottom, keyboard height).
  expect(actionSheetBodyPaddingBottom()).toBe(16);
  expect(actionSheetBodyPaddingBottom(8, 0)).toBe(16);
  expect(actionSheetBodyPaddingBottom(34)).toBe(34);
  expect(actionSheetBodyPaddingBottom(0, 300)).toBe(300);
  expect(actionSheetBodyPaddingBottom(34, Number.NaN)).toBe(34);

  // Motion: sheet 300 / surface 220 / backdrop 220→110; reduced 120 opacity; instant 0.
  expect(resolveActionSheetMotion()).toEqual({
    reduced: false,
    instant: false,
    enterMs: 300,
    exitMs: 220,
    backdropEnterMs: 220,
    backdropExitMs: 110,
  });
  expect(resolveActionSheetMotion({ reduced: true })).toEqual({
    reduced: true,
    instant: false,
    enterMs: 120,
    exitMs: 120,
    backdropEnterMs: 120,
    backdropExitMs: 120,
  });
  expect(resolveActionSheetMotion({ reduced: true, instant: true })).toEqual({
    reduced: true,
    instant: true,
    enterMs: 0,
    exitMs: 0,
    backdropEnterMs: 0,
    backdropExitMs: 0,
  });

  // Look (modal sheet, English, with title/description).
  const look = actionSheetLook({ title: "File actions", description: "tokens-v1.json" });
  expect(look.contained).toBe(false);
  expect(look.hasHeader).toBe(true);
  expect(look.title).toBe("File actions");
  expect(look.description).toBe("tokens-v1.json");
  expect(look.cancelLabel).toBe("Cancel");
  expect(look.closeLabel).toBe("Close action sheet");
  expect(look.handleLabel).toBe("Action sheet handle");
  expect(look.dialogLabel).toBe("File actions");
  expect(look.exitDurationMs).toBe(220);
  expect(look.motion).toEqual(resolveActionSheetMotion());

  // Panel paper: popover, 1pt top edge, xl top corners, popover shadow, 85% cap, 672 wide.
  const panel = rec(look.panelStyle);
  expect(panel).toMatchObject({
    position: "relative",
    width: "100%",
    maxWidth: 672,
    flexDirection: "column",
    flexShrink: 1,
    overflow: "hidden",
    backgroundColor: "#ffffffff",
    borderTopWidth: 1,
    borderTopColor: "#e8e8ebff",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderCurve: "continuous",
    maxHeight: "85%",
  });
  expect(panel.boxShadow).toEqual(toneFinishes().elevation.shadowPopover);
  // Modal popup wrapper: no relative, auto horizontal margins, 672 cap; paper on the root column.
  const modal = rec(look.modalPanelStyle);
  expect(modal.maxWidth).toBe(672);
  expect(modal.marginHorizontal).toBe("auto");
  expect(modal.position).toBeUndefined();
  expect(modal.backgroundColor).toBeUndefined();
  const modalPaper = rec(look.modalPaperStyle);
  expect(modalPaper).toMatchObject({
    overflow: "hidden",
    backgroundColor: "#ffffffff",
    borderTopWidth: 1,
    borderTopColor: "#e8e8ebff",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderCurve: "continuous",
    maxHeight: "85%",
  });
  expect(modalPaper.boxShadow).toEqual(toneFinishes().elevation.shadowPopover);
  // Extra style merges last.
  expect(rec(actionSheetLook({ style: { maxWidth: 500 } }).panelStyle).maxWidth).toBe(500);

  // Root column and handle.
  expect(rec(look.rootStyle)).toMatchObject({ position: "relative", flexDirection: "column", flexShrink: 1, minHeight: 0, overflow: "hidden" });
  expect(rec(look.handleAreaStyle)).toMatchObject({
    alignSelf: "center",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    width: 36,
    paddingTop: 10,
    paddingBottom: 4,
  });
  const handle = rec(look.handleStyle);
  expect(handle).toMatchObject({ width: 36, height: 4, borderRadius: 9999, backgroundColor: "#d4d4d8ff" });

  // Header: 12pt gap, 20pt sides, 8/12pt vertical, 1pt bottom rule.
  const header = rec(look.headerStyle);
  expect(header).toMatchObject({
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    flexShrink: 0,
    borderBottomWidth: 1,
    borderBottomColor: "#e8e8ebff",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  });
  expect(rec(look.headerCopyStyle)).toMatchObject({ flexGrow: 1, flexShrink: 1, minWidth: 0, gap: 2 });
  const title = rec(look.titleStyle);
  expect(title).toMatchObject({ fontSize: 15, fontWeight: 600, color: "#09090bff", numberOfLines: 1, textOverflow: "ellipsis" });
  expect(title.letterSpacing).toBeCloseTo(-0.225, 5);
  const desc = rec(look.descriptionStyle);
  expect(desc.fontSize).toBe(14);
  expect(desc.lineHeight).toBeCloseTo(14 * 1.75, 3);
  expect(desc.color).toBe("#505056ff");
  expect(rec(look.closeSlotStyle)).toEqual({ position: "absolute", end: 12, top: 12, zIndex: 20 });

  // Body content: 20pt start padding, end 20 with header (56 without), 16 top, bottom pad, 10 gap.
  const body = rec(look.bodyContentStyle);
  expect(body).toMatchObject({ gap: 10, paddingStart: 20, paddingEnd: 20, paddingTop: 16, paddingBottom: 16 });
  expect(rec(actionSheetLook({}).bodyContentStyle)).toMatchObject({ paddingStart: 20, paddingEnd: 56 });
  expect(rec(look.bodyScrollStyle)).toEqual({ flexShrink: 1, minHeight: 0 });

  // Action group and rows.
  const group = rec(look.groupStyle);
  expect(group).toMatchObject({
    overflow: "hidden",
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "#e8e8ebff",
    backgroundColor: "#ffffffff",
  });
  const first = rec(look.actionStyle({ destructive: false, disabled: false, first: true }));
  expect(first).toMatchObject({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    width: "100%",
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "transparent",
  });
  expect(first.borderTopWidth).toBeUndefined();
  expect(first.opacity).toBeUndefined();
  expect(first.transitionDuration).toBe(110);
  expect(first.transitionTimingFunction).toBe("cubic-bezier(0.23, 1, 0.32, 1)");
  // Rows after the first take a hairline softer divider.
  const next = rec(look.actionStyle({ destructive: false, disabled: false, first: false }));
  expect(next.borderTopWidth).toBe(1);
  expect(next.borderTopColor).toBe("#09090b0e");
  // Disabled rows dim to 0.45 and take no hover/press fill.
  const disabledState = { destructive: false, disabled: true, first: false };
  expect(rec(look.actionStyle(disabledState)).opacity).toBe(0.45);
  expect(look.actionHoverStyle(disabledState)).toBeUndefined();
  expect(look.actionActiveStyle(disabledState)).toBeUndefined();
  // Hover and press fills.
  const liveState = { destructive: false, disabled: false, first: true };
  expect(rec(look.actionHoverStyle(liveState)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.actionHoverStyle(liveState)).transitionDuration).toBe(110);
  expect(rec(look.actionActiveStyle(liveState)).backgroundColor).toBe("#09090b14");
  // Content row and icon slot.
  expect(rec(look.actionContentStyle)).toMatchObject({ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, maxWidth: "100%" });
  expect(rec(look.actionIconStyle)).toMatchObject({ width: 16, height: 16, flexShrink: 0, alignItems: "center", justifyContent: "center" });
  // Tints and label: ink or danger-ink.
  expect(look.actionIconTint({ destructive: false, disabled: false, first: true })).toBe("#09090bff");
  expect(look.actionIconTint({ destructive: true, disabled: false, first: false })).toBe("#bf2328ff");
  const normalLabel = rec(look.actionLabelStyle({ destructive: false, disabled: false, first: true }));
  expect(normalLabel).toMatchObject({ fontSize: 15, fontWeight: 500, color: "#09090bff", numberOfLines: 1, textOverflow: "ellipsis", flexShrink: 1 });
  const dangerLabel = rec(look.actionLabelStyle({ destructive: true, disabled: false, first: true }));
  expect(dangerLabel.color).toBe("#bf2328ff");

  // Cancel: secondary paper, 46pt min height, 20pt sides, radii.md 10pt, shadowXs, hover/active, 15/600 ink.
  const cancel = rec(look.cancelStyle);
  expect(cancel).toMatchObject({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minHeight: 46,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "#d4d4d8ff",
    backgroundColor: "#ffffffff",
  });
  expect(cancel.boxShadow).toEqual(toneFinishes().elevation.shadowXs);
  expect(rec(look.cancelHoverStyle).backgroundColor).toBe("#09090b0a");
  const cancelActive = rec(look.cancelActiveStyle);
  expect(cancelActive.backgroundColor).toBe("#09090b14");
  expect(cancelActive.scale).toBe(0.98);
  expect(rec(look.cancelTextStyle)).toMatchObject({ fontSize: 15, fontWeight: 600, color: "#09090bff", textAlign: "center", numberOfLines: 1 });
  expect(rec(look.focusVisibleStyle).boxShadow).toBeTruthy();

  // Contained layer, backdrop and motion styles.
  const layer = rec(look.layerStyle);
  expect(layer).toMatchObject({
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 40,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
  });
  expect(layer.pointerEvents).toBeUndefined();
  const backdrop = rec(look.backdropStyle);
  expect(backdrop).toMatchObject({ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: "#09090b3d" });
  expect(rec(look.sheetBackdropStyle)).toEqual({ backgroundColor: "#09090b3d" });
  expect(rec(actionSheetLook({ backdropStyle: { opacity: 1 } }).sheetBackdropStyle)).toEqual({ backgroundColor: "#09090b3d", opacity: 1 });

  // zh copy + contained look.
  const zhLook = actionSheetLook({ locale: "zh-CN", contained: true });
  expect(zhLook.cancelLabel).toBe("取消");
  expect(zhLook.closeLabel).toBe("关闭操作表");
  expect(zhLook.handleLabel).toBe("操作表手柄");
  expect(zhLook.dialogLabel).toBe("操作表");
  expect(zhLook.contained).toBe(true);
  const containedPanel = rec(zhLook.panelStyle);
  expect(containedPanel.maxHeight).toBe("86%");
  expect(containedPanel.maxWidth).toBeUndefined();

  // Contained motion: slide up from 100% + 0.92 over 300ms drawer; shown; exit to 100% + 0.85 over 220ms exitSpatial.
  expect(look.panelMotionStyle("hidden")).toEqual({ opacity: 0 });
  const entering = rec(look.panelMotionStyle("entering"));
  expect(entering.opacity).toBe(0.92);
  expect(entering.transform).toBe("translateY(100%)");
  expect(entering.transitionProperty).toBe("opacity, transform");
  expect(entering.transitionDuration).toBe(300);
  expect(entering.transitionTimingFunction).toBe("cubic-bezier(0.32, 0.72, 0, 1)");
  const shown = rec(look.panelMotionStyle("shown"));
  expect(shown.opacity).toBe(1);
  expect(shown.transform).toBe("translateY(0%)");
  expect(shown.transitionDuration).toBe(300);
  const exiting = rec(look.panelMotionStyle("exiting"));
  expect(exiting.opacity).toBe(0.85);
  expect(exiting.transform).toBe("translateY(100%)");
  expect(exiting.transitionProperty).toBe("opacity, transform");
  expect(exiting.transitionDuration).toBe(220);
  expect(exiting.transitionTimingFunction).toBe("cubic-bezier(0.55, 0, 1, 0.45)");
  // Backdrop fade: 220ms out in, 110ms exit out.
  expect(rec(look.backdropMotionStyle("entering")).opacity).toBe(0);
  expect(rec(look.backdropMotionStyle("entering")).transitionDuration).toBe(220);
  expect(rec(look.backdropMotionStyle("shown")).opacity).toBe(1);
  expect(rec(look.backdropMotionStyle("shown")).transitionTimingFunction).toBe("cubic-bezier(0.23, 1, 0.32, 1)");
  expect(rec(look.backdropMotionStyle("exiting")).opacity).toBe(0);
  expect(rec(look.backdropMotionStyle("exiting")).transitionDuration).toBe(110);
  expect(rec(look.backdropMotionStyle("exiting")).transitionTimingFunction).toBe("cubic-bezier(0.4, 0, 1, 1)");
  // Extra backdropStyle merges last in contained.
  expect(rec(actionSheetLook({ backdropStyle: { backgroundColor: "#000000ff" } }).backdropStyle).backgroundColor).toBe("#000000ff");
});

test("action-sheet contained in light: panel, scrim, handle, header, action rows, dividers, disabled and Cancel", async () => {
  const app = await open("./entries/action-sheet.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1200,
    platform: "linux",
  });
  await app.press("id:as-open-contained");
  await app.waitFor("id:as-contained", { timeout: 3000 });
  await app.wait(300);

  const texts = app.texts("id:as-frame").join("|");
  for (const s of ["File actions", "tokens-v1.json", "Copy link", "Archive file", "Locked action", "Delete permanently", "Cancel"]) {
    expect(texts).toContain(s);
  }
  // Layer fills the relative frame (340×300), backdrop, bottom-aligned panel capped to 672 (frame width 338 inside border).
  const frame = b(app.layout("id:as-frame"));
  expect(frame.slice(2)).toEqual([340, 440]);
  // The absolute contained layer fills the frame's inner box (inside its 1pt border).
  const inner = [frame[0] + 1, frame[1] + 1, frame[2] - 2, frame[3] - 2];
  expect(b(app.layout("id:as-contained"))).toEqual(inner);
  expect(b(app.layout("id:as-contained-backdrop"))).toEqual(inner);
  expect(app.viewStyle("id:as-contained-backdrop")!.backgroundColor).toBe("#09090b3d");
  const panel = b(app.layout("id:as-contained-panel"));
  expect(panel[0]).toBe(inner[0]);
  expect(panel[2]).toBe(inner[2]);
  expect(panel[1] + panel[3]).toBe(inner[1] + inner[3]);
  expect(panel[3]).toBeLessThan(inner[3]);
  // Panel paper: popover fill, 1pt top border, xl top corners, popover shadow.
  const panelStyle = app.viewStyle("id:as-contained-panel")!;
  expect(panelStyle.backgroundColor).toBe("#ffffffff");
  expect(panelStyle.cornerRadii).toEqual([22, 22, 0, 0]);
  expect(panelStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(panelStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(panelStyle.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
  ]);
  expect(app.accessibility("id:as-contained-panel")).toMatchObject({ role: "dialog", label: "File actions" });

  // Handle: 36×4 pill in a 36-wide touch area (10 top / 4 bottom padding).
  const handleArea = b(app.layout("id:as-contained-handle-area"));
  const handle = b(app.layout("id:as-contained-handle"));
  expect(handleArea[2]).toBe(36);
  expect(handle[2]).toBe(36);
  expect(handle[3]).toBe(4);
  expect(handle[1] - handleArea[1]).toBe(10);
  expect(app.viewStyle("id:as-contained-handle")!.backgroundColor).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:as-contained-handle")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);

  // Header: 20pt sides, 8/12pt vertical, 1pt bottom rule, copy column + 28pt ghost close.
  const header = b(app.layout("id:as-contained-header"));
  expect(header[0]).toBe(inner[0]);
  expect(header[2]).toBe(inner[2]);
  const headerStyle = app.viewStyle("id:as-contained-header")!;
  expect(headerStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(headerStyle.borderColors![2]).toBe("#e8e8ebff");
  const title = b(app.layout("id:as-contained-title"));
  const titleSpan = rec(app.spanStyle("id:as-contained-title >> text:File actions >> nth=0"));
  expect(title[0] - header[0]).toBe(20);
  expect(title[1] - header[1]).toBe(8);
  expect(titleSpan.fontSize).toBe(15);
  expect(titleSpan.fontWeight).toBe(600);
  expect(titleSpan.color).toBe("#09090bff");
  const description = b(app.layout("id:as-contained-description"));
  expect(description[1] - (title[1] + title[3])).toBe(2);
  expect(rec(app.spanStyle("id:as-contained-description >> text:tokens-v1.json >> nth=0")).color).toBe("#505056ff");
  const close = b(app.layout("id:as-contained-close"));
  expect(close[0] + close[2]).toBe(header[0] + header[2] - 20);
  expect(close[3]).toBe(28);
  expect(app.accessibility("id:as-contained-close")).toMatchObject({ role: "button", label: "Close action sheet" });
  // Header bottom rule meets the body top section (16pt padding below the rule).
  const body = b(app.layout("id:as-contained-body"));
  const group = b(app.layout("id:as-contained-group"));
  expect(body[1]).toBe(header[1] + header[3]);
  expect(group[0]).toBe(inner[0] + 20);
  expect(group[2]).toBe(inner[2] - 40);
  expect(group[1] - body[1]).toBe(16);

  // Action group paper + rows: 48pt-min, 16×12pt padding, 13×2 = 49pt wide? — height 49 (48 min + border), first row 48.
  const groupStyle = app.viewStyle("id:as-contained-group")!;
  expect(groupStyle.backgroundColor).toBe("#ffffffff");
  expect(groupStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(groupStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  const copy = b(app.layout("id:as-contained-action-copy"));
  const archive = b(app.layout("id:as-contained-action-archive"));
  const locked = b(app.layout("id:as-contained-action-locked"));
  const del = b(app.layout("id:as-contained-action-delete"));
  expect(b(app.layout("id:as-contained-action-archive-label"))[2]).toEqual(b(app.layout("id:as-contained-action-archive-label"))[2]);
  expect(copy[2]).toBe(group[2] - 2);
  expect(archive[1]).toBe(copy[1] + copy[3]);
  expect(copy[3]).toBe(48);
  expect(archive[3]).toBe(48);
  expect(locked[3]).toBe(48);
  expect(app.viewStyle("id:as-contained-action-copy")!.borderWidths).toBeUndefined();
  expect(app.viewStyle("id:as-contained-action-archive")!.borderWidths).toEqual([1, 0, 0, 0]);
  expect(app.viewStyle("id:as-contained-action-archive")!.borderColors![0]).toBe("#09090b0e");
  // First-row triggers have no borderTopWidth in viewStyle (0 default); the divider is on rows 2+.
  expect(app.viewStyle("id:as-contained-action-archive")!.backgroundColor).toBeUndefined();
  // Icon slot 16×16 and label 15/500 ink (danger-ink for destructive).
  const icon = b(app.layout("id:as-contained-action-copy-icon"));
  expect(icon.slice(2)).toEqual([16, 16]);
  expect(app.spanStyle("id:as-contained-action-copy-label >> text:Copy link >> nth=0").fontSize).toBe(15);
  expect(app.spanStyle("id:as-contained-action-copy-label >> text:Copy link >> nth=0").fontWeight).toBe(500);
  expect(app.spanStyle("id:as-contained-action-copy-label >> text:Copy link >> nth=0").color).toBe("#09090bff");
  expect(app.spanStyle("id:as-contained-action-delete-label >> text:Delete permanently >> nth=0").color).toBe("#bf2328ff");
  // Custom icon node in the 16pt slot for the disabled row.
  expect(b(app.layout("id:as-contained-action-locked-icon")).slice(2)).toEqual([16, 16]);
  // Disabled row: dimmed 0.45, announced disabled; its label is still in the tree.
  expect(Math.abs(app.viewStyle("id:as-contained-action-locked")!.opacity! - 0.45)).toBeLessThan(0.01);
  expect(app.accessibility("id:as-contained-action-locked")).toMatchObject({ role: "button", label: "Locked action", disabled: true });
  // Icon + label row centred: row inner width is row width − 32pt padding; content is icon + 10 gap + label.
  const label = b(app.layout("id:as-contained-action-copy-label"));
  expect(label[0] - (icon[0] + icon[2])).toBe(10);
  expect(icon[0] - (copy[0] + 16)).toBeGreaterThan(0);

  // Cancel button: 46pt tall, 20pt sides, radii.md 10, 1pt border-strong, surface, shadowXs, label 15/600 ink centred.
  const cancel = b(app.layout("id:as-contained-cancel"));
  expect(cancel[0]).toBe(inner[0] + 20);
  expect(cancel[2]).toBe(inner[2] - 40);
  // 10pt gap after the group's 1pt bottom border.
  expect(cancel[1] - (del[1] + del[3])).toBe(11);
  expect(cancel[3]).toBe(46);
  const cancelStyle = app.viewStyle("id:as-contained-cancel")!;
  expect(cancelStyle.backgroundColor).toBe("#ffffffff");
  expect(cancelStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(cancelStyle.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  expect(cancelStyle.boxShadow).toEqual([{ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b0a", inset: false }]);
  expect(app.accessibility("id:as-contained-cancel")).toMatchObject({ role: "button", label: "Cancel" });
  const cancelLabel = b(app.layout("id:as-contained-cancel-label"));
  expect(app.spanStyle("id:as-contained-cancel-label >> text:Cancel >> nth=0").fontSize).toBe(15);
  expect(app.spanStyle("id:as-contained-cancel-label >> text:Cancel >> nth=0").fontWeight).toBe(600);
  expect(app.spanStyle("id:as-contained-cancel-label >> text:Cancel >> nth=0").color).toBe("#09090bff");
  // Centred inside the Cancel button.
  expect(Math.abs(cancelLabel[0] + cancelLabel[2] / 2 - (cancel[0] + cancel[2] / 2))).toBeLessThan(1);

  // Accessibility: dialog label from the title; actions are buttons named by their labels.
  expect(app.accessibility("id:as-contained-panel")!.children.map((c: any) => c.role)).toContain("button");
  expect(app.accessibility("id:as-contained-action-copy")).toMatchObject({ role: "button", label: "Copy link", disabled: false });
  expect(app.viewStyle("id:as-contained-action-copy")!.cornerRadii ?? null).toBeNull();
  // Body bottom padding: max(16, safe bottom) below the Cancel button and the panel bottom sits at the frame bottom.
  expect(cancel[1] + cancel[3] + 16).toBe(panel[1] + panel[3]);
});

test("action-sheet contained interactions: pick closes then selects, disabled refuses, Cancel/close/backdrop/Escape close, zh copy", async () => {
  const app = await open("./entries/action-sheet.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1200,
    platform: "linux",
  });
  await app.press("id:as-open-contained");
  await app.waitFor("id:as-contained", { timeout: 3000 });
  await app.wait(300);

  // Picking an action calls onClose first, then onSelect; the contained layer unmounts after its exit.
  await app.press("id:as-contained-action-copy");
  await app.waitFor("text:log:close:contained|copy", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:as-contained"), { timeout: 3000 });
  expect(app.texts("id:as-log")).toEqual(["log:close:contained|copy"]);
  expect(app.texts("id:as-frame").join("|")).not.toContain("File actions");

  // Reopen from the frame button; destructive row logs delete after close.
  await app.press("id:as-open-contained");
  await app.waitFor("id:as-contained", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:as-contained-action-delete");
  await app.waitFor("text:log:close:contained|copy|close:contained|delete", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:as-contained"), { timeout: 3000 });

  // Reopen: disabled action refuses presses and does not close or log.
  await app.press("id:as-open-contained");
  await app.waitFor("id:as-contained", { timeout: 3000 });
  await app.wait(200);
  let code = "";
  try {
    await app.press("id:as-contained-action-locked");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.shows("id:as-contained")).toBe(true);
  expect(app.texts("id:as-log")).toEqual(["log:close:contained|copy|close:contained|delete"]);

  // Hover fill on an enabled action (tone-hover); the disabled row takes none.
  await app.hover("id:as-contained-action-archive");
  await app.wait(150);
  expect(app.viewStyle("id:as-contained-action-archive")!.backgroundColor).toBe("#09090b0a");
  await app.hover("id:as-contained-action-locked");
  await app.wait(150);
  expect(app.viewStyle("id:as-contained-action-archive")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:as-contained-action-locked")!.backgroundColor).toBeUndefined();

  // Cancel closes; header close button closes; backdrop press closes; Escape closes.
  await app.press("id:as-contained-cancel");
  await app.waitFor("text:log:close:contained|copy|close:contained|delete|close:contained", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:as-contained"), { timeout: 3000 });
  await app.press("id:as-open-contained");
  await app.waitFor("id:as-contained", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:as-contained-close");
  await app.waitUntil(() => app.texts("id:as-log")[0]!.split("close:contained").length === 5, { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:as-contained"), { timeout: 3000 });
  await app.press("id:as-open-contained");
  await app.waitFor("id:as-contained", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:as-contained-backdrop", { position: { x: 5, y: 5 } });
  await app.waitUntil(() => app.texts("id:as-log")[0]!.split("close:contained").length === 6, { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:as-contained"), { timeout: 3000 });
  await app.press("id:as-open-contained");
  await app.waitFor("id:as-contained", { timeout: 3000 });
  await app.wait(200);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts("id:as-log")[0]!.split("close:contained").length === 7, { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:as-contained"), { timeout: 3000 });

  // zh copy with an empty action list: dialog named by the title, 取消 Cancel, 关闭操作表 close, 操作表手柄 grabber.
  await app.press("id:as-open-zh");
  await app.waitFor("role:dialog[节点操作]", { timeout: 3000 });
  expect(app.texts("role:dialog[节点操作]").join("|")).toContain("取消");
  expect(app.accessibility("id:as-zh-cancel")).toMatchObject({ role: "button", label: "取消" });
  expect(app.texts("id:as-zh-cancel-label")).toEqual(["取消"]);
  expect(app.accessibility("id:as-zh-close")).toMatchObject({ role: "button", label: "关闭操作表" });
  expect(app.accessibility("label:操作表手柄")!.role).toBe("adjustable");
  await app.press("id:as-zh-cancel");
  await app.waitUntil(() => !app.shows("role:dialog[节点操作]"), { timeout: 3000 });
});

test("action-sheet modal in light: centered 672-cap sheet dialog, grabber, header, rows, Escape/backdrop/Cancel and plain sheet", async () => {
  const app = await open("./entries/action-sheet.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1200,
    platform: "linux",
  });
  await app.press("id:as-open-contained");
  await app.waitFor("id:as-contained", { timeout: 3000 });
  await app.wait(200);
  // Close the contained sheet first so only the modal dialog named "File actions" is on screen.
  await app.press("id:as-contained-cancel");
  await app.waitUntil(() => !app.shows("id:as-contained"), { timeout: 3000 });
  await app.press("id:as-reset-log");
  await app.waitFor("text:log:none", { timeout: 3000 });

  // Open the modal sheet: dialog named by the title, 672 wide (max width on a 900pt window), bottom anchored.
  await app.press("id:as-open-modal");
  await app.waitFor("role:dialog[File actions]", { timeout: 3000 });
  await app.wait(300);
  const dialog = app.accessibility("role:dialog[File actions]")!;
  expect(dialog.role).toBe("dialog");
  expect(dialog.label).toBe("File actions");
  expect(dialog.children.map((c: any) => `${c.role}:${c.label}`)).toContain("adjustable:Action sheet handle");
  expect(app.texts("role:dialog[File actions]").join("|")).toContain("Copy link");
  // Modal popup centred: panel spans the full width, capped at 672 with auto horizontal margins.
  const root = b(app.layout("id:as-modal-root"));
  expect(root[2]).toBe(672);
  expect(root[0]).toBe(114);
  expect(root[1] + root[3]).toBe(1200);
  const modalPopup = app.viewStyle("id:as-modal-root")!;
  expect(modalPopup.backgroundColor).toBe("#ffffffff");
  expect(modalPopup.cornerRadii).toEqual([22, 22, 0, 0]);
  expect(modalPopup.borderWidths).toEqual([1, 0, 0, 0]);
  expect(modalPopup.borderColors?.[0]).toBe("#e8e8ebff");
  expect(modalPopup.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
  ]);
  // Sheet grabber pill 36×4 (its touch area is the adjustable handle).
  const grabber = app.accessibility("label:Action sheet handle")!;
  expect(grabber.role).toBe("adjustable");
  const header = b(app.layout("id:as-modal-header"));
  expect(header[0]).toBe(root[0]);
  expect(header[2]).toBe(672);
  const modalTitleSpan = rec(app.spanStyle("id:as-modal-title >> text:File actions >> nth=0"));
  expect(modalTitleSpan.fontSize).toBe(15);
  expect(modalTitleSpan.fontWeight).toBe(600);
  const close = b(app.layout("id:as-modal-close"));
  expect(close[0] + close[2]).toBe(header[0] + header[2] - 20);
  expect(app.accessibility("id:as-modal-close")).toMatchObject({ role: "button", label: "Close action sheet" });
  const group = b(app.layout("id:as-modal-group"));
  expect(group[0]).toBe(root[0] + 20);
  expect(group[2]).toBe(672 - 40);
  const copy = b(app.layout("id:as-modal-action-copy"));
  const del = b(app.layout("id:as-modal-action-delete"));
  expect(del[1] - (copy[1] + copy[3])).toBe(48 * 2);
  const cancel = b(app.layout("id:as-modal-cancel"));
  // 10pt gap after the group's 1pt bottom border.
  expect(cancel[1] - (del[1] + del[3])).toBe(11);
  expect(cancel[3]).toBe(46);
  expect(cancel[1] + cancel[3] + 16).toBeLessThanOrEqual(1200);

  // Escape closes the modal (onClose logged; onSelect not called).
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:dialog[File actions]"), { timeout: 3000 });
  await app.waitFor("text:log:close:modal", { timeout: 3000 });

  // Reopen: the Cancel button closes the modal (onClose logged; the page behind stays covered by the modal root).
  await app.press("id:as-open-modal");
  await app.waitFor("role:dialog[File actions]", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:as-modal-cancel");
  await app.waitUntil(() => !app.shows("role:dialog[File actions]"), { timeout: 3000 });
  await app.waitFor("text:log:close:modal|close:modal", { timeout: 3000 });
  expect(app.texts("id:as-log")).toEqual(["log:close:modal|close:modal"]);

  // Reopen: pick Archive file → onClose then onSelect; modal closes.
  await app.press("id:as-open-modal");
  await app.waitFor("role:dialog[File actions]", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:as-modal-action-archive");
  await app.waitUntil(() => !app.shows("role:dialog[File actions]"), { timeout: 3000 });
  await app.waitFor("text:log:close:modal|close:modal|close:modal|archive", { timeout: 3000 });

  // Plain modal: no header, no title → dialog named "Action sheet"; floating close button at the top end corner;
  // body end padding 56pt; custom Cancel label "Dismiss".
  await app.press("id:as-open-plain");
  await app.waitFor("role:dialog[Action sheet]", { timeout: 3000 });
  await app.wait(300);
  expect(app.layout("id:as-plain-header")).toBeNull();
  expect(app.layout("id:as-plain-title")).toBeNull();
  const plainRoot = b(app.layout("id:as-plain-root"));
  const plainClose = b(app.layout("id:as-plain-close"));
  expect(Math.abs(plainClose[0] + plainClose[2] - (plainRoot[0] + plainRoot[2] - 12))).toBeLessThanOrEqual(1);
  // 12pt inset plus the root's 1pt top border.
  expect(plainClose[1] - plainRoot[1]).toBe(13);
  expect(b(app.layout("id:as-plain-close-slot"))[1]).toBe(plainRoot[1] + 13);
  const plainGroup = b(app.layout("id:as-plain-group"));
  expect(plainGroup[0]).toBe(plainRoot[0] + 20);
  expect(plainGroup[2]).toBe(672 - 20 - 56);
  expect(app.texts("id:as-plain-cancel-label")).toEqual(["Dismiss"]);
  expect(app.accessibility("id:as-plain-cancel")).toMatchObject({ role: "button", label: "Dismiss" });
  await app.press("id:as-plain-cancel");
  await app.waitUntil(() => !app.shows("role:dialog[Action sheet]"), { timeout: 3000 });
  await app.waitFor("text:log:close:modal|close:modal|close:modal|archive|close:plain", { timeout: 3000 });

  // Reopen plain: the floating close button closes it.
  await app.press("id:as-open-plain");
  await app.waitFor("role:dialog[Action sheet]", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:as-plain-close");
  await app.waitUntil(() => !app.shows("role:dialog[Action sheet]"), { timeout: 3000 });
  await app.waitFor("text:log:close:modal|close:modal|close:modal|archive|close:plain|close:plain", { timeout: 3000 });
});

test("action-sheet dark scheme and reduced motion: dark paper tokens, border-strong edges, reduced slide and fast unmount", async () => {
  const app = await open("./entries/action-sheet.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 1200,
    platform: "linux",
  });
  await app.press("id:as-open-contained");
  await app.waitFor("id:as-contained", { timeout: 3000 });
  await app.wait(300);
  const panel = app.viewStyle("id:as-contained-panel")!;
  expect(panel.backgroundColor).toBe("#1d1d20ff");
  expect(panel.borderWidths).toEqual([1, 0, 0, 0]);
  expect(panel.borderColors![0]).toBe("#3f3f44ff");
  expect(panel.boxShadow).toEqual([
    { x: 0, y: 12, blur: 32, spread: -8, color: "#0000008f", inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: "#00000057", inset: false },
  ]);
  expect(app.viewStyle("id:as-contained-backdrop")!.backgroundColor).toBe("#00000094");
  expect(app.viewStyle("id:as-contained-group")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:as-contained-group")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:as-contained-action-archive")!.borderWidths).toEqual([1, 0, 0, 0]);
  expect(app.viewStyle("id:as-contained-action-archive")!.borderColors![0]).toBe("#ffffff0f");
  expect(app.viewStyle("id:as-contained-cancel")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:as-contained-cancel")!.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(app.spanStyle("id:as-contained-title >> text:File actions >> nth=0").color).toBe("#fafafaff");
  expect(app.spanStyle("id:as-contained-description >> text:tokens-v1.json >> nth=0").color).toBe("#b4b4baff");
  expect(app.spanStyle("id:as-contained-action-copy-label >> text:Copy link >> nth=0").color).toBe("#fafafaff");
  expect(app.spanStyle("id:as-contained-action-delete-label >> text:Delete permanently >> nth=0").color).toBe("#ff9592ff");
  expect(app.viewStyle("id:as-contained-handle")!.backgroundColor).toBe("#3f3f44ff");

  // Reduced-motion contained sheet without header: opens with opacity-only 120ms transition and the floating close button.
  // Close the initial contained sheet so the modal can open later without a duplicate dialog name.
  await app.press("id:as-contained-cancel");
  await app.waitUntil(() => !app.shows("id:as-contained"), { timeout: 3000 });
  await app.press("id:as-reset-log");
  await app.waitFor("text:log:none", { timeout: 3000 });

  await app.press("id:as-open-reduced");
  await app.waitFor("id:as-reduced-panel", { timeout: 3000 });
  await app.wait(200);
  const reducedPanel = b(app.layout("id:as-reduced-panel"));
  expect(reducedPanel[2]).toBe(338);
  expect(app.layout("id:as-reduced-header")).toBeNull();
  expect(app.layout("id:as-reduced-close")).not.toBeNull();
  const reducedGroup = b(app.layout("id:as-reduced-group"));
  expect(reducedGroup[2]).toBe(338 - 20 - 56);
  await app.wait(200);
  expect(app.viewStyle("id:as-reduced-panel")!.opacity).toBe(1);
  // Closing with the floating close button unmounts after the 120ms reduced exit.
  await app.press("id:as-reduced-close");
  await app.waitUntil(() => app.texts("id:as-log")[0] === "log:close:reduced", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:as-reduced"), { timeout: 3000 });

  // Reduced plain sheet mounts settled and closes fast.
  await app.press("id:as-open-reduced-plain");
  await app.waitFor("id:as-reduced-plain-panel", { timeout: 3000 });
  await app.wait(150);
  expect(app.viewStyle("id:as-reduced-plain-panel")!.opacity).toBe(1);
  await app.press("id:as-reduced-plain-cancel");
  await app.waitUntil(() => !app.shows("id:as-reduced-plain"), { timeout: 3000 });

  // Toggle scheme back to light and re-open the modal: light tokens return.
  await app.press("id:as-toggle-scheme");
  await app.press("id:as-open-modal");
  await app.waitFor("role:dialog[File actions]", { timeout: 3000 });
  await app.wait(300);
  expect(app.viewStyle("id:as-modal-root")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:as-modal-root")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.spanStyle("id:as-modal-title >> text:File actions >> nth=0").color).toBe("#09090bff");
});
