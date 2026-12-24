import { signal, Text, token, View } from "nsh";
import {
  ToneInput,
  ToneInputGroup,
  ToneInputGroupAddon,
  ToneInputGroupButton,
  ToneInputGroupText,
} from "nsh-tone";

const inkMuted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `input-group` (ToneInputGroup): URL and currency frames
 * with leading/trailing addons, a flush Copy button, sm/lg frames, invalid
 * and disabled groups with a live status line.
 */
export function InputGroupDemo() {
  const slug = signal("handbook");
  const copies = signal(0);
  return (
    <View testID="demo-ig" style={{ gap: 10 }}>
      <ToneInputGroup testID="demo-ig-url" accessibilityLabel="Workspace URL" style={{ width: 420 }}>
        <ToneInputGroupAddon align="inline-start">
          <ToneInputGroupText>https://</ToneInputGroupText>
        </ToneInputGroupAddon>
        <ToneInput
          testID="demo-ig-url-input"
          accessibilityLabel="Subdomain"
          value={slug()}
          onChange={(e) => slug.set(e.value)}
        />
        <ToneInputGroupAddon align="inline-end">
          <ToneInputGroupText>.tonenote.dev</ToneInputGroupText>
        </ToneInputGroupAddon>
      </ToneInputGroup>
      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <ToneInputGroup testID="demo-ig-price" accessibilityLabel="Price" style={{ width: 260 }}>
          <ToneInputGroupAddon align="inline-start">
            <ToneInputGroupText>$</ToneInputGroupText>
          </ToneInputGroupAddon>
          <ToneInput testID="demo-ig-price-input" accessibilityLabel="Amount" defaultValue="483.90" />
          <ToneInputGroupAddon align="inline-end">
            <ToneInputGroupText>USD</ToneInputGroupText>
          </ToneInputGroupAddon>
        </ToneInputGroup>
        <ToneInputGroup testID="demo-ig-copy-group" accessibilityLabel="Slug" style={{ width: 260 }}>
          <ToneInput testID="demo-ig-copy-input" accessibilityLabel="Slug text" defaultValue="tone-ui" />
          <ToneInputGroupButton
            testID="demo-ig-copy"
            label="Copy"
            icon="copy"
            onPress={() => copies.update((n) => n + 1)}
          />
        </ToneInputGroup>
      </View>
      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <ToneInputGroup testID="demo-ig-sm" size="sm" accessibilityLabel="Small price" style={{ width: 200 }}>
          <ToneInputGroupAddon align="inline-start">
            <ToneInputGroupText>$</ToneInputGroupText>
          </ToneInputGroupAddon>
          <ToneInput testID="demo-ig-sm-input" accessibilityLabel="Small amount" defaultValue="12" />
          <ToneInputGroupAddon align="inline-end">
            <ToneInputGroupText>USD</ToneInputGroupText>
          </ToneInputGroupAddon>
        </ToneInputGroup>
        <ToneInputGroup testID="demo-ig-lg" size="lg" accessibilityLabel="Large price" style={{ width: 200 }}>
          <ToneInputGroupAddon align="inline-start">
            <ToneInputGroupText>$</ToneInputGroupText>
          </ToneInputGroupAddon>
          <ToneInput testID="demo-ig-lg-input" accessibilityLabel="Large amount" defaultValue="1200" />
          <ToneInputGroupAddon align="inline-end">
            <ToneInputGroupText>USD</ToneInputGroupText>
          </ToneInputGroupAddon>
        </ToneInputGroup>
      </View>
      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <ToneInputGroup testID="demo-ig-invalid" invalid accessibilityLabel="Invalid handle" style={{ width: 200 }}>
          <ToneInputGroupAddon align="inline-start">
            <ToneInputGroupText>@</ToneInputGroupText>
          </ToneInputGroupAddon>
          <ToneInput testID="demo-ig-invalid-input" accessibilityLabel="Handle" defaultValue="bad value" />
        </ToneInputGroup>
        <ToneInputGroup testID="demo-ig-disabled" disabled accessibilityLabel="Disabled amount" style={{ width: 200 }}>
          <ToneInputGroupAddon align="inline-start">
            <ToneInputGroupText>$</ToneInputGroupText>
          </ToneInputGroupAddon>
          <ToneInput testID="demo-ig-disabled-input" accessibilityLabel="Locked amount" defaultValue="10.00" />
        </ToneInputGroup>
      </View>
      <Text testID="demo-ig-status" style={{ fontSize: 12, color: inkMuted() }}>
        {`url ${slug()} · copies ${copies()}`}
      </Text>
    </View>
  );
}
