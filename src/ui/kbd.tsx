/**
 * ToneKbd — Tone UI's keyboard shortcut hints: one or more keycaps on plain
 * `View` + `Text` (no base Kbd; bucket B composite) styled by `looks/kbd.ts`.
 *
 * A single `label` / `children` renders one cap; `keys` renders a row of caps
 * with an optional `separator` text ("+" or "/"); variants keycap (raised
 * paper with hairline and shadowXs), outline (hairline only) and flat (muted
 * fill); sizes 18 / 22 / 26pt; text uses `font-kbd` at 500 with tabular
 * numerals. Purely informational, non-focusable; a `keys` row groups into one
 * reader label (joined by spaces unless `accessibilityLabel` overrides).
 */
import { Text, View, type JSX, type TextStyle, type ViewStyle } from "nsh";
import {
  kbdLook,
  read,
  type Live,
  type ToneKbdSize,
  type ToneKbdVariant,
} from "../looks";

export type { ToneKbdSize, ToneKbdVariant };

export interface ToneKbdProps {
  /** Single key label (e.g. "Esc", "⌘K"). */
  label?: string;
  /** Custom content inside a single keycap (overrides `label`). */
  children?: JSX.Element;
  /** Shortcut as separate keys (e.g. `["⌘", "K"]`); overrides label/children. */
  keys?: ReadonlyArray<string>;
  /** Text rendered between keycaps when `keys` has several entries (e.g. "+"). */
  separator?: string;
  /** `keycap` (default raised paper), `outline` (hairline only), `flat` (muted fill). */
  variant?: Live<ToneKbdVariant | undefined>;
  /** `sm` 18pt / `md` 22pt (default) / `lg` 26pt. */
  size?: Live<ToneKbdSize | undefined>;
  /** Reader label for the whole shortcut (defaults to `keys` joined by spaces). */
  accessibilityLabel?: string | null;
  testID?: string;
  /** Extra styles on the row wrapper. */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes on the row wrapper. */
  class?: string;
}

function KbdCap(props: {
  testID?: string;
  label?: string;
  children?: JSX.Element;
  style: ViewStyle;
  textStyle: TextStyle;
}) {
  return (
    <View testID={props.testID} style={props.style}>
      {props.children !== undefined ? (
        props.children
      ) : props.label !== undefined ? (
        <Text class="font-kbd" style={props.textStyle}>{props.label}</Text>
      ) : null}
    </View>
  );
}

export function ToneKbd(props: ToneKbdProps) {
  const look = kbdLook({
    variant: () => read(props.variant) as ToneKbdVariant | undefined,
    size: () => read(props.size) as ToneKbdSize | undefined,
  });
  const keys = () => (props.keys !== undefined && props.keys.length > 0 ? props.keys : undefined);
  const rowLabel = () => {
    if (props.accessibilityLabel !== undefined) return props.accessibilityLabel ?? undefined;
    if (keys() !== undefined) return keys()!.join(" ");
    return undefined;
  };
  const rowStyle = (): ViewStyle => ({
    flexDirection: "row",
    alignItems: "center",
    gap: look.gap,
    alignSelf: "flex-start",
    ...(read(props.style) ?? {}),
  });

  if (keys() !== undefined) {
    const items: JSX.Element[] = [];
    keys()!.forEach((key, index) => {
      items.push(
        <KbdCap
          testID={props.testID ? `${props.testID}-cap-${index}` : undefined}
          label={key}
          style={look.capStyle}
          textStyle={look.textStyle}
        />,
      );
      if (props.separator !== undefined && index < keys()!.length - 1) {
        items.push(
          <Text
            testID={props.testID ? `${props.testID}-sep-${index}` : undefined}
            class="font-kbd"
            style={look.separatorStyle}
          >
            {props.separator}
          </Text>,
        );
      }
    });
    return (
      <View
        testID={props.testID}
        class={props.class}
        style={rowStyle()}
        accessible={rowLabel() != null ? true : undefined}
        accessibilityLabel={rowLabel()}
      >
        {items}
      </View>
    );
  }

  return (
    <View
      testID={props.testID}
      class={props.class}
      style={rowStyle()}
      accessible={props.accessibilityLabel != null ? true : undefined}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
    >
      <KbdCap
        testID={props.testID ? `${props.testID}-cap-0` : undefined}
        label={props.label}
        children={props.children}
        style={look.capStyle}
        textStyle={look.textStyle}
      />
    </View>
  );
}

export default ToneKbd;
