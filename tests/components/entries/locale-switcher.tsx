import { colorScheme, locale as nshLocale, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  TONE_COMMON_LOCALES,
  ToneLocaleSwitcher,
  type ToneLocaleOption,
} from "nsh-tone";

const DISABLED_OPTIONS: ReadonlyArray<ToneLocaleOption> = [
  { value: "en", label: "English", glyph: "Aa", shortLabel: "EN" },
  { value: "zh", label: "简体中文", glyph: "简", shortLabel: "中" },
  { value: "fr", label: "Français", glyph: "É", shortLabel: "FR", disabled: true },
  { value: "ja", label: "日本語", glyph: "あ", shortLabel: "JA" },
];

const muted = () => String(token("tone-ink-muted"));

function LocaleFixture() {
  const outlineLog = signal("none");
  const ghostLog = signal("none");
  const glyphLog = signal("none");
  const segLog = signal("none");
  const inlineLog = signal("none");
  const syncLog = signal("none");
  const openLog = signal("none");
  const open = signal(false);
  const controlled = signal("en");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View
      testID="root"
      style={{
        flex: 1,
        padding: 20,
        gap: 10,
        backgroundColor: String(token("tone-bg")),
        alignItems: "flex-start",
      }}
    >
      <View testID="toggle-scheme" role="button" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
      <Text testID="i18n-locale">{`i18n:${nshLocale()}`}</Text>

      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneLocaleSwitcher
          testID="ls-outline"
          defaultValue="zh"
          onValueChange={(next) => outlineLog.set(`${outlineLog()} > ${next}`)}
        />
        <ToneLocaleSwitcher
          testID="ls-outline-zh"
          locale="zh-CN"
          defaultValue="en"
          searchable
        />
        <ToneLocaleSwitcher testID="ls-icon" variant="icon" defaultValue="ja" />
        <ToneLocaleSwitcher
          testID="ls-glyph"
          variant="glyph"
          presentation="popover"
          defaultValue="zh"
          searchable
          showSubtitle
          onValueChange={(next) => glyphLog.set(`${glyphLog()} > ${next}`)}
        />
        <ToneLocaleSwitcher
          testID="ls-ghost-menu"
          variant="ghost"
          presentation="menu"
          defaultValue="en"
          onValueChange={(next) => ghostLog.set(`${ghostLog()} > ${next}`)}
        />
        <ToneLocaleSwitcher
          testID="ls-menu-search"
          variant="ghost"
          presentation="menu"
          defaultValue="en"
          searchable
        />
        <ToneLocaleSwitcher testID="ls-md" size="md" triggerDisplay="short" showChevron defaultValue="fr" />
        <ToneLocaleSwitcher testID="ls-custom-icon" variant="icon" icon="layers" defaultValue="en" />
      </View>

      <Text testID="outline-log">{`Outline ${outlineLog()}`}</Text>
      <Text testID="glyph-log">{`Glyph ${glyphLog()}`}</Text>
      <Text testID="ghost-log">{`Ghost ${ghostLog()}`}</Text>

      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneLocaleSwitcher
          testID="ls-seg"
          variant="segmented"
          defaultValue="en"
          onValueChange={(next) => segLog.set(`${segLog()} > ${next}`)}
        />
        <ToneLocaleSwitcher
          testID="ls-seg-3"
          variant="segmented"
          locales={TONE_COMMON_LOCALES.slice(0, 3)}
          defaultValue="en"
        />
        <ToneLocaleSwitcher testID="ls-disabled" defaultValue="en" disabled />
        <ToneLocaleSwitcher
          testID="ls-disabled-opt"
          locales={DISABLED_OPTIONS}
          defaultValue="en"
          variant="glyph"
        />
        <ToneLocaleSwitcher
          testID="ls-sync-off"
          defaultValue="en"
          syncLocale={false}
          onValueChange={(next) => syncLog.set(`${syncLog()} > ${next}`)}
        />
      </View>
      <Text testID="seg-log">{`Seg ${segLog()}`}</Text>
      <Text testID="sync-log">{`Sync ${syncLog()}`}</Text>

      <ToneLocaleSwitcher
        testID="ls-inline"
        variant="inline"
        defaultValue="en"
        onValueChange={(next) => inlineLog.set(`${inlineLog()} > ${next}`)}
        style={{ width: 420 }}
      />
      <Text testID="inline-log">{`Inline ${inlineLog()}`}</Text>

      <ToneLocaleSwitcher
        testID="ls-inline-disabled"
        variant="inline"
        locales={DISABLED_OPTIONS}
        defaultValue="en"
        style={{ width: 360 }}
      />

      <ToneLocaleSwitcher
        testID="ls-inline-3"
        variant="inline"
        locales={TONE_COMMON_LOCALES.filter((o) => ["en", "zh", "ar", "ja"].includes(o.value))}
        defaultValue="ar"
        columns={3}
        showGlyph={false}
        showSubtitle
        style={{ width: 480 }}
      />

      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneLocaleSwitcher
          testID="ls-controlled"
          value={controlled()}
          onValueChange={(next) => controlled.set(next)}
          presentation="popover"
        />
        <ToneLocaleSwitcher
          testID="ls-ctrl-open"
          variant="glyph"
          presentation="popover"
          open={open()}
          onOpenChange={(next) => {
            open.set(next);
            openLog.set(next ? "open" : "close");
          }}
          defaultValue="en"
        />
      </View>
      <Text testID="open-log">{`Open ${openLog()}`}</Text>

      <Text testID="fixture-muted" style={{ fontSize: 12, color: muted() }}>
        locale fixture ready
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <LocaleFixture />
  </Window>
));
