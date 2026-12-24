/**
 * ToneCommandDialog — Tone UI's command palette on `nsh/base` `Command` + `Dialog`.
 *
 * A search-first modal palette: a 512pt floating paper card (`commandDialogLook`)
 * over the Tone scrim with a search header (search icon, filtered input, clear
 * and ESC close), grouped command rows with icons, hints, shortcuts and checks,
 * an empty state, and a hints/count footer. `nsh/base` `Command` owns the
 * native filtering, keyboard navigation (Up/Down, Page keys, Return, Escape
 * clearing then cancelling), disabled skipping, typeahead and listbox roles;
 * the base `Dialog` owns the modal layer, focus trap/return and backdrop press.
 */
import { effect, signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Command, Dialog, type CommandEntry, type CommandGroup, type DialogChangeReason } from "nsh/base";
import { backdropStyle, commandDialogLook, read, type Live } from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";
import { ToneKbd } from "./kbd";

export interface ToneCommandItem {
  /** Stable id reported by selection and highlighting. */
  id: string;
  /** Row text; also what search matches. */
  label: string;
  /** Section heading; adjacent items of one group show under it. */
  group?: string;
  /** Leading icon name from the bundled Lucide subset. */
  icon?: ToneIconName;
  /** Trailing secondary hint, e.g. a category or count (searchable too). */
  hint?: string;
  /** Extra search-only keywords (never rendered in the row). */
  keywords?: string | ReadonlyArray<string>;
  /** Trailing shortcut keycap, e.g. `"⌘K"`. */
  shortcut?: string;
  /** Row cannot be chosen: keys skip it and presses do nothing. */
  disabled?: boolean;
  /** Checkable/selected state; shows a trailing check and readers hear checked. */
  checked?: boolean;
  /** Called when the row is chosen. */
  onSelect?: () => void;
}

export interface ToneCommandDialogProps {
  /** Commands shown in the palette, in order. */
  items: ReadonlyArray<ToneCommandItem>;
  /** Controlled visibility; without it the palette owns state (from `defaultOpen`). */
  open?: boolean;
  /** Open at first while `open` is not set. */
  defaultOpen?: boolean;
  /** Row chosen (Return or press); the palette closes with reason `"select"`. */
  onSelect?: (item: ToneCommandItem) => void;
  /** It closed, or the app asked to close it; follow with `open` when controlled. */
  onOpenChange?: (e: { open: boolean; reason: DialogChangeReason | "select" }) => void;
  /** The user dismissed it without choosing (Escape with an empty query, backdrop press). */
  onCancel?: () => void;
  /** It finished appearing. */
  onOpen?: () => void;
  /** It went away. */
  onClose?: () => void;
  /** Query changed (typing, Escape clearing or the clear button). */
  onQueryChange?: (query: string) => void;
  /** Search field placeholder (default `"Search commands…"`). */
  placeholder?: string;
  /** Accessible name of the palette list (default `"Commands"`). */
  accessibilityLabel?: string;
  /** Accessible name of the search field (default `accessibilityLabel`). */
  searchAccessibilityLabel?: string;
  /** Accessible name of the header close button (default `"Close command palette"`). */
  closeLabel?: string;
  /** Text while no command matches (default `"No matching commands"`). */
  emptyLabel?: string;
  /** Card width in points (default 512, Tone's `max-w-lg`). */
  width?: number;
  /** A press on the backdrop closes the palette (default true). */
  closeOnBackdropPress?: boolean;
  /** Palettes open with the search field focused (default true). */
  autoFocus?: boolean;
  /** Root test id; card `${testID}-card`, footer `${testID}-footer`. */
  testID?: string;
  /** Extra card style over `commandDialogLook`. */
  style?: Live<ViewStyle | undefined>;
  /** Extra backdrop style over `tone-scrim`. */
  backdropStyle?: ViewStyle;
  class?: string;
}

function normalizeKeywords(item: ToneCommandItem): string[] {
  const raw = typeof item.keywords === "string" ? [item.keywords] : item.keywords ? [...item.keywords] : [];
  if (item.hint) raw.push(item.hint);
  if (item.group) raw.push(item.group);
  return raw.filter((k) => k.length > 0);
}

/** Whether a row would show for `query`, mirroring the base native filter. */
function matchesQuery(item: ToneCommandItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [item.label, ...normalizeKeywords(item)].join(" ").toLowerCase();
  return haystack.includes(q);
}

/**
 * ToneCommandDialog: a search-first command palette wrapping `nsh/base`
 * `Command` inside the base modal `Dialog` with Tone's paper panel.
 */
