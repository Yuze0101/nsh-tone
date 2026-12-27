/**
 * ToneSwipeRow — Tone UI's swipeable list row on NSH `View`,
 * `PanResponder` + `AnimatedValue` and `nsh/base` `Button`
 * (catalog "Swipe Row" 滑动操作行, registry item `mobile`, source module
 * `mobile.tsx`, bucket A: View).
 *
 * A relative, clipped `radii.xl` (22pt) continuous card (1pt `tone-border`,
 * `surface` fill) holding the foreground row (`-foreground`, `z 10`, full
 * width, `surface` fill, `role="group"` with the localized role
 * description 可滑动行 / `Swipeable row`, focusable when it has actions and is
 * not disabled) that translates horizontally over revealed action rails:
 * `leadingActions` at the start edge (`-leading`) when swiping right and
 * `actions` at the end edge (`-trailing`) when swiping left (mirrored in
 * RTL). Rails sit 1pt inside the card, `z 0`, `actionWidth` (default 72pt)
 * per button, start/end corners `radii.xl − 1`, clipped, pointer-active
 * only while their side is open, and hidden from accessibility while
 * closed. Their opacity follows the drag (0 within 1pt, 1 from 12pt,
 * linear between; the open side pinned to 1).
 *
 * Each action (`-action-<id>` trailing / `-leading-action-<id>` leading) is
 * a `nsh/base` `Button` in a centred column with a 4pt gap, 8pt horizontal
 * padding, 44pt minimum height, 13pt/500 single-line truncated label and an
 * optional 16pt icon. Tones: `neutral` = `tone-bg-muted` fill / ink
 * (trailing default), `accent` = `tone-primary` / on-primary (leading
 * default), `destructive` = `tone-danger-solid` / on-danger. Hover dims to
 * 0.9 over 110ms `out`; keyboard focus draws the Tone halo. Picking an
 * action closes the row and calls its `onClick()`.
 *
 * Dragging (horizontal only, past a 6pt slop) follows the finger within
 * `[−rightWidth, +leftWidth]` with 0.1 elastic resistance past either end.
 * Releasing projects `offset + velocity × 0.12`: closed opens trailing past
 * 42% of its width or a flick below −280pt/s (leading mirrored: above 42%
 * or +280pt/s); open trailing closes past 25% back or +240pt/s, switching
 * straight to leading when carried there; open leading mirrors it. Snaps
 * run on the snappy spring (520/38/0.9), a 120ms `out` tween under reduced
 * motion, and cut at once under instant motion. External `openedSide`
 * changes animate the same way (a non-null initial controlled side starts
 * at rest). Opening one row closes open sibling rows with actions.
 *
 * Keyboard on the focused row: `ArrowLeft` (LTR; `ArrowRight` RTL) opens
 * trailing from closed or closes leading, `ArrowRight` (LTR; `ArrowLeft`
 * RTL) opens leading from closed or closes trailing, and `Escape` closes an
 * open side; closing from a key returns the focus to the row. While a side
 * is open an NSH `Overlay` anchored to the row reports presses outside it
 * and Escape, closing the row. Pressing the foreground while open closes
 * it too. Disabled rows refuse drags and keys and resolve to closed.
 *
 * NSH deviations are documented in `docs-site/src/content/api/swipe-row.*.md`:
 * drag motion uses NSH `PanResponder` + `AnimatedValue` rather than Framer
 * Motion; outside presses and Escape use an anchored `Overlay` rather than
 * document listeners; `aria-roledescription` has no NSH counterpart (an
 * `accessibilityDescription` carries it); nested interactive children do
 * not bubble presses to the foreground close; Tone's impact-medium haptic
 * on threshold crossings is not played (no `nsh/mobile` import, TONE-024);
 * `locale` / `class` / `className` / `testID` / `style` are NSH additions.
 */
import {
  cleanup,
  createAnimatedValue,
  Easing,
  effect,
  Overlay,
  PanResponder,
  signal,
  Text,
  untracked,
  View,
  type AnimatedNode,
  type AnimatedValue,
  type GestureResponderEvent,
  type JSX,
  type KeyEvent,
  type PanResponderGestureState,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Button } from "nsh/base";
import {
  SWIPE_ROW_DRAG_ELASTIC,
  SWIPE_ROW_DRAG_SLOP,
  SWIPE_ROW_SPRING,
  clampSwipeRowDrag,
  resolveSwipeRowActionWidth,
  resolveSwipeRowDirSign,
  resolveSwipeRowKeyAction,
  resolveSwipeRowMotion,
  resolveSwipeRowRailWidth,
  resolveSwipeRowRelease,
  resolveSwipeRowSide,
  resolveSwipeRowTargetX,
  swipeRowLook,
  type Live,
  type SwipeRowRail,
  type SwipeRowSide,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon, type ToneIconName } from "../icons";

