/**
 * ToneAgentPlanCard — Tone UI's agent task checklist on NSH Views,
 * `nsh/base` Button, ToneIcon, ToneSpinner, ToneButton, ToneInput and
 * `signal` (bucket B).
 *
 * A 22pt-radius `surface` panel (1pt `tone-border`) with a hairline progress
 * header (`layers` glyph, `Execution Plan` / `执行计划` title, mono `done /
 * total` count and a `tone-primary` progress fill) over a checklist body:
 * status rows show a done check / running spinner / pending ring, a title
 * (struck and faint when done or skipped), an optional 13pt "Running" label
 * and a muted detail; pressing a row calls `onToggleStep`. Editable plans add
 * a hover-revealed trash button (`onRemoveStep`) and an add-step row with a
 * `ToneInput` (Enter or Add button calls `onAddStep` with the trimmed title).
 *
 * NSH deviations are documented in `docs-site/src/content/api/agent-plan-card.*.md`:
 * row enter/exit motion is instant (no `AnimatePresence` / layout animation),
 * the running shimmer gradient label is a static muted 13pt label, the done
 * check path is `ToneIcon` `check` 10pt/2pt and the running spinner is
 * `ToneSpinner` 12pt `accent`, the progress fill animates `scaleX` over the
 * surface duration, and `className` / `class` / `testID` / `style` are NSH
 * additions.
 */
