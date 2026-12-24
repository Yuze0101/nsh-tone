import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneFloatingBar } from "nsh-tone";

function FloatingBarNarrowFixture() {
  return (
    <View testID="narrow-root" style={{ flex: 1, padding: 16, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>narrow floating bar fixture</Text>
      <ToneFloatingBar testID="fb-narrow" open count={12} label="selected">
        <ToneButton testID="fb-narrow-archive" size="xs" variant="secondary" label="Archive" />
        <ToneButton testID="fb-narrow-tag" size="xs" variant="ghost" label="Add tag" />
        <ToneButton testID="fb-narrow-move" size="xs" variant="ghost" label="Move to…" />
        <ToneButton testID="fb-narrow-delete" size="xs" variant="ghost" label="Delete" />
      </ToneFloatingBar>
      <ToneFloatingBar testID="fb-narrow-fixed" position="fixed" open count={7} label="项已选" locale="zh">
        <ToneButton testID="fb-narrow-fixed-archive" size="xs" variant="secondary" label="归档" />
      </ToneFloatingBar>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FloatingBarNarrowFixture />
  </Window>
));
