import { signal, Text, token, View } from "nsh";
import { ToneBadge, ToneMorphCard } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `morph-card` (ToneMorphCard): two card triggers side by
 * side that expand into centered floating dialogs over the Tone scrim with
 * shared bounds (and the clip guardrail for wide cards), reporting open and
 * close through onOpenChange.
 */
export function MorphCardDemo() {
  const log = signal("Tap a card to expand · Esc, scrim or close returns it");

  return (
    <View testID="demo-mc-wrap" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 230 }}>
          <ToneMorphCard
            testID="demo-mc-token"
            id="token-audit"
            title="Token audit"
            meta="Updated today"
            badge={<ToneBadge tone="success" dot label="Pass" />}
            summary="Unified optical tokens and keyboard polish across every surface."
            detail="All semantic colour, radius, shadow and motion parameters derive from a single schema for light and dark parity."
            locale="en"
            onOpenChange={(open) => log.set(`Token audit ${open ? "opened" : "closed"}`)}
          />
        </View>
        <View style={{ width: 230 }}>
          <ToneMorphCard
            testID="demo-mc-notes"
            id="release-notes"
            title="Release notes v1.3"
            meta="12 updates"
            badge={<ToneBadge tone="neutral" label="New" />}
            summary="Shared-bounds cards glide into a floating detail dialog, switching to clip when ratios diverge."
            detail="Full changelog and migration guide inside. Long content stays inside the viewport's height budget."
            maxWidth="sm"
            locale="en"
            onOpenChange={(open) => log.set(`Release notes ${open ? "opened" : "closed"}`)}
          />
        </View>
      </View>
      <Text testID="demo-mc-status" style={{ fontSize: 12, color: muted() }}>
        {log()}
      </Text>
    </View>
  );
}
