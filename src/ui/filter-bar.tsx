/**
 * ToneFilterBar — Tone UI's faceted filter bar on NSH `View`, `Text`,
 * `Scroll`, `ToneButton`, `ToneInput`, `TonePopover`, `ToneSegmentedControl`
 * and `ToneIcon` (catalog "Filter Bar" 条件筛选条, registry item `patterns`,
 * source module `patterns.tsx`, bucket B composite).
 *
 * A 10pt-gap column: an optional saved-views strip (`Views` label, a `sm`
 * `ToneSegmentedControl` of `All` and each saved view with its rule count, a
 * ghost delete button when the active view is deletable, and a `Save view`
 * popover when `allowSaveView` and rules exist) above a wrapping row of 28pt
 * `radii.md` chips. A chip is a field segment (subtle fill), a cycle-operator
 * button, a 180pt-capped value trigger (opening the inline edit popover with
 * the matching editor) and a `x` remove segment. With more than one rule and
 * `logic` / `onLogicChange`, an `AND` / `OR` mono toggle leads the row. The
 * `Add filter` popover picks a field, an operator and a value (text, single
 * option list, multi option list, or between range) then commits the rule.
 *
 * NSH deviations are documented in `docs-site/src/content/api/filter-bar.*.md`:
 * popovers are `TonePopover` (not Radix); option rows are focusable `View`s
 * (`role="option"` / `role="button"` with `accessibilityState`); chips do not
 * animate in/out (no `AnimatePresence`); rule and saved-view ids generated
 * here are deterministic per component instance (not time-random); IME-safe
 * Enter goes through `ToneInput.onSubmit`; saved-view segmented labels are a
 * plain string (`label count`) because segmented options take string labels;
 * `locale` falls back to NSH `locale()`; `class` / `className`, `testID`,
 * `style` and `accessibilityLabel` are NSH additions; haptics/sound are not
 * available in the library.
 */
