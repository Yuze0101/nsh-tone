import { expect, open, test } from "nsh/test";
import {
  ARTIFACT_BODY_MIN_HEIGHT,
  ARTIFACT_BODY_PAD,
  ARTIFACT_EMPTY_PAD_Y,
  ARTIFACT_FULLSCREEN_INSET,
  ARTIFACT_FULLSCREEN_Z_INDEX,
  ARTIFACT_MOBILE_HEADER_PAD_X,
  ARTIFACT_MOBILE_HEADER_PAD_Y,
  ARTIFACT_MOBILE_MAX_WIDTH,
  ARTIFACT_MOBILE_PILL_HEIGHT,
  ARTIFACT_MOBILE_PILL_WIDTH,
  ARTIFACT_OUTLINE_BASE_PAD_START,
  ARTIFACT_OUTLINE_GAP,
  ARTIFACT_OUTLINE_INDENT_STEP,
  ARTIFACT_OUTLINE_PAD,
  ARTIFACT_OUTLINE_RADIUS,
  ARTIFACT_OUTLINE_ROW_GAP,
  ARTIFACT_OUTLINE_ROW_PAD_X,
  ARTIFACT_OUTLINE_ROW_PAD_Y,
  ARTIFACT_OUTLINE_TOUCH_MIN_HEIGHT,
  ARTIFACT_PREVIEW_PAD,
  ARTIFACT_STREAM_BAR_HEIGHT,
  ARTIFACT_STREAM_GAP,
  ARTIFACT_STREAM_ICON_SIZE,
  ARTIFACT_STREAM_SEGMENT_RATIO,
  ARTIFACT_SUBTITLE_GAP,
  ARTIFACT_TITLE_GAP,
  ARTIFACT_TOOLBAR_GAP,
  ARTIFACT_TOOLBAR_PAD_X,
  ARTIFACT_TOOLBAR_PAD_Y,
  ARTIFACT_UTILITY_BUTTON_SIZE,
  ARTIFACT_UTILITY_GAP,
  ARTIFACT_UTILITY_GROUP_PAD_START,
  ARTIFACT_UTILITY_ICON_SIZE,
  ARTIFACT_UTILITY_RADIUS,
  ARTIFACT_UTILITY_TOUCH_SIZE,
  artifactAvailableModes,
  artifactCanvasLook,
  artifactOutlineAriaLabel,
  artifactOutlineIndent,
  resolveArtifactActiveVersion,
  resolveArtifactCanvasCopy,
  resolveArtifactCodeLanguage,
  resolveArtifactEffective,
  resolveArtifactInitialVersionId,
  resolveArtifactModeOptions,
  resolveArtifactVersionOptions,
  resolveArtifactViewMode,
  resolveArtifactViewportOptions,
  toneColor,
} from "nsh-tone";
import type {
  ToneArtifactVersion,
  ToneArtifactViewMode,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};
const spa = (app: any, id: string) => {
  const t = app.texts(`id:${id}`)[0];
  if (t === undefined) return null;
  const s = app.spanStyle(`id:${id} >> text:${t}`);
  return s ? [s.color, s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing ?? 0] : null;
};

const VERSIONS: ToneArtifactVersion[] = [
  { id: "v1", label: "v1", timestamp: "14:06", summary: "Initial", code: "export const v = 1;" },
  { id: "v2", label: "v2", summary: "Second", code: "export const v = 2;" },
];

