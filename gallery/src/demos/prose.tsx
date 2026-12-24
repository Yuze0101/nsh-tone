import { signal, Text, View, token } from "nsh";
import {
  ToneButton,
  ToneProse,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type ToneProseSize,
} from "nsh-tone";

const article = [
  "### Zero-downtime primary cutover",
  "",
  "Completed the Tokyo primary migration early Monday. Traffic drained to the standby cluster in **18 seconds** while `P99` latency held under 32 ms. Read the [migration guide](https://tone.example/migrate) for the checklist.",
  "",
  "> Pre-warmed connection pools avoided cold-start spikes during promotion.",
  "",
  "- Pre-warmed read replica connection pools",
  "- Kept the previous primary read-only for 30 minutes",
  "- Verified checksums before reopening writes",
  "",
  "#### Rollback plan",
  "",
  "Re-point `DATABASE_PRIMARY` and restart the API workers; *no schema changes* shipped in this window. Measured with `nsh bench --region tokyo` at 09:40 UTC.",
].join("\n");

/**
 * Gallery demo for `prose` (ToneProse): a long-form editorial article on NSH
 * TextView with Tone's prose typography, size buttons (sm/base/lg) and link
 * press reporting in the status line.
 */
export function ProseDemo() {
  const size = signal<ToneProseSize>("base");
  const lastLink = signal("none");
  const status = () => `${size()} · link ${lastLink()}`;
  const monoStyle = () => ({
    fontSize: 12,
    color: String(token("tone-ink-muted")),
  });
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Prose 排版正文</Text>
          <Text testID="demo-prose-status" style={{ ...monoStyle(), flexShrink: 1, numberOfLines: 1 }}>
            {status()}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Long-form Markdown typography on NSH TextView: headings, quotes, lists, inline code, links and tables with Tone's 65ch measure, relaxed leading and CJK scale.
        </Text>
        <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
          <ToneButton testID="demo-prose-sm" size="xs" variant="secondary" label="Small" selected={size() === "sm"} onPress={() => size.set("sm")} />
          <ToneButton testID="demo-prose-base" size="xs" variant="secondary" label="Base" selected={size() === "base"} onPress={() => size.set("base")} />
          <ToneButton testID="demo-prose-lg" size="xs" variant="secondary" label="Large" selected={size() === "lg"} onPress={() => size.set("lg")} />
        </View>
        <ToneProse
          testID="demo-prose"
          markdown={article}
          size={size()}
          onLinkPress={(e) => lastLink.set(e.url)}
        />
      </View>
    </View>
  );
}
