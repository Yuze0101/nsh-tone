/**
 * ToneStepper — Tone UI's multi-step workflow stepper on NSH Views + Text.
 *
 * Horizontal rows live in a hidden-scrollbar `Scroll` with 1.5pt connector
 * rails between steps; vertical rows stack with an absolute rail at the start.
 * Steps resolve `done` / `active` / `pending` from `currentIndex` unless the
 * step sets an explicit `status` (`error` included). Each step is a base
 * `Button`: clickable when `onStepClick` is given and the step is not
 * disabled, otherwise disabled; the active step carries
 * `accessibilityState.current = "step"` and accessible labels read the
 * status word or index plus label and meta ("Completed Repository GitHub",
 * "2 Build Vite 8", "Error Deploy Workers"). The active badge shows the step
 * number, done shows a check, error an alert icon.
 */
import { signal, Scroll, Text, View, locale as nshLocale, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import {
  read,
  stepperLook,
  toneColor,
  type Live,
  type StepperStepState,
  type ToneStepperOrientation,
  type ToneStepperStepStatus,
} from "../looks";
import { ToneIcon } from "../icons";

export interface ToneStepperStep {
  /** Stable step id (used in test ids). */
  id: string;
  label: string;
  /** Trailing meta note beside the label (e.g. `"GitHub"`). */
  meta?: string;
  /** Supporting copy under the label; a string gets body styling, JSX renders as given. */
  description?: string | JSX.Element;
  /** Explicit status overriding the `currentIndex` derivation. */
  status?: ToneStepperStepStatus;
  /** Dims to 45% and refuses presses. */
  disabled?: boolean;
}

export interface ToneStepperProps {
  steps: ReadonlyArray<ToneStepperStep>;
  /** 0-based active step used when a step has no explicit `status` (reactive). */
  currentIndex: number;
  /** Horizontal scrolling row (default) or vertical stack. */
  orientation?: Live<ToneStepperOrientation | undefined>;
  /** When set, steps are clickable and report their index (disabled steps refuse). */
  onStepClick?: (index: number) => void;
  /** Accessible name of the steps list (default `"Steps"` / `"步骤进度"`). */
  ariaLabel?: string;
  /** NSH alias of `ariaLabel`. */
  accessibilityLabel?: string | null;
  /** Copy and direction locale; defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Extra style on the root list (over the look's). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Root id; steps `${testID}-step-${id}`, badge `-badge`, index `-badge-index`, icon `-badge-icon`, label `-label`, meta `-meta`, description `-desc`, connectors `${testID}-connector-${index}` / `-fill`, wrappers `-item-${index}`. */
  testID?: string;
}

function resolveStatus(step: ToneStepperStep, index: number, currentIndex: number): ToneStepperStepStatus {
  if (step.status) return step.status;
  if (index < currentIndex) return "done";
  if (index === currentIndex) return "active";
  return "pending";
}

function stepAccessibleLabel(
  status: ToneStepperStepStatus,
  index: number,
  step: ToneStepperStep,
  isZh: boolean
): string {
  const prefix =
    status === "done"
      ? isZh
        ? "已完成"
        : "Completed"
      : status === "error"
        ? isZh
          ? "出错"
          : "Error"
        : String(index + 1);
  const description = typeof step.description === "string" ? step.description : undefined;
  return [prefix, step.label, step.meta, description].filter(Boolean).join(" ");
}

/** One step button with local hover state so its label can rise to ink. */
function StepperStepButton(props: {
  step: ToneStepperStep;
  index: number;
  status: ToneStepperStepStatus;
  clickable: boolean;
  look: ReturnType<typeof stepperLook>;
  id: (suffix: string) => string | undefined;
  accessibilityLabel: string;
  onPress?: () => void;
}) {
  const hovered = signal(false);
  const state = (): StepperStepState => ({
    status: props.status,
    disabled: !!props.step.disabled,
    clickable: props.clickable,
    hovered: hovered(),
  });
  const stepId = props.id("step-" + props.step.id);
  return (
    <Button
      testID={stepId}
      disabled={!props.clickable}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ current: props.status === "active" ? "step" : undefined, disabled: !props.clickable }}
      hitSlop={props.clickable ? props.look.hitSlop : undefined}
      style={props.look.stepStyle(state())}
      focusVisibleStyle={props.look.stepFocusVisibleStyle}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={() => {
        if (props.clickable) props.onPress?.();
      }}
    >
      <View
        testID={stepId ? `${stepId}-badge` : undefined}
        accessible={false}
        accessibilityElementsHidden
        style={props.look.badgeStyle(props.status)}
      >
        {props.status === "done" ? (
          <ToneIcon
            testID={stepId ? `${stepId}-badge-icon` : undefined}
            name="check"
            size={props.look.badgeIconSize}
            strokeWidth={1.75}
            tint={props.look.badgeIconTint(props.status)}
          />
        ) : props.status === "error" ? (
          <ToneIcon
            testID={stepId ? `${stepId}-badge-icon` : undefined}
            name="circle-alert"
            size={props.look.badgeIconSize}
            tint={props.look.badgeIconTint(props.status)}
          />
        ) : (
          <Text testID={stepId ? `${stepId}-badge-index` : undefined} style={props.look.badgeTextStyle(props.status)}>
            {String(props.index + 1)}
          </Text>
        )}
      </View>
      <View style={props.look.textColumnStyle()}>
        <View style={props.look.headerStyle()}>
          <Text testID={stepId ? `${stepId}-label` : undefined} style={props.look.labelStyle(state())}>
            {props.step.label}
          </Text>
          {props.step.meta !== undefined ? (
            <Text testID={stepId ? `${stepId}-meta` : undefined} style={props.look.metaStyle}>
              {props.step.meta}
            </Text>
          ) : null}
        </View>
        {props.step.description !== undefined ? (
          <View testID={stepId ? `${stepId}-desc` : undefined} style={props.look.descriptionWrapStyle()}>
            {typeof props.step.description === "string" ? (
              <Text style={props.look.descriptionTextStyle}>{props.step.description}</Text>
            ) : (
              props.step.description
            )}
          </View>
        ) : null}
      </View>
    </Button>
  );
}

