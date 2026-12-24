/**
 * File dropzone looks: Tone's dashed drop surface (1.5pt `tone-border-strong`
 * edge, 22pt xl radius, `tone-bg-card` fill, 20/16pt padding, centered
 * 36pt upload badge, 14pt/500 title, 13pt hint; dragging swaps to the
 * `tone-control-accent` edge + `tone-accent-soft` fill and scales 1.01,
 * invalid draws the `tone-danger` edge; disabled dims to 45%), the inline
 * danger alert row, and the upload queue cards (16pt radius, surface fill,
 * 1pt border, preview/kind/status badge, name + tabular meta, progress
 * rail, error line, 21pt action buttons). Every colour is a `tone-*` token.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export interface FileDropzoneLookOptions {
  dragging?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Extra style on the drop surface. */
  style?: Live<ViewStyle | undefined>;
}

type DropFileKind =
  | "react"
  | "typescript"
  | "javascript"
  | "style"
  | "json"
  | "markup"
  | "markdown"
  | "config"
  | "shell"
  | "code"
  | "data"
  | "image"
  | "archive"
  | "pdf"
  | "lock"
  | "generic";

const FILE_KIND_TOKENS: Record<DropFileKind, string> = {
  react: "tone-info-ink",
  typescript: "tone-info-ink",
  javascript: "tone-warning-ink",
  style: "tone-ai-ink",
  json: "tone-warning-ink",
  markup: "tone-accent-ink",
  markdown: "tone-ink-secondary",
  config: "tone-ink-muted",
  shell: "tone-ink",
  code: "tone-ink-secondary",
  data: "tone-info-ink",
  image: "tone-success-ink",
  archive: "tone-ink-secondary",
  pdf: "tone-danger-ink",
  lock: "tone-ink-muted",
  generic: "tone-ink-muted",
};

/** Classifies a file name the way Tone's `ToneFileIcon` picks its glyph kind. */
export function fileKindOf(fileName: string): DropFileKind {
  const base = (fileName.split("/").pop() ?? fileName).trim().toLowerCase();
  if (
    base.endsWith(".lock") ||
    base === "package-lock.json" ||
    base === "pnpm-lock.yaml" ||
    base === "yarn.lock"
  ) {
    return "lock";
  }
  if (
    base === "dockerfile" ||
    base === "makefile" ||
    base.startsWith(".env") ||
    base.startsWith(".git")
  ) {
    return "config";
  }
  const dot = base.lastIndexOf(".");
  const ext = dot > 0 ? base.slice(dot + 1) : "";
  switch (ext) {
    case "tsx":
    case "jsx":
      return "react";
    case "ts":
    case "mts":
    case "cts":
      return "typescript";
    case "js":
    case "mjs":
    case "cjs":
      return "javascript";
    case "css":
    case "scss":
    case "sass":
    case "less":
    case "wxss":
      return "style";
    case "json":
    case "jsonc":
    case "json5":
      return "json";
    case "html":
    case "htm":
    case "xml":
    case "vue":
    case "svelte":
    case "astro":
      return "markup";
    case "md":
    case "mdx":
    case "txt":
    case "rst":
      return "markdown";
    case "yml":
    case "yaml":
    case "toml":
    case "ini":
    case "conf":
    case "cfg":
      return "config";
    case "sh":
    case "bash":
    case "zsh":
    case "fish":
    case "ps1":
    case "bat":
    case "cmd":
      return "shell";
    case "py":
    case "go":
    case "rs":
    case "swift":
    case "kt":
    case "kts":
    case "dart":
    case "java":
    case "c":
    case "cpp":
    case "h":
    case "hpp":
    case "rb":
    case "php":
    case "ets":
      return "code";
    case "sql":
    case "csv":
    case "tsv":
    case "db":
    case "sqlite":
    case "xlsx":
    case "graphql":
    case "gql":
    case "prisma":
      return "data";
    case "svg":
    case "png":
    case "jpg":
    case "jpeg":
    case "webp":
    case "avif":
    case "gif":
    case "ico":
      return "image";
    case "zip":
    case "tar":
    case "gz":
    case "tgz":
    case "7z":
    case "rar":
    case "dmg":
      return "archive";
    case "pdf":
      return "pdf";
    default:
      return "generic";
  }
}

