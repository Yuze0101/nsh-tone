/**
 * ToneSplitPane — Tone UI's resizable 2/3-pane workbench splitter on NSH
 * `View`, `Text` and `PanResponder` (catalog "Split Pane" 可拖拽分栏, registry
 * item `navigation`, source module `patterns.tsx`).
 *
 * Root: a `surface` frame with 1pt `tone-border`, `radii.xl` (22pt)
 * continuous corners and clipped contents, laying panes in a row
 * (horizontal) or column (vertical). Two panes take `ratio` / the remainder;
 * adding `third` splits the trailing space by `thirdRatio` (default 0.26) and
 * caps the first pane at `max(0.2, 0.85 − thirdRatio)`. Below `stackBelow`
 * container width a horizontal split stacks vertically. Each divider is a 1pt
 * `tone-border` hairline with a 12pt hit area, a paper handle pill (14×28pt
 * horizontal / 28×14pt vertical, pill corners, 1pt border, `shadowXs`) with a
 * two-bar grip glyph, `role="adjustable"` slider semantics
 * (`accessibilityValue` now = rounded first ratio in percent), pointer drag
 * (`PanResponder`: first ratio = grant ratio + dx / container size, clamped),
 * double-press reset (first ratio to the resolved default, third to
 * `defaultThirdRatio`, collapse cleared), and keyboard stepping (ArrowLeft /
 * ArrowRight horizontal or ArrowUp / ArrowDown vertical ±0.02, Home 0.1, End
 * max). A third divider adjusts `thirdRatio` (0.12 .. max(0.15, 0.85 − ratio)).
 * With `collapsible`, 20×20pt collapse buttons sit near the top of the divider;
 * a collapsed pane is replaced by a floating paper restore pill (`surface`,
 * 1pt `tone-border`, `shadowSm`, pill corners) at the matching corner or edge.
 *
 * NSH deviations: `storageKey` is accepted for Tone API parity but NSH has no
 * `localStorage`, so ratios are not persisted across reloads; the glass
 * restore pill is an opaque paper pill (no backdrop blur); no haptic feedback;
 * the handle grip is drawn with Views (the bundled icon subset has no grip
 * glyph); `class` / `className`, `style`, `firstStyle` / `secondStyle` /
 * `thirdStyle`, `testID` and `locale` as `Live<string | undefined>` are NSH
 * additions.
 */
import {
  PanResponder,
  locale as nshLocale,
  signal,
  Text,
  untracked,
  View,
  type JSX,
  type KeyEvent,
  type PressEvent,
  type ViewStyle,
} from "nsh";
import {
  clampSplitPaneRatio,
  clampSplitPaneThirdRatio,
  canCollapseSplitPaneFirst,
  canCollapseSplitPaneTrailing,
  resolveSplitPaneDefaultRatio,
  resolveSplitPaneDirection,
  resolveSplitPaneLabels,
  resolveSplitPaneRestoreLabel,
  resolveSplitPaneWidths,
  splitPaneLook,
  splitPaneStepForKey,
  splitPaneThirdStepForKey,
  SPLIT_PANE_DEFAULT_THIRD_RATIO,
  SPLIT_PANE_MIN_FIRST_PX,
  SPLIT_PANE_MIN_SECOND_PX,
  SPLIT_PANE_MIN_THIRD_PX,
  SPLIT_PANE_STACK_BELOW,
  type ToneSplitPaneCollapsed,
  type ToneSplitPaneCollapsible,
  type ToneSplitPaneDirection,
} from "../looks/split-pane";
import { read, type Live } from "../looks/common";

