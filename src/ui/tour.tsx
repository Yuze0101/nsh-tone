/**
 * ToneTour — Tone UI's feature tour / spotlight coachmark on NSH.
 *
 * A modal `nsh/base` `Dialog` (`role="dialog"`, focus trap/return, Escape and
 * back cancel through `onCancel`) holds a full-window layer: a press-catching
 * scrim closes on press outside the card, four scrim slabs (or a full scrim
 * when the step has no target) dim everything except a rounded spotlight
 * cutout around the active step's target (padding 8pt, 1pt accent edge and
 * focus halo), and a floating glass card (`xl` 22pt radius, 16pt padding,
 * 12pt gap) shows the step counter, title, description, step dots and
 * Skip / Back / Next / Done controls. Steps target either a `ViewRef` (measured
 * asynchronously through `measure()`), a static rect in root points, or a
 * resolver function; placement follows Tone's right / left / bottom / top
 * algorithm with fallbacks, clamping to a 16pt gutter, and centers the card
 * when a step has no target. Left/Right arrow keys move between steps via
 * `nsh/keymap` while open.
 *
 * The overlay fades in over 220ms ease-out and out over 110ms on the exit
 * curve while the card springs from scale 0.96 / +6pt on the Tone snappy
 * spring (520/38/0.9) and exits to 0.97 / +4pt; reduced motion fades 120ms
 * without scale/travel and instant cuts. `lockScroll` / `inertBackground`
 * are accepted for Tone API parity (NSH's modal Dialog isolates the
 * background already).
 */
import {
  cleanup,
  createMotion,
  Easing,
  effect,
  keymap,
  signal,
  Text,
  untracked,
  View,
  windowSize,
  type JSX,
  type TextStyle,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Button, Dialog } from "nsh/base";
import {
  buttonGlyph,
  buttonLabel,
  clampTourStep,
  resolveTourCardWidth,
  resolveTourCopy,
  resolveTourCounter,
  resolveTourDialogLabel,
  resolveTourBox,
  resolveTourLayout,
  resolveTourStepLabel,
  resolveTourSpotlightRadius,
  TOUR_CARD_EXIT_SCALE,
  TOUR_CARD_EXIT_Y,
  TOUR_DOT_ACTIVE_WIDTH,
  TOUR_DOT_HEIGHT,
  TOUR_DOT_SIZE,
  TOUR_ESTIMATED_CARD_HEIGHT,
  TOUR_SPOTLIGHT_PADDING,
  tourLook,
  type ToneTourPlacement,
  type ToneTourRect,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneButton } from "./button";

export type { ToneTourPlacement, ToneTourRect };

export type ToneTourContent = string | JSX.Element;

/** A tour target: a static rect in root points, a `ViewRef` measured with `measure()`, or a resolver returning either. */
export type ToneTourTarget =
  | ToneTourRect
  | ViewRef
  | (() => ToneTourRect | ViewRef | null | undefined);

export interface ToneTourStep {
  id: string;
  /** Spotlight target; omit to center the card without a cutout. */
  target?: ToneTourTarget;
  title: ToneTourContent;
  description: ToneTourContent;
  /** Preferred side of the target (falls back when there is no room). */
  placement?: ToneTourPlacement;
}

