import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSkeleton, toneFontFamily } from "nsh-tone";

function SkeletonShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 18, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneSkeleton</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI loading placeholder · text lines · rect / rounded / circle · pulse + shimmer sheen
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start" }}>
        <View style={{ width: 300, gap: 10 }}>
          <ToneSkeleton lines={3} />
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <ToneSkeleton variant="circle" size={40} />
            <View style={{ flex: 1, gap: 8 }}>
              <ToneSkeleton width={120} />
              <ToneSkeleton height={10} width="80%" />
            </View>
          </View>
        </View>
        <View style={{ width: 240, gap: 12 }}>
          <ToneSkeleton variant="rect" height={36} />
          <ToneSkeleton variant="rounded" height={76} />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <ToneSkeleton height={12} width={100} radius="pill" />
            <ToneSkeleton height={12} width={64} />
            <ToneSkeleton animation="none" height={12} width={40} />
          </View>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneSkeleton variant="circle" size={24} />
        <ToneSkeleton variant="circle" size={32} />
        <ToneSkeleton variant="circle" size={48} />
        <ToneSkeleton variant="rounded" width={96} height={48} />
        <ToneSkeleton variant="rect" width={128} height={24} radius="lg" />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><SkeletonShot /></Window>);
