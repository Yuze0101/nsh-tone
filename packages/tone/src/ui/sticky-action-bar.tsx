/**
 * ToneStickyActionBar — Tone UI's mobile bottom sticky action bar on NSH
 * Views, Text, ToneIcon, ToneButton and `Overlay` (bucket B: View).
 *
 * Layout: a bar-glass surface with a 1pt `tone-rail` top hairline, 8pt top /
 * safe-area padding and a 672pt-max centered content row. The leading group
 * holds 44pt-min icon buttons (icon + 13pt/500 label, optional badge dot or
 * count pill, active accent ink, disabled 45%) and/or a summary slot; the
 * trailing group holds equal-width md CTA buttons — an optional secondary
 * action beside the required primary action (8pt gap, 44pt tall on touch).
 * Positions: `"fixed"` (default) docks the bar through an NSH `Overlay`
 * anchored to the bottom above the software keyboard; `"sticky"` sticks to the
 * bottom of its scroll container at `tone-z-dock`; `"static"` renders in flow.
 *
 * Icons accept a bundled Lucide name (17pt, 1.5 stroke, tinted by active
 * state) or custom JSX; badges: `true` = 8pt dot, number > 99 = "99+", other
 * numbers/strings = text pill. Actions accept primary/secondary/accent/
 * destructive variants with loading/disabled.
 *
 * NSH deviations are documented in `docs-site/src/content/api/sticky-action-bar.*.md`:
 * `haptic` is accepted as a no-op, string icon names are supported alongside
 * JSX (JSX icons keep their own tint), `rtl` mirrors badge placement and row
 * direction, and `style`/`class`/`accessibilityLabel`/`testID` follow NSH
 * conventions. No Motion or portal DOM refs.
 */
