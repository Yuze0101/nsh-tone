import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneApp, ToneButton, toneToken } from "nsh-tone";
import { LUCIDE_ICON_NAMES, TONE_ICON_SIZES, ToneIcon } from "nsh-tone/icons";
import * as behaviors from "nsh-tone/behaviors";
import * as blocks from "nsh-tone/blocks";
import * as charts from "nsh-tone/charts";
import * as genui from "nsh-tone/genui";
import { TONE_CJK_FONT_PRESETS, TONE_FONT_STACKS, TONE_LATIN_FAMILIES } from "nsh-tone/fonts";

function PackageCheck() {
  const pressed = signal("idle");
  return (
    <ToneApp>
      <View testID="pkg-root" style={{ flex: 1, padding: 24, gap: 10 }}>
        <Text testID="pkg-title">Package check</Text>
        <ToneButton testID="pkg-button" label="Press" onPress={() => pressed.set("pressed")} />
        <Text testID="pkg-state">{pressed()}</Text>
        <View testID="pkg-icon-box" style={{ width: 24, height: 24 }}>
          <ToneIcon testID="pkg-icon" name="check" size={16} />
        </View>
        <Text testID="pkg-icon-sizes">{Object.values(TONE_ICON_SIZES).join("/")}</Text>
        <Text testID="pkg-icons">{String(LUCIDE_ICON_NAMES.length)}</Text>
        <Text testID="pkg-reserved">{`${Object.keys(blocks).length},${typeof charts.ToneLineAreaChart},${typeof charts.ToneChartSyncProvider},${Object.keys(charts).length > 0},${typeof genui.createToneStreamParser},${Object.keys(genui).length > 50}`}</Text>
        <Text testID="pkg-genui">{`${Object.keys(genui.toneCatalog.components).length},${Object.keys(genui.toneCatalog.actions).length},${genui.toneCatalog.getActionRisk("deleteResource")},${genui.toneCatalog.validateProps("Card", { title: "x" }).ok},${typeof genui.ToneSpecRenderer},${genui.toneCoreRegistry.get("Card") ? "registry" : "missing"},${Object.keys(genui.toneRegistry.components).length},${genui.toneRegistry.get("StatusView") && genui.toneRegistry.get("BarChart") ? "ext" : "missing"},${typeof genui.createToneChannelEngine}-${Object.keys(genui.TONE_CHANNEL_COMPILERS).length}-${genui.getToneChannelCompiler("slack")?.id},${typeof genui.createToneA2UIAdapter === "function" && typeof genui.toneSpecToA2UIMessages === "function" ? "a2ui" : "missing"},${typeof genui.createToneAgUiAdapter === "function" && typeof genui.createAgUiSseParser === "function" ? "agui" : "missing"},${typeof genui.createToneOpenUILibrary === "function" && typeof genui.fromOpenUIParseResult === "function" ? "openui" : "missing"}`}</Text>
        <Text testID="pkg-behaviors">{`${typeof behaviors.createApprovalGate}-${typeof behaviors.createGridFocus}-${typeof behaviors.createReorder}-${typeof behaviors.createFocusRecovery}-${Object.keys(behaviors).length}`}</Text>
        <Text testID="pkg-fonts">{`${Object.keys(TONE_FONT_STACKS).join(",")}|${Object.keys(TONE_CJK_FONT_PRESETS).length}|${Object.keys(TONE_LATIN_FAMILIES).length}`}</Text>
        <Text testID="pkg-token">{String(toneToken("tone-bg"))}</Text>
      </View>
    </ToneApp>
  );
}

mount(() => <Window id="main"><PackageCheck /></Window>);
