/**
 * TonePageHeader — Tone UI's standard page heading (catalog "Page Header"
 * 页头, registry item `navigation`, source module `shells`) on NSH `View` and
 * `Text`.
 *
 * A column with an 8pt gap, optional breadcrumb row, then a row that wraps
 * into a column below the 640pt `sm` window width: a flex-1 left column
 * (title row with the 25pt/600 ink display heading and optional status slot,
 * plus a 13pt muted tabular metadata row) and a right-aligned actions row.
 * `bordered` (default true) adds 20pt bottom padding and a 1pt `tone-border`
 * bottom rule.
 *
 * NSH deviations are documented in the source header of
 * `looks/page-header.ts`: the `sm:` breakpoint reads `windowSize().width`
 * (or `viewportWidth`), `headingAs` sets `accessibilityLevel` on a
 * `role="header"` title instead of an HTML tag, and `class` / `className`,
 * `testID`, `style`, `viewportWidth` and `locale` are NSH additions.
 */
import { Text, View, type JSX, type TextStyle, type ViewStyle } from "nsh";
import {
  pageHeaderLook,
  resolvePageHeaderHeadingLevel,
  type Live,
  type TonePageHeaderHeadingAs,
} from "../looks/page-header";

export type { TonePageHeaderHeadingAs };

export interface TonePageHeaderProps {
  /** Optional breadcrumb navigation (e.g. `ToneBreadcrumb`). */
  breadcrumb?: JSX.Element | JSX.Element[] | string;
  /** Primary page heading. */
  title: JSX.Element | JSX.Element[] | string;
  /** Semantic heading level for the title (default `"h1"`, mapped to `accessibilityLevel` 1–3). */
  headingAs?: TonePageHeaderHeadingAs;
  /** Optional concise status indicator or badge rendered next to the title. */
  status?: JSX.Element | JSX.Element[] | string;
  /** Optional metadata (counts, environment, timestamps). */
  meta?: JSX.Element | JSX.Element[] | string;
  /** Actions aligned right on desktop and wrapped cleanly on mobile. */
  actions?: JSX.Element | JSX.Element[] | string;
  /** Render the hairline bottom rule below the header (default true). */
  bordered?: boolean;
  /** Locale for future localized labels; falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Window width used for the 640pt `sm` breakpoint (NSH addition; defaults to `windowSize().width`). */
  viewportWidth?: number;
  /** Extra classes on the root. */
  class?: string;
  className?: string;
  /** Root test ID; suffixes `-breadcrumb`, `-title`, `-status`, `-meta`, `-actions`. */
  testID?: string;
  /** Extra root style merged last. */
  style?: Live<ViewStyle | undefined>;
}

/**
 * TonePageHeader: a page heading with breadcrumb, status, metadata and a
 * responsive actions bar.
 */
export function TonePageHeader(props: TonePageHeaderProps): JSX.Element {
  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;
  const look = pageHeaderLook({
    bordered: () => props.bordered ?? true,
    viewportWidth: () => props.viewportWidth,
    style: () => (typeof props.style === "function" ? props.style() : props.style),
  });
  const renderNode = (
    node: JSX.Element | JSX.Element[] | string,
    id: string | undefined,
    textStyle?: TextStyle
  ): JSX.Element =>
    typeof node === "string" ? (
      <Text testID={id} style={textStyle}>
        {node}
      </Text>
    ) : (
      <View testID={id} style={look.leftStyle}>
        {node}
      </View>
    );

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <If when={props.breadcrumb !== undefined}>
        {() => (
          <View testID={base("breadcrumb")} style={look.breadcrumbStyle}>
            {props.breadcrumb}
          </View>
        )}
      </If>

      <View style={look.rowStyle}>
        <View style={look.leftStyle}>
          <View style={look.titleRowStyle}>
            <Text
              testID={base("title")}
              role="header"
              accessibilityLevel={resolvePageHeaderHeadingLevel(props.headingAs)}
              style={look.titleStyle}
            >
              {props.title}
            </Text>
            <If when={props.status !== undefined}>
              {() => (
                <View testID={base("status")} style={look.statusStyle}>
                  {props.status}
                </View>
              )}
            </If>
          </View>
          <If when={props.meta !== undefined}>
            {() => (
              <View testID={base("meta")} style={look.metaRowStyle}>
                {typeof props.meta === "string" ? (
                  <Text style={look.metaStyle}>{props.meta}</Text>
                ) : (
                  props.meta
                )}
              </View>
            )}
          </If>
        </View>

        <If when={props.actions !== undefined}>
          {() => (
            <View testID={base("actions")} style={look.actionsStyle}>
              {props.actions}
            </View>
          )}
        </If>
      </View>
    </View>
  );
}

export type PageHeaderProps = TonePageHeaderProps;
export const PageHeader = TonePageHeader;
export default TonePageHeader;

export {
  PAGE_HEADER_ACTIONS_GAP,
  PAGE_HEADER_GAP,
  PAGE_HEADER_LEFT_GAP,
  PAGE_HEADER_META_GAP,
  PAGE_HEADER_PAD_BOTTOM,
  PAGE_HEADER_SM_BREAKPOINT,
  PAGE_HEADER_TITLE_GAP,
  PAGE_HEADER_TITLE_TRACKING,
  isPageHeaderNarrow,
  pageHeaderLook,
  resolvePageHeaderHeadingLevel,
} from "../looks/page-header";
export type { PageHeaderLookOptions } from "../looks/page-header";
