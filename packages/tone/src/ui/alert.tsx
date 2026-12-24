/**
 * ToneAlert — Tone UI's inline notice surface on NSH Views + Text.
 *
 * Renders Tone's calm paper alert (see `alertLook`): a `tone-alert-surface`
 * with 16pt continuous corners, 14/10pt padding, 10pt gap glyph row (15pt
 * default icon per tone), 14pt/600 tracked title (ink; danger ink for
 * destructive), 14pt/400 secondary body, optional trailing action and ghost
 * dismiss button. Six tones (`destructive` canonical, `danger` alias) and
 * three variants (`default`, `outline`, `soft`). Default role is `alert` for
 * destructive and `status` for `live`; static notices omit a role because NSH
 * has no `note` role (`role` can force `alert` / `status` / `none`).
 * Dismissible or controlled alerts wrap the surface in `nsh/base`
 * `Collapsible` (`reveal`) so closing springs the height shut and unmounts.
 */
import {
  signal,
  Text,
  View,
  locale as nshLocale,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Collapsible } from "nsh/base";
import {
  alertLook,
  read,
  type Live,
  type ToneAlertTone,
  type ToneAlertVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";

export type { ToneAlertTone, ToneAlertVariant };
export type ToneAlertRole = "alert" | "status" | "none";

export interface ToneAlertProps {
  /** Semantic tone (default `"neutral"`); `"danger"` aliases `"destructive"`. */
  tone?: ToneAlertTone;
  /** `"default"` paper, `"outline"` transparent, or `"soft"` semantic tint. */
  variant?: ToneAlertVariant;
  /** Alert title: a string (Tone 14pt/600 style) or JSX rendered as given. */
  title?: string | JSX.Element;
  /** Leading glyph: a bundled Lucide name (15pt, tone-tinted) or custom JSX. */
  icon?: ToneIconName | JSX.Element;
  /** Body copy: a string (Tone 14pt secondary style) or JSX rendered as given. */
  children?: string | JSX.Element;
  /** Trailing action element beside the optional dismiss button. */
  action?: JSX.Element;
  /** Show the ghost dismiss button. */
  dismissible?: boolean;
  /** Controlled visibility when dismissible or when set; omit for internal state. */
  open?: boolean;
  /** Initially open while `open` is not set (default `true`). */
  defaultOpen?: boolean;
  /** Visibility changed to `false` (or controlled updates) via dismiss. */
  onOpenChange?: (open: boolean) => void;
  /** The dismiss button was pressed. */
  onDismiss?: () => void;
  /** Announce dynamically injected non-destructive alerts with `role="status"`. */
  live?: boolean;
  /** Override the accessibility role (`alert`, `status`, or `none`); defaults by tone/live. */
  role?: ToneAlertRole;
  /** Copy and direction locale; defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Accessible name for the alert region. */
  accessibilityLabel?: string | null;
  /** Extra style on the alert surface (over the look's). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Root id; glyph `${testID}-icon`, title `-title`, body `-body`, trailing `-trailing`, dismiss `-dismiss`. */
  testID?: string;
}

const TONE_ICONS: Record<Exclude<ToneAlertTone, "danger">, ToneIconName> = {
  neutral: "info",
  info: "info",
  success: "circle-check",
  warning: "triangle-alert",
  destructive: "circle-alert",
  ai: "cpu",
};

function resolveTone(tone: ToneAlertTone | undefined): Exclude<ToneAlertTone, "danger"> {
  if (tone === "danger") return "destructive";
  return tone ?? "neutral";
}

function hasNode(node: unknown): boolean {
  return node !== undefined && node !== null && node !== "";
}

export function ToneAlert(props: ToneAlertProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().toLowerCase().startsWith("zh");

  const look = alertLook({
    tone: () => props.tone,
    variant: () => props.variant,
    style: props.style,
  });

  const uncontrolledOpen = signal(props.defaultOpen ?? true);
  const isOpen = () => (props.open !== undefined ? props.open : uncontrolledOpen());
  const controlled = () => props.open !== undefined;
  const wantCollapse = () => !!props.dismissible || controlled();

  const handleDismiss = () => {
    if (!controlled()) uncontrolledOpen.set(false);
    props.onOpenChange?.(false);
    props.onDismiss?.();
  };

  const resolvedTone = () => resolveTone(props.tone);
  const resolvedRole = (): ToneAlertRole | undefined =>
    props.role ??
    (resolvedTone() === "destructive" ? "alert" : props.live ? "status" : undefined);

  const renderIcon = () => {
    if (props.icon === undefined) {
      return (
        <ToneIcon
          name={TONE_ICONS[resolvedTone()]}
          size={look.iconSize}
          strokeWidth={1.5}
          absoluteStrokeWidth
          tint={look.iconTint(props.tone)}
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
          tint={look.iconTint(props.tone)}
        />
      );
    }
    return props.icon;
  };

  const renderAlert = () => {
    const titleNode = props.title;
    const bodyNode = props.children;
    const hasTitle = hasNode(titleNode);
    const hasBody = hasNode(bodyNode);
    const multiline = hasTitle && hasBody;
    const showTrailing = props.action !== undefined || !!props.dismissible;
    const role = resolvedRole();
    return (
      <View
        testID={props.testID}
        role={role}
        accessibilityLabel={props.accessibilityLabel ?? undefined}
        class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
        style={look.surfaceStyle(multiline)}
      >
        <View style={look.rowStyle(multiline)}>
          <View
            testID={base("icon")}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.iconWrapStyle(multiline)}
          >
            {renderIcon()}
          </View>
          <View testID={base("body-wrap")} style={look.bodyWrapStyle(multiline)}>
            {hasTitle ? (
              typeof titleNode === "string" ? (
                <Text testID={base("title")} style={look.titleStyle(props.tone)}>
                  {titleNode}
                </Text>
              ) : (
                <View testID={base("title")}>{titleNode}</View>
              )
            ) : null}
            {hasBody ? (
              typeof bodyNode === "string" ? (
                <Text testID={base("body")} style={look.bodyTextStyle}>
                  {bodyNode}
                </Text>
              ) : (
                <View testID={base("body")}>{bodyNode}</View>
              )
            ) : null}
          </View>
        </View>
        {showTrailing ? (
          <View testID={base("trailing")} style={look.trailingStyle}>
            {props.action}
            {props.dismissible ? (
              <ToneButton
                testID={base("dismiss")}
                variant="ghost"
                size="icon-sm"
                icon="x"
                accessibilityLabel={isZh() ? "关闭提示" : "Dismiss"}
                onPress={handleDismiss}
              />
            ) : null}
          </View>
        ) : null}
      </View>
    );
  };

  const renderRoot = () => {
    const alert = renderAlert();
    if (!wantCollapse()) return alert;
    return (
      <Collapsible open={isOpen()} reveal content={alert}>
        <></>
      </Collapsible>
    );
  };

  return <>{renderRoot()}</>;
}

export const Alert = ToneAlert;
export type AlertTone = ToneAlertTone;
export type AlertVariant = ToneAlertVariant;
export type AlertProps = ToneAlertProps;
export default ToneAlert;
