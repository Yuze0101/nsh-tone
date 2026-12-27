import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneField, ToneForm, ToneDateTimePicker } from "nsh-tone";

function append(current: string, entry: string): string {
  return current === "none" ? entry : `${current}|${entry}`;
}

function DateTimePickerFixture() {
  const locale = signal("en");
  const main = signal("2026-12-10T14:30");
  const empty = signal("");
  const seconds = signal("2026-12-10T14:30:45");
  const twelve = signal("2026-12-10T15:30");
  const bounded = signal("2026-12-10T12:00");
  const sheet = signal("2026-12-10T14:30");
  const controlled = signal("2026-12-01T09:00");
  const openCtrl = signal(false);
  const log = signal("none");
  const opens = signal("none");
  const formErrors = signal<Record<string, string>>({ schedule: "Pick a scheduled time" });
  const formSaved = signal("none");
  const add = (entry: string) => log.set(append(log(), entry));

  return (
    <View style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text>Date time picker fixtures</Text>
        <ToneButton
          testID="dtp-scheme"
          label="Toggle scheme"
          size="sm"
          variant="ghost"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
        <ToneButton
          testID="dtp-locale"
          label="Toggle locale"
          size="sm"
          variant="ghost"
          onPress={() => locale.set(locale() === "en" ? "zh-CN" : "en")}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Scheduled publish</Text>
          <ToneDateTimePicker
            testID="dtp-main"
            value={main()}
            minuteStep={15}
            presets={["09:00", "12:00", "14:30", "18:00"]}
            clearable
            locale={locale()}
            onChange={(next) => {
              main.set(next);
              add(`main:${next}`);
            }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Empty controlled</Text>
          <ToneDateTimePicker
            testID="dtp-empty"
            value={empty()}
            clearable
            locale={locale()}
            onChange={(next) => {
              empty.set(next);
              add(`empty:${next}`);
            }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Seconds</Text>
          <ToneDateTimePicker
            testID="dtp-seconds"
            value={seconds()}
            showSeconds
            secondStep={5}
            clearable
            locale={locale()}
            onChange={(next) => {
              seconds.set(next);
              add(`seconds:${next}`);
            }}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>12 hour</Text>
          <ToneDateTimePicker
            testID="dtp-12h"
            value={twelve()}
            use12Hour
            locale={locale()}
            onChange={(next) => {
              twelve.set(next);
              add(`12h:${next}`);
            }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Bounded</Text>
          <ToneDateTimePicker
            testID="dtp-bounded"
            value={bounded()}
            minDate="2026-12-05"
            maxDate="2026-12-25"
            isDateDisabled={(iso) => iso.endsWith("-13")}
            minTime="10:00"
            maxTime="16:30"
            presets={["09:00", "11:00", "15:00", "17:00"]}
            locale={locale()}
            onChange={(next) => {
              bounded.set(next);
              add(`bounded:${next}`);
            }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Forced mobile sheet</Text>
          <ToneDateTimePicker
            testID="dtp-sheet"
            value={sheet()}
            forceMobileSheet
            clearable
            locale={locale()}
            onChange={(next) => {
              sheet.set(next);
              add(`sheet:${next}`);
            }}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Controlled open</Text>
          <ToneDateTimePicker
            testID="dtp-ctrl"
            value={controlled()}
            open={openCtrl()}
            locale={locale()}
            onOpenChange={(event) => {
              opens.set(append(opens(), event.open ? "open" : "close"));
              openCtrl.set(event.open);
            }}
            onChange={(next) => {
              controlled.set(next);
              add(`ctrl:${next}`);
            }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Mobile sheet off</Text>
          <ToneDateTimePicker
            testID="dtp-nosheet"
            value="2026-12-02T09:00"
            mobileSheet={false}
            locale={locale()}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Disabled</Text>
          <ToneDateTimePicker
            testID="dtp-disabled"
            value="2026-12-02T09:00"
            clearable
            disabled
            locale={locale()}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Error framing</Text>
          <ToneDateTimePicker
            testID="dtp-error"
            label="Deadline"
            required
            description="Pick a date and time"
            error="Deadline required"
            locale={locale()}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Size sm / lg</Text>
          <View style={{ gap: 8 }}>
            <ToneDateTimePicker testID="dtp-sm" value="2026-12-02T09:00" size="sm" showNowButton={false} locale={locale()} />
            <ToneDateTimePicker testID="dtp-lg" value="2026-12-02T09:00" size="lg" presets={[]} locale={locale()} />
          </View>
        </View>
      </View>
      <View style={{ width: 420 }}>
        <ToneForm
          errors={formErrors()}
          onFormSubmit={(values) => formSaved.set(JSON.stringify(values))}
        >
          <ToneField testID="dtp-form-field" name="schedule" label="Scheduled at" description="When the job runs">
            <ToneDateTimePicker
              testID="dtp-form"
              name="schedule"
              accessibilityLabel="Scheduled at"
              defaultValue="2026-12-10T14:30"
              locale={locale()}
            />
          </ToneField>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <ToneButton testID="dtp-form-submit" type="submit" size="sm" label="Submit form" />
            <ToneButton
              testID="dtp-form-clear"
              size="sm"
              variant="secondary"
              label="Clear form error"
              onPress={() => formErrors.set({})}
            />
          </View>
        </ToneForm>
      </View>
      <Text testID="dtp-log">{log()}</Text>
      <Text testID="dtp-opens">{opens()}</Text>
      <Text testID="dtp-form-mirror">{`Form ${formSaved()}`}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DateTimePickerFixture />
  </Window>
));
