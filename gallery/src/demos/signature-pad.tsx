import { signal, Text, token, View } from "nsh";
import { ToneSignaturePad } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

/**
 * Gallery demo for `signature-pad` (ToneSignaturePad): an interactive pad
 * whose status line reports each committed stroke's PNG export or the
 * `null` clear/undo-to-empty report, with the component's own Undo / Clear
 * footer controls.
 */
export function SignaturePadDemo() {
  const last = signal("Sign above · drag to draw");
  const commits = signal(0);
  const strokes = signal(0);

  return (
    <View testID="demo-sp-wrap" style={{ gap: 10 }}>
      <View
        style={{
          padding: 14,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
        }}
      >
        <ToneSignaturePad
          testID="demo-sp-pad"
          height={150}
          locale="en"
          accessibilityLabel="Demo signature"
          onChange={(url) => {
            commits.set(commits() + 1);
            if (url) {
              strokes.set(strokes() + 1);
              last.set(`PNG export · ${Math.max(1, Math.round(url.length / 1024))} KB`);
            } else {
              strokes.set(0);
              last.set("Cleared · onChange(null)");
            }
          }}
        />
      </View>
      <Text testID="demo-sp-status" style={{ fontSize: 12, color: muted() }}>
        <Text style={{ fontSize: 12, color: ink() }}>{last()}</Text>
        {` · exports ${commits()}`}
      </Text>
    </View>
  );
}
