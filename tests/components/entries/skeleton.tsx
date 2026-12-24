import { mount, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSkeleton } from "nsh-tone";

function SkeletonFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Skeleton fixtures</Text>
      <ToneSkeleton testID="skel-text" />
      <View style={{ width: 300 }}>
        <ToneSkeleton testID="skel-lines" lines={3} />
      </View>
      <View style={{ width: 240 }}>
        <ToneSkeleton testID="skel-custom" lines={4} height={10} gap={6} />
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <ToneSkeleton testID="skel-rect" variant="rect" width={180} />
        <ToneSkeleton testID="skel-rounded" variant="rounded" width={120} height={32} />
        <ToneSkeleton testID="skel-circle" variant="circle" />
        <ToneSkeleton testID="skel-circle-sm" variant="circle" size={24} />
        <ToneSkeleton testID="skel-pill" width={120} height={12} radius="pill" />
      </View>
      <View style={{ width: 200, gap: 8 }}>
        <ToneSkeleton testID="skel-lines-min" lines={0} />
        <ToneSkeleton testID="skel-static" lines={99} animation="none" lineHeight={8} gap={4} />
      </View>
      <ToneSkeleton testID="skel-a11y" lines={2} accessibilityLabel="Loading inbox" />
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><SkeletonFixture /></Window>);
