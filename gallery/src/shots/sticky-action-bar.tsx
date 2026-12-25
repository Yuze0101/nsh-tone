import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneStickyActionBar, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));
const ink = () => String(token("tone-ink"));

function Preview(props: { caption: string; width: number; children: any }) {
  return (
    <View style={{ width: props.width, gap: 4 }}>
      <Text
        style={{
          fontSize: 12,
          color: muted(),
          fontFamily: toneFontFamily("system"),
          paddingHorizontal: 4,
        }}
      >
        {props.caption}
      </Text>
      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: String(token("tone-bg-subtle")),
          overflow: "hidden",
          paddingTop: 22,
        }}
      >
        {props.children}
      </View>
    </View>
  );
}

function StickyActionBarShot() {
  const noop = () => {};
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: ink(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneStickyActionBar
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: muted(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI bottom action bar · glass bar · 44pt icons · badges · summary · width-locked CTAs
        </Text>
      </View>
      <Preview caption="inset static bar · 44pt icon actions · active + count/dot/99+ badges · summary · two CTAs" width={712}>
        <ToneStickyActionBar
          testID="shot-sab-main"
          position="static"
          locale="en"
          icons={[
            { id: "chat", label: "Chat", icon: "bell", onClick: noop },
            { id: "save", label: "Save", icon: "heart", active: true, onClick: noop },
            { id: "bag", label: "Bag", icon: "layers", badge: 2, onClick: noop },
            { id: "alerts", label: "Alerts", icon: "clock", badge: true, onClick: noop },
            { id: "more", label: "More", icon: "settings", badge: 120, disabled: true, onClick: noop },
          ]}
          summary={
            <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>$24.00</Text>
          }
          secondaryAction={{ label: "Add to Bag", onClick: noop }}
          primaryAction={{ label: "Buy Now", onClick: noop }}
        />
      </Preview>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <Preview caption="zh · summary + two CTAs" width={350}>
          <ToneStickyActionBar
            testID="shot-sab-zh"
            position="static"
            locale="zh-CN"
            icons={[{ id: "bag", label: "购物袋", icon: "layers", badge: 3, onClick: noop }]}
            summary={
              <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>¥199</Text>
            }
            secondaryAction={{ label: "加入购物袋", onClick: noop }}
            primaryAction={{ label: "立即购买", onClick: noop }}
          />
        </Preview>
        <Preview caption="accent + destructive CTA variants" width={350}>
          <ToneStickyActionBar
            testID="shot-sab-variants"
            position="static"
            locale="en"
            secondaryAction={{ label: "Boost", variant: "accent", onClick: noop }}
            primaryAction={{ label: "Delete", variant: "destructive", onClick: noop }}
          />
        </Preview>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <StickyActionBarShot />
  </Window>
));
