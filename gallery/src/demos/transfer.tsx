import { signal, Text, token, View } from "nsh";
import { ToneTransfer, type ToneTransferItem } from "nsh-tone";

const ITEMS: ToneTransferItem[] = [
  { id: "tokens", label: "Design Tokens", description: "Read & export" },
  { id: "deploy", label: "Production Deploy", description: "Cloudflare Pages" },
  { id: "audit", label: "Visual Audit", description: "Automated gate" },
  { id: "drafts", label: "Drafts", description: "Not ready", disabled: true },
  { id: "whatsnew", label: "What's New", description: "Release notes" },
];

const inkMuted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `transfer` (ToneTransfer): a controlled wide dual-pane
 * card with search, select-all toggle, disabled row and keyboard navigation,
 * plus a narrow stacked card with custom titles and no search, with a live
 * status line.
 */
export function TransferDemo() {
  const target = signal<string[]>(["tokens"]);
  const changes = signal(0);
  const narrowTarget = signal<string[]>(["deploy"]);
  const narrowChanges = signal(0);
  return (
    <View testID="demo-tf-wrap" style={{ gap: 10 }}>
      <ToneTransfer
        testID="demo-tf-main"
        items={ITEMS}
        value={target()}
        onChange={(next) => {
          target.set(next);
          changes.update((n) => n + 1);
        }}
        listHeight={160}
      />
      <ToneTransfer
        testID="demo-tf-narrow"
        items={ITEMS.slice(0, 4)}
        titles={["Available", "Assigned"]}
        value={narrowTarget()}
        onChange={(next) => {
          narrowTarget.set(next);
          narrowChanges.update((n) => n + 1);
        }}
        searchable={false}
        listHeight={110}
        style={{ width: 360 }}
      />
      <Text testID="demo-tf-status" style={{ fontSize: 12, color: inkMuted() }}>
        {`target ${target().join(",")} · narrow ${narrowTarget().join(",")} · changes ${changes()}·${narrowChanges()}`}
      </Text>
    </View>
  );
}
