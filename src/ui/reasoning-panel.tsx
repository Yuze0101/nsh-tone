/**
 * ToneReasoningPanel — Tone UI's collapsible AI reasoning card on NSH Views,
 * `nsh/base` Button/Collapsible, ToneSpinner and ToneIcon (bucket B).
 *
 * The header summarizes the run: while `thinking` it shows a muted spinner
 * and a pulsing label ticking `Reasoning · N.Ns` (zh `深度推理中 · N.Ns`)
 * every 100ms from `durationSec`; when `done` it swaps to a muted check and
 * `Thought for N.Ns` (zh `已思考 N.N 秒`). An explicit `title` replaces the
 * elapsed label. The header toggles the revealed steps/content body: a 360pt
 * max-height scroll with a 2pt start rule, two-digit numbered steps and an
 * optional content slot. Uncontrolled panels auto-open when the status enters
 * `thinking` and auto-collapse 240ms after `thinking` → `done`.
 *
 * NSH deviations are documented in `docs-site/src/content/api/reasoning-panel.*.md`:
 * the thinking shimmer uses `animate-pulse` instead of a gradient text sweep,
 * the body reveals with `nsh/base` Collapsible (native layout spring) instead
 * of Motion's height animation, the chevron rotates through a micro CSS
 * transition instead of a snappy spring, `locale` treats any `zh*` tag as
 * Chinese, and `className`/`class` map onto the root View.
 */
import {
  cleanup,
  computed,
  effect,
  linkedSignal,
  locale as nshLocale,
  reduceMotion,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button, Collapsible } from "nsh/base";
import {
  REASONING_PANEL_CLOSE_DELAY_MS,
  REASONING_PANEL_TICK_MS,
  reasoningElapsedAt,
  reasoningHasContent,
  reasoningHasSteps,
  reasoningStartMs,
  reasoningStepNumber,
  reasoningPanelLook,
  resolveReasoningPanelAutoTransition,
  resolveReasoningPanelDuration,
  resolveReasoningPanelInitialOpen,
  resolveReasoningPanelOpen,
  resolveReasoningPanelStatus,
  resolveReasoningPanelTitle,
  resolveReasoningPanelVariant,
  type ToneReasoningPanelStatus,
  type ToneReasoningPanelVariant,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneSpinner } from "./spinner";

export {
  REASONING_PANEL_MAX_HEIGHT,
  REASONING_PANEL_CLOSE_DELAY_MS,
  REASONING_PANEL_TICK_MS,
  REASONING_PANEL_MIN_ELAPSED,
  formatReasoningHeaderLabel,
  formatReasoningSeconds,
  resolveReasoningPanelAutoTransition,
  resolveReasoningPanelCopy,
  resolveReasoningPanelDuration,
  resolveReasoningPanelInitialOpen,
  resolveReasoningPanelOpen,
  resolveReasoningPanelStatus,
  resolveReasoningPanelTitle,
  resolveReasoningPanelVariant,
  reasoningElapsedAt,
  reasoningStepNumber,
} from "../looks";
export type {
  ToneReasoningPanelAutoTransition,
  ToneReasoningPanelCopy,
  ToneReasoningPanelStatus,
  ToneReasoningPanelVariant,
} from "../looks";

export interface ToneReasoningPanelProps {
  /** Lifecycle status: `thinking` ticks elapsed time with a spinner, `done` settles with a check. */
  status: ToneReasoningPanelStatus;
  /** Header label override; when omitted the localized elapsed label is used. */
  title?: string;
  /** Base elapsed seconds (default `0`); ticks live every 100ms while thinking. */
  durationSec?: number;
  /** Numbered reasoning steps rendered in the revealed body. */
  steps?: ReadonlyArray<string>;
  /** Extra body content under the steps (plain string or JSX). */
  content?: JSX.Element | string;
  /** Initially open when uncontrolled (default: open while thinking, closed when done). */
  defaultOpen?: boolean;
  /** Controlled open state; when set the header reports toggles via `onOpenChange` only. */
  open?: boolean;
  /** Fired when the header toggles the panel (not on automatic open/close transitions). */
  onOpenChange?: (open: boolean) => void;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Surface treatment: `"card"` (default framed card) or `"plain"` (borderless inline disclosure). */
  variant?: ToneReasoningPanelVariant;
  /** Extra root classes. */
  className?: string;
  /** Extra root classes (alias of `className`). */
  class?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style over the card column. */
  style?: ViewStyle;
}

/**
 * ToneReasoningPanel: collapsible reasoning card with live elapsed header,
 * auto open/close transitions, numbered steps and an optional content slot.
 */
