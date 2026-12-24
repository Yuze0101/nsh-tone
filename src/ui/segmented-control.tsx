/**
 * ToneSegmentedControl — Tone UI's pill switcher for mutually exclusive
 * choices on NSH (`role="radiogroup"` of `role="radio"` segments with a
 * shared-element active capsule).
 *
 * Props follow Tone's `ToneSegmentedControl`: `options` in order, controlled
 * `value` or uncontrolled `defaultValue` (default the first option), `onChange`
 * / `onValueChange`, `size` sm/md/lg, `variant` `floating` (default) or
 * `track`, `fullWidth`, `disabled`, `haptic` / `sound` (accepted for parity),
 * `ariaLabel` / `aria-label` and `locale` for the default "Segmented control"
 * / "分段控制" group name. Each option has a value, string label, optional
 * bundled icon or custom JSX icon, disabled flag and test id override.
 *
 * The active capsule is a solid-paper pill inside the active segment. On
 * selection it travels to the new segment with an NSH `sharedElement` spring
 * (`SEGMENTED_PILL_SPRING`); reduced/instant motion mounts it in place. Labels
 * reserve their semibold width in a hidden grid copy, so switching 500 → 600
 * never shifts the row. Keyboard (roving tab stop): Right/Down moves forward,
 * Left/Up backward, Home/End jump to the first/last enabled option, wrapping
 * and skipping disabled options; moving selects and focuses the target, and
 * scrolls overflowing rows to keep it visible. Space/Enter select the focused
 * segment. The group scrolls horizontally with 12pt native fading edges on
 * the side that has more content; long rows never widen their parent.
 */