/** Tone's file-kind ink token for a file name (semantic token per extension). */
export function fileKindTint(fileName: string): string {
  return toneColor(FILE_KIND_TOKENS[fileKindOf(fileName)]);
}

/** Whether a file (by name and MIME type) matches a Tone `accept` rule list. */
export function fileMatchesAccept(name: string, type: string, accept?: string): boolean {
  if (!accept || !accept.trim()) return true;
  const rules = accept
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const lowerName = name.toLowerCase();
  const lowerType = (type || "").toLowerCase();
  return rules.some((rule) => {
    if (rule === "*" || rule === "*/*") return true;
    if (rule.startsWith(".")) return lowerName.endsWith(rule);
    if (rule.endsWith("/*")) return lowerType.startsWith(rule.slice(0, -1));
    return lowerType === rule;
  });
}

/** Tone's `formatMaxBytes`: B, rounded KB, or one-decimal MB. */
export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

/** Localized labels for an `accept` rule list ("Images / PDF" / "图片 / PDF"). */
export function formatAcceptLabel(accept: string, zh: boolean): string {
  return accept
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((rule) => {
      const lower = rule.toLowerCase();
      if (lower === "image/*") return zh ? "图片" : "Images";
      if (lower === "video/*") return zh ? "视频" : "Videos";
      if (lower === "audio/*") return zh ? "音频" : "Audio";
      if (lower === "application/pdf") return "PDF";
      if (lower.startsWith(".")) return lower.slice(1).toUpperCase();
      if (lower.includes("/")) return lower.split("/")[1]?.toUpperCase() || rule.toUpperCase();
      return rule.toUpperCase();
    })
    .join(" / ");
}

export interface DropzoneHintOptions {
  accept?: string;
  maxSizeBytes?: number;
  maxFiles?: number;
  hint?: string;
  zh?: boolean;
}

/** Resolves Tone's hint line: explicit `hint` wins, else accept / size / count parts. */
export function resolveDropzoneHint(options: DropzoneHintOptions = {}): string {
  if (options.hint !== undefined) return options.hint;
  const zh = !!options.zh;
  const parts: string[] = [];
  if (options.accept) parts.push(formatAcceptLabel(options.accept, zh));
  if (options.maxSizeBytes !== undefined) {
    parts.push(zh ? `最大 ${formatFileSize(options.maxSizeBytes)}` : `max ${formatFileSize(options.maxSizeBytes)}`);
  }
  if (options.maxFiles !== undefined) {
    parts.push(zh ? `最多 ${options.maxFiles} 个` : `up to ${options.maxFiles} files`);
  }
  if (parts.length > 0) return parts.join(" · ");
  return zh ? "支持任意格式文件" : "Any file type supported";
}

const MIME_EXTENSIONS: Record<string, string[]> = {
  "image/*": ["png", "jpg", "jpeg", "gif", "webp", "heic", "heif", "svg", "bmp", "tif", "tiff", "avif"],
  "video/*": ["mp4", "mov", "m4v", "webm", "mkv", "avi"],
  "audio/*": ["mp3", "wav", "m4a", "aac", "flac", "ogg", "oga", "opus"],
  "application/pdf": ["pdf"],
  "text/plain": ["txt"],
  "text/csv": ["csv"],
  "text/markdown": ["md", "markdown"],
  "application/json": ["json"],
};

/**
 * Maps a Tone `accept` string to `Picker.pickFiles` filters when every rule
 * translates exactly (extensions or common MIME families); unknown rules
 * return `undefined` so the picker offers any file and validation rejects.
 */
