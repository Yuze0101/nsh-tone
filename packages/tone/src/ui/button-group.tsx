/**
 * ToneButtonGroup — Tone UI's button group on NSH Views + context.
 *
 * Attached (default) lays buttons inside one raised paper host (4pt inset,
 * hairline dividers that fade out next to an active button); `attached={false}`
 * spaces them as a plain row/column. The group supplies `size` and `disabled`
 * to its `ToneButton` children through context (a child's own props win).
 * Children are read inside the provider so each `ToneButton` registers its
 * active state; dividers are static views with a 110ms opacity transition
 * (NSH has no shared-layout sliding pill).
 */
import { context, View, type JSX, type ViewStyle } from "nsh";
import {
  buttonGroupLook,
  read,
  type Live,
  type ToneButtonGroupOrientation,
  type ToneButtonSize,
} from "../looks";

export interface ToneButtonGroupContextValue {
  attached: () => boolean;
  orientation: () => ToneButtonGroupOrientation;
  size: () => ToneButtonSize | undefined;
  disabled: () => boolean;
  register: (entry: { active: () => boolean }) => number;
}

const DEFAULT_CONTEXT: ToneButtonGroupContextValue = {
  attached: () => false,
  orientation: () => "horizontal",
  size: () => undefined,
  disabled: () => false,
  register: () => -1,
};

export const ToneButtonGroupContext = context<ToneButtonGroupContextValue>(DEFAULT_CONTEXT);

export interface ToneButtonGroupProps {
  /** Row (default) or column. */
  orientation?: Live<ToneButtonGroupOrientation | undefined>;
  /** `true` (default): one attached paper host with hairline dividers; `false`: spaced buttons. */
  attached?: Live<boolean | undefined>;
  /** Size handed to children that do not set their own. */
  size?: Live<ToneButtonSize | undefined>;
  /** Disables every button in the group. */
  disabled?: Live<boolean | undefined>;
  children?: JSX.Element;
  /** Extra classes appended to the group host. */
  class?: string;
  className?: string;
  /** More style (margin, flex, width), over the look's. */
  style?: Live<ViewStyle | undefined>;
  testID?: string;
  accessibilityLabel?: string | null;
}

interface GroupBodyProps {
  attached: () => boolean;
  orientation: () => ToneButtonGroupOrientation;
  look: ReturnType<typeof buttonGroupLook>;
  entries: { active: () => boolean }[];
  getChildren: () => JSX.Element;
  class?: string;
  testID?: string;
  accessibilityLabel?: string | null;
}

function GroupBody(props: GroupBodyProps) {
  const raw: unknown = props.getChildren();
  const nodes: JSX.Element[] = Array.isArray(raw)
    ? (raw as JSX.Element[])
    : raw === undefined || raw === null || raw === false
      ? []
      : [raw as JSX.Element];
  const entries = props.entries;
  const aligned = entries.length === nodes.length;
  const dividerHidden = (index: number): boolean => {
    if (!aligned) return false;
    const previous = entries[index - 1];
    const current = entries[index];
    return !!previous?.active() || !!current?.active();
  };
  const content: JSX.Element[] = [];
  const attached = props.attached();
  nodes.forEach((node, index) => {
    if (attached && index > 0) {
      content.push(
        <View
          testID={props.testID ? `${props.testID}-divider-${index}` : undefined}
          accessibilityElementsHidden
          style={props.look.dividerStyle(props.orientation(), dividerHidden(index))}
        />
      );
    }
    content.push(node);
  });
  return (
    <View
      testID={props.testID}
      role="group"
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      class={props.class}
      style={props.look.groupStyle}
    >
      {content}
    </View>
  );
}

/**
 * ToneButtonGroup: groups `ToneButton`s horizontally or vertically. `attached`
 * (default `true`) wraps them in a bordered paper container with dividers
 * between buttons; `size` and `disabled` propagate to children through context.
 */
export function ToneButtonGroup(props: ToneButtonGroupProps) {
  const orientation = (): ToneButtonGroupOrientation =>
    read(props.orientation, "horizontal") ?? "horizontal";
  const attached = () => read(props.attached, true) !== false;
  const size = () => read(props.size) as ToneButtonSize | undefined;
  const disabled = () => !!read(props.disabled, false);
  const look = buttonGroupLook({
    attached,
    orientation,
    style: () => read(props.style),
  });
  const entries: { active: () => boolean }[] = [];
  const ctx: ToneButtonGroupContextValue = {
    attached,
    orientation,
    size,
    disabled,
    register: (entry) => {
      entries.push(entry);
      return entries.length - 1;
    },
  };
  return (
    <ToneButtonGroupContext.Provider value={ctx}>
      <GroupBody
        attached={attached}
        orientation={orientation}
        look={look}
        entries={entries}
        getChildren={() => props.children}
        class={props.class ?? props.className}
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel}
      />
    </ToneButtonGroupContext.Provider>
  );
}

export type { ToneButtonGroupOrientation };
export default ToneButtonGroup;
