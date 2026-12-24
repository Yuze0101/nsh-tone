/**
 * ToneCombobox — Tone UI's searchable combobox on `nsh/base` `Combobox`.
 *
 * The same recessed field well as ToneSelect, with an editable input that
 * filters the list as the user types, single or multiple values (selected
 * values become chips in the prefix), clearable, loading, controlled or
 * internal query (with `onSearch` / `shouldFilter` for remote search), label /
 * description / inline error framing and Tone's listbox popup/rows.
 */
import { signal, Text, View, type JSX, type InputStyle, type ViewStyle } from "nsh";
import { Combobox, type ComboboxProps, type SelectEntry, type SelectGroup } from "nsh/base";
import {
  dangerFocusRing,
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  inputFocusRing,
  listboxPopupLook,
  read,
  toneColor,
  toneFinishes,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export interface ToneComboboxOption {
  value: string;
  label: string;
  description?: string;
  group?: string;
  icon?: ToneIconName;
  /** Extra search words matched besides the label. */
  keywords?: string[];
  disabled?: boolean;
}

export interface ToneComboboxProps {
  options: ReadonlyArray<ToneComboboxOption>;
  /** Controlled value: a string (single) or array of values (multiple). */
  value?: string | string[];
  defaultValue?: string | string[];
  /** NSH-style change event (always an array; single mode has 0 or 1). */
  onChange?: (e: { value: string[] }) => void;
  /** Tone-style change callback: a string in single mode, an array in multiple mode. */
  onValueChange?: (value: string | string[]) => void;
  onConfirm?: (e: { value: string[] }) => void;
  multiple?: boolean;
  placeholder?: string;
  emptyText?: string;
  label?: string;
  description?: string;
  error?: string | boolean | null;
  invalid?: boolean;
  required?: boolean;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  /** Show the Clear button when at least one value is chosen. */
  clearable?: boolean;
  /** Show a loading state in the list (with remote search). */
  loading?: boolean;
  /** The user typed in the input (for remote search). */
  onSearch?: (query: string) => void;
  /** Local filtering by query (default true; false when only `onSearch` is given). */
  shouldFilter?: boolean;
  query?: string | null;
  defaultQuery?: string;
  onQueryChange?: (e: { query: string }) => void;
  open?: boolean | null;
  onOpenChange?: (e: { open: boolean }) => void;
  /** How many selected chips show before collapsing into `+N` (multiple). */
  maxVisibleTags?: number;
  presentation?: "auto" | "popover" | "sheet";
  placement?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  offset?: number;
  margin?: number;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  footer?: JSX.Element;
  accessibilityLabel?: string | null;
  testID?: string;
  style?: Live<ViewStyle | undefined>;
  wrapperStyle?: Live<ViewStyle | undefined>;
  class?: string;
}

function normalizeValue(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  if (Array.isArray(value)) return value;
  return value === "" ? [] : [value];
}

/**
 * ToneCombobox: an editable searchable choice field with single or multiple
 * selection, chips, clear button, loading/remote search and inline error.
 */
export function ToneCombobox(props: ToneComboboxProps) {
  const internal = signal<string[]>(normalizeValue(props.defaultValue));
  const internalOpen = signal(props.open === true);
  const current = () => (props.value !== undefined ? normalizeValue(props.value) : internal());
  const open = () => (props.open !== undefined ? props.open === true : internalOpen());
  const multiple = () => !!props.multiple;
  const disabled = () => !!props.disabled;
  const size = () => props.size ?? "md";
  const height = () => (size() === "sm" ? 32 : size() === "lg" ? 42 : 36);
  const fontSize = () => (size() === "sm" ? 13 : size() === "lg" ? 15 : 14);
  const iconSize = () => (size() === "sm" ? 14 : size() === "lg" ? 18 : 16);
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () => (typeof props.error === "string" && props.error.length > 0 ? props.error : undefined);
  const findOption = (value: string): ToneComboboxOption | undefined => props.options.find((o) => o.value === value);
  const maxTags = () => props.maxVisibleTags ?? 3;
  const visibleValues = () => current().slice(0, maxTags());
  const hiddenCount = () => Math.max(0, current().length - maxTags());

  const handleChange = (e: { value: string[] }) => {
    if (props.value === undefined) internal.set(e.value);
    props.onChange?.(e);
    props.onValueChange?.(multiple() ? e.value : (e.value[0] ?? ""));
  };

  const renderItem = (item: SelectEntry) => {
    const opt = findOption(item.value);
    const isSelected = current().includes(item.value);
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

  const chips = () =>
    multiple() && current().length > 0 ? (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 }}>
        {visibleValues().map((v) => (
          <View style={{ flexDirection: "row", alignItems: "center", height: 22, paddingHorizontal: 6, borderRadius: 6, backgroundColor: toneColor("tone-accent-soft"), borderWidth: 1, borderColor: toneColor("tone-border-subtle") }}>
            <Text style={{ fontSize: 12, color: toneColor("tone-ink"), numberOfLines: 1 }}>{findOption(v)?.label ?? v}</Text>
          </View>
        ))}
        {hiddenCount() > 0 ? (
          <View style={{ height: 22, paddingHorizontal: 6, borderRadius: 6, backgroundColor: toneColor("tone-bg-muted"), alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 12, color: toneColor("tone-ink-muted") }}>{`+${hiddenCount()}`}</Text>
          </View>
        ) : null}
      </View>
    ) : undefined;

  const prefixSlot = () =>
    props.prefix || chips() ? (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 }}>
        {props.prefix}
        {chips()}
      </View>
    ) : undefined;

  const inputStyle = (): InputStyle => ({
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 40,
    height: height() - 2,
    fontSize: fontSize(),
    color: toneColor("tone-ink"),
    placeholderColor: toneColor("tone-ink-faint"),
    caretColor: toneColor("tone-control-accent"),
  });

  const clearButton = <ToneIcon name="x" size={14} tint={toneColor("tone-ink-faint")} />;
  const toggleButton = (
    <View
      testID={props.testID ? `${props.testID}-toggle` : undefined}
      style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center", borderRadius: 6 }}
      hoverStyle={{ backgroundColor: toneColor("tone-bg-hover") }}
    >
      <ToneIcon
        name="chevron-down"
        size={iconSize()}
        tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")}
        style={{ transform: open() ? "rotate(180deg)" : "rotate(0deg)", transitionProperty: "transform", transitionDuration: 160 }}
      />
    </View>
  );

  const rootStyle = (): ViewStyle => ({
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: height(),
    height: multiple() && current().length > 0 ? undefined : height(),
    paddingStart: 10,
    paddingEnd: 4,
    borderRadius: 10,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: toneColor(invalid() ? "tone-danger" : open() ? "tone-control-accent" : "tone-border-control"),
    backgroundColor: toneColor("tone-bg-input"),
    boxShadow: invalid() ? dangerFocusRing() : open() ? inputFocusRing() : toneFinishes().elevation.inputTrough,
    transitionProperty: "border-color, box-shadow, background-color",
    transitionDuration: 110,
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
    ...read(props.style),
  });

  return (
    <View style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }}>
      {props.label !== undefined ? (
        <Text style={fieldLabelStyle()}>{props.required ? `${props.label} *` : props.label}</Text>
      ) : null}
      <Combobox
        testID={props.testID}
        items={props.options.map((o) => ({ value: o.value, title: o.label, keywords: o.keywords, group: o.group ?? null, disabled: !!o.disabled }))}
        multiple={multiple()}
        value={current()}
        onChange={handleChange}
        onConfirm={(e) => props.onConfirm?.(e)}
        open={props.open}
        onOpenChange={(e) => {
          if (props.open === undefined) internalOpen.set(e.open);
          props.onOpenChange?.({ open: e.open });
        }}
        placeholder={props.placeholder ?? "Select…"}
        query={props.query ?? undefined}
        defaultQuery={props.defaultQuery}
        onQueryChange={(e) => {
          props.onQueryChange?.(e);
          props.onSearch?.(e.query);
        }}
        filterable={props.shouldFilter ?? props.onSearch === undefined}
        loading={!!props.loading}
        cleanable={!!props.clearable}
        clearButton={clearButton}
        clearButtonAccessibilityLabel="Clear"
        clearButtonStyle={{ width: 22, height: 22, alignItems: "center", justifyContent: "center" }}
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
        inputTestID={props.testID ? `${props.testID}-input` : undefined}
        inputStyle={inputStyle()}
        prefix={prefixSlot()}
        suffix={props.suffix}
        triggerButton={toggleButton}
        footer={props.footer}
        empty={
          <Text style={{ fontSize: 13, color: toneColor("tone-ink-muted"), paddingHorizontal: 8, paddingVertical: 12 }}>
            {props.emptyText ?? "No results"}
          </Text>
        }
        renderItem={renderItem}
        renderGroup={renderGroup}
        class={props.class}
        style={rootStyle()}
        hoverStyle={disabled() || invalid() || open() ? undefined : { borderColor: toneColor("tone-border-hover") }}
        focusWithinStyle={
          invalid()
            ? { borderColor: toneColor("tone-danger"), boxShadow: dangerFocusRing() }
            : { borderColor: toneColor("tone-control-accent"), boxShadow: inputFocusRing() }
        }
        disabledStyle={{ opacity: 0.5 }}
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

export default ToneCombobox;
