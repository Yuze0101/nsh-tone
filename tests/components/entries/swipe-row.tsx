import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneIcon,
  ToneButton,
  ToneSwipeRow,
  ToneThemeScope,
  toneFontFamily,
  type ToneSwipeAction,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const surface = () => String(token("tone-bg-surface"));
const bg = () => String(token("tone-bg"));

function RowBody(props: { title: string; desc?: string; time?: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: surface(),
      }}
    >
      <View style={{ gap: 1 }}>
        <Text style={{ fontSize: 14, fontWeight: 500, color: ink(), fontFamily: toneFontFamily("system") }}>
          {props.title}
        </Text>
        {props.desc !== undefined ? (
          <Text style={{ fontSize: 14, color: muted(), fontFamily: toneFontFamily("system") }}>{props.desc}</Text>
        ) : null}
      </View>
      {props.time !== undefined ? (
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>{props.time}</Text>
      ) : null}
    </View>
  );
}

export function SwipeRowFixture() {
  const log = signal("none");
  const push = (entry: string) => log.set(log() === "none" ? entry : `${log()}|${entry}`);
  const disabled = signal(false);
  const locale = signal<"en" | "ar">("en");
  const ctrl = signal<"left" | "right" | null>(null);
  const ctrlInitial = signal<"left" | "right" | null>("right");
  const lifecycle = signal("none");
  const record = (entry: string) => lifecycle.set(lifecycle() === "none" ? entry : `${lifecycle()}|${entry}`);

  const changes = (name: string) => (side: "left" | "right" | null) => {
    record(`${name}:${side === null ? "null" : side}`);
  };

  const mainActions = (): ToneSwipeAction[] => [
    { id: "archive", label: "Archive", icon: "archive", tone: "accent", onClick: () => push("archive") },
    { id: "delete", label: "Delete", icon: "trash", tone: "destructive", onClick: () => push("delete") },
  ];

  return (
    <View
      testID="sr-root"
      style={{ flex: 1, padding: 20, gap: 12, backgroundColor: bg(), alignItems: "flex-start" }}
    >
      <Text testID="sr-title" style={{ fontSize: 14, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
        SwipeRow fixtures
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <ToneButton testID="sr-reset" size="xs" variant="secondary" label="Reset" onPress={() => { log.set("none"); lifecycle.set("none"); ctrl.set(null); disabled.set(false); locale.set("en"); }} />
        <ToneButton testID="sr-locale" size="xs" variant="ghost" label="Locale" onPress={() => locale.set(locale() === "en" ? "ar" : "en")} />
        <ToneButton testID="sr-disabled-toggle" size="xs" variant="ghost" label="Disabled" onPress={() => disabled.set(!disabled())} />
        <ToneButton testID="sr-ctrl-left" size="xs" variant="ghost" label="Ctrl left" onPress={() => ctrl.set("left")} />
        <ToneButton testID="sr-ctrl-right" size="xs" variant="ghost" label="Ctrl right" onPress={() => ctrl.set("right")} />
        <ToneButton testID="sr-ctrl-none" size="xs" variant="ghost" label="Ctrl none" onPress={() => ctrl.set(null)} />
      </View>
      <Text testID="sr-log" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>{log()}</Text>
      <Text testID="sr-lifecycle" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>{lifecycle()}</Text>

      {/* 1. Main trailing actions row: archive (accent) + delete (destructive). */}
      <View testID="sr-main-wrap" style={{ width: 340 }}>
        <ToneSwipeRow
          testID="sr-main"
          actions={mainActions()}
          locale={locale()}
          disabled={disabled()}
          onOpenedSideChange={changes("main")}
        >
          <RowBody title="Release v1.0" desc="12 assets synced to edge" time="2m" />
        </ToneSwipeRow>
      </View>

      {/* 2. Leading (pin accent default + read neutral) and trailing (delete destructive) actions. */}
      <View testID="sr-both-wrap" style={{ width: 340 }}>
        <ToneSwipeRow
          testID="sr-both"
          leadingActions={[
            { id: "pin", label: "Pin", icon: "pin", onClick: () => push("pin") },
            { id: "read", label: "Read", tone: "neutral", onClick: () => push("read") },
          ]}
          actions={[{ id: "delete", label: "Delete", icon: "trash", tone: "destructive", onClick: () => push("delete2") }]}
          locale={locale()}
          onOpenedSideChange={changes("both")}
        >
          <RowBody title="Homepage copy update" desc="Awaiting design review" time="18m" />
        </ToneSwipeRow>
      </View>

      {/* 3. Disabled row. */}
      <View testID="sr-disabled-wrap" style={{ width: 340 }}>
        <ToneSwipeRow
          testID="sr-disabled"
          disabled
          actions={[{ id: "delete", label: "Delete", tone: "destructive", onClick: () => push("disabled-delete") }]}
          onOpenedSideChange={changes("disabled")}
        >
          <RowBody title="Disabled row" />
        </ToneSwipeRow>
      </View>

      {/* 4. No actions: plain row, no group role or keys. */}
      <View testID="sr-plain-wrap" style={{ width: 340 }}>
        <ToneSwipeRow testID="sr-plain">
          <RowBody title="Plain row" />
        </ToneSwipeRow>
      </View>

      {/* 5. Controlled row (side owned by the fixture). */}
      <View testID="sr-ctrl-wrap" style={{ width: 340 }}>
        <ToneSwipeRow
          testID="sr-ctrl"
          openedSide={ctrl()}
          onOpenedSideChange={(side) => {
            ctrl.set(side);
            record(`ctrl:${side === null ? "null" : side}`);
          }}
          actions={[{ id: "archive", label: "Archive", icon: "archive", tone: "accent", onClick: () => push("ctrl-archive") }]}
          locale={locale()}
        >
          <RowBody title="Controlled row" />
        </ToneSwipeRow>
      </View>

      {/* 6. Controlled row that starts open at rest. */}
      <View testID="sr-ctrl-init-wrap" style={{ width: 340 }}>
        <ToneSwipeRow
          testID="sr-ctrl-init"
          openedSide={ctrlInitial()}
          onOpenedSideChange={(side) => {
            ctrlInitial.set(side);
            record(`ctrl-init:${side === null ? "null" : side}`);
          }}
          actions={[{ id: "archive", label: "Archive", tone: "accent", onClick: () => push("init-archive") }]}
        >
          <RowBody title="Controlled initial row" />
        </ToneSwipeRow>
      </View>

      {/* 7. Sibling rows: opening one closes the other. */}
      <View testID="sr-sibling-wrap" style={{ width: 340, gap: 8 }}>
        <ToneSwipeRow
          testID="sr-sib-a"
          actions={[{ id: "archive", label: "Archive", tone: "accent", onClick: () => push("sib-a") }]}
          onOpenedSideChange={changes("sib-a")}
        >
          <RowBody title="Sibling A" />
        </ToneSwipeRow>
        <ToneSwipeRow
          testID="sr-sib-b"
          actions={[{ id: "archive", label: "Archive", tone: "accent", onClick: () => push("sib-b") }]}
          onOpenedSideChange={changes("sib-b")}
        >
          <RowBody title="Sibling B" />
        </ToneSwipeRow>
      </View>

      {/* 8. Reduced and instant motion scopes. */}
      <ToneThemeScope motion="reduced">
        <View testID="sr-reduced-wrap" style={{ width: 340 }}>
          <ToneSwipeRow
            testID="sr-reduced"
            actions={[{ id: "delete", label: "Delete", tone: "destructive", onClick: () => push("reduced-delete") }]}
          >
            <RowBody title="Reduced row" />
          </ToneSwipeRow>
        </View>
      </ToneThemeScope>
      <ToneThemeScope motion="instant">
        <View testID="sr-instant-wrap" style={{ width: 340 }}>
          <ToneSwipeRow
            testID="sr-instant"
            actions={[{ id: "delete", label: "Delete", tone: "destructive", onClick: () => push("instant-delete") }]}
          >
            <RowBody title="Instant row" />
          </ToneSwipeRow>
        </View>
      </ToneThemeScope>

      {/* 9. Explicit RTL locale. */}
      <View testID="sr-rtl-wrap" style={{ width: 340 }}>
        <ToneSwipeRow
          testID="sr-rtl"
          locale="ar"
          actions={[
            { id: "archive", label: "أرشفة", tone: "accent", onClick: () => push("rtl-archive") },
            { id: "delete", label: "حذف", tone: "destructive", onClick: () => push("rtl-delete") },
          ]}
          leadingActions={[{ id: "pin", label: "تثبيت", onClick: () => push("rtl-pin") }]}
        >
          <RowBody title="RTL row" />
        </ToneSwipeRow>
      </View>

      {/* 10. Custom action width row. */}
      <View testID="sr-narrow-wrap" style={{ width: 340 }}>
        <ToneSwipeRow
          testID="sr-narrow"
          actionWidth={56}
          actions={[
            { id: "archive", label: "Arc", tone: "accent", onClick: () => push("narrow-archive") },
            { id: "delete", label: "Del", tone: "destructive", onClick: () => push("narrow-delete") },
          ]}
        >
          <RowBody title="Release v1.0" />
        </ToneSwipeRow>
      </View>

      {/* 11. Single neutral trailing action with a custom icon node. */}
      <View testID="sr-neutral-wrap" style={{ width: 340 }}>
        <ToneSwipeRow
          testID="sr-neutral"
          actions={[
            {
              id: "flag",
              label: "Flag",
              icon: <ToneIcon name="bookmark" size={16} strokeWidth={1.5} absoluteStrokeWidth tint={ink()} />,
              onClick: () => push("flag"),
            },
          ]}
        >
          <RowBody title="Neutral row" />
        </ToneSwipeRow>
      </View>

      {/* 12. Press-outside target below the rows. */}
      <View testID="sr-other" onPress={() => push("other")} style={{ width: 200, padding: 8, backgroundColor: "#ddd" }}>
        <Text style={{ fontSize: 13, color: ink(), fontFamily: toneFontFamily("system") }}>Other press target</Text>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SwipeRowFixture />
  </Window>
));
