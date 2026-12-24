/**
 * ToneSelect — Tone UI's select on `nsh/base` `Select`.
 *
 * A recessed picker trigger (`pickerLook`) showing the chosen label or
 * placeholder, a chevron that turns while open, optional clear button,
 * searchable popup (`listboxPopupLook` / `listboxSearchStyle`) and option rows
 * with descriptions/icons; label, description and inline error framing;
 * controlled/uncontrolled value; invalid/disabled states and the base
 * select's keyboard/typeahead/screen-reader behavior.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Select, type SelectEntry, type SelectGroup } from "nsh/base";
import {
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  listboxPopupLook,
  listboxSearchStyle,
  pickerLook,
  read,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export interface ToneSelectOption {
  value: string;
  label: string;
  description?: string;
  group?: string;
  icon?: ToneIconName;
  disabled?: boolean;
}

export interface ToneSelectProps {
  options: ReadonlyArray<ToneSelectOption>;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (e: { value: string | null }) => void;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  emptyText?: string;
  label?: string;
  description?: string;
  error?: string | boolean | null;
  invalid?: boolean;
  required?: boolean;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  cleanable?: boolean;
  /** Controlled open state; without it the select owns it. */
  open?: boolean | null;
  onOpenChange?: (e: { open: boolean }) => void;
  presentation?: "auto" | "popover" | "sheet";
  placement?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  offset?: number;
  margin?: number;
  accessibilityLabel?: string | null;
  testID?: string;
  style?: Live<ViewStyle | undefined>;
  triggerStyle?: Live<ViewStyle | undefined>;
  wrapperStyle?: Live<ViewStyle | undefined>;
  class?: string;
}

/**
 * ToneSelect: a Tone-styled select with a recessed trigger, optional search
 * and clear, grouped/searchable listbox popup and error framing.
 */