export interface ToneTourProps {
  /** Controlled visibility. */
  open: boolean;
  /** Called with `false` when the user closes: scrim press, Escape/back, close, Skip, Done, or navigation close. */
  onOpenChange: (open: boolean) => void;
  steps: ReadonlyArray<ToneTourStep>;
  /** Controlled 0-based step index. */
  step?: number;
  /** Initial step index for uncontrolled usage (default 0). */
  defaultStep?: number;
  onStepChange?: (index: number) => void;
  /** Last step's Done button. */
  onFinish?: () => void;
  /** Skip button (shown before the last step when supplied). */
  onSkip?: () => void;
  /** Skip button label (localized `Skip` / `跳过` default). */
  skipLabel?: string;
  /** Header close button (default true). */
  showCloseButton?: boolean;
  /** Accepted for Tone parity; NSH's modal Dialog already locks background interaction. */
  lockScroll?: boolean;
  /** Accepted for Tone parity; NSH's modal Dialog already isolates the background. */
  inertBackground?: boolean;
  /** Padding around the target cutout in points (default 8). */
  spotlightPadding?: number;
  /** Copy locale (`zh*` → Chinese defaults, else English); defaults to NSH's locale. */
  locale?: string;
  className?: string;
  class?: string;
  /** Dialog test ID; suffixes `-root`, `-layer`, `-scrim`, `-scrim-slab-0..3`, `-spotlight`, `-card`, `-counter`, `-title`, `-description`, `-close`, `-footer`, `-dots`, `-dot-N`, `-dot-mark-N`, `-actions`, `-skip`, `-back`, `-back-icon`, `-back-text`, `-next`, `-next-icon`, `-next-text`. */
  testID?: string;
}

type TourPhase = "closed" | "open" | "closing";

type ResolvedTarget =
  | { kind: "rect"; rect: ToneTourRect }
  | { kind: "ref"; ref: ViewRef };

function isTourRect(value: unknown): value is ToneTourRect {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.x === "number" &&
    typeof r.y === "number" &&
    typeof r.width === "number" &&
    typeof r.height === "number"
  );
}

function isViewRef(value: unknown): value is ViewRef {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  return typeof r.measure === "function" && typeof r.focus === "function";
}

function resolveTourTarget(target: ToneTourTarget | undefined): ResolvedTarget | null {
  if (target === undefined || target === null) return null;
  const value = typeof target === "function" ? target() : target;
  if (!value) return null;
  if (isTourRect(value)) return { kind: "rect", rect: value };
  if (isViewRef(value)) return { kind: "ref", ref: value };
  return null;
}

const bezier = (points: readonly [number, number, number, number]) =>
  Easing.bezier(points[0], points[1], points[2], points[3]);

