/**
 * ToneKpiCard — Tone UI's KPI / metric readout card on NSH Views, Text,
 * Canvas, ToneSkeleton and `nsh/base` Button/Link.
 *
 * Renders a card surface (default raised or subtle fill, or outline/ghost)
 * with a label header (optional status slot, icon and interactive arrow), a
 * tabular value (25pt/600 display or `appearance="hero"` light telemetry
 * numerals) with optional prefix/suffix/decimals, an optional trend delta
 * (success / destructive / neutral with directional arrow or dash) and
 * comparison subtitle, an optional 96×28 Canvas sparkline (line + gradient
 * area + ringed end dot, drawn from theme tokens), an optional goal target
 * readout with 4pt progress track (role `progressbar`), an optional secondary
 * metric row and footer above hairline dividers. `loading` renders pulsing
 * skeleton rows as a busy `status`; `onClick` makes the card a pressable
 * button and a safe `href` renders it as a link (unsafe schemes are dropped).
 *
 * NSH deviations: `animateNumber` renders the final value statically (no
 * rolling digits yet) and `sparklineAnimate` draws the final sparkline
 * without the opt-in stroke-in animation.
 */
import {
  Canvas,
  Path2D,
  signal,
  Text,
  View,
  locale as nshLocale,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button, Link } from "nsh/base";
