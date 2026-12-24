/**
 * ToneFontSizeControl — Tone UI's base font-size switcher with two variants:
 *
 * - `segmented` (default): uses `ToneToggleGroup` (`ToggleGroup` + `ToneToggle`
 *   ghost track) with one `Npx` option per step (default 13 / 14 / 15 / 16),
 *   reader name "UI font size" / "界面字号".
 * - `stepper`: a recessed pill (role group) with ghost 28pt A- / A+ buttons
 *   ("Decrease font size" / "增大字号", disabled at the ends or when disabled)
 *   around a tabular `Npx` readout.
 *
 * Fully controlled (`size` + `onChange`); `size`, `steps`, `controlSize`,
 * `disabled` and `locale` accept live values. Consumers bind it to
 * `ToneThemeScope fontSize` or `ToneThemeController.setFontSize` themselves,
 * matching Tone's controlled component. Variant is structural at mount.
 */
import { Text, View, type ViewStyle } from "nsh";
import {
  FONT_SIZE_STEPS,
  fontSizeControlLook,
  read,
  type Live,
  type ToneFontSizeStep,
} from "../looks";
import { ToneButton } from "./button";
import { ToneToggleGroup } from "./toggle-group";

export interface ToneFontSizeControlProps<T extends number = ToneFontSizeStep> {
  /** Active base font size step in px (controlled). */
  size: Live<T>;
  /** Called with the chosen step (segmented press or stepper A-/A+). */
  onChange: (size: T) => void;
  /** Available steps in order (default `[13, 14, 15, 16]`). */
  steps?: Live<ReadonlyArray<T> | undefined>;
  /** Segmented variant size: `sm` (default) or `md`. */
  controlSize?: Live<"sm" | "md" | undefined>;
  /** `segmented` (default; toggle-group track) or `stepper` (A- / Npx / A+ pill); chosen at mount. */
  variant?: "segmented" | "stepper";
  /** Disables every step / both stepper buttons. */
  disabled?: Live<boolean | undefined>;
  /** Reader name override (alias of `accessibilityLabel`); defaults to UI font size / 界面字号. */
  ariaLabel?: string | null;
  /** Reader name alias for `ariaLabel`. */
  accessibilityLabel?: string | null;
  /** Locale for default reader names and stepper buttons (`zh*` selects Chinese); default `en`. */
  locale?: Live<string | undefined>;
  /** Classes appended to the root track/pill (`class` / `className`). */
  class?: string;
  className?: string;
  /** Root test ID; segmented options use `${testID}-item-${step}`, stepper parts `-dec`/`-value`/`-inc`. */
  testID?: string;
}

export function ToneFontSizeControl<T extends number = ToneFontSizeStep>(props: ToneFontSizeControlProps<T>) {
  const isZh = () => (read(props.locale) ?? "en").toLowerCase().startsWith("zh");
  const disabled = () => !!read(props.disabled);
  const stepsList = (): ReadonlyArray<T> =>
    read(props.steps) ?? (FONT_SIZE_STEPS as unknown as ReadonlyArray<T>);
  const current = (): T => read(props.size) as T;
  const resolvedLabel = () =>
    props.accessibilityLabel ?? props.ariaLabel ?? (isZh() ? "界面字号" : "UI font size");
  const look = fontSizeControlLook({ disabled, style: () => undefined });

  if (props.variant === "stepper") {
    const index = () => Math.max(0, stepsList().indexOf(current()));
    const canDec = () => !disabled() && index() > 0;
    const canInc = () => !disabled() && index() < stepsList().length - 1;
    const dec = () => {
      const i = index();
      if (i > 0) props.onChange(stepsList()[i - 1]!);
    };
    const inc = () => {
      const i = index();
      if (i < stepsList().length - 1) props.onChange(stepsList()[i + 1]!);
    };
    return (
      <View
        testID={props.testID}
        class={props.className ?? props.class}
        role="group"
        accessibilityLabel={resolvedLabel()}
        style={look.stepperGroupStyle as ViewStyle}
      >
        <ToneButton
          testID={props.testID ? `${props.testID}-dec` : undefined}
          variant="ghost"
          size="icon-sm"
          disabled={() => !canDec()}
          accessibilityLabel={isZh() ? "减小字号" : "Decrease font size"}
          style={look.stepperButtonStyle as ViewStyle}
          onPress={dec}
        >
          <Text style={look.stepperLabelStyle}>A-</Text>
        </ToneButton>
        <Text testID={props.testID ? `${props.testID}-value` : undefined} style={look.stepperReadoutStyle}>
          {`${current()}px`}
        </Text>
        <ToneButton
          testID={props.testID ? `${props.testID}-inc` : undefined}
          variant="ghost"
          size="icon-sm"
          disabled={() => !canInc()}
          accessibilityLabel={isZh() ? "增大字号" : "Increase font size"}
          style={look.stepperButtonStyle as ViewStyle}
          onPress={inc}
        >
          <Text style={look.stepperLabelStyle}>A+</Text>
        </ToneButton>
      </View>
    );
  }

  const items = () => stepsList().map((n) => ({ value: String(n), label: `${n}px` }));
  return (
    <ToneToggleGroup
      testID={props.testID}
      type="single"
      items={items()}
      value={String(current())}
      size={() => read(props.controlSize) ?? "sm"}
      disabled={() => disabled()}
      accessibilityLabel={resolvedLabel()}
      onChange={({ value }) => props.onChange(Number(value) as T)}
      class={props.className ?? props.class}
    />
  );
}

export type FontSizeControlProps<T extends number = ToneFontSizeStep> = ToneFontSizeControlProps<T>;
export const FontSizeControl = ToneFontSizeControl;
export default ToneFontSizeControl;
