/**
 * ToneListGroup / ToneListCell — Tone UI's iOS Inset Grouped / Settings list
 * on NSH Views, Texts, `Link` and the bundled chevron icon (bucket B:
 * View + Text).
 *
 * Group: a 6pt vertical stack with an optional 13pt/500 muted header, the
 * items stack (inset `.tone-card` surface with 16pt continuous corners, 1pt
 * border, card shadow and clipping — or plain edge-to-edge `tone-bg-surface`
 * between 1pt subtle rails), and an optional 13pt/400 muted footnote. Header
 * and footnote are inset 14pt; sibling rows are split by 1pt
 * `tone-border-subtle` dividers inserted between the given children.
 *
 * Cell: a row with 12pt gaps and density padding (compact 40pt / 14×6,
 * default 52pt / 16×10, spacious 64pt / 16×14): optional 32×32 leading tile
 * (subtle fill, 10pt radius unless `iconSurface` is false), flexing text
 * column (15pt/500 title, 13pt/400 muted description 2pt below; both single-line
 * truncated unless `wrap`), then a non-shrinking trailing cluster: 14pt
 * tabular muted value capped at 140pt (180pt wrapped), a custom `trailing`
 * slot (pointer-active sibling), and a 15pt `chevron-right` in faint that
 * turns secondary and shifts 2pt end-ward while the interactive action layer
 * is hovered (mirrored under `rtl`).
 *
 * Interactive cells stretch a transparent absolute action layer under the
 * content (`role="button"` for `onClick`, or a safe `href` `<Link>`), so
 * custom trailing controls are siblings rather than nested inside an action.
 * The layer takes `tone-bg-hover` / `tone-bg-active` and the double focus
 * ring; `disabled` dims the row to 45% and disables the action; destructive
 * rows use `tone-danger-ink` for the title and leading glyph tint.
 *
 * NSH deviations are documented in `docs-site/src/content/api/list-cell.*.md`:
 * `haptic` is accepted as a no-op, custom JSX title/description/value/trailing
 * render as given (string title/description drive the action's accessible
 * name/description unless `accessibilityLabel` is set), actions are an
 * absolute View or base Link rather than an HTML button/anchor, and the
 * chevron hover fade/shift is driven by the action hover signal instead of
 * Tailwind group-has selectors.
 */
import { signal, Text, View, type JSX, type TextStyle, type ViewStyle } from "nsh";
import { Link } from "nsh/base";
import {
  listCellLook,
  listGroupLook,
  read,
  resolveListCellInteractive,
  shouldShowListCellChevron,
  type Live,
  type ToneListCellDensity,
  type ToneListGroupVariant,
} from "../looks";
import { ToneIcon } from "../icons";
import { sanitizeBreadcrumbHref } from "./breadcrumb";

export type { ToneListCellDensity, ToneListGroupVariant };

export interface ToneListGroupProps {
  /** Concise group header label (string gets 13pt/500 muted; JSX renders as given). */
  title?: string | JSX.Element;
  /** Concise footnote beneath the card (string gets 13pt/400 muted; JSX renders as given). */
  footer?: string | JSX.Element;
  /** `"inset"` (default) renders an iOS rounded card; `"plain"` renders edge-to-edge rails. */
  variant?: Live<ToneListGroupVariant | undefined>;
  /** Right-to-left layout direction (NSH addition). */
  rtl?: Live<boolean | undefined>;
  /** List cells (or any rows) to place inside the group. */
  children?: JSX.Element;
  /** Reader name for the group landmark; defaults to a string `title`. */
  accessibilityLabel?: string | null;
  /** Extra style merged over the root stack (NSH parity with Tone `style`). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  /** Alias of `class` (Tone parity). */
  className?: string;
  /** Root testID; parts `-title`, `-items`, `-footer`, `-divider-${index}`. */
  testID?: string;
}

