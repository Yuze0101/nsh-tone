/**
 * ToneColorPicker — Tone UI's color field and popover panel on `nsh/base`
 * `ColorPicker` and its parts, with looks from `looks/color-picker.ts` and
 * `pickerLook`.
 *
 * The base owns the color model and every interaction: the saturation ×
 * brightness `ColorArea`, hue/alpha `ColorSlider`s with adjustable roles and
 * WAI-ARIA keys, `ColorField`s that read the whole color in any CSS form or
 * one channel as a number, `ColorSwatch` presets that pick and report
 * selected, the eyedropper (where the platform has one), the controlled or
 * own color, per-space channel memory, and `onChange`/`onChangeEnd` with
 * `{ value, formatted }`. Tone adds the recessed combobox trigger (color
 * swatch, visible current color, rotating chevron, sm/md/lg 32/36/42),
 * label/required/description/error framing, popover paper surface, the Tone
 * panel layout (Tone area thumb, labeled hue/alpha sliders with numeric
 * channel fields, preview + whole-color field + optional eyedropper, preset
 * swatches with selected ring and check), invalid/disabled states, trigger
 * keyboard toggling and live theme tokens.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import {
  ColorArea,
  ColorEyeDropper,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  Popover,
  type ColorChannel,
  type ColorFormat,
  type ColorSpace,
  type OpenChangeReason,
} from "nsh/base";
import {
  colorPickerLook,
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  pickerLook,
  read,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon } from "../icons";
import { TONE_COLOR_PICKER_DEFAULT } from "../theme";

export type { ColorChannel, ColorFormat, ColorSpace };

export type ToneColorPickerSize = "sm" | "md" | "lg";
export type ToneColorPickerPlacement = "top" | "bottom" | "left" | "right";
export type ToneColorPickerAlign = "start" | "center" | "end";

export interface ToneColorPickerProps {
  /** Controlled color in any CSS form (`#3b82f6`, `rgb(...)`, `oklch(...)`, a name); pair with `onChange`. */
  value?: string | null;
  /** Initial color while uncontrolled (default `"#000000"`). */
  defaultValue?: string;
  /** How the panel's color field and `onChange`'s `formatted` write the color (default `"hex"`). */
  format?: ColorFormat;
  /** The field does not open, takes no presses or focus and dims. */
  disabled?: boolean;
  /** Visible label above the field; `required` appends ` *`. */
  label?: string;
  /** Help line under the field (replaced visually by the error when invalid). */
  description?: string;
  /** Error message (string) or invalid flag (true); marks the field invalid. */
  error?: string | boolean | null;
  /** Marks the field invalid independently of `error`. */
  invalid?: boolean;
  /** Shows a required star after `label`. */
  required?: boolean;
  /** sm 32pt / md 36pt (default) / lg 42pt trigger. */
  size?: ToneColorPickerSize;
  /** Controlled popup state; without it the picker keeps its own (from `defaultOpen`). */
  open?: boolean | null;
  /** Open at first while uncontrolled. */
  defaultOpen?: boolean;
  /** Colors offered as preset swatches under the fields; pressing one picks it. */
  presets?: readonly string[];
  /** Show the alpha slider and alpha channel field (default true). */
  showAlpha?: boolean;
  /** Offer the platform eyedropper beside the color field (default false; disabled where the platform has none). */
  showEyedropper?: boolean;
  /** Custom trigger text for the current color (default: the value, with an opaque hex `ff` suffix trimmed). */
  formatValue?: (value: string) => string;
  /** Reader name for the trigger (defaults to `label`, then `"Color"`). */
  accessibilityLabel?: string | null;
  /** The user changed the color; `formatted` follows `format`. */
  onChange?: (event: { value: string; formatted: string }) => void;
  /** The change ended (drag release, key, field commit, swatch press). */
  onChangeEnd?: (event: { value: string; formatted: string }) => void;
  /** The popup opened or closed (trigger press, outside press, Escape, trigger key); follow with `open` when controlled. */
  onOpenChange?: (event: { open: boolean; reason: OpenChangeReason }) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onCancel?: () => void;
  /** Popup side of the trigger (default `"bottom"`). */
  placement?: ToneColorPickerPlacement;
  /** Popup alignment along that side (default `"start"`). */
  align?: ToneColorPickerAlign;
  /** Gap between trigger and popup (default `4`). */
  offset?: number;
  /** Distance kept from safe-area edges (default `8`). */
  margin?: number;
  /** Replace the default trigger entirely (Tone trigger look is not applied then; label/error frame remains). */
  trigger?: JSX.Element;
  /** Extra style on the outer label/field/help wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the default trigger. */
  triggerStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the popup card. */
  popupStyle?: Live<ViewStyle | undefined>;
  /** Extra style on the trigger (`style` wins over the trigger look). */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes on the trigger. */
  class?: string;
  /** Root wrapper id; also prefixes `${testID}-label`, `-trigger`, `-value`, `-error`, `-description`, `-popup`, `-area`, `-hue`, `-hue-field`, `-alpha`, `-alpha-field`, `-color-field`, `-presets`, `-preset-${index}`, `-eyedropper`. */
  testID?: string;
}

