/**
 * ToneFieldGroup — Tone UI's grouped form fields on NSH `View`, `Text` and
 * `ToneFieldsetContext` (catalog "Field Group" 表单项分组, registry item
 * `pattern`, source module `patterns.tsx`, bucket B composite).
 *
 * A borderless fieldset (`role="group"`): full width, no border and no
 * padding, a 16pt gap between the optional header and the body. The optional
 * header (`-header`) stacks a 15pt/600 `tone-ink` legend (`-legend`) over a
 * 14pt muted description (`-description`) with a 2pt gap, 10pt bottom padding
 * and a 1pt `tone-border` bottom rule; it is shown (and the rule drawn) only
 * when `legend` or `description` is given. The body (`-body`) is a 16pt-gap
 * column for `columns={1}` (default) or a responsive two-column grid for
 * `columns={2}`: a single column below the 640pt `sm` window width and two
 * equal `minmax(0, 1fr)` tracks with a 16pt column and row gap from 640pt up.
 * `legend` and `description` accept a string (styled) or custom JSX nodes
 * (rendered as given).
 *
 * The group also provides the `ToneFieldsetContext` to its children so a
 * `disabled` group dims to 45% and disables nested `ToneField` / `ToneInput` /
 * `ToneButton` controls (ToneFieldGroup in Tone has no disabled prop; this is
 * an NSH addition). Inside a `ToneFieldset` the group inherits that
 * fieldset's `disabled` state; the group writes its own context, so a
 * caller's `ToneFieldsetContext` and the group's `disabled` do not stack.
 *
 * NSH deviations: the `sm:` breakpoint reads `windowSize().width` (or the
 * `viewportWidth` prop, an NSH addition) instead of a CSS media query;
 * `role="group"` stands in for HTML `<fieldset>` / `<legend>` (NSH has no
 * fieldset role or legend association); `class` / `className`, `testID`,
 * `style`, `viewportWidth`, `accessibleLabel` and `disabled` are NSH
 * additions.
 */
import { computed, Text, View, windowSize, type JSX, type ViewStyle } from "nsh";
import { fieldGroupLook, read, type Live, type ToneFieldGroupColumns } from "../looks";
import { ToneFieldsetContext, type ToneFieldsetContextValue } from "./form-context";

export {
  FIELD_GROUP_GAP,
  FIELD_GROUP_HEADER_GAP,
  FIELD_GROUP_HEADER_PAD_BOTTOM,
  FIELD_GROUP_SM_BREAKPOINT,
  fieldGroupLook,
  resolveFieldGroupColumns,
} from "../looks";
export type {
  FieldGroupLook,
  FieldGroupLookOptions,
  ToneFieldGroupColumns,
} from "../looks";

/** Legend or description content: a string or custom JSX. */
export type ToneFieldGroupContent = string | JSX.Element;

export interface ToneFieldGroupProps {
  /** Group heading, rendered as an HTML legend would be (15pt/600 ink; string) or as JSX. */
  legend?: ToneFieldGroupContent;
  /** Supporting copy under the legend (14pt muted; string) or JSX. */
  description?: ToneFieldGroupContent;
  /** Column count (default `1`): `2` becomes a responsive two-column grid from 640pt up. */
  columns?: Live<ToneFieldGroupColumns | undefined>;
  /** Disables the group (dims to 45%) and nested fields/controls through context (NSH addition). */
  disabled?: Live<boolean | undefined>;
  /** Reader name for the group (NSH addition; defaults to a string `legend`). */
  accessibleLabel?: string | null;
  /** Alias of `accessibleLabel` (NSH addition). */
  accessibilityLabel?: string | null;
  "aria-label"?: string | null;
  /** Window width used for the 640pt `sm` breakpoint (NSH addition; defaults to `windowSize().width`). */
  viewportWidth?: number;
  /** Extra classes on the root. */
  class?: string;
  /** Extra classes on the root (alias). */
  className?: string;
  /** Test ID prefix; suffixes below. */
  testID?: string;
  /** Extra root style merged last. */
  style?: Live<ViewStyle | undefined>;
  children?: JSX.Element | JSX.Element[];
}

function isRenderable(node: ToneFieldGroupContent | undefined | null): node is ToneFieldGroupContent {
  return node !== undefined && node !== null && node !== "";
}

/** ToneFieldGroup: a grouped fieldset with an optional ruled header and a 1/2-column responsive body. */
export function ToneFieldGroup(props: ToneFieldGroupProps): JSX.Element {
  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;
  const look = fieldGroupLook({
    columns: () => read(props.columns),
    viewportWidth: () => {
      if (props.viewportWidth !== undefined) return props.viewportWidth;
      const w = windowSize();
      return w && typeof w.width === "number" ? w.width : undefined;
    },
    disabled: () => !!read(props.disabled),
    style: () => read(props.style),
  });

  const hasHeader = computed(() => isRenderable(props.legend) || isRenderable(props.description));
  // Evaluated in JSX so signal reads inside the look getters re-run the style bindings.
  const rootStyle = () => look.rootStyle;
  const headerStyle = () => look.headerStyle;
  const bodyStyle = () => look.bodyStyle;
  const legendStyle = () => look.legendStyle;
  const descriptionStyle = () => look.descriptionStyle;
  const label = (): string | undefined =>
    props.accessibleLabel ?? props.accessibilityLabel ?? props["aria-label"] ?? (typeof props.legend === "string" ? props.legend : undefined);
  const disabled = (): boolean => !!read(props.disabled);
  const inherited = ToneFieldsetContext();
  const own: ToneFieldsetContextValue = {
    disabled: () => disabled() || !!inherited?.disabled(),
  };

  return (
    <ToneFieldsetContext.Provider value={own}>
      <View
        testID={props.testID}
        role="group"
        accessibilityLabel={label()}
        accessibilityState={{ disabled: disabled() }}
        class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
        style={rootStyle()}
      >
        <If when={hasHeader()}>
          {() => (
            <View testID={base("header")} style={headerStyle()}>
              <If when={isRenderable(props.legend)}>
                {() =>
                  typeof props.legend === "string" ? (
                    <Text testID={base("legend")} style={legendStyle()}>
                      {props.legend}
                    </Text>
                  ) : (
                    <View testID={base("legend")}>{props.legend}</View>
                  )
                }
              </If>
              <If when={isRenderable(props.description)}>
                {() =>
                  typeof props.description === "string" ? (
                    <Text testID={base("description")} style={descriptionStyle()}>
                      {props.description}
                    </Text>
                  ) : (
                    <View testID={base("description")}>{props.description}</View>
                  )
                }
              </If>
            </View>
          )}
        </If>
        <View testID={base("body")} style={bodyStyle()}>
          {props.children}
        </View>
      </View>
    </ToneFieldsetContext.Provider>
  );
}

export const FieldGroup = ToneFieldGroup;
export type FieldGroupProps = ToneFieldGroupProps;
export type FieldGroupColumns = ToneFieldGroupColumns;
export type FieldGroupContent = ToneFieldGroupContent;
export default ToneFieldGroup;