export function ToneListGroup(props: ToneListGroupProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const look = listGroupLook({
    variant: () => read(props.variant),
    rtl: () => read(props.rtl),
    style: props.style,
  });

  const renderLabel = (
    value: string | JSX.Element,
    testID: string | undefined,
    textStyle: TextStyle,
    wrapStyle: ViewStyle,
  ): JSX.Element =>
    typeof value === "string" ? (
      <Text testID={testID} style={textStyle}>
        {value}
      </Text>
    ) : (
      <View testID={testID} style={wrapStyle}>
        {value}
      </View>
    );

  const renderTitle = (): JSX.Element | null =>
    props.title ? renderLabel(props.title, base("title"), look.titleStyle, look.titleWrapStyle) : null;

  const renderFooter = (): JSX.Element | null =>
    props.footer
      ? renderLabel(props.footer, base("footer"), look.footerStyle, look.footerWrapStyle)
      : null;

  const raw: unknown = props.children;
  const nodes: JSX.Element[] = Array.isArray(raw)
    ? (raw as JSX.Element[])
    : raw === undefined || raw === null || raw === false
      ? []
      : [raw as JSX.Element];
  const content: JSX.Element[] = [];
  nodes.forEach((node, index) => {
    if (node === undefined || node === null || node === false) return;
    if (index > 0) {
      content.push(
        <View
          testID={base(`divider-${index}`)}
          accessibilityElementsHidden
          style={look.dividerStyle}
        />,
      );
    }
    content.push(node);
  });

  const resolvedLabel =
    props.accessibilityLabel !== undefined
      ? props.accessibilityLabel ?? undefined
      : typeof props.title === "string" && props.title.length > 0
        ? props.title
        : undefined;

  return (
    <View
      testID={props.testID}
      role="group"
      accessibilityLabel={resolvedLabel}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      {renderTitle()}
      <View testID={base("items")} style={look.itemsStyle}>
        {content}
      </View>
      {renderFooter()}
    </View>
  );
}

export interface ToneListCellProps {
  /** Primary label: a string (15pt/500 ink style) or JSX rendered as given. */
  title: string | JSX.Element;
  /** Optional supporting line: a string (13pt/400 muted) or JSX. */
  description?: string | JSX.Element | null;
  /** Optional trailing value: a string/number (14pt tabular muted, end-aligned) or JSX. */
  value?: string | number | JSX.Element;
  /** Optional leading icon or glyph; wrapped in a 32×32 tile unless `iconSurface` is false. */
  leadingIcon?: JSX.Element;
  /** Wrap `leadingIcon` in a subtle rounded tile (default `true`); set `false` for avatars. */
  iconSurface?: Live<boolean | undefined>;
  /** Custom trailing slot rendered as a pointer-active sibling of the action layer. */
  trailing?: JSX.Element;
  /** Allow multi-line wrapping for the title and description (default `false`). */
  wrap?: Live<boolean | undefined>;
  /** Row density: `"compact"` (40pt), `"default"` (52pt) or `"spacious"` (64pt). */
  density?: Live<ToneListCellDensity | undefined>;
  /** Show the trailing disclosure chevron (defaults to `true` when interactive without trailing content). */
  showChevron?: Live<boolean | undefined>;
  /** Destructive text styling (`tone-danger-ink`) for the title and leading glyph tint. */
  destructive?: Live<boolean | undefined>;
  /** Dim the row to 45% and disable its action. */
  disabled?: Live<boolean | undefined>;
  /** Destination URL; safe schemes render a `Link` action layer. */
  href?: string;
  /** Press handler for the action layer. */
  onClick?: () => void;
  /** Accepted for parity; NSH has no haptic engine (no-op). */
  haptic?: Live<boolean | undefined>;
  /** Right-to-left layout direction and chevron mirroring (NSH addition). */
  rtl?: Live<boolean | undefined>;
  /** Reader name for the action (defaults to a string `title`). */
  accessibilityLabel?: string | null;
  /** Extra style merged over the row (NSH parity with Tone `style`). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  /** Alias of `class` (Tone parity). */
  className?: string;
  /** Root testID; parts `-action`, `-leading`, `-body`, `-title`, `-description`, `-trailing-wrap`, `-value`, `-trailing`, `-chevron`. */
  testID?: string;
}

