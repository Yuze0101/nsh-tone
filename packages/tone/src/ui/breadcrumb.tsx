/**
 * ToneBreadcrumb — Tone UI's trail navigation on NSH Views + `nsh/base` Link/Button.
 *
 * `role="navigation"` landmark (named "Breadcrumb" / "面包屑导航") around a
 * wrapping trail separated by 13pt chevron-right icons (mirrored for RTL
 * locales; a custom `separator` replaces them). Crumbs with a safe href use
 * `nsh/base` `Link` (sanitized: hash/query/relative/root paths and
 * http/https/mailto/tel only), crumbs with only `onClick` use `nsh/base`
 * `Button`, the last crumb is a current-page view (`accessibilityState.current
 * = "page"`), and plain crumbs are static secondary text. `maxItems` (>= 3)
 * collapses the middle into an ellipsis trigger opening `ToneDropdownMenu`;
 * choosing a hidden crumb calls its `onClick` or sends its safe href to
 * `onNavigate` (else `openUrl`).
 */
import { signal, Text, View, openUrl, locale as nshLocale, type JSX, type ViewStyle } from "nsh";
import { Button, Link } from "nsh/base";
import {
  breadcrumbLook,
  read,
  type Live,
  type ToneBreadcrumbSize,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneDropdownMenu, type ToneMenuItem } from "./dropdown-menu";

export interface ToneBreadcrumbItem {
  /** Crumb text. */
  label: string;
  /** Destination for the crumb; sanitized before rendering (`javascript:`, `//host`, `data:` rejected). */
  href?: string;
  /** Leading icon: a bundled icon name or custom JSX. */
  icon?: ToneIconName | JSX.Element;
  /** Press handler; also fired with an href. */
  onClick?: () => void;
  /** NSH extension: disable an interactive crumb (45% and refuses presses). */
  disabled?: boolean;
}

export interface ToneBreadcrumbProps {
  /** Trail items from root to current page (reactive when passed a function). */
  items: ReadonlyArray<ToneBreadcrumbItem>;
  /** Collapse middle crumbs into an interactive ellipsis menu when `maxItems >= 3` and `items.length > maxItems`. */
  maxItems?: number;
  /** Custom separator element between crumbs (default chevron-right 13pt). */
  separator?: JSX.Element;
  /** Text and spacing size (default `"sm"` 13pt; `"md"` 14pt). */
  size?: Live<ToneBreadcrumbSize | undefined>;
  /** Collapsed middle crumb with a safe href was picked (avoids opening it externally). */
  onNavigate?: (href: string, item: ToneBreadcrumbItem) => void;
  /** Copy locale for the landmark and ellipsis labels; defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Accessible name of the navigation landmark (default `"Breadcrumb"` / `"面包屑导航"`). */
  ariaLabel?: string;
  /** NSH alias of `ariaLabel`. */
  accessibilityLabel?: string | null;
  /** Extra style on the root landmark over the look's. */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes on the root landmark. */
  class?: string;
  /** Extra classes on the root landmark (Tone parity). */
  className?: string;
  /** Root id; suffixes: `-item-${index}`, `-current`, `-link-${index}`, `-text-${index}`, `-label-${index}`, `-separator-${index}`, `-ellipsis`, `-menu`, `-menu-crumb-${n}`. */
  testID?: string;
}

