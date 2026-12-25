/**
 * ToneDescriptions — Tone UI's structured key-value metadata list on NSH
 * Views, Text and ToneCopyButton.
 *
 * Renders Tone's bordered metadata card (see `descriptionsLook`): a card
 * surface with an optional header (15pt/600 tracked title + trailing extras),
 * and a responsive CSS grid of cells with 1pt subtle hairlines (bordered) or
 * a spaced grid (unbordered). Each item has a 13pt/500 muted label and a
 * 14pt/500 tabular ink value with an optional mono font, `span` (1–4 or
 * `full`, clamped to the responsive column count), empty fallback (`—` by
 * default), and a ghost Copy button when `copyable` (a boolean uses a
 * string/number value; a string supplies explicit copy text). Columns follow
 * Tone's breakpoints: 1 below 640pt, up to 2 at 640–1023pt, requested count
 * from 1024pt. `layout` stacks label above value or puts them on one baseline;
 * `density` adjusts cell padding.
 */
import { Text, View, locale as nshLocale, type JSX, type ViewStyle } from "nsh";
import {
  descriptionsLook,
  read,
  type Live,
  type ToneDescriptionSpan,
  type ToneDescriptionsColumnCount,
  type ToneDescriptionsDensity,
  type ToneDescriptionsLayout,
} from "../looks";
import { ToneCopyButton } from "./copy-button";

export type { ToneDescriptionSpan, ToneDescriptionsColumnCount, ToneDescriptionsDensity, ToneDescriptionsLayout };

export interface ToneDescriptionItem {
  /** Stable id used in the item testID (`-item-${id}`); falls back to the index. */
  id?: string;
  /** Key label: a string (13pt/500 muted style) or JSX rendered as given. */
  label: string | JSX.Element;
  /** Value: a string/number (14pt/500 tabular ink style), JSX, or null/undefined/"" for the empty fallback. */
  value?: string | number | JSX.Element | null;
  /** Column span: 1–4 or "full", clamped to the responsive column count. */
  span?: ToneDescriptionSpan;
  /** Mono font for string/number values. */
  mono?: boolean;
  /** Show a ghost Copy button: `true` copies a string/number value; a string copies that text instead. */
  copyable?: boolean | string;
}

export interface ToneDescriptionsProps {
  /** Optional header title: a string (15pt/600 style) or JSX. */
  title?: string | JSX.Element;
  /** Optional trailing element in the header row. */
  extra?: JSX.Element;
  /** Key-value items. */
  items: ReadonlyArray<ToneDescriptionItem>;
  /** Desktop column count (responsive below 1024pt); default 2. */
  columns?: ToneDescriptionsColumnCount;
  /** `"vertical"` (label above value) or `"horizontal"` (baseline row). */
  layout?: ToneDescriptionsLayout;
  /** Cell padding: `"compact"` 14/8, `"default"` cardP/12, `"spacious"` cardP/16. */
  density?: ToneDescriptionsDensity;
  /** Card surface with hairline grid (default `true`); `false` is a spaced plain grid. */
  bordered?: boolean;
  /** Shown when a value is null, undefined or "" (default `"—"`). */
  emptyFallback?: string | JSX.Element;
  /** Copy locale for the Copy button labels; defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Accessible name for the descriptions root. */
  accessibilityLabel?: string | null;
  /** Extra style on the root (over the look's). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Root id; header `-header` (`-title`, `-extra`), grid `-grid`, item `-item-${id|index}` (`-label`, `-value`, `-copy`). */
  testID?: string;
}

function hasNode(node: unknown): boolean {
  return node !== undefined && node !== null && node !== "";
}

export function ToneDescriptions(props: ToneDescriptionsProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().toLowerCase().startsWith("zh");

  const look = descriptionsLook({
    columns: () => props.columns,
    layout: () => props.layout,
    density: () => props.density,
    bordered: () => props.bordered,
    style: props.style,
  });

  const renderLabel = (item: ToneDescriptionItem, itemBase: string | undefined) => {
    const labelId = itemBase ? `${itemBase}-label` : undefined;
    if (typeof item.label === "string") {
      return (
        <Text testID={labelId} style={look.labelStyle}>
          {item.label}
        </Text>
      );
    }
    return (
      <View testID={labelId} style={look.labelWrapStyle}>
        {item.label}
      </View>
    );
  };

  const renderValue = (item: ToneDescriptionItem, itemBase: string | undefined) => {
    const valueId = itemBase ? `${itemBase}-value` : undefined;
    const isEmpty = item.value === null || item.value === undefined || item.value === "";
    const display = isEmpty ? (props.emptyFallback ?? "—") : item.value;
    if (typeof display === "string" || typeof display === "number") {
      return (
        <Text testID={valueId} style={look.valueTextStyle(item.mono)}>
          {String(display)}
        </Text>
      );
    }
    return (
      <View testID={valueId} style={look.valueWrapStyle}>
        {display}
      </View>
    );
  };

  const copyTextFor = (item: ToneDescriptionItem): string | null => {
    if (typeof item.copyable === "string") return item.copyable;
    if (item.copyable && (typeof item.value === "string" || typeof item.value === "number")) {
      return String(item.value);
    }
    return null;
  };

  const renderRoot = () => {
    const hasTitle = hasNode(props.title);
    const hasExtra = props.extra !== undefined && props.extra !== null;
    const items = props.items;
    return (
      <View
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel ?? undefined}
        class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
        style={look.rootStyle}
      >
        {hasTitle || hasExtra ? (
          <View testID={base("header")} style={look.headerStyle}>
            {hasTitle ? (
              typeof props.title === "string" ? (
                <Text testID={base("title")} style={look.titleStyle}>
                  {props.title}
                </Text>
              ) : (
                <View testID={base("title")}>{props.title}</View>
              )
            ) : null}
            {hasExtra ? (
              <View testID={base("extra")} style={look.extraStyle}>
                {props.extra}
              </View>
            ) : null}
          </View>
        ) : null}
        <View testID={base("grid")} style={look.gridStyle}>
          {items.map((item, idx) => {
            const itemId = base(`item-${item.id ?? idx}`);
            const isEmpty = item.value === null || item.value === undefined || item.value === "";
            const copyText = copyTextFor(item);
            return (
              <View testID={itemId} style={look.cellStyle(item.span)}>
                {renderLabel(item, itemId)}
                <View style={look.valueRowStyle}>
                  {renderValue(item, itemId)}
                  {copyText && !isEmpty ? (
                    <ToneCopyButton
                      testID={itemId ? `${itemId}-copy` : undefined}
                      text={copyText}
                      variant="ghost"
                      size="sm"
                      label={isZh() ? "复制" : "Copy"}
                      copiedLabel={isZh() ? "已复制" : "Copied"}
                      style={look.copyStyle}
                    />
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return <>{renderRoot()}</>;
}

export const Descriptions = ToneDescriptions;
export type DescriptionItem = ToneDescriptionItem;
export type DescriptionsProps = ToneDescriptionsProps;
export default ToneDescriptions;
