import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneIcon, ToneStickyActionBar, type ToneStickyActionIcon } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));

function Ctl(props: { id: string; label: string; onPress: () => void }) {
  return (
    <View
      testID={props.id}
      role="button"
      onPress={props.onPress}
      style={{
        height: 28,
        paddingHorizontal: 8,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: surface(),
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ fontSize: 12, color: ink() }}>{props.label}</Text>
    </View>
  );
}

function StickyActionBarFixture() {
  const log = signal<ReadonlyArray<string>>([]);
  const liked = signal(false);
  const cart = signal(2);
  const busy = signal(false);
  const primaryOff = signal(false);
  const showSecondary = signal(true);
  const zh = signal(false);
  const push = (message: string) => log.set([...log(), message]);

  const mainIcons = (): ReadonlyArray<ToneStickyActionIcon> => [
    {
      id: "chat",
      label: "Chat",
      icon: <ToneIcon name="bell" size={17} tint={String(token("tone-ink-secondary"))} />,
      onClick: () => push("icon:chat"),
    },
    {
      id: "save",
      label: "Save",
      icon: "heart",
      active: liked(),
      onClick: () => {
        liked.set(!liked());
        push("icon:save");
      },
    },
    {
      id: "bag",
      label: "Bag",
      icon: "layers",
      badge: cart(),
      onClick: () => push("icon:bag"),
    },
    {
      id: "alerts",
      label: "Alerts",
      icon: "clock",
      badge: true,
      onClick: () => push("icon:alerts"),
    },
    {
      id: "more",
      label: "More",
      icon: "settings",
      badge: 120,
      disabled: true,
      onClick: () => push("icon:more"),
    },
  ];

  return (
    <View
      style={{
        flex: 1,
        padding: 16,
        gap: 10,
        backgroundColor: String(token("tone-bg")),
      }}
    >
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
        <Ctl id="ctl-busy" label="Busy" onPress={() => busy.set(!busy())} />
        <Ctl id="ctl-primary-off" label="Primary off" onPress={() => primaryOff.set(!primaryOff())} />
        <Ctl id="ctl-secondary" label="Secondary" onPress={() => showSecondary.set(!showSecondary())} />
        <Ctl id="ctl-zh" label="Zh" onPress={() => zh.set(!zh())} />
        <Ctl
          id="ctl-reset"
          label="Reset"
          onPress={() => {
            log.set([]);
            liked.set(false);
            cart.set(2);
            busy.set(false);
            primaryOff.set(false);
            showSecondary.set(true);
            zh.set(false);
          }}
        />
      </View>
      <Text testID="sab-state" style={{ fontSize: 12, color: muted() }}>
        {`liked:${String(liked())} · cart:${cart()} · busy:${String(busy())} · off:${String(primaryOff())} · secondary:${String(showSecondary())} · zh:${String(zh())}`}
      </Text>
      <Text testID="sab-log" style={{ fontSize: 12, color: muted() }}>
        {log().join("|")}
      </Text>

      <View
        testID="sab-main-wrap"
        style={{
          width: 640,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: String(token("tone-bg-subtle")),
          overflow: "hidden",
          paddingTop: 24,
        }}
      >
        <ToneStickyActionBar
          testID="sab-main"
          position="static"
          locale={zh() ? "zh-CN" : "en"}
          icons={mainIcons()}
          summary={
            <View testID="sab-summary-inner">
              <Text testID="sab-price" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                $24.00
              </Text>
            </View>
          }
          secondaryAction={
            showSecondary()
              ? {
                  label: "Add to Bag",
                  onClick: () => {
                    cart.update((n) => n + 1);
                    push("secondary:add");
                  },
                }
              : undefined
          }
          primaryAction={{
            label: "Buy Now",
            loading: busy(),
            disabled: primaryOff(),
            onClick: () => push("primary:buy"),
          }}
        />
      </View>

      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <View
          testID="sab-single-wrap"
          style={{
            width: 340,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: String(token("tone-bg-subtle")),
            overflow: "hidden",
          }}
        >
          <ToneStickyActionBar
            testID="sab-single"
            position="static"
            locale="en"
            accessibilityLabel="Continue bar"
            primaryAction={{ label: "Continue", onClick: () => push("single:continue") }}
          />
        </View>
        <View
          testID="sab-rtl-wrap"
          style={{
            width: 340,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: String(token("tone-bg-subtle")),
            overflow: "hidden",
          }}
        >
          <ToneStickyActionBar
            testID="sab-rtl"
            position="static"
            locale="en"
            rtl
            icons={[
              {
                id: "fav",
                label: "Save",
                icon: "heart",
                badge: 2,
                active: true,
                onClick: () => push("rtl:icon"),
              },
            ]}
            primaryAction={{ label: "Go", onClick: () => push("rtl:primary") }}
          />
        </View>
      </View>

      <View
        testID="sab-variants-wrap"
        style={{
          width: 640,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: String(token("tone-bg-subtle")),
          overflow: "hidden",
        }}
      >
        <ToneStickyActionBar
          testID="sab-variants"
          position="static"
          locale="en"
          secondaryAction={{ label: "Boost", variant: "accent", onClick: () => push("variants:boost") }}
          primaryAction={{ label: "Delete", variant: "destructive", onClick: () => push("variants:delete") }}
        />
      </View>

      <View
        testID="sab-sticky-wrap"
        style={{
          width: 640,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: String(token("tone-bg-subtle")),
          overflow: "hidden",
        }}
      >
        <ToneStickyActionBar
          testID="sab-sticky"
          position="sticky"
          locale="en"
          primaryAction={{ label: "Sticky CTA", onClick: () => push("sticky:go") }}
        />
      </View>

      <ToneStickyActionBar
        testID="sab-fixed"
        icons={[
          {
            id: "fav",
            label: "Save",
            icon: "heart",
            onClick: () => push("fixed:icon"),
          },
        ]}
        secondaryAction={{ label: "Cart", onClick: () => push("fixed:secondary") }}
        primaryAction={{ label: "Checkout", onClick: () => push("fixed:primary") }}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <StickyActionBarFixture />
  </Window>
));