import {
  alphaOf,
  formatKpiNumber,
  formatKpiValue,
  kpiCardLook,
  kpiDeltaIcon,
  kpiSparklineGeometry,
  toneColor,
  type ToneKpiCardAppearance,
  type ToneKpiCardDeltaTone,
  type ToneKpiCardVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { sanitizeBreadcrumbHref } from "./breadcrumb";
import { ToneSkeleton } from "./skeleton";

export type { ToneKpiCardAppearance, ToneKpiCardDeltaTone, ToneKpiCardVariant };

export interface ToneKpiCardTarget {
  /** Current amount toward the goal. */
  current: number;
  /** Goal amount (non-positive or non-finite renders 0%). */
  goal: number;
  /** Optional goal name; replaces the default `current / goal` left readout and names the progress bar. */
  label?: string;
  /** Show the rounded percentage on the right (default true). */
  showPercent?: boolean;
}

export interface ToneKpiCardSecondaryMetric {
  /** Row label (13pt muted, truncated). */
  label: string;
  /** Row value: string/number (13pt/500 tabular secondary) or JSX. */
  value: string | number | JSX.Element;
}

export interface ToneKpiCardProps {
  /** Metric name in the header (14pt/500 muted, single line). */
  label: string;
  /** Core value: a number (grouped/formatted) or a preformatted string. */
  value: number | string;
  /** Text before the value (e.g. `"$"`). */
  prefix?: string;
  /** Text after the value (e.g. `" ms"`, `"%"`). */
  suffix?: string;
  /** Fixed fraction digits for numeric values (`0–20`); default up to 3. */
  decimals?: number;
  /** Trend delta label (e.g. `"+1.83%"`). */
  delta?: string;
  /** Semantic delta direction (default `"success"`; `"danger"` aliases `"destructive"`). */
  deltaTone?: ToneKpiCardDeltaTone;
  /** Concise comparison subtitle next to the delta (e.g. `"vs last 30d"`). */
  comparison?: string;
  /** Trend samples rendered as a 96×28 sparkline (at least 2 values). */
  sparkline?: ReadonlyArray<number>;
  /** Accepted for Tone parity; NSH draws the final sparkline without the opt-in animation. */
  sparklineAnimate?: boolean;
  /** Header icon: a bundled icon name (16pt faint) or custom JSX. */
  icon?: ToneIconName | JSX.Element;
  /** Status slot in the top-right header (e.g. a ToneBadge). */
  status?: JSX.Element;
  /** Goal progress readout and 4pt bar. */
  target?: ToneKpiCardTarget;
  /** Secondary comparison metric row above a hairline. */
  secondaryMetric?: ToneKpiCardSecondaryMetric;
  /** Footer slot below a hairline. */
  footer?: string | number | JSX.Element;
  /** Click drill-down handler: the card becomes a pressable button. */
  onClick?: () => void;
  /** Navigation link (sanitized): the card becomes a link; unsafe schemes are dropped. */
  href?: string;
  /** Visual emphasis: `"default"` dashboard card or `"hero"` light telemetry numerals. */
  appearance?: ToneKpiCardAppearance;
  /** Card surface: `"default"` (raised), `"subtle"`, `"outline"` or `"ghost"`. */
  variant?: ToneKpiCardVariant;
  /** Accepted for Tone parity; NSH renders the value statically (no rolling digits). */
  animateNumber?: boolean;
  /** Show pulsing skeleton rows and announce a busy status instead of the metric. */
  loading?: boolean;
  /** Copy locale for loading/progress labels; defaults to NSH `locale()`. */
  locale?: string;
  /** Reader name for the card (defaults to composed content, or the loading status label). */
  accessibilityLabel?: string | null;
  /** Extra root classes. */
  class?: string;
  /** Extra root classes (Tone parity). */
  className?: string;
  /** Extra root styles. */
  style?: ViewStyle;
  /** Root id; suffixes: `-header`, `-label`, `-trailing`, `-status`, `-icon`, `-arrow` (`-arrow-glyph`), `-value-row`, `-value-block`, `-value`, `-delta-row`, `-delta` (`-delta-icon`, `-delta-glyph` / `-delta-bar`, `-delta-text`), `-comparison`, `-sparkline`, `-target` (`-target-row`, `-target-label`, `-target-value`, `-target-ratio`, `-target-percent`, `-target-check`, `-target-percent-text`, `-target-bar`, `-target-fill`), `-secondary` (`-secondary-label`, `-secondary-value`), `-footer` (`-footer-text`), `-loading-header`, `-loading-value`, `-skeleton-label`, `-skeleton-icon`, `-skeleton-value`, `-skeleton-delta`, `-skeleton-target`, `-skeleton-extra`. */
  testID?: string;
}

export function ToneKpiCard(props: ToneKpiCardProps) {
  const hovered = signal(false);
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const cls = () => {
    const parts = [props.class, props.className].filter((c) => typeof c === "string" && c.length > 0);
    return parts.length > 0 ? parts.join(" ") : undefined;
  };

  const uiLocale = () => String(props.locale ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().trim().toLowerCase().startsWith("zh");
  const loading = () => !!props.loading;
  const interactive = () => Boolean(props.href) || props.onClick !== undefined;
  const safeHref = () => sanitizeBreadcrumbHref(props.href);
  const normalizedTone = (): Exclude<ToneKpiCardDeltaTone, "danger"> => {
    const t = props.deltaTone ?? "success";
    return t === "danger" ? "destructive" : t;
  };
  const negativeTone = () => normalizedTone() === "destructive";
  const neutralTone = () => normalizedTone() === "neutral";

  const look = kpiCardLook({
    appearance: () => props.appearance,
    variant: () => props.variant,
    deltaTone: () => props.deltaTone,
    interactive,
    loading,
    zh: isZh,
    style: props.style,
  });

  const loadingLabel = () => (isZh() ? `${props.label} 加载中` : `Loading ${props.label}`);

  const formattedValue = () =>
    formatKpiValue(props.value, {
      prefix: props.prefix,
      suffix: props.suffix,
      decimals: props.decimals,
      locale: uiLocale(),
    });

  const showDelta = () => Boolean(props.delta);
  const showComparison = () => Boolean(props.comparison);
  const showDeltaRow = () => showDelta() || showComparison();

  const deltaIcon = () => kpiDeltaIcon(props.delta, props.deltaTone);

  const sparkGeometry = () => kpiSparklineGeometry(props.sparkline);
  const sparkStroke = () =>
    negativeTone()
      ? toneColor("tone-danger")
      : neutralTone()
        ? toneColor("tone-ink-muted")
        : toneColor("tone-ink");
  const sparkBacking = () => toneColor(look.isSubtle ? "tone-bg-subtle" : "tone-bg-card");

  const drawSparkline = (cx: any, { width, height }: { width: number; height: number }) => {
    const geometry = sparkGeometry();
    if (!geometry) return;
    cx.save();
    cx.scale(width / geometry.width, height / geometry.height);
    const stroke = sparkStroke();
    const backing = sparkBacking();
    const gradient = cx.createLinearGradient(0, 0, 0, geometry.height);
    gradient.addColorStop(0, alphaOf(stroke, 0.24));
    gradient.addColorStop(1, alphaOf(stroke, 0));
    cx.fillStyle = gradient;
    cx.fill(new Path2D(geometry.areaPath));
    cx.strokeStyle = stroke;
    cx.lineWidth = 1.6;
    cx.lineCap = "round";
    cx.lineJoin = "round";
    cx.stroke(new Path2D(geometry.linePath));
    cx.beginPath();
    cx.arc(geometry.last.x, geometry.last.y, 2.2, 0, Math.PI * 2);
    cx.fillStyle = stroke;
    cx.fill();
    cx.strokeStyle = backing;
    cx.lineWidth = 1.2;
    cx.stroke();
    cx.restore();
  };

  const targetMetrics = () => {
    const t = props.target;
    if (!t) return null;
    const safeCurrent = Number.isFinite(t.current) ? t.current : 0;
    const safeGoal = Number.isFinite(t.goal) && t.goal > 0 ? t.goal : 0;
    const rawPct = safeGoal > 0 ? (safeCurrent / safeGoal) * 100 : 0;
    const clampedPct = Math.max(0, Math.min(100, rawPct));
    const reached = safeGoal > 0 && safeCurrent >= safeGoal;
    return {
      current: safeCurrent,
      goal: safeGoal,
      rawPct,
      clampedPct,
      reached,
      showPercent: t.showPercent ?? true,
    };
  };

  const targetRatioText = () => {
    const tm = targetMetrics();
    if (!tm) return "";
    return `${formatKpiNumber(tm.current, { locale: uiLocale() })} / ${formatKpiNumber(tm.goal, { locale: uiLocale() })}`;
  };

  const renderIcon = () => {
    const icon = props.icon;
    if (typeof icon === "string") {
      return (
        <ToneIcon
          testID={base("icon")}
          name={icon as ToneIconName}
          size={16}
          tint={toneColor("tone-ink-faint")}
        />
      );
    }
    return (
      <View testID={base("icon")} style={look.iconWrapStyle}>
        {icon}
      </View>
    );
  };

  const headerView = () => (
    <View testID={base("header")} style={look.headerStyle}>
      <Text testID={base("label")} style={look.labelStyle}>
        {props.label}
      </Text>
      {props.status !== undefined || props.icon !== undefined || interactive() ? (
        <View testID={base("trailing")} style={look.trailingStyle}>
          {props.status !== undefined ? (
            <View testID={base("status")} style={{ flexShrink: 0 }}>
              {props.status}
            </View>
          ) : null}
          {props.icon !== undefined ? renderIcon() : null}
          {interactive() ? (
            <View testID={base("arrow")} style={look.arrowStyle(hovered())}>
              <ToneIcon
                testID={base("arrow-glyph")}
                name="arrow-up-right"
                size={13}
                absoluteStrokeWidth
                tint={hovered() ? toneColor("tone-ink") : toneColor("tone-ink-faint")}
              />
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );

  const deltaView = () => {
    const kind = deltaIcon();
    return (
      <View testID={base("delta")} style={look.deltaStyle}>
        <View testID={base("delta-icon")} style={look.deltaIconBoxStyle}>
          {kind === "flat" ? (
            <View testID={base("delta-bar")} style={look.deltaBarStyle} />
          ) : (
            <ToneIcon
              testID={base("delta-glyph")}
              name={kind === "down" ? ("arrow-down-right" as const) : ("arrow-up-right" as const)}
              size={13}
              absoluteStrokeWidth
              tint={look.deltaIconTint}
            />
          )}
        </View>
        <Text testID={base("delta-text")} style={look.deltaTextStyle}>
          {props.delta}
        </Text>
      </View>
    );
  };

  const targetView = () => {
    const t = props.target!;
    const tm = targetMetrics()!;
    return (
      <View testID={base("target")} style={look.targetStyle}>
        <View testID={base("target-row")} style={look.targetRowStyle}>
          <Text testID={base("target-label")} style={look.targetLabelStyle}>
            {t.label ?? targetRatioText()}
          </Text>
          <View testID={base("target-value")} style={look.targetValueStyle}>
            {t.label !== undefined ? (
              <Text testID={base("target-ratio")} style={look.targetRatioStyle}>
                {targetRatioText()}
              </Text>
            ) : null}
            {tm.showPercent ? (
              <View testID={base("target-percent")} style={look.targetPercentStyle}>
                {tm.reached ? (
                  <ToneIcon
                    testID={base("target-check")}
                    name="check"
                    size={12}
                    absoluteStrokeWidth
                    tint={toneColor("tone-ink-secondary")}
                  />
                ) : null}
                <Text testID={base("target-percent-text")} style={look.targetPercentTextStyle}>
                  {`${Math.round(tm.rawPct)}%`}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        <View
          testID={base("target-bar")}
          role="progressbar"
          accessibilityLabel={t.label ?? (isZh() ? `${props.label} 进度` : `${props.label} progress`)}
          accessibilityValue={{
            min: 0,
            max: 100,
            now: Math.round(tm.clampedPct),
            text: `${Math.round(tm.clampedPct)}%`,
          }}
          style={look.trackStyle}
        >
          <View testID={base("target-fill")} style={look.fillStyle(tm.clampedPct / 100)} />
        </View>
      </View>
    );
  };

  const secondaryView = () => {
    const s = props.secondaryMetric!;
    const v = s.value;
    return (
      <View testID={base("secondary")} style={look.secondaryStyle}>
        <Text testID={base("secondary-label")} style={look.secondaryLabelStyle}>
          {s.label}
        </Text>
        {typeof v === "string" || typeof v === "number" ? (
          <Text testID={base("secondary-value")} style={look.secondaryValueStyle}>
            {String(v)}
          </Text>
        ) : (
          <View testID={base("secondary-value")} style={look.secondaryValueWrapStyle}>
            {v}
          </View>
        )}
      </View>
    );
  };

  const footerView = () => {
    const f = props.footer;
    return (
      <View testID={base("footer")} style={look.footerStyle}>
        {typeof f === "string" || typeof f === "number" ? (
          <Text testID={base("footer-text")} style={look.footerTextStyle}>
            {String(f)}
          </Text>
        ) : (
          f
        )}
      </View>
    );
  };

  const bodyView = () => (
    <>
      {headerView()}
      <View testID={base("value-row")} style={look.valueRowStyle}>
        <View testID={base("value-block")} style={look.valueBlockStyle}>
          <Text testID={base("value")} style={look.valueTextStyle}>
            {formattedValue()}
          </Text>
          {showDeltaRow() ? (
            <View testID={base("delta-row")} style={look.deltaRowStyle}>
              {showDelta() ? deltaView() : null}
              {showComparison() ? (
                <Text testID={base("comparison")} style={look.comparisonStyle}>
                  {props.comparison}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
        {sparkGeometry() !== null ? (
          <Canvas
            testID={base("sparkline")}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.sparklineStyle}
            draw={drawSparkline}
          />
        ) : null}
      </View>
      {props.target !== undefined ? targetView() : null}
      {props.secondaryMetric !== undefined ? secondaryView() : null}
      {props.footer !== undefined ? footerView() : null}
    </>
  );

  const loadingView = () => (
    <>
      <View testID={base("loading-header")} style={look.loadingHeaderStyle}>
        <ToneSkeleton testID={base("skeleton-label")} variant="rect" width={96} height={14} radius="sm" />
        <ToneSkeleton testID={base("skeleton-icon")} variant="rect" width={16} height={16} radius="sm" />
      </View>
      <View testID={base("loading-value")} style={look.loadingValueStyle}>
        <ToneSkeleton testID={base("skeleton-value")} variant="rect" width={112} height={28} radius="sm" />
        <ToneSkeleton testID={base("skeleton-delta")} variant="rect" width={56} height={20} radius="sm" />
      </View>
      {props.target !== undefined ? (
        <ToneSkeleton testID={base("skeleton-target")} variant="rect" width="100%" height={4} radius="pill" />
      ) : null}
      {props.secondaryMetric !== undefined || props.footer !== undefined ? (
        <ToneSkeleton testID={base("skeleton-extra")} variant="rect" width="75%" height={14} radius="sm" />
      ) : null}
    </>
  );

  const content = () => (loading() ? loadingView() : bodyView());

  const href = safeHref();
  if (href) {
    return (
      <Link
        testID={props.testID}
        class={cls()}
        href={href}
        openWith="system"
        accessibilityLabel={props.accessibilityLabel ?? undefined}
        style={look.rootStyle}
        hoverStyle={look.hoverStyle}
        activeStyle={look.activeStyle}
        focusVisibleStyle={look.focusVisibleStyle}
        disabledStyle={look.disabledStyle}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        onPress={() => props.onClick?.()}
      >
        {content()}
      </Link>
    );
  }

  if (props.onClick) {
    return (
      <Button
        testID={props.testID}
        class={cls()}
        accessibilityLabel={props.accessibilityLabel ?? undefined}
        style={look.rootStyle}
        hoverStyle={look.hoverStyle}
        activeStyle={look.activeStyle}
        focusVisibleStyle={look.focusVisibleStyle}
        disabledStyle={look.disabledStyle}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        onPress={props.onClick}
      >
        {content()}
      </Button>
    );
  }

  return (
    <View
      testID={props.testID}
      class={cls()}
      style={look.rootStyle}
      role={loading() ? ("status" as const) : undefined}
      accessibilityLabel={loading() ? loadingLabel() : props.accessibilityLabel ?? undefined}
      accessibilityState={loading() ? { busy: true } : undefined}
    >
      {content()}
    </View>
  );
}

export default ToneKpiCard;