export function ToneCommandDialog(props: ToneCommandDialogProps) {
  const internalOpen = signal(props.defaultOpen ?? false);
  const open = () => (props.open !== undefined ? props.open : internalOpen());
  const query = signal("");
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  // Each opening starts from an empty query, including app-driven closes.
  effect(() => {
    if (!open() && query() !== "") query.set("");
  });

  const look = () => commandDialogLook({ width: props.width, style: props.style });

  const close = (reason: DialogChangeReason | "select", notifyCancel: boolean) => {
    if (props.open === undefined) internalOpen.set(false);
    if (notifyCancel) props.onCancel?.();
    props.onOpenChange?.({ open: false, reason });
  };

  const run = (entry: CommandEntry) => {
    const item = props.items.find((i) => i.id === entry.id);
    if (!item || item.disabled) return;
    item.onSelect?.();
    props.onSelect?.(item);
    close("select", false);
  };

  const baseItems = () =>
    props.items.map((item) => ({
      id: item.id,
      label: item.label,
      keywords: normalizeKeywords(item),
      group: item.group ?? null,
      // Display-only shortcut label: the wrapper shows Tone's keycap text
      // verbatim rather than binding an NSH keymap keystroke.
      shortcut: null,
      disabled: item.disabled,
      checked: item.checked,
    }));

  const visibleCount = () => props.items.filter((item) => matchesQuery(item, query())).length;

  const renderItem = (entry: CommandEntry) => {
    const item = props.items.find((i) => i.id === entry.id);
    const L = look();
    return (
      <View style={L.rowStyle}>
        {item?.icon ? <ToneIcon name={item.icon} size={16} tint={L.iconTint} /> : null}
        <Text style={L.labelStyle}>{entry.label}</Text>
        {item?.hint ? <Text style={L.hintStyle}>{item.hint}</Text> : null}
        {item?.shortcut ? <ToneKbd label={item.shortcut} size="sm" /> : null}
        {entry.checked ? <ToneIcon name="check" size={14} tint={L.iconTint} /> : null}
      </View>
    );
  };

  const renderGroup = (group: CommandGroup) => (
    <Text style={look().groupHeadingStyle}>{group.heading}</Text>
  );

  const clear = () => {
    query.set("");
    props.onQueryChange?.("");
  };

  return (
    <Dialog
      testID={props.testID}
      open={open()}
      animation="fade"
      accessibilityLabel={props.accessibilityLabel ?? "Command palette"}
      closeOnEscape={false}
      closeOnBackdropPress={props.closeOnBackdropPress ?? true}
      closeOnSwipe={false}
      autoFocus={props.autoFocus ?? true}
      style={look().overlayStyle}
      backdropStyle={{ ...backdropStyle(), ...props.backdropStyle }}
      onOpenChange={(e) => {
        if (props.open === undefined) internalOpen.set(e.open);
        props.onOpenChange?.({ open: e.open, reason: e.reason });
      }}
      onCancel={props.onCancel}
      onOpen={props.onOpen}
      onClose={props.onClose}
    >
      <View testID={id("card")} class={props.class} style={look().cardStyle}>
        <Command
          testID={id("command")}
          items={baseItems()}
          query={query()}
          onQueryChange={(e) => {
            query.set(e.query);
            props.onQueryChange?.(e.query);
          }}
          autoFocus={props.autoFocus ?? true}
          placeholder={props.placeholder ?? "Search commands…"}
          accessibilityLabel={props.accessibilityLabel ?? "Commands"}
          searchAccessibilityLabel={props.searchAccessibilityLabel ?? props.accessibilityLabel ?? "Search commands"}
          separator={false}
          searchBarStyle={look().searchBarStyle}
          searchClass="flex-1 min-w-0"
          searchStyle={look().searchStyle()}
          listStyle={look().listStyle}
          itemClass={look().itemClass}
          separatorStyle={look().separatorStyle}
          groupStyle={{}}
          renderItem={renderItem}
          renderGroup={renderGroup}
          empty={
            <View style={look().emptyStyle}>
              <Text style={look().emptyTextStyle}>{props.emptyLabel ?? "No matching commands"}</Text>
            </View>
          }
          searchPrefix={<ToneIcon name="search" size={15} tint={look().iconTint} />}
          searchSuffix={
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              {query().length > 0 ? (
                <ToneButton
                  testID={id("clear")}
                  variant="ghost"
                  size="icon-xs"
                  icon="x"
                  accessibilityLabel="Clear search"
                  onPress={clear}
                />
              ) : null}
              <ToneButton
                testID={id("close")}
                variant="ghost"
                size="sm"
                accessibilityLabel={props.closeLabel ?? "Close command palette"}
                style={{ height: 28, paddingHorizontal: 6 }}
                onPress={() => close("cancel", true)}
              >
                <ToneKbd label="ESC" size="sm" />
              </ToneButton>
            </View>
          }
          onSelect={({ id: chosen }) => {
            const entry = baseItems().find((i) => i.id === chosen);
            if (entry) run(entry as CommandEntry);
          }}
          onCancel={() => close("cancel", true)}
          footer={
            <View testID={id("footer")} style={look().footerStyle}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <ToneKbd label="↑↓" size="sm" />
                  <Text style={look().footerHintStyle}>Move</Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <ToneKbd label="↵" size="sm" />
                  <Text style={look().footerHintStyle}>Run</Text>
                </View>
              </View>
              <Text style={look().footerCountStyle}>{`${visibleCount()} items`}</Text>
            </View>
          }
        />
      </View>
    </Dialog>
  );
}

export default ToneCommandDialog;
