/**
 * ToneDynamicPill — Tone UI's Dynamic-Island-style morphing status capsule on
 * NSH (catalog "Dynamic Pill" 灵动状态胶囊, registry item `fluid`, source
 * module `fluid.tsx`).
 *
 * A floating paper capsule (pill corners, `tone-border` / dark
 * `tone-border-strong`, popover shadow, interactive glint + 0.98 press scale
 * under full motion when not dismissed) holding a 20pt status glyph, a 14pt
 * medium label with heading tracking, an optional inline detail and mono
 * percentage, a 2pt hairline progress bar, an optional queue pager (`1/N`
 * chip + previous/next 20pt buttons) and an optional trailing action. When it
 * can expand (expanded content, detail or a multi-item queue) the leading
 * area is a button with a rotating 13pt chevron (`aria-expanded`) that morphs
 * the capsule to a 360pt-wide `xl`-radius card; the expanded panel holds the
 * detail + mono percentage, a 2pt progress bar, the expanded content and the
 * queue list (current item highlighted; selecting a row switches the active
 * item). Escape collapses the expanded panel. Changes of status / active item
 * / queue length / primitive label re-surface a dismissed pill.
 *
 * The pill enters/exits from `opacity 0 / scale 0.94 / translateY ∓6pt` (top
 * −6, others +6) — the enter on the gentle spring, the exit over 110ms on the
 * exit curve; reduced motion fades over 120ms; instant cuts. `autoDismissMs`
 * dismisses a collapsed, non-hovered success / idle pill through `onDismiss`.
 * `position="top" | "bottom"` places the pill at the top or bottom of the
 * window (`tone-z-toast` 70, 16pt gutters, safe-area insets 14 / 16pt) inside
 * an NSH `Overlay`; `"inline"` (default) renders in flow.
 */
import {
  cleanup,
  effect,
  keymap,
  locale as nshLocale,
  Overlay,
  signal,
  Text,
  untracked,
  View,
  type JSX,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Button } from "nsh/base";
import {
  DYNAMIC_PILL_CHEVRON,
  DYNAMIC_PILL_GLYPH_ALERT,
  DYNAMIC_PILL_GLYPH_ALERT_COMPACT,
  DYNAMIC_PILL_GLYPH_ICON,
  DYNAMIC_PILL_GLYPH_ICON_COMPACT,
  DYNAMIC_PILL_QUEUE_ICON,
  DYNAMIC_PILL_SPINNER,
  DYNAMIC_PILL_SPINNER_COMPACT,
  clampDynamicPillProgress,
  canDynamicPillExpand,
  dynamicPillLook,
  isDynamicPillDismissibleStatus,
  read,
  resolveDynamicPillCopy,
  resolveDynamicPillMotion,
  resolveDynamicPillQueueIndex,
  shouldDynamicPillAutoDismiss,
  wrapDynamicPillQueueIndex,
  type DynamicPillPhase,
  type FluidPillQueueItemView,
  type ToneDynamicPillPosition,
  type ToneDynamicPillStatus,
} from "../looks";
import { ToneIcon, TONE_ICON_STROKE } from "../icons";
import { ToneSpinner } from "./spinner";
import { ToneCollapse } from "./presence";

