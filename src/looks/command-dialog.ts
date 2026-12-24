/**
 * Command dialog look: Tone's command palette panel.
 *
 * Follows Tone's command dialog: a 512pt (`max-w-lg`) floating paper card
 * with 22pt `radii.xl` corners, a hairline edge and matte shadow, split into
 * a search header (search icon, field, clear and ESC close), a height-capped
 * scrollable list (288pt, Tone's `max-h-[18rem]`) with quiet section
 * headings and checkable rows, and a hints/count footer. Rows use the theme
 * utilities for hover/highlight/disabled states; solid-first, no color
 * literals.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";

export interface CommandDialogLookOptions {
  /** Card width in points (default 512, Tone's `max-w-lg`). */
  width?: number;
  /** Extra card style over the look. */
  style?: Live<ViewStyle | undefined>;
}

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export function commandDialogLook(options: CommandDialogLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    get cardStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: m.radii.xl,
        borderCurve: "continuous",
        width: options.width ?? 512,
        maxWidth: "100%",
        overflow: "hidden",
        boxShadow: toneFinishes().elevation.shadowPopover,
        ...(read(options.style) ?? {}),
      };
    },
    get overlayStyle(): ViewStyle {
      return {
        marginHorizontal: "auto",
        marginTop: axis.pointer ? 96 : 16,
        maxWidth: "92%",
      };
    },
    get searchBarStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        flexShrink: 0,
      };
    },
    searchStyle(): { fontSize: number; color: string; placeholderColor: string } {
      return {
        fontSize: axis.pointer ? 14 : 16,
        color: toneColor("tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
      };
    },
    get iconTint(): string {
      return toneColor("tone-ink-muted");
    },
    get listStyle(): ViewStyle {
      return { maxHeight: 288, padding: 6 };
    },
    get itemClass(): string {
      return "group rounded-md transition-colors duration-150 ease-out motion-reduce:transition-none hover:bg-tone-bg-hover focus:bg-tone-bg-selected active:opacity-70 disabled:opacity-45";
    },
    get rowStyle(): ViewStyle {
      return {
        height: axis.pointer ? 36 : 44,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 12,
      };
    },
    get labelStyle(): TextStyle {
      return {
        fontSize: 13,
        fontWeight: 500,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexGrow: 1,
        flexShrink: 1,
      };
    },
    get hintStyle(): TextStyle {
      return {
        fontFamily: MONO_FONT,
        fontSize: 12,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
        maxWidth: 180,
      };
    },
    get groupHeadingStyle(): TextStyle {
      return {
        fontSize: 13,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
        paddingHorizontal: 10,
        paddingTop: 4,
        paddingBottom: 4,
      };
    },
    get separatorStyle(): ViewStyle {
      return { height: 1, backgroundColor: toneColor("tone-border-subtle"), marginVertical: 4 };
    },
    get emptyStyle(): ViewStyle {
      return { paddingVertical: 40, alignItems: "center", justifyContent: "center" };
    },
    get emptyTextStyle(): TextStyle {
      return { fontSize: 13, color: toneColor("tone-ink-muted") };
    },
    get footerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
      };
    },
    get footerHintStyle(): TextStyle {
      return { fontSize: 13, color: toneColor("tone-ink-muted") };
    },
    get footerCountStyle(): TextStyle {
      return {
        fontSize: 13,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
  };
}