import { locale as nshLocale, signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import {
  agentPlanCardLook,
  formatAgentPlanProgress,
  resolveAgentPlanCardCopy,
  resolveAgentPlanCardTitle,
  resolveAgentPlanProgress,
  resolveAgentPlanStepLabel,
  type ToneAgentPlanStep,
  type TonePlanStepStatus,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { ToneButton } from "./button";
import { ToneInput } from "./input";
import { ToneSpinner } from "./spinner";

export {
  AGENT_PLAN_ADD_GAP,
  AGENT_PLAN_ADD_PAD_X,
  AGENT_PLAN_ADD_PAD_Y,
  AGENT_PLAN_BODY_PAD,
  AGENT_PLAN_CHECK_SIZE,
  AGENT_PLAN_DETAIL_GAP,
  AGENT_PLAN_HEADER_GAP,
  AGENT_PLAN_HEADER_LEFT_GAP,
  AGENT_PLAN_HEADER_PAD_X,
  AGENT_PLAN_HEADER_PAD_Y,
  AGENT_PLAN_HEADER_ROW_GAP,
  AGENT_PLAN_ICON_SIZE,
  AGENT_PLAN_INDICATOR_GAP,
  AGENT_PLAN_INDICATOR_MARGIN_TOP,
  AGENT_PLAN_INDICATOR_SIZE,
  AGENT_PLAN_PLUS_SIZE,
  AGENT_PLAN_PROGRESS_HEIGHT,
  AGENT_PLAN_REMOVE_ICON_SIZE,
  AGENT_PLAN_REMOVE_PAD,
  AGENT_PLAN_REMOVE_TOUCH_OPACITY,
  AGENT_PLAN_SPINNER_SIZE,
  AGENT_PLAN_STEP_GAP,
  AGENT_PLAN_STEP_PAD_X,
  AGENT_PLAN_STEP_PAD_Y,
  AGENT_PLAN_TITLE_GAP,
  agentPlanCardLook,
  agentPlanDoneCount,
  resolveAgentPlanCardCopy,
  formatAgentPlanProgress,
  isAgentPlanStepStruck,
  resolveAgentPlanCardTitle,
  resolveAgentPlanProgress,
  resolveAgentPlanStepLabel,
  resolveAgentPlanStepStatusLabel,
} from "../looks";
export type {
  AgentPlanCardLookOptions,
  ToneAgentPlanCardCopy,
  ToneAgentPlanStep,
  TonePlanStepStatus,
} from "../looks";

export interface ToneAgentPlanCardProps {
  /** Header title; defaults to `Execution Plan` / `执行计划`. */
  title?: string;
  /** Plan steps in display order. */
  steps: ReadonlyArray<ToneAgentPlanStep>;
  /** Called with the step id when a step row toggle is pressed. */
  onToggleStep?: (id: string) => void;
  /** When `editable`, renders the add-step row and receives the trimmed title. */
  onAddStep?: (title: string) => void;
  /** When `editable`, reveals the trailing trash button and receives the removed id. */
  onRemoveStep?: (id: string) => void;
  /** Show add-row (with `onAddStep`) and remove buttons (with `onRemoveStep`). */
  editable?: boolean;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Extra classes for the root panel. */
  className?: string;
  /** Extra classes for the root panel (alias of `className`). */
  class?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style merged over the panel. */
  style?: ViewStyle;
}

/**
 * ToneAgentPlanCard: collapsible-free execution plan checklist with hairline
 * progress, status rows and optional editable add / remove controls.
 */
export function ToneAgentPlanCard(props: ToneAgentPlanCardProps): JSX.Element {
  const draft = signal("");
  const hoveredStep = signal<string | null>(null);
  const hoveredRemove = signal<string | null>(null);
  const look = agentPlanCardLook({ style: () => props.style });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");

  const copy = () => resolveAgentPlanCardCopy(resolvedLocale());
  const progress = () => resolveAgentPlanProgress(props.steps);

  const submitNewStep = (raw?: string) => {
    const candidate = (raw ?? draft()).trim();
    if (!candidate || !props.onAddStep) return;
    props.onAddStep(candidate);
    draft.set("");
  };

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View testID={base("header")} style={look.headerStyle}>
        <View testID={base("header-row")} style={look.headerRowStyle}>
          <View testID={base("header-left")} style={look.headerLeftStyle}>
            <View
              testID={base("icon")}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={look.layersIconWrapStyle}
            >
              <ToneIcon
                name="layers"
                size={14}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={look.layersIconTint}
              />
            </View>
            <Text testID={base("title")} style={look.titleStyle}>
              {resolveAgentPlanCardTitle(props.title, resolvedLocale())}
            </Text>
          </View>
          <Text testID={base("progress")} style={look.countStyle}>
            {formatAgentPlanProgress(progress().done, progress().total)}
          </Text>
        </View>
        <View
          testID={base("progress-track")}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.trackStyle}
        >
          <View testID={base("progress-fill")} style={look.fillStyle(progress().pct)} />
        </View>
      </View>

      <View testID={base("body")} style={look.bodyStyle}>
        {props.steps.map((step) => {
          const status: TonePlanStepStatus = step.status;
          const running = status === "in_progress";
          const done = status === "done";
          const hovered = hoveredStep() === step.id;
          const removeHovered = hoveredRemove() === step.id;
          return (
            <View
              testID={base(`step-${step.id}`)}
              style={look.stepRowStyle(status, hovered)}
              hoverStyle={look.stepHoverStyle}
              onMouseEnter={() => hoveredStep.set(step.id)}
              onMouseLeave={() => {
                if (hoveredStep() === step.id) hoveredStep.set(null);
              }}
            >
              <Button
                testID={base(`step-${step.id}-toggle`)}
                accessibilityLabel={resolveAgentPlanStepLabel(step, resolvedLocale())}
                style={look.stepToggleStyle}
                focusVisibleStyle={look.stepToggleFocusVisibleStyle}
                onPress={() => props.onToggleStep?.(step.id)}
              >
                <View
                  testID={base(`step-${step.id}-indicator`)}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={look.indicatorWrapStyle(status)}
                >
                  {done ? (
                    <ToneIcon
                      name="check"
                      size={10}
                      strokeWidth={2}
                      absoluteStrokeWidth
                      tint={look.indicatorCheckTint}
                    />
                  ) : running ? (
                    <ToneSpinner
                      testID={base(`step-${step.id}-spinner`)}
                      size={12}
                      tone="accent"
                      style={look.spinnerStyle}
                    />
                  ) : null}
                </View>
                <View testID={base(`step-${step.id}-text`)} style={look.stepTextWrapStyle}>
                  <View testID={base(`step-${step.id}-title-row`)} style={look.stepTitleRowStyle}>
                    <Text testID={base(`step-${step.id}-title`)} style={look.stepTitleStyle(status)}>
                      {step.title}
                    </Text>
                    {running ? (
                      <Text testID={base(`step-${step.id}-running`)} style={look.runningLabelStyle}>
                        {copy().running}
                      </Text>
                    ) : null}
                  </View>
                  {step.detail ? (
                    <Text testID={base(`step-${step.id}-detail`)} style={look.stepDetailStyle}>
                      {step.detail}
                    </Text>
                  ) : null}
                </View>
              </Button>
              {props.editable && props.onRemoveStep ? (
                <Button
                  testID={base(`step-${step.id}-remove`)}
                  accessibilityLabel={copy().removeStep}
                  hitSlop={look.removeHitSlop}
                  style={look.removeButtonStyle(hovered || removeHovered, removeHovered)}
                  hoverStyle={look.removeButtonHoverStyle}
                  focusVisibleStyle={look.removeButtonFocusVisibleStyle}
                  onMouseEnter={() => hoveredRemove.set(step.id)}
                  onMouseLeave={() => {
                    if (hoveredRemove() === step.id) hoveredRemove.set(null);
                  }}
                  onPress={() => props.onRemoveStep?.(step.id)}
                >
                  <ToneIcon
                    name="trash"
                    size={12}
                    strokeWidth={TONE_ICON_STROKE}
                    absoluteStrokeWidth
                    tint={look.removeIconTint(removeHovered)}
                  />
                </Button>
              ) : null}
            </View>
          );
        })}
      </View>

      {props.editable && props.onAddStep ? (
        <View testID={base("add-row")} style={look.addRowStyle}>
          <ToneInput
            testID={base("input")}
            value={draft()}
            placeholder={copy().addPlaceholder}
            accessibilityLabel={copy().addPlaceholder}
            onChange={(e) => draft.set(e.value)}
            onSubmit={(e) => submitNewStep(e.text)}
            wrapperStyle={look.addInputWrapperStyle}
          />
          <ToneButton
            testID={base("add")}
            variant="secondary"
            size="sm"
            icon="plus"
            label={copy().add}
            disabled={!draft().trim()}
            onPress={() => submitNewStep()}
          />
        </View>
      ) : null}
    </View>
  );
}

export const AgentPlanCard = ToneAgentPlanCard;
export type AgentPlanCardProps = ToneAgentPlanCardProps;
export default ToneAgentPlanCard;
