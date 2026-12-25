/**
 * ToneSignaturePad — Tone UI's handwritten signature pad on NSH.
 *
 * A recessed field-surface card holds a Canvas drawing stage (`height`
 * points, default 176) with an optional dashed baseline (`showBaseline`), a
 * centered guide caption shown before the first stroke, and a footer bar
 * with a signed status (check glyph + localized stroke count) or hint and
 * Undo / Clear action buttons. Pointer, touch and stylus strokes are claimed
 * through NSH's responder system on the Canvas (`onResponderGrant` / `Move` /
 * `Release` / `Terminate`); samples closer than 1.2pt are skipped and
 * pressure (fallback 0.5) modulates stroke width through Tone's quadratic
 * midpoint smoothing. Undo removes the last stroke, Clear removes all; both
 * report `onChange(null)` immediately. Each other commit exports a PNG data
 * URL via NSH's `OffscreenCanvas` when the platform renders it (scale =
 * `pixelRatio()` clamped to 3) or a pure JS rasteriser + PNG encoder on
 * headless test runtimes, then calls `onChange(url)`.
 *
 * Ink on screen follows `tone-ink` (light/dark), exported PNGs default to
 * `tone-neutral-950` for print/PDF visibility. Invalid and disabled states
 * follow the field recipes (danger edge; disabled dims to 0.45 and refuses
 * drawing). Integrates with `ToneFieldContext`, `ToneFieldsetContext` and
 * `ToneFormContext` / `useToneFormValue`, showing inline errors through
 * `ToneCollapse`.
 */
import {
  Canvas,
  cleanup,
  effect,
  locale as nshLocale,
  Path2D,
  pixelRatio,
  signal,
  Text,
  View,
  type CanvasRenderingContext2D,
  type GestureResponderEvent,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button } from "nsh/base";