export function pickFiltersForAccept(
  accept: string | undefined,
  zh: boolean
): { name: string; extensions: string[] }[] | undefined {
  if (!accept || !accept.trim()) return undefined;
  const exts: string[] = [];
  for (const raw of accept.split(",")) {
    const rule = raw.trim().toLowerCase();
    if (!rule) continue;
    if (rule === "*" || rule === "*/*") return undefined;
    if (rule.startsWith(".")) {
      exts.push(rule.slice(1));
      continue;
    }
    const mapped = MIME_EXTENSIONS[rule];
    if (!mapped) return undefined;
    exts.push(...mapped);
  }
  if (exts.length === 0) return undefined;
  return [{ name: zh ? "支持的文件" : "Supported files", extensions: [...new Set(exts)] }];
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function fileDropzoneLook(options: FileDropzoneLookOptions = {}) {
  const axis = useLookAxis();
  const dragging = () => !!read(options.dragging);
  const invalid = () => !!read(options.invalid);
  const m = () => axis.metrics();
  const line = (fontSize: number) => round(fontSize * m().leadingBody);

  return {
    get rootStyle(): ViewStyle {
      return { flexDirection: "column", gap: 10, width: "100%", minWidth: 0 };
    },
    get zoneStyle(): ViewStyle {
      const metrics = m();
      const drag = dragging();
      const reduced = axis.motion.state().reduced;
      return {
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingHorizontal: 16,
        paddingVertical: 20,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderRadius: metrics.radii.xl,
        borderCurve: "continuous",
        borderColor: toneColor(
          drag ? "tone-control-accent" : invalid() ? "tone-danger" : "tone-border-strong"
        ),
        backgroundColor: toneColor(drag ? "tone-accent-soft" : "tone-bg-card"),
        scale: drag && !reduced ? 1.01 : 1,
        ...transitionStyle(axis, "border-color, background-color, box-shadow, transform", {
          durationMs: 160,
          easing: "out",
        }),
        ...read(options.style),
      } as ViewStyle;
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get iconBadgeStyle(): ViewStyle {
      const metrics = m();
      return {
        width: 36,
        height: 36,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: metrics.radii.md,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
      };
    },
    get zoneTitleStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.caption,
        fontWeight: metrics.weights.medium,
        lineHeight: line(metrics.text.caption),
        color: toneColor("tone-ink"),
        textAlign: "center",
      };
    },
    get zoneHintStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.sm,
        lineHeight: line(metrics.text.sm),
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
      };
    },
    get errorRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6 };
    },
    get errorTextStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.sm,
        fontWeight: metrics.weights.medium,
        lineHeight: line(metrics.text.sm),
        color: toneColor("tone-danger-ink"),
        flexShrink: 1,
      };
    },
    get listStyle(): ViewStyle {
      return { flexDirection: "column", gap: 6, width: "100%" };
    },
    itemStyle(error = false): ViewStyle {
      const metrics = m();
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderRadius: metrics.radii.lg,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor(error ? "tone-danger-border" : "tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        paddingHorizontal: 12,
        paddingVertical: 8,
        width: "100%",
      } as ViewStyle;
    },
    get previewStyle(): ViewStyle {
      const metrics = m();
      return {
        width: 32,
        height: 32,
        flexShrink: 0,
        borderRadius: metrics.radii.sm,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        overflow: "hidden",
        objectFit: "cover",
      } as ViewStyle;
    },
    get fileIconStyle(): ViewStyle {
      const metrics = m();
      return {
        width: 28,
        height: 28,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: metrics.radii.sm,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
      };
    },
    get bodyStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, gap: 4 };
    },
    get topRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8 };
    },
    get nameStyle(): TextStyle {
      const metrics = m();
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        fontSize: metrics.text.sm,
        fontWeight: metrics.weights.medium,
        lineHeight: line(metrics.text.sm),
        color: toneColor("tone-ink"),
        numberOfLines: 1,
      };
    },
    get metaStyle(): TextStyle {
      const metrics = m();
      return {
        flexShrink: 0,
        fontSize: metrics.text.sm,
        lineHeight: line(metrics.text.sm),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
      };
    },
    get fileErrorTextStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.sm,
        lineHeight: line(metrics.text.sm),
        color: toneColor("tone-danger-ink"),
        numberOfLines: 1,
      };
    },
    get actionsStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 };
    },
    get actionButtonStyle(): ViewStyle {
      const pad = axis.pointer ? 4 : 10;
      return {
        alignItems: "center",
        justifyContent: "center",
        padding: pad,
        borderRadius: m().radii.sm,
        backgroundColor: "transparent",
      };
    },
    get actionHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get actionDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get actionFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    fileKindTint(fileName: string): string {
      return fileKindTint(fileName);
    },
  };
}
