import { View } from "nsh";
import { ToneCopyButton } from "nsh-tone";

/**
 * Gallery demo for `copy-button` (ToneCopyButton): secondary default, ghost
 * labeled, icon-only and primary with a custom icon and copied label.
 */
export function CopyButtonDemo() {
  return (
    <View testID="demo-copy-button" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <ToneCopyButton testID="demo-copy-default" text="https://tone.example/docs" size="sm" duration={250} />
      <ToneCopyButton
        text="npm install nsh-tone"
        label="Copy command"
        copiedLabel="Command copied"
        variant="ghost"
        size="sm"
      />
      <ToneCopyButton text="token-123" label={null} size="icon-sm" accessibilityLabel="Copy token" />
      <ToneCopyButton
        text="invite-code"
        label="Copy invite"
        copiedLabel="Invite copied"
        icon="link-2"
        size="sm"
        variant="primary"
      />
    </View>
  );
}
