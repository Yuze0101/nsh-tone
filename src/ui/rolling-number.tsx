/**
 * ToneRollingNumber — Tone UI's animated tabular number on NSH.
 *
 * Formats a numeric value or numeric string with Tone's `formatToneNumber`
 * pipeline (BCP-47 locale, localized compact tiers, currency, percent,
 * `decimals`, `asciiMinus`, `signDisplay`, `—` fallback) and splits it into
 * sign, prefix, numeric body and suffix. Each digit of the body sits in a
 * clipped one-line cell: when the value changes, digits roll vertically
 * (old exits and new enters) over 440ms on `cubic-bezier(0.23, 1, 0.32, 1)`
 * — `9→0` up / `0→9` down use the spin curve `cubic-bezier(0.22, 1, 0.36, 1)` —
 * with direction from `trend` (`"auto"` compares the numeric values) or
 * forced `1` / `-1` / `0`; a neutral `0` change crossfades digits over 220ms
 * ease-out. Reduced and instant motion swap immediately. Digits align from
 * the right so place values stay put as the length changes; non-numeric
 * strings (`v1.0.1`, `04`) and non-finite numbers render as static text.
 *
 * The root is one accessible element named by the complete formatted text;
 * digit texts report their measured line height into a shared signal so
 * every cell clips to the same height. Text styles on `style` / `class`
 * inherit into the digits like CSS. Reactive children use `<If>` / `<Each>`
 * and direct prop reads so updates follow the display model.
 */
import {
  cleanup,
  createAnimatedValue,
  effect,
  locale as nshLocale,
  signal,
  Text,
  untracked,
  View,
  type JSX,
  type TextStyle,
  type ViewStyle,
} from "nsh";
import {
  read,
  resolveRollingNumberDirection,
  resolveRollingNumberModel,
  rollingNumberDigitEasing,
  rollingNumberLook,
  rollingNumberModelKey,
  rollingNumberTokens,
  ROLLING_NUMBER_OPACITY_EASING,
  ROLLING_NUMBER_OPACITY_MS,
  ROLLING_NUMBER_SPIN_MS,
  ROLLING_NUMBER_TRANSFORM_MS,
  isRollingNumberWrap,
  type Live,
  type RollingNumberModel,
  type RollingNumberSignDisplay,
  type RollingNumberTrend,
} from "../looks";
import { useToneMotion } from "../runtime";

export type { RollingNumberSignDisplay, RollingNumberTrend };

export interface ToneRollingNumberProps {
  /** Numeric value or formatted numeric string (e.g. `1234.5`, `"$48,290"`, `"+14.2%"`). */
  value: number | string;
  /** Text before the number (not part of the rolling body). */
  prefix?: string;
  /** Text after the number (not part of the rolling body). */
  suffix?: string;
  /** Extra class on the prefix segment. */
  prefixClassName?: string;
  /** Extra class on the suffix segment. */
  suffixClassName?: string;
  /** Fixed fraction digits (`0–20`, truncated); overrides string fraction digits. */
  decimals?: number;
  /** Use ASCII `-` for negatives instead of the typographic minus `−` (`\u2212`). */
  asciiMinus?: boolean;
  /** Locale tag for Intl formatting and compact tiers; defaults to NSH `locale()`. */
  locale?: string;
  /** Compact notation (`万/亿/万亿` for zh, `K/M/B/T` otherwise) with carry-over rounding. */
  compact?: boolean;
  /** ISO currency code; formats with narrow symbol (`$`, `¥`, …). */
  currency?: string;
  /** Percent style (`0.142` → `14.2%`). */
  percent?: boolean;
  /** Sign display: `auto`, `always`, `exceptZero` or `never`. */
  signDisplay?: RollingNumberSignDisplay;
  /** Rolling direction: `"auto"` from the value delta, or force `1` (up), `-1` (down), `0` (neutral crossfade). */
  trend?: RollingNumberTrend;
  /** @deprecated Accepted for Tone API parity; per-digit stagger is managed internally and ignored. */
  stagger?: boolean;
  /** Text for non-finite numbers (default `—`). */
  fallback?: string;
  /** Extra classes on the root (text classes inherit into digits). */
  className?: string;
  /** Alias of `className` (`className` wins when both are set). */
  class?: string;
  /** Extra root style; text styles (`fontSize`, `color`, `fontWeight`, `lineHeight`, …) inherit into digits. */
  style?: Live<TextStyle | undefined>;
  /** Reader name override; defaults to the complete formatted text. */
  accessibilityLabel?: string | null;
  /** Reader name alias. */
  ariaLabel?: string | null;
  /** Raw ARIA spelling of the reader name. */
  "aria-label"?: string;
  /** Reader description extra. */
  accessibilityDescription?: string | null;
  /** Hide the number from assistive technologies. */
  accessibilityElementsHidden?: boolean;
  importantForAccessibility?: "auto" | "yes" | "no" | "no-hide-descendants";
  /** Root id; suffixes `-text` (static), `-sign`, `-prefix`, `-suffix`, `-digit-${index}`, `-sep-${index}`. */
  testID?: string;
}

