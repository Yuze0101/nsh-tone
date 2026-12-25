/**
 * ToneCallout — Tone UI's knowledge-base callout on NSH Views, Text and
 * `nsh/base` Collapsible + Button.
 *
 * Shares Alert's calm paper with `calloutLook`: 1pt edge (destructive danger
 * edge), 16pt continuous corners, subtle fill, 14/10pt padding. Tones
 * (`neutral`/`info`/`success`/`warning`/`destructive`/`danger` alias/`ai`)
 * pick a 15pt tone-tinted glyph and a default localized heading
 * (`Note`/`Info`/`Tip`/`Warning`/`Critical`/`AI Note`; 备注/信息/提示/警告/严重/
 * 智能建议). `title={null}` drops the heading row and lays out a single
 * top-aligned icon + body + trailing row. With a heading, the body sits under
 * the title with a 6pt inset; `collapsible` turns the title into an expanded
 * button with a rotating chevron over a spring-revealed body; `cite` renders
 * an upright muted attribution under the body; `dismissible` adds a 28×28
 * ghost close button and collapses the whole callout on dismiss.
 */
import {
  signal,
  Text,
  View,
  locale as nshLocale,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button, Collapsible } from "nsh/base";
import {
  calloutLook,
  read,
  type Live,
  type ToneCalloutTone,
  type ToneCalloutVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";

export type { ToneCalloutTone, ToneCalloutVariant };
export type ToneCalloutRole = "alert" | "status" | "none";

export interface ToneCalloutProps {
  /** Semantic tone (default `"neutral"`); `"danger"` aliases `"destructive"`. */
  tone?: ToneCalloutTone;
  /** Alias for `tone` accepting the same canonical semantics (used when `tone` is omitted). */
  variant?: ToneCalloutVariant;
  /** Heading text/JSX; defaults to the localized tone label; `null` hides the heading row. */
  title?: string | JSX.Element | null;
  /** Leading glyph: a bundled Lucide name (15pt, tone-tinted) or custom JSX. */
  icon?: ToneIconName | JSX.Element;
  /** Trailing action on the header row (or the untitled row). */
  action?: JSX.Element;
  /** Optional citation attribution rendered beneath the body as `— cite`. */
  cite?: string | JSX.Element;
  /** Body copy: a string (Tone 14pt secondary style) or JSX rendered as given. */
  children?: string | JSX.Element;
  /** Allow collapsing the body through the heading trigger (title layouts only). */
  collapsible?: boolean;
  /** Controlled open state when `collapsible` is true. */
  open?: boolean;
  /** Initially open while `open` is not set (default `true`). */
  defaultOpen?: boolean;
  /** Collapsible open state asked to change. */
  onOpenChange?: (open: boolean) => void;
  /** Show the ghost close button and collapse the whole callout on dismiss. */
  dismissible?: boolean;
  /** The dismiss button was pressed. */
  onDismiss?: () => void;
  /** Override the accessibility role (`alert`, `status`, or `none`); defaults to alert for destructive. */
  role?: ToneCalloutRole;
  /** Copy locale; defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Accessible name for the callout. */
  accessibilityLabel?: string | null;
  /** Extra style on the callout surface (over the look's). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Root id; glyph `${testID}-icon`, title `-title`, trigger `-trigger` (`-chevron`), trailing `-trailing`, dismiss `-dismiss`, body wrapper `-body-wrap`, body `-body`, citation `-cite`. */
  testID?: string;
}

const TONE_ICONS: Record<Exclude<ToneCalloutTone, "danger">, ToneIconName> = {
  neutral: "info",
  info: "info",
  success: "circle-check",
  warning: "triangle-alert",
  destructive: "circle-alert",
  ai: "cpu",
};

const LABELS: Record<Exclude<ToneCalloutTone, "danger">, { zh: string; en: string }> = {
  neutral: { zh: "备注", en: "Note" },
  info: { zh: "信息", en: "Info" },
  success: { zh: "提示", en: "Tip" },
  warning: { zh: "警告", en: "Warning" },
  destructive: { zh: "严重", en: "Critical" },
  ai: { zh: "智能建议", en: "AI Note" },
};

function resolveTone(tone: ToneCalloutTone | undefined): Exclude<ToneCalloutTone, "danger"> {
  if (tone === "danger") return "destructive";
  return tone ?? "neutral";
}

export function ToneCallout(props: ToneCalloutProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().toLowerCase().startsWith("zh");

  const look = calloutLook({
    tone: () => props.tone ?? props.variant,
    style: props.style,
  });

  const internalOpen = signal(props.defaultOpen ?? true);
  const isOpen = () => (props.open !== undefined ? props.open : internalOpen());
  const dismissed = signal(false);

  const toggleOpen = () => {
    if (!props.collapsible) return;
    const next = !isOpen();
    if (props.open === undefined) internalOpen.set(next);
    props.onOpenChange?.(next);
  };

  const handleDismiss = () => {
    dismissed.set(true);
    props.onDismiss?.();
  };

  const resolvedTone = () => resolveTone(props.tone ?? props.variant);
  const resolvedRole = (): ToneCalloutRole | undefined =>
    props.role ?? (resolvedTone() === "destructive" ? "alert" : undefined);
  const resolvedTitle = (): string | JSX.Element | null => {
    if (props.title === null) return null;
    if (props.title !== undefined) return props.title;
    const label = LABELS[resolvedTone()];
    return isZh() ? label.zh : label.en;
  };

  const renderIcon = () => {
    if (props.icon === undefined) {
      return (
        <ToneIcon
          name={TONE_ICONS[resolvedTone()]}
          size={look.iconSize}
          strokeWidth={1.5}
          absoluteStrokeWidth
          tint={look.iconTint(props.tone ?? props.variant)}
        />
      );
    }
    if (typeof props.icon === "string") {
      return (
        <ToneIcon
          name={props.icon as ToneIconName}
          size={look.iconSize}
          strokeWidth={1.5}
          absoluteStrokeWidth
          tint={look.iconTint(props.tone ?? props.variant)}
        />
      );
    }
    return props.icon;
  };

  const renderTitle = () => {
    const title = resolvedTitle();
    if (typeof title === "string") {
      return (
        <Text testID={base("title")} style={look.titleStyle(props.tone ?? props.variant)}>
          {title}
        </Text>
      );
    }
    return (
      <View testID={base("title")} style={look.titleWrapStyle}>
        {title}
      </View>
    );
  };

  const renderBody = () => {
    if (typeof props.children === "string") {
      return (
        <Text testID={base("body")} style={look.bodyTextStyle}>
          {props.children}
        </Text>
      );
    }
    return <View testID={base("body")}>{props.children}</View>;
  };

  const renderCite = () => {
    if (props.cite === undefined || props.cite === null || props.cite === "") return null;
    if (typeof props.cite === "string") {
      return (
        <Text testID={base("cite")} style={look.citeStyle}>
          {`— ${props.cite}`}
        </Text>
      );
    }
    return (
      <View testID={base("cite")} style={look.citeRowStyle}>
        <Text style={look.citeDashStyle}>—</Text>
        {props.cite}
      </View>
    );
  };

  const renderDismiss = () =>
    props.dismissible ? (
      <ToneButton
        testID={base("dismiss")}
        variant="ghost"
        size="icon-sm"
        icon="x"
        accessibilityLabel={isZh() ? "关闭标注" : "Dismiss callout"}
        onPress={handleDismiss}
      />
    ) : null;

  const renderTrailing = () =>
    props.action !== undefined || props.dismissible ? (
      <View testID={base("trailing")} style={look.trailingStyle}>
        {props.action}
        {renderDismiss()}
      </View>
    ) : null;

  const renderIconBox = (withTitle: boolean) => (
    <View
      testID={base("icon")}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={look.iconWrapStyle(withTitle)}
    >
      {renderIcon()}
    </View>
  );

  const renderBodyWrap = () => (
    <View testID={base("body-wrap")} style={look.bodyWrapStyle}>
      {renderBody()}
      {renderCite()}
    </View>
  );

  const renderTrigger = () => (
    <Button
      testID={base("trigger")}
      expanded={isOpen()}
      style={look.triggerStyle}
      focusVisibleStyle={look.triggerFocusVisibleStyle}
      onPress={toggleOpen}
    >
      {renderTitle()}
      <View testID={base("chevron")} style={look.chevronWrapStyle(isOpen())}>
        <ToneIcon name="chevron-down" size={look.chevronSize} tint={look.chevronTint} />
      </View>
    </Button>
  );

  const renderCallout = () => {
    const title = resolvedTitle();
    const hasTitle = title !== null;
    const hasBody = props.children !== undefined && props.children !== null;
    const showTrailing = props.action !== undefined || !!props.dismissible;
    const bodyContent = renderBodyWrap();
    return (
      <View
        testID={props.testID}
        role={resolvedRole()}
        accessibilityLabel={props.accessibilityLabel ?? undefined}
        class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
        style={look.surfaceStyle}
      >
        {hasTitle ? (
          <View style={look.headerRowStyle}>
            <View style={look.headerIconColStyle}>{renderIconBox(true)}</View>
            <View style={look.columnStyle}>
              <View style={look.titleRowStyle}>
                {props.collapsible ? renderTrigger() : renderTitle()}
                {showTrailing ? renderTrailing() : null}
              </View>
              {hasBody ? (
                props.collapsible ? (
                  <Collapsible open={isOpen()} reveal content={bodyContent}>
                    <></>
                  </Collapsible>
                ) : (
                  bodyContent
                )
              ) : null}
            </View>
          </View>
        ) : (
          <View style={look.noTitleRowStyle}>
            {renderIconBox(false)}
            <View testID={base("body-wrap")} style={look.noTitleBodyStyle}>
              {renderBody()}
              {renderCite()}
            </View>
            {showTrailing ? renderTrailing() : null}
          </View>
        )}
      </View>
    );
  };

  const renderRoot = () => {
    const callout = renderCallout();
    if (!props.dismissible) return callout;
    return (
      <Collapsible open={!dismissed()} reveal content={callout}>
        <></>
      </Collapsible>
    );
  };

  return <>{renderRoot()}</>;
}

export const Callout = ToneCallout;
export type CalloutTone = ToneCalloutTone;
export type CalloutVariant = ToneCalloutVariant;
export type CalloutProps = ToneCalloutProps;
export default ToneCallout;
