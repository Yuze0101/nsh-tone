/**
 * ToneTimeline — Tone UI's chronological event stream on NSH Views and Text.
 *
 * Renders an accessible `role="list"` column (14pt gaps) of events: each item
 * carries a 24×24 round tone node (neutral 8pt ring, success check, info,
 * warning triangle, destructive/danger circle-x, ai cpu, or a custom icon),
 * a 1pt per-item connector that meets the next node across the gap and stops
 * before the last node, a wrapping baseline header with the 14pt/500 ink
 * title, optional badge and 13pt tabular muted time, an optional 14pt muted
 * detail at body leading and an optional 13pt muted meta slot. `animateOnMount`
 * is accepted for Tone parity; NSH renders the stream statically.
 */
import { Text, View, type JSX, type ViewStyle } from "nsh";
import {
  timelineLook,
  timelineNodeIcon,
  timelineNodeIconSize,
  timelineNodeInk,
  type ToneTimelineTone,
} from "../looks";
import { ToneIcon } from "../icons";

export type { ToneTimelineTone };

export interface ToneTimelineItem {
  /** Stable item key used in testIDs (`-item-${id}`). */
  id: string;
  /** Event title (14pt/500 ink). */
  title: string;
  /** Event time on the right of the header (13pt tabular muted). */
  time: string;
  /** Optional supporting line under the header (14pt muted, body leading). */
  detail?: string;
  /** Optional custom node glyph instead of the tone icon. */
  icon?: JSX.Element;
  /** Optional badge next to the title (non-shrinking). */
  badge?: JSX.Element;
  /** Optional meta slot under the detail (13pt muted). */
  meta?: string | number | JSX.Element;
  /** Semantic tone (default `neutral`; `danger` aliases `destructive`). */
  tone?: ToneTimelineTone;
}

export interface ToneTimelineProps {
  /** Event entries in chronological order. */
  items: ReadonlyArray<ToneTimelineItem>;
  /** Accepted for Tone parity; NSH renders items statically without stagger/exit motion. */
  animateOnMount?: boolean;
  /** Accessible name of the list landmark. */
  accessibilityLabel?: string | null;
  /** Extra root classes. */
  class?: string;
  /** Extra root classes (Tone parity). */
  className?: string;
  /** Extra root styles. */
  style?: ViewStyle;
  /** Root id; suffixes: `-item-${id}` (`-connector`, `-node` (`-node-icon` / `-node-ring` / `-node-custom`), `-header` (`-title-group`, `-title`, `-badge`), `-time`, `-detail`, `-meta` (`-meta-text`)). */
  testID?: string;
}

export function ToneTimeline(props: ToneTimelineProps) {
  const look = timelineLook({ style: props.style });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const cls = () => {
    const parts = [props.class, props.className].filter((c) => typeof c === "string" && c.length > 0);
    return parts.length > 0 ? parts.join(" ") : undefined;
  };

  const itemView = (item: ToneTimelineItem, index: number, total: number) => {
    const itemBase = (suffix: string) => base(`item-${item.id}-${suffix}`);
    const isLast = index === total - 1;
    const glyph = timelineNodeIcon(item.tone);
    const hasCustom = item.icon !== undefined;
    const hasMeta = item.meta !== undefined;
    const meta = item.meta;
    return (
      <View testID={base(`item-${item.id}`)} style={look.itemStyle}>
        {isLast ? null : (
          <View
            testID={itemBase("connector")}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.connectorStyle}
          />
        )}
        <View
          testID={itemBase("node")}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.nodeStyle(item.tone)}
        >
          {hasCustom ? (
            <View testID={itemBase("node-custom")} style={look.nodeCustomStyle}>
              {item.icon}
            </View>
          ) : glyph !== null ? (
            <ToneIcon
              testID={itemBase("node-icon")}
              name={glyph}
              size={timelineNodeIconSize(item.tone)}
              absoluteStrokeWidth
              tint={timelineNodeInk(item.tone)}
            />
          ) : (
            <View testID={itemBase("node-ring")} style={look.nodeRingStyle(item.tone)} />
          )}
        </View>
        <View testID={itemBase("header")} style={look.headerStyle}>
          <View testID={itemBase("title-group")} style={look.titleGroupStyle}>
            <Text testID={itemBase("title")} style={look.titleStyle}>
              {item.title}
            </Text>
            {item.badge !== undefined ? (
              <View testID={itemBase("badge")} style={look.badgeWrapStyle}>
                {item.badge}
              </View>
            ) : null}
          </View>
          <Text testID={itemBase("time")} style={look.timeStyle}>
            {item.time}
          </Text>
        </View>
        {Boolean(item.detail) ? (
          <Text testID={itemBase("detail")} style={look.detailStyle}>
            {item.detail}
          </Text>
        ) : null}
        {hasMeta ? (
          <View testID={itemBase("meta")} style={look.metaStyle}>
            {typeof meta === "string" || typeof meta === "number" ? (
              <Text testID={itemBase("meta-text")} style={look.metaTextStyle}>
                {String(meta)}
              </Text>
            ) : (
              meta
            )}
          </View>
        ) : null}
      </View>
    );
  };

  const listView = () => props.items.map((item, index) => itemView(item, index, props.items.length));

  return (
    <View
      testID={props.testID}
      role="list"
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      class={cls()}
      style={look.rootStyle}
    >
      {listView()}
    </View>
  );
}

export default ToneTimeline;
