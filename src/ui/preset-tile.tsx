/**
 * TonePresetTile / TonePresetTileGroup — Tone UI's tactile squircle preset
 * tiles for scene, mode and quick-configuration grids.
 *
 * `TonePresetTile` is a 72pt-minimum centered icon + 14pt/500 label +
 * optional 13pt tabular meta tile on a `tone-bg-subtle` surface with a 16pt
 * radius, 1pt border and 10/12pt padding. Active tiles raise the
 * `tone-bg-surface` + `shadowXs` overlay with a `tone-border-strong` edge and
 * tint the icon (`neutral` / `accent` / `warm`); idle tiles hover to the
 * surface fill, hover edge and ink icon/label. Standalone tiles are buttons
 * with `pressed` state; group tiles are `nsh/base` `Radio`s inside a
 * `RadioGroup` (roving focus, arrow keys wrapping past disabled options).
 * `TonePresetTileGroup` lays options out in 2/3/4 equal columns with 8pt
 * gaps, exposes the `radiogroup` role with the default "Presets" / "预设"
 * reader name and accepts Tone's `haptic` / `sound` flags for API parity
 * (NSH has no haptic or sound engine).
 */
import { cleanup, effect, signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Button, Radio, RadioGroup } from "nsh/base";
import {
  presetTileGroupLook,
  presetTileLook,
  read,
  type Live,
  type PresetTileTone,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export type { PresetTileTone };

export interface TonePresetTileProps {
  /** Leading icon: a bundled Lucide name (16pt) or custom JSX. */
  icon: ToneIconName | JSX.Element;
  /** Concise visible label (14pt/500, single line, centered). */
  label: string;
  /** Optional subtle metadata line beneath the label (13pt tabular). */
  meta?: string;
  /** Active/selected state: raised surface overlay, strong edge and tinted icon. */
  active?: Live<boolean | undefined>;
  /** Accent tint for the active icon: `neutral` (default), `accent` or `warm`. */
  tone?: Live<PresetTileTone | undefined>;
  /** Accepted for Tone API parity; NSH has no haptic engine. */
  haptic?: boolean;
  /** Accepted for Tone API parity; NSH has no Tone sound engine. */
  sound?: boolean;
  disabled?: Live<boolean | undefined>;
  /** `button` (default standalone toggle) or `radio` (inside TonePresetTileGroup). */
  role?: "button" | "radio";
  accessibilityLabel?: string | null;
  /** Pressed callback (NSH name). */
  onPress?: () => void;
  /** Pressed callback (Tone name alias). */
  onClick?: () => void;
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  testID?: string;
}

function isIconName(icon: ToneIconName | JSX.Element): icon is ToneIconName {
  return typeof icon === "string";
}

/**
 * TonePresetTile: a tactile preset tile. Standalone it is a toggle button
 * (`pressed` reader state); with `role="radio"` it renders on `nsh/base`
 * `Radio` so a `TonePresetTileGroup`'s `RadioGroup` owns roving focus.
 */
export function TonePresetTile(props: TonePresetTileProps) {
  const hovered = signal(false);
  const interacted = signal(false);
  const pulse = signal(1);
  let pulseA: ReturnType<typeof setTimeout> | undefined;
  let pulseB: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;
  let prevActive = !!read(props.active);
  let initialized = false;

  const clearPulse = () => {
    if (pulseA !== undefined) {
      clearTimeout(pulseA);
      pulseA = undefined;
    }
    if (pulseB !== undefined) {
      clearTimeout(pulseB);
      pulseB = undefined;
    }
  };
  cleanup(() => {
    disposed = true;
    clearPulse();
  });

  const active = () => !!read(props.active);
  const disabled = () => !!read(props.disabled);
  const inGroup = () => props.role === "radio";

  const look = presetTileLook({
    active,
    disabled,
    hovered: () => hovered() && !active() && !disabled(),
    tone: () => read(props.tone),
    grow: inGroup,
    pulse: () => pulse(),
    style: () => read(props.style),
  });

  effect(() => {
    const next = active();
    if (!initialized) {
      initialized = true;
      prevActive = next;
      return;
    }
    if (next === prevActive) return;
    prevActive = next;
    interacted.set(true);
    if (!next || look.motionReduced) return;
    clearPulse();
    pulse.set(0.88);
    pulseA = setTimeout(() => {
      if (disposed) return;
      pulseA = undefined;
      pulse.set(1.1);
      pulseB = setTimeout(() => {
        if (disposed) return;
        pulseB = undefined;
        pulse.set(1);
      }, 80);
    }, 40);
  });

  const fire = () => {
    if (disabled()) return;
    props.onPress?.();
    props.onClick?.();
  };

  const content = (
    <>
      <View testID={props.testID ? `${props.testID}-overlay` : undefined} style={look.overlayStyle} />
      <View testID={props.testID ? `${props.testID}-icon` : undefined} style={look.iconStyle}>
        {isIconName(props.icon) ? <ToneIcon name={props.icon} size={16} tint={look.iconTint} /> : props.icon}
      </View>
      <Text testID={props.testID ? `${props.testID}-label` : undefined} style={look.labelStyle}>
        {props.label}
      </Text>
      {props.meta !== undefined ? (
        <Text testID={props.testID ? `${props.testID}-meta` : undefined} style={look.metaStyle}>
          {props.meta}
        </Text>
      ) : null}
    </>
  );

  const className = props.className ?? props.class;

  if (inGroup()) {
    return (
      <Radio
        testID={props.testID}
        checked={active()}
        disabled={disabled()}
        accessibilityLabel={props.accessibilityLabel ?? props.label}
        onChange={(e) => {
          if (e.checked) fire();
        }}
        class={className || undefined}
        style={look.style}
        checkedStyle={look.checkedStyle}
        hoverStyle={look.hoverStyle}
        activeStyle={look.activeStyle}
        focusVisibleStyle={look.focusVisibleStyle}
        disabledStyle={look.disabledStyle}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
      >
        {content}
      </Radio>
    );
  }

  return (
    <Button
      testID={props.testID}
      role="button"
      disabled={disabled()}
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      accessibilityState={{ pressed: active() }}
      onPress={fire}
      class={className}
      style={{ ...look.style, ...(active() ? look.checkedStyle : {}) }}
      hoverStyle={look.hoverStyle}
      activeStyle={look.activeStyle}
      focusVisibleStyle={look.focusVisibleStyle}
      disabledStyle={look.disabledStyle}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
    >
      {content}
    </Button>
  );
}

export interface TonePresetTileOption<T extends string = string> {
  value: T;
  label: string;
  /** Bundled Lucide icon name (16pt) or custom JSX. */
  icon: ToneIconName | JSX.Element;
  meta?: string;
  disabled?: boolean;
  /** Item test ID override; defaults to `${testID}-item-${value}`. */
  testID?: string;
}

export interface TonePresetTileGroupProps<T extends string = string> {
  options: ReadonlyArray<TonePresetTileOption<T>>;
  /** Controlled selected value. */
  value: Live<T>;
  onValueChange: (value: T) => void;
  /** Grid columns: 2, 3 or 4 (default 4); rows are equal-width cells. */
  columns?: Live<2 | 3 | 4 | undefined>;
  /** Accent tint for the active icon (`neutral` default, `accent`, `warm`). */
  tone?: Live<PresetTileTone | undefined>;
  /** Accepted for Tone API parity; NSH has no haptic engine. */
  haptic?: boolean;
  /** Accepted for Tone API parity; NSH has no Tone sound engine. */
  sound?: boolean;
  ariaLabel?: string | null;
  "aria-label"?: string | null;
  accessibilityLabel?: string | null;
  /** Locale for the default reader name (`zh*` selects 预设); default `en`. */
  locale?: Live<string | undefined>;
  className?: string;
  class?: string;
  style?: Live<ViewStyle | undefined>;
  testID?: string;
}

function safeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

/**
 * TonePresetTileGroup: a radiogroup of preset tiles in 2/3/4 equal columns
 * on `nsh/base` `RadioGroup` (roving focus, arrow keys skipping disabled and
 * wrapping), with controlled `value` / `onValueChange`, shared `tone`,
 * localized default reader name and option metadata.
 */
export function TonePresetTileGroup<T extends string = string>(props: TonePresetTileGroupProps<T>) {
  const look = presetTileGroupLook();
  const isZh = () => (read(props.locale) ?? "en").toLowerCase().startsWith("zh");
  const resolvedLabel = () =>
    props.accessibilityLabel ?? props["aria-label"] ?? props.ariaLabel ?? (isZh() ? "预设" : "Presets");
  const columns = (): number => {
    const c = read(props.columns) ?? 4;
    return c === 2 || c === 3 ? c : 4;
  };
  const current = (): T => read(props.value) as T;
  const rows = (): Array<ReadonlyArray<TonePresetTileOption<T>>> => {
    const out: Array<ReadonlyArray<TonePresetTileOption<T>>> = [];
    const per = columns();
    for (let i = 0; i < props.options.length; i += per) out.push(props.options.slice(i, i + per));
    return out;
  };
  const itemTestID = (opt: TonePresetTileOption<T>) =>
    opt.testID ?? (props.testID ? `${props.testID}-item-${safeId(opt.value)}` : undefined);

  return (
    <RadioGroup
      testID={props.testID}
      accessibilityLabel={resolvedLabel()}
      style={{ width: "100%", minWidth: 0, ...(read(props.style) ?? {}) }}
    >
      <View class={[props.className ?? props.class, look.class].filter(Boolean).join(" ") || undefined} style={look.gridStyle}>
        {rows().map((row) => (
          <View style={look.rowStyle}>
            {row.map((opt) => (
              <View style={look.cellStyle}>
                <TonePresetTile
                  role="radio"
                  testID={itemTestID(opt)}
                  icon={opt.icon}
                  label={opt.label}
                  meta={opt.meta}
                  active={current() === opt.value}
                  tone={() => read(props.tone)}
                  disabled={!!opt.disabled}
                  haptic={props.haptic}
                  sound={props.sound}
                  onPress={() => props.onValueChange(opt.value)}
                />
              </View>
            ))}
            {Array.from({ length: Math.max(0, columns() - row.length) }).map(() => (
              <View style={look.cellStyle} />
            ))}
          </View>
        ))}
      </View>
    </RadioGroup>
  );
}

export type PresetTileProps = TonePresetTileProps;
export type PresetTileOption<T extends string = string> = TonePresetTileOption<T>;
export type PresetTileGroupProps<T extends string = string> = TonePresetTileGroupProps<T>;
export const PresetTile = TonePresetTile;
export const PresetTileGroup = TonePresetTileGroup;
export default TonePresetTile;