export function ToneReasoningPanel(props: ToneReasoningPanelProps) {
  const internalOpen = signal<boolean>(
    resolveReasoningPanelInitialOpen(props.defaultOpen, resolveReasoningPanelStatus(props.status)),
  );
  const status = (): ToneReasoningPanelStatus => resolveReasoningPanelStatus(props.status);
  const clockKey = computed(() => {
    const next = status();
    return next + "|" + resolveReasoningPanelDuration(props.durationSec);
  });
  const elapsed = linkedSignal<number>(() => {
    const key = clockKey();
    const raw = key.slice(key.indexOf("|") + 1);
    return Number(raw);
  });
  const look = reasoningPanelLook({
    variant: () => props.variant,
    style: () => props.style,
  });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const isThinking = (): boolean => status() === "thinking";
  const isOpen = (): boolean => resolveReasoningPanelOpen(props.open, internalOpen());
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const headerText = (): string =>
    resolveReasoningPanelTitle(props.title, status(), elapsed(), resolvedLocale());

  const toggle = (): void => {
    const next = !isOpen();
    if (props.open === undefined) internalOpen.set(next);
    props.onOpenChange?.(next);
  };

  let closeTimer: ReturnType<typeof setTimeout> | undefined;
  let elapsedTimer: ReturnType<typeof setInterval> | undefined;
  let prevStatus: ToneReasoningPanelStatus = status();

  // Uncontrolled auto open/close on status transitions (controlled panels only report through onOpenChange).
  effect(() => {
    const next = status();
    const prev = prevStatus;
    prevStatus = next;
    const action = resolveReasoningPanelAutoTransition(prev, next);
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
      closeTimer = undefined;
    }
    if (props.open !== undefined) return;
    if (action === "open") {
      closeTimer = setTimeout(() => {
        closeTimer = undefined;
        internalOpen.set(true);
      }, 0);
    } else if (action === "close") {
      closeTimer = setTimeout(() => {
        closeTimer = undefined;
        internalOpen.set(false);
      }, REASONING_PANEL_CLOSE_DELAY_MS);
    }
  });

  // Elapsed clock: ticks while thinking; `elapsed` itself resets via clockKey.
  effect(() => {
    const next = status();
    const duration = resolveReasoningPanelDuration(props.durationSec);
    if (elapsedTimer !== undefined) {
      clearInterval(elapsedTimer);
      elapsedTimer = undefined;
    }
    if (next === "thinking") {
      const start = reasoningStartMs(Date.now(), duration);
      elapsedTimer = setInterval(() => {
        elapsed.set(reasoningElapsedAt(start, Date.now()));
      }, REASONING_PANEL_TICK_MS);
    }
  });

  cleanup(() => {
    if (closeTimer !== undefined) clearTimeout(closeTimer);
    if (elapsedTimer !== undefined) clearInterval(elapsedTimer);
  });

  const steps = () => props.steps ?? [];
  const header = (
    <Button
      testID={base("header")}
      expanded={isOpen()}
      style={look.headerStyle}
      focusVisibleStyle={look.headerFocusVisibleStyle}
      onPress={toggle}
    >
      <View testID={base("header-left")} style={look.headerLeftStyle}>
        {isThinking() ? (
          <View
            testID={base("spinner-wrap")}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.statusIconStyle}
          >
            <ToneSpinner testID={base("spinner")} size="sm" tone="muted" />
          </View>
        ) : (
          <View style={look.statusIconStyle}>
            <ToneIcon
              testID={base("done-icon")}
              name="check"
              size={14}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={look.mutedInk}
            />
          </View>
        )}
        <Text
          testID={base("label")}
          class={isThinking() && !reduceMotion() ? "animate-pulse" : ""}
          style={look.headerLabelStyle(status())}
        >
          {headerText()}
        </Text>
      </View>
      <View testID={base("chevron")} style={look.chevronStyle(isOpen())}>
        <ToneIcon name="chevron-down" size={14} strokeWidth={1.5} absoluteStrokeWidth tint={look.faintInk} />
      </View>
    </Button>
  );

  const body = (
    <View testID={base("panel")} style={look.panelStyle}>
      <Scroll testID={base("scroll")} style={look.scrollStyle}>
        <View testID={base("body")} style={look.bodyStyle}>
          <View testID={base("rail")} style={look.railStyle}>
            {reasoningHasSteps(steps()) ? (
              <View testID={base("steps")} style={look.stepsStyle}>
                {steps().map((step, index) => (
                  <View testID={base(`step-${index}`)} style={look.stepRowStyle}>
                    <Text testID={base(`step-${index}-number`)} style={look.stepNumberStyle}>
                      {reasoningStepNumber(index)}
                    </Text>
                    <Text testID={base(`step-${index}-text`)} style={look.stepTextStyle}>
                      {step}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
            {reasoningHasContent(props.content) ? (
              typeof props.content === "string" ? (
                <Text testID={base("content-text")} style={look.contentTextStyle}>
                  {props.content}
                </Text>
              ) : (
                <View testID={base("content")} style={look.contentStyle}>
                  {props.content as JSX.Element}
                </View>
              )
            ) : null}
          </View>
        </View>
      </Scroll>
    </View>
  );

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      {header}
      <Collapsible open={isOpen()} reveal content={body}>
        <></>
      </Collapsible>
    </View>
  );
}

export const ReasoningPanel = ToneReasoningPanel;
export type ReasoningPanelProps = ToneReasoningPanelProps;
export default ToneReasoningPanel;