import { locale as nshLocale, Overlay, Text, View, type JSX, type ViewStyle } from "nsh";
import {
  resolveStickyActionBadge,
  resolveStickyActionBarLabel,
  resolveStickyActionBarPosition,
  resolveStickyActionButtonVariant,
  read,
  stickyActionBarLook,
  STICKY_ACTION_BAR_FIXED,
  type Live,
  type StickyActionBadgeDisplay,
  type ToneStickyActionBarPosition,
  type ToneStickyActionButtonVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";

export type { ToneStickyActionBarPosition, ToneStickyActionButtonVariant };

export interface ToneStickyActionIcon {
  id: string;
  label: string;
  /** A bundled Lucide icon name (17pt, tinted) or custom JSX icon. */
  icon: ToneIconName | JSX.Element;
  /** `true` shows an 8pt dot; a number > 99 shows "99+"; other strings/numbers show a text pill. */
  badge?: number | string | boolean;
  /** Toggles the active accent-ink look and `accessibilityState.pressed`. */
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface ToneStickyActionButton {
  label: string;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** CTA variant (default `"primary"` for the primary slot, `"secondary"` for the secondary slot). */
  variant?: ToneStickyActionButtonVariant;
}

export interface ToneStickyActionBarProps {
  /** Leading icon actions (44pt touch targets). */
  icons?: ReadonlyArray<ToneStickyActionIcon>;
  /** Optional leading price/summary block beside the icons. */
  summary?: JSX.Element;
  /** Primary trailing CTA. */
  primaryAction: ToneStickyActionButton;
  /** Optional secondary trailing CTA paired beside the primary action. */
  secondaryAction?: ToneStickyActionButton;
  /** Positioning mode: `"fixed"` docks via Overlay (default); `"sticky"` sticks bottom; `"static"` in flow. */
  position?: Live<ToneStickyActionBarPosition | undefined>;
  /** Accepted for parity; NSH has no haptic engine (no-op). */
  haptic?: Live<boolean | undefined>;
  /** Region copy locale (`zh*` → "底部操作栏"); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Right-to-left direction for row order and badge end side (NSH addition). */
  rtl?: Live<boolean | undefined>;
  /** Region label override (NSH addition). */
  accessibilityLabel?: string | null;
  /** Extra style merged over the bar root (NSH addition). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Root testID; parts `-overlay` (fixed), `-inner`, `-row`, `-leading`, `-icon-${id}`, `-icon-${id}-glyph`, `-icon-${id}-badge`, `-icon-${id}-badge-text`, `-icon-${id}-label`, `-summary`, `-actions`, `-secondary`, `-primary`. */
  testID?: string;
}

export function ToneStickyActionBar(props: ToneStickyActionBarProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const position = () =>
    resolveStickyActionBarPosition(read(props.position));
  const rtl = () => !!read(props.rtl);
  const icons = () => props.icons ?? [];
  const summaryPresent = () => props.summary !== undefined && props.summary !== null;
  const hasLeading = () => icons().length > 0 || summaryPresent();
  const primary = () => props.primaryAction;
  const secondary = () => props.secondaryAction;
  const label = () =>
    resolveStickyActionBarLabel(
      String(read(props.locale) ?? nshLocale() ?? "en"),
      props.accessibilityLabel,
    );

  const look = stickyActionBarLook({
    position,
    rtl,
    style: props.style,
  });

  const handleIconPress = (item: ToneStickyActionIcon) => {
    if (item.disabled) return;
    item.onClick?.();
  };

  const badgeOf = (item: ToneStickyActionIcon): StickyActionBadgeDisplay =>
    resolveStickyActionBadge(item.badge);
  const badgeKind = (item: ToneStickyActionIcon) => badgeOf(item).kind;
  const badgeText = (item: ToneStickyActionIcon) => {
    const display = badgeOf(item);
    return display.kind === "text" ? display.text : "";
  };

  const renderBadge = (item: () => ToneStickyActionIcon): JSX.Element => (
    <View
      testID={base(`icon-${item().id}-badge`)}
      style={look.badgeStyle(badgeKind(item()) === "dot" ? "dot" : "text", rtl())}
    >
      {badgeKind(item()) === "text" ? (
        <Text testID={base(`icon-${item().id}-badge-text`)} style={look.badgeTextStyle}>
          {badgeText(item())}
        </Text>
      ) : null}
    </View>
  );

  const renderIconButton = (item: () => ToneStickyActionIcon): JSX.Element => (
    <View
      testID={base(`icon-${item().id}`)}
      role="button"
      disabled={!!item().disabled}
      focusable={!item().disabled}
      accessibilityLabel={item().label}
      accessibilityState={item().active !== undefined ? { pressed: !!item().active } : undefined}
      onPress={() => handleIconPress(item())}
      style={look.iconButtonStyle}
      hoverStyle={look.iconButtonHoverStyle}
      activeStyle={look.iconButtonActiveStyle}
      focusVisibleStyle={look.iconButtonFocusVisibleStyle}
      disabledStyle={look.iconDisabledStyle}
    >
      <View style={look.iconGlyphStyle}>
        <View testID={base(`icon-${item().id}-glyph`)} style={look.glyphBoxStyle}>
          {typeof item().icon === "string" ? (
            <ToneIcon
              name={item().icon as ToneIconName}
              size={look.iconSize}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={look.iconTint(!!item().active)}
            />
          ) : (
            (item().icon as JSX.Element)
          )}
        </View>
        <If when={badgeKind(item()) !== "none"}>{() => renderBadge(item)}</If>
      </View>
      <Text testID={base(`icon-${item().id}-label`)} style={look.iconLabelStyle(!!item().active)}>
        {item().label}
      </Text>
    </View>
  );

  const renderAction = (
    slot: "primary" | "secondary",
    action: () => ToneStickyActionButton,
  ): JSX.Element => (
    <ToneButton
      testID={base(slot)}
      variant={resolveStickyActionButtonVariant(
        action().variant,
        slot === "primary" ? "primary" : "secondary",
      )}
      size="md"
      loading={!!action().loading}
      disabled={!!action().disabled}
      label={action().label}
      style={look.actionButtonStyle}
      onPress={() => {
        const current = action();
        if (current.disabled || current.loading) return;
        current.onClick?.();
      }}
    />
  );

  const renderBar = (): JSX.Element => (
    <View
      testID={props.testID}
      role="region"
      accessibilityLabel={label()}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View testID={base("inner")} style={look.innerStyle}>
        <View testID={base("row")} style={look.rowStyle}>
          <If when={hasLeading()}>
            {() => (
              <View testID={base("leading")} style={look.leadingStyle}>
                <Each of={icons()} key={(item) => item.id}>
                  {(item) => renderIconButton(item)}
                </Each>
                <If when={summaryPresent()}>
                  {() => (
                    <View testID={base("summary")} style={look.summaryWrapStyle}>
                      {props.summary}
                    </View>
                  )}
                </If>
              </View>
            )}
          </If>
          <View testID={base("actions")} style={look.actionsStyle}>
            <If when={secondary() !== undefined}>
              {() => renderAction("secondary", () => secondary()!)}
            </If>
            {renderAction("primary", primary)}
          </View>
        </View>
      </View>
    </View>
  );

  const fixed = () => position() === STICKY_ACTION_BAR_FIXED;

  return (
    <>
      <If when={fixed()}>
        {() => (
          <Overlay testID={base("overlay")} style={look.overlayStyle}>
            {renderBar()}
          </Overlay>
        )}
      </If>
      <If when={!fixed()}>{() => renderBar()}</If>
    </>
  );
}

export const StickyActionBar = ToneStickyActionBar;
export type StickyActionBarProps = ToneStickyActionBarProps;
export type StickyActionIcon = ToneStickyActionIcon;
export type StickyActionButton = ToneStickyActionButton;
export default ToneStickyActionBar;