export function ToneTour(props: ToneTourProps) {
  const look = tourLook();
  const uncontrolledStep = signal(props.defaultStep ?? 0);
  const phase = signal<TourPhase>("closed");
  const box = signal<ToneTourRect | null>(null);
  const cardHeight = signal(TOUR_ESTIMATED_CARD_HEIGHT);
  const overlayMotion = createMotion();
  const cardMotion = createMotion();
  let alive = true;
  let animRun = 0;
  let measureRun = 0;
  let lastOpen = false;
  let closeRequested = false;

  const primaryLabel = buttonLabel("primary", { size: () => "sm" });
  const secondaryLabel = buttonLabel("secondary", { size: () => "sm" });
  const primaryGlyph = buttonGlyph("primary", { size: () => "sm" });
  const secondaryGlyph = buttonGlyph("secondary", { size: () => "sm" });

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const steps = () => props.steps ?? [];
  const totalSteps = () => steps().length;
  const activeIndex = () =>
    clampTourStep(props.step !== undefined ? props.step : uncontrolledStep(), totalSteps());
  const activeStep = () => steps()[activeIndex()];
  const locale = () => props.locale;
  const copy = () => resolveTourCopy(locale(), props.skipLabel);
  const mounted = () => phase() !== "closed";

  const setChannels = (opacity: number, scale: number, translateY: number) => {
    overlayMotion.opacity.set(opacity);
    overlayMotion.scale.set(1);
    overlayMotion.translateY.set(0);
    cardMotion.opacity.set(1);
    cardMotion.scale.set(scale);
    cardMotion.translateY.set(translateY);
  };

  const startEnter = () => {
    const run = ++animRun;
    const state = look.axis.motion.state();
    const wasMounted = untracked(() => phase() !== "closed");
    if (state.instant) {
      setChannels(1, 1, 0);
      untracked(() => phase.set("open"));
      return;
    }
    if (state.reduced) {
      if (!wasMounted) setChannels(0, 1, 0);
      untracked(() => phase.set("open"));
      overlayMotion.opacity.timing(1, {
        duration: look.motion.reducedMs,
        easing: bezier(look.motion.outEasingPoints),
      });
      cardMotion.opacity.set(1);
      cardMotion.scale.set(1);
      cardMotion.translateY.set(0);
      return;
    }
    if (!wasMounted) {
      setChannels(0, look.motion.enterScale, look.motion.enterY);
    }
    untracked(() => phase.set("open"));
    overlayMotion.opacity.timing(1, {
      duration: look.motion.enterMs,
      easing: bezier(look.motion.outEasingPoints),
    });
    cardMotion.opacity.set(1);
    const spring = look.motion.spring;
    Promise.all([
      cardMotion.scale.spring(1, spring),
      cardMotion.translateY.spring(0, spring),
    ]);
    if (run < 0) void run;
  };

  const startExit = () => {
    const run = ++animRun;
    const state = look.axis.motion.state();
    if (state.instant) {
      overlayMotion.stop();
      cardMotion.stop();
      untracked(() => phase.set("closed"));
      return;
    }
    untracked(() => phase.set("closing"));
    const finish = () => {
      if (!alive || run !== animRun) return;
      untracked(() => phase.set("closed"));
    };
    if (state.reduced) {
      overlayMotion.opacity
        .timing(0, {
          duration: look.motion.reducedMs,
          easing: bezier(look.motion.outEasingPoints),
        })
        .then(finish);
      return;
    }
    const easing = bezier(look.motion.exitEasingPoints);
    Promise.all([
      overlayMotion.opacity.timing(0, { duration: look.motion.exitMs, easing }),
      cardMotion.scale.timing(look.motion.exitScale, { duration: look.motion.exitMs, easing }),
      cardMotion.translateY.timing(look.motion.exitY, { duration: look.motion.exitMs, easing }),
    ]).then(finish);
  };

  effect(() => {
    const isOpen = !!props.open && steps().length > 0;
    untracked(() => {
      if (isOpen && !lastOpen) {
        lastOpen = true;
        closeRequested = false;
        startEnter();
      } else if (!isOpen && lastOpen) {
        lastOpen = false;
        startExit();
      }
    });
  });

  effect(() => {
    const isOpen = !!props.open;
    const step = activeStep();
    const win = windowSize();
    const padding = props.spotlightPadding ?? TOUR_SPOTLIGHT_PADDING;
    const run = ++measureRun;
    if (!isOpen || !step) return;
    const viewport = { width: win.width, height: win.height };
    const apply = (rect: ToneTourRect) => {
      if (!alive || run !== measureRun) return;
      box.set(resolveTourBox(rect, padding, viewport));
    };
    if (step.target === undefined) {
      box.set(null);
      return;
    }
    const resolved = resolveTourTarget(step.target);
    if (!resolved) {
      box.set(null);
      return;
    }
    if (resolved.kind === "rect") {
      apply(resolved.rect);
      return;
    }
    const targetRef = resolved.ref;
    try {
      targetRef.reveal({ animated: false });
    } catch {
      // A view outside a scroll view has nothing to reveal.
    }
    targetRef
      .measure()
      .then((measured) => {
        if (!alive || run !== measureRun) return;
        if (!measured) {
          box.set(null);
          return;
        }
        apply({
          x: measured.pagePosition.x,
          y: measured.pagePosition.y,
          width: measured.bounds.size.width,
          height: measured.bounds.size.height,
        });
      })
      .catch(() => {
        if (!alive || run !== measureRun) return;
        box.set(null);
      });
  });

  effect(() => {
    if (!props.open || steps().length === 0) return;
    const unbind = keymap.bind(
      {
        left: () => {
          if (untracked(() => phase()) !== "open") return;
          const idx = activeIndex();
          if (idx > 0) goStep(idx - 1);
        },
        right: () => {
          if (untracked(() => phase()) !== "open") return;
          const idx = activeIndex();
          if (idx < totalSteps() - 1) goStep(idx + 1);
        },
        escape: () => {
          if (untracked(() => phase()) === "closed") return;
          requestClose();
        },
      },
      { when: "always", overFocused: true }
    );
    cleanup(unbind);
  });

  cleanup(() => {
    alive = false;
    animRun += 1;
    measureRun += 1;
    overlayMotion.stop();
    cardMotion.stop();
  });

  const goStep = (next: number) => {
    const count = totalSteps();
    if (count === 0) return;
    const clamped = clampTourStep(next, count);
    if (props.step === undefined) uncontrolledStep.set(clamped);
    props.onStepChange?.(clamped);
  };

  const requestClose = () => {
    if (closeRequested) return;
    closeRequested = true;
    props.onOpenChange(false);
  };

  const handleNext = () => {
    if (activeIndex() >= totalSteps() - 1) {
      props.onFinish?.();
      requestClose();
    } else {
      goStep(activeIndex() + 1);
    }
  };

  const handleSkip = () => {
    props.onSkip?.();
    requestClose();
  };

  const isFirst = () => activeIndex() <= 0;
  const isLast = () => activeIndex() >= totalSteps() - 1;

  const cardLayout = () => {
    const win = windowSize();
    const cardWidth = resolveTourCardWidth(win.width);
    return resolveTourLayout({
      box: box(),
      viewport: { width: win.width, height: win.height },
      cardWidth,
      cardHeight: cardHeight(),
      placement: activeStep()?.placement,
    });
  };

  const dialogLabel = () => {
    const title = activeStep()?.title;
    return resolveTourDialogLabel(typeof title === "string" ? title : undefined, locale());
  };

  const renderContent = (
    content: ToneTourContent,
    style: TextStyle,
    testID: string | undefined
  ): JSX.Element =>
    typeof content === "string" ? (
      <Text testID={testID} style={style}>
        {content}
      </Text>
    ) : (
      <View testID={testID}>{content}</View>
    );

  const renderDots = () => (
    <View
      testID={base("dots")}
      role="group"
      accessibilityLabel={copy().stepsLabel}
      style={look.dotsStyle()}
    >
      {steps().map((_, idx) => (
        <Button
          testID={base(`dot-${idx}`)}
          accessibilityLabel={resolveTourStepLabel(idx, locale())}
          accessibilityState={idx === activeIndex() ? { current: "step" } : undefined}
          onPress={() => goStep(idx)}
          hitSlop={look.dotHitSlop(idx === activeIndex())}
          style={look.dotButtonStyle()}
          focusVisibleStyle={look.dotFocusStyle()}
        >
          <View
            testID={base(`dot-mark-${idx}`)}
            accessible={false}
            focusable={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.dotMarkStyle(idx === activeIndex())}
          />
        </Button>
      ))}
    </View>
  );

  return (
    <If when={mounted() && activeStep() !== undefined}>
      {() => (
        <Dialog
          testID={props.testID}
          open
          animation="none"
          role="dialog"
          accessibilityLabel={dialogLabel()}
          closeOnEscape={false}
          closeOnBackdropPress={false}
          closeOnSwipe={false}
          autoFocus
          onCancel={requestClose}
          onOpenChange={(e) => {
            if (!e.open) requestClose();
          }}
          style={{ flex: 1 }}
        >
          <View
            testID={base("root")}
            class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
            style={{ ...look.rootStyle(), ...overlayMotion.style } as ViewStyle}
          >
            <View testID={base("layer")} style={look.layerStyle()}>
              <View
                testID={base("scrim")}
                accessible={false}
                focusable={false}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                onPress={requestClose}
                style={look.catcherStyle(box() !== null)}
              />
              <If when={box() !== null}>
                {() => (
                  <>
                    {look.scrimSlabs(box()).map((slabStyle, index) => (
                      <View
                        testID={base(`scrim-slab-${index}`)}
                        accessible={false}
                        focusable={false}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                        style={slabStyle}
                      />
                    ))}
                    <View
                      testID={base("spotlight")}
                      accessible={false}
                      focusable={false}
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                      style={look.spotlightStyle(box())}
                    />
                  </>
                )}
              </If>
              <View
                testID={base("card")}
                onPress={() => {}}
                onLayout={(e) => {
                  const h = Math.ceil(e.bounds.size.height);
                  if (h > 0 && Math.abs(h - cardHeight()) > 0.5) cardHeight.set(h);
                }}
                style={{ ...look.cardStyle(cardLayout()), ...cardMotion.style } as ViewStyle}
              >
                <View style={look.headerStyle()}>
                  <View style={look.headingStyle()}>
                    <Text testID={base("counter")} style={look.counterStyle()}>
                      {resolveTourCounter(activeIndex(), totalSteps())}
                    </Text>
                    {renderContent(activeStep()!.title, look.titleStyle(), base("title"))}
                  </View>
                  <If when={props.showCloseButton ?? true}>
                    {() => (
                      <ToneButton
                        testID={base("close")}
                        variant="ghost"
                        size="icon-sm"
                        icon="x"
                        accessibilityLabel={copy().closeLabel}
                        onPress={requestClose}
                        style={look.closeStyle()}
                      />
                    )}
                  </If>
                </View>
                {renderContent(
                  activeStep()!.description,
                  look.descriptionStyle(),
                  base("description")
                )}
                <View testID={base("footer")} style={look.footerStyle()}>
                  {renderDots()}
                  <View testID={base("actions")} style={look.actionsStyle()}>
                    <If when={props.onSkip !== undefined && !isLast()}>
                      {() => (
                        <ToneButton
                          testID={base("skip")}
                          variant="ghost"
                          size="sm"
                          label={copy().skipLabel}
                          onPress={handleSkip}
                        />
                      )}
                    </If>
                    <If when={!isFirst()}>
                      {() => (
                        <ToneButton
                          testID={base("back")}
                          variant="secondary"
                          size="sm"
                          onPress={() => goStep(activeIndex() - 1)}
                        >
                          <View style={look.actionContentStyle()}>
                            <View style={{ transform: "rotate(180deg)" }}>
                              <ToneIcon
                                testID={base("back-icon")}
                                name="arrow-right"
                                size={13}
                                strokeWidth={1.5}
                                absoluteStrokeWidth
                                tint={secondaryGlyph.tint}
                              />
                            </View>
                            <Text testID={base("back-text")} style={secondaryLabel as TextStyle}>
                              {copy().backLabel}
                            </Text>
                          </View>
                        </ToneButton>
                      )}
                    </If>
                    <ToneButton
                      testID={base("next")}
                      variant="primary"
                      size="sm"
                      onPress={handleNext}
                    >
                      <View style={look.actionContentStyle()}>
                        <Text testID={base("next-text")} style={primaryLabel as TextStyle}>
                          {isLast() ? copy().doneLabel : copy().nextLabel}
                        </Text>
                        <If when={!isLast()}>
                          {() => (
                            <ToneIcon
                              testID={base("next-icon")}
                              name="arrow-right"
                              size={13}
                              strokeWidth={1.5}
                              absoluteStrokeWidth
                              tint={primaryGlyph.tint}
                            />
                          )}
                        </If>
                      </View>
                    </ToneButton>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </Dialog>
      )}
    </If>
  );
}

export type TourStep = ToneTourStep;
export type TourProps = ToneTourProps;
export const Tour = ToneTour;
export default ToneTour;