test("artifact canvas foundation: constants, copy, version/effective/mode helpers and look styles", () => {
  // Constants.
  expect(ARTIFACT_TOOLBAR_PAD_X).toBe(14);
  expect(ARTIFACT_TOOLBAR_PAD_Y).toBe(10);
  expect(ARTIFACT_TOOLBAR_GAP).toBe(8);
  expect(ARTIFACT_TITLE_GAP).toBe(8);
  expect(ARTIFACT_STREAM_GAP).toBe(6);
  expect(ARTIFACT_STREAM_ICON_SIZE).toBe(12);
  expect(ARTIFACT_STREAM_BAR_HEIGHT).toBe(2);
  expect(ARTIFACT_BODY_PAD).toBe(16);
  expect(ARTIFACT_BODY_MIN_HEIGHT).toBe(260);
  expect(ARTIFACT_PREVIEW_PAD).toBe(16);
  expect(ARTIFACT_MOBILE_MAX_WIDTH).toBe(390);
  expect(ARTIFACT_MOBILE_HEADER_PAD_X).toBe(16);
  expect(ARTIFACT_MOBILE_HEADER_PAD_Y).toBe(8);
  expect(ARTIFACT_MOBILE_PILL_WIDTH).toBe(56);
  expect(ARTIFACT_MOBILE_PILL_HEIGHT).toBe(6);
  expect(ARTIFACT_EMPTY_PAD_Y).toBe(32);
  expect(ARTIFACT_UTILITY_ICON_SIZE).toBe(14);
  expect(ARTIFACT_UTILITY_BUTTON_SIZE).toBe(28);
  expect(ARTIFACT_UTILITY_RADIUS).toBe(10);
  expect(ARTIFACT_UTILITY_TOUCH_SIZE).toBe(44);
  expect(ARTIFACT_UTILITY_GAP).toBe(4);
  expect(ARTIFACT_UTILITY_GROUP_PAD_START).toBe(6);
  expect(ARTIFACT_OUTLINE_PAD).toBe(8);
  expect(ARTIFACT_OUTLINE_GAP).toBe(2);
  expect(ARTIFACT_OUTLINE_ROW_PAD_X).toBe(10);
  expect(ARTIFACT_OUTLINE_ROW_PAD_Y).toBe(8);
  expect(ARTIFACT_OUTLINE_ROW_GAP).toBe(8);
  expect(ARTIFACT_OUTLINE_RADIUS).toBe(10);
  expect(ARTIFACT_OUTLINE_INDENT_STEP).toBe(16);
  expect(ARTIFACT_OUTLINE_BASE_PAD_START).toBe(10);
  expect(ARTIFACT_OUTLINE_TOUCH_MIN_HEIGHT).toBe(44);
  expect(ARTIFACT_FULLSCREEN_INSET).toBe(16);
  expect(ARTIFACT_FULLSCREEN_Z_INDEX).toBe(50);
  expect(ARTIFACT_STREAM_SEGMENT_RATIO).toBe(0.5);
  expect(ARTIFACT_SUBTITLE_GAP).toBe(2);

  // Copy.
  expect(resolveArtifactCanvasCopy()).toEqual({
    preview: "Preview",
    code: "Code",
    diff: "Diff",
    outline: "Outline",
    selectVersion: "Select version",
    viewModeAria: "Canvas view mode",
    viewportAria: "Viewport width",
    desktop: "Desktop",
    mobile: "Mobile",
    copy: "Copy",
    copied: "Copied",
    download: "Download",
    downloadAria: "Download artifact",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    enterFullscreenAria: "Enter fullscreen",
    exitFullscreenAria: "Exit fullscreen",
    close: "Close",
    closeAria: "Close canvas",
    streaming: "Streaming",
    noPreview: "No preview content available",
  });
  expect(resolveArtifactCanvasCopy("zh")).toEqual({
    preview: "预览",
    code: "代码",
    diff: "Diff",
    outline: "大纲",
    selectVersion: "选择版本",
    viewModeAria: "画布视图模式",
    viewportAria: "视口宽度",
    desktop: "桌面",
    mobile: "移动",
    copy: "复制",
    copied: "已复制",
    download: "下载",
    downloadAria: "下载 Artifact",
    fullscreen: "全屏",
    exitFullscreen: "退出全屏",
    enterFullscreenAria: "全屏查看",
    exitFullscreenAria: "退出全屏",
    close: "关闭",
    closeAria: "关闭画布",
    streaming: "生成中",
    noPreview: "暂无可预览内容",
  });
  expect(resolveArtifactCanvasCopy("zh-CN").outline).toBe("大纲");

  // Initial version id.
  expect(resolveArtifactInitialVersionId(undefined)).toBe("");
  expect(resolveArtifactInitialVersionId([])).toBe("");
  expect(resolveArtifactInitialVersionId(VERSIONS)).toBe("v2");
  expect(resolveArtifactInitialVersionId(VERSIONS, "v1")).toBe("v1");
  expect(resolveArtifactInitialVersionId(VERSIONS, "")).toBe("");

  // Active version.
  expect(resolveArtifactActiveVersion(undefined, "v1")).toBeNull();
  expect(resolveArtifactActiveVersion([], "v1")).toBeNull();
  expect(resolveArtifactActiveVersion(VERSIONS, "v1")).toBe(VERSIONS[0]);
  expect(resolveArtifactActiveVersion(VERSIONS, "missing")).toBe(VERSIONS[1]);
  expect(resolveArtifactActiveVersion(VERSIONS, "")).toBe(VERSIONS[1]);

  // Effective content merge and filename fallback.
  const fallback = {
    preview: undefined,
    code: "fallback code",
    language: "typescript",
    filename: "fallback.ts",
    hunks: [],
    outline: [{ id: "o1", label: "Root", level: 1 as const }],
  };
  const effWithVersion = resolveArtifactEffective(
    { id: "v2", label: "v2", code: "version code", language: "tsx", summary: "s" },
    fallback,
    "Canvas",
  );
  expect(effWithVersion.code).toBe("version code");
  expect(effWithVersion.language).toBe("tsx");
  expect(effWithVersion.filename).toBe("fallback.ts");
  expect(effWithVersion.hunks).toEqual([]);
  expect(effWithVersion.outline).toBe(fallback.outline);
  const effNoVersion = resolveArtifactEffective(null, fallback, "Canvas");
  expect(effNoVersion.code).toBe("fallback code");
  expect(effNoVersion.language).toBe("typescript");
  expect(effNoVersion.filename).toBe("fallback.ts");
  const effDefaultName = resolveArtifactEffective(null, { code: "x" }, "Sync Card");
  expect(effDefaultName.filename).toBe("Sync Card.txt");
  expect(effDefaultName.preview).toBeUndefined();
  const effVersionName = resolveArtifactEffective(
    { id: "a", label: "a", filename: "card.tsx" },
    { filename: "fallback.ts" },
    "T",
  );
  expect(effVersionName.filename).toBe("card.tsx");

  // Available modes and fallback.
  const all = { filename: "x", preview: undefined as any, code: "x", hunks: [{ id: "h", header: "@@", lines: [] }], outline: [{ id: "o", label: "O" }] };
  expect(artifactAvailableModes({ ...all, preview: {} as any })).toEqual(["preview", "code", "diff", "outline"]);
  expect(artifactAvailableModes({ filename: "x", code: "x", hunks: [], outline: [] })).toEqual(["code"]);
  expect(artifactAvailableModes({ filename: "x", preview: {} as any })).toEqual(["preview"]);
  expect(artifactAvailableModes({ filename: "x" })).toEqual(["preview", "code"]);
  expect(resolveArtifactViewMode("code", ["preview", "code", "diff"])).toBe("code");
  expect(resolveArtifactViewMode("outline", ["preview", "code"])).toBe("preview");
  expect(resolveArtifactViewMode("diff", ["code", "diff"])).toBe("diff");

  // Version options.
  expect(resolveArtifactVersionOptions(undefined)).toEqual([]);
  expect(resolveArtifactVersionOptions(VERSIONS)).toEqual([
    { value: "v1", label: "v1 · 14:06" },
    { value: "v2", label: "v2" },
  ]);

  // Code language normalization.
  expect(resolveArtifactCodeLanguage()).toBe("text");
  expect(resolveArtifactCodeLanguage("tsx")).toBe("tsx");
  expect(resolveArtifactCodeLanguage("TSX")).toBe("tsx");
  expect(resolveArtifactCodeLanguage("TypeScript")).toBe("ts");
  expect(resolveArtifactCodeLanguage("javascript")).toBe("js");
  expect(resolveArtifactCodeLanguage("shell")).toBe("sh");
  expect(resolveArtifactCodeLanguage("bash")).toBe("bash");
  expect(resolveArtifactCodeLanguage("json")).toBe("json");
  expect(resolveArtifactCodeLanguage("css")).toBe("css");
  expect(resolveArtifactCodeLanguage("rust")).toBe("text");

  // Mode and viewport options.
  expect(resolveArtifactModeOptions(["preview", "code", "diff", "outline"], "en")).toEqual([
    { value: "preview", label: "Preview", icon: "eye" },
    { value: "code", label: "Code", icon: "code-2" },
    { value: "diff", label: "Diff", icon: "file-diff" },
    { value: "outline", label: "Outline", icon: "list-tree" },
  ]);
  expect(resolveArtifactModeOptions(["preview", "outline"], "zh")).toEqual([
    { value: "preview", label: "预览", icon: "eye" },
    { value: "outline", label: "大纲", icon: "list-tree" },
  ]);
  expect(resolveArtifactViewportOptions("en")).toEqual([
    { value: "desktop", label: "Desktop", icon: "monitor" },
    { value: "mobile", label: "Mobile", icon: "smartphone" },
  ]);
  expect(resolveArtifactViewportOptions("zh")).toEqual([
    { value: "desktop", label: "桌面", icon: "monitor" },
    { value: "mobile", label: "移动", icon: "smartphone" },
  ]);

  // Outline helpers.
  expect(artifactOutlineIndent()).toBe(0);
  expect(artifactOutlineIndent(1)).toBe(0);
  expect(artifactOutlineIndent(2)).toBe(16);
  expect(artifactOutlineIndent(3)).toBe(32);
  expect(artifactOutlineAriaLabel({ id: "o", label: "Header", meta: "L4" })).toBe("Header L4");
  expect(artifactOutlineAriaLabel({ id: "o", label: "Header" })).toBe("Header");

  // Look styles (light tokens).
  const look = artifactCanvasLook({ style: { marginTop: 2 } });
  const root = rec(look.rootStyle(false));
  expect(root.width).toBe("100%");
  expect(root.flexDirection).toBe("column");
  expect(root.minWidth).toBe(0);
  expect(root.borderRadius).toBe(16);
  expect(root.borderCurve).toBe("continuous");
  expect(root.borderWidth).toBe(1);
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.boxShadow).toBeTruthy();
  expect(root.overflow).toBe("hidden");
  expect(root.marginTop).toBe(2);
  expect(root.height).toBeUndefined();
  const rootFull = rec(look.rootStyle(true));
  expect(rootFull.height).toBe("100%");
  expect(rootFull.boxShadow).toBeTruthy();
  expect(rootFull.boxShadow).not.toBe(root.boxShadow);
  expect(rootFull.borderRadius).toBe(16);
  expect(rootFull.marginTop).toBe(2);
  const overlay = rec(look.fullscreenOverlayStyle);
  expect(overlay.left).toBe(16);
  expect(overlay.right).toBe(16);
  expect(overlay.top).toBe(16);
  expect(overlay.bottom).toBe(16);
  expect(overlay.zIndex).toBe(50);
  const toolbarOuter = rec(look.toolbarOuterStyle);
  expect(toolbarOuter.borderBottomWidth).toBe(1);
  expect(toolbarOuter.borderBottomColor).toBe("#e8e8ebff");
  expect(toolbarOuter.backgroundColor).toBe("#fafafaff");
  const toolbar = rec(look.toolbarStyle);
  expect(toolbar.flexDirection).toBe("row");
  expect(toolbar.flexWrap).toBe("wrap");
  expect(toolbar.alignItems).toBe("center");
  expect(toolbar.justifyContent).toBe("space-between");
  expect(toolbar.gap).toBe(8);
  expect(toolbar.paddingHorizontal).toBe(14);
  expect(toolbar.paddingVertical).toBe(10);
  const toolbarLeft = rec(look.toolbarLeftStyle);
  expect(toolbarLeft.flexDirection).toBe("row");
  expect(toolbarLeft.alignItems).toBe("center");
  expect(toolbarLeft.gap).toBe(8);
  expect(toolbarLeft.maxWidth).toBe("100%");
  expect(toolbarLeft.minWidth).toBe(0);
  expect(toolbarLeft.flexShrink).toBe(1);
  expect(rec(look.toolbarLeftInnerStyle).minWidth).toBe(0);
  expect(rec(look.toolbarLeftInnerStyle).flexShrink).toBe(1);
  const titleRow = rec(look.titleRowStyle);
  expect(titleRow.flexDirection).toBe("row");
  expect(titleRow.alignItems).toBe("center");
  expect(titleRow.gap).toBe(8);
  expect(titleRow.minWidth).toBe(0);
  const title = rec(look.titleStyle);
  expect(title.fontSize).toBe(14);
  expect(title.lineHeight).toBe(21);
  expect(title.fontWeight).toBe(600);
  expect(title.letterSpacing).toBeCloseTo(-0.21, 5);
  expect(title.color).toBe("#09090bff");
  expect(title.flexShrink).toBe(1);
  expect(title.minWidth).toBe(0);
  expect(title.numberOfLines).toBe(1);
  expect(title.textOverflow).toBe("ellipsis");
  const streamingWrap = rec(look.streamingWrapStyle);
  expect(streamingWrap.flexDirection).toBe("row");
  expect(streamingWrap.alignItems).toBe("center");
  expect(streamingWrap.gap).toBe(6);
  expect(streamingWrap.flexShrink).toBe(0);
  const streamingLabel = rec(look.streamingLabelStyle);
  expect(streamingLabel.fontSize).toBe(13);
  expect(streamingLabel.lineHeight).toBe(19.5);
  expect(streamingLabel.fontWeight).toBe(500);
  expect(streamingLabel.color).toBe("#323236ff");
  const subtitle = rec(look.subtitleStyle);
  expect(subtitle.fontSize).toBe(14);
  expect(subtitle.lineHeight).toBe(21);
  expect(subtitle.marginTop).toBe(2);
  expect(subtitle.color).toBe("#505056ff");
  expect(subtitle.numberOfLines).toBe(1);
  expect(subtitle.textOverflow).toBe("ellipsis");
  const toolbarRight = rec(look.toolbarRightStyle);
  expect(toolbarRight.flexDirection).toBe("row");
  expect(toolbarRight.flexWrap).toBe("wrap");
  expect(toolbarRight.alignItems).toBe("center");
  expect(toolbarRight.gap).toBe(8);
  expect(toolbarRight.justifyContent).toBe("flex-end");
  expect(toolbarRight.minWidth).toBe(0);
  const versionSelect = rec(look.versionSelectStyle);
  expect(versionSelect.minWidth).toBe(104);
  expect(versionSelect.maxWidth).toBe("100%");
  expect(versionSelect.flexGrow).toBe(0);
  expect(versionSelect.flexShrink).toBe(1);
  const utilityGroup = rec(look.utilityGroupStyle);
  expect(utilityGroup.flexDirection).toBe("row");
  expect(utilityGroup.alignItems).toBe("center");
  expect(utilityGroup.gap).toBe(4);
  expect(utilityGroup.borderLeftWidth).toBe(1);
  expect(utilityGroup.borderLeftColor).toBe("#09090b0e");
  expect(utilityGroup.paddingLeft).toBe(6);
  const streamBar = rec(look.streamBarStyle);
  expect(streamBar.width).toBe("100%");
  expect(streamBar.height).toBe(2);
  expect(streamBar.overflow).toBe("hidden");
  expect(streamBar.backgroundColor).toBe("#f4f4f5ff");
  const streamFill = rec(look.streamBarFillStyle);
  expect(streamFill.height).toBe("100%");
  expect(streamFill.width).toBe("50%");
  expect(streamFill.backgroundColor).toBe("#09090bff");
  const bodyScroll = rec(look.bodyScrollStyle);
  expect(bodyScroll.flexGrow).toBe(1);
  expect(bodyScroll.minHeight).toBe(260);
  expect(bodyScroll.backgroundColor).toBe("#f4f4f5ff");
  const bodyContent = rec(look.bodyContentStyle);
  expect(bodyContent.padding).toBe(16);
  expect(bodyContent.flexDirection).toBe("column");
  expect(bodyContent.minWidth).toBe(0);
  expect(rec(look.previewWrapStyle("desktop")).alignItems).toBe("stretch");
  expect(rec(look.previewWrapStyle("mobile")).alignItems).toBe("center");
  expect(rec(look.previewWrapStyle("desktop")).width).toBe("100%");
  const desktop = rec(look.previewCardStyle("desktop"));
  expect(desktop.width).toBe("100%");
  expect(desktop.borderRadius).toBe(22);
  expect(desktop.borderWidth).toBe(1);
  expect(desktop.borderColor).toBe("#e8e8ebff");
  expect(desktop.backgroundColor).toBe("#ffffffff");
  expect(desktop.padding).toBe(16);
  expect(desktop.boxShadow).toBeTruthy();
  const mobile = rec(look.previewCardStyle("mobile"));
  expect(mobile.width).toBe("100%");
  expect(mobile.maxWidth).toBe(390);
  expect(mobile.borderRadius).toBe(22);
  expect(mobile.borderWidth).toBe(1);
  expect(mobile.borderColor).toBe("#d4d4d8ff");
  expect(mobile.backgroundColor).toBe("#ffffffff");
  expect(mobile.boxShadow).toBeTruthy();
  expect(mobile.overflow).toBe("hidden");
  const empty = rec(look.previewEmptyStyle);
  expect(empty.fontSize).toBe(14);
  expect(empty.lineHeight).toBe(21);
  expect(empty.color).toBe("#505056ff");
  expect(empty.textAlign).toBe("center");
  expect(empty.paddingVertical).toBe(32);
  const mobileHeader = rec(look.mobileHeaderStyle);
  expect(mobileHeader.flexDirection).toBe("row");
  expect(mobileHeader.alignItems).toBe("center");
  expect(mobileHeader.justifyContent).toBe("space-between");
  expect(mobileHeader.borderBottomWidth).toBe(1);
  expect(mobileHeader.borderBottomColor).toBe("#09090b0e");
  expect(mobileHeader.backgroundColor).toBe("#fafafaff");
  expect(mobileHeader.paddingHorizontal).toBe(16);
  expect(mobileHeader.paddingVertical).toBe(8);
  const mobileMono = rec(look.mobileMonoStyle);
  expect(mobileMono.fontFamily).toContain("ui-monospace");
  expect(mobileMono.fontSize).toBe(13);
  expect(mobileMono.lineHeight).toBe(19.5);
  expect(mobileMono.fontVariant).toEqual(["tabular-nums"]);
  expect(mobileMono.color).toBe("#64646bff");
  const mobilePill = rec(look.mobilePillStyle);
  expect(mobilePill.width).toBe(56);
  expect(mobilePill.height).toBe(6);
  expect(mobilePill.borderRadius).toBe(9999);
  expect(mobilePill.backgroundColor).toBe("#d4d4d8ff");
  expect(rec(look.mobileBodyStyle).padding).toBe(16);
  const outlinePanel = rec(look.outlinePanelStyle);
  expect(outlinePanel.borderRadius).toBe(22);
  expect(outlinePanel.borderWidth).toBe(1);
  expect(outlinePanel.borderColor).toBe("#e8e8ebff");
  expect(outlinePanel.backgroundColor).toBe("#ffffffff");
  expect(outlinePanel.padding).toBe(8);
  const outlineList = rec(look.outlineListStyle);
  expect(outlineList.flexDirection).toBe("column");
  expect(outlineList.gap).toBe(2);
  const row1 = rec(look.outlineRowStyle(false, 1));
  expect(row1.flexDirection).toBe("row");
  expect(row1.alignItems).toBe("center");
  expect(row1.justifyContent).toBe("space-between");
  expect(row1.gap).toBe(8);
  expect(row1.borderRadius).toBe(10);
  expect(row1.paddingLeft).toBe(10);
  expect(row1.paddingRight).toBe(10);
  expect(row1.paddingVertical).toBe(8);
  expect(row1.backgroundColor).toBe(toneColor("transparent"));
  expect(row1.transitionProperty).toBe("background-color");
  expect([44, undefined]).toContain(row1.minHeight);
  expect(rec(look.outlineRowStyle(false, 2)).paddingLeft).toBe(26);
  expect(rec(look.outlineRowStyle(false, 3)).paddingLeft).toBe(42);
  expect(rec(look.outlineRowStyle(false)).paddingLeft).toBe(10);
  expect(rec(look.outlineRowStyle(true, 2)).backgroundColor).toBe("#09090b0a");
  expect(String(rec(look.outlineRowFocusVisibleStyle).boxShadow)).toContain("0 0");
  const label1 = rec(look.outlineLabelStyle(1));
  expect(label1.fontSize).toBe(14);
  expect(label1.lineHeight).toBe(21);
  expect(label1.fontWeight).toBe(600);
  expect(label1.color).toBe("#09090bff");
  expect(label1.flexShrink).toBe(1);
  expect(label1.minWidth).toBe(0);
  expect(label1.numberOfLines).toBe(1);
  expect(label1.textOverflow).toBe("ellipsis");
  const label2 = rec(look.outlineLabelStyle(2));
  expect(label2.fontWeight).toBe(400);
  expect(label2.color).toBe("#323236ff");
  expect(rec(look.outlineLabelStyle()).fontWeight).toBe(600);
  const meta = rec(look.outlineMetaStyle);
  expect(meta.fontFamily).toContain("ui-monospace");
  expect(meta.fontSize).toBe(13);
  expect(meta.lineHeight).toBe(19.5);
  expect(meta.fontVariant).toEqual(["tabular-nums"]);
  expect(meta.color).toBe("#64646bff");
  expect(meta.flexShrink).toBe(0);
  expect(look.ink).toBe("#09090bff");
  expect(look.mutedInk).toBe("#505056ff");
  expect(look.faintInk).toBe("#64646bff");
});