export function ToneSelect(props: ToneSelectProps) {
  const internalValue = signal<string | null>(props.defaultValue ?? null);
  const internalOpen = signal(props.open === true);
  const selected = () => (props.value !== undefined ? props.value : internalValue());
  const open = () => (props.open !== undefined ? props.open === true : internalOpen());
  const disabled = () => !!props.disabled;
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () => (typeof props.error === "string" && props.error.length > 0 ? props.error : undefined);
  const findOption = (value: string | null | undefined): ToneSelectOption | undefined =>
    value == null ? undefined : props.options.find((o) => o.value === value);
  const selectedOption = () => findOption(selected());
  const triggerText = () => selectedOption()?.label ?? props.placeholder ?? "Select…";
  const hasValue = () => selectedOption() !== undefined;
  const look = pickerLook({
    open,
    invalid,
    disabled,
    size: () => props.size ?? "md",
    style: () => ({
      ...(props.cleanable ? { paddingEnd: 48 } : { paddingEnd: 12 }),
      ...(read(props.triggerStyle) ?? {}),
    }),
  });
  const triggerIconSize = () => (props.size === "sm" ? 14 : props.size === "lg" ? 18 : 16);
  const sizeHeight = () => (props.size === "sm" ? 32 : props.size === "lg" ? 42 : 36);
  const closeIfOpen = () => {
    if (props.open === undefined) internalOpen.set(false);
    props.onOpenChange?.({ open: false });
  };

  const renderItem = (item: SelectEntry) => {
    const opt = findOption(item.value);
    const isSelected = selected() === item.value;
    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexGrow: 1 }}>
        {opt?.icon ? (
          <ToneIcon name={opt.icon} size={14} tint={toneColor(item.disabled ? "tone-ink-disabled" : "tone-ink-muted")} />
        ) : null}
        <View style={{ flexDirection: "column", gap: 1, flexGrow: 1, flexShrink: 1 }}>
          <Text style={{ fontSize: 13, color: toneColor(item.disabled ? "tone-ink-disabled" : "tone-ink"), fontWeight: isSelected ? 500 : 400, numberOfLines: 1 }}>
            {opt?.label ?? item.title}
          </Text>
          {opt?.description ? (
            <Text style={{ fontSize: 12, color: toneColor("tone-ink-muted"), numberOfLines: 1 }}>{opt.description}</Text>
          ) : null}
        </View>
        {isSelected ? <ToneIcon name="check" size={14} tint={toneColor("tone-ink")} /> : null}
      </View>
    );
  };

  const renderGroup = (group: SelectGroup) => (
    <Text style={{ fontSize: 12, fontWeight: 500, color: toneColor("tone-ink-muted"), paddingHorizontal: 8, paddingTop: 6, paddingBottom: 2 }}>
      {group.title}
    </Text>
  );

  return (
    <View style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }}>
      {props.label !== undefined ? (
        <Text style={fieldLabelStyle()}>{props.required ? `${props.label} *` : props.label}</Text>
      ) : null}
      <Select
        testID={props.testID}
        items={props.options.map((o) => ({ value: o.value, title: o.label, group: o.group ?? null, disabled: !!o.disabled }))}
        value={selected()}
        onChange={(e) => {
          if (props.value === undefined) internalValue.set(e.value);
          props.onChange?.(e);
          props.onValueChange?.(e.value);
        }}
        open={props.open}
        onOpenChange={(e) => {
          if (props.open === undefined) internalOpen.set(e.open);
          props.onOpenChange?.({ open: e.open });
        }}
        placeholder={props.placeholder ?? "Select…"}
        searchable={props.searchable}
        searchPlaceholder={props.searchPlaceholder}
        searchAccessibilityLabel={props.searchPlaceholder}
        searchTestID={props.testID ? `${props.testID}-search` : undefined}
        cleanable={props.cleanable}
        clearButtonAccessibilityLabel="Clear"
        clearButton={<ToneIcon name="x" size={14} tint={toneColor("tone-ink-faint")} />}
        clearButtonStyle={{
          position: "absolute",
          end: 8,
          top: (sizeHeight() - 22) / 2,
          width: 22,
          height: 22,
          alignItems: "center",
          justifyContent: "center",
        }}
        disabled={disabled()}
        accessibilityLabel={props.accessibilityLabel ?? props.label ?? undefined}
        presentation={props.presentation}
        placement={props.placement ?? "bottom"}
        align={props.align ?? "start"}
        offset={props.offset ?? 4}
        margin={props.margin ?? 8}
        popupStyle={listboxPopupLook()}
        popupStartingStyle={{ opacity: 0 }}
        popupEndingStyle={{ opacity: 0 }}
        backdropStyle={{ backgroundColor: toneColor("tone-scrim") }}
        itemClass="rounded-md px-2 focus:bg-tone-bg-hover selected:bg-tone-bg-selected disabled:opacity-45"
        searchStyle={listboxSearchStyle()}
        empty={<Text style={{ fontSize: 13, color: toneColor("tone-ink-muted"), paddingHorizontal: 8, paddingVertical: 12 }}>{props.emptyText ?? "No results"}</Text>}
        renderItem={renderItem}
        renderGroup={renderGroup}
        trigger={
          <View
            testID={props.testID ? `${props.testID}-trigger` : undefined}
            {...look}
            class={[props.class, look.class].filter(Boolean).join(" ")}
            style={{ ...look.style, width: "100%", justifyContent: "space-between", ...(read(props.style) ?? {}) }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexGrow: 1, flexShrink: 1 }}>
              {selectedOption()?.icon ? (
                <ToneIcon name={selectedOption()!.icon!} size={triggerIconSize()} tint={toneColor("tone-ink-muted")} />
              ) : null}
              <Text
                testID={props.testID ? `${props.testID}-label` : undefined}
                style={{
                  fontSize: props.size === "sm" ? 13 : props.size === "lg" ? 15 : 14,
                  color: toneColor(hasValue() ? "tone-ink" : "tone-ink-faint"),
                  flexShrink: 1,
                  numberOfLines: 1,
                }}
              >
                {triggerText()}
              </Text>
            </View>
            <ToneIcon
              name="chevron-down"
              size={triggerIconSize()}
              tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")}
              style={{ transform: open() ? "rotate(180deg)" : "rotate(0deg)", transitionProperty: "transform", transitionDuration: 160 }}
            />
          </View>
        }
      />
      {errorMessage() ? (
        <View role="alert" style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : props.description ? (
        <Text style={fieldDescriptionStyle()}>{props.description}</Text>
      ) : null}
    </View>
  );
}

export default ToneSelect;
