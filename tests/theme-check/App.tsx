import { mount, Text, View, token, setTheme } from "nsh";
import { Window } from "nsh/desktop";

/**
 * Renders representative Tone tokens through both the NSH built-in names and
 * the `tone-*` custom tokens, and through the Tailwind scale extensions.
 * `nsh check` proves every class is known; `nsh test` proves values resolve.
 */
function App() {
  return (
    <View testID="root" class="bg-background text-foreground p-(--tone-space-4) gap-(--tone-gap-field)">
      <Text testID="builtin-bg" class="text-foreground">builtin background</Text>
      <View testID="card" class="bg-card border border-border rounded-lg shadow-none p-(--tone-card-p)">
        <Text testID="card-fg" class="text-card-foreground text-base font-medium tracking-tight leading-body">
          Card title
        </Text>
        <Text testID="muted" class="text-muted-foreground text-sm">
          Muted copy
        </Text>
      </View>
      <View testID="primary" class="bg-primary rounded-md h-(--tone-control-h-md) px-(--tone-btn-px-md) items-center justify-center">
        <Text testID="primary-fg" class="text-primary-foreground text-sm font-semibold">
          Primary action
        </Text>
      </View>
      <View testID="raw" class="bg-tone-bg border border-tone-border rounded-(--tone-radius-lg)">
        <Text testID="raw-ink" class="text-tone-ink-secondary">raw tokens</Text>
      </View>
      <View testID="status" class="bg-tone-success-soft border border-tone-success-border">
        <Text testID="status-ink" class="text-tone-success-ink">success</Text>
      </View>
      <Text testID="font-sans" class="font-sans">sans</Text>
      <Text testID="font-mono" class="font-mono">mono</Text>
      <Text testID="font-display" class="font-display">display</Text>
      <Text testID="font-kbd" class="font-kbd">kbd</Text>
      <Text testID="token-bg">{token("tone-bg")}</Text>
      <Text testID="token-radius">{`${token("radius")}`}</Text>
      <Text testID="token-control-h">{`${token("tone-control-h-md")}`}</Text>
      <Text testID="token-radius-md">{`${token("tone-radius-md")}`}</Text>
      <Text testID="token-success">{token("tone-success-solid")}</Text>
      <Text testID="token-font">{token("font-sans")}</Text>
      <View testID="switch-theme" onPress={() => setTheme({ cssVars: { light: { "tone-bg": "#123456" }, dark: { "tone-bg": "#123456" } } })}>
        <Text>switch</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main">{App}</Window>);