export function ToneStepper(props: ToneStepperProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().toLowerCase().startsWith("zh");
  const listLabel = () =>
    props.ariaLabel ?? props.accessibilityLabel ?? (isZh() ? "步骤进度" : "Steps");

  const look = stepperLook({
    orientation: props.orientation,
    style: props.style,
  });

  const renderRows = () => {
    const steps = props.steps ?? [];
    const current = props.currentIndex;
    return steps.map((step, idx) => {
      const status = resolveStatus(step, idx, current);
      const isLast = idx === steps.length - 1;
      const clickable = props.onStepClick !== undefined && !step.disabled;
      const stepButton = (
        <StepperStepButton
          step={step}
          index={idx}
          status={status}
          clickable={clickable}
          look={look}
          id={base}
          accessibilityLabel={stepAccessibleLabel(status, idx, step, isZh())}
          onPress={() => props.onStepClick?.(idx)}
        />
      );
      const connector =
        !isLast ? (
          <View testID={base(`connector-${idx}`)} style={look.connectorTrackStyle()}>
            <View testID={base(`connector-${idx}-fill`)} style={look.connectorFillStyle(status)} />
          </View>
        ) : null;
      return (
        <View testID={base(`item-${idx}`)} style={look.itemWrapStyle(isLast)}>
          {look.orientation === "vertical" ? connector : null}
          {stepButton}
          {look.orientation === "horizontal" ? connector : null}
        </View>
      );
    });
  };

  if (look.orientation === "vertical") {
    return (
      <View
        testID={props.testID}
        role="list"
        accessibilityLabel={listLabel()}
        class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
        style={look.rootStyle}
      >
        {renderRows()}
      </View>
    );
  }
  return (
    <Scroll
      testID={props.testID}
      horizontal
      scrollbar={false}
      bounces={false}
      role="list"
      accessibilityLabel={listLabel()}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View testID={base("row")} style={look.rowStyle}>{renderRows()}</View>
    </Scroll>
  );
}

export const Stepper = ToneStepper;
export type StepperStep = ToneStepperStep;
export type StepperProps = ToneStepperProps;
export type { ToneStepperOrientation, ToneStepperStepStatus, StepperStepState };
export default ToneStepper;