function formatColorText(value: string): string {
  const match = /^#([0-9a-fA-F]{6})ff$/.exec(value);
  return match ? `#${match[1]!.toLowerCase()}` : value;
}

/**
 * ToneColorPicker: Tone color trigger field with a popover panel of the
 * `nsh/base` `ColorPicker` parts, styled with Tone tokens.
 */
export function ToneColorPicker(props: ToneColorPickerProps) {
  const initial = props.defaultValue ?? TONE_COLOR_PICKER_DEFAULT;
  const internalValue = signal(initial);
  const internalFormatted = signal(formatColorText(initial));
  const internalOpen = signal(props.defaultOpen === true);
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined);

  const open = () => (props.open != null ? props.open === true : internalOpen());
  const disabled = () => !!props.disabled;
  const current = (): string => (props.value != null ? props.value : internalValue());
  const size = () => props.size ?? "md";
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () => (typeof props.error === "string" && props.error.length > 0 ? props.error : undefined);
  const displayText = (): string => {
    if (props.formatValue) return props.formatValue(current());
    if (props.value == null) return internalFormatted();
    return formatColorText(current());
  };
  const accessibleName = () => {
    if (props.accessibilityLabel != null) return props.accessibilityLabel;
    if (props.label !== undefined) return props.label;
    return "Color";
  };

  const triggerLook = pickerLook({
    open: () => open() && !disabled(),
    invalid,
    disabled,
    size,
    style: () => ({
      paddingEnd: 12,
      ...(read(props.triggerStyle) ?? {}),
    }),
  });
  const look = colorPickerLook({
    disabled,
    popupStyle: props.popupStyle,
  });
  const iconSize = () => (size() === "sm" ? 14 : size() === "lg" ? 18 : 16);

  const requestOpen = (next: boolean, reason: OpenChangeReason) => {
    if (disabled()) return;
    if (props.open == null) internalOpen.set(next);
    props.onOpenChange?.({ open: next, reason });
  };
  const handleColorChange = (event: { value: string; formatted: string }) => {
    if (props.value == null) {
      internalValue.set(event.value);
      internalFormatted.set(event.formatted);
    }
    props.onChange?.(event);
  };

  const trigger = props.trigger ?? (
    <View
      testID={id("trigger")}
      role="combobox"
      focusable={!disabled()}
      disabled={disabled()}
      accessibilityLabel={accessibleName()}
      accessibilityValue={{ text: displayText() }}
      class={[props.class, triggerLook.class].filter(Boolean).join(" ")}
      style={{
        ...triggerLook.style,
        width: "100%",
        justifyContent: "space-between",
        ...(disabled() ? { opacity: 0.5 } : {}),
        ...(read(props.style) ?? {}),
      }}
      hoverStyle={triggerLook.hoverStyle}
      focusVisibleStyle={triggerLook.focusVisibleStyle}
      hitSlop={triggerLook.hitSlop}
      onKeyDown={(e) => {
        if (disabled()) return;
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
          if (!e.repeat) requestOpen(!open(), "triggerPress");
        }
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexGrow: 1, flexShrink: 1 }}>
        <View
          testID={id("swatch")}
          accessibilityElementsHidden
          style={{
            ...look.triggerSwatchStyle(size()),
            backgroundColor: current(),
          }}
        />
        <Text
          testID={id("value")}
          style={{
            flexGrow: 1,
            flexShrink: 1,
            fontSize: size() === "sm" ? 13 : size() === "lg" ? 15 : 14,
            color: toneColor("tone-ink"),
            numberOfLines: 1,
          }}
        >
          {displayText()}
        </Text>
      </View>
      <ToneIcon
        name="chevron-down"
        size={iconSize()}
        tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")}
        style={{
          transform: open() ? "rotate(180deg)" : "rotate(0deg)",
          transitionProperty: "transform",
          transitionDuration: 160,
        }}
      />
    </View>
  );

  const fmt = (): ColorFormat => props.format ?? "hex";
  const showAlpha = () => props.showAlpha !== false;
  const presets = () => props.presets ?? [];
  const colorFieldLabel = () => `${props.label ?? "Color"} value`;

  return (
    <View testID={props.testID} style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }}>
      {props.label !== undefined ? (
        <Text testID={id("label")} style={fieldLabelStyle()}>
          {props.required ? `${props.label} *` : props.label}
        </Text>
      ) : null}
      <Popover
        open={disabled() ? false : open()}
        placement={props.placement ?? "bottom"}
        align={props.align ?? "start"}
        offset={props.offset ?? 4}
        margin={props.margin ?? 8}
        closeOnEscape
        closeOnPressOutside
        popupStyle={look.popupMotionStyle}
        popupStartingStyle={{ opacity: 0, transform: "scale(0.96)" }}
        popupEndingStyle={{ opacity: 0, transform: "scale(0.96)" }}
        onOpenChange={(e) => requestOpen(e.open, e.reason)}
        onOpen={props.onOpen}
        onClose={props.onClose}
        onCancel={props.onCancel}
        trigger={trigger}
      >
        <ColorPicker
          testID={id("popup")}
          role="group"
          accessibilityLabel={`${props.label ?? "Color"} picker`}
          value={current()}
          format={fmt()}
          disabled={disabled()}
          style={look.popupStyle}
          onChange={handleColorChange}
          onChangeEnd={props.onChangeEnd}
        >
          <ColorArea
            testID={id("area")}
            accessibilityLabel="Saturation and brightness"
            disabled={disabled()}
            style={look.areaStyle}
            panelStyle={look.areaPanelStyle}
            thumbStyle={look.thumbStyle}
            thumbClass={look.thumbClass}
            fillThumb
          />
          <View style={look.sliderRowStyle}>
            <Text testID={id("hue-label")} accessibilityElementsHidden style={look.channelLabelStyle}>
              H
            </Text>
            <ColorSlider
              testID={id("hue")}
              accessibilityLabel="Hue"
              colorSpace="hsb"
              channel="hue"
              disabled={disabled()}
              style={look.sliderStyle}
              trackStyle={look.trackStyle}
              thumbStyle={look.thumbStyle}
              thumbClass={look.thumbClass}
              fillThumb
            />
            <ColorField
              testID={id("hue-field")}
              accessibilityLabel="Hue value"
              channel="hue"
              colorSpace="hsb"
              disabled={disabled()}
              style={look.channelFieldStyle}
              hoverStyle={look.fieldHoverStyle}
              focusStyle={look.fieldFocusStyle}
            />
          </View>
          {showAlpha() ? (
            <View style={look.sliderRowStyle}>
              <Text testID={id("alpha-label")} accessibilityElementsHidden style={look.channelLabelStyle}>
                A
              </Text>
              <ColorSlider
                testID={id("alpha")}
                accessibilityLabel="Alpha"
                colorSpace="hsb"
                channel="alpha"
                disabled={disabled()}
                style={look.sliderStyle}
                trackStyle={look.trackStyle}
                thumbStyle={look.thumbStyle}
                thumbClass={look.thumbClass}
                fillThumb
                checkerboardColor={look.checkerboardColor}
                checkerboardSize={4}
              />
              <ColorField
                testID={id("alpha-field")}
                accessibilityLabel="Alpha value"
                channel="alpha"
                colorSpace="hsb"
                disabled={disabled()}
                style={look.channelFieldStyle}
                hoverStyle={look.fieldHoverStyle}
                focusStyle={look.fieldFocusStyle}
              />
            </View>
          ) : null}
          <View style={look.colorRowStyle}>
            <View
              testID={id("preview")}
              accessibilityElementsHidden
              style={{ ...look.previewStyle, backgroundColor: current() }}
            />
            <ColorField
              testID={id("color-field")}
              accessibilityLabel={colorFieldLabel()}
              format={fmt()}
              disabled={disabled()}
              style={look.colorFieldStyle}
              hoverStyle={look.fieldHoverStyle}
              focusStyle={look.fieldFocusStyle}
            />
            {props.showEyedropper ? (
              <ColorEyeDropper
                testID={id("eyedropper")}
                accessibilityLabel="Pick color on screen"
                disabled={disabled()}
                style={look.eyedropperStyle}
                class={look.eyedropperClass}
              >
                <ToneIcon name="eye" size={16} tint={look.eyedropperTint} />
              </ColorEyeDropper>
            ) : null}
          </View>
          {presets().length > 0 ? (
            <View testID={id("presets")} style={look.presetsStyle}>
              {presets().map((color, index) => (
                <ColorSwatch
                  testID={id(`preset-${index}`)}
                  color={color}
                  accessibilityLabel={color}
                  disabled={disabled()}
                  class={look.swatchClass}
                  style={look.swatchStyle}
                  selectedStyle={look.swatchSelectedStyle}
                  checkerboardColor={look.checkerboardColor}
                  checkerboardSize={4}
                >
                  <View testID={id(`preset-${index}-check`)} class={look.swatchCheckClass} style={look.swatchCheckStyle}>
                    <ToneIcon name="check" size={12} tint={look.swatchCheckTint} />
                  </View>
                </ColorSwatch>
              ))}
            </View>
          ) : null}
        </ColorPicker>
      </Popover>
      {errorMessage() ? (
        <View testID={id("error")} role="alert" style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : props.description ? (
        <Text testID={id("description")} style={fieldDescriptionStyle()}>
          {props.description}
        </Text>
      ) : null}
    </View>
  );
}

export default ToneColorPicker;
