import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneOtpInput } from "nsh-tone";

/**
 * Gallery demo for `otp-input` (ToneOtpInput): a controlled 6-digit code in
 * two groups with live progress/completion status and a clear action.
 */
export function OtpInputDemo() {
  const code = signal("");
  const status = signal("Enter the 6-digit code");
  return (
    <View testID="demo-otp" style={{ gap: 8 }}>
      <ToneOtpInput
        testID="demo-otp-code"
        label="Verification code"
        description="6-digit code from your authenticator"
        required
        length={6}
        groups={2}
        value={code()}
        accessibilityLabel="Verification code, 6 digits"
        onChange={({ value }) => {
          code.set(value);
          status.set(value.length === 0 ? "Enter the 6-digit code" : `${value.length} of 6 digits`);
        }}
        onComplete={({ value }) => status.set(`Complete: ${value}`)}
      />
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <Text testID="demo-otp-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
          {status()}
        </Text>
        <ToneButton
          testID="demo-otp-clear"
          label="Clear"
          size="sm"
          variant="ghost"
          onPress={() => {
            code.set("");
            status.set("Enter the 6-digit code");
          }}
        />
      </View>
    </View>
  );
}
