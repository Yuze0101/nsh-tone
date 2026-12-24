import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneToc, toneFontFamily, type ToneTocItem } from "nsh-tone";

const ITEMS: ReadonlyArray<ToneTocItem> = [
  { id: "overview", title: "Overview", depth: 0 },
  { id: "auth", title: "Authentication", depth: 1 },
  { id: "limits", title: "Rate Limits", depth: 1, badge: "v2" },
  { id: "webhooks", title: "Webhooks", depth: 0 },
];

const ZH_ITEMS: ReadonlyArray<ToneTocItem> = [
  { id: "overview", title: "快速概览", depth: 0 },
  { id: "auth", title: "身份认证", depth: 1 },
  { id: "webhooks", title: "事件回调", depth: 1 },
];

function TocShot() {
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
          ToneToc
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI table of contents · depth indents · badges · scrollspy · sticky mobile trigger
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View
          style={{
            width: 440,
            padding: 12,
            gap: 12,
            flexDirection: "row",
            borderRadius: 12,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            backgroundColor: String(token("tone-bg-surface")),
          }}
        >
          <View
            style={{
              width: 216,
              height: 208,
              padding: 12,
              gap: 6,
              borderRadius: 10,
              backgroundColor: String(token("tone-bg-subtle")),
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: 600, color: String(token("tone-ink")) }}>
              Rate Limits
            </Text>
            <Text style={{ fontSize: 14, lineHeight: 20, color: String(token("tone-ink-secondary")) }}>
              Token-bucket quotas per organization with Retry-After backoff hints and burst windows.
            </Text>
          </View>
          <View style={{ flexGrow: 1, flexShrink: 1 }}>
            <ToneToc
              testID="shot-toc-desktop"
              items={ITEMS}
              activeId="limits"
              onActiveChange={() => undefined}
              mobileTrigger={false}
              locale="en"
            />
          </View>
        </View>
        <View
          style={{
            width: 252,
            padding: 12,
            gap: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            backgroundColor: String(token("tone-bg-surface")),
          }}
        >
          <ToneToc
            testID="shot-toc-mobile-en"
            items={ITEMS}
            activeId="overview"
            forceMobileTrigger
            locale="en"
            onActiveChange={() => undefined}
          />
          <ToneToc
            testID="shot-toc-mobile-zh"
            items={ZH_ITEMS}
            activeId="auth"
            locale="zh-CN"
            forceMobileTrigger
            onActiveChange={() => undefined}
          />
          <ToneToc
            testID="shot-toc-mobile-bare"
            items={ITEMS}
            activeId="webhooks"
            title={null}
            forceMobileTrigger
            locale="en"
            onActiveChange={() => undefined}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TocShot />
  </Window>
));