test("artifact canvas static: main preview toolbar, fallback, streaming, zh outline, empty and controlled", async () => {
  const app = await open("./entries/artifact-canvas.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2800,
    platform: "linux",
  });
  await app.waitFor("id:ac-main-toolbar", { timeout: 3000 });
  await app.wait(300);

  // Main card geometry (720pt wide, preview mode with viewport control).
  expect(b(app.layout("id:ac-main"))).toEqual([16, 16, 720, 408]);
  expect(b(app.layout("id:ac-main-toolbar-outer"))).toEqual([17, 17, 718, 146]);
  expect(b(app.layout("id:ac-main-toolbar"))).toEqual([17, 17, 718, 145]);
  expect(b(app.layout("id:ac-main-toolbar-left"))).toEqual([31, 27, 285, 45]);
  expect(b(app.layout("id:ac-main-toolbar-left-inner"))).toEqual([31, 27, 285, 45]);
  expect(b(app.layout("id:ac-main-title-row"))).toEqual([31, 27, 285, 22]);
  expect(b(app.layout("id:ac-main-title"))).toEqual([31, 28, 124, 21]);
  expect(b(app.layout("id:ac-main-type"))).toEqual([163, 27, 78, 22]);
  expect(b(app.layout("id:ac-main-subtitle"))).toEqual([31, 51, 285, 21]);
  expect(b(app.layout("id:ac-main-toolbar-right"))).toEqual([31, 80, 690, 72]);
  expect(b(app.layout("id:ac-main-version"))).toEqual([59, 82, 120, 32]);
  expect(b(app.layout("id:ac-main-version-trigger"))).toEqual([59, 82, 120, 32]);
  expect(b(app.layout("id:ac-main-view"))).toEqual([187, 80, 342, 36]);
  expect(b(app.layout("id:ac-main-view-item-preview"))).toEqual([187, 82, 95, 32]);
  expect(b(app.layout("id:ac-main-view-item-code"))).toEqual([284, 82, 73, 32]);
  expect(b(app.layout("id:ac-main-view-item-diff"))).toEqual([359, 82, 73, 32]);
  expect(b(app.layout("id:ac-main-view-item-outline"))).toEqual([434, 82, 95, 32]);
  expect(b(app.layout("id:ac-main-viewport"))).toEqual([537, 80, 184, 36]);
  expect(b(app.layout("id:ac-main-viewport-item-desktop"))).toEqual([537, 82, 95, 32]);
  expect(b(app.layout("id:ac-main-viewport-item-mobile"))).toEqual([634, 82, 87, 32]);
  expect(b(app.layout("id:ac-main-utility"))).toEqual([543, 124, 178, 28]);
  expect(b(app.layout("id:ac-main-copy"))).toEqual([550, 124, 75, 28]);
  expect(b(app.layout("id:ac-main-download"))).toEqual([629, 124, 28, 28]);
  expect(b(app.layout("id:ac-main-fullscreen"))).toEqual([661, 124, 28, 28]);
  expect(b(app.layout("id:ac-main-close"))).toEqual([693, 124, 28, 28]);
  expect(b(app.layout("id:ac-main-body"))).toEqual([17, 163, 718, 260]);
  expect(b(app.layout("id:ac-main-content"))).toEqual([17, 163, 718, 147]);
  expect(b(app.layout("id:ac-main-preview"))).toEqual([33, 179, 686, 115]);
  expect(b(app.layout("id:ac-main-preview-desktop"))).toEqual([33, 179, 686, 115]);

  // Texts and accessibility names.
  expect(app.texts("id:ac-main-title")).toEqual(["Sync Status Card"]);
  expect(app.texts("id:ac-main-type")).toEqual(["React TSX"]);
  expect(app.texts("id:ac-main-subtitle")).toEqual(["Added region, uptime & docs breakdown"]);
  expect(app.texts("id:ac-main-version-label")).toEqual(["v2 · 14:12"]);
  expect(app.texts("id:ac-main-log")).toEqual(["none|0|none|none|none|none|none"]);
  expect(app.accessibility("id:ac-main-version-trigger")!.label).toBe("Select version");
  expect(app.accessibility("id:ac-main-view")!.label).toBe("Canvas view mode");
  expect(app.accessibility("id:ac-main-viewport")!.label).toBe("Viewport width");
  expect(app.accessibility("id:ac-main-copy")!.label).toBe("Copy");
  expect(app.accessibility("id:ac-main-download")!.label).toBe("Download artifact");
  expect(app.accessibility("id:ac-main-fullscreen")!.label).toBe("Enter fullscreen");
  expect(app.accessibility("id:ac-main-close")!.label).toBe("Close canvas");
  expect(app.accessibility("id:ac-main-view-item-preview")!.label).toBe("Preview");

  // Light tokens.
  const rootStyle = app.viewStyle("id:ac-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(rootStyle.boxShadow).toBeTruthy();
  const toolbarOuter = app.viewStyle("id:ac-main-toolbar-outer")!;
  expect(toolbarOuter.backgroundColor).toBe("#fafafaff");
  expect(toolbarOuter.borderWidths).toEqual([0, 0, 1, 0]);
  expect(toolbarOuter.borderColors![2]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:ac-main-body")!.backgroundColor).toBe("#f4f4f5ff");
  const previewStyle = app.viewStyle("id:ac-main-preview-desktop")!;
  expect(previewStyle.backgroundColor).toBe("#ffffffff");
  expect(previewStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(previewStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(previewStyle.boxShadow).toBeTruthy();
  expect(spa(app, "ac-main-title")).toEqual(["#09090bff", 14, 600, 21, -0.20999999344348907]);
  expect(spa(app, "ac-main-subtitle")).toEqual(["#505056ff", 14, 400, 21, 0]);
  expect(spa(app, "ac-main-version-label")).toEqual(["#09090bff", 13, 400, undefined, 0]);

  // Fallback fixture (no versions): code view active, subtitle and filename fallbacks.
  expect(b(app.layout("id:ac-fallback"))).toEqual([16, 464, 640, 371]);
  expect(b(app.layout("id:ac-fallback-toolbar"))).toEqual([17, 465, 638, 108]);
  expect(b(app.layout("id:ac-fallback-body"))).toEqual([17, 574, 638, 260]);
  expect(b(app.layout("id:ac-fallback-content"))).toEqual([17, 574, 638, 143]);
  expect(b(app.layout("id:ac-fallback-code"))).toEqual([33, 590, 606, 111]);
  expect(app.texts("id:ac-fallback-title")).toEqual(["Fallback Artifact"]);
  expect(app.texts("id:ac-fallback-subtitle")).toEqual(["Generated summary"]);
  expect(app.shows("id:ac-fallback-type")).toBe(false);
  expect(app.shows("id:ac-fallback-version")).toBe(false);
  expect(app.shows("id:ac-fallback-viewport")).toBe(false);
  const fallbackCodeText = app.texts("id:ac-fallback-code").join("|");
  expect(fallbackCodeText).toContain("answer.ts");
  expect(fallbackCodeText).toContain("export const answer = 42;");
  expect(fallbackCodeText).toContain("export const note = 'fallback';");

  // Streaming fixture: empty preview fallback, spinner + label, 2pt bar with half-width segment.
  expect(b(app.layout("id:ac-streaming"))).toEqual([16, 855, 640, 351]);
  expect(b(app.layout("id:ac-streaming-toolbar"))).toEqual([17, 856, 638, 86]);
  expect(app.texts("id:ac-streaming-title")).toEqual(["Streaming Draft"]);
  expect(app.texts("id:ac-streaming-type")).toEqual(["Markdown"]);
  expect(app.texts("id:ac-streaming-streaming-label")).toEqual(["Streaming"]);
  expect(b(app.layout("id:ac-streaming-streaming"))).toEqual([234, 868, 83, 19]);
  expect(b(app.layout("id:ac-streaming-streaming-spinner"))).toEqual([234, 871, 12, 12]);
  expect(b(app.layout("id:ac-streaming-stream-bar"))).toEqual([17, 943, 638, 2]);
  expect(app.viewStyle("id:ac-streaming-stream-bar")!.backgroundColor).toBe("#f4f4f5ff");
  expect(b(app.layout("id:ac-streaming-stream-bar-fill"))).toEqual([17, 943, 319, 2]);
  expect(app.viewStyle("id:ac-streaming-stream-bar-fill")!.backgroundColor).toBe("#09090bff");
  expect(app.shows("id:ac-streaming-subtitle")).toBe(false);
  expect(app.shows("id:ac-streaming-close")).toBe(false);
  expect(b(app.layout("id:ac-streaming-preview-desktop"))).toEqual([33, 961, 606, 119]);
  expect(app.texts("id:ac-streaming-preview-empty")).toEqual(["No preview content available"]);
  expect(app.spanStyle("id:ac-streaming-preview-empty >> text:No preview content available")!.color).toBe("#505056ff");
  expect(app.shows("id:ac-streaming-viewport-item-mobile")).toBe(true);
  expect(app.texts("id:ac-stream-log")).toEqual(["false"]);

  // Chinese outline fixture.
  expect(b(app.layout("id:ac-zh"))).toEqual([16, 1247, 640, 374]);
  expect(b(app.layout("id:ac-zh-toolbar"))).toEqual([17, 1248, 638, 109]);
  expect(b(app.layout("id:ac-zh-body"))).toEqual([17, 1360, 638, 260]);
  expect(b(app.layout("id:ac-zh-content"))).toEqual([17, 1360, 638, 165]);
  expect(b(app.layout("id:ac-zh-outline"))).toEqual([33, 1376, 606, 133]);
  expect(b(app.layout("id:ac-zh-outline-o1"))).toEqual([42, 1385, 588, 37]);
  expect(b(app.layout("id:ac-zh-outline-o2"))).toEqual([42, 1424, 588, 37]);
  expect(b(app.layout("id:ac-zh-outline-o3"))).toEqual([42, 1463, 588, 37]);
  expect(app.texts("id:ac-zh-title")).toEqual(["同步状态卡片"]);
  expect(app.texts("id:ac-zh-type")).toEqual(["React TSX"]);
  expect(app.texts("id:ac-zh-streaming-label")).toEqual(["生成中"]);
  expect(b(app.layout("id:ac-zh-streaming"))).toEqual([172, 1259, 40, 20]);
  expect(app.texts("id:ac-zh-subtitle")).toEqual(["补充区域、可用率与文档分项指标"]);
  expect(app.texts("id:ac-zh-version-label")).toEqual(["v2 · 14:12"]);
  expect(app.texts("id:ac-zh-view-item-preview")[0]).toContain("预览");
  expect(app.texts("id:ac-zh-view-item-code")[0]).toContain("代码");
  expect(app.texts("id:ac-zh-view-item-diff")[0]).toContain("Diff");
  expect(app.texts("id:ac-zh-view-item-outline")[0]).toContain("大纲");
  expect(app.accessibility("id:ac-zh-version-trigger")!.label).toBe("选择版本");
  expect(app.accessibility("id:ac-zh-view")!.label).toBe("画布视图模式");
  expect(app.accessibility("id:ac-zh-copy")!.label).toBe("复制");
  expect(app.accessibility("id:ac-zh-download")!.label).toBe("下载 Artifact");
  expect(app.accessibility("id:ac-zh-fullscreen")!.label).toBe("全屏查看");
  expect(app.accessibility("id:ac-zh-close")!.label).toBe("关闭画布");
  expect(app.texts("id:ac-zh-outline-o1")).toEqual(["SyncStatusCardL1"]);
  expect(app.texts("id:ac-zh-outline-o2-label")).toEqual(["区域与延迟读数"]);
  expect(app.texts("id:ac-zh-outline-o3-label")).toEqual(["可用率徽标"]);

  // Empty plan in zh: fallback modes preview + code, no preview text, no copy/download/close.
  expect(b(app.layout("id:ac-empty"))).toEqual([16, 1641, 640, 319]);
  expect(b(app.layout("id:ac-empty-toolbar"))).toEqual([17, 1642, 638, 56]);
  expect(b(app.layout("id:ac-empty-body"))).toEqual([17, 1699, 638, 260]);
  expect(b(app.layout("id:ac-empty-preview-desktop"))).toEqual([33, 1715, 606, 119]);
  expect(app.texts("id:ac-empty-title")).toEqual(["Empty Artifact"]);
  expect(app.texts("id:ac-empty-preview-empty")).toEqual(["暂无可预览内容"]);
  expect(app.texts("id:ac-empty-view-item-preview")[0]).toContain("预览");
  expect(app.texts("id:ac-empty-view-item-code")[0]).toContain("代码");
  expect(app.shows("id:ac-empty-version")).toBe(false);
  expect(app.shows("id:ac-empty-copy")).toBe(false);
  expect(app.shows("id:ac-empty-download")).toBe(false);
  expect(app.shows("id:ac-empty-close")).toBe(false);
  expect(app.shows("id:ac-empty-fullscreen")).toBe(true);
  expect(app.shows("id:ac-empty-viewport")).toBe(true);

  // Controlled fixture starts in code view on version c1.
  expect(b(app.layout("id:ac-ctl"))).toEqual([16, 1980, 640, 372]);
  expect(b(app.layout("id:ac-ctl-code"))).toEqual([33, 2107, 606, 89]);
  expect(app.texts("id:ac-ctl-version-label")).toEqual(["c1 · 09:00"]);
  expect(app.texts("id:ac-ctl-subtitle")).toEqual(["Controlled first version"]);
  expect(app.shows("id:ac-ctl-preview")).toBe(false);
});

test("artifact canvas interactions: viewport, view modes, outline hover, copy/download, fullscreen, close, versions and controlled", async () => {
  const app = await open("./entries/artifact-canvas.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2800,
    platform: "linux",
  });
  await app.waitFor("id:ac-main-toolbar", { timeout: 3000 });
  await app.wait(250);

  // Mobile preview frame.
  await app.press("id:ac-main-viewport-item-mobile");
  await app.waitUntil(() => app.shows("id:ac-main-preview-mobile"), { timeout: 3000 });
  await app.wait(150);
  expect(b(app.layout("id:ac-main-preview"))).toEqual([33, 179, 686, 152]);
  expect(b(app.layout("id:ac-main-preview-mobile"))).toEqual([181, 179, 390, 152]);
  expect(b(app.layout("id:ac-main-preview-mobile-header"))).toEqual([182, 180, 388, 37]);
  expect(app.texts("id:ac-main-preview-mobile-width")).toEqual(["390px"]);
  expect(app.texts("id:ac-main-preview-mobile-os")).toEqual(["iOS"]);
  expect(b(app.layout("id:ac-main-preview-mobile-pill"))).toEqual([355, 195, 56, 6]);
  expect(b(app.layout("id:ac-main-preview-mobile-body"))).toEqual([182, 217, 388, 113]);
  const mobileStyle = app.viewStyle("id:ac-main-preview-mobile")!;
  expect(mobileStyle.backgroundColor).toBe("#ffffffff");
  expect(mobileStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(mobileStyle.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  expect(mobileStyle.boxShadow).toBeTruthy();
  const mobileHeader = app.viewStyle("id:ac-main-preview-mobile-header")!;
  expect(mobileHeader.backgroundColor).toBe("#fafafaff");
  expect(mobileHeader.borderWidths).toEqual([0, 0, 1, 0]);
  expect(mobileHeader.borderColors![2]).toBe("#09090b0e");
  expect(app.texts("id:ac-main-log")).toEqual(["none|0|none|none|none|mobile|none"]);

  // Code view swaps in ToneCodeBlock (viewport control hidden).
  await app.press("id:ac-main-view-item-code");
  await app.waitUntil(() => app.shows("id:ac-main-code"), { timeout: 3000 });
  await app.wait(150);
  expect(app.shows("id:ac-main-preview")).toBe(false);
  expect(b(app.layout("id:ac-main-code"))).toEqual([33, 143, 686, 243]);
  const codeText = app.texts("id:ac-main-code").join("|");
  expect(codeText).toContain("sync-status-card.tsx");
  expect(codeText).toContain("Sync P95: 37 ms");
  expect(app.texts("id:ac-main-log")).toEqual(["none|0|none|none|code|mobile|none"]);

  // Diff view swaps in ToneDiffViewer.
  await app.press("id:ac-main-view-item-diff");
  await app.waitUntil(() => app.shows("id:ac-main-diff"), { timeout: 3000 });
  await app.wait(150);
  expect(app.shows("id:ac-main-code")).toBe(false);
  expect(b(app.layout("id:ac-main-diff"))).toEqual([33, 143, 686, 244]);
  const diffText = app.texts("id:ac-main-diff").join("|");
  expect(diffText).toContain("@@ -1,3 +1,6 @@");
  expect(diffText).toContain("Sync P95: 84 ms");
  expect(app.texts("id:ac-main-log")).toEqual(["none|0|none|none|diff|mobile|none"]);

  // Outline view: indented rows, hover fill and selection callback.
  await app.press("id:ac-main-view-item-outline");
  await app.waitUntil(() => app.shows("id:ac-main-outline"), { timeout: 3000 });
  await app.wait(150);
  expect(b(app.layout("id:ac-main-outline"))).toEqual([33, 143, 686, 133]);
  expect(b(app.layout("id:ac-main-outline-list"))).toEqual([42, 152, 668, 115]);
  expect(b(app.layout("id:ac-main-outline-o1"))).toEqual([42, 152, 668, 37]);
  expect(b(app.layout("id:ac-main-outline-o2"))).toEqual([42, 191, 668, 37]);
  expect(b(app.layout("id:ac-main-outline-o3"))).toEqual([42, 230, 668, 37]);
  expect(b(app.layout("id:ac-main-outline-o1-label"))).toEqual([52, 160, 108, 21]);
  expect(b(app.layout("id:ac-main-outline-o2-label"))).toEqual([68, 199, 124, 21]);
  expect(b(app.layout("id:ac-main-outline-o1-meta"))).toEqual([685, 161, 15, 19]);
  expect(app.texts("id:ac-main-outline-o1")).toEqual(["SyncStatusCardL1"]);
  expect(app.texts("id:ac-main-outline-o2-label")).toEqual(["Header & readout"]);
  expect(app.texts("id:ac-main-outline-o2-meta")).toEqual(["L4"]);
  expect(app.accessibility("id:ac-main-outline-o2")!.label).toBe("Header & readout L4");
  expect(spa(app, "ac-main-outline-o1-label")).toEqual(["#09090bff", 14, 600, 21, 0]);
  expect(spa(app, "ac-main-outline-o2-label")).toEqual(["#323236ff", 14, 400, 21, 0]);
  expect(spa(app, "ac-main-outline-o1-meta")).toEqual(["#64646bff", 13, 400, 19.5, 0]);
  expect(app.viewStyle("id:ac-main-outline-o1")!.cornerRadii).toEqual([10, 10, 10, 10]);
  await app.hover("id:ac-main-outline-o2");
  await app.waitUntil(() => app.viewStyle("id:ac-main-outline-o2")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  await app.press("id:ac-main-outline-o2");
  await app.waitUntil(() => app.texts("id:ac-main-log")[0] === "none|0|o2|none|outline|mobile|none", {
    timeout: 2000,
  });

  // Back to preview; copy label flips, download callback receives code + filename.
  await app.press("id:ac-main-view-item-preview");
  await app.waitUntil(() => app.shows("id:ac-main-preview"), { timeout: 3000 });
  await app.wait(150);
  await app.press("id:ac-main-copy");
  await app.waitUntil(() => app.texts("id:ac-main-copy")[0] === "Copied", { timeout: 2000 });
  await app.press("id:ac-main-download");
  await app.waitUntil(
    () => app.texts("id:ac-main-log")[0] === "sync-status-card.tsx:183|0|o2|none|preview|mobile|none",
    { timeout: 2000 },
  );

  // Fullscreen toggles an Overlay inset-16 card with shadowLg; Escape not required.
  await app.press("id:ac-main-fullscreen");
  await app.waitUntil(() => app.shows("id:ac-main-fullscreen-layer"), { timeout: 2000 });
  await app.wait(150);
  expect(b(app.layout("id:ac-main-fullscreen-layer"))).toEqual([16, 16, 868, 2768]);
  expect(b(app.layout("id:ac-main"))).toEqual([16, 16, 868, 2768]);
  expect(app.accessibility("id:ac-main-fullscreen")!.label).toBe("Exit fullscreen");
  expect(app.texts("id:ac-main-log")).toEqual(["sync-status-card.tsx:183|0|o2|none|preview|mobile|true"]);
  await app.press("id:ac-main-fullscreen");
  await app.waitUntil(() => !app.shows("id:ac-main-fullscreen-layer"), { timeout: 2000 });
  await app.wait(150);
  expect(b(app.layout("id:ac-main"))).toEqual([16, 16, 720, 408]);
  expect(app.accessibility("id:ac-main-fullscreen")!.label).toBe("Enter fullscreen");
  expect(app.texts("id:ac-main-log")).toEqual(["sync-status-card.tsx:183|0|o2|none|preview|mobile|false"]);

  // Close button increments callback.
  await app.press("id:ac-main-close");
  await app.waitUntil(
    () => app.texts("id:ac-main-log")[0] === "sync-status-card.tsx:183|1|o2|none|preview|mobile|false",
    { timeout: 2000 },
  );

  // Version picker switches to v1: subtitle, availability (no diff), callback log.
  await app.press("id:ac-main-version-trigger");
  await app.waitFor("role:option[v1 · 14:06]", { timeout: 3000 });
  await app.press("role:option[v1 · 14:06]");
  await app.waitUntil(() => app.texts("id:ac-main-subtitle")[0] === "Initial sync readout card", {
    timeout: 3000,
  });
  await app.wait(150);
  expect(app.texts("id:ac-main-version-label")).toEqual(["v1 · 14:06"]);
  expect(app.shows("id:ac-main-view-item-diff")).toBe(false);
  expect(app.shows("id:ac-main-view-item-outline")).toBe(true);
  expect(app.shows("id:ac-main-preview")).toBe(true);
  expect(app.texts("id:ac-main-log")).toEqual(["sync-status-card.tsx:183|1|o2|v1|preview|mobile|false"]);

  // zh version switch falls back to code mode when the chosen version has only code.
  await app.press("id:ac-zh-version-trigger");
  await app.waitFor("role:option[v1 · 14:06]", { timeout: 3000 });
  await app.press("role:option[v1 · 14:06]");
  await app.waitUntil(() => app.texts("id:ac-zh-subtitle")[0] === "初始同步读数卡", { timeout: 3000 });
  await app.wait(150);
  expect(app.shows("id:ac-zh-code")).toBe(true);
  expect(app.shows("id:ac-zh-outline")).toBe(false);
  expect(app.texts("id:ac-zh-code").join("|")).toContain("sync-v1.tsx");
  expect(app.texts("id:ac-zh-code").join("|")).toContain("export const v = 1;");
  expect(b(app.layout("id:ac-zh"))).toEqual([16, 1247, 640, 330]);

  // Controlled fixture: segment press does not switch while parent holds code; external signals drive it.
  await app.press("id:ac-ctl-view-item-preview");
  await app.wait(150);
  expect(app.shows("id:ac-ctl-code")).toBe(true);
  expect(app.shows("id:ac-ctl-preview")).toBe(false);
  await app.press("id:ac-ctl-set-preview");
  await app.waitUntil(() => app.shows("id:ac-ctl-preview"), { timeout: 2000 });
  await app.wait(150);
  expect(app.shows("id:ac-ctl-code")).toBe(false);
  expect(b(app.layout("id:ac-ctl-preview-mobile"))).toEqual([141, 2099, 390, 152]);
  expect(b(app.layout("id:ac-ctl-preview"))).toEqual([33, 2099, 606, 152]);
  await app.press("id:ac-ctl-set-desktop");
  await app.waitUntil(() => app.shows("id:ac-ctl-preview-desktop"), { timeout: 2000 });
  await app.wait(150);
  expect(b(app.layout("id:ac-ctl-preview-desktop"))).toEqual([33, 2099, 606, 115]);
  expect(app.shows("id:ac-ctl-preview-mobile")).toBe(false);
  await app.press("id:ac-ctl-set-v2");
  await app.waitUntil(() => app.texts("id:ac-ctl-subtitle")[0] === "Controlled second version", {
    timeout: 2000,
  });
  await app.wait(150);
  expect(app.texts("id:ac-ctl-version-label")).toEqual(["c2 · 09:30"]);
  await app.press("id:ac-ctl-toggle-full");
  await app.waitUntil(() => app.shows("id:ac-ctl-fullscreen-layer"), { timeout: 2000 });
  await app.wait(150);
  expect(b(app.layout("id:ac-ctl-fullscreen-layer"))).toEqual([16, 16, 868, 2768]);
  expect(b(app.layout("id:ac-ctl"))).toEqual([16, 16, 868, 2768]);
  expect(app.accessibility("id:ac-ctl-fullscreen")!.label).toBe("Exit fullscreen");
  await app.press("id:ac-ctl-fullscreen");
  await app.waitUntil(() => !app.shows("id:ac-ctl-fullscreen-layer"), { timeout: 2000 });
  await app.wait(150);
  expect(b(app.layout("id:ac-ctl"))).toEqual([16, 1936, 640, 408]);
});

test("artifact canvas dark theme: card paper, toolbar, recessed body, mobile frame, outline tokens and hover", async () => {
  const app = await open("./entries/artifact-canvas.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 2800,
    platform: "linux",
  });
  await app.waitFor("id:ac-main-toolbar", { timeout: 3000 });
  await app.wait(300);

  const rootStyle = app.viewStyle("id:ac-main")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(rootStyle.boxShadow).toBeTruthy();
  const toolbarOuter = app.viewStyle("id:ac-main-toolbar-outer")!;
  expect(typeof toolbarOuter.backgroundColor).toBe("string");
  expect(toolbarOuter.backgroundColor).toBeTruthy();
  expect(toolbarOuter.backgroundColor).not.toBe("#fafafaff");
  expect(toolbarOuter.borderColors![2]).toBe("#262629ff");
  expect(app.viewStyle("id:ac-main-body")!.backgroundColor).toBe("#0f0f10ff");
  expect(spa(app, "ac-main-title")![0]).toBe("#fafafaff");
  expect(spa(app, "ac-main-subtitle")![0]).toBe("#b4b4baff");

  await app.press("id:ac-main-viewport-item-mobile");
  await app.waitUntil(() => app.shows("id:ac-main-preview-mobile"), { timeout: 3000 });
  await app.wait(150);
  const mobileStyle = app.viewStyle("id:ac-main-preview-mobile")!;
  expect(mobileStyle.backgroundColor).toBe("#171719ff");
  expect(mobileStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(mobileStyle.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(mobileStyle.boxShadow).toBeTruthy();
  const mobileHeader = app.viewStyle("id:ac-main-preview-mobile-header")!;
  expect(typeof mobileHeader.backgroundColor).toBe("string");
  expect(mobileHeader.backgroundColor).toBeTruthy();
  expect(mobileHeader.backgroundColor).not.toBe("#fafafaff");
  expect(mobileHeader.borderColors![2]).toBe("#ffffff0f");
  expect(app.viewStyle("id:ac-main-preview-mobile-pill")!.backgroundColor).toBe("#3f3f44ff");
  expect(spa(app, "ac-main-preview-mobile-width")).toEqual(["#94949bff", 13, 400, 19.5, 0]);

  await app.press("id:ac-main-view-item-outline");
  await app.waitUntil(() => app.shows("id:ac-main-outline"), { timeout: 3000 });
  await app.wait(150);
  const outlineStyle = app.viewStyle("id:ac-main-outline")!;
  expect(outlineStyle.backgroundColor).toBe("#171719ff");
  expect(outlineStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(spa(app, "ac-main-outline-o1-label")![0]).toBe("#fafafaff");
  expect(spa(app, "ac-main-outline-o2-label")![0]).toBe("#d4d4d8ff");
  expect(spa(app, "ac-main-outline-o1-meta")![0]).toBe("#94949bff");
  await app.hover("id:ac-main-outline-o2");
  await app.waitUntil(() => app.viewStyle("id:ac-main-outline-o2")?.backgroundColor === "#ffffff11", {
    timeout: 2000,
  });
  expect(app.viewStyle("id:ac-main-outline-o2")!.backgroundColor).toBe("#ffffff11");
});
