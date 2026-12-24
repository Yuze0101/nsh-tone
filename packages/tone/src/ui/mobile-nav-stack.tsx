/**
 * ToneMobileNavStack — Tone UI's mobile navigation stack on NSH NavStack /
 * NavPage.
 *
 * Tone passes a controlled `stack` array (bottom-to-top entries with a key,
 * optional title and a render function), an `onPop` callback, an
 * edge-swipe-back toggle, and contained/locale options. NSH's native
 * `NavStack` owns the navigation behavior: pages stay mounted while covered,
 * pushes and pops animate (slide), the back keys / `app.back()` / browser
 * back pop the top page natively, and the native back gesture (iOS swipe
 * back, Android predictive back) follows the finger. This wrapper maps the
 * controlled Tone stack onto a `createNavStack` state, keeps routes stable
 * per entry key so pages keep their state, reports native pops through
 * `onPop`, and styles the root/pages through `looks/mobile-nav-stack.ts`.
 *
 * Content stays the app's: `entry.render()` fills the page on every platform
 * (including the page's own header on desktops/web, exactly like Tone's
 * `ToneMobileHeader` inside the entry); `entry.title` drives the native
 * system header on iOS/Android and labels the page for assistive tech.
 */
import {
  createNavStack,
  NavPage,
  NavStack,
  type NavStackChangeEvent,
} from "nsh/base";
import { effect, signal, untracked, View, type JSX, type ViewStyle } from "nsh";
import { mobileNavStackLook } from "../looks";

export interface ToneMobileNavEntry {
  /** Stable identity of the entry (unique within `stack`); routes reuse the key so pages keep state. */
  key: string;
  /** System header title on iOS/Android and the page's accessibility label. */
  title?: string;
  /** Renders the whole screen content (including any header the app draws, like Tone's mobile header). */
  render: () => JSX.Element;
}

interface MobileNavRoute {
  key: string;
}

export interface ToneMobileNavStackProps {
  /** Navigation stack ordered bottom-to-top; the last item is the active foreground screen. */
  stack: ReadonlyArray<ToneMobileNavEntry>;
  /** Called when the user goes back natively (back key, back button, browser back, swipe back) past a page. */
  onPop?: () => void;
  /** Enable the native edge-swipe back gesture when depth > 1 and `onPop` is given (default `true`). */
  edgeSwipeBack?: boolean;
  /** Tone's activation zone width in points (default 28); accepted for API parity — NSH's native gesture owns its edge zone. */
  edgeWidth?: number;
  /** Tone's commit threshold fraction (default 0.35); accepted for API parity — NSH's native gesture owns its threshold. */
  popThreshold?: number;
  /** Bound the stack to its container (`height: "100%"`, default `true`); `false` fills the parent and at least the window height. */
  contained?: boolean;
  /** Locale for the root's default accessibility label (`zh*` → 移动端导航栈). */
  locale?: string;
  /** Extra classes on the root container. */
  class?: string;
  /** Tone-compatible alias for `class`. */
  className?: string;
  /** Root style merged last. */
  style?: ViewStyle;
  testID?: string;
  /** Root accessibility label (default `"Mobile navigation stack"` / `"移动端导航栈"`). */
  accessibilityLabel?: string;
}

const sameKeys = (a: ReadonlyArray<string>, b: ReadonlyArray<string>): boolean =>
  a.length === b.length && a.every((key, i) => key === b[i]);

export function ToneMobileNavStack(props: ToneMobileNavStackProps) {
  const look = mobileNavStackLook({
    contained: () => props.contained,
    style: () => props.style,
  });
  const id = (suffix?: string) =>
    props.testID ? (suffix ? `${props.testID}-${suffix}` : props.testID) : undefined;
  const zh = () => (props.locale ?? "en").toLowerCase().startsWith("zh");
  const rootLabel = () =>
    props.accessibilityLabel ?? (zh() ? "移动端导航栈" : "Mobile navigation stack");

  const initial = props.stack ?? [];
  const routeByKey = new Map<string, MobileNavRoute>();
  const routeFor = (key: string): MobileNavRoute => {
    let route = routeByKey.get(key);
    if (!route) {
      route = { key };
      routeByKey.set(key, route);
    }
    return route;
  };
  const placeholderRoute: MobileNavRoute = { key: "__tone_mobile_nav_empty__" };
  const nav = createNavStack<MobileNavRoute>(
    initial.length > 0 ? initial.map((entry) => routeFor(entry.key)) : [placeholderRoute],
  );
  const entries = signal<ToneMobileNavEntry[]>([...initial]);
  const lastKeys: { keys: string[]; syncing: boolean } = {
    keys: initial.map((entry) => entry.key),
    syncing: false,
  };

  const entryFor = (key: string): ToneMobileNavEntry | undefined =>
    entries().find((entry) => entry.key === key);

  effect(() => {
    const next = [...(props.stack ?? [])];
    entries.set(next);
    const desired = next.map((entry) => entry.key);
    const current = untracked(() => nav.routes().map((r) => r.key));
    if (desired.length === 0) {
      lastKeys.keys = [];
      return;
    }
    if (!sameKeys(desired, current)) {
      lastKeys.keys = desired;
      lastKeys.syncing = true;
      try {
        nav.setRoutes(desired.map(routeFor));
      } finally {
        lastKeys.syncing = false;
      }
    } else {
      lastKeys.keys = desired;
    }
  });

  const handleChange = (event: NavStackChangeEvent<MobileNavRoute>) => {
    if (lastKeys.syncing) return;
    const keys = event.routes.map((route) => route.key);
    if (sameKeys(keys, lastKeys.keys)) return;
    lastKeys.keys = keys;
    props.onPop?.();
  };

  const edgeSwipeBack = () => props.edgeSwipeBack !== false;
  const canSwipe = (depth: number) => edgeSwipeBack() && depth > 1 && Boolean(props.onPop);

  return (
    <View
      testID={id()}
      accessibilityLabel={rootLabel()}
      class={props.class ?? props.className}
      style={look.rootStyle}
    >
      {entries().length > 0 ? (
        <NavStack
          state={nav}
          testID={id("stack")}
          style={look.stackStyle}
          onChange={handleChange}
        >
          {(route) => {
            const entry = () => entryFor(route.key);
            const depth = () => nav.routes().length;
            return (
              <NavPage
                testID={id(`page-${route.key}`)}
                title={entry()?.title}
                animation="slide"
                contentBackground={false}
                popOnSwipe={canSwipe(depth())}
                style={look.pageStyle(depth() > 1)}
              >
                <View
                  testID={id(`body-${route.key}`)}
                  accessibilityLabel={entry()?.title}
                  style={look.pageBodyStyle}
                >
                  {entry()?.render()}
                </View>
              </NavPage>
            );
          }}
        </NavStack>
      ) : null}
    </View>
  );
}

export const MobileNavStack = ToneMobileNavStack;
export type MobileNavStackProps = ToneMobileNavStackProps;
export type MobileNavEntry = ToneMobileNavEntry;
export default ToneMobileNavStack;
