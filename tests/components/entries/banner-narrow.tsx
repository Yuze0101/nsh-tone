import { mount, Scroll, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBanner, ToneButton } from "nsh-tone";

function BannerNarrow() {
  return (
    <Scroll testID="bn-narrow-page" style={{ flex: 1, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ padding: 16, gap: 12 }}>
        <ToneBanner
          testID="bn-sticky"
          tone="info"
          title="Sticky notice"
          dismissible
          sticky
          locale="en"
        >
          Stays pinned while the page scrolls.
        </ToneBanner>
        <ToneBanner
          testID="bn-narrow"
          tone="warning"
          title="Storage almost full"
          dismissible
          locale="en"
          action={<ToneButton testID="bn-narrow-action" size="xs" variant="secondary" label="Manage" />}
        >
          Only 1.2 GB remains in your workspace. Free space or upgrade the plan to keep sync running.
        </ToneBanner>
        <ToneBanner testID="bn-narrow-accent" tone="success" variant="accent" title="Synced" locale="en">
          All 46 handbook pages passed build checks.
        </ToneBanner>
        <Text testID="bn-narrow-caption" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
          narrow banner fixture
        </Text>
        <View style={{ height: 1200 }} />
      </View>
    </Scroll>
  );
}

mount(() => (
  <Window id="main">
    <BannerNarrow />
  </Window>
));
