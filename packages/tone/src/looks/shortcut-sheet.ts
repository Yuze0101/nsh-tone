/**
 * Shortcut sheet look: `ToneShortcutProvider` / `useToneShortcut` /
 * `ToneShortcutSheet` (catalog "Shortcut Sheet" 快捷键速查表, registry item
 * `patterns`).
 *
 * Tone's keyboard shortcut registry and searchable cheat sheet. The sheet is
 * a `ToneDialog` (440pt card widened to 448pt, Tone's `max-w-md`) titled
 * "Keyboard Shortcuts" / `键盘快捷键`: a 16pt-gap body with a recessed
 * search field (search icon, clear button) and a 340pt-max-height scrolling
 * list of groups — 13pt/600 muted group headings above a subtle-filled
 * 16pt-corner list with 1pt `tone-border-subtle` row dividers; each 12×8pt
 * row holds a 14pt caption ink label on the left and a flex-shrink-0 row of
 * 22pt `ToneKbd` caps (and a 13pt muted "then" / `后` between chord strokes)
 * on the right. An empty state shows a centred 13pt muted message.
 *
 * Pure helpers: `formatToneShortcutTokens` (keys → display tokens, `⌘ ⇧ ⌥`
 * on Apple / `Ctrl Shift Alt` elsewhere, `Esc`, `↵`, "then" between chord
 * strokes), `shortcutStrokes`, `normalizeShortcutKeyToken`, `toNshKeystroke`
 * (Tone stroke → NSH keymap keystroke, e.g. `shift+?` → `shift+/`),
 * `isMacPlatform`, `resolveShortcutSheetLabels`, `resolveShortcutSheetEntries`
 * (enabled registered bindings + extras + the system sheet-toggle entry) and
 * `filterShortcutGroups` (case-insensitive match over label, keys and group).
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  read,
  toneColor,
  useLookAxis,
  type Live,
} from "./common";
import { isChineseLocale } from "./mobile-search-bar";

/** Dialog card width: Tone `max-w-md` (448pt). */
export const SHORTCUT_SHEET_DIALOG_WIDTH = 448;
/** Scroll list max height: Tone `max-h-[340px]`. */
export const SHORTCUT_SHEET_LIST_MAX_HEIGHT = 340;
/** Two-stroke chord window in milliseconds (Tone's chord buffer). */
export const SHORTCUT_SHEET_CHORD_TIMEOUT_MS = 800;
/** Id of the built-in entry that toggles the sheet (`shift+?`). */
export const SHORTCUT_SHEET_TOGGLE_ID = "tone-sheet-toggle";

/** The keyboard event a shortcut handler receives (NSH keymap payload). */
export interface ToneShortcutEvent {
  /** The keystroke NSH matched, as bound (`"ctrl+k"`). */
  keystroke: string;
  /** The binding's Tone keys string (`"mod+k"`, `"g c"`). */
  keys: string;
}

/** A shortcut binding passed to `useToneShortcut` / the registry. */
export interface ToneShortcutBinding {
  /** Stable id; registering the same id again replaces the binding. */
  id: Live<string>;
  /** Tone keys string: `"mod+k"`, `"shift+?"`, `"g c"`, `"t"`. */
  keys: Live<string>;
  /** Human label shown in the sheet (`Live`: may read a locale signal). */
  label: Live<string>;
  /** Sheet group heading (default "General"). */
  group?: Live<string | undefined>;
  /** `false` disables the binding (kept in the registry, hidden from the sheet and not bound). */
  enabled?: Live<boolean | undefined>;
  /** Also fire while a text input has the keyboard focus (default false). */
  allowInInput?: Live<boolean | undefined>;
  /** Runs when the shortcut is pressed. */
  handler: (event: ToneShortcutEvent) => void;
}

/** Registered shortcut metadata as the sheet and `useToneShortcutRegistry` see it. */
export interface ToneRegisteredShortcut {
  id: string;
  keys: string;
  label: string;
  group: string;
  enabled: boolean;
}

/** An extra shortcut listed in the sheet without being bound. */
export interface ToneShortcutExtra {
  id: string;
  keys: string;
  label: string;
  group?: string;
}

/** A row ready to render in the sheet. */
export interface ToneShortcutSheetEntry {
  id: string;
  keys: string;
  label: string;
  group: string;
}

