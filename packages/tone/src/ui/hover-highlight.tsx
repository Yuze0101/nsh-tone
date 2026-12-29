/**
 * ToneHoverHighlight — Tone UI's shared highlight list on NSH Views.
 *
 * A vertical or horizontal list of pressable rows whose highlight background
 * (10pt-radius absolute fill, behind the content) sits on the hovered or
 * focused row, falling back to the active row; it travels between rows with
 * an NSH `sharedElement` spring (`HOVER_HIGHLIGHT_SPRING`, Tone's snappy
 * spring) and mounts in place under reduced/instant motion. Rows show an
 * optional 16pt icon (bundled name or custom JSX, 75% opacity), a 14pt label
 * (400 secondary → 500 ink active, ink while hovered/focused) and optional
 * 13pt muted meta. Roles: `listbox` makes rows `option`s with selected state;
 * otherwise rows are buttons and the active row is `current`. Keyboard
 * roving: Up/Down (or Left/Right flipped in RTL) wraps, Home/End jump.
 */
import {
  locale as nshLocale,
  signal,
  Text,
  View,
  type JSX,
  type KeyEvent,
  type Signal,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import {
  HOVER_HIGHLIGHT_SPRING,
  hoverHighlightLook,
  read,
  resolveHoverHighlightNextIndex,
  resolveHoverHighlightOrientation,
  resolveHoverHighlightRole,
  resolveHoverHighlightTargetId,
  type HoverHighlightItemState,
  type Live,
  type ToneHoverHighlightOrientation,
  type ToneHoverHighlightRole,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export type {
  ToneHoverHighlightOrientation,
  ToneHoverHighlightRole,
};
export type ToneHoverHighlightItemState = HoverHighlightItemState;
export type ToneHoverHighlightMeta =
  | string
  | JSX.Element
  | ((state: ToneHoverHighlightItemState) => string | JSX.Element | null);

/** A bundled Lucide icon name or custom JSX glyph. */
export type ToneHoverHighlightIcon = ToneIconName | JSX.Element;

export interface ToneHoverHighlightItem {
  /** Stable row id passed to `onSelect` and compared with `activeId`. */
  id: string;
  /** Row label: a string (styled, truncated) or custom JSX. */
  label: string | JSX.Element;
  /** Optional secondary metadata shown at the row end, or a function of the row state. */
  meta?: ToneHoverHighlightMeta;
  /** Optional leading icon (bundled name rendered at 16pt or custom JSX). */
  icon?: ToneHoverHighlightIcon;
}

export interface ToneHoverHighlightProps {
  /** Rows in display order. */
  items: ReadonlyArray<ToneHoverHighlightItem>;
  /** Controlled active row id (receives the selected highlight when nothing is hovered). */
  activeId?: Live<string | undefined>;
  /** Called with the row id when pressed. */
  onSelect?: (id: string) => void;
  /** Column (default) or inline horizontal row. */
  orientation?: Live<ToneHoverHighlightOrientation | undefined>;
  /** Optional ARIA role: `listbox` (rows become `option`s with selected state), `menu` or `group`. */
  role?: ToneHoverHighlightRole;
  /** Accessible name for the list (Tone spelling). */
  ariaLabel?: string | null;
  /** Accessible name for the list (HTML attribute spelling). */
  "aria-label"?: string | null;
  /** Accessible name for the list (NSH spelling). */
  accessibilityLabel?: string | null;
  /** Locale used to infer RTL direction when `rtl` is unset (default NSH locale). */
  locale?: Live<string | undefined>;
  /** Force RTL direction and horizontal key mirroring (NSH addition). */
  rtl?: Live<boolean | undefined>;
  /** Extra class names. */
  className?: string;
  /** Extra class names (NSH spelling). */
  class?: string;
  /** Extra style merged after the look's. */
  style?: Live<ViewStyle | undefined>;
  /** Optional wrapper around each row (for example a context menu trigger). */
  wrapRow?: (item: ToneHoverHighlightItem, row: JSX.Element) => JSX.Element;
  /** Root test ID; rows `${testID}-item-${id}`, labels `-label`, metas `-meta`, icons `-icon`, highlight `-highlight`. */
  testID?: string;
}

const RTL_BASE_LANGS = new Set(["ar", "he", "iw", "fa", "ur", "ps", "sd", "ug", "yi"]);

function isRtlLocale(value: string): boolean {
  const base = value.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return RTL_BASE_LANGS.has(base);
}

let hoverHighlightSeq = 0;

export function ToneHoverHighlight(props: ToneHoverHighlightProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const instanceId = ++hoverHighlightSeq;
  const highlightKey = `hover-highlight-${instanceId}`;
  const items = (): ReadonlyArray<ToneHoverHighlightItem> => props.items ?? [];
  const orientation = () => resolveHoverHighlightOrientation(read(props.orientation));
  const rtl = () => {
    const explicit = read(props.rtl);
    if (explicit !== undefined) return explicit;
    const loc = String(read(props.locale) ?? nshLocale() ?? "en");
    return isRtlLocale(loc);
  };
  const role = () => resolveHoverHighlightRole(props.role);
  const isListbox = () => role() === "listbox";
  const activeId = () => read(props.activeId) ?? null;
  const resolvedLabel = () => {
    const value = props["aria-label"] ?? props.ariaLabel ?? props.accessibilityLabel;
    return value ?? undefined;
  };

  const look = hoverHighlightLook({
    orientation,
    rtl: () => rtl(),
    style: props.style,
  });

  const hoveredId = signal<string | null>(null);
  // Per-row hovered flags: moving the pointer between rows flips only those two
  // rows, so other rows' meta slots (e.g. a running spinner) stay untouched.
  const hoveredFlags = new Map<string, Signal<boolean>>();
  const hoveredFlag = (id: string): Signal<boolean> => {
    let flag = hoveredFlags.get(id);
    if (!flag) {
      flag = signal(false);
      hoveredFlags.set(id, flag);
    }
    return flag;
  };
  const setHovered = (next: string | null): void => {
    const previous = hoveredId();
    if (previous === next) return;
    if (previous !== null) hoveredFlag(previous).set(false);
    if (next !== null) hoveredFlag(next).set(true);
    hoveredId.set(next);
  };
  const highlightId = () => resolveHoverHighlightTargetId(hoveredId(), activeId());
  const isActive = (id: string) => activeId() === id;
  const isHovered = (id: string) => hoveredId() === id;
  const isHighlighted = (id: string) => highlightId() === id;
  const itemState = (id: string) => ({
    active: isActive(id),
    hovered: isHovered(id),
    highlighted: isHighlighted(id),
  });
  /** State handed to a function meta: each field is a getter, and hovered uses
   * the row-local flag so an unrelated row's meta is not invalidated. */
  const metaState = (id: string): ToneHoverHighlightItemState => ({
    get active() {
      return isActive(id);
    },
    get hovered() {
      return hoveredFlag(id)();
    },
    get highlighted() {
      return isHighlighted(id);
    },
  });

  const itemRefs = new Map<string, ViewRef>();
  const focusItem = (id: string) => {
    itemRefs.get(id)?.focus();
  };

  const handleKeyDown = (e: KeyEvent, item: ToneHoverHighlightItem, index: number) => {
    if (e.isComposing) return;
    const list = items();
    const nextIndex = resolveHoverHighlightNextIndex(
      e.key,
      index,
      list.length,
      orientation(),
      rtl(),
    );
    if (nextIndex === null) return;
    const target = list[nextIndex];
    if (target) focusItem(target.id);
  };

  const renderItem = (item: () => ToneHoverHighlightItem, index: () => number): JSX.Element => {
    const id = () => item().id;
    const row = (
      <View
        testID={base(`item-${id()}`)}
        ref={(node: unknown) => {
          const rowId = id();
          if (node) itemRefs.set(rowId, node as ViewRef);
          else itemRefs.delete(rowId);
        }}
        role={isListbox() ? "option" : "button"}
        focusable
        accessibilityState={
          isListbox()
            ? { selected: isActive(id()) }
            : isActive(id())
              ? { current: true }
              : undefined
        }
        hitSlop={look.itemHitSlop}
        onPress={() => props.onSelect?.(id())}
        onMouseEnter={() => setHovered(id())}
        onFocus={() => setHovered(id())}
        onBlur={() => {
          if (hoveredId() === id()) setHovered(null);
        }}
        onKeyDown={(e: KeyEvent) => handleKeyDown(e, item(), index())}
        style={look.itemStyle(itemState(id()))}
        focusVisibleStyle={look.itemFocusVisibleStyle}
      >
        <If when={isHighlighted(id())}>
          {() => (
            <View
              testID={base("highlight")}
              sharedElement={look.highlightMotion ? highlightKey : undefined}
              sharedTransition={look.highlightMotion ? HOVER_HIGHLIGHT_SPRING : undefined}
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={look.highlightStyle(isActive(id()))}
            />
          )}
        </If>
        <View style={look.contentStyle}>
          {item().icon !== undefined ? (
            <View testID={base(`item-${id()}-icon`)} style={look.iconStyle}>
              {typeof item().icon === "string" ? (
                <ToneIcon
                  name={item().icon as ToneIconName}
                  size={look.iconSize}
                  tint={look.iconTint(itemState(id()))}
                />
              ) : (
                item().icon
              )}
            </View>
          ) : null}
          {typeof item().label === "string" ? (
            <Text testID={base(`item-${id()}-label`)} style={look.labelStyle(itemState(id()))}>
              {item().label}
            </Text>
          ) : (
            <View testID={base(`item-${id()}-label`)} style={look.labelWrapStyle}>
              {item().label}
            </View>
          )}
        </View>
        {item().meta !== undefined
          ? (() => {
              const raw = item().meta;
              const meta = typeof raw === "function" ? raw(metaState(id())) : raw;
              if (meta === null || meta === undefined) return null;
              return typeof meta === "string" ? (
                <Text testID={base(`item-${id()}-meta`)} style={look.metaStyle}>
                  {meta}
                </Text>
              ) : (
                <View testID={base(`item-${id()}-meta`)} style={look.metaWrapStyle}>
                  {meta}
                </View>
              );
            })()
          : null}
      </View>
    );
    return props.wrapRow ? props.wrapRow(item(), row) : row;
  };

  return (
    <View
      testID={props.testID}
      role={role()}
      accessibilityLabel={resolvedLabel()}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
      onMouseLeave={() => setHovered(null)}
    >
      <Each of={items()} key={(item) => item.id}>
        {(item, index) => renderItem(item, index)}
      </Each>
    </View>
  );
}

export default ToneHoverHighlight;
export const HoverHighlight = ToneHoverHighlight;
export type HoverHighlightProps = ToneHoverHighlightProps;
export type HoverHighlightItem = ToneHoverHighlightItem;
export type HoverHighlightIcon = ToneHoverHighlightIcon;
export type HoverHighlightOrientation = ToneHoverHighlightOrientation;
export type HoverHighlightRole = ToneHoverHighlightRole;
