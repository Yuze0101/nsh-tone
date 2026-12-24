/**
 * Rich text editor look: Tone's recessed editor frame with a toolbar strip
 * and typography for the `nsh/base` `RichEditor` document. Every color comes
 * from theme tokens; the document nodes and marks (paragraphs, headings,
 * lists, quotes, code, inline marks) get Tone's type scale, spacing and ink.
 */
import type { TextStyle, ViewStyle } from "nsh";
import type { RichEditorStyles } from "nsh/base";
import {
  inputFocusRing,
  dangerFocusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export interface RichTextEditorLookOptions {
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  focused?: Live<boolean | undefined>;
  minHeight?: Live<number | undefined>;
  maxHeight?: Live<number | undefined>;
  /** Extra style merged over the frame. */
  style?: Live<ViewStyle | undefined>;
}

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Tone rich-text-editor frame, toolbar strip and document styles. */
export function richTextEditorLook(options: RichTextEditorLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);
  const focused = () => !!read(options.focused);
  const minHeight = () => read(options.minHeight, 120);
  const maxHeight = () => read(options.maxHeight);

  const frameEdge = () =>
    invalid() ? toneColor("tone-danger") : toneColor("tone-border-control");

  return {
    /** Outer label/editor/help column. */
    get wrapperStyle(): ViewStyle {
      return { gap: 6 };
    },
    /** Recessed editor frame clipping the toolbar and document to its radius. */
    get frameStyle(): ViewStyle {
      const base: ViewStyle = {
        borderRadius: m().radii.md,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: frameEdge(),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: toneFinishes().elevation.inputTrough,
        overflow: "hidden",
        ...transitionStyle(axis, "border-color, box-shadow, background-color"),
      };
      if (focused()) {
        Object.assign(base, {
          borderColor: invalid() ? toneColor("tone-danger") : toneColor("tone-control-accent"),
          boxShadow: invalid() ? dangerFocusRing() : inputFocusRing(),
        });
      }
      if (disabled()) {
        Object.assign(base, {
          backgroundColor: toneColor("tone-bg-disabled"),
          borderColor: toneColor("tone-border"),
          opacity: 0.5,
        });
      }
      return { ...base, ...read(options.style) };
    },
    /** Hover edge (never over a focused frame or an invalid one). */
    get frameHoverStyle(): ViewStyle {
      if (disabled()) return {};
      if (invalid()) return { borderColor: toneColor("tone-danger") };
      if (focused()) return {};
      return { borderColor: toneColor("tone-border-hover") };
    },
    /** The strip above the document holding the formatting toolbar. */
    get toolbarStyle(): ViewStyle {
      return {
        alignSelf: "stretch",
        paddingHorizontal: 6,
        paddingVertical: 4,
        gap: 2,
        borderRadius: 0,
        backgroundColor: toneColor("tone-bg-subtle"),
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
      };
    },
    /** Inline styles for `nsh/base` `RichEditor` parts, nodes and marks. */
    get editorStyles(): RichEditorStyles {
      const ink = toneColor("tone-ink");
      const muted = toneColor("tone-ink-muted");
      const radius = m().radii.sm;
      const baseParagraph: TextStyle = {
        fontSize: 14,
        lineHeight: 22,
        marginBottom: 6,
      };
      const heading = (size: number, line: number, weight: number): TextStyle => ({
        fontSize: size,
        lineHeight: line,
        fontWeight: weight,
        color: ink,
        marginTop: 4,
        marginBottom: 6,
      });
      return {
        root: {
          width: "100%",
          minHeight: minHeight(),
          ...(maxHeight() !== undefined ? { maxHeight: maxHeight() } : {}),
          backgroundColor: "transparent",
        },
        content: {
          paddingHorizontal: 12,
          paddingVertical: 10,
          fontSize: 14,
          lineHeight: 22,
          color: ink,
        },
        caret: {
          color: toneColor("tone-primary"),
        },
        selection: {
          backgroundColor: toneColor("tone-bg-selected"),
        },
        placeholder: {
          color: toneColor("tone-ink-faint"),
        },
        composition: {
          color: ink,
          textDecorationLine: "underline",
        },
        gapCursor: {
          backgroundColor: toneColor("tone-primary"),
        },
        dropCursor: {
          backgroundColor: toneColor("tone-primary"),
        },
        selectedNode: {
          backgroundColor: toneColor("tone-bg-selected"),
        },
        bulletMarker: {
          color: muted,
          fontWeight: 600,
        },
        orderedMarker: {
          color: muted,
          fontWeight: 500,
          fontVariant: ["tabular-nums"],
        },
        taskCheckbox: {
          width: 16,
          height: 16,
          borderRadius: 4,
          borderWidth: 1,
          borderColor: toneColor("tone-border-control"),
          backgroundColor: toneColor("tone-bg-input"),
        },
        taskCheckmark: {
          color: toneColor("tone-ink-on-primary"),
          fontSize: 12,
          fontWeight: 600,
        },
        nodes: {
          paragraph: baseParagraph,
          heading: heading(20, 28, 600),
          "heading[level=1]": heading(24, 32, 600),
          "heading[level=2]": heading(20, 28, 600),
          "heading[level=3]": heading(16, 24, 600),
          bulletList: {
            paddingLeft: 22,
            marginBottom: 6,
          },
          orderedList: {
            paddingLeft: 24,
            marginBottom: 6,
          },
          listItem: {
            marginBottom: 0,
          },
          blockquote: {
            borderLeftWidth: 2,
            borderLeftColor: toneColor("tone-border-strong"),
            paddingLeft: 12,
            marginBottom: 6,
            color: muted,
          },
          codeBlock: {
            backgroundColor: toneColor("tone-bg-subtle"),
            borderWidth: 1,
            borderColor: toneColor("tone-border"),
            borderRadius: radius,
            paddingHorizontal: 12,
            paddingVertical: 8,
            marginBottom: 6,
            fontFamily: MONO_FONT,
            fontSize: 13,
            lineHeight: 20,
            color: ink,
          },
          horizontalRule: {
            marginVertical: 10,
          },
        },
        marks: {
          bold: { fontWeight: 600 },
          italic: { fontStyle: "italic" },
          underline: { textDecorationLine: "underline" },
          strike: { textDecorationLine: "line-through" },
          code: {
            fontFamily: MONO_FONT,
            fontSize: 13,
            backgroundColor: toneColor("tone-bg-subtle"),
            color: ink,
          },
          link: {
            color: toneColor("tone-info-ink"),
            textDecorationLine: "underline",
          },
        },
      };
    },
  };
}
