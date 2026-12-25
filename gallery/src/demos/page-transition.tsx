import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  TonePageTransition,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  resolveToneNavDirection,
  type TonePageTransitionKind,
  type TonePageTransitionMode,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const ink = () => String(token("tone-ink"));

const ROUTES = [
  {
    path: "/",
    label: "Home",
    body: "Sibling cross-fade with zero travel. Choose a route to see directional forward and back travel.",
    height: 96,
  },
  {
    path: "/components",
    label: "Components",
    body: "Depth 1 section — moving here from /components/button is back; entering /components/button is forward.",
    height: 104,
  },
  {
    path: "/components/button",
    label: "Button",
    body: "Depth 2 detail — 14pt forward travel in; leaving to /components exits at +10pt and enters from −14pt.",
    height: 112,
  },
  {
    path: "/system",
    label: "System",
    body: "A sibling top-level section — cross-fade only, even when arriving from /components/button.",
    height: 86,
  },
] as const;

/**
 * Gallery demo for `page-transition` (TonePageTransition): a mini route
 * switcher that derives forward/back/sibling from pathnames, toggles
 * enter/presence mode and mirrors travel for RTL locales.
 */
export function PageTransitionDemo() {
  const route = signal(0);
  const path = signal<string>("/");
  const kind = signal<TonePageTransitionKind>("sibling");
  const mode = signal<TonePageTransitionMode>("enter");
  const rtl = signal(false);
  const page = () => ROUTES[route()]!;
  const navigate = (index: number) => {
    const next = ROUTES[index]!;
    kind.set(resolveToneNavDirection(path(), next.path));
    path.set(next.path);
    route.set(index);
  };

  return (
    <View testID="demo-pg-wrap" style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Page Transition 页面转场容器</Text>
          <Text
            testID="demo-pg-status"
            style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}
          >
            {`path ${path()} · kind ${kind()} · mode ${mode()} · ${rtl() ? "rtl" : "ltr"}`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Router-agnostic spatial page transition: 14pt forward/back travel, calm sibling cross-fade, reduced fade and instant cuts.
        </Text>
        <View style={{ width: "100%" }}>
          <TonePageTransition
            testID="demo-pg-panel"
            transitionKey={page().path}
            kind={kind()}
            mode={mode()}
            locale={rtl() ? "ar" : "en"}
          >
            <View
              testID={`demo-pg-page-${route()}`}
              style={{
                height: page().height,
                width: "100%",
                padding: 12,
                gap: 6,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: border(),
                backgroundColor: card(),
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: 600, color: ink() }}>{page().label}</Text>
              <Text style={{ fontSize: 12, color: muted() }}>{page().body}</Text>
            </View>
          </TonePageTransition>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          {ROUTES.map((item, index) => (
            <ToneButton
              testID={`demo-pg-go-${index}`}
              size="xs"
              variant={route() === index ? "secondary" : "ghost"}
              selected={route() === index}
              label={item.label}
              onPress={() => navigate(index)}
            />
          ))}
          <ToneButton
            testID="demo-pg-mode"
            size="xs"
            variant={mode() === "presence" ? "secondary" : "ghost"}
            selected={mode() === "presence"}
            label="Presence"
            onPress={() => mode.set(mode() === "presence" ? "enter" : "presence")}
          />
          <ToneButton
            testID="demo-pg-rtl"
            size="xs"
            variant={rtl() ? "secondary" : "ghost"}
            selected={rtl()}
            label="RTL"
            onPress={() => rtl.set(!rtl())}
          />
        </View>
      </View>
      <Text style={{ fontSize: 12, color: muted() }}>
        Enter 180ms out curve · exit 120ms exit curve (forward −6pt, back +10pt) · presence waits for exit · reduced 120ms fade
      </Text>
    </View>
  );
}