export {
  DYNAMIC_PILL_CHEVRON,
  DYNAMIC_PILL_COLLAPSED_RADIUS,
  DYNAMIC_PILL_EXIT_MS,
  DYNAMIC_PILL_EXIT_SCALE,
  DYNAMIC_PILL_EXPANDED_WIDTH,
  DYNAMIC_PILL_GLYPH,
  DYNAMIC_PILL_GLYPH_ALERT,
  DYNAMIC_PILL_GLYPH_ALERT_COMPACT,
  DYNAMIC_PILL_GLYPH_BADGE,
  DYNAMIC_PILL_GLYPH_COMPACT,
  DYNAMIC_PILL_GLYPH_ICON,
  DYNAMIC_PILL_GLYPH_ICON_COMPACT,
  DYNAMIC_PILL_HEADING_TRACKING,
  DYNAMIC_PILL_IDLE_DOT,
  DYNAMIC_PILL_MORPH_MS,
  DYNAMIC_PILL_PAD_X,
  DYNAMIC_PILL_PAD_Y,
  DYNAMIC_PILL_PANEL_GAP,
  DYNAMIC_PILL_PANEL_PAD_BOTTOM,
  DYNAMIC_PILL_PANEL_PAD_TOP,
  DYNAMIC_PILL_PANEL_PAD_X,
  DYNAMIC_PILL_PROGRESS_H,
  DYNAMIC_PILL_PROGRESS_MS,
  DYNAMIC_PILL_QUEUE_BTN,
  DYNAMIC_PILL_QUEUE_CHIP_PAD_X,
  DYNAMIC_PILL_QUEUE_CHIP_PAD_Y,
  DYNAMIC_PILL_QUEUE_DIVIDER_PAD,
  DYNAMIC_PILL_QUEUE_GAP,
  DYNAMIC_PILL_QUEUE_HEADER_PT,
  DYNAMIC_PILL_QUEUE_ICON,
  DYNAMIC_PILL_QUEUE_LIST_MAX_H,
  DYNAMIC_PILL_QUEUE_ROW_GAP,
  DYNAMIC_PILL_QUEUE_ROW_GLYPH,
  DYNAMIC_PILL_QUEUE_ROW_PAD_X,
  DYNAMIC_PILL_QUEUE_ROW_PAD_Y,
  DYNAMIC_PILL_REDUCED_MS,
  DYNAMIC_PILL_ROW_GAP,
  DYNAMIC_PILL_SNAPPY_SPRING,
  DYNAMIC_PILL_SPINNER,
  DYNAMIC_PILL_SPINNER_COMPACT,
  DYNAMIC_PILL_TRAVEL,
  canDynamicPillExpand,
  clampDynamicPillProgress,
  dynamicPillLook,
  isDynamicPillDismissibleStatus,
  resolveDynamicPillCopy,
  resolveDynamicPillMotion,
  resolveDynamicPillProgressToken,
  resolveDynamicPillQueueIndex,
  resolveDynamicPillTransform,
  shouldDynamicPillAutoDismiss,
  wrapDynamicPillQueueIndex,
} from "../looks";
export type {
  DynamicPillPhase,
  FluidPillLookOptions,
  FluidPillMotionSpec,
  FluidPillQueueItemView,
  ToneDynamicPillPosition,
  ToneDynamicPillStatus,
} from "../looks";

export interface ToneDynamicPillQueueItem {
  id: string;
  status: ToneDynamicPillStatus;
  label: string;
  detail?: string;
  progress?: number;
  expandedContent?: JSX.Element | string;
  action?: JSX.Element;
}

export interface ToneDynamicPillProps {
  /** Operational status reflected by the leading glyph and progress colour. */
  status: ToneDynamicPillStatus;
  /** Compact primary label shown in the capsule bar. */
  label: string;
  /** Optional secondary metadata / metric; enables expanding when no other content does. */
  detail?: string;
  /** Optional custom icon for `idle` status (instead of the 8pt muted dot). */
  icon?: JSX.Element;
  /** Multi-task queue: shows the task counter, prev/next switchers and the task list when expanded. */
  queue?: ReadonlyArray<ToneDynamicPillQueueItem>;
  /** Controlled active queue item id. */
  activeQueueId?: string;
  /** Called when the active queue item changes. */
  onActiveQueueChange?: (id: string) => void;
  /** Progress percentage (0–100) rendered as a 2pt hairline indicator and mono percentage. */
  progress?: number;
  /** Auto-dismiss delay in ms for collapsed, non-hovered `success` / `idle` pills. */
  autoDismissMs?: number;
  /** Called when the auto-dismiss countdown fires. */
  onDismiss?: () => void;
  /** Controlled expanded state. */
  expanded?: boolean;
  /** Uncontrolled initial expanded state. */
  defaultExpanded?: boolean;
  /** Called when the user toggles the expanded detail panel. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Rich detail surface revealed when expanded. */
  expandedContent?: JSX.Element | string;
  /** Optional compact trailing action inside the capsule. */
  action?: JSX.Element;
  /** Anchoring: `inline` (default), viewport `top` or `bottom`. */
  position?: ToneDynamicPillPosition;
  /** Locale for built-in copy; defaults to NSH `locale()`. */
  locale?: string;
  /** Extra classes appended after the look's. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Root test ID; suffixes listed in the docs. */
  testID?: string;
  /** Extra pilled style merged last. */
  style?: ViewStyle;
}

