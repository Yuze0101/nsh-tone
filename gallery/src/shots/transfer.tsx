import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneTransfer, toneFontFamily, type ToneTransferItem } from "nsh-tone";

const ITEMS: ToneTransferItem[] = [
  { id: "tokens", label: "Design Tokens", description: "Read & export" },
  { id: "deploy", label: "Production Deploy", description: "Cloudflare Pages" },
  { id: "audit", label: "Visual Audit", description: "Automated gate" },
  { id: "drafts", label: "Drafts", description: "Not ready", disabled: true },
  { id: "whatsnew", label: "What's New", description: "Release notes" },
];

function TransferShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneTransfer
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI transfer · dual pane · search · select all · move · narrow stack
        </Text>
      </View>
      <ToneTransfer
        testID="shot-tf-wide"
        items={ITEMS}
        defaultValue={["tokens"]}
        listHeight={160}
        style={{ width: 712 }}
      />
      <ToneTransfer
        testID="shot-tf-narrow"
        items={ITEMS.slice(0, 4)}
        titles={["Available", "Assigned"]}
        defaultValue={["deploy"]}
        listHeight={110}
        style={{ width: 360 }}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TransferShot />
  </Window>
));