interface RollingDisplay {
  model: RollingNumberModel;
  prev: RollingNumberModel | null;
  dir: 1 | -1 | 0;
  animate: boolean;
}

/**
 * One clipped digit cell. Rolls a column of [old, new] (or a single entering
 * digit) on `createAnimatedValue` translateY, crossfades old/new opacity for
 * `dir === 0`, and renders the new digit statically when motion is reduced /
 * instant or no change applies.
 */
function RollingDigit(props: {
  testID?: string;
  char: string;
  prev?: string;
  dir: number;
  animate: boolean;
  height: number;
  onLineHeight?: (height: number) => void;
}) {
  const motion = useToneMotion();
  const look = rollingNumberLook();
  const offset = createAnimatedValue(0);
  const newOpacity = createAnimatedValue(1);
  const oldOpacity = createAnimatedValue(1);
  const settledKey = signal("");
  let lastKey = "";
  let runId = 0;

  const onLineHeightLayout = (e: { lines: ReadonlyArray<{ bounds: { size: { height: number } } }> }) => {
    const line = e.lines[0];
    if (line) props.onLineHeight?.(line.bounds.size.height);
  };

  effect(() => {
    const char = props.char;
    const prev = props.prev;
    const dir = props.dir ?? 0;
    const animate = !!props.animate;
    const height = props.height ?? 0;
    const reduced = motion.state().reduced;
    const changed = prev !== undefined && prev !== char;
    const entering = prev === undefined;
    const active = animate && !reduced && height > 0 && (changed || entering);
    const key = `${char}|${prev ?? ""}|${dir}|${animate}|${height > 0 ? "h" : "0"}`;
    if (!active) {
      offset.set(0);
      newOpacity.set(1);
      oldOpacity.set(1);
      settledKey.set(key);
      lastKey = key;
      return;
    }
    if (lastKey === key) return;
    lastKey = key;
    const currentRun = ++runId;
    settledKey.set("");
    if (dir === 0) {
      offset.set(0);
      oldOpacity.set(1);
      newOpacity.set(0);
      newOpacity
        .timing(1, {
          duration: ROLLING_NUMBER_OPACITY_MS,
          easing: ROLLING_NUMBER_OPACITY_EASING,
        })
        .then((result) => {
          if (result.finished && currentRun === runId) settledKey.set(key);
        });
      if (changed) {
        oldOpacity.timing(0, {
          duration: ROLLING_NUMBER_OPACITY_MS,
          easing: ROLLING_NUMBER_OPACITY_EASING,
        });
      }
      cleanup(() => {
        runId += 1;
        newOpacity.stop();
        oldOpacity.stop();
      });
      return;
    }
    const stepDir: 1 | -1 = dir > 0 ? 1 : -1;
    const easing = rollingNumberDigitEasing(changed ? prev : undefined, char, stepDir);
    const duration =
      changed && prev !== undefined && isRollingNumberWrap(prev, char, stepDir)
        ? ROLLING_NUMBER_SPIN_MS
        : ROLLING_NUMBER_TRANSFORM_MS;
    newOpacity.set(1);
    oldOpacity.set(1);
    let animation;
    if (changed) {
      if (stepDir > 0) {
        offset.set(0);
        animation = offset.timing(-height, { duration, easing });
      } else {
        offset.set(-height);
        animation = offset.timing(0, { duration, easing });
      }
    } else {
      offset.set(stepDir > 0 ? height : -height);
      animation = offset.timing(0, { duration, easing });
    }
    animation.then((result) => {
      if (result.finished && currentRun === runId) settledKey.set(key);
    });
    cleanup(() => {
      runId += 1;
      offset.stop();
    });
  });

  const changed = () => props.prev !== undefined && props.prev !== props.char;
  const entering = () => props.prev === undefined;
  const propKey = () =>
    `${props.char}|${props.prev ?? ""}|${props.dir ?? 0}|${!!props.animate}|${props.height > 0 ? "h" : "0"}`;
  const active = () =>
    !!props.animate &&
    props.height > 0 &&
    (changed() || entering()) &&
    settledKey() !== propKey();
  const dir = () => props.dir ?? 0;
  const isRoll = () => active() && dir() !== 0;
  const isFade = () => active() && dir() === 0;
  const rollUp = () => isRoll() && changed() && dir() > 0;
  const rollDown = () => isRoll() && changed() && dir() < 0;
  const rollEntering = () => isRoll() && entering();

  return (
    <View testID={props.testID} style={look.cellStyle(props.height)}>
      <If when={rollUp()}>
        {() => (
          <View style={{ ...look.columnStyle, translate: [0, offset] }}>
            <Text onTextLayout={onLineHeightLayout}>{props.prev}</Text>
            <Text onTextLayout={onLineHeightLayout}>{props.char}</Text>
          </View>
        )}
      </If>
      <If when={rollDown()}>
        {() => (
          <View style={{ ...look.columnStyle, translate: [0, offset] }}>
            <Text onTextLayout={onLineHeightLayout}>{props.char}</Text>
            <Text onTextLayout={onLineHeightLayout}>{props.prev}</Text>
          </View>
        )}
      </If>
      <If when={rollEntering()}>
        {() => (
          <View style={{ ...look.columnStyle, translate: [0, offset] }}>
            <Text onTextLayout={onLineHeightLayout}>{props.char}</Text>
          </View>
        )}
      </If>
      <If when={isFade()}>
        {() => (
          <View style={look.columnStyle}>
            <Text style={{ opacity: newOpacity }} onTextLayout={onLineHeightLayout}>
              {props.char}
            </Text>
            <If when={changed()}>
              {() => (
                <Text
                  style={{ ...look.fadeOldStyle, opacity: oldOpacity }}
                  onTextLayout={onLineHeightLayout}
                >
                  {props.prev}
                </Text>
              )}
            </If>
          </View>
        )}
      </If>
      <If when={!active()}>
        {() => <Text onTextLayout={onLineHeightLayout}>{props.char}</Text>}
      </If>
    </View>
  );
}

