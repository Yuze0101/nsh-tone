/**
 * Artifact canvas look: Tone UI's split/dockable AI artifact collaboration
 * canvas (`.tone-card` paper with a subtle toolbar, optional streaming
 * shimmer bar and a recessed scrollable body that swaps between preview,
 * code, diff and outline views for one or more artifact versions).
 *
 * Root: `card` fill, 1pt `tone-border`, `radii.lg` (16) continuous corners,
 * `shadowCard`, clipping overflow; fullscreen becomes an absolute inset-16
 * overlay at z-index 50 with `shadowLg`.
 * Toolbar: subtle fill with 1pt `tone-border` bottom rule; wrapped
 * space-between row (8pt gaps, 14×10pt padding) with a left column (14pt
 * semibold tabular heading, optional neutral `ToneBadge`, optional streaming
 * spinner + label, optional 14pt muted summary) and a wrapped right group
 * (sm version `ToneSelect`, sm view-mode and viewport `ToneSegmentedControl`s,
 * and a subtle-ruled utility group with ghost copy/download/fullscreen/close
 * buttons).
 * Streaming bar: 2pt `tone-accent-soft` track with a pulsing half-width
 * `tone-accent` segment.
 * Body: `recessed` fill, 260pt floor, 16pt padding. Preview: desktop card
 * (`surface`, 1pt `tone-border`, `radii.xl` (22), 16pt padding, `shadowXs`)
 * or mobile 390pt card (`surface`, 1pt `tone-border-strong`, `radii.xl`,
 * `shadowMd`) with a 390px/iOS header (pill 56×6) and 16pt body. Outline:
 * `surface` panel (1pt `tone-border`, `radii.xl`, 8pt padding) with 2pt-gap
 * rows (10×8pt padding, `radii.md` 10, indented 16pt per level, `hover` fill,
 * focus ring, 44pt touch min height), 14pt labels (level 1 semibold ink,
 * deeper secondary) and mono 13pt faint meta.
 */
