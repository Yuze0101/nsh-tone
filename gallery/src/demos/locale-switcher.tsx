import { locale as nshLocale, signal, Text, token, View } from "nsh";
import { TONE_COMMON_LOCALES, ToneLocaleSwitcher } from "nsh-tone";

const QUICK = TONE_COMMON_LOCALES.slice(0, 4);
const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `locale-switcher` (ToneLocaleSwitcher): a controlled
 * locale shared by an outline dialog with search, a glyph popover with
 * subtitles, a ghost menu, an icon dialog, a segmented row with overflow and
 * a compact inline grid, wired to NSH `setLocale` with a live status line.
 */
export function LocaleSwitcherDemo() {
  const selected = signal("en");
  const changes = signal(0);
  const pick = (next: string) => {
    selected.set(next);
    changes.update((n) => n + 1);
  };
  return (
    <View testID="demo-ls-wrap" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneLocaleSwitcher
          testID="demo-ls-outline"
          value={selected()}
          onValueChange={pick}
          searchable
        />
        <ToneLocaleSwitcher
          testID="demo-ls-glyph"
          variant="glyph"
          presentation="popover"
          value={selected()}
          onValueChange={pick}
          showSubtitle
        />
        <ToneLocaleSwitcher
          testID="demo-ls-menu"
          variant="ghost"
          presentation="menu"
          value={selected()}
          onValueChange={pick}
        />
        <ToneLocaleSwitcher
          testID="demo-ls-icon"
          variant="icon"
          value={selected()}
          onValueChange={pick}
        />
      </View>
      <ToneLocaleSwitcher
        testID="demo-ls-seg"
        variant="segmented"
        value={selected()}
        onValueChange={pick}
      />
      <ToneLocaleSwitcher
        testID="demo-ls-inline"
        variant="inline"
        locales={QUICK}
        columns={2}
        showSubtitle
        value={selected()}
        onValueChange={pick}
      />
      <Text testID="demo-ls-status" style={{ fontSize: 12, color: muted() }}>
        {`locale ${selected()} · i18n ${nshLocale()} · changes ${changes()}`}
      </Text>
    </View>
  );
}