export {
  SWIPE_ROW_ACTION_FONT_SIZE,
  SWIPE_ROW_ACTION_FONT_WEIGHT,
  SWIPE_ROW_ACTION_GAP,
  SWIPE_ROW_ACTION_HOVER_OPACITY,
  SWIPE_ROW_ACTION_PAD_X,
  SWIPE_ROW_CLOSE_FLICK_VELOCITY,
  SWIPE_ROW_CLOSE_RATIO,
  SWIPE_ROW_DEFAULT_ACTION_WIDTH,
  SWIPE_ROW_DRAG_ELASTIC,
  SWIPE_ROW_DRAG_SLOP,
  SWIPE_ROW_ICON_SIZE,
  SWIPE_ROW_MIN_ACTION_HEIGHT,
  SWIPE_ROW_OPEN_FLICK_VELOCITY,
  SWIPE_ROW_OPEN_RATIO,
  SWIPE_ROW_OPACITY_FULL,
  SWIPE_ROW_OPACITY_START,
  SWIPE_ROW_OUT_EASING,
  SWIPE_ROW_RAIL_RADIUS_INSET,
  SWIPE_ROW_REDUCED_MS,
  SWIPE_ROW_RELEASE_PROJECTION_S,
  SWIPE_ROW_SPRING,
  SWIPE_ROW_TRANSITION_MS,
  clampSwipeRowDrag,
  resolveSwipeRowActionWidth,
  resolveSwipeRowDirSign,
  resolveSwipeRowDirection,
  resolveSwipeRowKeyAction,
  resolveSwipeRowMotion,
  resolveSwipeRowRailOpacity,
  resolveSwipeRowRailWidth,
  resolveSwipeRowRelease,
  resolveSwipeRowRoleDescription,
  resolveSwipeRowSide,
  resolveSwipeRowTargetLogical,
  resolveSwipeRowTargetX,
  swipeRowLook,
  swipeRowRailOpacity,
} from "../looks";
export type {
  SwipeRowActionInput,
  SwipeRowKeyAction,
  SwipeRowLook,
  SwipeRowLookOptions,
  SwipeRowMotionSpec,
  SwipeRowRail,
  SwipeRowReleaseInput,
  SwipeRowSide,
  SwipeRowTone,
} from "../looks";

export interface ToneSwipeAction {
  /** Stable action id (used in test ids and logs). */
  id: string;
  /** Visible button label; also its accessible name. */
  label: string;
  /** Bundled Lucide icon name (tinted in the tone ink) or a custom node in the 16pt slot. */
  icon?: ToneIconName | JSX.Element | JSX.Element[];
  /** Colour: `neutral` (`tone-bg-muted` / ink), `accent` (`tone-primary` / on-primary), `destructive` (`tone-danger-solid` / on-danger). Trailing defaults to neutral, leading to accent. */
  tone?: "neutral" | "accent" | "destructive";
  /** Called after the row closes when the action is pressed. */
  onClick: () => void;
}

export interface ToneSwipeRowProps {
  /** Foreground row content. */
  children?: JSX.Element | JSX.Element[] | string;
  /** Trailing (end-side) actions revealed by swiping toward the start (left in LTR, right in RTL). */
  actions?: ReadonlyArray<ToneSwipeAction>;
  /** Optional leading (start-side) actions revealed by swiping toward the end (right in LTR, left in RTL). */
  leadingActions?: ReadonlyArray<ToneSwipeAction>;
  /** Controlled opened side (`"left" | "right" | null`). */
  openedSide?: SwipeRowSide | null;
  /** Called whenever the opened side changes via drag, keyboard, foreground press, outside press or a sibling opening. */
  onOpenedSideChange?: (side: SwipeRowSide | null) => void;
  /** Width of one action button (default 72pt). */
  actionWidth?: number;
  /** Disabled row: refuses drags and keys and resolves to closed. */
  disabled?: boolean;
  /** Locale for RTL direction and the role description (可滑动行 / Swipeable row). */
  locale?: string;
  /** Extra classes on the card. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Card test id; suffixes listed in the docs. */
  testID?: string;
  /** Extra card style merged last. */
  style?: Live<ViewStyle | undefined>;
}

const swipeRowBus = new Set<(openedRowId: number) => void>();
let nextSwipeRowId = 1;

function notifySwipeRowOpen(openedRowId: number) {
  for (const listener of Array.from(swipeRowBus)) listener(openedRowId);
}

