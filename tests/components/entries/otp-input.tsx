import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneOtpInput } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function OtpFixture() {
  const code = signal("");
  const masked = signal(true);
  const error = signal<string | boolean | null>("Code does not match");
  const changes = signal("none");
  const completes = signal("none");
  const events = signal("none");
  const addChange = (entry: string) => changes.set(append(changes() ?? "none", entry));
  const addComplete = (entry: string) => completes.set(append(completes() ?? "none", entry));
  const addEvent = (entry: string) => events.set(append(events() ?? "none", entry));

  return (
    <View style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text>OTP fixtures</Text>
        <ToneButton testID="otp-scheme" label="Toggle scheme" size="sm" variant="ghost" onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")} />
        <ToneButton testID="otp-clear" label="Clear code" size="sm" variant="secondary" onPress={() => code.set("")} />
        <ToneButton testID="otp-set" label="Set 999999" size="sm" variant="secondary" onPress={() => code.set("999999")} />
        <ToneButton testID="otp-clear-error" label="Clear error" size="sm" variant="secondary" onPress={() => error.set(null)} />
        <ToneButton testID="otp-flag-error" label="Flag error" size="sm" variant="secondary" onPress={() => error.set(true)} />
        <ToneButton testID="otp-toggle-mask" label="Toggle mask" size="sm" variant="secondary" onPress={() => masked.set(!masked())} />
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 330 }}>
          <ToneOtpInput
            testID="otp-basic"
            label="Verification code"
            description="6-digit code from your authenticator"
            required
            length={6}
            groups={2}
            validationType="numeric"
            value={code()}
            accessibilityLabel="Verification code, 6 digits"
            onChange={({ value }) => {
              code.set(value);
              addChange(`basic:${value}`);
            }}
            onComplete={({ value }) => addComplete(`basic:${value}`)}
            onFocus={() => addEvent("basic:focus")}
            onBlur={() => addEvent("basic:blur")}
          />
        </View>
        <View style={{ width: 250 }}>
          <ToneOtpInput
            testID="otp-alnum"
            label="Backup code"
            description="4 letters or digits"
            length={4}
            groups={2}
            validationType="alphanumeric"
            accessibilityLabel="Backup code, 4 characters"
            onChange={({ value }) => addChange(`alnum:${value}`)}
            onComplete={({ value }) => addComplete(`alnum:${value}`)}
          />
        </View>
        <View style={{ width: 220 }}>
          <ToneOtpInput
            testID="otp-masked"
            label="PIN"
            length={4}
            masked={masked()}
            defaultValue="2468"
            accessibilityLabel="PIN"
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 250 }}>
          <ToneOtpInput
            testID="otp-error"
            label="Confirm code"
            description="Re-enter the new code"
            length={4}
            defaultValue="12"
            error={error()}
            accessibilityLabel="Confirm code"
          />
        </View>
        <View style={{ width: 180 }}>
          <ToneOtpInput testID="otp-sm" label="Small" size="sm" length={4} defaultValue="12" accessibilityLabel="Small code" />
        </View>
        <View style={{ width: 240 }}>
          <ToneOtpInput testID="otp-lg" label="Large" size="lg" length={4} groups={2} defaultValue="1234" accessibilityLabel="Large code" />
        </View>
        <View style={{ width: 180 }}>
          <ToneOtpInput testID="otp-disabled" label="Disabled" length={4} defaultValue="1234" disabled accessibilityLabel="Disabled code" />
        </View>
        <View style={{ width: 320 }}>
          <ToneOtpInput testID="otp-single" label="Single group" length={6} defaultValue="123" accessibilityLabel="Single group code" />
        </View>
      </View>
      <View style={{ gap: 4 }}>
        <Text testID="otp-values">{`code:${code()} masked:${masked()} error:${String(error())}`}</Text>
        <Text testID="otp-changes">{changes()}</Text>
        <Text testID="otp-completes">{completes()}</Text>
        <Text testID="otp-events">{events()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><OtpFixture /></Window>);