/** Copy for the shortcut sheet and default groups, locale-resolved. */
export interface ToneShortcutSheetLabels {
  title: string;
  placeholder: string;
  empty: string;
  close: string;
  search: string;
  then: string;
  general: string;
  system: string;
  toggleLabel: string;
}

/** Optional copy overrides for `resolveShortcutSheetLabels`. */
export interface ToneShortcutSheetLabelOverrides {
  title?: string;
  placeholder?: string;
  empty?: string;
  close?: string;
  search?: string;
}

/** Locale-resolved copy for the shortcut sheet (`zh*` Chinese, else English). */
export function resolveShortcutSheetLabels(
  locale?: string | null,
  overrides: ToneShortcutSheetLabelOverrides = {}
): ToneShortcutSheetLabels {
  const zh = isChineseLocale(locale ?? "en");
  const base: ToneShortcutSheetLabels = zh
    ? {
        title: "键盘快捷键",
        placeholder: "搜索快捷键或动作...",
        empty: "未找到匹配的快捷键",
        close: "关闭",
        search: "搜索快捷键或动作...",
        then: "后",
        general: "通用",
        system: "系统",
        toggleLabel: "打开快捷键速查表",
      }
    : {
        title: "Keyboard Shortcuts",
        placeholder: "Filter shortcuts...",
        empty: "No matching shortcuts",
        close: "Close",
        search: "Filter shortcuts...",
        then: "then",
        general: "General",
        system: "System",
        toggleLabel: "Toggle shortcuts sheet",
      };
  const resolved: ToneShortcutSheetLabels = {
    ...base,
    ...(overrides.title !== undefined ? { title: overrides.title } : {}),
    ...(overrides.placeholder !== undefined ? { placeholder: overrides.placeholder } : {}),
    ...(overrides.empty !== undefined ? { empty: overrides.empty } : {}),
    ...(overrides.close !== undefined ? { close: overrides.close } : {}),
  };
  // The reader name follows the placeholder override unless `search` is set explicitly.
  return {
    ...resolved,
    search:
      overrides.search !== undefined
        ? overrides.search
        : overrides.placeholder !== undefined
          ? overrides.placeholder
          : base.search,
  };
}

/** Normalized single key token (`" "` → `"space"`, `"escape"` → `"esc"`, lowercased). */
export function normalizeShortcutKeyToken(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower === " ") return "space";
  if (lower === "escape") return "esc";
  return lower;
}

/** Splits a Tone keys string into whitespace-separated strokes (empty → `[]`). */
export function shortcutStrokes(keys: string): string[] {
  const trimmed = keys.trim();
  if (trimmed.length === 0) return [];
  return trimmed.split(/\s+/);
}

/**
 * Keys string → display tokens. `mod` is `⌘` on Apple and `Ctrl` elsewhere,
 * `shift` `⇧` / `Shift`, `alt` `⌥` / `Alt`; `esc` → `Esc`, `enter` → `↵`, any
 * other token is uppercased; chord strokes are joined with a literal `"then"`
 * token (localized where rendered).
 */
export function formatToneShortcutTokens(keys: string, isMac: boolean): string[] {
  const strokes = shortcutStrokes(keys);
  return strokes.flatMap((stroke, strokeIdx) => {
    const tokens = stroke.split("+").map((t) => {
      const lower = t.toLowerCase();
      if (lower === "mod") return isMac ? "⌘" : "Ctrl";
      if (lower === "shift") return isMac ? "⇧" : "Shift";
      if (lower === "alt") return isMac ? "⌥" : "Alt";
      if (lower === "esc") return "Esc";
      if (lower === "enter") return "↵";
      return t.toUpperCase();
    });
    return strokeIdx < strokes.length - 1 ? [...tokens, "then"] : tokens;
  });
}

/** Whether the NSH OS reports Apple modifier conventions. */
export function isMacPlatform(os: string | null | undefined): boolean {
  return os === "macos" || os === "ios";
}

const NAMED_KEYS: Record<string, string> = {
  esc: "escape",
  escape: "escape",
  enter: "enter",
  return: "enter",
  space: "space",
  tab: "tab",
  backspace: "backspace",
  delete: "delete",
  insert: "insert",
  up: "up",
  down: "down",
  left: "left",
  right: "right",
  home: "home",
  end: "end",
  pageup: "pageup",
  pagedown: "pagedown",
};

