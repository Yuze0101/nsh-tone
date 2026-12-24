/**
 * ToneAccordion — Tone UI's accordion on `nsh/base` `Accordion`.
 *
 * A declarative stack of disclosure sections built from `AccordionItem`,
 * `AccordionHeader`, `AccordionTrigger` and `AccordionPanel`: each trigger
 * row uses `disclosureTriggerLook` (hover/active fills, focus ring, 45%
 * disabled, 44pt touch target), the chevron turns 180° over 200ms, and the
 * panel content uses `disclosurePanelStyle`. Supports single or `multiple`
 * open items, controlled or internal `value`, a `collapsible` switch, and
 * native spring `reveal` (critically damped, instant under reduced motion).
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "nsh/base";
import {
  disclosureChevronStyle,
  disclosureLabelStyle,
  disclosurePanelStyle,
  disclosureTriggerLook,
  read,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export interface ToneAccordionItem {
  id: string;
  title: string;
  /** Optional overline hint on the trailing side of the trigger (e.g. a count). */
  hint?: string;
  /** Leading icon before the title. */
  icon?: ToneIconName;
  /** Panel content shown while the item is open. */
  content: JSX.Element;
  disabled?: boolean;
}

export interface ToneAccordionProps {
  /** Sections in order. */
  items: ReadonlyArray<ToneAccordionItem>;
  /** Controlled open item ids. */
  value?: string[];
  /** Initially open ids while `value` is not set. */
  defaultValue?: string[];
  /** Allow several items open at once (default false: opening one closes the other). */
  multiple?: boolean;
  /** Every item disabled: triggers take no presses and read as dimmed. */
  disabled?: boolean;
  /** In single mode, allow closing the open item by pressing it again (default true). */
  collapsible?: boolean;
  /** Animate panel height changes with the native spring reveal (default true). */
  reveal?: boolean;
  /** Keep closed panel content in the tree, hidden (for stateful/expensive content). */
  keepMounted?: boolean;
  /** NSH-style change event: the open ids as they would be. */
  onChange?: (e: { value: string[] }) => void;
  /** Convenience callback with the open ids. */
  onValueChange?: (value: string[]) => void;
  accessibilityLabel?: string;
  /** Root id; item `${testID}-item-${id}`, trigger `${testID}-trigger-${id}`, panel `${testID}-panel-${id}`. */
  testID?: string;
  /** Extra stack style. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  /** Extra style per item. */
  itemStyle?: ViewStyle;
}

/**
 * ToneAccordion: a Tone-styled accordion stack with turning chevrons, spring
 * panels and declarative items, wrapping `nsh/base` `Accordion`.
 */
export function ToneAccordion(props: ToneAccordionProps) {
  const internal = signal<string[]>(props.defaultValue ?? []);
  const value = () => (props.value !== undefined ? props.value : internal());
  const multiple = () => !!props.multiple;
  const collapsible = () => props.collapsible ?? true;
  const reveal = () => props.reveal ?? true;

  const handleChange = (e: { value: string[] }) => {
    let next = e.value;
    if (!multiple() && !collapsible() && value().length > 0 && next.length === 0) next = value();
    if (props.value === undefined) internal.set(next);
    props.onChange?.({ value: next });
    props.onValueChange?.(next);
  };

  const stackStyle = (): ViewStyle => ({
    flexDirection: "column",
    ...(read(props.style) ?? {}),
  });

  return (
    <Accordion
      testID={props.testID}
      value={value()}
      multiple={multiple()}
      disabled={props.disabled}
      onChange={handleChange}
      accessibilityLabel={props.accessibilityLabel}
      class={props.class}
      style={stackStyle()}
    >
      {() =>
        props.items.map((item) => {
          const open = value().includes(item.id);
          const disabled = () => !!item.disabled || !!props.disabled;
          const triggerLook = disclosureTriggerLook({ disabled });
          return (
            <AccordionItem
              testID={props.testID ? `${props.testID}-item-${item.id}` : undefined}
              value={item.id}
              disabled={item.disabled}
              style={{ ...(props.itemStyle ?? {}) }}
            >
              <AccordionHeader>
                <AccordionTrigger
                  testID={props.testID ? `${props.testID}-trigger-${item.id}` : undefined}
                  class={triggerLook.class}
                  style={triggerLook.style}
                  hoverStyle={triggerLook.hoverStyle}
                  activeStyle={triggerLook.activeStyle}
                  focusVisibleStyle={triggerLook.focusVisibleStyle}
                  disabledStyle={triggerLook.disabledStyle}
                  expandedStyle={{ backgroundColor: "transparent" }}
                >
                  {item.icon ? (
                    <ToneIcon name={item.icon} size={16} tint={toneColor(item.disabled || props.disabled ? "tone-ink-disabled" : "tone-ink-muted")} />
                  ) : null}
                  <Text style={disclosureLabelStyle()}>{item.title}</Text>
                  {item.hint !== undefined ? (
                    <Text style={{ fontSize: 12, color: toneColor("tone-ink-muted") }}>{item.hint}</Text>
                  ) : null}
                  <View
                    testID={props.testID ? `${props.testID}-chevron-${item.id}` : undefined}
                    style={disclosureChevronStyle(open)}
                  >
                    <ToneIcon name="chevron-down" size={16} tint={toneColor(item.disabled || props.disabled ? "tone-ink-disabled" : "tone-ink-muted")} />
                  </View>
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel
                testID={props.testID ? `${props.testID}-panel-${item.id}` : undefined}
                reveal={reveal()}
                keepMounted={props.keepMounted}
                accessibilityLabel={item.title}
              >
                <View style={disclosurePanelStyle()}>{item.content}</View>
              </AccordionPanel>
            </AccordionItem>
          );
        })
      }
    </Accordion>
  );
}

export default ToneAccordion;
