import { mount, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import "nsh-tone/fonts/misans";
import "nsh-tone/fonts/harmony";
import "nsh-tone/fonts/oppo";
import "nsh-tone/fonts/system";
import {
  toneFontFamily,
  TONE_FONT_STACKS,
  TONE_CJK_FONT_PRESETS,
  TONE_LATIN_FAMILIES,
} from "nsh-tone/fonts";
import { TONE_LATIN_FONTS_READY } from "nsh-tone/fonts/latin";
import { TONE_MISANS_FONT_READY } from "nsh-tone/fonts/misans";
import { TONE_HARMONY_FONT_READY } from "nsh-tone/fonts/harmony";
import { TONE_OPPO_FONT_READY } from "nsh-tone/fonts/oppo";
import { signal } from "nsh";

const ready = signal("pending");
const readyDetail = signal("");
Promise.all([TONE_LATIN_FONTS_READY, TONE_MISANS_FONT_READY, TONE_HARMONY_FONT_READY, TONE_OPPO_FONT_READY])
  .then((all) => {
    readyDetail.set(all.flat().join(","));
    ready.set("ready");
  })
  .catch((e: unknown) => ready.set(`error:${String(e)}`));

function App() {
  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Text testID="ready">{ready()}</Text>
      <Text testID="ready-detail">{readyDetail()}</Text>
      <Text testID="latin" style={{ fontSize: 15 }}>Inter Latin 400</Text>
      <Text testID="latin-display" style={{ fontFamily: toneFontFamily("misans", "display"), fontSize: 20 }}>
        Instrument Sans 标题
      </Text>
      <Text testID="latin-mono" style={{ fontFamily: toneFontFamily("misans", "mono"), fontSize: 13 }}>
        const mono = 1;
      </Text>
      <Text testID="misans" style={{ fontFamily: TONE_FONT_STACKS.misans.sans, fontSize: 17 }}>
        MiSans中文排版测试
      </Text>
      <Text testID="misans-bold" style={{ fontFamily: TONE_FONT_STACKS.misans.sans, fontSize: 17, fontWeight: 700 }}>
        MiSans粗细字重
      </Text>
      <Text testID="harmony" style={{ fontFamily: TONE_FONT_STACKS.harmony.sans, fontSize: 17 }}>
        HarmonyOS中文排版测试
      </Text>
      <Text testID="harmony-semibold" style={{ fontFamily: TONE_FONT_STACKS.harmony.sans, fontSize: 17, fontWeight: 600 }}>
        鸿蒙半粗
      </Text>
      <Text testID="oppo" style={{ fontFamily: TONE_FONT_STACKS.oppo.sans, fontSize: 17 }}>
        OPPOSans中文排版测试
      </Text>
      <Text testID="oppo-bold" style={{ fontFamily: TONE_FONT_STACKS.oppo.sans, fontSize: 17, fontWeight: 700 }}>
        OPPO变体字重
      </Text>
      <Text testID="system" style={{ fontFamily: TONE_FONT_STACKS.system.sans, fontSize: 17 }}>
        系统字体中文
      </Text>
      <Text testID="meta">{`${TONE_LATIN_FAMILIES.sans}|${TONE_CJK_FONT_PRESETS.harmony.families[0]}|${toneFontFamily("oppo", "sans")}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{App}</Window>);
