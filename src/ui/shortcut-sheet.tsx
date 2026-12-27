/**
 * ToneShortcutProvider / useToneShortcut / ToneShortcutSheet — Tone UI's
 * keyboard shortcut registry and searchable cheat sheet on `nsh` `context`,
 * `signal`, `effect`, `keymap` and `ToneDialog` / `ToneInput` / `ToneKbd` /
 * `ToneIcon` (catalog "Shortcut Sheet" 快捷键速查表, registry item `patterns`).
 *
 * `ToneShortcutProvider` keeps a registry of active bindings (`register` /
 * `useToneShortcut`), binds them through NSH's `keymap` (single strokes and
 * two-stroke chords within an 800ms window; `mod` is Command on Apple
 * platforms and Control elsewhere; keys that would type in a focused input
 * do not fire unless `allowInInput`), optionally toggles the sheet with
 * `shift+?` (`?`) and `mod+/`, and shares `sheetOpen` / `isMac` through
 * context. `ToneShortcutSheet` wraps `ToneDialog` (448pt card, title
 * "Keyboard Shortcuts" / `键盘快捷键`): a recessed search field (search icon,
 * clear button) over a 340pt-max-height scrolling list of `ToneKbd`-capped
 * rows grouped under 13pt/600 muted headings inside subtle-filled 16pt
 * lists, with an empty state. Without a provider the sheet works standalone
 * (`open` / `onClose` + `extraShortcuts`).
 *
 * NSH deviations are documented in `docs-site/src/content/api/shortcut-sheet.*.md`:
 * bindings are bound with NSH's `keymap` (`mod` / `ctrl` stay distinct:
 * `mod` = Command on Apple / Control elsewhere, `ctrl` = Control) instead of
 * a DOM `keydown` listener; chords bind the second stroke for the 800ms
 * window after the first; `useToneShortcutRegistry` returns reactive
 * accessors (`shortcuts()`, `sheetOpen()`, `isMac()`); `open` / `defaultOpen`
 * / `onOpenChange`, `onSheetOpenChange` on the provider, `isMac`, `locale`,
 * `title`, `placeholder`, `emptyLabel`, `closeLabel`, `size`, `class`,
 * `style`, `testID` on the sheet are NSH additions; no dev-time duplicate
 * console warning; no haptic / sound feedback.
 */