import { Scroll, signal, Text, View, type JSX, type KeyEvent, type ViewRef, type ViewStyle } from "nsh";
import {
  read,
  segmentedControlLook,
  SEGMENTED_PILL_SPRING,
  type Live,
  type SegmentedItemState,
  type ToneSegmentedSize,
  type ToneSegmentedVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export type { ToneSegmentedSize, ToneSegmentedVariant };

export interface ToneSegmentedOption<T extends string = string> {
  /** Stable value reported by selection. */
  value: T;
  /** Visible label (also the default reader name). */
  label: string;
  /** Leading bundled Lucide icon or custom JSX node. */
  icon?: ToneIconName | JSX.Element;
  /** The option cannot be selected or focused. */
  disabled?: boolean;
  /** Reader name override (defaults to `label`). */
  accessibilityLabel?: string;
  /** Item test id override (default `${testID}-item-${value}`). */
  testID?: string;
}

export interface ToneSegmentedControlProps<T extends string = string> {
  /** Segments in order. */
  options: ReadonlyArray<ToneSegmentedOption<T>>;
  /** Controlled selected value. */
  value?: T;
  /** Initial value when uncontrolled (default: the first option). */
  defaultValue?: T;
  /** Called with the newly selected value. */
  onChange?: (value: T) => void;
  /** Alias of `onChange` with the same value argument. */
  onValueChange?: (value: T) => void;
  /** Height and type scale: `sm` (default, 32pt), `md` (36pt), `lg` (42pt). */
  size?: Live<ToneSegmentedSize | undefined>;
  /** `floating` (default; transparent host, solid-paper capsule) or `track` (recessed trough). */
  variant?: Live<ToneSegmentedVariant | undefined>;
  /** Segments share the full width (default false: shrink to their labels). */
  fullWidth?: Live<boolean | undefined>;
  /** Disables every segment and dims the host to 45%. */
  disabled?: Live<boolean | undefined>;
  /** Accepted for Tone API parity; NSH has no built-in haptic engine. */
  haptic?: boolean;
  /** Accepted for Tone API parity; NSH has no built-in Tone sound engine. */
  sound?: boolean;
  /** Reader name override for the group. */
  ariaLabel?: string | null;
  /** Reader name override (Tone HTML attribute spelling). */
  "aria-label"?: string | null;
  /** Reader name override (NSH spelling). */
  accessibilityLabel?: string | null;
  /** Locale for the default group name (`zh*` selects 分段控制); default `en`. */
  locale?: Live<string | undefined>;
  /** Root test ID; items default `${testID}-item-${value}`, labels `${itemId}-label`, capsule `${testID}-pill`. */
  testID?: string;
  /** Extra host style merged after the look's (margin, width, etc.). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
}

function sameValue<T extends string>(a: T | undefined, b: T | undefined): boolean {
  return a === b;
}

let segmentedSeq = 0;

export function ToneSegmentedControl<T extends string = string>(props: ToneSegmentedControlProps<T>) {
  const instanceId = ++segmentedSeq;
  const pillKey = `segmented-pill-${instanceId}`;
  const internal = signal<T | undefined>(props.defaultValue ?? props.options[0]?.value);
  const hovered = signal<string | null>(null);
  const itemRefs = new Map<string, ViewRef>();

  const isZh = () => (read(props.locale) ?? "en").toLowerCase().startsWith("zh");
  const resolvedLabel = (): string =>
    props["aria-label"] ?? props.ariaLabel ?? props.accessibilityLabel ?? (isZh() ? "分段控制" : "Segmented control");
  const disabled = () => !!read(props.disabled);
  const controlled = () => props.value !== undefined;
  const currentValue = (): T | undefined => {
    if (props.value !== undefined) return props.value;
    const v = internal();
    return v !== undefined ? v : props.options[0]?.value;
  };
  const isActive = (opt: ToneSegmentedOption<T>) => sameValue(currentValue(), opt.value);
  const itemDisabled = (opt: ToneSegmentedOption<T>) => disabled() || !!opt.disabled;
  const itemState = (opt: ToneSegmentedOption<T>): SegmentedItemState => ({
    active: isActive(opt),
    disabled: itemDisabled(opt),
    rootDisabled: disabled(),
    hovered: hovered() === opt.value,
  });
  const enabledIndices = (): number[] => {
    if (disabled()) return [];
    const list: number[] = [];
    props.options.forEach((opt, idx) => {
      if (!opt.disabled) list.push(idx);
    });
    return list;
  };
  const hasActive = () => props.options.some((opt) => isActive(opt) && !opt.disabled) && !disabled();
  const firstEnabledIdx = () => enabledIndices()[0] ?? 0;
  const isFocusable = (opt: ToneSegmentedOption<T>, idx: number) =>
    !itemDisabled(opt) && (isActive(opt) || (!hasActive() && idx === firstEnabledIdx()));

  const look = segmentedControlLook({
    size: () => read(props.size),
    variant: () => read(props.variant),
    fullWidth: () => read(props.fullWidth),
    disabled,
    style: props.style,
  });

  const itemId = (opt: ToneSegmentedOption<T>) =>
    opt.testID ?? (props.testID ? `${props.testID}-item-${opt.value}` : undefined);

  const selectValue = (next: T) => {
    if (disabled()) return;
    if (sameValue(next, currentValue())) return;
    if (!controlled()) internal.set(next);
    props.onChange?.(next);
    props.onValueChange?.(next);
  };

  const focusItem = (value: string, deferred = false) => {
    const run = () => itemRefs.get(value)?.focus();
    run();
    if (deferred) setTimeout(run, 0);
  };

  const ensureVisible = (value: string) => {
    itemRefs.get(value)?.reveal({ horizontal: "nearest", animated: false });
  };

  const handleKeyDown = (e: KeyEvent, opt: ToneSegmentedOption<T>, idx: number) => {
    if (e.isComposing) return;
    if (disabled() || props.options.length === 0) return;
    const enabled = enabledIndices();
    if (enabled.length === 0) return;
    if (e.key === " " || e.key === "Enter" || e.key === "Spacebar") {
      if (!itemDisabled(opt)) selectValue(opt.value);
      return;
    }
    let nextIdx: number | null = null;
    const pos = enabled.indexOf(idx);
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = enabled[(pos + 1) % enabled.length] ?? null;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = enabled[(pos - 1 + enabled.length) % enabled.length] ?? null;
    } else if (e.key === "Home") {
      nextIdx = enabled[0] ?? null;
    } else if (e.key === "End") {
      nextIdx = enabled[enabled.length - 1] ?? null;
    }
    if (nextIdx === null) return;
    const target = props.options[nextIdx];
    if (!target || target.disabled) return;
    selectValue(target.value);
    focusItem(target.value, true);
    ensureVisible(target.value);
  };

  const handleItemPress = (opt: ToneSegmentedOption<T>) => {
    if (itemDisabled(opt)) return;
    selectValue(opt.value);
    focusItem(opt.value, true);
  };

  return (
    <Scroll
      testID={props.testID}
      horizontal
      scrollbar={false}
      bounces={false}
      fadingEdgeLength={12}
      role="radiogroup"
      accessibilityLabel={resolvedLabel()}
      accessibilityState={{ disabled: disabled() }}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View testID={props.testID ? `${props.testID}-row` : undefined} style={look.rowStyle}>
        {props.options.map((opt, idx) => (
          <View
            testID={itemId(opt)}
            ref={(nodeRef: unknown) => {
              if (nodeRef) itemRefs.set(opt.value, nodeRef as ViewRef);
              else itemRefs.delete(opt.value);
            }}
            focusable={isFocusable(opt, idx)}
            disabled={itemDisabled(opt)}
            role="radio"
            accessibilityLabel={opt.accessibilityLabel ?? opt.label}
            accessibilityState={{ checked: isActive(opt), disabled: itemDisabled(opt) }}
            hitSlop={look.hitSlop}
            onPress={() => handleItemPress(opt)}
            onKeyDown={(e: KeyEvent) => handleKeyDown(e, opt, idx)}
            onMouseEnter={() => {
              if (!itemDisabled(opt)) hovered.set(opt.value);
            }}
            onMouseLeave={() => {
              if (hovered() === opt.value) hovered.set(null);
            }}
            style={look.itemStyle(itemState(opt))}
            hoverStyle={look.itemHoverStyle(itemState(opt))}
            focusVisibleStyle={look.itemFocusVisibleStyle}
          >
            {isActive(opt) ? (
              <View
                testID={props.testID ? `${props.testID}-pill` : undefined}
                sharedElement={look.pillMotion ? pillKey : undefined}
                sharedTransition={look.pillMotion ? SEGMENTED_PILL_SPRING : undefined}
                accessible={false}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={look.pillStyle}
              />
            ) : null}
            <View style={look.contentStyle}>
              {opt.icon !== undefined ? (
                typeof opt.icon === "string" ? (
                  <ToneIcon
                    name={opt.icon as ToneIconName}
                    size={look.iconSize()}
                    tint={look.iconTint(itemState(opt))}
                  />
                ) : (
                  <View style={look.iconWrapStyle}>{opt.icon}</View>
                )
              ) : null}
              <View style={look.labelStackStyle}>
                <Text
                  testID={itemId(opt) ? `${itemId(opt)}-label` : undefined}
                  style={look.labelStyle(itemState(opt))}
                >
                  {opt.label}
                </Text>
                <Text accessible={false} accessibilityElementsHidden style={look.labelSizerStyle()}>
                  {opt.label}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </Scroll>
  );
}

export type SegmentedOption<T extends string = string> = ToneSegmentedOption<T>;
export type SegmentedControlProps<T extends string = string> = ToneSegmentedControlProps<T>;
export const SegmentedControl = ToneSegmentedControl;
export default ToneSegmentedControl;