import {
  drawSignaturePadStrokes,
  exportSignaturePadPng,
  normalizeSignaturePadPressure,
  read,
  resolveSignaturePadCanvasLabel,
  resolveSignaturePadClearLabel,
  resolveSignaturePadClearText,
  resolveSignaturePadExportScale,
  resolveSignaturePadHint,
  resolveSignaturePadPlaceholder,
  SIGNATURE_PAD_HINT_MIN_WIDTH,
  resolveSignaturePadStatus,
  resolveSignaturePadStrokeWidth,
  resolveSignaturePadUndoLabel,
  resolveSignaturePadUndoText,
  shouldAppendSignaturePadPoint,
  signaturePadLook,
  type Live,
  type SignaturePadPoint,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import {
  ToneFieldContext,
  ToneFieldsetContext,
  ToneFormContext,
  useToneFormValue,
} from "./form-context";
import { ToneCollapse } from "./presence";

export type { SignaturePadPoint };

export interface ToneSignaturePadProps {
  /** Canvas stage height in points (default `176`). */
  height?: number;
  /** Base stroke width in points (default `2.2`). */
  strokeWidth?: number;
  /** Placeholder guide text shown before the first stroke (localized `Sign here` default). */
  placeholder?: string;
  /** Show the subtle dashed baseline rule (default `true`). */
  showBaseline?: boolean;
  /** Disable drawing and controls. */
  disabled?: boolean;
  /** NSH extension: focusable/locked without drawing, controls disabled, keeps full opacity. */
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  error?: string | boolean | null;
  /** Explicit ink color for exported PNGs (default `tone-neutral-950` for print/PDF visibility). */
  exportInkColor?: string;
  locale?: string;
  /** Called with a PNG data URL (or `null` when cleared) after each stroke commit / undo / clear. */
  onChange?: (dataUrl: string | null) => void;
  /** NSH extension: explicit invalid state (also from `error`, field or `aria-invalid`). */
  invalid?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-required"?: boolean | "true" | "false";
  className?: string;
  class?: string;
  /** Extra style merged over the field surface card. */
  style?: Live<ViewStyle | undefined>;
  /** Extra style merged over the outer wrapper (NSH extension). */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Reader name override (NSH spelling / alias of `aria-label`). */
  accessibilityLabel?: string | null;
  ariaLabel?: string | null;
  /** Extra reader description (NSH extension). */
  accessibilityDescription?: string | null;
  /** Root test id; suffixes `-wrap`, `-canvas`, `-baseline`, `-guide`, `-placeholder`, `-footer`, `-status`, `-status-icon`, `-status-text`, `-hint`, `-actions`, `-undo*`, `-clear*`, `-error-collapse`, `-error`, `-error-text`. */
  testID?: string;
}

/** Local Lucide glyphs (ISC) for Tone's Undo2 and Eraser controls (not in the bundled icon subset). */
const UNDO_GLYPH_PATHS = [
  "M9 14 4 9l5-5",
  "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
];
const ERASER_GLYPH_PATHS = [
  "m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21",
  "M22 21H7",
  "m5 11 9 9",
];

function ActionGlyph(props: { kind: "undo" | "eraser"; size: number; tint: string; testID?: string }) {
  const paths = props.kind === "undo" ? UNDO_GLYPH_PATHS : ERASER_GLYPH_PATHS;
  return (
    <Canvas
      testID={props.testID}
      style={{ width: props.size, height: props.size, pointerEvents: "none", flexShrink: 0 }}
      draw={(cx: CanvasRenderingContext2D, { width }: { width: number }) => {
        const scale = width / 24;
        cx.save();
        cx.scale(scale, scale);
        cx.strokeStyle = props.tint;
        cx.lineWidth = (TONE_ICON_STROKE * 24) / props.size;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        for (const d of paths) cx.stroke(new Path2D(d));
        cx.restore();
      }}
    />
  );
}

export function ToneSignaturePad(props: ToneSignaturePadProps) {
  const field = ToneFieldContext();
  const fieldset = ToneFieldsetContext();
  const form = ToneFormContext();
  const strokes = signal<ReadonlyArray<ReadonlyArray<SignaturePadPoint>>>([]);
  const committedCount = signal(0);
  const layout = signal({ width: 0, height: 0 });
  const dataUrl = signal("");
  const lastError = signal<string | undefined>(undefined);
  const hoveredAction = signal<"undo" | "clear" | null>(null);
  let activeDrawing = false;
  let alive = true;
  let emitRun = 0;

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedId = () => props.id ?? field?.controlId;
  const resolvedName = () => props.name ?? field?.name;
  const locale = () => String(props.locale ?? nshLocale() ?? "en");

  const disabled = () => !!props.disabled || !!field?.disabled() || !!fieldset?.disabled();
  const readOnly = () => !!props.readOnly;
  const locked = () => disabled() || readOnly();
  const ariaInvalid = () => props["aria-invalid"] === true || props["aria-invalid"] === "true";

  const formError = (): string | null =>
    resolvedName() ? form?.errorFor(resolvedName()) ?? null : null;
  const inheritedError = (): string | undefined => (field ? undefined : formError() ?? undefined);
  const errorMessage = (): string | undefined => {
    if (typeof props.error === "string" && props.error.length > 0) return props.error;
    if (props.error === false) return undefined;
    return inheritedError();
  };
  const hasError = () =>
    Boolean(props.error) ||
    Boolean(props.invalid) ||
    Boolean(formError()) ||
    Boolean(field?.invalid()) ||
    ariaInvalid();
  const showInlineError = () => Boolean(errorMessage() && !field?.errorMessage());
  const describedBy = (): string | undefined => {
    const parts = [
      errorMessage(),
      field?.errorMessage(),
      props["aria-describedby"],
      field?.description(),
      props.accessibilityDescription ?? undefined,
    ].filter((part): part is string => typeof part === "string" && part.length > 0);
    const unique = Array.from(new Set(parts));
    return unique.length > 0 ? unique.join(" ") : undefined;
  };

  const signed = () => committedCount() > 0;
  const strokeCount = () => committedCount();
  /** Tone hides the footer hint below a 320pt container (`hidden @[320px]:inline`). */
  const showHint = () => layout().width >= SIGNATURE_PAD_HINT_MIN_WIDTH;
  const strokeWidth = () => resolveSignaturePadStrokeWidth(props.strokeWidth);
  const canvasLabel = (): string => {
    const explicit = props.accessibilityLabel ?? props.ariaLabel ?? props["aria-label"];
    if (explicit !== undefined && explicit !== null) return explicit;
    return resolveSignaturePadCanvasLabel(locale());
  };

  const look = signaturePadLook({
    height: () => props.height,
    strokeWidth: () => props.strokeWidth,
    showBaseline: () => props.showBaseline,
    invalid: hasError,
    disabled,
    readOnly,
    style: () => read(props.style),
    wrapperStyle: () => read(props.wrapperStyle),
  });

  useToneFormValue(resolvedName(), () => dataUrl());

  effect(() => {
    const message = errorMessage();
    if (message !== undefined) lastError.set(message);
  });

  cleanup(() => {
    alive = false;
    emitRun += 1;
  });

  const pointFromEvent = (e: GestureResponderEvent): SignaturePadPoint => ({
    x: e.locationX,
    y: e.locationY,
    pressure: normalizeSignaturePadPressure(e.pressure),
  });

  const startStroke = (pt: SignaturePadPoint) => {
    activeDrawing = true;
    strokes.set([...strokes(), [pt]]);
  };

  const extendStroke = (pt: SignaturePadPoint) => {
    if (!activeDrawing) return;
    const all = strokes();
    const last = all[all.length - 1];
    if (!last || last.length === 0) return;
    if (!shouldAppendSignaturePadPoint(last[last.length - 1], pt)) return;
    strokes.set([...all.slice(0, -1), [...last, pt]]);
  };

  const emitChange = (nextStrokes: ReadonlyArray<ReadonlyArray<SignaturePadPoint>> = strokes()) => {
    const run = ++emitRun;
    committedCount.set(nextStrokes.length);
    const snapshot = nextStrokes.map((stroke) => stroke.map((pt) => ({ ...pt })));
    if (snapshot.length === 0) {
      dataUrl.set("");
      props.onChange?.(null);
      return;
    }
    const size = layout();
    if (!(size.width > 0) || !(size.height > 0)) {
      dataUrl.set("");
      props.onChange?.(null);
      return;
    }
    const ink = props.exportInkColor ?? look.exportInkColor();
    exportSignaturePadPng({
      strokes: snapshot,
      width: size.width,
      height: size.height,
      strokeWidth: strokeWidth(),
      inkColor: ink,
      fallbackInkColor: look.exportInkColor(),
      scale: resolveSignaturePadExportScale(pixelRatio()),
    })
      .then((url) => {
        if (!alive || run !== emitRun) return;
        if (url) {
          dataUrl.set(url);
          props.onChange?.(url);
        } else {
          dataUrl.set("");
          props.onChange?.(null);
        }
      })
      .catch(() => {
        if (!alive || run !== emitRun) return;
        dataUrl.set("");
        props.onChange?.(null);
      });
  };

  const finishStroke = () => {
    if (!activeDrawing) return;
    activeDrawing = false;
    emitChange();
  };

  const handleUndo = () => {
    if (locked()) return;
    const all = strokes();
    if (all.length === 0) return;
    activeDrawing = false;
    const next = all.slice(0, -1);
    strokes.set(next);
    emitChange(next);
  };

  const handleClear = () => {
    if (locked()) return;
    if (strokes().length === 0) return;
    activeDrawing = false;
    strokes.set([]);
    emitChange([]);
  };

  const actionDisabled = () => locked() || !signed();

  const renderAction = (
    kind: "undo" | "clear",
    label: string,
    text: string,
    onPress: () => void
  ): JSX.Element => {
    const isDisabled = actionDisabled();
    const hovered = hoveredAction() === kind && !isDisabled;
    return (
      <Button
        testID={base(kind)}
        disabled={isDisabled}
        accessibilityLabel={label}
        hitSlop={look.actionHitSlop()}
        onPress={onPress}
        onMouseEnter={() => hoveredAction.set(kind)}
        onMouseLeave={() => {
          if (hoveredAction() === kind) hoveredAction.set(null);
        }}
        style={look.actionStyle(isDisabled)}
        hoverStyle={look.actionHoverStyle(isDisabled)}
        activeStyle={look.actionActiveStyle(isDisabled)}
        focusVisibleStyle={look.actionFocusVisibleStyle()}
        disabledStyle={look.actionDisabledStyle()}
      >
        <View style={look.actionContentStyle()}>
          <ActionGlyph
            testID={base(`${kind}-glyph`)}
            kind={kind === "undo" ? "undo" : "eraser"}
            size={look.actionGlyphSize()}
            tint={look.actionGlyphTint(hovered)}
          />
          <Text testID={base(`${kind}-text`)} style={look.actionLabelStyle(hovered, isDisabled)}>
            {text}
          </Text>
        </View>
      </Button>
    );
  };

  return (
    <View testID={base("wrap")} style={look.outerStyle()}>
      <View
        testID={props.testID}
        nativeID={resolvedId()}
        class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
        style={look.rootStyle()}
        hoverStyle={look.hoverStyle()}
      >
        <View testID={base("stage")} style={look.stageStyle()}>
          <If when={look.showBaseline()}>
            <View
              testID={base("baseline")}
              style={look.baselineStyle()}
              accessible={false}
              focusable={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            />
          </If>
          <If when={!signed()}>
            <View
              testID={base("guide")}
              style={look.guideWrapStyle()}
              accessible={false}
              focusable={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Text testID={base("placeholder")} style={look.guideStyle()}>
                {resolveSignaturePadPlaceholder(locale(), props.placeholder)}
              </Text>
            </View>
          </If>
          <Canvas
            testID={base("canvas")}
            role="image"
            accessibilityLabel={canvasLabel()}
            accessibilityDescription={describedBy()}
            style={look.canvasStyle()}
            onLayout={(e) => {
              const w = e.bounds.size.width;
              const h = e.bounds.size.height;
              if (Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0) {
                const prev = layout();
                if (prev.width !== w || prev.height !== h) layout.set({ width: w, height: h });
              }
            }}
            onStartShouldSetResponder={() => !locked()}
            onResponderGrant={(e: GestureResponderEvent) => {
              if (locked()) return false;
              startStroke(pointFromEvent(e));
              return true;
            }}
            onResponderMove={(e: GestureResponderEvent) => {
              if (locked()) return;
              extendStroke(pointFromEvent(e));
            }}
            onResponderRelease={finishStroke}
            onResponderTerminate={finishStroke}
            onResponderTerminationRequest={() => false}
            draw={(cx: CanvasRenderingContext2D, size: { width: number; height: number }) => {
              drawSignaturePadStrokes(cx, strokes(), size.width, size.height, strokeWidth(), look.inkColor());
            }}
          />
        </View>
        <View testID={base("footer")} style={look.footerStyle()}>
          <View testID={base("status")} style={look.statusWrapStyle()}>
            <If when={signed()}>
              {() => (
                <>
                  <View
                    style={look.statusIconStyle()}
                    accessible={false}
                    focusable={false}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                  >
                    <ToneIcon
                      testID={base("status-icon")}
                      name="check"
                      size={13}
                      strokeWidth={TONE_ICON_STROKE}
                      absoluteStrokeWidth
                      tint={look.statusIconTint()}
                    />
                  </View>
                  <Text testID={base("status-text")} style={look.statusTextStyle()}>
                    {resolveSignaturePadStatus(locale(), strokeCount())}
                  </Text>
                </>
              )}
            </If>
            <If when={!signed() && showHint()}>
              {() => (
                <Text testID={base("hint")} style={look.hintStyle()}>
                  {resolveSignaturePadHint(locale())}
                </Text>
              )}
            </If>
          </View>
          <View testID={base("actions")} style={look.actionsStyle()}>
            {renderAction(
              "undo",
              resolveSignaturePadUndoLabel(locale()),
              resolveSignaturePadUndoText(locale()),
              handleUndo
            )}
            {renderAction(
              "clear",
              resolveSignaturePadClearLabel(locale()),
              resolveSignaturePadClearText(locale()),
              handleClear
            )}
          </View>
        </View>
      </View>
      <ToneCollapse testID={base("error-collapse")} open={showInlineError()} unmountOnExit>
        <View testID={base("error")} role="alert" style={look.errorRowStyle()}>
          <ToneIcon
            name="circle-alert"
            size={12}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.errorIconTint()}
          />
          <Text testID={base("error-text")} style={look.errorTextStyle()}>
            {errorMessage() ?? lastError()}
          </Text>
        </View>
      </ToneCollapse>
    </View>
  );
}

export type SignaturePadProps = ToneSignaturePadProps;
export const SignaturePad = ToneSignaturePad;
export default ToneSignaturePad;