export function ToneListCell(props: ToneListCellProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const disabled = () => !!read(props.disabled);
  const destructive = () => !!read(props.destructive);
  const wrap = () => !!read(props.wrap);
  const iconSurface = () => read(props.iconSurface) ?? true;
  const rtl = () => !!read(props.rtl);
  const safeHref = () => sanitizeBreadcrumbHref(props.href);
  const hasClick = () => props.onClick !== undefined;
  const hasTrailing = () => Boolean(props.trailing);
  const interactive = () =>
    resolveListCellInteractive(disabled(), hasClick() || Boolean(safeHref()));
  const showChevron = () =>
    shouldShowListCellChevron(
      read(props.showChevron),
      interactive(),
      hasTrailing(),
    );
  const showTrailingGroup = () =>
    props.value !== undefined || hasTrailing() || showChevron();
  const actionLabel = () => {
    const override = props.accessibilityLabel;
    if (typeof override === "string" && override.length > 0) return override;
    return typeof props.title === "string" && props.title.length > 0 ? props.title : undefined;
  };
  const actionDescription = () =>
    typeof props.description === "string" && props.description.length > 0
      ? props.description
      : undefined;

  const look = listCellLook({
    density: () => read(props.density),
    interactive,
    disabled,
    destructive,
    wrap,
    iconSurface,
    rtl,
    style: props.style,
  });

  const hovered = signal(false);
  const handleActivate = () => {
    if (disabled()) return;
    props.onClick?.();
  };
  const clearHover = () => {
    if (hovered()) hovered.set(false);
  };

  const renderAction = (): JSX.Element | null => {
    const href = safeHref();
    if (!href && !hasClick()) return null;
    if (href && !disabled()) {
      return (
        <Link
          testID={base("action")}
          href={href}
          openWith="system"
          accessibilityLabel={actionLabel()}
          accessibilityDescription={actionDescription()}
          onMouseEnter={() => hovered.set(true)}
          onMouseLeave={clearHover}
          onPress={handleActivate}
          style={look.actionStyle}
          hoverStyle={look.actionHoverStyle}
          activeStyle={look.actionActiveStyle}
          focusVisibleStyle={look.actionFocusVisibleStyle}
        />
      );
    }
    if (hasClick()) {
      return (
        <View
          testID={base("action")}
          role="button"
          disabled={disabled()}
          focusable={!disabled()}
          accessibilityLabel={actionLabel()}
          accessibilityDescription={actionDescription()}
          onPress={handleActivate}
          onMouseEnter={() => hovered.set(true)}
          onMouseLeave={clearHover}
          style={look.actionStyle}
          hoverStyle={look.actionHoverStyle}
          activeStyle={look.actionActiveStyle}
          focusVisibleStyle={look.actionFocusVisibleStyle}
        />
      );
    }
    return null;
  };

  const renderTitle = (): JSX.Element =>
    typeof props.title === "string" ? (
      <Text testID={base("title")} style={look.titleStyle}>
        {props.title}
      </Text>
    ) : (
      <View testID={base("title")} style={look.titleWrapStyle}>
        {props.title}
      </View>
    );

  const renderDescription = (): JSX.Element | null => {
    const description = props.description;
    if (description === undefined || description === null || description === "") return null;
    return typeof description === "string" ? (
      <Text testID={base("description")} style={look.descriptionStyle}>
        {description}
      </Text>
    ) : (
      <View testID={base("description")} style={look.descriptionWrapStyle}>
        {description}
      </View>
    );
  };

  const renderValue = (): JSX.Element | null => {
    const value = props.value;
    if (value === undefined) return null;
    if (typeof value === "string" || typeof value === "number") {
      return (
        <Text testID={base("value")} style={look.valueStyle}>
          {String(value)}
        </Text>
      );
    }
    return (
      <View testID={base("value")} style={look.valueWrapStyle}>
        {value}
      </View>
    );
  };

  const renderTrailing = (): JSX.Element | null => {
    if (!hasTrailing()) return null;
    return (
      <View testID={base("trailing")} style={look.trailingSlotStyle}>
        {props.trailing}
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      accessibilityState={disabled() ? { disabled: true } : undefined}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      {renderAction()}
      {props.leadingIcon !== undefined && props.leadingIcon !== null ? (
        <View testID={base("leading")} style={look.leadingStyle}>
          {props.leadingIcon}
        </View>
      ) : null}
      <View testID={base("body")} style={look.bodyStyle}>
        {renderTitle()}
        {renderDescription()}
      </View>
      {showTrailingGroup() ? (
        <View testID={base("trailing-wrap")} style={look.trailingGroupStyle}>
          {renderValue()}
          {renderTrailing()}
          {showChevron() ? (
            <ToneIcon
              testID={base("chevron")}
              name="chevron-right"
              size={15}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={look.chevronTint(hovered())}
              style={look.chevronStyle(hovered())}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export type ListGroupProps = ToneListGroupProps;
export type ListCellProps = ToneListCellProps;
export const ListGroup = ToneListGroup;
export const ListCell = ToneListCell;
export default ToneListCell;
