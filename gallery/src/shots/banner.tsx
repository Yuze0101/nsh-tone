import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBanner, ToneButton, toneFontFamily } from "nsh-tone";

function BannerShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneBanner
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI full-width announcement bar · default / accent / solid · sm + md · sticky
        </Text>
      </View>
      <View style={{ gap: 8 }}>
        <ToneBanner testID="shot-bn-neutral" tone="neutral" title="Maintenance window" locale="en">
          Routine search index upgrade Sunday 02:00–02:15.
        </ToneBanner>
        <ToneBanner testID="shot-bn-info" tone="info" title="Update available" dismissible locale="en">
          v3.4 runtime is live with automatic region failover.
        </ToneBanner>
        <ToneBanner testID="shot-bn-success" tone="success" variant="accent" title="Release live" locale="en">
          All 46 handbook pages passed build checks.
        </ToneBanner>
        <ToneBanner testID="shot-bn-warning" tone="warning" title="Quota notice" locale="en">
          Monthly API usage reached 85%.
        </ToneBanner>
        <ToneBanner
          testID="shot-bn-destructive"
          tone="destructive"
          title="Sync paused"
          locale="en"
          action={<ToneButton testID="shot-bn-undo" size="xs" variant="secondary" label="Undo" />}
        >
          handbook-v3 has unresolved conflicts; publishing paused.
        </ToneBanner>
        <ToneBanner testID="shot-bn-ai" tone="ai" variant="solid" title="AI review ready" locale="en">
          Glossary consistency scan finished across EN and JA drafts.
        </ToneBanner>
        <ToneBanner testID="shot-bn-sm" tone="neutral" size="sm" title="Small notice" locale="en">
          Six-point vertical padding for dense toolbars.
        </ToneBanner>
        <ToneBanner testID="shot-bn-body-only" tone="info" locale="en">
          Body-only static banner omits its role.
        </ToneBanner>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <BannerShot />
  </Window>
));
