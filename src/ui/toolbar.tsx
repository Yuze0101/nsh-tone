/**
 * ToneToolbar / ToneToolbarGroup / ToneToolbarSeparator — Tone UI's toolbar
 * on `nsh/base` `Toolbar`, `ToolbarGroup` and `ToolbarSeparator` with the
 * look in `looks/toolbar.ts`.
 *
 * `nsh/base` owns the toolbar semantics and keyboard: role toolbar named by
 * `accessibilityLabel`, one Tab stop whose arrow keys (along `axis`) move
 * between the Buttons, Toggles and Links at any depth, Home/End, and
 * Space/Return to press the focused item; groups are named `group` roles and
 * separators are not focus stops. `ToneToolbar` supplies the raised/outline/
 * ghost surface, sm/md/lg padding and gaps, horizontal/vertical axis and
 * fullWidth/wrap layout.
 */
import type { JSX, ViewStyle } from "nsh";
import { Toolbar, ToolbarGroup, ToolbarSeparator } from "nsh/base";
import {
  read,
  toolbarGroupLook,
  toolbarLook,
  toolbarSeparatorLook,
  type Live,
  type ToneToolbarOrientation,
  type ToneToolbarSeparatorOrientation,
  type ToneToolbarSeparatorSize,
  type ToneToolbarSize,
  type ToneToolbarVariant,
} from "../looks";

export type {
  ToneToolbarOrientation,
  ToneToolbarSeparatorOrientation,
  ToneToolbarSeparatorSize,
  ToneToolbarSize,
  ToneToolbarVariant,
};

export interface ToneToolbarProps {
  /** A bar's items: ToneButtons, ToneToggles, ToneToggleGroups, groups, separators and other controls. */
  children?: JSX.Element;
  /** `horizontal` (default row, Left/Right arrows) or `vertical` (column, Up/Down). Fixed when made. */
  orientation?: ToneToolbarOrientation;
  /** `raised` (default paper + hairline + shadowXs), `outline` (paper + strong hairline), `ghost` (no surface). */
  variant?: Live<ToneToolbarVariant | undefined>;
  /** Padding 3/4/6pt and gaps 2/4/6pt for sm/md/lg; pass matching size to items. */
  size?: Live<ToneToolbarSize | undefined>;
  /** Stretch across the parent instead of hugging its content. */
  fullWidth?: boolean;
  /** Let horizontal items wrap onto multiple rows. */
  wrap?: boolean;
  /** Disable every item in the bar (base semantics: no presses or Tab stop, dimmed for readers). */
  disabled?: boolean;
  /** Reader name for the bar, e.g. "Formatting". */
  accessibilityLabel?: string | null;
  testID?: string;
  /** Extra bar style. */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes appended to the bar. */
  class?: string;
}

export function ToneToolbar(props: ToneToolbarProps) {
  const orientation = props.orientation ?? "horizontal";
  const look = toolbarLook({
    variant: props.variant,
    size: props.size,
    orientation,
    fullWidth: props.fullWidth,
    wrap: props.wrap,
    style: props.style,
  });
  return (
    <Toolbar
      axis={orientation}
      disabled={!!props.disabled}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      testID={props.testID}
      class={props.class}
      style={look.style}
    >
      {props.children}
    </Toolbar>
  );
}

export interface ToneToolbarGroupProps {
  children?: JSX.Element;
  /** Match the toolbar: `horizontal` (default row) or `vertical` (column). */
  orientation?: ToneToolbarOrientation;
  /** Spacing between items (default 2pt). */
  gap?: Live<number | undefined>;
  /** Disable every item of the group. */
  disabled?: boolean;
  /** Reader name for the group, e.g. "History". */
  accessibilityLabel?: string | null;
  testID?: string;
  style?: Live<ViewStyle | undefined>;
  class?: string;
}

export function ToneToolbarGroup(props: ToneToolbarGroupProps) {
  const orientation = props.orientation ?? "horizontal";
  const look = toolbarGroupLook({ orientation, gap: props.gap, style: props.style });
  return (
    <ToolbarGroup
      disabled={!!props.disabled}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      testID={props.testID}
      class={props.class}
      style={look.style}
    >
      {props.children}
    </ToolbarGroup>
  );
}

export interface ToneToolbarSeparatorProps {
  /** Line direction: `vertical` (default, 1×16/20/24pt) or `horizontal` (1px across a vertical bar). */
  orientation?: Live<ToneToolbarSeparatorOrientation | undefined>;
  /** Length of a vertical rule: sm 16 / md 20 / lg 24pt. */
  size?: Live<ToneToolbarSeparatorSize | undefined>;
  testID?: string;
  style?: Live<ViewStyle | undefined>;
  class?: string;
}

export function ToneToolbarSeparator(props: ToneToolbarSeparatorProps) {
  const look = toolbarSeparatorLook({ orientation: props.orientation, size: props.size, style: props.style });
  return <ToolbarSeparator testID={props.testID} class={props.class} style={look.style} />;
}

export default ToneToolbar;