export interface ToneSplitPaneProps {
  /** Leading pane content. */
  first: JSX.Element | JSX.Element[] | string;
  /** Main / trailing pane content. */
  second: JSX.Element | JSX.Element[] | string;
  /** Optional third pane content, enabling a 3-pane workbench layout. */
  third?: JSX.Element | JSX.Element[] | string;
  /** Split orientation (default `"horizontal"`). */
  direction?: ToneSplitPaneDirection;
  /** Stack vertically when the container width falls below this threshold in points (default 600). */
  stackBelow?: number;
  /** Initial first-pane ratio when uncontrolled (default 0.42, or 0.24 with a third pane). */
  defaultRatio?: number;
  /** Controlled first-pane ratio (`0.1 .. 0.9`). */
  ratio?: number;
  /** Called with the clamped first-pane ratio whenever a drag, key or reset changes it. */
  onRatioChange?: (ratio: number) => void;
  /** Initial third-pane ratio when uncontrolled (default 0.26). */
  defaultThirdRatio?: number;
  /** Controlled third-pane ratio (`0.12 .. 0.45`). */
  thirdRatio?: number;
  /** Called with the clamped third-pane ratio whenever the trailing divider changes it. */
  onThirdRatioChange?: (ratio: number) => void;
  /** Accepted for Tone API parity; NSH has no `localStorage`, so ratios are not persisted. */
  storageKey?: string;
  /** Minimum first-pane size in points (default 150). */
  minFirstPx?: number;
  /** Minimum second-pane size in points (default 150). */
  minSecondPx?: number;
  /** Minimum third-pane size in points (default 160). */
  minThirdPx?: number;
  /** Allow collapsing the first pane (`true` / `"first"`), second (`"second"`), or both edges (`"both"`). */
  collapsible?: ToneSplitPaneCollapsible;
  /** Controlled collapsed pane; `null` shows every pane. */
  collapsed?: ToneSplitPaneCollapsed;
  /** Called whenever a collapse button or restore pill changes the collapsed pane. */
  onCollapsedChange?: (collapsed: ToneSplitPaneCollapsed) => void;
  /** Label shown on the floating restore pill when the first pane is collapsed. */
  firstLabel?: string;
  /** Label shown on the floating restore pill when the second pane is collapsed. */
  secondLabel?: string;
  /** Label shown on the floating restore pill when the third pane is collapsed. */
  thirdLabel?: string;
  /** Show the 20×20 collapse buttons on the dividers when `collapsible` is set (default `true`). */
  showCollapseButtons?: boolean;
  /** Show the floating restore pill while a pane is collapsed (default `true`). */
  showRestore?: boolean;
  /** Show the divider grip handle pills (default `true`); the dividers stay draggable without them. */
  showHandle?: boolean;
  /** Show each divider's grip handle only while its divider is hovered, focused or dragged (default `false`). */
  showHandleOnHover?: boolean;
  /** Copy locale (`zh*` → Chinese, otherwise English); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  class?: string;
  className?: string;
  /** Root frame test ID; suffixes: `-first`, `-second`, `-third`, `-divider`, `-divider-secondary`, `-divider-handle`, `-divider-handle-secondary`, `-collapse-first`, `-collapse-trailing`, `-restore`, `-restore-anchor`, `-restore-label`. */
  testID?: string;
  /** Extra style merged over the root frame. */
  style?: Live<ViewStyle | undefined>;
  /** Extra style merged over the first pane. */
  firstStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the second pane. */
  secondStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the third pane. */
  thirdStyle?: Live<ViewStyle | undefined>;
}

