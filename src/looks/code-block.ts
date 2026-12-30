/**
 * Code block look: Tone's `.tone-code-surface` code viewer on NSH Views.
 *
 * A `tone-bg-subtle` panel with a 1pt `tone-border`, 22pt continuous corners
 * and the mono font stack; a `tone-border` ruled header holding either a
 * 13pt/500 `tone-ink-secondary` language label or pill tabs (active
 * `tone-bg-selected` + 600 ink), with ghost wrap and copy buttons; 13pt /
 * 22pt-line-height mono code lines with optional 12pt `tone-ink-faint` line
 * numbers, 2pt accent/success/danger left bars and soft fills for
 * highlighted, added and removed lines, a 48pt bottom `tone-bg-subtle`
 * collapse scrim and a ruled `tone-bg-subtle` collapse bar with a turning
 * chevron. Syntax token colours use Tone's Shiki CSS-variable mapping:
 * keyword `tone-ai-ink`, string `tone-success-ink`, comment `tone-ink-faint`
 * italic, number/constant `tone-warning-ink`, function/type/tag
 * `tone-info-ink`, property `tone-info-ink`, attribute/parameter
 * `tone-danger-ink`,
 * punctuation/operator `tone-ink-muted`, link `tone-accent-ink`, plain
 * `tone-ink`.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export type ToneCodeLineKind = "normal" | "added" | "removed" | "highlighted";

export type ToneCodeTokenKind =
  | "plain"
  | "keyword"
  | "string"
  | "comment"
  | "number"
  | "constant"
  | "function"
  | "type"
  | "tag"
  | "property"
  | "attribute"
  | "parameter"
  | "punctuation"
  | "operator"
  | "link"
  | "add"
  | "remove"
  | "meta";

export interface CodeBlockLookOptions {
  style?: Live<ViewStyle | undefined>;
}

export function codeBlockLook(options: CodeBlockLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const mono = MONO_FONT;

  return {
    get surfaceStyle(): ViewStyle {
      return {
        position: "relative",
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
        backgroundColor: toneColor("tone-bg-subtle"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        borderRadius: m.radii.xl,
        borderCurve: "continuous",
        ...(read(options.style) ?? {}),
      };
    },
    get headerStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
      };
    },
    get labelStyle(): TextStyle {
      return {
        fontFamily: mono,
        fontSize: m.text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        numberOfLines: 1,
        paddingHorizontal: 4,
        flexShrink: 1,
      };
    },
    get tabsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    tabStyle(active: boolean): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 12,
        paddingVertical: 4,
        minHeight: axis.pointer ? 28 : 44,
        borderRadius: 9999,
        backgroundColor: active ? toneColor("tone-bg-selected") : "transparent",
        ...transitionStyle(axis, "background-color", { durationMs: 110 }),
      };
    },
    tabHoverStyle(active: boolean): ViewStyle | undefined {
      if (active) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get tabActiveStyle(): ViewStyle {
      return { opacity: 0.86 };
    },
    get tabFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    tabTextStyle(active: boolean): TextStyle {
      return {
        fontFamily: mono,
        fontSize: m.text.sm,
        fontWeight: active ? 600 : 500,
        color: toneColor(active ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
      };
    },
    get actionsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        flexShrink: 0,
      };
    },
    get bodyOuterStyle(): ViewStyle {
      return {
        position: "relative",
        width: "100%",
        minWidth: 0,
      };
    },
    codeScrollStyle(wrapped: boolean): ViewStyle {
      return {
        width: "100%",
        ...(wrapped ? { overflow: "hidden" } : {}),
      };
    },
    codeVScrollStyle(maxHeight?: number): ViewStyle {
      return maxHeight !== undefined ? { width: "100%", maxHeight } : { width: "100%" };
    },
    codeWrapStyle(wrapped: boolean): ViewStyle {
      return {
        width: "100%",
        ...(wrapped ? {} : { alignSelf: "flex-start", minWidth: "100%" }),
        paddingVertical: 12,
        flexDirection: "column",
      };
    },
    lineStyle(kind: ToneCodeLineKind): ViewStyle {
      const bar = kind !== "normal";
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "flex-start",
        paddingLeft: bar ? 12 : 14,
        paddingRight: 14,
        ...(kind === "added"
          ? {
              borderLeftWidth: 2,
              borderLeftColor: toneColor("tone-success"),
              backgroundColor: toneColor("tone-success-soft"),
            }
          : kind === "removed"
            ? {
                borderLeftWidth: 2,
                borderLeftColor: toneColor("tone-danger"),
                backgroundColor: toneColor("tone-danger-soft"),
              }
            : kind === "highlighted"
              ? {
                  borderLeftWidth: 2,
                  borderLeftColor: toneColor("tone-accent"),
                  backgroundColor: toneColor("tone-accent-soft"),
                }
              : {}),
      };
    },
    lineNumberStyle(kind: ToneCodeLineKind, width: number): TextStyle {
      return {
        fontFamily: mono,
        fontSize: m.text.xs,
        lineHeight: 22,
        minWidth: width,
        marginRight: 12,
        textAlign: "right",
        flexShrink: 0,
        fontVariant: ["tabular-nums"],
        color: toneColor(
          kind === "added"
            ? "tone-success-ink"
            : kind === "removed"
              ? "tone-danger-ink"
              : kind === "highlighted"
                ? "tone-accent-ink"
                : "tone-ink-faint",
        ),
      };
    },
    diffGutterStyle(kind: ToneCodeLineKind): TextStyle {
      return {
        fontFamily: mono,
        fontSize: m.text.sm,
        lineHeight: 22,
        width: 12,
        marginRight: 8,
        textAlign: "center",
        fontWeight: 600,
        flexShrink: 0,
        color:
          kind === "added"
            ? toneColor("tone-success-ink")
            : kind === "removed"
              ? toneColor("tone-danger-ink")
              : "transparent",
      };
    },
    lineContentStyle(wrapped: boolean): TextStyle {
      return {
        fontFamily: mono,
        fontSize: m.text.sm,
        lineHeight: 22,
        color: toneColor("tone-ink"),
        selectionColor: toneColor("tone-selection-bg"),
        ...(wrapped
          ? { flexGrow: 1, flexShrink: 1, minWidth: 0 }
          : { flexShrink: 0, numberOfLines: 1 }),
      };
    },
    tokenStyle(kind: ToneCodeTokenKind): TextStyle {
      const selection = toneColor("tone-selection-bg");
      const withSelection = (style: TextStyle): TextStyle => ({ ...style, selectionColor: selection });
      if (kind === "plain") return withSelection({ color: toneColor("tone-ink") });
      if (kind === "keyword" || kind === "meta") return withSelection({ color: toneColor("tone-ai-ink") });
      if (kind === "string" || kind === "add") return withSelection({ color: toneColor("tone-success-ink") });
      if (kind === "comment") return withSelection({ color: toneColor("tone-ink-faint"), fontStyle: "italic" });
      if (kind === "number" || kind === "constant") return withSelection({ color: toneColor("tone-warning-ink") });
      if (kind === "function" || kind === "type" || kind === "tag" || kind === "property") {
        return withSelection({ color: toneColor("tone-info-ink") });
      }
      if (kind === "attribute" || kind === "parameter" || kind === "remove") {
        return withSelection({ color: toneColor("tone-danger-ink") });
      }
      if (kind === "punctuation" || kind === "operator") {
        return withSelection({ color: toneColor("tone-ink-muted") });
      }
      if (kind === "link") return withSelection({ color: toneColor("tone-accent-ink") });
      return withSelection({});
    },
    get scrimStyle(): ViewStyle {
      const edge = toneColor("tone-bg-subtle");
      return {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 48,
        pointerEvents: "none",
        backgroundImage: `linear-gradient(to top, ${edge} 0%, transparent 100%)`,
      };
    },
    get collapseBarStyle(): ViewStyle {
      return {
        width: "100%",
        minHeight: axis.pointer ? 36 : 44,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        ...transitionStyle(axis, "background-color", { durationMs: 110 }),
      };
    },
    get collapseBarHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get collapseBarActiveStyle(): ViewStyle {
      return { opacity: 0.86 };
    },
    get collapseBarFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get collapseTextStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        numberOfLines: 1,
      };
    },
    collapseIconStyle(expanded: boolean): ViewStyle {
      return {
        transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: 110 }),
      };
    },
  };
}