export function ToneRollingNumber(props: ToneRollingNumberProps) {
  const motion = useToneMotion();
  const look = rollingNumberLook({ style: () => read(props.style) });
  const locale = () => String(props.locale ?? nshLocale() ?? "en");

  const model = (): RollingNumberModel =>
    resolveRollingNumberModel(props.value, {
      locale: locale(),
      compact: !!props.compact,
      decimals: props.decimals,
      currency: props.currency,
      percent: !!props.percent,
      fallback: props.fallback,
      asciiMinus: !!props.asciiMinus,
      signDisplay: props.signDisplay ?? "auto",
      prefix: props.prefix ?? "",
      suffix: props.suffix ?? "",
    });

  const initialModel = model();
  const display = signal<RollingDisplay>({
    model: initialModel,
    prev: null,
    dir: 0,
    animate: false,
  });
  const digitHeight = signal(0);

  // Resolve a new value into the display model after a change: record the
  // previous model for digit alignment, the direction and whether to animate.
  effect(() => {
    const next = model();
    const state = motion.state();
    const trend = props.trend ?? "auto";
    const cur = untracked(() => display());
    if (rollingNumberModelKey(next) === rollingNumberModelKey(cur.model)) return;
    display.set({
      model: next,
      prev: cur.model,
      dir: resolveRollingNumberDirection(trend, cur.model, next),
      animate: !state.reduced,
    });
  });

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const accessibleName = () =>
    props.accessibilityLabel ??
    props.ariaLabel ??
    props["aria-label"] ??
    model().text;

  const measureDigitHeight = (lineHeight: number) => {
    if (!Number.isFinite(lineHeight) || lineHeight <= 0) return;
    if (Math.abs(lineHeight - digitHeight()) > 0.01) digitHeight.set(lineHeight);
  };

  const flow = () => display().model.flow;
  const flowSign = () => flow()?.sign ?? "";
  const flowPrefix = () => flow()?.prefix ?? "";
  const flowSuffix = () => flow()?.suffix ?? "";
  const bodyTokens = () => rollingNumberTokens(flow()?.body ?? "");
  const previousDigit = (index: number): string | undefined => {
    const state = display();
    const curFlow = state.model.flow;
    const prevFlow = state.prev?.flow;
    if (!curFlow || !prevFlow) return undefined;
    const curTokens = rollingNumberTokens(curFlow.body);
    const prevTokens = rollingNumberTokens(prevFlow.body);
    const offset = curTokens.length - prevTokens.length;
    const prevIdx = index - offset;
    if (prevIdx < 0 || prevIdx >= prevTokens.length) return undefined;
    const token = prevTokens[prevIdx];
    return token && token.digit ? token.char : undefined;
  };

  return (
    <View
      testID={props.testID}
      accessible={true}
      accessibilityLabel={accessibleName()}
      accessibilityDescription={props.accessibilityDescription ?? undefined}
      accessibilityElementsHidden={props.accessibilityElementsHidden}
      importantForAccessibility={props.importantForAccessibility}
      class={props.className ?? props.class}
      style={look.rootStyle}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={look.rowStyle}
      >
        <If when={!display().model.flow}>
          {() => (
            <Text testID={base("text")} style={look.segmentStyle}>
              {display().model.text}
            </Text>
          )}
        </If>
        <If when={!!display().model.flow}>
          {() => (
            <View style={look.rowStyle}>
              <If when={flowSign() !== ""}>
                {() => (
                  <Text testID={base("sign")} style={look.segmentStyle}>
                    {flowSign()}
                  </Text>
                )}
              </If>
              <If when={flowPrefix() !== ""}>
                {() => (
                  <Text testID={base("prefix")} class={props.prefixClassName} style={look.segmentStyle}>
                    {flowPrefix()}
                  </Text>
                )}
              </If>
              <Each of={bodyTokens()} key="index">
                {(token, index) => (
                  <If
                    when={token().digit}
                    else={
                      <Text testID={base(`sep-${index()}`)} style={look.segmentStyle}>
                        {token().char}
                      </Text>
                    }
                  >
                    {() => (
                      <RollingDigit
                        testID={base(`digit-${index()}`)}
                        char={token().char}
                        prev={previousDigit(index())}
                        dir={display().dir}
                        animate={display().animate}
                        height={digitHeight()}
                        onLineHeight={measureDigitHeight}
                      />
                    )}
                  </If>
                )}
              </Each>
              <If when={flowSuffix() !== ""}>
                {() => (
                  <Text testID={base("suffix")} class={props.suffixClassName} style={look.segmentStyle}>
                    {flowSuffix()}
                  </Text>
                )}
              </If>
            </View>
          )}
        </If>
      </View>
    </View>
  );
}

export const RollingNumber = ToneRollingNumber;
export type RollingNumberProps = ToneRollingNumberProps;

export default ToneRollingNumber;
