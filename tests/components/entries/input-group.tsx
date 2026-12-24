import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneInput,
  ToneInputGroup,
  ToneInputGroupAddon,
  ToneInputGroupButton,
  ToneInputGroupText,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));

function InputGroupFixture() {
  const url = signal("handbook");
  const urlLog = signal<string[]>([]);
  const copies = signal(0);
  const firsts = signal(0);
  const small = signal("small");
  const large = signal("large");
  const disabledVal = signal("10.00");
  return (
    <View testID="ig-fixture" style={{ width: 900, padding: 20, gap: 14 }}>
      <Text style={{ fontSize: 16, fontWeight: 600 }}>Input groups</Text>
      <ToneInputGroup testID="ig-url" accessibilityLabel="Workspace URL">
        <ToneInputGroupAddon testID="ig-url-start" align="inline-start">
          <ToneInputGroupText>https://</ToneInputGroupText>
        </ToneInputGroupAddon>
        <ToneInput
          testID="ig-url-input"
          accessibilityLabel="Subdomain"
          value={url()}
          onChange={(e) => {
            url.set(e.value);
            urlLog.update((l) => [...l, e.value]);
          }}
        />
        <ToneInputGroupAddon testID="ig-url-end" align="inline-end">
          <ToneInputGroupText>.tonenote.dev</ToneInputGroupText>
        </ToneInputGroupAddon>
      </ToneInputGroup>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Text testID="ig-url-mirror" style={{ fontSize: 12, color: ink() }}>{`url ${url()}`}</Text>
        <Text testID="ig-url-log" style={{ fontSize: 12, color: inkMuted() }}>{urlLog().join(" | ") || "none"}</Text>
      </View>
      <ToneInputGroup testID="ig-money" accessibilityLabel="Price">
        <ToneInputGroupAddon align="inline-start">
          <ToneInputGroupText>$</ToneInputGroupText>
        </ToneInputGroupAddon>
        <ToneInput testID="ig-money-input" accessibilityLabel="Amount" defaultValue="483.90" />
        <ToneInputGroupAddon align="inline-end">
          <ToneInputGroupText>USD</ToneInputGroupText>
        </ToneInputGroupAddon>
      </ToneInputGroup>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneInputGroup testID="ig-sm" size="sm" style={{ width: 240 }}>
          <ToneInputGroupAddon align="inline-start">
            <ToneInputGroupText>SM://</ToneInputGroupText>
          </ToneInputGroupAddon>
          <ToneInput testID="ig-sm-input" accessibilityLabel="Small" value={small()} onChange={(e) => small.set(e.value)} />
          <ToneInputGroupAddon align="inline-end">
            <ToneInputGroupText>.sm</ToneInputGroupText>
          </ToneInputGroupAddon>
        </ToneInputGroup>
        <ToneInputGroup testID="ig-lg" size="lg" style={{ width: 240 }}>
          <ToneInputGroupAddon align="inline-start">
            <ToneInputGroupText>LG://</ToneInputGroupText>
          </ToneInputGroupAddon>
          <ToneInput testID="ig-lg-input" accessibilityLabel="Large" value={large()} onChange={(e) => large.set(e.value)} />
          <ToneInputGroupAddon align="inline-end">
            <ToneInputGroupText>.lg</ToneInputGroupText>
          </ToneInputGroupAddon>
        </ToneInputGroup>
      </View>
      <ToneInputGroup testID="ig-invalid" invalid accessibilityLabel="Invalid handle">
        <ToneInputGroupAddon align="inline-start">
          <ToneInputGroupText>@</ToneInputGroupText>
        </ToneInputGroupAddon>
        <ToneInput testID="ig-invalid-input" accessibilityLabel="Handle" defaultValue="bad value" />
        <ToneInputGroupAddon align="inline-end">
          <ToneInputGroupText>.app</ToneInputGroupText>
        </ToneInputGroupAddon>
      </ToneInputGroup>
      <ToneInputGroup testID="ig-disabled" disabled accessibilityLabel="Disabled price">
        <ToneInputGroupAddon align="inline-start">
          <ToneInputGroupText>$</ToneInputGroupText>
        </ToneInputGroupAddon>
        <ToneInput
          testID="ig-disabled-input"
          accessibilityLabel="Locked amount"
          value={disabledVal()}
          onChange={(e) => disabledVal.set(e.value)}
        />
        <ToneInputGroupButton testID="ig-disabled-btn" label="Apply" onPress={() => copies.update((n) => n + 1)} />
      </ToneInputGroup>
      <ToneInputGroup testID="ig-button" accessibilityLabel="Slug">
        <ToneInput testID="ig-button-input" accessibilityLabel="Slug text" defaultValue="tone-ui" />
        <ToneInputGroupButton testID="ig-copy" label="Copy" icon="copy" onPress={() => copies.update((n) => n + 1)} />
      </ToneInputGroup>
      <ToneInputGroup testID="ig-first" accessibilityLabel="Prefill">
        <ToneInputGroupButton testID="ig-prefill" align="inline-start" label="Prefill" onPress={() => firsts.update((n) => n + 1)} />
        <ToneInput testID="ig-first-input" accessibilityLabel="Name" defaultValue="ada" />
      </ToneInputGroup>
      <Text testID="ig-counts" style={{ fontSize: 12, color: inkMuted() }}>{`copies ${copies()} · firsts ${firsts()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main"><InputGroupFixture /></Window>);
