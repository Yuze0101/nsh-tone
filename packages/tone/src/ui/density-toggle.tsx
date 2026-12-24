/**
 * ToneDensityToggle — Tone UI's three-step density switcher (compact /
 * default / spacious) on `ToneToggleGroup` + theme density types.
 *
 * Tone wraps `ToneSegmentedControl`; NSH builds it from `ToneToggleGroup`
 * (`ToggleGroup` + `ToneToggle` with the recessed ghost track), keeping the
 * full Tone API: controlled `density` + `onChange`, `showSpacious` (defaults
 * to true unless the legacy `comfortable` value was ever seen), legacy
 * `comfortable` latching (rendered as `default`, emitted back as
 * `comfortable` when `default` is chosen), `size` sm/md, `disabled`,
 * localized labels (en / zh) and the default "Interface density" /
 * "界面密度" group name. Consumers pair it with `ToneThemeScope density` or
 * `ToneThemeController.setDensity`; the control itself stays controlled like
 * Tone's.
 */
import { effect, signal } from "nsh";
import { read, type Live } from "../looks";
import type { ToneDensity } from "../theme";
import { ToneToggleGroup, type ToneToggleGroupItem } from "./toggle-group";

/** Canonical density steps plus the legacy `comfortable` value (normalized to `default`). */
export type ToneDensityValue = ToneDensity | "comfortable";

export interface ToneDensityToggleProps<T extends ToneDensityValue = ToneDensity> {
  /** Current density step (controlled); `comfortable` renders as `default`. */
  density: Live<T>;
  /** Called with the next step; choosing `default` emits `comfortable` in legacy mode. */
  onChange: (density: T) => void;
  /** Include the `spacious` option (default: true unless `comfortable` was ever supplied). */
  showSpacious?: Live<boolean | undefined>;
  /** Control size: `sm` (default) or `md`. */
  size?: Live<"sm" | "md" | undefined>;
  /** Disables every option. */
  disabled?: Live<boolean | undefined>;
  /** Reader name override (alias of `accessibilityLabel`); defaults to Interface density / 界面密度. */
  ariaLabel?: string | null;
  /** Reader name alias for `ariaLabel`. */
  accessibilityLabel?: string | null;
  /** Locale for labels and the default group name (`zh*` selects Chinese); default `en`. */
  locale?: Live<string | undefined>;
  /** Classes appended to the toggle group track (`class` / `className`). */
  class?: string;
  className?: string;
  /** Root test ID; options default to `${testID}-item-${value}`. */
  testID?: string;
}

export function ToneDensityToggle<T extends ToneDensityValue = ToneDensity>(props: ToneDensityToggleProps<T>) {
  const initial = read(props.density) ?? "default";
  // Latch once a legacy `comfortable` value has been seen (Tone's ref).
  const legacy = signal(initial === "comfortable");
  effect(() => {
    if (read(props.density) === "comfortable") legacy.set(true);
  });

  const isZh = () => (read(props.locale) ?? "en").toLowerCase().startsWith("zh");
  const isLegacy = () => legacy();
  const includeSpacious = () => read(props.showSpacious) ?? !isLegacy();
  const normalized = () => (read(props.density) === "comfortable" ? "default" : read(props.density)) as string;
  const options = (): ToneToggleGroupItem[] =>
    includeSpacious()
      ? [
          { value: "compact", label: isZh() ? "紧凑" : "Compact" },
          { value: "default", label: isZh() ? "标准" : "Default" },
          { value: "spacious", label: isZh() ? "舒展" : "Spacious" },
        ]
      : [
          { value: "default", label: isZh() ? "标准" : "Default" },
          { value: "compact", label: isZh() ? "紧凑" : "Compact" },
        ];

  return (
    <ToneToggleGroup
      testID={props.testID}
      type="single"
      items={options()}
      value={normalized()}
      size={() => read(props.size) ?? "sm"}
      disabled={() => !!read(props.disabled)}
      accessibilityLabel={
        props.accessibilityLabel ?? props.ariaLabel ?? (isZh() ? "界面密度" : "Interface density")
      }
      onChange={({ value }) => {
        const v = String(value);
        const next = isLegacy() && v === "default" ? "comfortable" : v;
        props.onChange(next as T);
      }}
      class={props.className ?? props.class}
    />
  );
}

export type DensityToggleProps<T extends ToneDensityValue = ToneDensity> = ToneDensityToggleProps<T>;
export const DensityToggle = ToneDensityToggle;
export default ToneDensityToggle;