import type { JSX, TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";
import type { ToneDiffHunk } from "./diff-viewer";
import type { ToneIconName } from "../icons";

export type ToneArtifactViewMode = "preview" | "code" | "diff" | "outline";
export type ToneArtifactViewport = "desktop" | "mobile";
export type ToneArtifactCodeLanguage =
  | "tsx"
  | "ts"
  | "jsx"
  | "js"
  | "css"
  | "bash"
  | "sh"
  | "json"
  | "text";

export interface ToneArtifactOutlineItem {
  id: string;
  label: string;
  level?: 1 | 2 | 3;
  meta?: string;
}

export interface ToneArtifactVersion {
  id: string;
  label: string;
  timestamp?: string;
  summary?: string;
  preview?: JSX.Element;
  code?: string;
  language?: string;
  filename?: string;
  hunks?: ReadonlyArray<ToneDiffHunk>;
  outline?: ReadonlyArray<ToneArtifactOutlineItem>;
}

export interface ToneArtifactCanvasCopy {
  preview: string;
  code: string;
  diff: string;
  outline: string;
  selectVersion: string;
  viewModeAria: string;
  viewportAria: string;
  desktop: string;
  mobile: string;
  copy: string;
  copied: string;
  download: string;
  downloadAria: string;
  fullscreen: string;
  exitFullscreen: string;
  enterFullscreenAria: string;
  exitFullscreenAria: string;
  close: string;
  closeAria: string;
  streaming: string;
  noPreview: string;
}

export interface ArtifactCanvasFallback {
  preview?: JSX.Element;
  code?: string;
  language?: string;
  filename?: string;
  hunks?: ReadonlyArray<ToneDiffHunk>;
  outline?: ReadonlyArray<ToneArtifactOutlineItem>;
}

export interface ArtifactCanvasEffective {
  preview?: JSX.Element;
  code?: string;
  language?: string;
  filename: string;
  hunks?: ReadonlyArray<ToneDiffHunk>;
  outline?: ReadonlyArray<ToneArtifactOutlineItem>;
}

export interface ToneArtifactModeOption {
  value: ToneArtifactViewMode;
  label: string;
  icon: ToneIconName;
}

export interface ToneArtifactViewportOption {
  value: ToneArtifactViewport;
  label: string;
  icon: ToneIconName;
}

export interface ToneArtifactVersionOption {
  value: string;
  label: string;
}

export interface ArtifactCanvasLookOptions {
  style?: Live<ViewStyle | undefined>;
}

/** Toolbar horizontal padding (Tone `px-3 sm:px-3.5`, fixed at 14). */
export const ARTIFACT_TOOLBAR_PAD_X = 14;
/** Toolbar vertical padding (`py-2.5`). */
export const ARTIFACT_TOOLBAR_PAD_Y = 10;
/** Toolbar row / group gaps (`gap-2`). */
export const ARTIFACT_TOOLBAR_GAP = 8;
/** Gap inside the title row (`gap-2`). */
export const ARTIFACT_TITLE_GAP = 8;
/** Streaming spinner + label gap (`gap-1.5`). */
export const ARTIFACT_STREAM_GAP = 6;
/** Streaming spinner size (`h-3 w-3`). */
export const ARTIFACT_STREAM_ICON_SIZE = 12;
/** Streaming shimmer bar height (`h-[2px]`). */
export const ARTIFACT_STREAM_BAR_HEIGHT = 2;
/** Body padding (`p-4`). */
export const ARTIFACT_BODY_PAD = 16;
/** Body minimum height (`min-h-[260px]`). */
export const ARTIFACT_BODY_MIN_HEIGHT = 260;
/** Preview card padding (`p-4`). */
export const ARTIFACT_PREVIEW_PAD = 16;
/** Mobile preview max width (`max-w-[390px]`). */
export const ARTIFACT_MOBILE_MAX_WIDTH = 390;
/** Mobile preview header horizontal padding (`px-4`). */
export const ARTIFACT_MOBILE_HEADER_PAD_X = 16;
/** Mobile preview header vertical padding (`py-2`). */
export const ARTIFACT_MOBILE_HEADER_PAD_Y = 8;
/** Mobile preview grabber pill width (`w-14`). */
export const ARTIFACT_MOBILE_PILL_WIDTH = 56;
/** Mobile preview grabber pill height (`h-1.5`). */
export const ARTIFACT_MOBILE_PILL_HEIGHT = 6;
/** Empty preview vertical padding (`py-8`). */
export const ARTIFACT_EMPTY_PAD_Y = 32;
/** Utility toolbar glyph size (`size={14}`). */
export const ARTIFACT_UTILITY_ICON_SIZE = 14;
/** Utility toolbar button size (`h-7 w-7`). */
export const ARTIFACT_UTILITY_BUTTON_SIZE = 28;
/** Utility toolbar button radius (`rounded-md`). */
export const ARTIFACT_UTILITY_RADIUS = 10;
/** Utility toolbar button touch size (`h-11 w-11`). */
export const ARTIFACT_UTILITY_TOUCH_SIZE = 44;
/** Utility toolbar button gap (`gap-1`). */
export const ARTIFACT_UTILITY_GAP = 4;
/** Start padding after the utility group's start rule (`ps-1.5`). */
export const ARTIFACT_UTILITY_GROUP_PAD_START = 6;
/** Outline panel padding (`p-2`). */
export const ARTIFACT_OUTLINE_PAD = 8;
/** Outline row gap (`space-y-0.5`). */
export const ARTIFACT_OUTLINE_GAP = 2;
/** Outline row horizontal padding (`px-2.5`). */
export const ARTIFACT_OUTLINE_ROW_PAD_X = 10;
/** Outline row vertical padding (`py-2`). */
export const ARTIFACT_OUTLINE_ROW_PAD_Y = 8;
/** Outline row inner gap (`gap-2`). */
export const ARTIFACT_OUTLINE_ROW_GAP = 8;
/** Outline row radius (`rounded-md`). */
export const ARTIFACT_OUTLINE_RADIUS = 10;
/** Outline indentation per level (`(level - 1) * 16`). */
export const ARTIFACT_OUTLINE_INDENT_STEP = 16;
/** Outline start padding before indentation (`10 + indent`). */
export const ARTIFACT_OUTLINE_BASE_PAD_START = 10;
/** Outline row touch min height (`min-h-[44px]`). */
export const ARTIFACT_OUTLINE_TOUCH_MIN_HEIGHT = 44;
/** Fullscreen overlay inset (`inset-4`). */
export const ARTIFACT_FULLSCREEN_INSET = 16;
/** Fullscreen overlay z-index (`--tone-z-modal`). */
export const ARTIFACT_FULLSCREEN_Z_INDEX = 50;
/** Streaming shimmer segment width ratio (`w-1/2`). */
export const ARTIFACT_STREAM_SEGMENT_RATIO = 0.5;
/** Subtitle top margin (`mt-0.5`). */
export const ARTIFACT_SUBTITLE_GAP = 2;

const ARTIFACT_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const ARTIFACT_CODE_LANGUAGES: ReadonlyArray<ToneArtifactCodeLanguage> = [
  "tsx",
  "ts",
  "jsx",
  "js",
  "css",
  "bash",
  "sh",
  "json",
  "text",
];

/** Localized copy: `zh*` → Chinese, otherwise English. */
export function resolveArtifactCanvasCopy(locale?: string): ToneArtifactCanvasCopy {
  if (isChineseLocale(locale)) {
    return {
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
    };
  }
  return {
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
  };
}

/** Initial active version id: explicit default, else the last version, else empty. */
export function resolveArtifactInitialVersionId(
  versions: ReadonlyArray<ToneArtifactVersion> | undefined,
  defaultVersionId?: string,
): string {
  if (defaultVersionId !== undefined) return defaultVersionId;
  if (!versions || versions.length === 0) return "";
  return versions[versions.length - 1]?.id ?? "";
}

/** Active version: by id (falling back to the last version); `null` when no versions exist. */
export function resolveArtifactActiveVersion(
  versions: ReadonlyArray<ToneArtifactVersion> | undefined,
  activeId: string,
): ToneArtifactVersion | null {
  if (!versions || versions.length === 0) return null;
  return versions.find((v) => v.id === activeId) ?? versions[versions.length - 1] ?? null;
}

/** Merge version content over top-level fallbacks; filename defaults to `${title}.txt`. */
export function resolveArtifactEffective(
  version: ToneArtifactVersion | null,
  fallback: ArtifactCanvasFallback,
  title: string,
): ArtifactCanvasEffective {
  return {
    preview: version?.preview ?? fallback.preview,
    code: version?.code ?? fallback.code,
    language: version?.language ?? fallback.language,
    filename: version?.filename ?? fallback.filename ?? `${title}.txt`,
    hunks: version?.hunks ?? fallback.hunks,
    outline: version?.outline ?? fallback.outline,
  };
}

/** Available view modes in order (preview, code, diff, outline); empty content falls back to preview + code. */
export function artifactAvailableModes(effective: ArtifactCanvasEffective): ToneArtifactViewMode[] {
  const modes: ToneArtifactViewMode[] = [];
  if (effective.preview !== undefined) modes.push("preview");
  if (effective.code !== undefined) modes.push("code");
  if (effective.hunks && effective.hunks.length > 0) modes.push("diff");
  if (effective.outline && effective.outline.length > 0) modes.push("outline");
  return modes.length > 0 ? modes : ["preview", "code"];
}

/** Active view mode: the requested one when available, else the first available mode. */
export function resolveArtifactViewMode(
  requested: ToneArtifactViewMode,
  available: ReadonlyArray<ToneArtifactViewMode>,
): ToneArtifactViewMode {
  return available.includes(requested) ? requested : (available[0] ?? "preview");
}

/** Version picker options: `label · timestamp` when a timestamp exists. */
export function resolveArtifactVersionOptions(
  versions: ReadonlyArray<ToneArtifactVersion> | undefined,
): ToneArtifactVersionOption[] {
  return (versions ?? []).map((v) => ({
    value: v.id,
    label: v.timestamp ? `${v.label} · ${v.timestamp}` : v.label,
  }));
}

/** Normalize a language label to the Tone code-block set (unknown → `text`). */
export function resolveArtifactCodeLanguage(lang?: string): ToneArtifactCodeLanguage {
  if (!lang) return "text";
  const normalized = lang.toLowerCase();
  if (normalized === "typescript") return "ts";
  if (normalized === "javascript") return "js";
  if (normalized === "shell") return "sh";
  return (ARTIFACT_CODE_LANGUAGES as ReadonlyArray<string>).includes(normalized)
    ? (normalized as ToneArtifactCodeLanguage)
    : "text";
}

/** Segmented view-mode options with localized labels and bundled icon names. */
export function resolveArtifactModeOptions(
  available: ReadonlyArray<ToneArtifactViewMode>,
  locale?: string,
): ToneArtifactModeOption[] {
  const copy = resolveArtifactCanvasCopy(locale);
  return available.map((m) => ({
    value: m,
    label:
      m === "preview"
        ? copy.preview
        : m === "code"
          ? copy.code
          : m === "diff"
            ? copy.diff
            : copy.outline,
    icon: m === "preview" ? "eye" : m === "code" ? "code-2" : m === "diff" ? "file-diff" : "list-tree",
  }));
}

/** Segmented viewport options (desktop / mobile). */
export function resolveArtifactViewportOptions(locale?: string): ToneArtifactViewportOption[] {
  const copy = resolveArtifactCanvasCopy(locale);
  return [
    { value: "desktop", label: copy.desktop, icon: "monitor" },
    { value: "mobile", label: copy.mobile, icon: "smartphone" },
  ];
}

/** Outline row start padding: `10 + (level - 1) * 16`. */
export function artifactOutlineIndent(level?: 1 | 2 | 3): number {
  return ((level ?? 1) - 1) * ARTIFACT_OUTLINE_INDENT_STEP;
}

/** Accessible label for an outline row: label plus optional meta. */
export function artifactOutlineAriaLabel(item: ToneArtifactOutlineItem): string {
  return item.meta ? `${item.label} ${item.meta}` : item.label;
}

/** Reactive artifact canvas look. */
export function artifactCanvasLook(options: ArtifactCanvasLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const extra = () => read(options.style) ?? {};
  const micro = TONE_DURATIONS.micro ?? 110;
  const sm = () => m().text.sm ?? 13;
  const caption = () => m().text.caption ?? 14;
  const smLine = () => sm() * 1.5;
  const captionLine = () => Math.round(caption() * 1.5);
  const radii = () => m().radii;

  return {
    /** `.tone-card` paper; fullscreen turns it into an absolute inset-16 overlay with `shadowLg`. */
    rootStyle(fullscreen: boolean): ViewStyle {
      const finishes = toneFinishes();
      return {
        width: "100%",
        flexDirection: "column",
        minWidth: 0,
        borderRadius: radii().lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-card"),
        boxShadow: fullscreen ? finishes.elevation.shadowLg : finishes.elevation.shadowCard,
        overflow: "hidden",
        ...(fullscreen ? { height: "100%" } : {}),
        ...extra(),
      };
    },
    /** `Overlay` layer hosting the fullscreen card: inset 16pt on every edge above the root view. */
    get fullscreenOverlayStyle(): ViewStyle {
      return {
        left: ARTIFACT_FULLSCREEN_INSET,
        right: ARTIFACT_FULLSCREEN_INSET,
        top: ARTIFACT_FULLSCREEN_INSET,
        bottom: ARTIFACT_FULLSCREEN_INSET,
        zIndex: ARTIFACT_FULLSCREEN_Z_INDEX,
      };
    },
    get toolbarOuterStyle(): ViewStyle {
      return {
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
      };
    },
    get toolbarStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: ARTIFACT_TOOLBAR_GAP,
        paddingHorizontal: ARTIFACT_TOOLBAR_PAD_X,
        paddingVertical: ARTIFACT_TOOLBAR_PAD_Y,
      };
    },
    get toolbarLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: ARTIFACT_TOOLBAR_GAP,
        maxWidth: "100%",
        minWidth: 0,
        flexShrink: 1,
      };
    },
    get toolbarLeftInnerStyle(): ViewStyle {
      return { flexShrink: 1, minWidth: 0 };
    },
    get titleRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: ARTIFACT_TITLE_GAP,
        minWidth: 0,
      };
    },
    get titleStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        letterSpacing: -0.015 * caption(),
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get streamingWrapStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: ARTIFACT_STREAM_GAP,
        flexShrink: 0,
      };
    },
    get streamingLabelStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
      };
    },
    get subtitleStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        marginTop: ARTIFACT_SUBTITLE_GAP,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get toolbarRightStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: ARTIFACT_TOOLBAR_GAP,
        maxWidth: "100%",
        minWidth: 0,
        justifyContent: "flex-end",
      };
    },
    get versionSelectStyle(): ViewStyle {
      return { minWidth: 104, maxWidth: "100%", flexGrow: 0, flexShrink: 1 };
    },
    get utilityGroupStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: ARTIFACT_UTILITY_GAP,
        borderLeftWidth: 1,
        borderLeftColor: toneColor("tone-border-subtle"),
        paddingLeft: ARTIFACT_UTILITY_GROUP_PAD_START,
      };
    },
    get streamBarStyle(): ViewStyle {
      return {
        width: "100%",
        height: ARTIFACT_STREAM_BAR_HEIGHT,
        overflow: "hidden",
        backgroundColor: toneColor("tone-accent-soft"),
      };
    },
    get streamBarFillStyle(): ViewStyle {
      return {
        height: "100%",
        width: `${Math.round(ARTIFACT_STREAM_SEGMENT_RATIO * 100)}%`,
        backgroundColor: toneColor("tone-accent"),
      };
    },
    get bodyScrollStyle(): ViewStyle {
      return {
        flexGrow: 1,
        minHeight: ARTIFACT_BODY_MIN_HEIGHT,
        backgroundColor: toneColor("tone-bg-recessed"),
      };
    },
    get bodyContentStyle(): ViewStyle {
      return {
        padding: ARTIFACT_BODY_PAD,
        flexDirection: "column",
        minWidth: 0,
      };
    },
    previewWrapStyle(viewport: ToneArtifactViewport): ViewStyle {
      return {
        width: "100%",
        alignItems: viewport === "mobile" ? "center" : "stretch",
      };
    },
    previewCardStyle(viewport: ToneArtifactViewport): ViewStyle {
      const finishes = toneFinishes();
      if (viewport === "mobile") {
        return {
          width: "100%",
          maxWidth: ARTIFACT_MOBILE_MAX_WIDTH,
          borderRadius: radii().xl,
          borderWidth: 1,
          borderColor: toneColor("tone-border-strong"),
          backgroundColor: toneColor("tone-bg-surface"),
          boxShadow: finishes.elevation.shadowMd,
          overflow: "hidden",
        };
      }
      return {
        width: "100%",
        borderRadius: radii().xl,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        padding: ARTIFACT_PREVIEW_PAD,
        boxShadow: finishes.elevation.shadowXs,
      };
    },
    get previewEmptyStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
        paddingVertical: ARTIFACT_EMPTY_PAD_Y,
      };
    },
    get mobileHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: ARTIFACT_MOBILE_HEADER_PAD_X,
        paddingVertical: ARTIFACT_MOBILE_HEADER_PAD_Y,
      };
    },
    get mobileMonoStyle(): TextStyle {
      return {
        fontFamily: ARTIFACT_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-faint"),
      };
    },
    get mobilePillStyle(): ViewStyle {
      return {
        width: ARTIFACT_MOBILE_PILL_WIDTH,
        height: ARTIFACT_MOBILE_PILL_HEIGHT,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-border-strong"),
      };
    },
    get mobileBodyStyle(): ViewStyle {
      return { padding: ARTIFACT_BODY_PAD };
    },
    get outlinePanelStyle(): ViewStyle {
      return {
        borderRadius: radii().xl,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        padding: ARTIFACT_OUTLINE_PAD,
      };
    },
    get outlineListStyle(): ViewStyle {
      return { flexDirection: "column", gap: ARTIFACT_OUTLINE_GAP };
    },
    outlineRowStyle(hovered: boolean, level?: 1 | 2 | 3): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: ARTIFACT_OUTLINE_ROW_GAP,
        borderRadius: radii().md,
        paddingLeft: ARTIFACT_OUTLINE_BASE_PAD_START + artifactOutlineIndent(level),
        paddingRight: ARTIFACT_OUTLINE_ROW_PAD_X,
        paddingVertical: ARTIFACT_OUTLINE_ROW_PAD_Y,
        minHeight: axis.pointer ? undefined : ARTIFACT_OUTLINE_TOUCH_MIN_HEIGHT,
        backgroundColor: hovered ? toneColor("tone-bg-hover") : toneColor("transparent"),
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get outlineRowFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    outlineLabelStyle(level?: 1 | 2 | 3): TextStyle {
      const top = (level ?? 1) === 1;
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: top ? 600 : 400,
        color: toneColor(top ? "tone-ink" : "tone-ink-secondary"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get outlineMetaStyle(): TextStyle {
      return {
        fontFamily: ARTIFACT_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-faint"),
        flexShrink: 0,
      };
    },
    get ink(): string {
      return toneColor("tone-ink");
    },
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
    get faintInk(): string {
      return toneColor("tone-ink-faint");
    },
  };
}
