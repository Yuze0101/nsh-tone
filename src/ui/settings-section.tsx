/**
 * ToneSettingsSection — Tone UI's responsive settings row (catalog "Settings
 * Section" 设置区块, registry item `navigation`, source module `shells`) on
 * NSH `View` and `Text`.
 *
 * Two columns from the 768pt `md` window width up (left third: title row
 * with optional status and a muted hint; right two thirds: the surface and
 * body) and stacked below 768pt. The right side wraps children in the
 * `.tone-card` surface by default (`surface` true: card fill, 1pt
 * `tone-border`, 16pt continuous corners, `shadowCard`, clipped, 20pt body
 * padding) with an optional footer bar inside the card (subtle fill, subtle
 * top rule, wrapping space-between row). `surface={false}` renders children
 * bare; `bordered` adds a 24pt top pad and 1pt `tone-border` top rule.
 *
 * NSH deviations are documented in the source header of
 * `looks/settings-section.ts`: the `md:` breakpoint reads
 * `windowSize().width` (or `viewportWidth`) instead of a CSS media query; the
 * title uses `role="header"` level 2 instead of an HTML `<h2>`; `class` /
 * `className`, `contentClassName`, `testID`, `style` and `viewportWidth` are
 * NSH additions.
 */
import { Text, View, type JSX, type ViewStyle } from "nsh";
import {
  settingsSectionLook,
  type Live,
} from "../looks/settings-section";

export interface ToneSettingsSectionProps {
  /** Group heading rendered in the left column on desktop, on top when stacked. */
  title: JSX.Element | JSX.Element[] | string;
  /** Optional concise hint or policy summary. */
  hint?: JSX.Element | JSX.Element[] | string;
  /** Optional status pill or metadata next to the title. */
  status?: JSX.Element | JSX.Element[] | string;
  /** Optional footer bar inside the card surface (e.g. save action + updated time). */
  footer?: JSX.Element | JSX.Element[] | string;
  /** Wrap children in the card surface (default true). */
  surface?: boolean;
  /** Render a top hairline divider and top padding above the section (default false). */
  bordered?: boolean;
  /** Window width used for the 768pt `md` breakpoint (NSH addition; defaults to `windowSize().width`). */
  viewportWidth?: number;
  /** Extra classes on the root. */
  class?: string;
  className?: string;
  /** Extra classes on the card body (or bare body when `surface={false}`). */
  contentClassName?: string;
  /** Root test ID; suffixes `-title`, `-hint`, `-status`, `-card`, `-content`, `-footer`. */
  testID?: string;
  /** Extra root style merged last. */
  style?: Live<ViewStyle | undefined>;
  children?: JSX.Element | JSX.Element[];
}

/**
 * ToneSettingsSection: a responsive settings row with a title/hint column
 * and a card surface (or bare body) holding the controls and an optional
 * footer bar.
 */
export function ToneSettingsSection(props: ToneSettingsSectionProps): JSX.Element {
  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;
  const look = settingsSectionLook({
    surface: () => props.surface ?? true,
    bordered: () => !!props.bordered,
    viewportWidth: () => props.viewportWidth,
    style: () => (typeof props.style === "function" ? props.style() : props.style),
  });
  const surface = (): boolean => props.surface !== false;

  const body = (): JSX.Element => (
    <View
      testID={surface() ? base("content") : base("body")}
      class={props.contentClassName}
      style={surface() ? look.contentStyle : look.flatStyle}
    >
      {props.children}
    </View>
  );

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View style={look.leftStyle}>
        <View style={look.titleRowStyle}>
          {typeof props.title === "string" ? (
            <Text testID={base("title")} role="header" accessibilityLevel={2} style={look.titleStyle}>
              {props.title}
            </Text>
          ) : (
            <View testID={base("title")}>{props.title}</View>
          )}
          <If when={props.status !== undefined}>
            {() => (
              <View testID={base("status")} style={look.statusStyle}>
                {props.status}
              </View>
            )}
          </If>
        </View>
        <If when={props.hint !== undefined}>
          {() =>
            typeof props.hint === "string" ? (
              <Text testID={base("hint")} style={look.hintStyle}>
                {props.hint}
              </Text>
            ) : (
              <View testID={base("hint")}>{props.hint}</View>
            )
          }
        </If>
      </View>

      <View style={look.rightStyle}>
        <If when={surface()}>
          {() => (
            <View testID={base("card")} style={look.cardStyle}>
              {body()}
              <If when={props.footer !== undefined}>
                {() => (
                  <View testID={base("footer")} style={look.footerStyle}>
                    {props.footer}
                  </View>
                )}
              </If>
            </View>
          )}
        </If>
        <If when={!surface()}>{() => body()}</If>
      </View>
    </View>
  );
}

export type SettingsSectionProps = ToneSettingsSectionProps;
export const SettingsSection = ToneSettingsSection;
export default ToneSettingsSection;

export {
  SETTINGS_SECTION_BORDER_PAD_TOP,
  SETTINGS_SECTION_FOOTER_PAD_Y,
  SETTINGS_SECTION_GAP,
  SETTINGS_SECTION_LEFT_GAP,
  SETTINGS_SECTION_MD_BREAKPOINT,
  SETTINGS_SECTION_STACK_GAP,
  SETTINGS_SECTION_TITLE_GAP,
  isSettingsSectionWide,
  settingsSectionLook,
} from "../looks/settings-section";
export type { SettingsSectionLookOptions } from "../looks/settings-section";