export function ToneSplitPane(props: ToneSplitPaneProps) {
  const loc = (): string => read(props.locale) ?? nshLocale() ?? "";
  const labels = () => resolveSplitPaneLabels(loc());
  const hasThird = (): boolean => props.third !== undefined && props.third !== null;
  const resolvedDefaultRatio = (): number => resolveSplitPaneDefaultRatio(props.defaultRatio, hasThird());

  const uncontrolledRatio = signal(clampSplitPaneRatio(resolvedDefaultRatio(), { hasThird: false }));
  const uncontrolledThird = signal(
    clampSplitPaneThirdRatio(props.defaultThirdRatio ?? SPLIT_PANE_DEFAULT_THIRD_RATIO, resolvedDefaultRatio())
  );
  const uncontrolledCollapsed = signal<ToneSplitPaneCollapsed>(null);
  const containerWidth = signal(0);
  const containerHeight = signal(0);
  const hoveredDivider = signal<"primary" | "secondary" | null>(null);
  const focusedDivider = signal<"primary" | "secondary" | null>(null);
  const draggingDivider = signal<"primary" | "secondary" | null>(null);

  const rawRatio = (): number => (props.ratio !== undefined ? props.ratio : uncontrolledRatio());
  const rawThirdRatio = (): number =>
    props.thirdRatio !== undefined ? props.thirdRatio : uncontrolledThird();
  const ratio = (): number =>
    clampSplitPaneRatio(rawRatio(), { hasThird: hasThird(), thirdRatio: rawThirdRatio() });
  const thirdRatio = (): number => clampSplitPaneThirdRatio(rawThirdRatio(), rawRatio());
  const collapsed = (): ToneSplitPaneCollapsed =>
    props.collapsed !== undefined ? props.collapsed : uncontrolledCollapsed();

  const effectiveDirection = (): ToneSplitPaneDirection =>
    resolveSplitPaneDirection(
      props.direction ?? "horizontal",
      containerWidth(),
      props.stackBelow ?? SPLIT_PANE_STACK_BELOW
    );

  const look = splitPaneLook({
    direction: effectiveDirection,
  });

  const setRatio = (next: number): void => {
    const clamped = clampSplitPaneRatio(next, { hasThird: hasThird(), thirdRatio: thirdRatio() });
    if (props.ratio === undefined) uncontrolledRatio.set(clamped);
    props.onRatioChange?.(clamped);
  };

  const setThirdRatio = (next: number): void => {
    const clamped = clampSplitPaneThirdRatio(next, ratio());
    if (props.thirdRatio === undefined) uncontrolledThird.set(clamped);
    props.onThirdRatioChange?.(clamped);
  };

  const setCollapsed = (next: ToneSplitPaneCollapsed): void => {
    if (props.collapsed === undefined) uncontrolledCollapsed.set(next);
    props.onCollapsedChange?.(next);
  };

  const resetPrimary = (): void => {
    setCollapsed(null);
    setRatio(resolvedDefaultRatio());
  };

  const resetSecondary = (): void => {
    setCollapsed(null);
    setThirdRatio(props.defaultThirdRatio ?? SPLIT_PANE_DEFAULT_THIRD_RATIO);
  };

  /** Container size along the active split axis (from the latest layout, kept in a closure). */
  const axisPx = (): number => {
    const px = effectiveDirection() === "horizontal" ? containerWidth() : containerHeight();
    return px > 0 ? px : 1;
  };

  // Drags use the absolute dx/dy from the grant, so the ratio never accumulates drift.
  let dragOrigin: { which: "primary" | "secondary"; start: number } | null = null;

  const makePanResponder = (which: "primary" | "secondary") =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        dragOrigin = { which, start: which === "primary" ? ratio() : thirdRatio() };
        draggingDivider.set(which);
      },
      onPanResponderMove: (_e, g) => {
        const origin = dragOrigin;
        if (!origin || origin.which !== which) return;
        const size = axisPx();
        if (!(size > 0)) return;
        const delta = (effectiveDirection() === "horizontal" ? g.dx : g.dy) / size;
        if (which === "primary") setRatio(origin.start + delta);
        else setThirdRatio(origin.start + delta);
      },
      onPanResponderRelease: () => {
        dragOrigin = null;
        draggingDivider.set(null);
      },
      onPanResponderTerminate: () => {
        dragOrigin = null;
        draggingDivider.set(null);
      },
      onPanResponderTerminationRequest: () => false,
    }).panHandlers;

  const primaryPan = makePanResponder("primary");
  const secondaryPan = makePanResponder("secondary");

  const handleDividerPress = (which: "primary" | "secondary", e: PressEvent): void => {
    if (e.clickCount >= 2) {
      if (which === "primary") resetPrimary();
      else resetSecondary();
    }
  };

  const handleDividerKeyDown = (which: "primary" | "secondary", e: KeyEvent): void => {
    if (e.isComposing) return;
    if (which === "primary") {
      const next = splitPaneStepForKey(e.key, effectiveDirection(), ratio(), {
        hasThird: hasThird(),
        thirdRatio: thirdRatio(),
      });
      if (next !== null) setRatio(next);
    } else {
      const next = splitPaneThirdStepForKey(e.key, effectiveDirection(), thirdRatio(), ratio());
      if (next !== null) setThirdRatio(next);
    }
  };

  const base = (suffix: string): string | undefined => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const widths = (): ReturnType<typeof resolveSplitPaneWidths> =>
    resolveSplitPaneWidths({
      ratio: ratio(),
      thirdRatio: thirdRatio(),
      hasThird: hasThird(),
      collapsed: collapsed(),
    });

  const handleShown = (which: "primary" | "secondary"): boolean =>
    props.showHandle !== false &&
    (!props.showHandleOnHover ||
      hoveredDivider() === which ||
      focusedDivider() === which ||
      draggingDivider() === which);

  const renderHandle = (which: "primary" | "secondary"): JSX.Element => (
    <View
      testID={base(which === "primary" ? "divider-handle" : "divider-handle-secondary")}
      accessible={false}
      focusable={false}
      style={look.handleStyle}
    >
      <View style={look.gripBarStyle} accessible={false} focusable={false} />
      <View style={look.gripBarStyle} accessible={false} focusable={false} />
    </View>
  );

  const renderDivider = (which: "primary" | "secondary"): JSX.Element => {
    const isPrimary = which === "primary";
    const showFirst =
      props.showCollapseButtons !== false &&
      isPrimary &&
      canCollapseSplitPaneFirst(props.collapsible);
    const showTrailing =
      props.showCollapseButtons !== false &&
      (isPrimary
        ? !hasThird() && canCollapseSplitPaneTrailing(props.collapsible, false)
        : canCollapseSplitPaneTrailing(props.collapsible, hasThird(), "third"));
    const trailingTarget: ToneSplitPaneCollapsed = hasThird() ? "third" : "second";
    const valueNow = (): number => Math.round((isPrimary ? ratio() : thirdRatio()) * 100);
    return (
      <View
        testID={base(isPrimary ? "divider" : "divider-secondary")}
        role="adjustable"
        focusable
        accessibilityLabel={labels().resize}
        accessibilityValue={{ min: 0, max: 100, now: valueNow(), text: `${valueNow()}%` }}
        onPress={(e: PressEvent) => handleDividerPress(which, e)}
        onKeyDown={(e: KeyEvent) => handleDividerKeyDown(which, e)}
        onMouseEnter={() => hoveredDivider.set(which)}
        onMouseLeave={() => {
          if (hoveredDivider() === which) hoveredDivider.set(null);
        }}
        onFocusIn={() => focusedDivider.set(which)}
        onFocusOut={() => {
          if (focusedDivider() === which) focusedDivider.set(null);
        }}
        hitSlop={look.dividerHitSlop}
        style={look.dividerStyle}
        focusVisibleStyle={look.dividerFocusVisibleStyle}
        {...(isPrimary ? primaryPan : secondaryPan)}
        panActivation={
          effectiveDirection() === "horizontal"
            ? { activeOffsetX: 1 }
            : { activeOffsetY: 1 }
        }
      >
        <If when={handleShown(which)}>{() => renderHandle(which)}</If>
        <If when={showFirst || showTrailing}>
          {() => (
            <View
              style={{ ...look.collapseButtonAtStyle, pointerEvents: "box-none" } as ViewStyle}
              accessible={false}
              focusable={false}
            >
              <If when={showFirst}>
                {() => (
                  <View
                    testID={base("collapse-first")}
                    role="button"
                    accessibilityLabel={
                      collapsed() === "first" ? labels().restoreFirst : labels().collapseFirst
                    }
                    onPress={() => setCollapsed(collapsed() === "first" ? null : "first")}
                    style={look.collapseButtonStyle}
                    hoverStyle={look.collapseButtonHoverStyle}
                    focusVisibleStyle={look.collapseButtonFocusVisibleStyle}
                  >
                    <View
                      style={{
                        ...look.collapseCaretStyle,
                        transform: look.caretRotation("first"),
                      }}
                      accessible={false}
                      focusable={false}
                    />
                  </View>
                )}
              </If>
              <If when={showTrailing}>
                {() => (
                  <View
                    testID={base("collapse-trailing")}
                    role="button"
                    accessibilityLabel={
                      collapsed() === trailingTarget
                        ? labels().restoreTrailing
                        : labels().collapseTrailing
                    }
                    onPress={() =>
                      setCollapsed(collapsed() === trailingTarget ? null : trailingTarget)
                    }
                    style={look.collapseButtonStyle}
                    hoverStyle={look.collapseButtonHoverStyle}
                    focusVisibleStyle={look.collapseButtonFocusVisibleStyle}
                  >
                    <View
                      style={{
                        ...look.collapseCaretStyle,
                        transform: look.caretRotation("trailing"),
                      }}
                      accessible={false}
                      focusable={false}
                    />
                  </View>
                )}
              </If>
            </View>
          )}
        </If>
      </View>
    );
  };

  const renderPane = (
    which: "first" | "second" | "third",
    content: JSX.Element | JSX.Element[] | string,
    sizePct: () => `${number}%`,
    minPx: () => number,
    extra: () => ViewStyle | undefined
  ): JSX.Element => (
    <View testID={base(which)} style={look.paneStyle(sizePct(), minPx(), extra())}>
      {content}
    </View>
  );

  const restoreLabel = (): string =>
    resolveSplitPaneRestoreLabel(collapsed(), labels(), {
      firstLabel: props.firstLabel,
      secondLabel: props.secondLabel,
      thirdLabel: props.thirdLabel,
    });

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      onLayout={(e) => {
        const w = e.bounds.size.width;
        const h = e.bounds.size.height;
        if (Number.isFinite(w) && w > 0) {
          const prev = untracked(() => containerWidth());
          if (prev !== w) containerWidth.set(w);
        }
        if (Number.isFinite(h) && h > 0) {
          const prev = untracked(() => containerHeight());
          if (prev !== h) containerHeight.set(h);
        }
      }}
      style={{
        ...look.rootStyle,
        ...(read(props.style) ?? {}),
      }}
    >
      <If when={collapsed() !== "first"}>
        {() =>
          renderPane("first", props.first, () => widths().first, () => props.minFirstPx ?? SPLIT_PANE_MIN_FIRST_PX, () => read(props.firstStyle))
        }
      </If>
      <If when={collapsed() !== "first" && (hasThird() || collapsed() !== "second")}>
        {() => renderDivider("primary")}
      </If>
      <If when={hasThird() || collapsed() !== "second"}>
        {() =>
          renderPane("second", props.second, () => widths().second, () => props.minSecondPx ?? SPLIT_PANE_MIN_SECOND_PX, () => read(props.secondStyle))
        }
      </If>
      <If when={hasThird() && collapsed() !== "third"}>
        {() => (
          <>
            {renderDivider("secondary")}
            {renderPane("third", props.third as JSX.Element, () => widths().third, () => props.minThirdPx ?? SPLIT_PANE_MIN_THIRD_PX, () => read(props.thirdStyle))}
          </>
        )}
      </If>

      <If when={collapsed() !== null && props.showRestore !== false}>
        {() => (
          <View
            testID={base("restore-anchor")}
            style={{ ...look.restoreAnchorStyle(collapsed()), pointerEvents: "box-none" } as ViewStyle}
            accessible={false}
            focusable={false}
          >
            <View
              testID={base("restore")}
              role="button"
              accessibilityLabel={restoreLabel()}
              onPress={() => setCollapsed(null)}
              style={look.restoreButtonStyle}
              hoverStyle={look.restoreButtonHoverStyle}
              focusVisibleStyle={look.restoreButtonFocusVisibleStyle}
            >
              <Text testID={base("restore-label")} style={look.restoreTextStyle}>
                {restoreLabel()}
              </Text>
            </View>
          </View>
        )}
      </If>
    </View>
  );
}

