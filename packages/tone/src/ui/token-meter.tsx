/**
 * ToneTokenMeter — Tone UI's context-window usage meter on NSH Views,
 * `nsh/base` Button, ToneProgressRing, TonePopover and ToneButton.
 *
 * The trigger is a compact outlined chip (16pt progress ring, semibold
 * percent, compact `used / max` counts and an optional `$N.NNN` cost chip)
 * that toggles a 288pt popover: title + optional model chip, an 8pt pill
 * proportion bar split into system / history / files / output layers, four
 * breakdown rows, a three-column telemetry strip (cache hit rate, estimated
 * cost, throughput) and an optional "Manage context budget" button.
 *
 * NSH deviations are documented in `docs-site/src/content/api/token-meter.*.md`:
 * the ring is `ToneProgressRing` (xs 16pt, 2.2pt stroke, 440ms roll) instead
 * of Tone's CSS `stroke-dashoffset` SVG circle, proportion layers are cumulative `scaleX` layers like Tone
 * (painted in reverse order), the cost chip
 * is always shown (no `sm` breakpoint hiding), haptic / sound triggers are
 * no-ops, and `className` / `class` / `testID` / `style` are NSH additions.
 */
import { locale as nshLocale, Text, View, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import {
  formatCompactTokens,
  formatTokenMeterCost,
  formatTokenMeterSpeed,
  hasTokenMeterTelemetry,
  normalizeTokenMeterPct,
  resolveTokenMeterCopy,
  resolveTokenMeterPct,
  resolveTokenMeterRingTone,
  resolveTokenMeterSegments,
  tokenMeterLook,
  tokenMeterTriggerAriaLabel,
  TOKEN_METER_POPOVER_WIDTH,
  type ToneTokenBreakdown,
  type ToneTokenMeterAlign,
} from "../looks";
import { ToneButton } from "./button";
import { ToneHoverCard } from "./hover-card";
import { TonePopover } from "./popover";
import { ToneProgressRing } from "./progress-ring";

export {
  formatCompactTokens,
  formatTokenMeterCost,
  formatTokenMeterSpeed,
  hasTokenMeterTelemetry,
  normalizeTokenMeterPct,
  resolveTokenMeterBreakdown,
  resolveTokenMeterCopy,
  resolveTokenMeterPct,
  resolveTokenMeterRingColorToken,
  resolveTokenMeterRingTone,
  resolveTokenMeterSegments,
  safeTokenMeterMax,
  tokenMeterLook,
  tokenMeterTriggerAriaLabel,
  TOKEN_METER_ACTIVE_OPACITY,
  TOKEN_METER_BAR_HEIGHT,
  TOKEN_METER_BODY_GAP,
  TOKEN_METER_COST_PAD_START,
  TOKEN_METER_DANGER_PCT,
  TOKEN_METER_DOT_SIZE,
  TOKEN_METER_FILES_RATIO,
  TOKEN_METER_FILES_TOKEN,
  TOKEN_METER_HISTORY_RATIO,
  TOKEN_METER_HISTORY_TOKEN,
  TOKEN_METER_OUTPUT_TOKEN,
  TOKEN_METER_POPOVER_PAD,
  TOKEN_METER_POPOVER_WIDTH,
  TOKEN_METER_RING_RADIUS,
  TOKEN_METER_RING_SIZE,
  TOKEN_METER_RING_STROKE,
  TOKEN_METER_ROW_GAP,
  TOKEN_METER_SECTION_PAD_TOP,
  TOKEN_METER_SYSTEM_RATIO,
  TOKEN_METER_SYSTEM_TOKEN,
  TOKEN_METER_TRIGGER_GAP,
  TOKEN_METER_TRIGGER_PAD_X,
  TOKEN_METER_TRIGGER_PAD_Y,
  TOKEN_METER_TRIGGER_RADIUS,
  TOKEN_METER_WARNING_PCT,
} from "../looks";
export type {
  ToneTokenBreakdown,
  ToneTokenMeterAlign,
  ToneTokenMeterCopy,
  ToneTokenMeterSegment,
  ToneTokenMeterSegmentId,
  TokenMeterLookOptions,
} from "../looks";

export interface ToneTokenMeterProps {
  /** Consumed tokens in the current context window. */
  usedTokens: number;
  /** Context window limit (values `< 1` or non-finite fall back to 1). */
  maxTokens: number;
  /** Explicit four-bucket breakdown; defaults to 14% / 32% / 42% / remainder of `usedTokens`. */
  breakdown?: ToneTokenBreakdown;
  /** Cache hit rate (fraction in `(0, 1]` ×100 or already a percent; clamped 0–100). */
  cacheHitRate?: number;
  /** Estimated cost in USD; rendered as `$N.NNN` in the trigger and telemetry strip. */
  estimatedCostUsd?: number;
  /** Generation throughput in tokens per second; rendered as `N t/s`. */
  tokensPerSec?: number;
  /** Optional model id shown as a mono chip in the popover header. */
  model?: string;
  /** Popover alignment along its side (default `"end"`). */
  align?: ToneTokenMeterAlign;
  /** Open the details card on pointer hover (desktop) instead of press toggling. */
  openOnHover?: boolean;
  /** Show the compact `used / max` counts in the trigger (default true). */
  showCounts?: boolean;
  /** Called when the popover's "Manage context budget" button is pressed. */
  onOpenTray?: () => void;
  /** Copy and number locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Extra classes for the trigger. */
  className?: string;
  /** Extra classes for the trigger (alias of `className`). */
  class?: string;
  /** Trigger testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra trigger style over the look. */
  style?: ViewStyle;
}

/**
 * ToneTokenMeter: compact context-usage trigger with a progress ring and a
 * breakdown / telemetry popover.
 */
export function ToneTokenMeter(props: ToneTokenMeterProps): JSX.Element {
  const look = tokenMeterLook({ style: () => props.style });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const copy = () => resolveTokenMeterCopy(resolvedLocale());
  const pct = (): number => resolveTokenMeterPct(props.usedTokens, props.maxTokens);
  const segments = () =>
    resolveTokenMeterSegments(props.usedTokens, props.maxTokens, props.breakdown, resolvedLocale());
  const hasTelemetry = (): boolean => hasTokenMeterTelemetry(props);

  const triggerLabel = (): string => {
    if (props.showCounts === false) {
      const cost =
        props.estimatedCostUsd !== undefined
          ? ` ${formatTokenMeterCost(props.estimatedCostUsd)}`
          : "";
      return `${pct()}%${cost}`;
    }
    return tokenMeterTriggerAriaLabel(
      props.usedTokens,
      props.maxTokens,
      pct(),
      props.estimatedCostUsd,
    );
  };

  const trigger = (
    <Button
      testID={base("trigger")}
      accessibilityLabel={triggerLabel()}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.triggerStyle}
      hoverStyle={look.triggerHoverStyle}
      focusVisibleStyle={look.triggerFocusVisibleStyle}
      activeStyle={look.triggerActiveStyle}
      hitSlop={look.hitSlop}
    >
      <View
        testID={base("ring")}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={look.ringWrapStyle}
      >
        <ToneProgressRing
          size="xs"
          value={pct()}
          strokeWidth={2.2}
          tone={resolveTokenMeterRingTone(pct())}
        />
      </View>
      <Text testID={base("pct")} style={look.triggerPctStyle}>
        {`${pct()}%`}
      </Text>
      {props.showCounts !== false ? (
        <Text testID={base("counts")} style={look.triggerCountsStyle}>
          {`${formatCompactTokens(props.usedTokens)} / ${formatCompactTokens(props.maxTokens)}`}
        </Text>
      ) : null}
      {props.estimatedCostUsd !== undefined ? (
        <Text testID={base("trigger-cost")} style={look.triggerCostStyle}>
          {formatTokenMeterCost(props.estimatedCostUsd)}
        </Text>
      ) : null}
    </Button>
  );

  const details = () => (
    <View testID={base("body")} style={look.bodyStyle}>
        <View testID={base("header")} style={look.headerStyle}>
          <Text testID={base("title")} style={look.titleStyle}>
            {copy().title}
          </Text>
          {props.model ? (
            <Text testID={base("model")} style={look.modelStyle}>
              {props.model}
            </Text>
          ) : null}
        </View>

        <View testID={base("bar")} style={look.barStyle}>
          {[...segments()].reverse().map((segment) => (
            <View
              testID={base(`bar-${segment.id}`)}
              style={look.barLayerStyle(segment)}
            />
          ))}
        </View>

        <View testID={base("breakdown")} style={look.breakdownStyle}>
          {segments().map((segment) => (
            <View testID={base(`row-${segment.id}`)} style={look.breakdownRowStyle}>
              <View style={look.breakdownLeftStyle}>
                <View
                  testID={base(`row-${segment.id}-dot`)}
                  style={look.breakdownDotStyle(segment.colorToken)}
                />
                <Text testID={base(`row-${segment.id}-label`)} style={look.breakdownLabelStyle}>
                  {segment.label}
                </Text>
              </View>
              <Text testID={base(`row-${segment.id}-tokens`)} style={look.breakdownValueStyle}>
                {formatCompactTokens(segment.tokens)}
              </Text>
            </View>
          ))}
        </View>

        {hasTelemetry() ? (
          <View testID={base("telemetry")} style={look.telemetryStyle}>
            <View testID={base("stat-cache")} style={look.telemetryCellStyle}>
              {props.cacheHitRate !== undefined ? (
                <>
                  <Text testID={base("stat-cache-label")} style={look.telemetryLabelStyle}>
                    {copy().cache}
                  </Text>
                  <Text testID={base("stat-cache-value")} style={look.telemetryValueStyle}>
                    {`${normalizeTokenMeterPct(props.cacheHitRate)}%`}
                  </Text>
                </>
              ) : null}
            </View>
            <View testID={base("stat-cost")} style={look.telemetryCellStyle}>
              {props.estimatedCostUsd !== undefined ? (
                <>
                  <Text testID={base("stat-cost-label")} style={look.telemetryLabelStyle}>
                    {copy().cost}
                  </Text>
                  <Text testID={base("stat-cost-value")} style={look.telemetryValueStyle}>
                    {formatTokenMeterCost(props.estimatedCostUsd)}
                  </Text>
                </>
              ) : null}
            </View>
            <View testID={base("stat-speed")} style={look.telemetryCellStyle}>
              {props.tokensPerSec !== undefined ? (
                <>
                  <Text testID={base("stat-speed-label")} style={look.telemetryLabelStyle}>
                    {copy().speed}
                  </Text>
                  <Text testID={base("stat-speed-value")} style={look.telemetryValueStyle}>
                    {formatTokenMeterSpeed(props.tokensPerSec)}
                  </Text>
                </>
              ) : null}
            </View>
          </View>
        ) : null}

        {props.onOpenTray ? (
          <View testID={base("tray")} style={look.trayStyle}>
            <ToneButton
              testID={base("open-tray")}
              variant="secondary"
              size="sm"
              icon="sliders-horizontal"
              label={copy().manageBudget}
              fullWidth
              onPress={() => props.onOpenTray?.()}
            />
          </View>
        ) : null}
    </View>
  );

  if (props.openOnHover) {
    return (
      <ToneHoverCard
        testID={base("hover-card")}
        trigger={trigger}
        placement="bottom"
        align={props.align ?? "end"}
        width={TOKEN_METER_POPOVER_WIDTH}
        offset={6}
        scrollable={false}
        style={() => look.popoverStyle}
      >
        {details()}
      </ToneHoverCard>
    );
  }

  return (
    <TonePopover
      testID={base("popover")}
      trigger={trigger}
      placement="bottom"
      align={props.align ?? "end"}
      width={TOKEN_METER_POPOVER_WIDTH}
      style={() => look.popoverStyle}
    >
      {details()}
    </TonePopover>
  );
}

export const TokenMeter = ToneTokenMeter;
export type TokenMeterProps = ToneTokenMeterProps;
export default ToneTokenMeter;
