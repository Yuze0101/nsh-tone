import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { TONE_COMMON_LOCALES, ToneLocaleSwitcher, toneFontFamily } from "nsh-tone";

const QUICK = TONE_COMMON_LOCALES.slice(0, 3);

function LocaleShot() {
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
          ToneLocaleSwitcher
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI locale switcher · outline / ghost / icon / glyph / segmented / inline · dialog / popover / menu
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneLocaleSwitcher testID="shot-ls-outline" defaultValue="zh" />
        <ToneLocaleSwitcher testID="shot-ls-glyph" variant="glyph" presentation="popover" defaultValue="ja" showSubtitle />
        <ToneLocaleSwitcher testID="shot-ls-ghost" variant="ghost" presentation="menu" defaultValue="fr" />
        <ToneLocaleSwitcher testID="shot-ls-icon" variant="icon" defaultValue="en" />
        <ToneLocaleSwitcher testID="shot-ls-md" size="md" triggerDisplay="short" showChevron defaultValue="de" />
      </View>
      <ToneLocaleSwitcher testID="shot-ls-seg" variant="segmented" defaultValue="en" />
      <ToneLocaleSwitcher
        testID="shot-ls-inline"
        variant="inline"
        locales={QUICK}
        columns={3}
        showSubtitle
        defaultValue="zh"
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <LocaleShot />
  </Window>
));