export type { ToneSplitPaneCollapsed, ToneSplitPaneCollapsible, ToneSplitPaneDirection };

export {
  SPLIT_PANE_COLLAPSE_BUTTON_OFFSET,
  SPLIT_PANE_COLLAPSE_BUTTON_SIZE,
  SPLIT_PANE_DEFAULT_RATIO,
  SPLIT_PANE_DEFAULT_RATIO_THREE,
  SPLIT_PANE_DEFAULT_THIRD_RATIO,
  SPLIT_PANE_DIVIDER_HIT,
  SPLIT_PANE_DIVIDER_WIDTH,
  SPLIT_PANE_GRIP_BAR_HEIGHT,
  SPLIT_PANE_GRIP_BAR_WIDTH,
  SPLIT_PANE_GRIP_GAP,
  SPLIT_PANE_HANDLE_HEIGHT,
  SPLIT_PANE_HANDLE_WIDTH,
  SPLIT_PANE_KEY_STEP,
  SPLIT_PANE_MAX_RATIO,
  SPLIT_PANE_MAX_RATIO_WITH_THIRD_BASE,
  SPLIT_PANE_MAX_THIRD_BASE,
  SPLIT_PANE_MAX_THIRD_RATIO,
  SPLIT_PANE_MIN_FIRST_PX,
  SPLIT_PANE_MIN_RATIO,
  SPLIT_PANE_MIN_SECOND_PX,
  SPLIT_PANE_MIN_THIRD_MAX,
  SPLIT_PANE_MIN_THIRD_PX,
  SPLIT_PANE_MIN_THIRD_RATIO,
  SPLIT_PANE_PILL_RADIUS,
  SPLIT_PANE_RESTORE_HEIGHT,
  SPLIT_PANE_RESTORE_OFFSET,
  SPLIT_PANE_RESTORE_PAD_X,
  SPLIT_PANE_STACK_BELOW,
  canCollapseSplitPaneFirst,
  canCollapseSplitPaneTrailing,
  clampSplitPaneRatio,
  clampSplitPaneThirdRatio,
  formatSplitPanePct,
  resolveSplitPaneDefaultRatio,
  resolveSplitPaneDirection,
  resolveSplitPaneLabels,
  resolveSplitPaneRestoreLabel,
  resolveSplitPaneWidths,
  splitPaneIsHorizontal,
  splitPaneLook,
  splitPaneMaxFirstRatio,
  splitPaneMaxThirdRatio,
  splitPaneStepForKey,
  splitPaneThirdStepForKey,
} from "../looks/split-pane";
export type {
  SplitPaneLookOptions,
  SplitPaneWidths,
  ToneSplitPaneLabels,
} from "../looks/split-pane";

export type SplitPaneProps = ToneSplitPaneProps;
export type SplitPaneCollapsed = ToneSplitPaneCollapsed;
export const SplitPane = ToneSplitPane;
export default ToneSplitPane;