const bezier = (points: readonly [number, number, number, number]) =>
  Easing.bezier(points[0], points[1], points[2], points[3]);

/**
 * ToneSwipeRow: a horizontally swipeable row revealing trailing/leading
 * actions behind a translating foreground.
 */
export function ToneSwipeRow(props: ToneSwipeRowProps): JSX.Element {
  const rowId = nextSwipeRowId++;

  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const look = swipeRowLook({
    locale: () => props.locale,
    actionWidth: () => props.actionWidth,
    style: props.style,
  });

  const actions = (): ReadonlyArray<ToneSwipeAction> => props.actions ?? [];
  const leadingActions = (): ReadonlyArray<ToneSwipeAction> => props.leadingActions ?? [];
  const disabled = (): boolean => !!props.disabled;
  const controlled = (): boolean => props.openedSide !== undefined;
  const leftWidth = (): number => resolveSwipeRowRailWidth(leadingActions().length, look.actionWidth);
  const rightWidth = (): number => resolveSwipeRowRailWidth(actions().length, look.actionWidth);
  const hasAnyActions = (): boolean => leftWidth() > 0 || rightWidth() > 0;

  const uncontrolled = signal<SwipeRowSide | null>(null);
  const dragging = signal(false);
  const rawSide = (): SwipeRowSide | null =>
    controlled() ? (props.openedSide ?? null) : uncontrolled();
  const openedSide = (): SwipeRowSide | null =>
    resolveSwipeRowSide(rawSide(), disabled(), leftWidth(), rightWidth());

  // Initial x for a controlled row that starts open: start at rest at its target.
  const initialSide = untracked(() =>
    resolveSwipeRowSide(
      props.openedSide !== undefined ? (props.openedSide ?? null) : null,
      !!props.disabled,
      resolveSwipeRowRailWidth((props.leadingActions ?? []).length, resolveSwipeRowActionWidth(props.actionWidth)),
      resolveSwipeRowRailWidth((props.actions ?? []).length, resolveSwipeRowActionWidth(props.actionWidth)),
    ),
  );
  const initialDir = untracked(() =>
    resolveSwipeRowDirSign(props.locale),
  );
  const initialX = untracked(() =>
    resolveSwipeRowTargetX(
      initialSide,
      resolveSwipeRowRailWidth((props.leadingActions ?? []).length, resolveSwipeRowActionWidth(props.actionWidth)),
      resolveSwipeRowRailWidth((props.actions ?? []).length, resolveSwipeRowActionWidth(props.actionWidth)),
      initialDir,
    ),
  );

  const xAnim: AnimatedValue = untracked(() => createAnimatedValue(initialX));
  let lastTargetX = initialX;
  let currentX = initialX;

  // Drag state (plain fields: PanResponder handlers do not re-render).
  let dragStartX = initialX;
  let dragPointerLogical = 0;
  let dragPointerVelocity = 0;
  let dragMoved = false;

  // Rail opacity ramps, derived natively from xAnim (no re-render per frame).
  const trailingLtr: AnimatedNode = xAnim.interpolate({
    inputRange: [-12, -1],
    outputRange: [1, 0],
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const trailingRtl: AnimatedNode = xAnim.interpolate({
    inputRange: [1, 12],
    outputRange: [0, 1],
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const leadingLtr: AnimatedNode = xAnim.interpolate({
    inputRange: [1, 12],
    outputRange: [0, 1],
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const leadingRtl: AnimatedNode = xAnim.interpolate({
    inputRange: [-12, -1],
    outputRange: [1, 0],
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const railOpacityNode = (rail: SwipeRowRail): AnimatedNode => {
    const rtl = look.rtl;
    if (rail === "trailing") return rtl ? trailingRtl : trailingLtr;
    return rtl ? leadingRtl : leadingLtr;
  };
  const railOpacity = (rail: SwipeRowRail): number | AnimatedNode => {
    const open = openedSide();
    if ((rail === "trailing" && open === "right") || (rail === "leading" && open === "left")) {
      return 1;
    }
    return railOpacityNode(rail);
  };

  const animateToX = (target: number, velocity = 0) => {
    lastTargetX = target;
    currentX = target;
    const spec = resolveSwipeRowMotion(look.axis.motion.state());
    if (spec.mode === "instant") {
      void xAnim.stop();
      xAnim.set(target);
      return;
    }
    void xAnim.stop();
    if (spec.mode === "timing") {
      void xAnim.timing(target, {
        duration: spec.durationMs,
        easing: bezier(spec.easingPoints),
      });
      return;
    }
    const s = spec.spring ?? SWIPE_ROW_SPRING;
    void xAnim.spring(target, {
      stiffness: s.stiffness,
      damping: s.damping,
      mass: s.mass,
      velocity,
    });
  };

  const animateToSide = (side: SwipeRowSide | null, velocity = 0) => {
    animateToX(resolveSwipeRowTargetX(side, leftWidth(), rightWidth(), look.dirSign), velocity);
  };

  const setRowOpenedSide = (next: SwipeRowSide | null, animate = true, velocity = 0) => {
    if (next === "right" && (disabled() || rightWidth() <= 0)) return;
    if (next === "left" && (disabled() || leftWidth() <= 0)) return;
    if (!controlled()) uncontrolled.set(next);
    props.onOpenedSideChange?.(next);
    if (next !== null) notifySwipeRowOpen(rowId);
    if (animate) animateToSide(next, velocity);
  };

  const snapToSide = (next: SwipeRowSide | null, velocity = 0) => {
    const resolved =
      next === "right" && (disabled() || rightWidth() <= 0)
        ? null
        : next === "left" && (disabled() || leftWidth() <= 0)
          ? null
          : next;
    setRowOpenedSide(resolved, true, velocity);
  };

  // External / controlled / sibling-driven side changes animate x to the new target.
  effect(() => {
    const side = openedSide();
    const target = resolveSwipeRowTargetX(side, leftWidth(), rightWidth(), look.dirSign);
    if (target !== lastTargetX) animateToX(target, 0);
  });

  // Sibling rows: when another row opens, close this one if it is open.
  const onSiblingOpen = (otherRowId: number) => {
    if (otherRowId === rowId) return;
    if (openedSide() === null) return;
    if (!controlled()) uncontrolled.set(null);
    props.onOpenedSideChange?.(null);
  };
  swipeRowBus.add(onSiblingOpen);

  cleanup(() => {
    swipeRowBus.delete(onSiblingOpen);
    void xAnim.stop();
  });

  const panHandlers = PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_e: GestureResponderEvent, g: PanResponderGestureState) =>
      !disabled() &&
      hasAnyActions() &&
      Math.abs(g.dx) > SWIPE_ROW_DRAG_SLOP &&
      Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => {
      if (disabled() || !hasAnyActions()) return;
      dragStartX = currentX;
      dragPointerLogical = 0;
      dragPointerVelocity = 0;
      dragMoved = false;
      dragging.set(true);
      void xAnim.stop().then((res) => {
        const value = (res as { value?: number } | undefined)?.value;
        if (!dragMoved && typeof value === "number" && Number.isFinite(value) && dragging()) {
          dragStartX = value;
          currentX = value;
        }
      });
    },
    onPanResponderMove: (_e: GestureResponderEvent, g: PanResponderGestureState) => {
      if (!dragging() || disabled() || !hasAnyActions()) return;
      dragMoved = true;
      const dir = look.dirSign;
      const rawPhysical = dragStartX + g.dx;
      const rawLogical = rawPhysical * dir;
      dragPointerLogical = g.dx * dir;
      dragPointerVelocity = (Number.isFinite(g.vx) ? g.vx : 0) * dir;
      const clamped = clampSwipeRowDrag(rawLogical, leftWidth(), rightWidth(), SWIPE_ROW_DRAG_ELASTIC);
      const nextX = clamped * dir;
      currentX = nextX;
      xAnim.set(nextX);
    },
    onPanResponderRelease: (_e: GestureResponderEvent, g: PanResponderGestureState) => {
      if (!dragging()) return;
      dragging.set(false);
      const dir = look.dirSign;
      const logicalOffset = Number.isFinite(g.dx) ? g.dx * dir : dragPointerLogical;
      const logicalVelocity =
        Number.isFinite(g.vx) && g.vx !== 0 ? g.vx * dir : dragPointerVelocity;
      const next = resolveSwipeRowRelease({
        openedSide: openedSide(),
        logicalOffset,
        logicalVelocity,
        leftWidth: leftWidth(),
        rightWidth: rightWidth(),
      });
      snapToSide(next, logicalVelocity * dir);
    },
    onPanResponderTerminate: () => {
      if (!dragging()) return;
      dragging.set(false);
      snapToSide(openedSide(), 0);
    },
  }).panHandlers;

  const anchor = signal<ViewRef | undefined>(undefined);

  const handleKeyDown = (e: KeyEvent) => {
    if (disabled() || !hasAnyActions() || e.isComposing) return;
    const action = resolveSwipeRowKeyAction(e.key, {
      openedSide: openedSide(),
      rtl: look.rtl,
      leftWidth: leftWidth(),
      rightWidth: rightWidth(),
    });
    if (!action.handled) return;
    if (action.next === null || action.next === undefined) {
      setRowOpenedSide(null);
    } else {
      setRowOpenedSide(action.next);
    }
    if (action.focusRow) {
      rowNode?.focus();
    }
  };

  const closeFromOutside = () => {
    if (openedSide() === null) return;
    if (controlled()) {
      props.onOpenedSideChange?.(null);
    } else {
      setRowOpenedSide(null);
    }
  };

  const closeFromEscape = () => {
    if (openedSide() === null) return;
    if (controlled()) {
      props.onOpenedSideChange?.(null);
    } else {
      setRowOpenedSide(null);
    }
    rowNode?.focus();
  };

  const actionButton = (rail: SwipeRowRail, action: () => ToneSwipeAction): JSX.Element => {
    const prefix = rail === "leading" ? "leading-action" : "action";
    const side: SwipeRowSide = rail === "leading" ? "left" : "right";
    return (
      <Button
        testID={id(`${prefix}-${action().id}`)}
        accessibilityLabel={action().label}
        disabled={openedSide() !== side}
        focusable={openedSide() === side}
        onPress={() => {
          const picked = action();
          setRowOpenedSide(null);
          picked.onClick();
        }}
        style={look.actionStyle(rail, action())}
        hoverStyle={look.actionHoverStyle}
        focusVisibleStyle={look.actionFocusStyle}
      >
        <View style={look.actionContentStyle}>
          <If when={action().icon !== undefined}>
            {() => (
              <View testID={id(`${prefix}-${action().id}-icon`)} style={look.actionIconStyle}>
                <If when={typeof action().icon === "string"}>
                  {() => (
                    <ToneIcon
                      name={action().icon as ToneIconName}
                      size={16}
                      strokeWidth={TONE_ICON_STROKE}
                      absoluteStrokeWidth
                      tint={look.actionTint(rail, action())}
                    />
                  )}
                </If>
                <If when={typeof action().icon !== "string"}>
                  {() => action().icon as JSX.Element | JSX.Element[]}
                </If>
              </View>
            )}
          </If>
          <Text testID={id(`${prefix}-${action().id}-label`)} style={look.actionLabelStyle(rail, action())}>
            {action().label}
          </Text>
        </View>
      </Button>
    );
  };

  const railView = (rail: SwipeRowRail): JSX.Element => {
    const side: SwipeRowSide = rail === "leading" ? "left" : "right";
    return (
      <View
        testID={id(rail)}
        accessibilityElementsHidden={openedSide() !== side}
        importantForAccessibility={openedSide() === side ? "auto" : "no-hide-descendants"}
        style={{
          ...look.railStyle(rail, rail === "leading" ? leftWidth() : rightWidth(), openedSide() === side),
          opacity: railOpacity(rail),
        }}
      >
        <Each of={rail === "leading" ? leadingActions() : actions()} key={(action: ToneSwipeAction) => action.id}>
          {(action) => actionButton(rail, action)}
        </Each>
      </View>
    );
  };

  let rowNode: ViewRef | undefined;

  return (
    <>
      <View
        testID={props.testID}
        class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
        ref={(node: ViewRef) => {
          anchor.set(node);
        }}
        onKeyDown={handleKeyDown}
        style={look.containerStyle}
      >
        <View
          testID={id("foreground")}
          ref={(node: ViewRef) => {
            rowNode = node;
          }}
          role={hasAnyActions() ? "group" : undefined}
          focusable={hasAnyActions() && !disabled()}
          disabled={disabled()}
          accessibilityDescription={hasAnyActions() ? look.roleDescription : undefined}
          onPress={() => {
            if (openedSide() !== null) setRowOpenedSide(null);
          }}
          focusVisibleStyle={look.focusStyle}
          style={{
            ...look.foregroundStyle,
            translate: [xAnim, 0] as [AnimatedNode, number],
          }}
          {...panHandlers}
        >
          {props.children !== undefined ? props.children : <></>}
        </View>
        <If when={leftWidth() > 0}>{() => railView("leading")}</If>
        <If when={rightWidth() > 0}>{() => railView("trailing")}</If>
      </View>
      <If when={openedSide() !== null}>
        {() => (
          <Overlay
            anchor={anchor() ?? null}
            placement="bottom"
            onPressOutside={closeFromOutside}
            onCancel={closeFromEscape}
          >
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={look.dismissStyle}
            />
          </Overlay>
        )}
      </If>
    </>
  );
}

export const SwipeRow = ToneSwipeRow;
export type SwipeRowProps = ToneSwipeRowProps;
export type SwipeAction = ToneSwipeAction;
export default ToneSwipeRow;
