/**
 * ToneCascader — Tone UI's Finder multi-column hairline cascading selector on
 * NSH `View`, `Text`, `Scroll`, `nsh/base` `Popover` and `ToneSheet` (catalog
 * "Cascader" 级联选择器, registry item `form`, source module `form`, bucket B
 * composite).
 *
 * The trigger is Tone's opaque recessed field surface (combobox role) holding
 * a single truncate label (full path joined by `separator` or last label),
 * a faint placeholder, an inline clear button and a 14pt chevron rotating
 * 180° while open. On pointer desktops a base `Popover` (16pt corners, hairline
 * border, popover shadow) presents the floating Finder-style panel: a
 * horizontally scrolling row of `role="listbox"` columns separated by 1pt
 * `tone-border-subtle` rules, 164pt min width / 240pt tall, 14pt caption
 * rows (10/6 padding, 10pt corners, active selected fill + medium ink, hover
 * fill, disabled 45%, trailing 13pt faint chevron-right or ink check for the
 * committed leaf). Options expand on click (or hover with
 * `expandTrigger="hover"`); leaves commit and close; branches commit and stay
 * open when `changeOnSelect`.
 *
 * On narrow windows (below 768pt, or `forceMobileSheet`) a bottom `ToneSheet`
 * holds a breadcrumb row (44pt back button, 44pt `All` and crumb buttons with
 * 11pt faint separators) over a 44pt-row listbox with 15pt rows, selected
 * semibold fill, highlighted hover fill and 46%-window-height max, drilling
 * down level by level and showing the parent level when a leaf is active.
 *
 * Keyboard: trigger ArrowDown / ArrowUp opens; desktop options ArrowUp /
 * ArrowDown wrap enabled rows, Home / End, ArrowRight enters the first enabled
 * child (or opens the branch), ArrowLeft returns to the parent column,
 * Enter / Space (native press) selects; the mobile listbox moves its active
 * option with ArrowUp / ArrowDown / Home / End and activates with Enter /
 * Space. Controlled or uncontrolled `value` and open state, expandTrigger,
 * changeOnSelect, separator, showFullPath, clearable, size, placeholder,
 * emptyLabel, mobileSheet / mobileTitle / forceMobileSheet, zh / en copy,
 * label / description / inline error and ToneField / ToneFieldset / ToneForm
 * context integration (name registration as `a/b/c`, errors, disabled /
 * required, control id).
 *
 * NSH deviations are documented in `docs-site/src/content/api/cascader.*.md`:
 * the floating panel is a paper popover rather than a glass surface; column
 * entrance motion is a simple opacity/translate popup transition rather than
 * a per-column spring stagger; there is no haptic / sound feedback; `open` /
 * `defaultOpen` / `onOpenChange`, `label`, `description`, `invalid`,
 * `accessibilityLabel`, `accessibilityHint`, `class` / `className`, `style`,
 * `wrapperStyle`, `id`, `testID` and `aria-*` are NSH additions; the mobile
 * listbox uses `accessibilityActiveDescendant` on the focused listbox and
 * Enter / Space activation via its key handler instead of a keyboard-highlight
 * state that ignores focus.
 */
import { effect, locale as nshLocale, Scroll, signal, Text, View, windowSize, type JSX, type KeyEvent, type ViewRef, type ViewStyle } from "nsh";
import { Popover, type OpenChangeReason } from "nsh/base";
import {
  buildCascaderColumns,
  CASCADER_DESKTOP_ICON_SIZE,
  CASCADER_MOBILE_ICON_SIZE,
  CASCADER_SHEET_MAX_HEIGHT_FRACTION,
  cascaderLook,
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  hitSlopFor,
  read,
  resolveCascaderColumnTabStop,
  resolveCascaderColumnTarget,
  resolveCascaderLabels,
  resolveCascaderMobileLevel,
  resolveCascaderPathOptions,
  shouldUseCascaderSheet,
  toneColor,
  type Live,
  type ToneCascaderSize,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon, type ToneIconName } from "../icons";
import { ToneTransitionPanel } from "./transition-panel";
import {
  ToneFieldContext,
  ToneFieldsetContext,
  ToneFormContext,
  useToneFormValue,
  type ToneFieldContextValue,
  type ToneFieldsetContextValue,
  type ToneFormContextValue,
} from "./form-context";
import { ToneSheet } from "./sheet";

export type { ToneCascaderSize };