/**
 * Converts one Tone stroke (`"mod+k"`, `"shift+?"`, `"g"`) to an NSH keymap
 * keystroke (`"mod+k"`, `"shift+/"`, `"g"`), or `null` when the stroke names
 * no bindable key. `mod` / `meta` / `cmd` / `super` / `win` map to NSH `mod`
 * (Command on Apple platforms, Control elsewhere); `ctrl` maps to `ctrl`;
 * `shift` and `alt` / `option` map to themselves. `?` maps to `shift+/` (its
 * US-layout keystroke).
 */
export function toNshKeystroke(stroke: string): string | null {
  const parts = stroke
    .trim()
    .split("+")
    .map((p) => p.trim().toLowerCase())
    .filter((p) => p.length > 0);
  if (parts.length === 0) return null;
  let mod = false;
  let ctrl = false;
  let shift = false;
  let alt = false;
  let key = "";
  for (const part of parts) {
    if (part === "mod" || part === "meta" || part === "cmd" || part === "command" || part === "super" || part === "win" || part === "windows") {
      mod = true;
    } else if (part === "ctrl" || part === "control") {
      ctrl = true;
    } else if (part === "shift") {
      shift = true;
    } else if (part === "alt" || part === "option" || part === "opt") {
      alt = true;
    } else if (part === "+" || part === "plus") {
      key = "=";
    } else if (part === "-" || part === "minus") {
      key = "-";
    } else if (part === "?") {
      key = "/";
      shift = true;
    } else if (/^f([1-9]|1[0-9]|2[0-4])$/.test(part)) {
      key = part;
    } else if (NAMED_KEYS[part]) {
      key = NAMED_KEYS[part]!;
    } else if (part.length === 1) {
      key = part;
    } else {
      return null;
    }
  }
  if (!key) return null;
  const mods: string[] = [];
  if (mod) mods.push("mod");
  if (ctrl) mods.push("ctrl");
  if (alt) mods.push("alt");
  if (shift) mods.push("shift");
  return [...mods, key].join("+");
}

/**
 * Merges the enabled registered shortcuts, the extra sheet-only shortcuts and
 * the built-in system toggle entry (`shift+?`) into the sheet's row list.
 * Later entries with the same id replace earlier ones while keeping the
 * earlier insertion position (Map semantics), matching Tone's registry.
 */
export function resolveShortcutSheetEntries(
  registered: ReadonlyArray<ToneRegisteredShortcut>,
  extra: ReadonlyArray<ToneShortcutExtra>,
  locale?: string | null
): ToneShortcutSheetEntry[] {
  const labels = resolveShortcutSheetLabels(locale);
  const map = new Map<string, ToneShortcutSheetEntry>();
  for (const s of registered) {
    if (!s.enabled) continue;
    map.set(s.id, {
      id: s.id,
      keys: s.keys,
      label: s.label,
      group: s.group.length > 0 ? s.group : labels.general,
    });
  }
  for (const s of extra) {
    map.set(s.id, {
      id: s.id,
      keys: s.keys,
      label: s.label,
      group: s.group ?? labels.general,
    });
  }
  if (!map.has(SHORTCUT_SHEET_TOGGLE_ID)) {
    map.set(SHORTCUT_SHEET_TOGGLE_ID, {
      id: SHORTCUT_SHEET_TOGGLE_ID,
      keys: "shift+?",
      label: labels.toggleLabel,
      group: labels.system,
    });
  }
  return [...map.values()];
}

/** Groups entries that match `query` (label, keys or group, case-insensitive), preserving order. */
export function filterShortcutGroups(
  entries: ReadonlyArray<ToneShortcutSheetEntry>,
  query: string
): Array<{ group: string; items: ToneShortcutSheetEntry[] }> {
  const q = query.trim().toLowerCase();
  const groups = new Map<string, ToneShortcutSheetEntry[]>();
  for (const item of entries) {
    if (q && !`${item.label} ${item.keys} ${item.group}`.toLowerCase().includes(q)) continue;
    const list = groups.get(item.group) ?? [];
    list.push(item);
    groups.set(item.group, list);
  }
  return [...groups.entries()].map(([group, items]) => ({ group, items }));
}

