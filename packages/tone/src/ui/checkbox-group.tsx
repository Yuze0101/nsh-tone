/**
 * ToneCheckboxGroup — Tone UI's multi-select checkbox group: a group label,
 * `list` rows or `cards` tiles, controlled `value` or uncontrolled
 * `defaultValue`, `onValueChange`/`onChange`, vertical or horizontal
 * orientation, per-option and group disabled, inline danger error row,
 * English / Chinese default reader names, and Tone's `aria-*` aliases.
 *
 * List rows reuse `ToneCheckbox` (with Tone's caption label / description
 * typography and optional leading icon); cards are pressable `View` tiles
 * with an optional leading icon, body label/description, trailing meta and a
 * `checkboxLook` box, matching Tone's checked accent border, invalid danger
 * edge, hover edge and focus halo. `sound` and `name` are accepted for Tone
 * API parity (NSH has no built-in Tone sound engine or form submission) and
 * error rows render immediately rather than through Tone's collapse motion.
 */
import { signal, Text, View, type ViewStyle } from "nsh";
import {
  checkboxCardLook,
  checkboxGroupLook,
  checkboxLook,
  read,
  toneColor,
  type CheckboxGroupOrientation,
  type CheckboxGroupVariant,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneCheckbox } from "./checkbox";
import { ToneFieldContext, ToneFieldsetContext, ToneFormContext, useToneFormValue } from "./form-context";

export interface ToneCheckboxGroupOption {
  value: string;
  label: string;
  description?: string;
  /** Leading Lucide icon from the bundled Tone subset. */
  icon?: ToneIconName;
  /** Trailing tabular note in card tiles (counts, tiers). */
  meta?: string;
  disabled?: boolean;
  /** Item test ID override; defaults to `${group testID}-item-${value}`. */
  testID?: string;
}