/** One cascader option: a value, a label, an optional leading icon and children. */
export interface ToneCascaderOption {
  /** Stable value used for selection, columns and callbacks. */
  value: string;
  /** Visible label. */
  label: string;
  /** Leading icon: a bundled Tone icon name or a custom element. */
  icon?: ToneIconName | JSX.Element;
  /** Disabled option: dimmed 45%, not selectable, not expandable. */
  disabled?: boolean;
  /** Child options; any children make the option a branch. */
  children?: ReadonlyArray<ToneCascaderOption>;
}

export interface ToneCascaderProps {
  /** Options, in order. */
  options: ReadonlyArray<ToneCascaderOption>;
  /** Controlled selected path (`["region", "city", "district"]`). */
  value?: ReadonlyArray<string>;
  /** Initial path when uncontrolled (default `[]`). */
  defaultValue?: ReadonlyArray<string>;
  /** Fired with the path and its resolved option objects. */
  onChange?: (path: string[], selectedOptions: ToneCascaderOption[]) => void;
  /** NSH convenience alias of `onChange`. */
  onValueChange?: (path: string[], selectedOptions: ToneCascaderOption[]) => void;
  /** Expand child column on click (default) or hover. */
  expandTrigger?: "click" | "hover";
  /** Commit intermediate non-leaf levels on click (default false). */
  changeOnSelect?: boolean;
  /** Label separator in the trigger (default `" / "`). */
  separator?: string;
  /** sm 32pt / md 36pt (default) / lg 42pt trigger. */
  size?: ToneCascaderSize;
  /** Show the full ancestor path in the trigger (default true). */
  showFullPath?: boolean;
  /** Show a clear button while a path is selected (default true). */
  clearable?: boolean;
  /** Shown while nothing is selected (default "Select..." / "请选择级联项..."). */
  placeholder?: string;
  /** Empty column / list message (default "No options" / "暂无选项"). */
  emptyLabel?: string;
  /** Narrow windows use a bottom sheet (default true). */
  mobileSheet?: boolean;
  /** Title of the bottom sheet (default the placeholder). */
  mobileTitle?: string;
  /** Force the bottom sheet on desktop too. */
  forceMobileSheet?: boolean;
  /** Copy locale (`zh*` Chinese, otherwise English); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** `nativeID` of the trigger. */
  id?: string;
  /** Form field name: registers the path (joined by `/`) with the nearest ToneForm and resolves its error. */
  name?: string;
  disabled?: boolean;
  required?: boolean;
  /** Error message (string) or invalid flag (true); `false` suppresses an inherited form error. */
  error?: string | boolean | null;
  /** Marks the field invalid independently of `error`. */
  invalid?: boolean;
  /** NSH extension: visible label above the field (hidden inside ToneField). */
  label?: string;
  /** NSH extension: help line under the field (hidden inside ToneField). */
  description?: string;
  /** NSH extension: controlled popup visibility; without it the component owns it. */
  open?: boolean | null;
  /** NSH extension: open at first while uncontrolled. */
  defaultOpen?: boolean;
  /** NSH extension: opened or closed (trigger, outside press, Escape, back or a leaf selection). */
  onOpenChange?: (event: { open: boolean; reason?: OpenChangeReason }) => void;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string | null;
  "aria-labelledby"?: string | null;
  "aria-required"?: boolean | "true" | "false";
  /** Reader name of the trigger (defaults to `label`). */
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  "aria-label"?: string | null;
  class?: string;
  className?: string;
  /** Extra style merged over the trigger. */
  style?: Live<ViewStyle | undefined>;
  /** Extra style merged over the root wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Root test ID; trigger `-trigger`, value text `-value`, clear `-clear`, chevron `-chevron`, popup body `-panel`, horizontal column scroll `-columns-scroll`, column `-col-${i}`, option `-col-${i}-opt-${value}`, option chevron/check `-col-${i}-chevron-${value}`, sheet `-sheet`, sheet breadcrumb row `-crumbs`, back `-back`, All `-crumb-all`, crumb `-crumb-${value}`, sheet listbox `-sheet-listbox`, sheet option `-sheet-opt-${value}`, error `-error`, label `-label`, description `-description`. */
  testID?: string;
}

function safeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

/** `resolveCascaderPathOptions` re-exported through the look module; typed here. */
function optionTrail(
  options: ReadonlyArray<ToneCascaderOption>,
  path: ReadonlyArray<string>
): ToneCascaderOption[] {
  return resolveCascaderPathOptions(options, path) as ToneCascaderOption[];
}

/**
 * ToneCascader: a multi-column cascading selector with a recessed trigger, a
 * desktop popover of hairline columns or a touch bottom sheet with
 * progressive drill-down breadcrumbs, keyboard support and form integration.
 */
