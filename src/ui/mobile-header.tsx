/**
 * ToneMobileHeader — Tone UI's mobile navigation header on NSH Views
 * (catalog "Mobile Header" 移动端导航栏, registry item `mobile`, source module
 * `mobile.tsx`, bucket A: View + `nsh/base` Button).
 *
 * A top bar (`role="header"`) with the solid bar paper (`tone-bg` fill, bar
 * hairline shadow, 1pt `tone-rail` bottom rule when `bordered`), minimum
 * height 52pt (`tone-mobile-header-h`), full width, safe-area side padding
 * (`max(12, safe left/right)`), `sticky` to the top at `zIndex: tone-z-header`
 * (30) by default, optional `safeTop` padding. Unless inside a glass surface,
 * a top edge feather layer (`-edge`) sits behind the content: a `tone-bg` wash
 * with four stepped backdrop slices (0.5 / 1.5 / 4+135% / 8+150%), or the
 * wash alone where no backdrop draws. A `chevron-left` back button (`44×44`,
 * ink glyph, label `Back` / `返回`) shows when `onBack` is given and `left`
 * is omitted; the title block (15pt/600 ink with −0.015em tracking, 13pt
 * muted subtitle) is centred when a leading slot exists (or `align="center"`)
 * and start-aligned otherwise, and becomes a pressable button when
 * `onTitleClick` is supplied. `persistViewTransition` is accepted for parity
 * (NSH has no CSS view-transition names to persist).
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import {
  MOBILE_HEADER_BACK_ICON,
  MOBILE_HEADER_BACK_GAP,
  MOBILE_HEADER_BORDER_WIDTH,
  MOBILE_HEADER_DEFAULT_HEIGHT,
  MOBILE_HEADER_GAP,
  MOBILE_HEADER_HEADING_TRACKING,
  MOBILE_HEADER_ICON_BUTTON,
  MOBILE_HEADER_ICON_MIN_WIDTH,
  MOBILE_HEADER_RIGHT_GAP,
  MOBILE_HEADER_SIDE_PAD,
  MOBILE_HEADER_SLOTS_MIN,
  MOBILE_HEADER_TITLE_GAP,
  MOBILE_HEADER_TITLE_PAD_X,
  MOBILE_HEADER_TITLE_PAD_Y,
  mobileHeaderLook,
  mobileHeaderSidePadding,
  resolveMobileHeaderAlign,
  resolveMobileHeaderBackLabel,
  type ToneMobileHeaderAlign,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";

export {
  MOBILE_HEADER_BACK_GAP,
  MOBILE_HEADER_BACK_ICON,
  MOBILE_HEADER_BORDER_WIDTH,
  MOBILE_HEADER_DEFAULT_HEIGHT,
  MOBILE_HEADER_GAP,
  MOBILE_HEADER_HEADING_TRACKING,
  MOBILE_HEADER_ICON_BUTTON,
  MOBILE_HEADER_ICON_MIN_WIDTH,
  MOBILE_HEADER_RIGHT_GAP,
  MOBILE_HEADER_SIDE_PAD,
  MOBILE_HEADER_SLOTS_MIN,
  MOBILE_HEADER_TITLE_GAP,
  MOBILE_HEADER_TITLE_PAD_X,
  MOBILE_HEADER_TITLE_PAD_Y,
  mobileHeaderLook,
  mobileHeaderSidePadding,
  resolveMobileHeaderAlign,
  resolveMobileHeaderBackLabel,
} from "../looks";
export type { MobileHeaderLookOptions, ToneMobileHeaderAlign } from "../looks";

export interface ToneMobileHeaderProps {
  /** Header title (string or custom node). */
  title: JSX.Element | JSX.Element[] | string;
  /** Optional subtitle under the title (13pt muted, single line). */
  subtitle?: JSX.Element | JSX.Element[] | string;
  /** Leading slot; when omitted and `onBack` is given, a back button is rendered. */
  left?: JSX.Element | JSX.Element[];
  /** Trailing action slot. */
  right?: JSX.Element | JSX.Element[];
  /** Renders the touch-friendly back button when `left` is omitted. */
  onBack?: () => void;
  /** Makes the title block a pressable button (e.g. a workspace switcher). */
  onTitleClick?: () => void;
  /** Reader name of the back button (default 返回 / Back). */
  backLabel?: string;
  /** `center` when a leading slot exists, else `left`; explicit value overrides. */
  align?: ToneMobileHeaderAlign;
  /** Pin the bar to the top of its scroll viewport (default true; false → relative). */
  sticky?: boolean;
  /** Draw the 1pt `tone-rail` bottom rule (default true). */
  bordered?: boolean;
  /** Add the top safe-area inset as padding. */
  safeTop?: boolean;
  /** Accepted for parity: NSH has no CSS view-transition names to persist. */
  persistViewTransition?: boolean;
  /** Locale for the default back label (`zh*` → 返回). */
  locale?: string;
  /** Extra classes appended after the look's. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Root test ID; suffixes listed in the docs. */
  testID?: string;
  /** Extra root style merged last. */
  style?: ViewStyle;
}

