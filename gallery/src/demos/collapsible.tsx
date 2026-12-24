import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneCollapsible, popoverDescriptionStyle, popoverLook, popoverTitleStyle } from "nsh-tone";

/**
 * Gallery demo for `collapsible` (ToneCollapsible): a controlled log section
 * toggled from an outside button, an uncontrolled advanced section and a
 * bordered variant, reporting their state in the status line.
 */
export function CollapsibleDemo(
  props: { initialLogOpen?: boolean; initialAdvancedOpen?: boolean; initialBorderedOpen?: boolean } = {},
) {
  const logOpen = signal(props.initialLogOpen ?? true);
  const advancedOpen = signal(props.initialAdvancedOpen ?? false);
  const borderedOpen = signal(props.initialBorderedOpen ?? true);
  const status = () =>
    `Sync: ${logOpen() ? "open" : "closed"} · Advanced: ${advancedOpen() ? "open" : "closed"}`;
  const lineStyle = () => ({ fontSize: 12, color: String(token("tone-ink-secondary")) });
  const mutedStyle = () => ({ fontSize: 13, color: String(token("tone-ink-muted")) });
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Collapsible 折叠容器</Text>
          <Text
            testID="demo-collapsible-status"
            style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}
          >
            {status()}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          A single disclosure: a Tone trigger row with a 14pt turning chevron, hover fill and spring-revealed panel — plain, bordered and chevron-start options.
        </Text>
        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
          <ToneButton
            testID="demo-collapsible-toggle"
            size="xs"
            variant="secondary"
            label={logOpen() ? "Collapse log" : "Expand log"}
            onPress={() => logOpen.set(!logOpen())}
          />
        </View>
        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: String(token("tone-border")) }}>
          <ToneCollapsible
            testID="demo-collapsible-log"
            open={logOpen()}
            trigger="Sync output (3 lines)"
            onOpenChange={(next) => logOpen.set(next)}
            style={{ paddingVertical: 4 }}
          >
            <View style={{ padding: 12, borderRadius: 10, backgroundColor: String(token("tone-bg-subtle")), gap: 2 }}>
              <Text style={lineStyle()}>✓ handbook-v3 index (46 docs)</Text>
              <Text style={lineStyle()}>✓ markdown checksums matched</Text>
              <Text style={lineStyle()}>✓ verified in 0.9s (37 ms P95)</Text>
            </View>
          </ToneCollapsible>
          <View style={{ height: 1, backgroundColor: String(token("tone-border")) }} />
          <ToneCollapsible
            testID="demo-collapsible-advanced"
            open={advancedOpen()}
            trigger={<Text style={{ fontSize: 14, fontWeight: 500, color: String(token("tone-ink-secondary")) }}>Advanced sync options</Text>}
            onOpenChange={(next) => advancedOpen.set(next)}
            style={{ paddingVertical: 4 }}
          >
            <Text style={mutedStyle()}>
              Incremental checks upload only document chunks whose content hash changed. Default on; toggle to force a full re-index.
            </Text>
          </ToneCollapsible>
        </View>
        <ToneCollapsible
          testID="demo-collapsible-bordered"
          variant="bordered"
          open={borderedOpen()}
          trigger="Bordered section"
          onOpenChange={(next) => borderedOpen.set(next)}
        >
          <Text style={mutedStyle()}>Paper card with a 1px border, 16pt corners and 14pt content inset.</Text>
        </ToneCollapsible>
      </View>
    </View>
  );
}