import {
  locale as nshLocale,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import {
  FILTER_BAR_ALL_VIEWS_VALUE,
  decodeFilterBetween,
  decodeFilterMulti,
  encodeFilterBetween,
  encodeFilterMulti,
  filterBarLook,
  filterInputKeyboardType,
  filterOperatorLabel,
  filterRuleDisplayValue,
  getDefaultOperatorsForField,
  nextFilterOperator,
  read,
  type Live,
  type ToneFilterFieldDef,
  type ToneFilterFieldOption,
  type ToneFilterLogic,
  type ToneFilterOperator,
  type ToneFilterRule,
  type ToneSavedView,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { ToneButton } from "./button";
import { ToneInput } from "./input";
import { TonePopover } from "./popover";
import { ToneSegmentedControl } from "./segmented-control";

export {
  FILTER_BAR_ALL_VIEWS_VALUE,
  FILTER_BAR_ADD_POPOVER_WIDTH,
  FILTER_BAR_CHIP_HEIGHT,
  FILTER_BAR_CHIP_VALUE_MAX_WIDTH,
  FILTER_BAR_EDIT_POPOVER_MIN_WIDTH,
  FILTER_BAR_OPERATORS,
  FILTER_BAR_OPTION_LIST_MAX_HEIGHT,
  FILTER_BAR_SAVE_POPOVER_WIDTH,
  FILTER_BAR_TOUCH_TARGET,
  decodeFilterBetween,
  decodeFilterMulti,
  encodeFilterBetween,
  encodeFilterMulti,
  filterBarLook,
  filterInputKeyboardType,
  filterOperatorLabel,
  filterRuleDisplayValue,
  getDefaultOperatorsForField,
  nextFilterOperator,
  resolveFilterLabels,
} from "../looks";
export type {
  FilterBarLook,
  FilterBarLookOptions,
  ToneFilterBarLabels,
  ToneFilterFieldDef,
  ToneFilterFieldOption,
  ToneFilterFieldType,
  ToneFilterLogic,
  ToneFilterOperator,
  ToneFilterRule,
  ToneSavedView,
} from "../looks";

export interface ToneFilterBarProps {
  /** Field definitions chips and popovers draw from. */
  fields: ReadonlyArray<ToneFilterFieldDef>;
  /** Controlled rules; without it the bar owns its rules from `defaultRules`. */
  rules?: ReadonlyArray<ToneFilterRule>;
  /** Initial rules when uncontrolled (default none). */
  defaultRules?: ReadonlyArray<ToneFilterRule>;
  /** Rules changed (add, edit, cycle operator, remove, clear, saved view picked). */
  onChange?: (rules: ToneFilterRule[]) => void;
  /** Controlled AND / OR combiner. */
  logic?: ToneFilterLogic;
  /** The user switched AND / OR; called with the next logic (also enables the toggle while uncontrolled). */
  onLogicChange?: (logic: ToneFilterLogic) => void;
  /** Saved views offered in the views strip (local saved views are appended after them). */
  savedViews?: ReadonlyArray<ToneSavedView>;
  /** Controlled active saved view (or null for none). */
  activeViewId?: string | null;
  /** A saved view was picked, or null when cleared / the active one was deleted. */
  onSelectView?: (view: ToneSavedView | null) => void;
  /** Offer the `Save view` popover while rules exist. */
  allowSaveView?: boolean;
  /** `Save view` confirmed; without it the bar stores the view locally and selects it. */
  onCreateView?: (label: string, rules: ToneFilterRule[]) => void;
  /** A saved view delete was confirmed; without it the local view is removed. */
  onDeleteView?: (viewId: string) => void;
  /** Copy locale (`zh*` Chinese, otherwise English); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Reader name for the bar's `role="group"` root (NSH addition). */
  accessibilityLabel?: string | null;
  class?: string;
  className?: string;
  /** Test ID prefix; suffixes below. */
  testID?: string;
  /** Extra root style merged last. */
  style?: Live<ViewStyle | undefined>;
}

let filterBarInstanceSeq = 0;

/**
 * ToneFilterBar: faceted filter bar with saved views, rule chips, an AND / OR
 * toggle, inline chip value editing and an add-filter popover.
 */
export function ToneFilterBar(props: ToneFilterBarProps): JSX.Element {
  const instance = ++filterBarInstanceSeq;
  let generatedRuleSeq = 0;
  let generatedViewSeq = 0;

  const locale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const look = filterBarLook({ locale, style: () => read(props.style) });

  // Style accessors: called inside JSX expressions so signal reads re-run the bindings.
  const rootStyle = () => look.rootStyle;
  const viewsScrollStyle = () => look.viewsScrollStyle;
  const viewsRowStyle = () => look.viewsRowStyle;
  const viewsLabelStyle = () => look.viewsLabelStyle;
  const saveButtonStyle = () => look.saveButtonStyle;
  const deleteButtonStyle = () => look.deleteButtonStyle;
  const savePopoverStyle = () => look.savePopoverStyle;
  const saveBodyStyle = () => look.saveBodyStyle;
  const saveTitleStyle = () => look.saveTitleStyle;
  const saveActionsStyle = () => look.saveActionsStyle;
  const chipsRowStyle = () => look.chipsRowStyle;
  const logicButtonStyle = () => look.logicButtonStyle;
  const logicHoverStyle = () => look.logicHoverStyle;
  const focusStyle = () => look.focusStyle;
  const chipStyle = () => look.chipStyle;
  const chipFieldStyle = () => look.chipFieldStyle;
  const chipFieldTextStyle = () => look.chipFieldTextStyle;
  const chipOperatorStyle = () => look.chipOperatorStyle;
  const chipOperatorHoverStyle = () => look.chipOperatorHoverStyle;
  const chipValueStyle = () => look.chipValueStyle;
  const chipValueHoverStyle = () => look.chipValueHoverStyle;
  const chipValueTextStyle = () => look.chipValueTextStyle;
  const chipRemoveStyle = () => look.chipRemoveStyle;
  const chipRemoveHoverStyle = () => look.chipRemoveHoverStyle;
  const addPopoverStyle = () => look.addPopoverStyle;
  const addBodyStyle = () => look.addBodyStyle;
  const sectionStyle = () => look.sectionStyle;
  const sectionTitleStyle = () => look.sectionTitleStyle;
  const optionWrapStyle = () => look.optionWrapStyle;
  const optionListStyle = () => look.optionListStyle;
  const optionListContentStyle = () => look.optionListContentStyle;
  const optionRowStyle = () => look.optionRowStyle;
  const optionRowHoverStyle = () => look.optionRowHoverStyle;
  const optionRowLeadingStyle = () => look.optionRowLeadingStyle;
  const optionRowTextStyle = () => look.optionRowTextStyle;
  const inputRowStyle = () => look.inputRowStyle;
  const inputFlexStyle = () => look.inputFlexStyle;
  const betweenStackStyle = () => look.betweenStackStyle;
  const betweenGridStyle = () => look.betweenGridStyle;
  const gridCellStyle = () => look.gridCellStyle;
  const editPopoverStyle = () => look.editPopoverStyle;
  const editBodyStyle = () => look.editBodyStyle;

  const base = (suffix: string): string | undefined => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const fields = (): ReadonlyArray<ToneFilterFieldDef> => props.fields;
  const touch = (): boolean => !look.axis.pointer;
  const labels = () => look.labels;

  // ---- State ----
  const internalRules = signal<ToneFilterRule[]>([...(props.defaultRules ?? [])]);
  const internalLogic = signal<ToneFilterLogic>("and");
  const internalViewId = signal<string | null>(null);
  const localExtraViews = signal<ToneSavedView[]>([]);
  const addOpen = signal(false);
  const saveViewOpen = signal(false);
  const newViewName = signal("");
  const editingRuleId = signal<string | null>(null);
  const editDraft = signal("");
  const editDraftMax = signal("");
  const draftFieldId = signal(props.fields[0]?.id ?? "");
  const draftOp = signal<ToneFilterOperator>(getDefaultOperatorsForField(props.fields[0])[0] ?? "is");
  const draftVal = signal("");
  const draftValMax = signal("");
  const draftMulti = signal<string[]>([]);
  const logicHovered = signal(false);
  const hoveredKey = signal<string | null>(null);

  // ---- Derived ----
  const rules = (): ReadonlyArray<ToneFilterRule> => props.rules ?? internalRules();
  const logic = (): ToneFilterLogic => props.logic ?? internalLogic();
  const activeViewId = (): string | null => (props.activeViewId !== undefined ? props.activeViewId : internalViewId());
  const savedViews = (): ReadonlyArray<ToneSavedView> => [...(props.savedViews ?? []), ...localExtraViews()];

  const updateRules = (next: ToneFilterRule[]): void => {
    if (props.rules === undefined) internalRules.set(next);
    if (props.activeViewId === undefined) internalViewId.set(null);
    props.onChange?.(next);
  };

  const selectedField = (): ToneFilterFieldDef | undefined => fields().find((f) => f.id === draftFieldId()) ?? fields()[0];
  const allowedOps = (): ReadonlyArray<ToneFilterOperator> => getDefaultOperatorsForField(selectedField());
  const hasOptions = (): boolean => ((selectedField()?.options?.length ?? 0) > 0);
  const optionKeyboardType = (field: ToneFilterFieldDef | undefined) => filterInputKeyboardType(field);

  const handleSelectField = (fieldId: string): void => {
    draftFieldId.set(fieldId);
    const f = fields().find((item) => item.id === fieldId);
    const ops = getDefaultOperatorsForField(f);
    draftOp.set(ops[0] ?? "is");
    draftVal.set(f?.options?.[0]?.value ?? "");
    draftValMax.set("");
    draftMulti.set([]);
  };

  const commitDraftRule = (explicitValue?: string): void => {
    const field = selectedField();
    if (!field) return;
    const op = draftOp();
    let val = "";
    if (op === "is_empty") {
      val = "";
    } else if (op === "between") {
      const a = draftVal().trim();
      const b = draftValMax().trim();
      if (!a || !b) return;
      val = encodeFilterBetween(a, b);
    } else if (op === "in" && explicitValue === undefined) {
      if (draftMulti().length === 0) return;
      val = encodeFilterMulti(draftMulti());
    } else {
      val = (explicitValue ?? draftVal()).trim();
      if (!val) return;
    }
    generatedRuleSeq += 1;
    const nextRule: ToneFilterRule = {
      id: `f-${instance}-${generatedRuleSeq}`,
      fieldId: field.id,
      operator: op,
      value: val,
    };
    updateRules([...rules(), nextRule]);
    draftVal.set("");
    draftValMax.set("");
    draftMulti.set([]);
    addOpen.set(false);
  };

  const cycleRuleOperator = (rule: ToneFilterRule): void => {
    const field = fields().find((f) => f.id === rule.fieldId);
    const nextOp = nextFilterOperator(rule.operator, field);
    updateRules(
      rules().map((r) =>
        r.id === rule.id ? { ...r, operator: nextOp, value: nextOp === "is_empty" ? "" : r.value } : r,
      ),
    );
  };

  const updateRuleValue = (ruleId: string, nextVal: string): void => {
    updateRules(rules().map((r) => (r.id === ruleId ? { ...r, value: nextVal } : r)));
  };

  const removeRule = (ruleId: string): void => {
    if (editingRuleId() === ruleId) editingRuleId.set(null);
    updateRules(rules().filter((r) => r.id !== ruleId));
  };

  const handleSaveCurrentView = (): void => {
    const label = newViewName().trim();
    const current = rules();
    if (!label || current.length === 0) return;
    const clonedRules = current.map((r) => ({ ...r }));
    if (props.onCreateView) {
      props.onCreateView(label, clonedRules);
    } else {
      generatedViewSeq += 1;
      const created: ToneSavedView = {
        id: `view-${instance}-${generatedViewSeq}`,
        label,
        rules: clonedRules,
        deletable: true,
      };
      localExtraViews.update((prev) => [...prev, created]);
      if (props.activeViewId === undefined) internalViewId.set(created.id);
      props.onSelectView?.(created);
    }
    newViewName.set("");
    saveViewOpen.set(false);
  };

  const handleDeleteView = (view: ToneSavedView): void => {
    if (props.onDeleteView) {
      props.onDeleteView(view.id);
    } else {
      localExtraViews.update((prev) => prev.filter((v) => v.id !== view.id));
    }
    if (activeViewId() === view.id) {
      if (props.activeViewId === undefined) internalViewId.set(null);
      props.onSelectView?.(null);
    }
  };

  const handleSelectView = (nextId: string): void => {
    if (nextId === FILTER_BAR_ALL_VIEWS_VALUE) {
      if (props.activeViewId === undefined) internalViewId.set(null);
      props.onSelectView?.(null);
      if (props.rules === undefined) internalRules.set([]);
      props.onChange?.([]);
      return;
    }
    const nextView = savedViews().find((v) => v.id === nextId);
    if (!nextView) return;
    if (props.activeViewId === undefined) internalViewId.set(nextView.id);
    props.onSelectView?.(nextView);
    if (props.rules === undefined) internalRules.set([...nextView.rules]);
    props.onChange?.([...nextView.rules]);
  };

  const activeSavedView = (): ToneSavedView | null => savedViews().find((v) => v.id === activeViewId()) ?? null;

  const handleEditOpen = (rule: ToneFilterRule, nextOpen: boolean): void => {
    if (nextOpen) {
      editingRuleId.set(rule.id);
      if (rule.operator === "between") {
        const [lo, hi] = decodeFilterBetween(rule.value);
        editDraft.set(lo);
        editDraftMax.set(hi);
      } else {
        editDraft.set(rule.value);
        editDraftMax.set("");
      }
    } else if (editingRuleId() === rule.id) {
      editingRuleId.set(null);
    }
  };

  const applyEditValue = (rule: ToneFilterRule): void => {
    updateRuleValue(rule.id, editDraft().trim());
    editingRuleId.set(null);
  };

  const applyEditBetween = (rule: ToneFilterRule): void => {
    const lo = editDraft().trim();
    const hi = editDraftMax().trim();
    if (!lo || !hi) return;
    updateRuleValue(rule.id, encodeFilterBetween(lo, hi));
    editingRuleId.set(null);
  };

  const toggleEditMulti = (rule: ToneFilterRule, optionValue: string): void => {
    const next = new Set(decodeFilterMulti(rule.value));
    if (next.has(optionValue)) next.delete(optionValue);
    else next.add(optionValue);
    const joined = encodeFilterMulti([...next]);
    if (joined) updateRuleValue(rule.id, joined);
  };

  const toggleDraftMulti = (optionValue: string): void => {
    draftMulti.update((prev) =>
      prev.includes(optionValue) ? prev.filter((v) => v !== optionValue) : [...prev, optionValue],
    );
  };

  const optionsOf = (field: ToneFilterFieldDef | undefined): ReadonlyArray<ToneFilterFieldOption> => field?.options ?? [];

  // ---- Option row (option lists in edit and add popovers) ----
  const optionRow = (
    getOption: () => ToneFilterFieldOption,
    opts: {
      testID: string | undefined;
      selected: () => boolean;
      onPress: (option: ToneFilterFieldOption) => void;
    },
  ): JSX.Element => (
    <View
      testID={opts.testID}
      role="option"
      focusable
      accessibilityLabel={getOption().label}
      accessibilityState={{ selected: opts.selected() }}
      hitSlop={look.touchHitSlop}
      onMouseEnter={() => {
        if (opts.testID) hoveredKey.set(opts.testID);
      }}
      onMouseLeave={() => {
        if (hoveredKey() === opts.testID) hoveredKey.set(null);
      }}
      onPress={() => opts.onPress(getOption())}
      style={optionRowStyle()}
      hoverStyle={optionRowHoverStyle()}
      focusVisibleStyle={focusStyle()}
    >
      <View style={optionRowLeadingStyle()}>
        <If when={getOption().dotColor !== undefined}>
          {() => <View style={look.chipDotStyle(getOption().dotColor ?? "")} />}
        </If>
        <Text style={optionRowTextStyle()}>{getOption().label}</Text>
      </View>
      <If when={opts.selected()}>
        {() => (
          <ToneIcon
            name="check"
            size={12}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.optionCheckTint}
          />
        )}
      </If>
    </View>
  );

  // ---- Edit popover body for one rule ----
  const editBody = (getRule: () => ToneFilterRule): JSX.Element => {
    const field = (): ToneFilterFieldDef | undefined => fields().find((f) => f.id === getRule().fieldId);
    const options = (): ReadonlyArray<ToneFilterFieldOption> => optionsOf(field());
    const multiSet = (): Set<string> => new Set(decodeFilterMulti(getRule().value));
    const editId = (suffix: string) => base(`rule-${getRule().id}-${suffix}`);

    return (
      <View testID={editId("edit-body")} style={editBodyStyle()}>
        <If when={options().length > 0 && getRule().operator === "in"}>
          {() => (
            <Scroll testID={editId("edit-options")} scrollbar={false} bounces={false} style={optionListStyle()} contentStyle={optionListContentStyle()}>
              <View role="listbox" accessibilityLabel={labels().sectionValue} style={look.editListStyle(true)}>
                <Each of={options()} key={(o) => o.value}>
                  {(o) => optionRow(o, {
                    testID: editId(`edit-option-${o().value}`),
                    selected: () => multiSet().has(o().value),
                    onPress: () => toggleEditMulti(getRule(), o().value),
                  })}
                </Each>
              </View>
            </Scroll>
          )}
        </If>
        <If when={options().length > 0 && getRule().operator !== "in"}>
          {() => (
            <Scroll testID={editId("edit-options")} scrollbar={false} bounces={false} style={optionListStyle()} contentStyle={optionListContentStyle()}>
              <View role="listbox" accessibilityLabel={labels().sectionValue} style={look.editListStyle(false)}>
                <Each of={options()} key={(o) => o.value}>
                  {(o) => optionRow(o, {
                    testID: editId(`edit-option-${o().value}`),
                    selected: () => o().value === getRule().value,
                    onPress: (picked) => {
                      updateRuleValue(getRule().id, picked.value);
                      editingRuleId.set(null);
                    },
                  })}
                </Each>
              </View>
            </Scroll>
          )}
        </If>
        <If when={options().length === 0 && getRule().operator === "between"}>
          {() => (
            <View style={betweenStackStyle()}>
              <View style={betweenGridStyle()}>
                <View style={gridCellStyle()}>
                  <ToneInput
                    testID={editId("edit-min")}
                    accessibilityLabel={labels().min}
                    placeholder={labels().min}
                    keyboardType={optionKeyboardType(field())}
                    value={editDraft()}
                    onChange={(e) => editDraft.set(e.value)}
                  />
                </View>
                <View style={gridCellStyle()}>
                  <ToneInput
                    testID={editId("edit-max")}
                    accessibilityLabel={labels().max}
                    placeholder={labels().max}
                    keyboardType={optionKeyboardType(field())}
                    value={editDraftMax()}
                    onChange={(e) => editDraftMax.set(e.value)}
                  />
                </View>
              </View>
              <ToneButton
                testID={editId("edit-apply")}
                variant="primary"
                size="sm"
                fullWidth
                disabled={!editDraft().trim() || !editDraftMax().trim()}
                label={labels().updateRange}
                onPress={() => applyEditBetween(getRule())}
              />
            </View>
          )}
        </If>
        <If when={options().length === 0 && getRule().operator !== "between"}>
          {() => (
            <View style={inputRowStyle()}>
              <View style={inputFlexStyle()}>
                <ToneInput
                  testID={editId("edit-input")}
                  accessibilityLabel={labels().sectionValue}
                  placeholder={field()?.placeholder ?? labels().editValuePlaceholder}
                  keyboardType={optionKeyboardType(field())}
                  value={editDraft()}
                  onChange={(e) => editDraft.set(e.value)}
                  onSubmit={() => {
                    if (editDraft().trim()) applyEditValue(getRule());
                  }}
                />
              </View>
              <ToneButton
                testID={editId("edit-apply")}
                variant="primary"
                size="sm"
                icon="check"
                accessibilityLabel={labels().applyValue}
                disabled={!editDraft().trim()}
                onPress={() => applyEditValue(getRule())}
              />
            </View>
          )}
        </If>
      </View>
    );
  };

  // ---- One rule chip ----
  const ruleChip = (getRule: () => ToneFilterRule): JSX.Element => {
    const ruleId = () => getRule().id;
    const field = (): ToneFilterFieldDef | undefined => fields().find((f) => f.id === getRule().fieldId);
    const displayVal = (): string => filterRuleDisplayValue(getRule(), field());
    const opt = (): ToneFilterFieldOption | undefined => field()?.options?.find((o) => o.value === getRule().value);
    const operatorHovered = signal(false);
    const removeHovered = signal(false);
    const rid = (suffix: string) => base(`rule-${ruleId()}-${suffix}`);

    const valueTrigger = (
      <View
        testID={rid("value")}
        role="button"
        focusable
        hitSlop={look.touchHitSlop}
        style={chipValueStyle()}
        hoverStyle={chipValueHoverStyle()}
        focusVisibleStyle={focusStyle()}
      >
        <If when={opt()?.dotColor !== undefined}>
          {() => <View style={look.chipDotStyle(opt()?.dotColor ?? "")} />}
        </If>
        <Text testID={rid("value-text")} style={chipValueTextStyle()}>
          {displayVal() || labels().emptyValue}
        </Text>
      </View>
    );

    return (
      <View testID={base(`rule-${ruleId()}`)} style={chipStyle()}>
        <View testID={rid("field-box")} style={chipFieldStyle()}>
          <Text testID={rid("field")} style={chipFieldTextStyle()}>
            {field()?.label ?? getRule().fieldId}
          </Text>
        </View>
        <View
          testID={rid("operator")}
          role="button"
          focusable
          accessibilityLabel={filterOperatorLabel(getRule().operator, locale())}
          hitSlop={look.touchHitSlop}
          onMouseEnter={() => operatorHovered.set(true)}
          onMouseLeave={() => operatorHovered.set(false)}
          onPress={() => cycleRuleOperator(getRule())}
          style={chipOperatorStyle()}
          hoverStyle={chipOperatorHoverStyle()}
          focusVisibleStyle={focusStyle()}
        >
          <Text testID={rid("operator-text")} style={look.chipOperatorTextStyle(operatorHovered())}>
            {filterOperatorLabel(getRule().operator, locale())}
          </Text>
        </View>
        <If when={getRule().operator !== "is_empty"}>
          {() => (
            <TonePopover
              testID={rid("edit")}
              trigger={valueTrigger}
              open={editingRuleId() === ruleId()}
              onOpenChange={(e) => handleEditOpen(getRule(), e.open)}
              placement="bottom"
              align="start"
              offset={8}
              margin={8}
              style={editPopoverStyle()}
            >
              {editBody(getRule)}
            </TonePopover>
          )}
        </If>
        <View
          testID={rid("remove")}
          role="button"
          focusable
          accessibilityLabel={labels().removeFilter}
          hitSlop={look.touchHitSlop}
          onMouseEnter={() => removeHovered.set(true)}
          onMouseLeave={() => removeHovered.set(false)}
          onPress={() => removeRule(ruleId())}
          style={chipRemoveStyle()}
          hoverStyle={chipRemoveHoverStyle()}
          focusVisibleStyle={focusStyle()}
        >
          <ToneIcon
            name="x"
            size={11}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.chipRemoveIconTint(removeHovered())}
          />
        </View>
      </View>
    );
  };

  // ---- Add-filter popover body ----
  const addOptionChip = (
    key: string,
    testId: string | undefined,
    text: () => string,
    active: () => boolean,
    onPress: () => void,
    kind: "field" | "op",
  ): JSX.Element => (
    <View
      testID={testId}
      role="button"
      focusable
      accessibilityState={{ pressed: active() }}
      onMouseEnter={() => hoveredKey.set(`${kind}:${key}`)}
      onMouseLeave={() => {
        if (hoveredKey() === `${kind}:${key}`) hoveredKey.set(null);
      }}
      onPress={onPress}
      style={look.optionChipStyle(active())}
      hoverStyle={look.optionChipHoverStyle(active())}
      focusVisibleStyle={focusStyle()}
    >
      <Text style={look.optionChipTextStyle(active(), hoveredKey() === `${kind}:${key}`)}>{text()}</Text>
    </View>
  );

  const addBody = (): JSX.Element => (
    <View testID={base("add-body")} style={addBodyStyle()}>
      <View style={sectionStyle()}>
        <Text style={sectionTitleStyle()}>{labels().sectionField}</Text>
        <View style={optionWrapStyle()}>
          <Each of={fields()} key={(f) => f.id}>
            {(f) =>
              addOptionChip(
                f().id,
                base(`add-field-${f().id}`),
                () => f().label,
                () => f().id === selectedField()?.id,
                () => handleSelectField(f().id),
                "field",
              )
            }
          </Each>
        </View>
      </View>
      <View style={sectionStyle()}>
        <Text style={sectionTitleStyle()}>{labels().sectionOperator}</Text>
        <View style={optionWrapStyle()}>
          <Each of={allowedOps()} key={(op) => op}>
            {(op) =>
              addOptionChip(
                op(),
                base(`add-op-${op()}`),
                () => filterOperatorLabel(op(), locale()),
                () => op() === draftOp(),
                () => draftOp.set(op()),
                "op",
              )
            }
          </Each>
        </View>
      </View>
      <If when={draftOp() === "is_empty"}>
        {() => (
          <ToneButton
            testID={base("add-empty")}
            variant="primary"
            size="sm"
            icon="plus"
            fullWidth
            label={labels().addEmptyRule}
            onPress={() => commitDraftRule("")}
          />
        )}
      </If>
      <If when={draftOp() !== "is_empty"}>
        {() => (
          <View style={sectionStyle()}>
            <Text style={sectionTitleStyle()}>{labels().sectionValue}</Text>
            <If when={draftOp() === "between"}>
              {() => (
                <View style={betweenStackStyle()}>
                  <View style={betweenGridStyle()}>
                    <View style={gridCellStyle()}>
                      <ToneInput
                        testID={base("add-from")}
                        accessibilityLabel={labels().from}
                        placeholder={labels().from}
                        keyboardType={optionKeyboardType(selectedField())}
                        value={draftVal()}
                        onChange={(e) => draftVal.set(e.value)}
                      />
                    </View>
                    <View style={gridCellStyle()}>
                      <ToneInput
                        testID={base("add-to")}
                        accessibilityLabel={labels().to}
                        placeholder={labels().to}
                        keyboardType={optionKeyboardType(selectedField())}
                        value={draftValMax()}
                        onChange={(e) => draftValMax.set(e.value)}
                      />
                    </View>
                  </View>
                  <ToneButton
                    testID={base("add-range")}
                    variant="primary"
                    size="sm"
                    icon="plus"
                    fullWidth
                    disabled={!draftVal().trim() || !draftValMax().trim()}
                    label={labels().addRange}
                    onPress={() => commitDraftRule()}
                  />
                </View>
              )}
            </If>
            <If when={draftOp() !== "between" && draftOp() === "in" && hasOptions()}>
              {() => (
                <View style={betweenStackStyle()}>
                  <Scroll
                    testID={base("add-options")}
                    scrollbar={false}
                    bounces={false}
                    style={optionListStyle()}
                    contentStyle={optionListContentStyle()}
                  >
                    <View role="listbox" accessibilityLabel={labels().sectionValue} style={look.editListStyle(false)}>
                      <Each of={optionsOf(selectedField())} key={(o) => o.value}>
                        {(o) => optionRow(o, {
                          testID: base(`add-option-${o().value}`),
                          selected: () => draftMulti().includes(o().value),
                          onPress: () => toggleDraftMulti(o().value),
                        })}
                      </Each>
                    </View>
                  </Scroll>
                  <ToneButton
                    testID={base("add-apply")}
                    variant="primary"
                    size="sm"
                    fullWidth
                    disabled={draftMulti().length === 0}
                    label={labels().applyCount(draftMulti().length)}
                    onPress={() => commitDraftRule()}
                  />
                </View>
              )}
            </If>
            <If when={draftOp() !== "between" && draftOp() !== "in" && hasOptions()}>
              {() => (
                <Scroll
                  testID={base("add-options")}
                  scrollbar={false}
                  bounces={false}
                  style={optionListStyle()}
                  contentStyle={optionListContentStyle()}
                >
                  <View role="listbox" accessibilityLabel={labels().sectionValue} style={look.editListStyle(false)}>
                    <Each of={optionsOf(selectedField())} key={(o) => o.value}>
                      {(o) => optionRow(o, {
                        testID: base(`add-option-${o().value}`),
                        selected: () => o().value === draftVal(),
                        onPress: (picked) => commitDraftRule(picked.value),
                      })}
                    </Each>
                  </View>
                </Scroll>
              )}
            </If>
            <If when={draftOp() !== "between" && !hasOptions()}>
              {() => (
                <View style={inputRowStyle()}>
                  <View style={inputFlexStyle()}>
                    <ToneInput
                      testID={base("add-input")}
                      accessibilityLabel={labels().sectionValue}
                      placeholder={selectedField()?.placeholder ?? labels().enterValuePlaceholder}
                      keyboardType={optionKeyboardType(selectedField())}
                      value={draftVal()}
                      onChange={(e) => draftVal.set(e.value)}
                      onSubmit={() => commitDraftRule()}
                    />
                  </View>
                  <ToneButton
                    testID={base("add-submit")}
                    variant="primary"
                    size="sm"
                    icon="plus"
                    accessibilityLabel={labels().addFilter}
                    onPress={() => commitDraftRule()}
                  />
                </View>
              )}
            </If>
          </View>
        )}
      </If>
    </View>
  );

  // ---- Saved views strip ----
  const showViewsStrip = (): boolean => savedViews().length > 0 || (!!props.allowSaveView && rules().length > 0);

  const viewSegOptions = (): ReadonlyArray<{ value: string; label: string }> => [
    { value: FILTER_BAR_ALL_VIEWS_VALUE, label: labels().all },
    ...savedViews().map((view) => ({ value: view.id, label: `${view.label} ${view.rules.length}` })),
  ];

  const viewsStrip = (): JSX.Element => (
    <Scroll
      testID={base("views-strip")}
      horizontal
      scrollbar={false}
      bounces={false}
      style={viewsScrollStyle()}
    >
      <View testID={base("views-row")} style={viewsRowStyle()}>
        <Text testID={base("views-label")} style={viewsLabelStyle()}>
          {labels().views}
        </Text>
        <If when={savedViews().length > 0}>
          {() => (
            <ToneSegmentedControl
              testID={base("views")}
              size="sm"
              ariaLabel={labels().savedViews}
              value={activeViewId() ?? FILTER_BAR_ALL_VIEWS_VALUE}
              options={viewSegOptions()}
              onChange={(nextId) => handleSelectView(nextId)}
            />
          )}
        </If>
        <If when={activeSavedView() !== null && (!!activeSavedView()?.deletable || props.onDeleteView !== undefined)}>
          {() => (
            <View style={deleteButtonStyle()}>
              <ToneButton
                testID={base("delete-view")}
                variant="ghost"
                size="icon-sm"
                icon="x"
                accessibilityLabel={labels().deleteView(activeSavedView()?.label ?? "")}
                onPress={() => {
                  const view = activeSavedView();
                  if (view) handleDeleteView(view);
                }}
              />
            </View>
          )}
        </If>
        <If when={!!props.allowSaveView && rules().length > 0}>
          {() => (
            <TonePopover
              testID={base("save-popover")}
              open={saveViewOpen()}
              onOpenChange={(e) => saveViewOpen.set(e.open)}
              placement="bottom"
              align="start"
              offset={8}
              margin={8}
              style={savePopoverStyle()}
              trigger={
                <ToneButton
                  testID={base("save-trigger")}
                  variant="ghost"
                  size="sm"
                  icon="save"
                  label={labels().saveView}
                  style={saveButtonStyle()}
                />
              }
            >
              <View style={saveBodyStyle()}>
                <Text style={saveTitleStyle()}>{labels().saveViewTitle}</Text>
                <ToneInput
                  testID={base("save-name")}
                  accessibilityLabel={labels().viewNamePlaceholder}
                  value={newViewName()}
                  placeholder={labels().viewNamePlaceholder}
                  onChange={(e) => newViewName.set(e.value)}
                  onSubmit={() => handleSaveCurrentView()}
                />
                <View style={saveActionsStyle()}>
                  <ToneButton
                    testID={base("save-cancel")}
                    variant="ghost"
                    size="sm"
                    label={labels().cancel}
                    onPress={() => saveViewOpen.set(false)}
                  />
                  <ToneButton
                    testID={base("save-confirm")}
                    variant="primary"
                    size="sm"
                    disabled={!newViewName().trim()}
                    label={labels().save}
                    onPress={() => handleSaveCurrentView()}
                  />
                </View>
              </View>
            </TonePopover>
          )}
        </If>
      </View>
    </Scroll>
  );

  // ---- Chips row ----
  const showLogic = (): boolean => rules().length > 1 && (props.onLogicChange !== undefined || props.logic !== undefined);

  const addFilterButton = (
    <ToneButton
      testID={base("add-filter")}
      variant="secondary"
      size="sm"
      icon="filter"
      label={labels().addFilter}
    />
  );

  return (
    <View
      testID={props.testID}
      role="group"
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={rootStyle()}
    >
      <If when={showViewsStrip()}>{() => viewsStrip()}</If>
      <View testID={base("chips")} style={chipsRowStyle()}>
        <If when={showLogic()}>
          {() => (
            <View
              testID={base("logic")}
              role="button"
              focusable
              accessibilityLabel={logic() === "and" ? labels().and : labels().or}
              hitSlop={look.touchHitSlop}
              onMouseEnter={() => logicHovered.set(true)}
              onMouseLeave={() => logicHovered.set(false)}
              onPress={() => {
                const next: ToneFilterLogic = logic() === "and" ? "or" : "and";
                if (props.logic === undefined) internalLogic.set(next);
                props.onLogicChange?.(next);
              }}
              style={logicButtonStyle()}
              hoverStyle={logicHoverStyle()}
              focusVisibleStyle={focusStyle()}
            >
              <Text testID={base("logic-text")} style={look.logicTextStyle(logicHovered())}>
                {logic() === "and" ? labels().and : labels().or}
              </Text>
            </View>
          )}
        </If>
        <Each of={rules()} key={(r) => r.id}>
          {(r) => ruleChip(r)}
        </Each>
        <TonePopover
          testID={base("add-popover")}
          trigger={addFilterButton}
          open={addOpen()}
          onOpenChange={(e) => {
            addOpen.set(e.open);
            if (e.open && fields()[0] && !fields().some((f) => f.id === draftFieldId())) {
              handleSelectField(fields()[0].id);
            }
          }}
          placement="bottom"
          align="start"
          offset={8}
          margin={8}
          style={addPopoverStyle()}
        >
          {addBody()}
        </TonePopover>
        <If when={rules().length > 0}>
          {() => (
            <ToneButton
              testID={base("clear")}
              variant="ghost"
              size="sm"
              label={labels().clearAll}
              onPress={() => updateRules([])}
            />
          )}
        </If>
      </View>
    </View>
  );
}

export type FilterBarProps = ToneFilterBarProps;
export const FilterBar = ToneFilterBar;
export default ToneFilterBar;
