/**
 * ToneToggleGroup — Tone UI's toggle button group on `nsh/base` `ToggleGroup`
 * and `ToneToggle` + `toggleGroupLook`.
 *
 * Single (`type="single"`, default; `collapsible` allows clearing to "") or
 * multiple (`type="multiple"`) selection, controlled (`value`) or
 * uncontrolled (`defaultValue`), with `items` declared in order. `variant`
 * and `size` pass to every toggle; the group's track is a recessed pill for
 * `ghost` or a plain row for `outline`; `orientation` picks row/column and
 * the base's arrow keys (one Tab stop).
 */
import { signal, type ViewStyle } from "nsh";
import { ToggleGroup } from "nsh/base";
import {
  read,
  toggleGroupLook,
  type Live,
  type ToneToggleGroupOrientation,
  type ToneToggleSize,
  type ToneToggleVariant,
} from "../looks";
import type { ToneIconName } from "../icons";
import { ToneToggle } from "./toggle";

export type { ToneToggleGroupOrientation };

export type ToneToggleGroupType = "single" | "multiple";
export type ToneToggleGroupValue = string | string[];

export interface ToneToggleGroupItem {
  /** Stable value reported by selection. */
  value: string;
  /** Visible label; omit with `icon` for an icon-only toggle. */
  label?: string;
  /** Leading bundled Lucide icon. */
  icon?: ToneIconName;
  /** Reader name override (defaults to `label`). */
  accessibilityLabel?: string;
  disabled?: boolean;
  /** Item test id override (default `${testID}-item-${value}`). */
  testID?: string;
}

export interface ToneToggleGroupProps {
  /** Toggles in order. */
  items: ReadonlyArray<ToneToggleGroupItem>;
  /** `single` (default): at most one pressed; `multiple`: any number. */
  type?: ToneToggleGroupType;
  /** Controlled value: a string for single, an array for multiple. */
  value?: string | readonly string[];
  /** Initial value when uncontrolled (default: none pressed). */
  defaultValue?: string | readonly string[];
  /** Change event: `{ value }` where value is a string (single) or array (multiple). */
  onChange?: (event: { value: ToneToggleGroupValue }) => void;
  /** Tone-style callback with the new value. */
  onValueChange?: (value: ToneToggleGroupValue) => void;
  /** Single mode only: pressing the active toggle clears the selection to "". */
  collapsible?: boolean;
  /** `ghost` (default, recessed track) or `outline` (raised toggles, no track). */
  variant?: Live<ToneToggleVariant | undefined>;
  /** `sm` / `md` (default) / `lg`, applied to every toggle. */
  size?: Live<ToneToggleSize | undefined>;
  /** Row (default) or column; picks the base's arrow keys and orientation. */
  orientation?: Live<ToneToggleGroupOrientation | undefined>;
  /** Disables every toggle in the group. */
  disabled?: Live<boolean | undefined>;
  /** Group reader name (e.g. "Text alignment"). */
  accessibilityLabel?: Live<string | null | undefined>;
  /** Root id; items default `${testID}-item-${value}`. */
  testID?: string;
  /** Extra track style. */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes appended to the group. */
  class?: string;
}

export function ToneToggleGroup(props: ToneToggleGroupProps) {
  const initialSingle = () => {
    const d = props.defaultValue;
    if (typeof d === "string") return d;
    if (Array.isArray(d)) return d[0] ?? "";
    return "";
  };
  const initialMultiple = () => {
    const d = props.defaultValue;
    if (Array.isArray(d)) return [...d];
    if (typeof d === "string" && d !== "") return [d];
    return [];
  };
  const internalSingle = signal(initialSingle());
  const internalMultiple = signal<string[]>(initialMultiple());

  const multiple = () => (props.type ?? "single") === "multiple";
  const controlled = () => props.value !== undefined;
  const disabled = () => !!read(props.disabled);
  const collapsible = () => props.collapsible === true;
  const variant = () => read(props.variant) as ToneToggleVariant | undefined;
  const size = () => read(props.size) as ToneToggleSize | undefined;
  const orientation = () => (read(props.orientation) ?? "horizontal") as ToneToggleGroupOrientation;

  const singleValue = (): string => {
    if (!controlled()) return internalSingle();
    const v = props.value;
    if (typeof v === "string") return v;
    return v?.[0] ?? "";
  };
  const multipleValue = (): string[] => {
    if (!controlled()) return internalMultiple();
    const v = props.value;
    if (Array.isArray(v)) return [...v];
    return typeof v === "string" && v !== "" ? [v] : [];
  };
  const isPressed = (value: string) => (multiple() ? multipleValue().includes(value) : singleValue() === value);

  const emit = (next: ToneToggleGroupValue) => {
    props.onChange?.({ value: next });
    props.onValueChange?.(next);
  };

  const handleToggle = (itemValue: string, next: boolean) => {
    if (multiple()) {
      const current = multipleValue();
      const has = current.includes(itemValue);
      const updated = next ? (has ? current : [...current, itemValue]) : current.filter((v) => v !== itemValue);
      if (updated.length === current.length && updated.every((v, i) => v === current[i])) return;
      if (!controlled()) internalMultiple.set(updated);
      emit(updated);
      return;
    }
    const current = singleValue();
    if (next) {
      if (current === itemValue) return;
      if (!controlled()) internalSingle.set(itemValue);
      emit(itemValue);
      return;
    }
    if (current !== itemValue) return;
    if (!collapsible()) return;
    if (!controlled()) internalSingle.set("");
    emit("");
  };

  const groupLook = toggleGroupLook({ variant, orientation, style: props.style });

  return (
    <ToggleGroup
      testID={props.testID}
      axis={orientation()}
      disabled={disabled()}
      accessibilityLabel={read(props.accessibilityLabel) ?? undefined}
      class={props.class}
      style={groupLook.style}
    >
      {() =>
        props.items.map((item) => (
          <ToneToggle
            testID={item.testID ?? (props.testID ? `${props.testID}-item-${item.value}` : undefined)}
            label={item.label}
            icon={item.icon}
            accessibilityLabel={item.accessibilityLabel ?? item.label ?? null}
            pressed={isPressed(item.value)}
            disabled={disabled() || !!item.disabled}
            variant={variant()}
            size={size()}
            onChange={(next) => handleToggle(item.value, next)}
          />
        ))
      }
    </ToggleGroup>
  );
}

export default ToneToggleGroup;