import {
  cleanup,
  context,
  effect,
  keymap,
  locale as nshLocale,
  platform,
  Scroll,
  signal,
  Text,
  untracked,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import type { DialogChangeReason } from "nsh/base";
import {
  filterShortcutGroups,
  formatToneShortcutTokens,
  isMacPlatform,
  normalizeShortcutKeyToken,
  read,
  resolveShortcutSheetEntries,
  resolveShortcutSheetLabels,
  SHORTCUT_SHEET_CHORD_TIMEOUT_MS,
  shortcutSheetLook,
  shortcutStrokes,
  toNshKeystroke,
  type Live,
  type ToneRegisteredShortcut,
  type ToneShortcutBinding,
  type ToneShortcutEvent,
  type ToneShortcutExtra,
  type ToneShortcutSheetEntry,
  type ToneShortcutSheetLabels,
} from "../looks";
import { ToneDialog, type ToneDialogSize } from "./dialog";
import { ToneInput } from "./input";
import { ToneKbd } from "./kbd";

export type {
  ToneRegisteredShortcut,
  ToneShortcutBinding,
  ToneShortcutExtra,
  ToneShortcutSheetEntry,
  ToneShortcutSheetLabels,
};

export {
  formatToneShortcutTokens,
  isMacPlatform,
  normalizeShortcutKeyToken,
  shortcutStrokes,
  toNshKeystroke,
};

function safeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

/** What the shortcut registry context exposes to hooks and the sheet. */
/** A binding with every field resolved (what the provider stores). */
interface ResolvedToneShortcutBinding {
  id: string;
  keys: string;
  label: string;
  group: string;
  enabled: boolean;
  allowInInput: boolean;
  handler: (event: ToneShortcutEvent) => void;
}

export interface ToneShortcutRegistry {
  shortcuts: () => ReadonlyArray<ToneRegisteredShortcut>;
  sheetOpen: () => boolean;
  setSheetOpen: (open: boolean) => void;
  isMac: () => boolean;
  register: (binding: ResolvedToneShortcutBinding) => () => void;
}

const ShortcutContext = context<ToneShortcutRegistry | null>(null);

export interface ToneShortcutProviderProps {
  children?: JSX.Element | JSX.Element[] | null;
  /** Bind the built-in `shift+?` (`?`) and `mod+/` sheet toggle (default true). */
  enableDefaultSheetShortcut?: boolean;
  /** Override the Apple-shortcut detection (default: Apple on `macos` / `ios`). */
  isMac?: boolean;
  /** Called when the sheet toggles through the built-in shortcut or the sheet's close. */
  onSheetOpenChange?: (event: { open: boolean }) => void;
}

/**
 * ToneShortcutProvider: registers `useToneShortcut` bindings with NSH's
 * keymap, toggles `ToneShortcutSheet` with `shift+?` / `mod+/` and shares
 * the registry, sheet state and Apple-shortcut flag through context.
 */
export function ToneShortcutProvider(props: ToneShortcutProviderProps) {
  let bindings: ResolvedToneShortcutBinding[] = [];
  const version = signal(0);
  const sheetSignal = signal(false);
  let pendingChord: (() => void) | null = null;

  const mac = (): boolean =>
    props.isMac !== undefined ? !!props.isMac : isMacPlatform(platform.os);

  const shortcuts = (): ReadonlyArray<ToneRegisteredShortcut> => {
    version();
    return bindings.map((b) => ({
      id: b.id,
      keys: b.keys,
      label: b.label,
      group: b.group.length > 0 ? b.group : "General",
      enabled: b.enabled,
    }));
  };

  const sheetOpen = (): boolean => sheetSignal();

  const setSheetOpen = (open: boolean): void => {
    if (sheetSignal() === open) return;
    sheetSignal.set(open);
    props.onSheetOpenChange?.({ open });
  };

  const register = (binding: ResolvedToneShortcutBinding): (() => void) => {
    const existing = bindings.findIndex((b) => b.id === binding.id);
    if (existing >= 0) bindings[existing] = binding;
    else bindings.push(binding);
    version.update((v) => v + 1);
    return () => {
      const idx = bindings.findIndex((b) => b.id === binding.id && b === binding);
      if (idx >= 0) {
        bindings.splice(idx, 1);
        version.update((v) => v + 1);
      }
    };
  };

  // Re-bind every enabled registered shortcut whenever the registry changes,
  // then bind the built-in sheet toggle last so `shift+?` / `mod+/` toggle the
  // sheet even when a registered binding shares those keys (Tone's default
  // toggle runs before the registry handlers).
  effect(() => {
    version();
    const bound = bindings.slice();
    const unbinds: Array<() => void> = [];
    const bindStroke = (
      keystroke: string,
      handler: () => void,
      when: "always" | "notEditing"
    ): (() => void) | null => {
      try {
        // Platform-reserved or unparseable keystrokes stay listed but unbound.
        const unbind = keymap.bind(keystroke, () => untracked(handler), { when });
        unbinds.push(unbind);
        return unbind;
      } catch {
        return null;
      }
    };
    for (const b of bound) {
      if (!b.enabled) continue;
      const strokes = shortcutStrokes(b.keys);
      const when: "always" | "notEditing" = b.allowInInput ? "always" : "notEditing";
      if (strokes.length === 1) {
        const keystroke = toNshKeystroke(strokes[0]!);
        if (!keystroke) continue;
        bindStroke(keystroke, () => b.handler({ keystroke, keys: b.keys }), when);
      } else if (strokes.length === 2) {
        const first = toNshKeystroke(strokes[0]!);
        const second = toNshKeystroke(strokes[1]!);
        if (!first || !second) continue;
        let activeChord: (() => void) | null = null;
        bindStroke(
          first,
          () => {
            if (activeChord) activeChord();
            let unbindSecond: (() => void) | null = null;
            let timer: ReturnType<typeof setTimeout> | undefined;
            const finish = () => {
              if (timer !== undefined) clearTimeout(timer);
              timer = undefined;
              const u = unbindSecond;
              unbindSecond = null;
              if (u) u();
              if (pendingChord === finish) pendingChord = null;
              if (activeChord === finish) activeChord = null;
            };
            try {
              unbindSecond = keymap.bind(
                second,
                () => {
                  finish();
                  untracked(() => b.handler({ keystroke: `${first} ${second}`, keys: b.keys }));
                },
                { when }
              );
            } catch {
              finish();
              return;
            }
            timer = setTimeout(finish, SHORTCUT_SHEET_CHORD_TIMEOUT_MS);
            activeChord = finish;
            pendingChord = finish;
          },
          when
        );
      }
    }
    if (props.enableDefaultSheetShortcut !== false) {
      const toggle = () => {
        untracked(() => setSheetOpen(!sheetSignal()));
      };
      for (const keystroke of ["shift+/", "mod+/"]) {
        try {
          unbinds.push(keymap.bind(keystroke, toggle, { when: "notEditing" }));
        } catch {
          // Ignore a platform variant that rejects the keystroke.
        }
      }
    }
    cleanup(() => {
      for (const u of unbinds.splice(0)) u();
      const p = pendingChord;
      pendingChord = null;
      if (p) p();
    });
  });

  const value: ToneShortcutRegistry = { shortcuts, sheetOpen, setSheetOpen, isMac: mac, register };
  return <ShortcutContext.Provider value={value}>{props.children}</ShortcutContext.Provider>;
}

/**
 * Registers one shortcut binding while the calling component is mounted (and
 * again whenever its id / keys / label / group / enabled / allowInInput
 * change). Safe to call outside a `ToneShortcutProvider` (does nothing).
 */
export function useToneShortcut(binding: ToneShortcutBinding): void {
  const ctx = ShortcutContext();
  if (!ctx) return;
  effect(() => {
    const id = read(binding.id) ?? "";
    const keys = read(binding.keys) ?? "";
    const label = read(binding.label) ?? "";
    const enabled = read(binding.enabled);
    const allowInInput = read(binding.allowInInput);
    if (!id || !keys) return;
    const entry: ResolvedToneShortcutBinding = {
      id,
      keys,
      label,
      group: read(binding.group) ?? "",
      enabled: enabled !== false,
      allowInInput: !!allowInInput,
      handler: (_event: ToneShortcutEvent) => {
        const live = binding.handler;
        if (live) live(_event);
      },
    };
    const unregister = ctx.register(entry);
    return unregister;
  });
}

/**
 * Reads the shortcut registry: `shortcuts()` (registered metadata),
 * `sheetOpen()`, `setSheetOpen(open)`, `isMac()`. Outside a provider it
 * returns empty shortcuts, a no-op setter and the platform's Apple flag.
 */
export function useToneShortcutRegistry(): ToneShortcutRegistry {
  const ctx = ShortcutContext();
  if (ctx) {
    return {
      shortcuts: () => ctx.shortcuts(),
      sheetOpen: () => ctx.sheetOpen(),
      setSheetOpen: (open) => ctx.setSheetOpen(open),
      isMac: () => ctx.isMac(),
      register: (binding) => ctx.register(binding),
    };
  }
  return {
    shortcuts: () => [],
    sheetOpen: () => false,
    setSheetOpen: () => {},
    isMac: () => isMacPlatform(platform.os),
    register: () => () => {},
  };
}

export interface ToneShortcutSheetProps {
  /** Controlled visibility; without it follows the provider's sheet state (or internal `defaultOpen`). */
  open?: boolean;
  /** Open at first when uncontrolled and outside a provider. */
  defaultOpen?: boolean;
  /** Called on close instead of resetting the provider / internal state. */
  onClose?: () => void;
  /** Closed, or the app asked to close it (Escape, backdrop press, close button). */
  onOpenChange?: (event: { open: boolean; reason?: DialogChangeReason }) => void;
  /** Sheet-only shortcuts listed (and searchable) without being bound. */
  extraShortcuts?: ReadonlyArray<ToneShortcutExtra>;
  /** Copy locale (`zh*` Chinese, otherwise English); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Override the Apple-shortcut token detection (default: provider / platform). */
  isMac?: boolean;
  /** Dialog card size (default `"md"`; the card is widened to 448pt, Tone's `max-w-md`). */
  size?: ToneDialogSize;
  /** Dialog title (default "Keyboard Shortcuts" / `键盘快捷键`). */
  title?: string;
  /** Search field placeholder / reader name (default "Filter shortcuts..." / `搜索快捷键或动作...`). */
  placeholder?: string;
  /** Empty state copy (default "No matching shortcuts" / `未找到匹配的快捷键`). */
  emptyLabel?: string;
  /** Accessible name of the close button (default "Close" / `关闭`). */
  closeLabel?: string;
  /** Escape and Android back close the sheet (default true). */
  closeOnEscape?: boolean;
  /** A press on the backdrop closes the sheet (default true). */
  closeOnBackdropPress?: boolean;
  /** Focus the search field on open (default true). */
  autoFocus?: boolean;
  /** Card width in points (default 448). */
  width?: number;
  /** Scroll list max height in points (default 340). */
  listMaxHeight?: number;
  /** Root test ID; card `-card`, title `-title`, close `-close`, search `-search` (`-search-field`, `-search-clear`), list `-list`, empty `-empty`, group `-group-<i>` (`-group-<i>-heading`, `-rows-<i>`), row `-row-<id>`, tokens `-tokens-<id>`, token caps `-token-<id>-<i>-cap-0`, chord joiner `-then-<id>-<i>`. */
  testID?: string;
  /** Extra classes on the dialog card. */
  class?: string;
  className?: string;
  /** Extra style merged over the body column. */
  style?: Live<ViewStyle | undefined>;
}

/**
 * ToneShortcutSheet: the searchable keyboard-shortcuts cheat sheet dialog.
 */
export function ToneShortcutSheet(props: ToneShortcutSheetProps) {
  const ctx = ShortcutContext();
  const internalOpen = signal(props.defaultOpen ?? false);
  const query = signal("");
  const id = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  const locale = (): string => read(props.locale) ?? nshLocale();
  const labels = (): ToneShortcutSheetLabels =>
    resolveShortcutSheetLabels(locale(), {
      title: props.title,
      placeholder: props.placeholder,
      empty: props.emptyLabel,
      close: props.closeLabel,
    });

  const isOpen = (): boolean => {
    if (props.open !== undefined) return props.open;
    if (ctx) return ctx.sheetOpen();
    return internalOpen();
  };

  const isMac = (): boolean => {
    if (props.isMac !== undefined) return props.isMac;
    if (ctx) return ctx.isMac();
    return isMacPlatform(platform.os);
  };

  const applyClose = (reason?: DialogChangeReason): void => {
    if (props.open === undefined && !ctx) internalOpen.set(false);
    if (props.onClose) props.onClose();
    else if (ctx) ctx.setSheetOpen(false);
    props.onOpenChange?.({ open: false, reason });
  };

  const entries = (): ToneShortcutSheetEntry[] =>
    resolveShortcutSheetEntries(ctx ? ctx.shortcuts() : [], props.extraShortcuts ?? [], locale());

  const groups = () => filterShortcutGroups(entries(), query());

  const look = shortcutSheetLook({
    width: () => props.width,
    listMaxHeight: () => props.listMaxHeight,
    style: () => read(props.style),
  });

  const renderTokenRow = (item: ToneShortcutSheetEntry): JSX.Element => {
    const sid = safeId(item.id);
    const tokens = () => formatToneShortcutTokens(item.keys, isMac());
    const thenText = () => labels().then;
    return (
      <View testID={id(`tokens-${sid}`)} style={look.tokensStyle}>
        {tokens().map((tok, idx) =>
          tok === "then" ? (
            <Text testID={id(`then-${sid}-${idx}`)} style={look.thenStyle}>
              {thenText()}
            </Text>
          ) : (
            <ToneKbd testID={id(`token-${sid}-${idx}`)} label={tok} size="md" />
          )
        )}
      </View>
    );
  };

  const listContent = (): JSX.Element => {
    const gs = groups();
    if (gs.length === 0) {
      return (
        <View testID={id("empty")} style={look.emptyStyle}>
          <Text style={look.emptyTextStyle}>{labels().empty}</Text>
        </View>
      );
    }
    return (
      <>
        {gs.map((g, gi) => (
          <View testID={id(`group-${gi}`)} style={look.groupStyle}>
            <Text testID={id(`group-${gi}-heading`)} style={look.groupHeadingStyle}>
              {g.group}
            </Text>
            <View testID={id(`rows-${gi}`)} style={look.rowsStyle}>
              {g.items.map((item, idx) => (
                <View
                  testID={id(`row-${safeId(item.id)}`)}
                  style={look.rowStyle(idx > 0)}
                >
                  <Text style={look.rowLabelStyle}>{item.label}</Text>
                  {renderTokenRow(item)}
                </View>
              ))}
            </View>
          </View>
        ))}
      </>
    );
  };

  const body = (): JSX.Element => (
    <View testID={id("body")} style={look.bodyStyle}>
      <ToneInput
        testID={id("search")}
        value={query()}
        onChange={(e) => query.set(e.value)}
        clearable
        onClear={() => query.set("")}
        leadingIcon="search"
        placeholder={labels().placeholder}
        accessibilityLabel={labels().search}
      />
      <Scroll
        testID={id("list")}
        scrollbar={false}
        bounces={false}
        style={look.listScrollStyle}
        contentStyle={look.listContentStyle}
      >
        {listContent()}
      </Scroll>
    </View>
  );

  return (
    <ToneDialog
      testID={props.testID}
      open={isOpen()}
      size={props.size ?? "md"}
      title={labels().title}
      closeLabel={labels().close}
      closeOnEscape={props.closeOnEscape}
      closeOnBackdropPress={props.closeOnBackdropPress}
      autoFocus={props.autoFocus}
      onOpenChange={(e) => {
        if (!e.open) applyClose(e.reason);
        else props.onOpenChange?.({ open: true, reason: e.reason });
      }}
      class={props.className ?? props.class}
      style={() => look.cardStyle}
    >
      {body()}
    </ToneDialog>
  );
}

export type ShortcutSheetProps = ToneShortcutSheetProps;
export const ShortcutSheet = ToneShortcutSheet;
export type ShortcutSheetExtra = ToneShortcutExtra;
export default ToneShortcutSheet;
