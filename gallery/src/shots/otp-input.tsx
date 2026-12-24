import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneOtpInput, toneFontFamily } from "nsh-tone";

function OtpInputShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneOtpInput</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI one-time code · recessed cells · groups · masked · alphanumeric · sizes · error
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 310 }}>
          <ToneOtpInput
            testID="shot-otp-code"
            label="Verification code"
            description="6-digit code from your authenticator"
            required
            length={6}
            groups={2}
            defaultValue="384"
            accessibilityLabel="Verification code, 6 digits"
          />
        </View>
        <View style={{ width: 220 }}>
          <ToneOtpInput
            testID="shot-otp-large"
            label="Large code"
            size="lg"
            length={4}
            groups={2}
            defaultValue="42"
            accessibilityLabel="Large code, 4 digits"
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 150 }}>
          <ToneOtpInput
            testID="shot-otp-pin"
            label="PIN"
            size="sm"
            length={4}
            masked
            defaultValue="2468"
            accessibilityLabel="PIN, 4 digits"
          />
        </View>
        <View style={{ width: 214 }}>
          <ToneOtpInput
            testID="shot-otp-alnum"
            label="Backup code"
            length={4}
            groups={2}
            validationType="alphanumeric"
            defaultValue="A1"
            accessibilityLabel="Backup code, 4 characters"
          />
        </View>
        <View style={{ width: 230 }}>
          <ToneOtpInput
            testID="shot-otp-invalid"
            label="Confirm code"
            description="Re-enter the new code"
            length={4}
            defaultValue="12"
            error="Code does not match"
            accessibilityLabel="Confirm code, 4 digits"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><OtpInputShot /></Window>);