/**
 * ToneMobileHeader: plain mobile navigation bar with back button, centred or
 * start-aligned title block, optional title press and trailing action slot.
 */
export function ToneMobileHeader(props: ToneMobileHeaderProps): JSX.Element {
  const look = mobileHeaderLook({
    align: () => props.align,
    hasLeft: () => props.left !== undefined || props.onBack !== undefined,
    sticky: () => props.sticky,
    bordered: () => props.bordered,
    safeTop: () => props.safeTop,
    locale: () => props.locale,
    backLabel: () => props.backLabel,
    style: () => props.style,
  });
  const hoveredBack = signal(false);
  const hoveredTitle = signal(false);
  const aligned = (): ToneMobileHeaderAlign => look.align;
  const hasLeftSlot = (): boolean => props.left !== undefined || props.onBack !== undefined;
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const leading = (): JSX.Element | null => {
    if (props.left !== undefined) {
      return (
        <View testID={base("left")} style={look.leftSlotStyle}>
          {props.left}
        </View>
      );
    }
    if (props.onBack !== undefined) {
      return (
        <View testID={base("left")} style={look.leftSlotStyle}>
          <Button
            testID={base("back")}
            accessibilityLabel={look.backLabel}
            style={look.backButtonStyle(hoveredBack())}
            focusVisibleStyle={look.focusVisibleStyle}
            onMouseEnter={() => hoveredBack.set(true)}
            onMouseLeave={() => hoveredBack.set(false)}
            onPress={() => props.onBack?.()}
          >
            <View testID={base("back-icon")} style={{ transform: look.rtl ? "scaleX(-1)" : undefined, alignItems: "center", justifyContent: "center" }}>
              <ToneIcon
                name="chevron-left"
                size={MOBILE_HEADER_BACK_ICON}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={look.backIconTint}
              />
            </View>
          </Button>
        </View>
      );
    }
    return null;
  };

  const titleBody = (): JSX.Element => (
    <>
      {typeof props.title === "string" ? (
        <Text testID={base("title")} style={look.titleStyle}>
          {props.title}
        </Text>
      ) : (
        <View testID={base("title")} style={{ maxWidth: "100%" }}>
          {props.title}
        </View>
      )}
      {props.subtitle !== undefined ? (
        typeof props.subtitle === "string" ? (
          <Text testID={base("subtitle")} style={look.subtitleStyle}>
            {props.subtitle}
          </Text>
        ) : (
          <View testID={base("subtitle")} style={{ maxWidth: "100%" }}>
            {props.subtitle}
          </View>
        )
      ) : null}
    </>
  );

  const titleBlock = (): JSX.Element =>
    props.onTitleClick !== undefined ? (
      <Button
        testID={base("title-button")}
        accessibilityLabel={typeof props.title === "string" ? props.title : undefined}
        style={look.titleButtonStyle(hoveredTitle())}
        focusVisibleStyle={look.focusVisibleStyle}
        onMouseEnter={() => hoveredTitle.set(true)}
        onMouseLeave={() => hoveredTitle.set(false)}
        onPress={() => props.onTitleClick?.()}
      >
        <View style={{ alignItems: aligned() === "center" ? "center" : "flex-start", maxWidth: "100%" }}>
          {titleBody()}
        </View>
      </Button>
    ) : (
      <View style={{ alignItems: aligned() === "center" ? "center" : "flex-start", maxWidth: "100%" }}>
        {titleBody()}
      </View>
    );

  const rightNode = (): JSX.Element | null =>
    props.right !== undefined ? (
      <View testID={base("right")} style={look.rightSlotStyle}>
        {props.right}
      </View>
    ) : aligned() === "center" ? (
      <View testID={base("right-spacer")} style={look.rightSlotStyle} />
    ) : null;

  const leftNode = (): JSX.Element | null =>
    leading() ?? (aligned() === "center" ? <View testID={base("left-spacer")} style={{ ...look.leftSlotStyle, minWidth: MOBILE_HEADER_SLOTS_MIN }} /> : null);

  return (
    <View
      testID={props.testID}
      role="header"
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View
        testID={base("edge")}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={look.edgeLayerStyle}
      >
        {look.edgeSliceCount > 0 ? (
          <>
            <View testID={base("edge-slice-0")} style={look.edgeSliceStyle(0)} />
            <View testID={base("edge-slice-1")} style={look.edgeSliceStyle(1)} />
            <View testID={base("edge-slice-2")} style={look.edgeSliceStyle(2)} />
            <View testID={base("edge-slice-3")} style={look.edgeSliceStyle(3)} />
          </>
        ) : null}
      </View>
      {leftNode()}
      <View testID={base("title-block")} style={look.titleBlockStyle}>
        {titleBlock()}
      </View>
      {rightNode()}
    </View>
  );
}

export const MobileHeader = ToneMobileHeader;
export type MobileHeaderProps = ToneMobileHeaderProps;
export default ToneMobileHeader;
