import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneMobileSearchBar, toneFontFamily } from "nsh-tone";

const RECENT: ReadonlyArray<string> = ["wireless headphones", "mechanical keyboard", "usb-c hub"];
const HOT: ReadonlyArray<string> = ["Noise cancelling", "Phone stand", "Tablet cover"];
function MobileSearchBarShot() {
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
          ToneMobileSearchBar
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI mobile search · pill field · discovery chips · suggestions · clear · cancel · zh
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 24 }}>
        <View style={{ width: 360, height: 340 }}>
          <ToneMobileSearchBar
            testID="shot-msb-discovery"
            locale="en"
            value=""
            onChange={() => {}}
            onClearRecent={() => {}}
            placeholder="Search products"
            recentSearches={RECENT}
            hotSearches={HOT}
          />
        </View>
        <View style={{ width: 320, gap: 12 }}>
          <ToneMobileSearchBar
            testID="shot-msb-filled"
            locale="en"
            value="usb-c hub"
            onChange={() => {}}
            placeholder="Search products"
          />
          <ToneMobileSearchBar
            testID="shot-msb-always"
            locale="en"
            defaultValue=""
            showCancel="always"
            placeholder="Search products"
          />
          <ToneMobileSearchBar
            testID="shot-msb-zh"
            locale="zh-CN"
            value=""
            onChange={() => {}}
            placeholder="搜索商品、内容或服务…"
          />
          <ToneMobileSearchBar
            testID="shot-msb-disabled"
            locale="en"
            value="locked"
            disabled
            onChange={() => {}}
            placeholder="Disabled search"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <MobileSearchBarShot />
  </Window>
));
