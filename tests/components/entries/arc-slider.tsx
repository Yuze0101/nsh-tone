import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneArcSlider, ToneButton, ToneForm, ToneIcon, ToneThemeScope } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

const muted = () => String(token("tone-ink-muted"));

function ArcSliderFixture() {
  const log = signal("none");
  const push = (entry: string) => log.set(append(log(), entry));

  const main = signal(72);
  const top = signal(30);
  const warm = signal(0.3);
  const kb = signal(20);
  const invalid = signal(85);
  const disabled = signal(40);
  const readonly = signal(45);

  return (
    <View
      testID="as-root"
      style={{ flex: 1, padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Text>ArcSlider fixtures</Text>
        <Text testID="as-log">{log()}</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Keyboard</Text>
          <ToneArcSlider
            testID="as-kb"
            value={kb()}
            onValueChange={(v) => {
              kb.set(v);
              push(`kb:${v}`);
            }}
            min={0}
            max={100}
            step={2}
            width={180}
            ticks={0}
            accessibilityLabel="Volume"
          />
        </View>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Main</Text>
          <ToneArcSlider
            testID="as-main"
            value={main()}
            onValueChange={(v) => {
              main.set(v);
              push(`main:${v}`);
            }}
            min={0}
            max={100}
            step={1}
            width={240}
            ticks={21}
            showDragTooltip
            formatValue={(v) => `${v}%`}
            startIcon="sun-moon"
            endIcon="zap"
            accessibilityLabel="Brightness"
          />
        </View>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Top arch</Text>
          <ToneArcSlider
            testID="as-top"
            value={top()}
            onValueChange={(v) => {
              top.set(v);
              push(`top:${v}`);
            }}
            min={0}
            max={100}
            step={5}
            width={220}
            ticks={13}
            arc="top"
            tone="accent"
            accessibilityLabel="Tilt"
          />
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Warm</Text>
          <ToneArcSlider
            testID="as-warm"
            value={warm()}
            onValueChange={(v) => {
              warm.set(v);
              push(`warm:${v}`);
            }}
            min={0}
            max={1}
            step={0.1}
            width={200}
            ticks={11}
            tone="warm"
            showDragTooltip
            formatValue={(v) => `${Math.round(v * 100)}%`}
            startIcon={<ToneIcon name="heart" size={12} tint={muted()} />}
            endIcon={<ToneIcon name="zap" size={12} tint={muted()} />}
            accessibilityLabel="Intensity"
          />
        </View>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Invalid</Text>
          <ToneArcSlider
            testID="as-invalid"
            value={invalid()}
            onValueChange={(v) => {
              invalid.set(v);
              push(`invalid:${v}`);
            }}
            min={0}
            max={100}
            step={1}
            width={160}
            ticks={5}
            error="Out of range"
            accessibilityLabel="Limit"
          />
        </View>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Disabled</Text>
          <ToneArcSlider
            testID="as-disabled"
            value={disabled()}
            onValueChange={(v) => {
              disabled.set(v);
              push(`disabled:${v}`);
            }}
            min={0}
            max={100}
            width={160}
            ticks={5}
            disabled
            accessibilityLabel="Disabled slider"
          />
        </View>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Read only</Text>
          <ToneArcSlider
            testID="as-readonly"
            value={readonly()}
            onValueChange={(v) => {
              readonly.set(v);
              push(`readonly:${v}`);
            }}
            min={0}
            max={100}
            width={160}
            ticks={5}
            readOnly
            accessibilityLabel="Read only slider"
          />
        </View>
      </View>

      <ToneThemeScope motion="instant">
        <ToneForm
          testID="as-form"
          onSubmit={(e) => push(`form:${e.values.brightness}`)}
        >
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <ToneArcSlider
              testID="as-form-slider"
              name="brightness"
              defaultValue={30}
              min={0}
              max={100}
              step={10}
              width={200}
              ticks={11}
              showDragTooltip
              formatValue={(v) => `${v}%`}
              accessibilityLabel="Brightness form"
            />
            <ToneButton testID="as-form-submit" type="submit" size="sm" label="Submit form" />
          </View>
        </ToneForm>
      </ToneThemeScope>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ArcSliderFixture />
  </Window>
));