export interface ShortcutSheetLookOptions {
  /** Card width in points (default 448, Tone's `max-w-md`). */
  width?: Live<number | undefined>;
  /** Scroll list max height in points (default 340). */
  listMaxHeight?: Live<number | undefined>;
  /** Extra style merged over the body column. */
  style?: Live<ViewStyle | undefined>;
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function shortcutSheetLook(options: ShortcutSheetLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const width = () => read(options.width, SHORTCUT_SHEET_DIALOG_WIDTH) ?? SHORTCUT_SHEET_DIALOG_WIDTH;
  const listMaxHeight = () =>
    read(options.listMaxHeight, SHORTCUT_SHEET_LIST_MAX_HEIGHT) ?? SHORTCUT_SHEET_LIST_MAX_HEIGHT;
  return {
    axis,
    /** Card width override merged over `ToneDialog`'s card. */
    get cardStyle(): ViewStyle {
      return { width: width(), maxWidth: "100%" };
    },
    /** Body: 16pt gap column holding the search field and the list. */
    get bodyStyle(): ViewStyle {
      return {
        flexDirection: "column",
        gap: 16,
        minWidth: 0,
        ...read(options.style),
      } as ViewStyle;
    },
    /** List scroll viewport: 340pt max height, full width. */
    get listScrollStyle(): ViewStyle {
      return { alignSelf: "stretch", maxHeight: listMaxHeight() };
    },
    /** Scroll content: 16pt gaps, 4pt end padding (`pe-1`). */
    get listContentStyle(): ViewStyle {
      return { flexDirection: "column", gap: 16, paddingEnd: 4 };
    },
    /** Group stack inside the scroll (`space-y-4` handled by the content gap). */
    get groupsStyle(): ViewStyle {
      return { flexDirection: "column", gap: 16, minWidth: 0 };
    },
    /** One group: heading above its rows (`space-y-1.5`, 6pt). */
    get groupStyle(): ViewStyle {
      return { flexDirection: "column", gap: 6, minWidth: 0 };
    },
    /** 13pt/600 muted heading. */
    get groupHeadingStyle(): TextStyle {
      const fontSize = m().text.sm;
      return {
        fontSize,
        fontWeight: 600,
        color: toneColor("tone-ink-muted"),
        lineHeight: round(fontSize * m().leadingNormal, 2),
      };
    },
    /** Rows box: subtle fill, 16pt continuous corners, clipped. */
    get rowsStyle(): ViewStyle {
      return {
        flexDirection: "column",
        borderRadius: m().radii.lg,
        borderCurve: "continuous",
        backgroundColor: toneColor("tone-bg-subtle"),
        overflow: "hidden",
      } as ViewStyle;
    },
    /** Row: 12×8pt padding, 12pt gap, space-between; rows after the first get a 1pt subtle top rule. */
    rowStyle(separator: boolean): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        ...(separator
          ? { borderTopWidth: 1, borderTopColor: toneColor("tone-border-subtle") }
          : {}),
      } as ViewStyle;
    },
    /** Row label: 14pt caption ink, single line. */
    get rowLabelStyle(): TextStyle {
      const fontSize = m().text.caption;
      return {
        fontSize,
        color: toneColor("tone-ink"),
        lineHeight: round(fontSize * m().leadingNormal, 2),
        numberOfLines: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Trailing token row: 4pt gap, never shrinks. */
    get tokensStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        flexShrink: 0,
      };
    },
    /** "then" / `后` between chord strokes: 13pt muted, 2pt horizontal padding. */
    get thenStyle(): TextStyle {
      const fontSize = m().text.sm;
      return {
        fontSize,
        color: toneColor("tone-ink-muted"),
        paddingHorizontal: 2,
        lineHeight: round(fontSize * m().leadingNormal, 2),
      };
    },
    /** Empty state: 24pt vertical padding, centred. */
    get emptyStyle(): ViewStyle {
      return {
        paddingVertical: 24,
        alignItems: "center",
        justifyContent: "center",
      };
    },
    /** Empty message: 13pt muted, centred. */
    get emptyTextStyle(): TextStyle {
      const fontSize = m().text.sm;
      return {
        fontSize,
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
        lineHeight: round(fontSize * m().leadingNormal, 2),
      };
    },
  };
}