export function ToneCascader(props: ToneCascaderProps) {
  const form = ToneFormContext() as ToneFormContextValue | null;
  const field = ToneFieldContext() as ToneFieldContextValue | null;
  const fieldset = ToneFieldsetContext() as ToneFieldsetContextValue | null;

  const initialPath = (): string[] => (props.defaultValue ? [...props.defaultValue] : []);
  const uncontrolledPath = signal<string[]>(initialPath());
  const internalOpen = signal(!!props.defaultOpen);
  const activePath = signal<string[]>(initialPath());
  const drillDir = signal<1 | -1>(1);
  const focusedCol = signal<number | null>(null);
  const focusedValue = signal<string | null>(null);
  const hoveredKey = signal<string | null>(null);
  const mobileActiveIdx = signal(0);
  const activeDescendant = signal<ViewRef | null>(null);

  let triggerRef: ViewRef | undefined;
  const optionRefs = new Map<string, ViewRef>();
  let mobileListboxRef: ViewRef | undefined;

  const locale = (): string => read(props.locale) ?? nshLocale();
  const labels = () => resolveCascaderLabels(locale());
  const useSheet = (): boolean =>
    shouldUseCascaderSheet({
      forceMobileSheet: props.forceMobileSheet,
      mobileSheet: props.mobileSheet ?? true,
      windowWidth: windowSize().width,
    });

  const fieldsetDisabled = (): boolean => fieldset?.disabled() ?? false;
  const disabled = (): boolean => !!props.disabled || !!field?.disabled() || fieldsetDisabled();
  const required = (): boolean => Boolean(props.required ?? field?.required() ?? false);
  const resolvedName = (): string | undefined => props.name ?? field?.name;
  const controlId = (): string | undefined => props.id ?? field?.controlId;

  const committedPath = (): string[] =>
    props.value !== undefined ? [...props.value] : uncontrolledPath();

  useToneFormValue(resolvedName(), () => committedPath().join("/"));

  const open = (): boolean =>
    props.open !== undefined && props.open !== null ? props.open === true : internalOpen();
  const effectiveOpen = (): boolean => open() && !disabled();

  const ariaInvalid = (): boolean => props["aria-invalid"] === true || props["aria-invalid"] === "true";
  const formError = (): string | null => (resolvedName() ? (form?.errorFor(resolvedName()) ?? null) : null);
  const errorMessage = (): string | undefined => {
    const e = props.error;
    if (typeof e === "string" && e.length > 0) return e;
    if (e === false) return undefined;
    if (field) return field.errorMessage();
    return formError() ?? undefined;
  };
  const hasError = (): boolean => {
    const e = props.error;
    const explicit = typeof e === "string" ? e.length > 0 : Boolean(e);
    return (
      explicit ||
      Boolean(props.invalid) ||
      Boolean(field?.invalid()) ||
      Boolean(formError()) ||
      ariaInvalid()
    );
  };
  const showInlineError = (): boolean => Boolean(errorMessage() && !field?.errorMessage());

  const committedOptions = (): ToneCascaderOption[] => optionTrail(props.options, committedPath());
  const placeholderText = (): string => props.placeholder ?? labels().placeholder;
  const emptyText = (): string => props.emptyLabel ?? labels().empty;
  const sheetTitle = (): string => props.mobileTitle ?? placeholderText();
  const separator = (): string => props.separator ?? " / ";
  const displayLabel = (): string => {
    const infos = committedOptions();
    if (infos.length === 0) return "";
    return props.showFullPath !== false
      ? infos.map((o) => o.label).join(separator())
      : infos[infos.length - 1]!.label;
  };
  const showClear = (): boolean =>
    props.clearable !== false && committedPath().length > 0 && !disabled();

  const look = cascaderLook({
    size: () => props.size ?? "md",
    open: effectiveOpen,
    invalid: hasError,
    disabled,
    style: () => read(props.wrapperStyle),
  });

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  const focusTrigger = (): void => {
    const run = (): void => triggerRef?.focus();
    run();
    setTimeout(run, 0);
    setTimeout(run, 24);
  };

  const focusOption = (col: number, value: string): void => {
    focusedCol.set(col);
    focusedValue.set(value);
    const key = `${col}:${value}`;
    const run = (): void => optionRefs.get(key)?.focus();
    run();
    setTimeout(run, 0);
    setTimeout(run, 24);
  };

  const resetInteraction = (): void => {
    focusedCol.set(null);
    focusedValue.set(null);
    hoveredKey.set(null);
  };

  const requestOpen = (next: boolean, reason: OpenChangeReason = "triggerPress"): void => {
    if (disabled() && next) return;
    if (next) {
      drillDir.set(1);
      activePath.set(committedPath());
    } else {
      resetInteraction();
    }
    if (props.open === undefined || props.open === null) internalOpen.set(next);
    props.onOpenChange?.({ open: next, reason });
  };

  const emitPath = (nextPath: string[]): void => {
    const resolved = optionTrail(props.options, nextPath);
    if (props.value === undefined) uncontrolledPath.set(nextPath);
    props.onChange?.(nextPath, resolved);
    props.onValueChange?.(nextPath, resolved);
  };

  const commitPath = (nextPath: string[], closeAfter: boolean): void => {
    emitPath(nextPath);
    if (closeAfter) {
      requestOpen(false, "select");
      focusTrigger();
    }
  };

  const handleClear = (): void => {
    if (disabled()) return;
    activePath.set([]);
    emitPath([]);
  };

  // ---- Opening: desktop focuses the first enabled option in column 0 (or the
  // committed first segment); scroll the horizontal column row to its start.
  const onOpen = (): void => {
    const isSheet = useSheet();
    if (!isSheet) {
      const col0 = props.options;
      const first = committedPath()[0];
      const target =
        (first && col0.some((o) => o.value === first && !o.disabled) ? first : undefined) ??
        col0.find((o) => !o.disabled)?.value;
      if (target) {
        setTimeout(() => focusOption(0, target), 0);
      }
    }
  };

  let lastOpen = false;
  effect(() => {
    const isOpen = effectiveOpen();
    if (isOpen && !lastOpen) {
      drillDir.set(1);
      activePath.set(committedPath());
    }
    lastOpen = isOpen;
  });

  effect(() => {
    if (!effectiveOpen()) return;
    if (useSheet()) {
      const level = resolveCascaderMobileLevel<ToneCascaderOption>(
        props.options,
        activePath()
      );
      const committedAt = committedPath()[level.depth];
      const selectedIdx = level.options.findIndex((o) => committedAt === o.value && !o.disabled);
      const firstEnabled = level.options.findIndex((o) => !o.disabled);
      mobileActiveIdx.set(selectedIdx >= 0 ? selectedIdx : Math.max(0, firstEnabled));
    }
  });

  // Follow the active mobile option so the listbox announces it as its active descendant.
  effect(() => {
    if (!effectiveOpen() || !useSheet()) {
      activeDescendant.set(null);
      return;
    }
    const level = resolveCascaderMobileLevel<ToneCascaderOption>(props.options, activePath());
    const opt = level.options[mobileActiveIdx()];
    const pick = (): void => {
      activeDescendant.set(
        opt && !opt.disabled ? (optionRefs.get(`mobile:${opt.value}`) ?? null) : null
      );
    };
    pick();
    setTimeout(pick, 0);
  });

  // ---- Desktop handlers ----
  const columnsForActive = (): Array<ReadonlyArray<ToneCascaderOption>> =>
    buildCascaderColumns(props.options, activePath()) as Array<ReadonlyArray<ToneCascaderOption>>;

  const handleOptionSelect = (colIndex: number, option: ToneCascaderOption, viaHover = false): void => {
    if (disabled() || option.disabled) return;
    const nextPath = [...activePath().slice(0, colIndex), option.value];
    const hasChildren = Boolean(option.children && option.children.length > 0);
    if (hasChildren) drillDir.set(1);
    activePath.set(nextPath);
    if (viaHover) return;
    if (!hasChildren) {
      commitPath(nextPath, true);
    } else if (props.changeOnSelect) {
      commitPath(nextPath, false);
    }
  };

  const onOptionKeyDown = (
    e: KeyEvent,
    colIdx: number,
    colOptions: ReadonlyArray<ToneCascaderOption>,
    opt: ToneCascaderOption
  ): void => {
    if (e.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
      const target = resolveCascaderColumnTarget(colOptions, opt.value, e.key);
      if (target !== undefined) focusOption(colIdx, target);
      return;
    }
    if (e.key === "ArrowRight") {
      const kids = opt.children?.filter((c) => !c.disabled) ?? [];
      if (kids.length > 0 && !opt.disabled) {
        const nextPath = [...activePath().slice(0, colIdx), opt.value];
        activePath.set(nextPath);
        focusOption(colIdx + 1, kids[0]!.value);
      }
      return;
    }
    if (e.key === "ArrowLeft") {
      if (colIdx > 0) {
        const parentVal = activePath()[colIdx - 1];
        const prevCol = columnsForActive()[colIdx - 1] ?? [];
        const fallback = prevCol.find((o) => !o.disabled)?.value;
        const target = parentVal ?? fallback;
        if (target) focusOption(colIdx - 1, target);
      }
      return;
    }
  };

  const renderDesktopOption = (
    colIdx: number,
    colOptions: ReadonlyArray<ToneCascaderOption>,
    opt: ToneCascaderOption
  ): JSX.Element => {
    const hasKids = Boolean(opt.children && opt.children.length > 0);
    const key = `${colIdx}:${opt.value}`;
    const sid = safeId(opt.value);
    const active = (): boolean => activePath()[colIdx] === opt.value;
    const leafSelected = (): boolean =>
      !hasKids && committedPath().length === colIdx + 1 && committedPath()[colIdx] === opt.value;
    const hovered = (): boolean => hoveredKey() === key;
    const isTabStop = (): boolean => {
      if (opt.disabled) return false;
      const fc = focusedCol();
      const fv = focusedValue();
      return (
        opt.value ===
        resolveCascaderColumnTabStop(
          colOptions,
          fc === colIdx && fv !== null ? fv : undefined,
          activePath()[colIdx]
        )
      );
    };
    return (
      <View
        testID={base(`col-${colIdx}-opt-${sid}`)}
        role="option"
        focusable={isTabStop()}
        disabled={!!opt.disabled}
        accessibilityLabel={opt.label}
        accessibilityState={{
          selected: active(),
          expanded: hasKids ? active() : undefined,
          disabled: !!opt.disabled,
        }}
        ref={(nodeRef: unknown) => {
          if (nodeRef) optionRefs.set(key, nodeRef as ViewRef);
        }}
        onFocus={() => {
          if (focusedCol() !== colIdx || focusedValue() !== opt.value) {
            focusedCol.set(colIdx);
            focusedValue.set(opt.value);
          }
        }}
        onKeyDown={(e: KeyEvent) => onOptionKeyDown(e, colIdx, colOptions, opt)}
        onMouseEnter={() => {
          hoveredKey.set(key);
          if (props.expandTrigger === "hover" && hasKids && !opt.disabled) {
            handleOptionSelect(colIdx, opt, true);
          }
        }}
        onMouseLeave={() => {
          if (hoveredKey() === key) hoveredKey.set(null);
        }}
        onPress={(e) => {
          handleOptionSelect(colIdx, opt, false);
          const kids = opt.children?.filter((c) => !c.disabled) ?? [];
          if (e.clickCount === 0 && kids.length > 0 && !disabled() && !opt.disabled) {
            const target = kids[0]!.value;
            const run = (): void => focusOption(colIdx + 1, target);
            setTimeout(run, 0);
            setTimeout(run, 24);
          }
        }}
        focusVisibleStyle={look.optionFocusVisibleStyle}
        style={look.optionStyle(active(), !!opt.disabled, hovered())}
      >
        <View style={look.optionMainStyle()}>
          {opt.icon !== undefined ? (
            typeof opt.icon === "string" ? (
              <ToneIcon
                name={opt.icon as ToneIconName}
                size={14}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={toneColor("tone-ink-muted")}
              />
            ) : (
              <View style={look.iconWrapStyle}>{opt.icon}</View>
            )
          ) : null}
          <Text style={look.optionLabelStyle(active(), hovered(), !!opt.disabled)}>{opt.label}</Text>
        </View>
        <View style={look.optionTrailingStyle}>
          {hasKids ? (
            <View
              testID={base(`col-${colIdx}-chevron-${sid}`)}
              style={{
                width: CASCADER_DESKTOP_ICON_SIZE,
                height: CASCADER_DESKTOP_ICON_SIZE,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ToneIcon
                name="chevron-right"
                size={CASCADER_DESKTOP_ICON_SIZE}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={toneColor("tone-ink-faint")}
              />
            </View>
          ) : leafSelected() ? (
            <View
              testID={base(`col-${colIdx}-check-${sid}`)}
              style={{
                width: CASCADER_DESKTOP_ICON_SIZE,
                height: CASCADER_DESKTOP_ICON_SIZE,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ToneIcon
                name="check"
                size={CASCADER_DESKTOP_ICON_SIZE}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={toneColor("tone-ink")}
              />
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  const renderDesktopColumns = (): JSX.Element[] => {
    const columns = columnsForActive();
    return columns.map((colOptions, colIdx) => (
      <Scroll
        testID={base(`col-${colIdx}`)}
        role="listbox"
        accessibilityLabel={labels().level(colIdx + 1)}
        scrollbar={false}
        bounces={false}
        style={look.columnStyle(colIdx === 0)}
        contentStyle={look.columnContentStyle}
      >
        {colOptions.length === 0 ? (
          <View testID={base(`col-${colIdx}-empty`)} style={look.emptyStyle}>
            <Text style={look.emptyTextStyle}>{emptyText()}</Text>
          </View>
        ) : (
          colOptions.map((opt) => renderDesktopOption(colIdx, colOptions, opt))
        )}
      </Scroll>
    ));
  };

  const maxPopupWidth = (): number => Math.max(160, windowSize().width - 16);

  const desktopContent = (): JSX.Element => (
    <View testID={base("panel")} style={look.popupBodyStyle}>
      <Scroll
        testID={base("columns-scroll")}
        horizontal
        scrollbar={false}
        style={look.columnsScrollStyle(maxPopupWidth())}
        contentStyle={look.columnsRowStyle}
      >
        {renderDesktopColumns()}
      </Scroll>
    </View>
  );

  // ---- Mobile sheet ----
  const mobileLevel = () => {
    const level = resolveCascaderMobileLevel(
      props.options as ReadonlyArray<ToneCascaderOption>,
      activePath()
    );
    return level as {
      depth: number;
      options: ReadonlyArray<ToneCascaderOption>;
      crumbs: ToneCascaderOption[];
      trail: ToneCascaderOption[];
    };
  };
  const mobileLevelKey = (): string => {
    const level = mobileLevel();
    return level.crumbs.map((c) => c.value).join("/") || "__root";
  };
  const mobileListboxHeight = (): number =>
    Math.max(220, Math.min(480, Math.round(windowSize().height * CASCADER_SHEET_MAX_HEIGHT_FRACTION)));

  const focusMobileListbox = (): void => {
    const run = (): void => mobileListboxRef?.focus();
    run();
    setTimeout(run, 0);
    setTimeout(run, 24);
  };

  const setCrumb = (depth: number, dir?: 1 | -1): void => {
    if (disabled()) return;
    if (dir !== undefined) drillDir.set(dir);
    activePath.set(activePath().slice(0, Math.max(0, depth)));
    setTimeout(() => focusMobileListbox(), 0);
  };

  const onMobileListboxKeyDown = (e: KeyEvent): void => {
    if (e.isComposing) return;
    const level = mobileLevel();
    const options = level.options;
    const enabledIndices = options
      .map((o, idx) => (o.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);
    if (enabledIndices.length === 0) return;
    const current = mobileActiveIdx();
    const pos = enabledIndices.indexOf(current);
    let nextIdx: number | null = null;
    if (e.key === "ArrowDown") {
      nextIdx = enabledIndices[(pos + 1) % enabledIndices.length]!;
    } else if (e.key === "ArrowUp") {
      nextIdx = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length]!;
    } else if (e.key === "Home") {
      nextIdx = enabledIndices[0]!;
    } else if (e.key === "End") {
      nextIdx = enabledIndices[enabledIndices.length - 1]!;
    } else if (e.key === "Enter" || e.key === " ") {
      const opt = options[current];
      if (opt && !opt.disabled) {
        handleOptionSelect(level.depth, opt, false);
      }
      return;
    }
    if (nextIdx !== null) {
      mobileActiveIdx.set(nextIdx);
    }
  };

  const renderMobileOption = (opt: ToneCascaderOption): JSX.Element => {
    const sid = safeId(opt.value);
    const hasKids = Boolean(opt.children && opt.children.length > 0);
    const selected = (): boolean => committedPath()[mobileLevel().depth] === opt.value;
    const highlighted = (): boolean =>
      mobileLevel().options[mobileActiveIdx()]?.value === opt.value && !opt.disabled;
    return (
      <View
        testID={base(`sheet-opt-${sid}`)}
        role="option"
        focusable={false}
        disabled={!!opt.disabled}
        accessibilityLabel={opt.label}
        accessibilityState={{ selected: selected(), disabled: !!opt.disabled }}
        ref={(nodeRef: unknown) => {
          if (nodeRef) optionRefs.set(`mobile:${opt.value}`, nodeRef as ViewRef);
        }}
        onMouseEnter={() => {
          if (opt.disabled) return;
          const idx = mobileLevel().options.findIndex((o) => o.value === opt.value);
          if (idx >= 0) mobileActiveIdx.set(idx);
        }}
        onPress={() => {
          handleOptionSelect(mobileLevel().depth, opt, false);
        }}
        focusVisibleStyle={look.sheetOptionFocusVisibleStyle}
        style={look.sheetOptionStyle(selected(), highlighted(), !!opt.disabled)}
      >
        <View style={look.sheetOptionMainStyle()}>
          {opt.icon !== undefined ? (
            typeof opt.icon === "string" ? (
              <ToneIcon
                name={opt.icon as ToneIconName}
                size={16}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={toneColor("tone-ink-muted")}
              />
            ) : (
              <View style={look.iconWrapStyle}>{opt.icon}</View>
            )
          ) : null}
          <Text style={look.sheetOptionLabelStyle(selected(), highlighted())}>{opt.label}</Text>
        </View>
        <View style={look.optionTrailingStyle}>
          {hasKids ? (
            <View testID={base(`sheet-chevron-${sid}`)} style={{ width: CASCADER_MOBILE_ICON_SIZE, height: CASCADER_MOBILE_ICON_SIZE, alignItems: "center", justifyContent: "center" }}>
              <ToneIcon
                name="chevron-right"
                size={CASCADER_MOBILE_ICON_SIZE}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={toneColor("tone-ink-faint")}
              />
            </View>
          ) : selected() ? (
            <View testID={base(`sheet-check-${sid}`)} style={{ width: CASCADER_MOBILE_ICON_SIZE, height: CASCADER_MOBILE_ICON_SIZE, alignItems: "center", justifyContent: "center" }}>
              <ToneIcon
                name="check"
                size={CASCADER_MOBILE_ICON_SIZE}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={toneColor("tone-ink")}
              />
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  const sheetBody = (): JSX.Element => {
    const level = mobileLevel();
    return (
      <View testID={base("sheet-body")} style={look.sheetBodyStyle}>
        <View testID={base("crumbs")} style={look.breadcrumbRowStyle}>
          {level.depth > 0 ? (
            <View
              testID={base("back")}
              role="button"
              accessibilityLabel={labels().back}
              onPress={() => setCrumb(Math.max(0, level.depth - 1), -1)}
              style={look.backButtonStyle}
              hoverStyle={look.backButtonHoverStyle}
              focusVisibleStyle={look.backButtonFocusVisibleStyle}
            >
              <ToneIcon
                name="arrow-left"
                size={13}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={toneColor("tone-ink")}
              />
            </View>
          ) : null}
          <Scroll
            testID={base("crumbs-scroll")}
            horizontal
            scrollbar={false}
            style={look.breadcrumbScrollStyle}
            contentStyle={look.breadcrumbContentStyle}
          >
            <View
              testID={base("crumb-all")}
              role="button"
              accessibilityLabel={labels().all}
              accessibilityState={{ pressed: level.depth === 0 }}
              onPress={() => setCrumb(0, -1)}
              focusVisibleStyle={look.crumbButtonFocusVisibleStyle}
              style={look.crumbButtonStyle(level.depth === 0)}
              hoverStyle={level.depth === 0 ? undefined : look.crumbButtonHoverStyle}
            >
              <Text style={look.crumbTextStyle(level.depth === 0)}>{labels().all}</Text>
            </View>
            {level.crumbs.map((crumb, idx) => (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <View style={look.crumbSepStyle}>
                  <ToneIcon
                    name="chevron-right"
                    size={11}
                    strokeWidth={TONE_ICON_STROKE}
                    absoluteStrokeWidth
                    tint={toneColor("tone-ink-faint")}
                  />
                </View>
                <View
                  testID={base(`crumb-${safeId(crumb.value)}`)}
                  role="button"
                  accessibilityLabel={crumb.label}
                  onPress={() => setCrumb(idx + 1, idx + 1 < level.depth ? -1 : undefined)}
                  focusVisibleStyle={look.crumbButtonFocusVisibleStyle}
                  style={look.crumbButtonStyle(true)}
                  hoverStyle={look.crumbButtonHoverStyle}
                >
                  <Text style={look.crumbTextStyle(true)}>{crumb.label}</Text>
                </View>
              </View>
            ))}
          </Scroll>
        </View>
        <ToneTransitionPanel
          testID={base("sheet-panel")}
          activeKey={mobileLevelKey()}
          direction={drillDir()}
          locale={locale()}
        >
          <Scroll
            testID={base("sheet-listbox")}
            role="listbox"
            accessibilityLabel={sheetTitle()}
            accessibilityActiveDescendant={activeDescendant()}
            focusable
            ref={(nodeRef: unknown) => {
              if (nodeRef) mobileListboxRef = nodeRef as ViewRef;
              else mobileListboxRef = undefined;
            }}
            bounces={false}
            scrollbar={false}
            onKeyDown={onMobileListboxKeyDown}
            focusVisibleStyle={look.sheetOptionFocusVisibleStyle}
            style={look.sheetListboxStyle(mobileListboxHeight())}
            contentStyle={look.columnContentStyle}
          >
            {level.options.length === 0 ? (
              <View testID={base("sheet-empty")} style={look.sheetEmptyStyle}>
                <Text style={look.emptyTextStyle}>{emptyText()}</Text>
              </View>
            ) : (
              level.options.map((opt) => renderMobileOption(opt))
            )}
          </Scroll>
        </ToneTransitionPanel>
      </View>
    );
  };

  // ---- Trigger ----
  const triggerElement = (interactive: boolean): JSX.Element => (
    <View
      testID={base("trigger")}
      nativeID={controlId()}
      role="combobox"
      accessibilityLabel={
        props.accessibilityLabel ?? props["aria-label"] ?? props.label ?? undefined
      }
      accessibilityHint={props.accessibilityHint ?? undefined}
      accessibilityDescription={
        errorMessage() ??
        props.description ??
        field?.description() ??
        props["aria-describedby"] ??
        undefined
      }
      accessibilityValue={{ text: displayLabel() }}
      accessibilityState={{
        expanded: effectiveOpen(),
        disabled: disabled(),
        invalid: hasError(),
        hasPopup: true,
      }}
      focusable={!disabled()}
      disabled={disabled()}
      ref={(nodeRef: unknown) => {
        if (nodeRef) triggerRef = nodeRef as ViewRef;
      }}
      onPress={interactive ? () => requestOpen(!open(), "triggerPress") : undefined}
      onKeyDown={(e: KeyEvent) => {
        if (disabled() || e.isComposing) return;
        if (!effectiveOpen() && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          requestOpen(true, "triggerPress");
        }
      }}
      hitSlop={hitSlopFor(look.triggerHeight, look.axis)}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={{ ...look.triggerStyle, ...(read(props.style) ?? {}) }}
      hoverStyle={look.triggerHoverStyle}
      focusStyle={look.triggerFocusStyle}
      focusVisibleStyle={look.triggerFocusStyle}
    >
      <View style={look.triggerValueStyle}>
        <Text testID={base("value")} style={look.valueTextStyle(committedPath().length === 0)}>
          {displayLabel() || placeholderText()}
        </Text>
      </View>
      <View style={look.trailingStyle}>
        {showClear() ? (
          <View
            testID={base("clear")}
            role="button"
            accessibilityLabel={labels().clear}
            onPress={handleClear}
            hitSlop={look.clearHitSlop}
            style={look.clearButtonStyle}
            hoverStyle={look.clearHoverStyle}
            focusVisibleStyle={look.clearFocusVisibleStyle}
          >
            <ToneIcon
              name="x"
              size={11}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={toneColor("tone-ink-faint")}
            />
          </View>
        ) : null}
        <View testID={base("chevron")} style={look.triggerChevronStyle(effectiveOpen())}>
          <ToneIcon
            name="chevron-down"
            size={14}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")}
          />
        </View>
      </View>
    </View>
  );

  return (
    <View
      testID={props.testID}
      class={props.className ?? props.class}
      style={look.rootStyle}
    >
      {props.label !== undefined && !field ? (
        <Text testID={base("label")} style={fieldLabelStyle()}>
          {required() ? `${props.label} *` : props.label}
        </Text>
      ) : null}
      {useSheet() ? (
        <>
          {triggerElement(true)}
          <ToneSheet
            testID={base("sheet")}
            open={effectiveOpen()}
            side="bottom"
            title={sheetTitle()}
            onOpenChange={(e) => requestOpen(e.open, e.reason)}
            onOpen={onOpen}
          >
            {sheetBody()}
          </ToneSheet>
        </>
      ) : (
        <Popover
          open={effectiveOpen()}
          trigger={triggerElement(false)}
          placement="bottom"
          align="start"
          offset={6}
          margin={8}
          popupStyle={look.popupStyle(maxPopupWidth())}
          popupStartingStyle={{ opacity: 0, transform: "scale(0.96)" }}
          popupEndingStyle={{ opacity: 0, transform: "scale(0.96)" }}
          onOpenChange={(e) => requestOpen(e.open, e.reason)}
          onOpen={onOpen}
        >
          {desktopContent()}
        </Popover>
      )}
      {showInlineError() ? (
        <View testID={base("error")} role="alert" style={look.errorRowStyle}>
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : props.description !== undefined && !field ? (
        <Text testID={base("description")} style={fieldDescriptionStyle()}>
          {props.description}
        </Text>
      ) : null}
    </View>
  );
}

export type CascaderOption = ToneCascaderOption;
export type CascaderProps = ToneCascaderProps;
export const Cascader = ToneCascader;
export default ToneCascader;