/** Tone's safe-href sanitizer: strips control characters and allows hash/query/relative/root paths + http/https/mailto/tel. */
export function sanitizeBreadcrumbHref(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  let cleaned = "";
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);
    if (code >= 0x20 && code !== 0x7f) cleaned += raw[i];
  }
  cleaned = cleaned.trim();
  if (!cleaned) return undefined;
  if (
    cleaned.startsWith("#") ||
    cleaned.startsWith("?") ||
    cleaned.startsWith("./") ||
    cleaned.startsWith("../") ||
    (cleaned.startsWith("/") && !cleaned.startsWith("//") && !cleaned.startsWith("/\\"))
  ) {
    return cleaned;
  }
  try {
    const parsed = new URL(cleaned);
    if (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return cleaned;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

type BreadcrumbLook = ReturnType<typeof breadcrumbLook>;

interface CrumbContentProps {
  item: ToneBreadcrumbItem;
  look: BreadcrumbLook;
  labelTestID?: string;
  labelStyle: () => import("nsh").TextStyle;
}

function CrumbContent(props: CrumbContentProps) {
  return (
    <>
      {props.item.icon !== undefined ? (
        <View style={props.look.iconStyle}>
          {typeof props.item.icon === "string" ? (
            <ToneIcon name={props.item.icon as ToneIconName} size={props.look.iconSize} />
          ) : (
            props.item.icon
          )}
        </View>
      ) : null}
      <Text testID={props.labelTestID} style={props.labelStyle()}>
        {props.item.label}
      </Text>
    </>
  );
}

/** Interactive crumb: base Link for a safe href, base Button for onClick only. */
function CrumbInteractive(props: {
  item: ToneBreadcrumbItem;
  href?: string;
  index: number;
  base: (suffix: string) => string | undefined;
  look: BreadcrumbLook;
}) {
  const hovered = signal(false);
  const labelStyle = () =>
    hovered() && !props.item.disabled ? props.look.linkHoverLabelStyle : props.look.linkLabelStyle;
  const labelTestID = props.base(`label-${props.index}`);
  const content = () => (
    <CrumbContent
      item={props.item}
      look={props.look}
      labelTestID={labelTestID}
      labelStyle={labelStyle}
    />
  );
  if (props.href) {
    return (
      <Link
        testID={props.base(`link-${props.index}`)}
        href={props.href}
        openWith="system"
        disabled={props.item.disabled}
        accessibilityLabel={props.item.label}
        hitSlop={props.look.hitSlop}
        style={props.look.linkStyle}
        hoverStyle={props.look.linkHoverStyle}
        activeStyle={props.look.linkActiveStyle}
        focusVisibleStyle={props.look.linkFocusVisibleStyle}
        disabledStyle={props.look.linkDisabledStyle}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        onPress={() => props.item.onClick?.()}
      >
        {content()}
      </Link>
    );
  }
  return (
    <Button
      testID={props.base(`link-${props.index}`)}
      disabled={props.item.disabled}
      accessibilityLabel={props.item.label}
      hitSlop={props.look.hitSlop}
      style={props.look.linkStyle}
      hoverStyle={props.look.linkHoverStyle}
      activeStyle={props.look.linkActiveStyle}
      focusVisibleStyle={props.look.linkFocusVisibleStyle}
      disabledStyle={props.look.linkDisabledStyle}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={() => props.item.onClick?.()}
    >
      {content()}
    </Button>
  );
}

/** Ellipsis trigger + menu for collapsed middle crumbs. */
function CrumbEllipsis(props: {
  look: BreadcrumbLook;
  hidden: ReadonlyArray<ToneBreadcrumbItem>;
  base: (suffix: string) => string | undefined;
  label: string;
  onNavigate?: (href: string, item: ToneBreadcrumbItem) => void;
}) {
  const trigger = (
    <View
      testID={props.base("ellipsis")}
      role="button"
      accessibilityLabel={props.label}
      focusable
      hitSlop={props.look.ellipsisHitSlop}
      style={props.look.ellipsisStyle}
      hoverStyle={props.look.ellipsisHoverStyle}
      activeStyle={props.look.ellipsisActiveStyle}
      focusVisibleStyle={props.look.ellipsisFocusVisibleStyle}
    >
      <View style={props.look.ellipsisDotStyle} />
      <View style={props.look.ellipsisDotStyle} />
      <View style={props.look.ellipsisDotStyle} />
    </View>
  );
  const menuItems = (): ToneMenuItem[] =>
    props.hidden.map((hidden, hIdx) => ({
      id: `crumb-${hIdx}`,
      label: hidden.label,
      icon: hidden.icon,
      disabled: hidden.disabled,
      onSelect: () => {
        if (hidden.onClick) {
          hidden.onClick();
          return;
        }
        const href = sanitizeBreadcrumbHref(hidden.href);
        if (!href) return;
        if (props.onNavigate) props.onNavigate(href, hidden);
        else void openUrl(href).catch(() => {});
      },
    }));
  return (
    <ToneDropdownMenu
      testID={props.base("menu")}
      align="start"
      presentation="auto"
      trigger={trigger}
      items={menuItems()}
    />
  );
}

const RTL_BASE_LANGS = new Set(["ar", "he", "iw", "fa", "ur", "ps", "sd", "ug", "yi"]);

function isRtlLocale(value: string): boolean {
  const base = value.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return RTL_BASE_LANGS.has(base);
}

export function ToneBreadcrumb(props: ToneBreadcrumbProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().toLowerCase().startsWith("zh");
  const rtl = () => isRtlLocale(uiLocale());

  const look = breadcrumbLook({
    size: props.size,
    rtl,
    style: props.style,
  });

  const separator = (key: string | number) =>
    props.separator !== undefined ? (
      props.separator
    ) : (
      <ToneIcon
        testID={base(`separator-${key}`)}
        name="chevron-right"
        size={look.separatorSize}
        tint={look.separatorTint}
        style={look.separatorStyle}
      />
    );

  const renderCrumb = (item: ToneBreadcrumbItem, index: number, isLast: boolean) => {
    if (isLast) {
      return (
        <View
          testID={base("current")}
          accessibilityState={{ current: "page" }}
          style={look.currentStyle}
        >
          <CrumbContent
            item={item}
            look={look}
            labelTestID={base(`label-${index}`)}
            labelStyle={() => look.currentLabelStyle}
          />
        </View>
      );
    }
    const href = sanitizeBreadcrumbHref(item.href);
    if (href || item.onClick) {
      return <CrumbInteractive item={item} href={href} index={index} base={base} look={look} />;
    }
    return (
      <View testID={base(`text-${index}`)} style={look.staticStyle}>
        <CrumbContent
          item={item}
          look={look}
          labelTestID={base(`label-${index}`)}
          labelStyle={() => look.staticLabelStyle}
        />
      </View>
    );
  };

  const renderTrail = () => {
    const items = props.items ?? [];
    const maxItems = props.maxItems;
    const collapse = typeof maxItems === "number" && maxItems >= 3 && items.length > maxItems;
    const rows: JSX.Element[] = [];
    if (!collapse) {
      items.forEach((item, idx) => {
        rows.push(
          <View testID={base(`item-${idx}`)} style={look.itemRowStyle}>
            {idx > 0 ? separator(idx) : null}
            {renderCrumb(item, idx, idx === items.length - 1)}
          </View>
        );
      });
      return rows;
    }
    const tailCount = maxItems - 2;
    const tailStart = items.length - tailCount;
    const head = items[0];
    const hidden = items.slice(1, tailStart);
    if (head !== undefined) {
      rows.push(
        <View testID={base("item-0")} style={look.itemRowStyle}>
          {renderCrumb(head, 0, false)}
        </View>
      );
    }
    if (hidden.length > 0) {
      rows.push(
        <View testID={base("ellipsis-row")} style={look.itemRowStyle}>
          {separator("ellipsis")}
          <CrumbEllipsis
            look={look}
            hidden={hidden}
            base={base}
            label={isZh() ? "更多路径" : "More breadcrumbs"}
            onNavigate={props.onNavigate}
          />
        </View>
      );
    }
    items.slice(tailStart).forEach((item, tIdx) => {
      const idx = tailStart + tIdx;
      rows.push(
        <View testID={base(`item-${idx}`)} style={look.itemRowStyle}>
          {separator(idx)}
          {renderCrumb(item, idx, tIdx === tailCount - 1)}
        </View>
      );
    });
    return rows;
  };

  return (
    <View
      testID={props.testID}
      role="navigation"
      accessibilityLabel={props.ariaLabel ?? props.accessibilityLabel ?? (isZh() ? "面包屑导航" : "Breadcrumb")}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View style={look.listStyle}>{renderTrail()}</View>
    </View>
  );
}

export const Breadcrumb = ToneBreadcrumb;
export type BreadcrumbItem = ToneBreadcrumbItem;
export type BreadcrumbProps = ToneBreadcrumbProps;
export type { ToneBreadcrumbSize };
export default ToneBreadcrumb;
