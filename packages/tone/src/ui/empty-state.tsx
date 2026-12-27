/**
 * ToneEmptyState — Tone UI's lightweight borderless empty well on NSH Views,
 * Text, Canvas and ToneIcon.
 *
 * Renders Tone's `.tone-empty-well` (see `emptyStateLook`): a centred column on
 * `tone-bg-subtle` with 16pt continuous corners, no border and 24/40pt
 * padding (16/24 compact). The top block is either a 40×40 paper icon box
 * (1pt `tone-border`, `surface` fill, `shadowXs`, 18pt secondary glyph) or one
 * of eight 96×64 architectural illustrations drawn on NSH Canvas with theme
 * tokens (so theme switches redraw); a 15pt/600 tracked ink title, an optional
 * 14pt/400 muted description (max 384pt) and an optional wrapping action row.
 */
import { Canvas, Text, View, type JSX, type ViewStyle } from "nsh";
import { read, type Live } from "../looks";
import {
  drawEmptyStateIllustration,
  EMPTY_STATE_ILLUSTRATION_HEIGHT,
  EMPTY_STATE_ILLUSTRATION_WIDTH,
  emptyStateLook,
  resolveEmptyStateIllustration,
  type ToneEmptyIllustrationVariant,
} from "../looks/empty-state";
import { ToneIcon, type ToneIconName } from "../icons";

export type ToneEmptyStateRole = "status" | "alert" | "region" | "none";
export type ToneEmptyStateHeadingAs = "div" | "h2" | "h3" | "h4";

export interface ToneEmptyStateProps {
  /** Leading glyph: a bundled Lucide name (18pt in the 40×40 box, secondary ink) or custom JSX. */
  icon?: ToneIconName | JSX.Element;
  /** Illustration variant when no `icon` is given (default `"empty"`). */
  illustration?: ToneEmptyIllustrationVariant;
  /** Semantic heading level for the title; accepted for Tone parity (NSH renders Text). */
  headingAs?: ToneEmptyStateHeadingAs;
  /** Title: 15pt/600 tracked ink. */
  title: string;
  /** Optional description: 14pt/400 muted, max 384pt, centred. */
  description?: string;
  /** Primary action element (first in the row). */
  action?: JSX.Element;
  /** Secondary action element (after the primary). */
  secondaryAction?: JSX.Element;
  /** Denser padding (16/24 instead of 24/40). */
  compact?: boolean;
  /** Accessibility role (default `"status"`). */
  role?: ToneEmptyStateRole;
  /** Copy locale (parity; Tone has no built-in copy). */
  locale?: Live<string | undefined>;
  /** Extra style on the root well (over the look's). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Root id; illustration `-illustration`, icon `-icon`, title `-title`, description `-description`, actions `-actions`. */
  testID?: string;
}

export function ToneEmptyState(props: ToneEmptyStateProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const look = emptyStateLook({ compact: () => props.compact, style: props.style });
  const variant = (): ToneEmptyIllustrationVariant => resolveEmptyStateIllustration(props.illustration);
  const resolvedRole = (): ToneEmptyStateRole => props.role ?? "status";

  const renderIcon = (): JSX.Element => (
    <View
      testID={base("icon")}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={look.iconBoxStyle}
    >
      {typeof props.icon === "string" ? (
        <ToneIcon
          name={props.icon as ToneIconName}
          size={look.iconSize}
          strokeWidth={1.5}
          absoluteStrokeWidth
          tint={look.iconTint}
        />
      ) : (
        props.icon
      )}
    </View>
  );

  const renderIllustration = (): JSX.Element => (
    <View testID={base("illustration-wrap")} style={look.illustrationWrapStyle}>
      <Canvas
        testID={base("illustration")}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={look.illustrationStyle}
        draw={(cx, { width, height }) => {
          cx.save();
          cx.scale(width / EMPTY_STATE_ILLUSTRATION_WIDTH, height / EMPTY_STATE_ILLUSTRATION_HEIGHT);
          drawEmptyStateIllustration(cx, variant());
          cx.restore();
        }}
      />
    </View>
  );

  const renderRoot = () => {
    const showActions = props.action !== undefined || props.secondaryAction !== undefined;
    return (
      <View
        testID={props.testID}
        role={resolvedRole()}
        class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
        style={look.rootStyle}
      >
        {props.icon !== undefined ? renderIcon() : renderIllustration()}
        <Text testID={base("title")} style={look.titleStyle}>
          {props.title}
        </Text>
        {props.description !== undefined && props.description !== "" ? (
          <Text testID={base("description")} style={look.descriptionStyle}>
            {props.description}
          </Text>
        ) : null}
        {showActions ? (
          <View testID={base("actions")} style={look.actionsStyle}>
            {props.action}
            {props.secondaryAction}
          </View>
        ) : null}
      </View>
    );
  };

  return <>{renderRoot()}</>;
}

export const EmptyState = ToneEmptyState;
export type EmptyStateRole = ToneEmptyStateRole;
export type EmptyStateHeadingAs = ToneEmptyStateHeadingAs;
export type EmptyStateProps = ToneEmptyStateProps;
export default ToneEmptyState;

export {
  drawEmptyStateIllustration,
  emptyStateIllustrationPalette,
  emptyStateLook,
  resolveEmptyStateIllustration,
  EMPTY_STATE_ACTIONS_GAP,
  EMPTY_STATE_ACTIONS_MARGIN,
  EMPTY_STATE_COMPACT_PADDING_X,
  EMPTY_STATE_COMPACT_PADDING_Y,
  EMPTY_STATE_DESCRIPTION_MARGIN,
  EMPTY_STATE_DESCRIPTION_MAX_WIDTH,
  EMPTY_STATE_DESCRIPTION_SIZE,
  EMPTY_STATE_ICON_BOX_SIZE,
  EMPTY_STATE_ICON_SIZE,
  EMPTY_STATE_ILLUSTRATION_HEIGHT,
  EMPTY_STATE_ILLUSTRATION_WIDTH,
  EMPTY_STATE_PADDING_X,
  EMPTY_STATE_PADDING_Y,
  EMPTY_STATE_TOP_GAP,
  EMPTY_STATE_TITLE_SIZE,
  EMPTY_STATE_VARIANTS,
} from "../looks/empty-state";
export type {
  EmptyStateIllustrationPalette,
  EmptyStateLookOptions,
  ToneEmptyIllustrationVariant,
} from "../looks/empty-state";
