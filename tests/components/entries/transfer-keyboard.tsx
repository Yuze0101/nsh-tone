import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneTransfer, type ToneTransferItem } from "nsh-tone";

const ITEMS: ToneTransferItem[] = [
  { id: "tokens", label: "Design Tokens", description: "Read & export" },
  { id: "deploy", label: "Production Deploy", description: "Cloudflare Pages" },
  { id: "audit", label: "Visual Audit", description: "Automated gate" },
  { id: "drafts", label: "Drafts", description: "Not ready", disabled: true },
  { id: "whatsnew", label: "What's New", description: "Release notes" },
];

function KeyboardFixture() {
  const target = signal<string[]>(["tokens"]);
  const log = signal("none");
  return (
    <View testID="kb-root" style={{ padding: 20 }}>
      <ToneTransfer
        testID="kb"
        items={ITEMS}
        value={target()}
        onChange={(next) => {
          target.set(next);
          log.set(`${log()} > ${next.join("+") || "-"}`);
        }}
        searchable={false}
        style={{ width: 520 }}
      />
      <Text testID="kb-mirror">{`KB ${target().join(",")} log ${log()}`}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <KeyboardFixture />
  </Window>
));
