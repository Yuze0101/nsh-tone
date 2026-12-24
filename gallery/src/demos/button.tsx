import { signal, Text, View, token } from "nsh";
import {
  ToneButton,
  ToneIcon,
  ToneIconSearch,
  ToneIconSunMoon,
  ToneIconBell,
  buttonLook,
  insetSurfaceStyle,
  type ToneButtonSize,
  type ToneButtonVariant,
} from "nsh-tone";

/**
 * Gallery demo for `button` (ToneButton): all six variants, the xs–lg size
 * ladder, icon-only and leading/trailing icon buttons, selected/disabled and
 * loading states, plus a live press counter.
 */
export function ButtonDemo() {
  const presses = signal(0);
  const sizes: ToneButtonSize[] = ["xs", "sm", "md", "lg"];
  const variant = (v: ToneButtonVariant) => v;
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <ToneButton testID="demo-btn-primary" label="Primary" variant={variant("primary")} onPress={() => presses.update((n) => n + 1)} />
        <ToneButton label="Accent" variant={variant("accent")} />
        <ToneButton label="Secondary" variant={variant("secondary")} />
        <ToneButton label="Ghost" variant={variant("ghost")} />
        <ToneButton label="Delete" variant={variant("destructive")} />
        <ToneButton label="Link" variant={variant("link")} />
        <ToneButton label="Selected" variant={variant("secondary")} selected />
        <ToneButton label="Disabled" variant={variant("primary")} disabled />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <ToneButton label="Small" size="sm" variant={variant("primary")} />
        <ToneButton label="Large" size="lg" variant={variant("secondary")} />
        <ToneButton variant={variant("secondary")} size="icon" icon="search" accessibilityLabel="Search" />
        <ToneButton variant={variant("ghost")} size="icon" icon="sun-moon" accessibilityLabel="Toggle appearance" />
        <ToneButton label="Search docs" variant={variant("secondary")} icon="search" trailingIcon="arrow-right" />
        <ToneButton label="Saving" loading onPress={() => presses.update((n) => n + 1)} />
        <View style={{ ...insetSurfaceStyle(), flexDirection: "row", gap: 6, padding: 6, paddingHorizontal: 10, alignItems: "center" }}>
          <ToneIcon name="bell" size={14} tint={String(token("tone-ink-muted"))} />
          <Text style={{ fontSize: 12, color: String(token("tone-ink-secondary")) }}>{`Pressed ${presses()}`}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
        {sizes.map((s) => (
          <ToneButton label={`Size ${s}`} size={s} variant="ghost" />
        ))}
      </View>
    </View>
  );
}

/** Named exports of icon helpers used by the demo (keeps imports referenced). */
export const BUTTON_DEMO_ICONS = { search: ToneIconSearch, sunMoon: ToneIconSunMoon, bell: ToneIconBell, look: buttonLook };