export interface ToneCheckboxGroupProps {
  options: ReadonlyArray<ToneCheckboxGroupOption>;
  /** Controlled selected values; keep the array in the parent and update in `onValueChange`. */
  value?: Live<ReadonlyArray<string> | undefined>;
  /** Uncontrolled initial selected values (used when `value` is absent). */
  defaultValue?: ReadonlyArray<string>;
  /** Fired with the next value array (in option-toggle order). */
  onValueChange?: (value: string[]) => void;
  /** Convenience alias of `onValueChange` for NSH consistency. */
  onChange?: (value: string[]) => void;
  label?: Live<string | undefined>;
  /** `vertical` (default) or `horizontal` (wrapping rows / equal-grow cards). */
  orientation?: Live<CheckboxGroupOrientation | undefined>;
  /** `list` (default) plain checkbox rows or `cards` border tiles. */
  variant?: Live<CheckboxGroupVariant | undefined>;
  disabled?: Live<boolean | undefined>;
  required?: Live<boolean | undefined>;
  /** Accepted for Tone API parity; NSH has no built-in Tone sound engine. */
  sound?: boolean;
  /** Group DOM-style id (`nativeID` on the group view). */
  id?: string;
  /** Accepted for Tone API parity; NSH has no form submission. */
  name?: string;
  /** Danger edge / invalid state; a non-empty string also shows the inline error row. */
  error?: Live<string | boolean | null | undefined>;
  /** Locale for the default reader name (`zh*` selects Chinese); default `en`. */
  locale?: Live<string | undefined>;
  ariaLabel?: string | null;
  "aria-label"?: string | null;
  accessibilityLabel?: string | null;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  "aria-labelledby"?: string;
  className?: string;
  class?: string;
  testID?: string;
  /** Extra style for the option container. */
  style?: Live<ViewStyle | undefined>;
  /** Extra style for the outer label + options + error wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
}

function safeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

/**
 * ToneCheckboxGroup: multi-select checkboxes in list or card layout with
 * group label, invalid/disabled states, optional icons/meta and inline error.
 */
export function ToneCheckboxGroup(props: ToneCheckboxGroupProps) {
  const internal = signal<string[]>([...(props.defaultValue ?? [])]);
  const field = ToneFieldContext();
  const fieldset = ToneFieldsetContext();
  const form = ToneFormContext();

  const isZh = () => (read(props.locale) ?? "en").toLowerCase().startsWith("zh");
  const disabled = () => !!read(props.disabled) || !!field?.disabled() || !!fieldset?.disabled();
  const required = () => !!read(props.required);
  const hasError = () => {
    const e = read(props.error);
    return Boolean(e) || props["aria-invalid"] === true || props["aria-invalid"] === "true";
  };
  const errorMessage = (): string | undefined => {
    const e = read(props.error);
    return typeof e === "string" && e.length > 0 ? e : undefined;
  };
  const labelText = (): string | undefined => {
    const l = read(props.label);
    if (l === undefined || l === "") return undefined;
    return required() ? `${l} *` : l;
  };
  const groupName = (): string => {
    const explicit = props.accessibilityLabel ?? props.ariaLabel ?? props["aria-label"];
    if (explicit) return explicit;
    const l = read(props.label);
    if (l !== undefined && l !== "") return l;
    return isZh() ? "复选框组" : "Checkbox group";
  };
  const current = (): ReadonlyArray<string> => read(props.value) ?? internal();
  const resolvedName = props.name ?? field?.name;
  useToneFormValue(resolvedName, () => current());
  const isChecked = (value: string) => current().includes(value);
  const itemDisabled = (opt: ToneCheckboxGroupOption) => disabled() || !!opt.disabled;
  const itemTestID = (opt: ToneCheckboxGroupOption) =>
    opt.testID ?? (props.testID ? `${props.testID}-item-${safeId(opt.value)}` : undefined);
  const commit = (next: string[]) => {
    if (read(props.value) === undefined) internal.set(next);
    props.onValueChange?.(next);
    props.onChange?.(next);
  };
  const applyToggle = (opt: ToneCheckboxGroupOption, on: boolean) => {
    if (itemDisabled(opt)) return;
    const values = current();
    const present = values.includes(opt.value);
    if (on === present) return;
    commit(on ? [...values, opt.value] : values.filter((v) => v !== opt.value));
  };

  const variant = () => read(props.variant) ?? "list";
  const orientation = () => read(props.orientation) ?? "vertical";
  const group = checkboxGroupLook({ variant, orientation });

  return (
    <View style={{ ...group.rootStyle, ...(read(props.wrapperStyle) ?? {}) }}>
      {labelText() !== undefined ? (
        <Text testID={props.testID ? `${props.testID}-label` : undefined} style={group.labelStyle}>
          {labelText()}
        </Text>
      ) : null}
      <View
        testID={props.testID}
        nativeID={props.id}
        role="group"
        class={props.className ?? props.class}
        accessibilityLabel={groupName()}
        accessibilityDescription={errorMessage() ?? props["aria-describedby"] ?? undefined}
        accessibilityState={{ disabled: disabled(), invalid: hasError() }}
        style={{ ...group.groupStyle, ...(read(props.style) ?? {}) }}
      >
        {props.options.map((opt) => {
          const itemID = itemTestID(opt);
          const checked = () => isChecked(opt.value);
          const itemOff = () => itemDisabled(opt);
          if (variant() === "cards") {
            const card = checkboxCardLook({
              checked,
              disabled: itemOff,
              invalid: hasError,
              multiline: !!opt.description,
              grow: orientation() === "horizontal",
            });
            const box = checkboxLook({
              checked,
              disabled: itemOff,
              invalid: hasError,
              size: () => "md",
            });
            return (
              <View
                testID={itemID}
                focusable={!itemOff()}
                disabled={itemOff()}
                role="checkbox"
                accessibilityLabel={opt.label}
                accessibilityHint={opt.description}
                accessibilityDescription={opt.description}
                accessibilityState={{ checked: checked(), disabled: itemOff(), invalid: hasError() }}
                onPress={() => applyToggle(opt, !checked())}
                style={card.style}
                hoverStyle={card.hoverStyle}
                activeStyle={card.activeStyle}
                focusVisibleStyle={card.focusVisibleStyle}
                disabledStyle={card.disabledStyle}
              >
                <View style={card.bodyStyle}>
                  {opt.icon !== undefined ? (
                    <ToneIcon
                      name={opt.icon}
                      size={16}
                      tint={toneColor("tone-ink-muted")}
                    />
                  ) : null}
                  <View style={card.textStyle}>
                    <Text style={card.labelStyle}>{opt.label}</Text>
                    {opt.description !== undefined ? (
                      <Text style={card.descriptionStyle}>{opt.description}</Text>
                    ) : null}
                  </View>
                </View>
                <View style={card.trailingStyle}>
                  {opt.meta !== undefined ? <Text style={card.metaStyle}>{opt.meta}</Text> : null}
                  <View
                    testID={itemID ? `${itemID}-indicator` : undefined}
                    style={box.indicatorStyle}
                  >
                    {checked() ? (
                      <ToneIcon
                        testID={itemID ? `${itemID}-mark` : undefined}
                        name="check"
                        size={11}
                        strokeWidth={2.4}
                        tint={toneColor(hasError() ? "tone-ink-on-danger" : "tone-ink-on-accent")}
                      />
                    ) : null}
                  </View>
                </View>
              </View>
            );
          }
          return (
            <ToneCheckbox
              testID={itemID}
              label={opt.label}
              description={opt.description}
              checked={checked()}
              disabled={itemOff()}
              invalid={hasError()}
              onCheckedChange={(next) => applyToggle(opt, next)}
            >
              <View style={group.listBodyStyle}>
                <View style={group.listLabelRowStyle}>
                  {opt.icon !== undefined ? (
                    <ToneIcon
                      name={opt.icon}
                      size={14}
                      tint={toneColor("tone-ink-muted")}
                    />
                  ) : null}
                  <Text style={group.listLabelStyle({ disabled: itemOff, multiline: !!opt.description })}>
                    {opt.label}
                  </Text>
                </View>
                {opt.description !== undefined ? (
                  <Text style={group.listDescriptionStyle}>{opt.description}</Text>
                ) : null}
              </View>
            </ToneCheckbox>
          );
        })}
      </View>
      {errorMessage() !== undefined ? (
        <View
          testID={props.testID ? `${props.testID}-error` : undefined}
          role="alert"
          style={group.errorRowStyle}
        >
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={group.errorTextStyle}>{errorMessage()}</Text>
        </View>
      ) : null}
    </View>
  );
}

export type CheckboxGroupOption = ToneCheckboxGroupOption;
export type CheckboxGroupProps = ToneCheckboxGroupProps;
export const CheckboxGroup = ToneCheckboxGroup;
export default ToneCheckboxGroup;
