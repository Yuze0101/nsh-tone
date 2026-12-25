import { signal, Text, token, View } from "nsh";
import {
  ToneAnimatedItem,
  ToneAnimatedList,
  ToneButton,
  ToneThemeScope,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type ToneMotionMode,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const ink = () => String(token("tone-ink"));

interface DemoRow {
  id: string;
  label: string;
  meta: string;
}

const INITIAL_ROWS: DemoRow[] = [
  { id: "glass", label: "glass.tsx", meta: "14.2 KB" },
  { id: "calendar", label: "calendar.tsx", meta: "8.6 KB" },
  { id: "command", label: "command-dialog.tsx", meta: "7.4 KB" },
];

const MODES: Array<{ id: ToneMotionMode; label: string }> = [
  { id: "full", label: "Full" },
  { id: "reduced", label: "Reduced" },
  { id: "instant", label: "Instant" },
];

/**
 * Gallery demo for `animated-list` (ToneAnimatedList): insert/remove rows
 * with popLayout exits, bounded stagger, and full/reduced/instant scopes.
 */
export function AnimatedListDemo() {
  const items = signal<DemoRow[]>(INITIAL_ROWS.map((row) => ({ ...row })));
  const seq = signal(4);
  const mode = signal<ToneMotionMode>("full");
  const stagger = signal(true);
  const log = signal("ready");

  const insert = () => {
    const n = seq();
    seq.set(n + 1);
    const next: DemoRow = { id: `p${n}`, label: `primitive-${n}.tsx`, meta: `${3 + (n % 5)}.8 KB` };
    const current = items();
    const kept = current.length >= 4 ? current.slice(0, 3) : current;
    items.set([next, ...kept]);
    log.set(`inserted primitive-${n}`);
  };
  const remove = (id: string) => {
    items.set(items().filter((row) => row.id !== id));
    log.set(`removed ${id}`);
  };
  const reset = () => {
    items.set(INITIAL_ROWS.map((row) => ({ ...row })));
    log.set("reset");
  };

  return (
    <View testID="demo-ald-wrap" style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Animated List 动效列表</Text>
          <Text
            testID="demo-ald-status"
            style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}
          >
            {`${items().length} items · motion ${mode()} · stagger ${stagger() ? "on" : "off"} · ${log()}`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          popLayout spring list: new rows enter from 6pt / 0.98 on the gentle spring, exiting rows pin in place and fade out
          while siblings glide into the gap.
        </Text>
        <View style={{ width: "100%" }}>
          <ToneThemeScope motion={mode()}>
            <ToneAnimatedList
              testID="demo-ald-list"
              items={() => items()}
              keyOf={(item) => item.id}
              stagger={stagger()}
              style={{ gap: 6 }}
            >
              {(item) => (
                <ToneAnimatedItem
                  testID={`demo-ald-item-${item().id}`}
                  style={{
                    height: 38,
                    width: "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: 12,
                    gap: 8,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: border(),
                    backgroundColor: card(),
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 }}>
                    <Text style={{ fontSize: 13, fontWeight: 500, color: ink(), numberOfLines: 1 }}>
                      {item().label}
                    </Text>
                    <Text style={{ fontSize: 12, color: muted(), numberOfLines: 1 }}>{item().meta}</Text>
                  </View>
                  <View
                    testID={`demo-ald-remove-${item().id}`}
                    onPress={() => remove(item().id)}
                    style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}
                  >
                    <Text style={{ fontSize: 12, color: muted() }}>×</Text>
                  </View>
                </ToneAnimatedItem>
              )}
            </ToneAnimatedList>
          </ToneThemeScope>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          <ToneButton testID="demo-ald-insert" size="xs" variant="secondary" label="Insert top" onPress={insert} />
          <ToneButton testID="demo-ald-reset" size="xs" variant="ghost" label="Reset" onPress={reset} />
          {MODES.map((item) => (
            <ToneButton
              testID={`demo-ald-motion-${item.id}`}
              size="xs"
              variant={mode() === item.id ? "secondary" : "ghost"}
              selected={mode() === item.id}
              label={item.label}
              onPress={() => mode.set(item.id)}
            />
          ))}
          <ToneButton
            testID="demo-ald-stagger"
            size="xs"
            variant={stagger() ? "secondary" : "ghost"}
            selected={stagger()}
            label="Stagger"
            onPress={() => stagger.set(!stagger())}
          />
        </View>
      </View>
      <Text style={{ fontSize: 12, color: muted() }}>
        Enter gentle spring 320/34/1 from +6pt · exit 110ms on the exit curve (y −4, scale 0.98) · stagger 40ms capped at
        160ms · reduced 120ms fade · instant cut
      </Text>
    </View>
  );
}
