/**
 * ToneBanner — Tone UI's full-width page-level announcement strip on NSH
 * Views + Text.
 *
 * Renders Tone's `.tone-banner` bar (see `bannerLook`): full-bleed 1pt top and
 * bottom edges with no corners, 16pt horizontal / 6 or 10pt vertical padding,
 * a 15pt tone-tinted glyph beside a wrapping baseline row of 14pt/600 title
 * and 14pt/400 body, and an optional trailing action + ghost dismiss button
 * (28×28, `Dismiss banner` / `关闭横幅`). Six tones (`destructive` canonical,
 * `danger` alias) and three variants (`default`, `accent`, `solid`). Default
 * role is `alert` for destructive, `region` when a title exists (named by the
 * title, or `Announcement banner` / `系统通知横幅` for JSX titles), and omitted
 * for untitled static banners because NSH has no `note` role. Dismissible or
 * controlled banners wrap the bar in `nsh/base` `Collapsible` (`reveal`) and
 * can stay `sticky` at the top of the scroll container.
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
  bannerLook,
  read,
  type Live,
  type ToneBannerSize,
  type ToneBannerTone,
  type ToneBannerVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";

export type { ToneBannerSize, ToneBannerTone, ToneBannerVariant };
export type ToneBannerRole = "alert" | "region" | "status" | "none";

export interface ToneBannerProps {
  /** Semantic tone (default `"neutral"`); `"danger"` aliases `"destructive"`. */
  tone?: ToneBannerTone;
  /** `"default"` paper, `"accent"` semantic tint, or `"solid"` filled bar. */
  variant?: ToneBannerVariant;
  /** Vertical padding: `"sm"` 6pt, `"md"` (default) 10pt. */
  size?: ToneBannerSize;
  /** Banner title: a string (Tone 14pt/600 style) or JSX rendered as given. */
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
  /** Pin the banner to the top of its scroll container (z-index `tone-z-sticky`). */
  sticky?: boolean;
  /** Override the accessibility role (`alert`, `region`, `status`, or `none`); defaults by tone/title. */
  role?: ToneBannerRole;
  /** Copy and direction locale; defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Accessible name for the banner landmark. */
  accessibilityLabel?: string | null;
  /** Extra style on the banner surface (over the look's). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Root id; glyph `${testID}-icon`, copy `-copy`, title `-title`, body `-body`, trailing `-trailing`, dismiss `-dismiss`, collapse wrapper `-wrap`. */
  testID?: string;
}

const TONE_ICONS: Record<Exclude<ToneBannerTone, "danger">, ToneIconName> = {
  neutral: "info",
  info: "info",
  success: "circle-check",
  warning: "triangle-alert",
  destructive: "circle-alert",
  ai: "cpu",
};

function resolveTone(tone: ToneBannerTone | undefined): Exclude<ToneBannerTone, "danger"> {
  if (tone === "danger") return "destructive";
  return tone ?? "neutral";
}

function hasNode(node: unknown): boolean {
  return node !== undefined && node !== null && node !== "";
}

export function ToneBanner(props: ToneBannerProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().toLowerCase().startsWith("zh");

  const look = bannerLook({
    tone: () => props.tone,
    variant: () => props.variant,
    size: () => props.size,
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
  const hasStringTitle = () => typeof props.title === "string" && props.title.trim().length > 0;
  const resolvedRole = (): ToneBannerRole | undefined =>
    props.role ??
    (resolvedTone() === "destructive" ? "alert" : hasNode(props.title) ? "region" : undefined);
  const resolvedLabel = (): string | undefined => {
    if (props.accessibilityLabel !== undefined) return props.accessibilityLabel ?? undefined;
    if (hasStringTitle()) return props.title as string;
    if (resolvedRole() === "region") return isZh() ? "系统通知横幅" : "Announcement banner";
    return undefined;
  };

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

  const renderDismiss = () => {
    const label = isZh() ? "关闭横幅" : "Dismiss banner";
    if (look.variant === "solid") {
      return (
        <ToneButton
          testID={base("dismiss")}
          variant="ghost"
          size="icon-sm"
          accessibilityLabel={label}
          onPress={handleDismiss}
        >
          <View style={{ width: 14, height: 14, alignItems: "center", justifyContent: "center" }}>
            <ToneIcon name="x" size={14} tint={look.dismissTint} />
          </View>
        </ToneButton>
      );
    }
    return (
      <ToneButton
        testID={base("dismiss")}
        variant="ghost"
        size="icon-sm"
        icon="x"
        accessibilityLabel={label}
        onPress={handleDismiss}
      />
    );
  };

  const renderBanner = () => {
    const titleNode = props.title;
    const bodyNode = props.children;
    const hasTitle = hasNode(titleNode);
    const hasBody = hasNode(bodyNode);
    const showTrailing = props.action !== undefined || !!props.dismissible;
    return (
      <View
        testID={props.testID}
        role={resolvedRole()}
        accessibilityLabel={resolvedLabel()}
        class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
        style={look.surfaceStyle(wantCollapse(), !!props.sticky)}
      >
        <View style={look.leadingStyle}>
          <View
            testID={base("icon")}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.iconWrapStyle}
          >
            {renderIcon()}
          </View>
          <View testID={base("copy")} style={look.textGroupStyle}>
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
            {props.dismissible ? renderDismiss() : null}
          </View>
        ) : null}
      </View>
    );
  };

  const renderRoot = () => {
    const banner = renderBanner();
    if (!wantCollapse()) return banner;
    return (
      <View testID={base("wrap")} style={look.rootStyle(!!props.sticky)}>
        <Collapsible open={isOpen()} reveal content={banner}>
          <></>
        </Collapsible>
      </View>
    );
  };

  return <>{renderRoot()}</>;
}

export const Banner = ToneBanner;
export type BannerTone = ToneBannerTone;
export type BannerVariant = ToneBannerVariant;
export type BannerSize = ToneBannerSize;
export type BannerProps = ToneBannerProps;
export default ToneBanner;
