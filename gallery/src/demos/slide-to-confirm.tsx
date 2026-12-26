import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneSlideToConfirm, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

type Size = "md" | "lg" | "xl" | "hero";

const SIZES: ReadonlyArray<{ value: Size; label: string }> = [
  { value: "md", label: "md" },
  { value: "lg", label: "lg" },
  { value: "xl", label: "xl" },
  { value: "hero", label: "hero" },
];

export function SlideToConfirmDemo() {
  const locale = signal<"en" | "zh">("en");
  const size = signal<Size>("md");
  const fill = signal(true);
  const log = signal("none");
  const attempts = signal(0);
  const pending = signal(false);
  const zh = (): boolean => locale() === "zh";

  const onConfirm = () => {
    const n = attempts() + 1;
    attempts.set(n);
    log.set(`confirm:${n}`);
    return new Promise<void>((resolve) => {
      pending.set(true);
      setTimeout(() => {
        pending.set(false);
        resolve();
      }, 700);
    });
  };

  return (
    <View testID="demo-stc" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12, alignItems: "center" }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <ToneButton
            testID="demo-stc-size"
            size="xs"
            variant="secondary"
            label={`Size: ${size()}`}
            onPress={() => {
              const i = SIZES.findIndex((s) => s.value === size());
              size.set(SIZES[(i + 1) % SIZES.length]!.value);
              log.set(`size:${SIZES[(i + 1) % SIZES.length]!.value}`);
            }}
          />
          <ToneButton
            testID="demo-stc-fill"
            size="xs"
            variant="secondary"
            label={fill() ? (zh() ? "填充：开" : "Fill: on") : zh() ? "填充：关" : "Fill: off"}
            onPress={() => {
              fill.set(!fill());
              log.set(`fill:${fill()}`);
            }}
          />
          <ToneButton
            testID="demo-stc-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
        </View>

        <View style={{ width: "100%", maxWidth: 340 }}>
          <ToneSlideToConfirm
            testID="demo-stc-main"
            size={size()}
            fill={fill()}
            locale={locale()}
            onConfirm={onConfirm}
            pendingLabel={zh() ? "发布中…" : "Deploying…"}
            successLabel={zh() ? "已发布到生产" : "Live in production"}
          >
            {zh() ? "向右滑动确认发布" : "Slide to confirm deploy"}
          </ToneSlideToConfirm>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-stc-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "拖动滑块或使用方向键 · 越过 82% 即确认" : "Drag the thumb or use arrow keys · confirm past 82%"}
          </Text>
          <Text testID="demo-stc-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {`${locale()} · size:${size()} · fill:${fill()} · log:${log()} · pending:${pending()}`}
          </Text>
        </View>
      </View>
    </View>
  );
}