/**
 * ToneDynamicPill: floating glass status capsule that morphs into a 360pt
 * detail card, with status glyphs, progress hairline, queue pager and
 * auto-dismiss.
 */
export function ToneDynamicPill(props: ToneDynamicPillProps): JSX.Element {
  const uiLocale = () => props.locale ?? nshLocale() ?? "en";
  const uncontrolledExpanded = signal(props.defaultExpanded ?? false);
  const expandedNow = (): boolean => (props.expanded !== undefined ? props.expanded : uncontrolledExpanded());

  const look = dynamicPillLook({
    position: () => props.position,
    expanded: expandedNow,
    locale: uiLocale,
    style: () => props.style,
  });

  const queue = (): ReadonlyArray<ToneDynamicPillQueueItem> => props.queue ?? [];
  const queueLength = (): number => queue().length;
  const hasQueue = (): boolean => queueLength() > 0;
  const uncontrolledQueueIndex = signal(0);
  const queueIndex = (): number =>
    resolveDynamicPillQueueIndex(
      queueLength(),
      props.activeQueueId,
      queue().map((item) => item.id),
      uncontrolledQueueIndex(),
    );
  const activeItem = (): ToneDynamicPillQueueItem | null => {
    const idx = queueIndex();
    return idx >= 0 ? queue()[idx] ?? null : null;
  };

  const effectiveStatus = (): ToneDynamicPillStatus => activeItem()?.status ?? props.status;
  const effectiveLabel = (): string => activeItem()?.label ?? props.label;
  const effectiveDetail = (): string | undefined => (activeItem() ? activeItem()?.detail : props.detail);
  const effectiveProgress = (): number | undefined => (activeItem() ? activeItem()?.progress : props.progress);
  const effectiveExpandedContent = (): JSX.Element | string | undefined =>
    activeItem() ? activeItem()?.expandedContent : props.expandedContent;
  const effectiveAction = (): JSX.Element | undefined => (activeItem() ? activeItem()?.action : props.action);
  const clamped = (): number | null => clampDynamicPillProgress(effectiveProgress());
  const canExpand = (): boolean =>
    canDynamicPillExpand(effectiveExpandedContent() !== undefined, effectiveDetail() !== undefined, queueLength(), clamped() !== null);

  const hovered = signal(false);
  const dismissed = signal(false);
  const copy = () => resolveDynamicPillCopy(uiLocale());

  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const setExpanded = (next: boolean) => {
    if (props.expanded === undefined) uncontrolledExpanded.set(next);
    props.onExpandedChange?.(next);
  };

  const toggleExpand = () => {
    if (!canExpand()) return;
    setExpanded(!expandedNow());
  };

  const selectQueueIndex = (next: number) => {
    if (queueLength() === 0) return;
    const wrapped = wrapDynamicPillQueueIndex(next, queueLength());
    if (wrapped === null) return;
    if (props.activeQueueId === undefined) uncontrolledQueueIndex.set(wrapped);
    const nextItem = queue()[wrapped];
    if (nextItem) props.onActiveQueueChange?.(nextItem.id);
  };

  // Re-surface the pill when its identity changes (Tone's activeSignature).
  let lastSignature = untracked(
    () =>
      `${effectiveStatus()}::${activeItem()?.id ?? "single"}::${queueLength()}::${typeof props.label === "string" ? props.label : ""}`,
  );
  effect(() => {
    const sig = `${effectiveStatus()}::${activeItem()?.id ?? "single"}::${queueLength()}::${typeof props.label === "string" ? props.label : ""}`;
    if (sig === lastSignature) return;
    lastSignature = sig;
    untracked(() => {
      if (dismissed()) dismissed.set(false);
    });
  });

  // Auto-dismiss countdown for collapsed, non-hovered success / idle pills.
  let dismissTimer: ReturnType<typeof setTimeout> | undefined;
  const clearDismissTimer = () => {
    if (dismissTimer !== undefined) {
      clearTimeout(dismissTimer);
      dismissTimer = undefined;
    }
  };
  effect(() => {
    const on = shouldDynamicPillAutoDismiss(
      effectiveStatus(),
      props.autoDismissMs,
      expandedNow(),
      hovered(),
      dismissed(),
    );
    clearDismissTimer();
    if (!on) return;
    const ms = props.autoDismissMs ?? 0;
    dismissTimer = setTimeout(() => {
      dismissTimer = undefined;
      dismissed.set(true);
      props.onDismiss?.();
    }, ms);
    cleanup(() => clearDismissTimer());
  });
  cleanup(() => clearDismissTimer());

  // Escape collapses the expanded panel (Tone useModalStack collapse).
  effect(() => {
    const active = expandedNow() && !dismissed() && canExpand();
    if (!active) return;
    const unbind = keymap.bind(
      "escape",
      () => setExpanded(false),
      { when: "always", overFocused: true },
    );
    cleanup(unbind);
  });

  // Enter/exit phase for the pill itself (not dismissed ≠ hidden).
  const present = (): boolean => !dismissed();
  let prevPresent = untracked(present);
  let phaseValue: DynamicPillPhase = untracked(present) ? "shown" : "hidden";
  const phase = signal<DynamicPillPhase>(phaseValue);
  let phaseTimer: ReturnType<typeof setTimeout> | undefined;
  const setPhase = (next: DynamicPillPhase) => {
    phaseValue = next;
    phase.set(next);
  };
  effect(() => {
    const p = present();
    if (p === prevPresent) return;
    prevPresent = p;
    if (phaseTimer !== undefined) {
      clearTimeout(phaseTimer);
      phaseTimer = undefined;
    }
    const spec = resolveDynamicPillMotion(look.axis.motion.state());
    if (p) {
      setPhase("entering");
      phaseTimer = setTimeout(
        () => {
          phaseTimer = undefined;
          if (prevPresent) setPhase("shown");
        },
        spec.enterMs > 0 ? 16 : 0,
      );
    } else {
      setPhase("exiting");
      phaseTimer = setTimeout(
        () => {
          phaseTimer = undefined;
          if (!prevPresent) setPhase("hidden");
        },
        spec.exitMs,
      );
    }
  });
  cleanup(() => {
    if (phaseTimer !== undefined) {
      clearTimeout(phaseTimer);
      phaseTimer = undefined;
    }
  });

  const statusGlyph = (status: ToneDynamicPillStatus, compact: boolean, customIcon?: JSX.Element) => {
    if (status === "loading") {
      return (
        <ToneSpinner
          testID={id("spinner")}
          size={compact ? DYNAMIC_PILL_SPINNER_COMPACT : DYNAMIC_PILL_SPINNER}
          tone="accent"
        />
      );
    }
    if (status === "success" || status === "error") {
      const iconSize = compact
        ? status === "success"
          ? DYNAMIC_PILL_GLYPH_ICON_COMPACT
          : DYNAMIC_PILL_GLYPH_ALERT_COMPACT
        : status === "success"
          ? DYNAMIC_PILL_GLYPH_ICON
          : DYNAMIC_PILL_GLYPH_ALERT;
      return (
        <View testID={id(compact ? "queue-glyph-badge" : "glyph-badge")} style={look.glyphBadgeStyle(status, compact)}>
          <ToneIcon
            name={status === "success" ? "check" : "circle-alert"}
            size={iconSize}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.glyphIconTint(status)}
          />
        </View>
      );
    }
    if (customIcon !== undefined) return customIcon;
    return <View testID={id(compact ? "queue-idle-dot" : "idle-dot")} style={compact ? { width: 8, height: 8, borderRadius: 9999, backgroundColor: look.idleDotStyle.backgroundColor } : look.idleDotStyle} />;
  };

  const renderQueueGlyph = (item: ToneDynamicPillQueueItem) => (
    <View style={look.compactGlyphWrapStyle}>{statusGlyph(item.status, true)}</View>
  );

  const progressFill = (percent: number, status: ToneDynamicPillStatus, suffix: string) => (
    <View
      testID={id(suffix)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={look.progressFillStyle(percent, status)}
    />
  );

  const pillNode = (): JSX.Element => (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={{ ...look.pillStyle(), ...look.pillMotionStyle(phase()) }}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
    >
      <View style={look.innerStyle}>
        <View testID={id("row")} role="status" accessibilityLiveRegion="polite" style={look.rowStyle}>
          <Button
            testID={id("toggle")}
            disabled={!canExpand()}
            expanded={canExpand() ? expandedNow() : undefined}
            accessibilityLabel={canExpand() ? (expandedNow() ? copy().collapse : copy().expand) : undefined}
            onPress={toggleExpand}
            style={look.toggleStyle}
            focusVisibleStyle={look.toggleFocusVisibleStyle}
          >
            <View testID={id("glyph")} style={look.glyphWrapStyle}>
              {statusGlyph(effectiveStatus(), false, activeItem() ? undefined : props.icon)}
            </View>
            <Text testID={id("label")} style={look.labelStyle}>
              {effectiveLabel()}
            </Text>
            {effectiveDetail() !== undefined && !expandedNow() ? (
              <Text testID={id("detail")} style={look.detailStyle}>
                {effectiveDetail()!}
              </Text>
            ) : null}
            {clamped() !== null && !expandedNow() ? (
              <Text testID={id("percent")} style={look.percentStyle(false)}>
                {`${clamped()}%`}
              </Text>
            ) : null}
            {canExpand() ? (
              <View testID={id("chevron-wrap")} style={look.chevronWrapStyle}>
                <View testID={id("chevron")} style={look.chevronStyle(expandedNow())}>
                  <ToneIcon
                    name="chevron-down"
                    size={DYNAMIC_PILL_CHEVRON}
                    strokeWidth={TONE_ICON_STROKE}
                    absoluteStrokeWidth
                    tint={look.chevronTint}
                  />
                </View>
              </View>
            ) : null}
          </Button>

          {hasQueue() && queueLength() > 1 ? (
            <View testID={id("queue-pager")} style={look.queuePagerStyle}>
              <View testID={id("queue-chip")} style={look.queueChipStyle}>
                <Text testID={id("queue-chip-text")} style={look.queueChipTextStyle}>
                  {`${queueIndex() + 1}/${queueLength()}`}
                </Text>
              </View>
              <PagerButton
                testID={id("queue-prev")}
                label={copy().previous}
                icon="chevron-up"
                hoveredStyle={look.queueButtonStyle}
                tint={look.queueButtonTint}
                focusVisibleStyle={look.toggleFocusVisibleStyle}
                onPress={() => selectQueueIndex(queueIndex() - 1)}
              />
              <PagerButton
                testID={id("queue-next")}
                label={copy().next}
                icon="chevron-down"
                hoveredStyle={look.queueButtonStyle}
                tint={look.queueButtonTint}
                focusVisibleStyle={look.toggleFocusVisibleStyle}
                onPress={() => selectQueueIndex(queueIndex() + 1)}
              />
            </View>
          ) : null}

          {effectiveAction() !== undefined ? (
            <View testID={id("action")} style={look.actionSlotStyle}>
              {effectiveAction()}
            </View>
          ) : null}
        </View>

        {clamped() !== null && !expandedNow() ? (
          <View testID={id("hairline")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={look.progressTrackStyle}>
            {progressFill(clamped()!, effectiveStatus(), "progress-fill")}
          </View>
        ) : null}

        <ToneCollapse testID={id("panel")} open={expandedNow() && canExpand()}>
          <View testID={id("panel-body")} style={look.panelStyle}>
            {effectiveDetail() !== undefined || clamped() !== null ? (
              <View testID={id("panel-summary")} style={look.panelSummaryStyle}>
                {effectiveDetail() !== undefined ? (
                  <Text testID={id("panel-detail")} style={look.panelDetailStyle}>
                    {effectiveDetail()!}
                  </Text>
                ) : null}
                {clamped() !== null ? (
                  <View style={look.panelPercentWrapStyle}>
                    <Text testID={id("panel-percent")} style={look.percentStyle(true)}>
                      {`${clamped()}%`}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}
            {clamped() !== null ? (
              <View
                testID={id("panel-progress")}
                role="progressbar"
                accessibilityLabel={copy().isZh ? "进度" : "Progress"}
                accessibilityValue={{ min: 0, max: 100, now: clamped()!, text: `${clamped()}%` }}
                style={look.panelProgressTrackStyle}
              >
                {progressFill(clamped()!, effectiveStatus(), "panel-progress-fill")}
              </View>
            ) : null}
            {effectiveExpandedContent() !== undefined ? (
              typeof effectiveExpandedContent() === "string" ? (
                <Text testID={id("expanded-content")} style={look.expandedContentStyle}>
                  {effectiveExpandedContent() as string}
                </Text>
              ) : (
                <View testID={id("expanded-content")}>{effectiveExpandedContent()}</View>
              )
            ) : null}
            {hasQueue() && queueLength() > 1 ? (
              <View testID={id("queue")} style={look.queueSectionStyle}>
                <Text testID={id("queue-title")} style={look.queueHeaderStyle}>
                  {copy().queueTitle(queueLength())}
                </Text>
                <View testID={id("queue-list")} style={look.queueListStyle}>
                  {queue().map((item, idx) => (
                    <QueueRow
                      testID={id(`queue-row-${item.id}`)}
                      item={item}
                      current={idx === queueIndex()}
                      glyph={renderQueueGlyph(item)}
                      rowStyle={look.queueRowStyle(idx === queueIndex(), false)}
                      hoveredRowStyle={look.queueRowStyle(idx === queueIndex(), true)}
                      focusVisibleStyle={look.queueRowFocusVisibleStyle}
                      labelStyle={look.queueRowLabelStyle}
                      detailStyle={look.queueRowDetailStyle}
                      percentStyle={look.percentStyle}
                      onPress={() => selectQueueIndex(idx)}
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        </ToneCollapse>
      </View>
    </View>
  );

  if (look.position === "inline") return <>{present() ? pillNode() : null}</>;
  return (
    <>
      {present() ? (
        <Overlay testID={id("layer")} style={look.floatingLayerStyle}>
          {pillNode()}
        </Overlay>
      ) : null}
    </>
  );
}

/** Small 20pt ghost pager button with hover fill. */
function PagerButton(props: {
  testID?: string;
  label: string;
  icon: "chevron-up" | "chevron-down";
  hoveredStyle: (hovered: boolean) => ViewStyle;
  tint: (hovered: boolean) => string;
  focusVisibleStyle: ViewStyle;
  onPress: () => void;
}) {
  const hovered = signal(false);
  return (
    <Button
      testID={props.testID}
      accessibilityLabel={props.label}
      onPress={props.onPress}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      style={props.hoveredStyle(hovered())}
      focusVisibleStyle={props.focusVisibleStyle}
    >
      <ToneIcon
        name={props.icon}
        size={DYNAMIC_PILL_QUEUE_ICON}
        strokeWidth={TONE_ICON_STROKE}
        absoluteStrokeWidth
        tint={props.tint(hovered())}
      />
    </Button>
  );
}

/** Queue row button: status glyph, label + optional detail, optional mono percentage. */
function QueueRow(props: {
  testID?: string;
  item: ToneDynamicPillQueueItem;
  current: boolean;
  glyph: JSX.Element;
  rowStyle: ViewStyle;
  hoveredRowStyle: ViewStyle;
  focusVisibleStyle: ViewStyle;
  labelStyle: any;
  detailStyle: any;
  percentStyle: (strong?: boolean) => any;
  onPress: () => void;
}) {
  const hovered = signal(false);
  const pct = clampDynamicPillProgress(props.item.progress);
  return (
    <Button
      testID={props.testID}
      selected={props.current}
      accessibilityLabel={`${props.item.label}${props.item.detail ? ` ${props.item.detail}` : ""}${pct !== null ? ` ${pct}%` : ""}`}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={props.onPress}
      style={hovered() ? props.hoveredRowStyle : props.rowStyle}
      focusVisibleStyle={props.focusVisibleStyle}
    >
      {props.glyph}
      <View style={{ flexGrow: 1, flexShrink: 1, minWidth: 0 }}>
        <Text style={props.labelStyle}>{props.item.label}</Text>
        {props.item.detail !== undefined ? (
          <Text style={props.detailStyle}>{props.item.detail}</Text>
        ) : null}
      </View>
      {pct !== null ? (
        <Text style={props.percentStyle(false)}>{`${pct}%`}</Text>
      ) : null}
    </Button>
  );
}

export const DynamicPill = ToneDynamicPill;
export type DynamicPillProps = ToneDynamicPillProps;
export default ToneDynamicPill;
