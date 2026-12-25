import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneCollapse,
  TonePresence,
  ToneSegmentedControl,
  type TonePresenceVariant,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

const VARIANTS: Array<{ value: TonePresenceVariant; label: string }> = [
  { value: "fade-scale", label: "fade-scale" },
  { value: "slide-up", label: "slide-up" },
  { value: "slide-down", label: "slide-down" },
  { value: "pop", label: "pop" },
];

/**
 * Gallery demo for `presence` (TonePresence / ToneCollapse): a variant
 * picker and show/hide toggle driving the spring enter and 110ms exit
 * wrapper, plus a zero-reflow ToneCollapse disclosure reporting its settled
 * state through onTransitionDone.
 */
export function PresenceDemo() {
  const open = signal(true);
  const variant = signal<TonePresenceVariant>("fade-scale");
  const expanded = signal(true);
  const log = signal("Pick a variant · toggle visibility · collapse the body");

  return (
    <View testID="demo-pr-wrap" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneSegmentedControl
          testID="demo-pr-variants"
          size="sm"
          locale="en"
          accessibilityLabel="Presence variant"
          value={variant()}
          onChange={(value) => {
            variant.set(value);
            log.set(`Variant: ${value}`);
          }}
          options={VARIANTS}
        />
        <ToneButton
          testID="demo-pr-toggle"
          size="sm"
          variant="secondary"
          label={open() ? "Hide" : "Show"}
          onPress={() => {
            open.set(!open());
            log.set(`Presence ${open() ? "shown" : "hidden"} (${variant()})`);
          }}
        />
      </View>
      <View style={{ minHeight: 64 }}>
        <TonePresence testID="demo-pr-presence" show={open()} variant={variant()}>
          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: border(),
              backgroundColor: card(),
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>
              Animated presence surface
            </Text>
            <Text style={{ fontSize: 12, color: muted() }}>
              {`${variant()} · spring enter · 110ms exit · reduced 120ms fade`}
            </Text>
          </View>
        </TonePresence>
      </View>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <ToneButton
          testID="demo-pr-collapse-toggle"
          size="sm"
          variant="secondary"
          label={expanded() ? "Collapse" : "Expand"}
          onPress={() => {
            expanded.set(!expanded());
            log.set(`Collapse ${expanded() ? "opening" : "closing"}`);
          }}
        />
        <View style={{ flex: 1 }}>
          <ToneCollapse
            testID="demo-pr-collapse"
            open={expanded()}
            onTransitionDone={(next) => log.set(`Collapse settled ${next ? "open" : "closed"}`)}
          >
            <View
              style={{
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: border(),
                backgroundColor: card(),
              }}
            >
              <Text style={{ fontSize: 13, color: ink() }}>Zero-reflow collapse body</Text>
              <Text style={{ fontSize: 12, color: muted() }}>
                Clipped natural height · 180ms enter · 120ms exit
              </Text>
            </View>
          </ToneCollapse>
        </View>
      </View>
      <Text testID="demo-pr-status" style={{ fontSize: 12, color: muted() }}>
        <Text style={{ fontSize: 12, color: ink() }}>{log()}</Text>
        {` · ${open() ? "visible" : "hidden"} · ${variant()}`}
      </Text>
    </View>
  );
}
