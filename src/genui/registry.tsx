/**
 * NSH GenUI component registry: binds a `ToneCatalog` to NSH TSX
 * implementations. This file maps the 26 core catalog components to NSH Tone
 * components (or small NSH View/Text compositions for Stack/Text/Avatar until
 * those standalone Tone components exist).
 *
 * The registry is deliberately framework-free apart from NSH's own reactive
 * TSX: implementations read the node's current props/bindings through the
 * reactive accessors on `ToneComponentRenderContext`, so a snapshot update
 * patches only the affected props/texts instead of re-running the component.
 */
import { Image, Text, View, type JSX, type TextStyle, type ViewStyle } from "nsh";
import {
  ToneAccordion,
  ToneAlert,
  ToneBadge,
  ToneBanner,
  ToneBreadcrumb,
  ToneButton,
  ToneCallout,
  ToneCard,
  ToneCheckbox,
  ToneCollapsible,
  ToneInput,
  ToneKbd,
  ToneLabel,
  ToneMeter,
  ToneProgress,
  ToneSegmentedControl,
  ToneSelect,
  ToneSeparator,
  ToneSkeleton,
  ToneSlider,
  ToneSwitch,
  ToneTabs,
  ToneTextarea,
} from "../ui/index";
import { toneColor } from "../looks";
import type { ToneIconName } from "../icons";
import { toneCatalog, toneCoreCatalog, type ToneCatalog, type ToneComponentMap } from "./catalog.ts";
import { toneExtendedImplementations } from "./registry-extended.tsx";
import {
  normalizeSafeCatalogUrl,
  type ToneFormValidationResult,
  type ToneResolvedNode,
} from "./core/index.ts";

// ── Registry types ───────────────────────────────────────────────────────────

export interface ToneComponentRenderContext {
  /** Current resolved node accessor (reactive). */
  readonly node: () => ToneResolvedNode;
  /** Current resolved props accessor (reactive). */
  readonly props: () => Readonly<Record<string, unknown>>;
  /** Current state bindings accessor (reactive). */
  readonly bindings: () => Readonly<Record<string, (nextValue: unknown) => void>>;
  /** Dispatch a catalog event (`press`, `change`, ...) through the runtime. */
  readonly emit: (eventName: string, eventPayload?: Record<string, unknown>) => void;
  readonly elementKey: string;
  readonly instanceKey: string;
  /** Current field validation error, if any (reactive). */
  readonly fieldError: () => string | undefined;
  /** Live runtime state snapshot (reactive). */
  readonly state: () => Readonly<Record<string, unknown>>;
  /** Default child slot rendered as NSH elements (reactive). */
  readonly children?: JSX.Element;
  /** Render child nodes matching a predicate/keyed list as NSH elements. */
  readonly renderNodes: (
    nodes: () => readonly ToneResolvedNode[],
    keyPrefix?: string,
  ) => JSX.Element;
  readonly validateForm: (scopeElementKey?: string) => ToneFormValidationResult;
  readonly clearFieldErrors: (fieldKey?: string) => void;
  readonly testID: string;
}

export type ToneComponentImplementation = (ctx: ToneComponentRenderContext) => JSX.Element;

export type ToneRegistryImplementations<TComponents extends ToneComponentMap = ToneComponentMap> = {
  readonly [K in keyof TComponents]: ToneComponentImplementation;
};

export interface ToneRegistry<TCatalog extends ToneCatalog = ToneCatalog> {
  readonly catalog: TCatalog;
  readonly components: Readonly<Record<string, ToneComponentImplementation>>;
  get(componentType: string): ToneComponentImplementation | undefined;
}

/**
 * Binds a catalog to concrete NSH implementations. Every catalog component
 * must have an implementation and out-of-catalog keys are rejected.
 */
export function createToneRegistry<TCatalog extends ToneCatalog>(
  catalog: TCatalog,
  implementations: ToneRegistryImplementations<TCatalog["components"]>,
): ToneRegistry<TCatalog> {
  const record = implementations as Record<string, ToneComponentImplementation>;
  for (const key of Object.keys(record)) {
    if (!catalog.hasComponent(key)) {
      throw new Error(`Registry component "${key}" is not declared in catalog "${catalog.name}".`);
    }
    if (typeof record[key] !== "function") {
      throw new Error(`Registry implementation for "${key}" must be a function.`);
    }
  }
  for (const key of Object.keys(catalog.components)) {
    if (typeof record[key] !== "function") {
      throw new Error(
        `Catalog component "${key}" is missing an NSH implementation in registry for "${catalog.name}".`,
      );
    }
  }
  const frozen = Object.freeze({ ...record });
  return Object.freeze({
    catalog,
    components: frozen,
    get(componentType: string): ToneComponentImplementation | undefined {
      if (!Object.prototype.hasOwnProperty.call(frozen, componentType)) return undefined;
      return frozen[componentType];
    },
  });
}

// ── Shared helpers ───────────────────────────────────────────────────────────

type AnyProps = Record<string, any>;

function propsOf(ctx: ToneComponentRenderContext): () => AnyProps {
  return () => ctx.props() as AnyProps;
}

function textStyle(variant: unknown): TextStyle {
  switch (variant) {
    case "caption":
      return {
        fontSize: 12,
        lineHeight: 17,
        color: toneColor("tone-ink-secondary"),
      };
    case "heading":
      return {
        fontSize: 16,
        lineHeight: 23,
        fontWeight: "600",
        color: toneColor("tone-ink"),
      };
    case "muted":
      return {
        fontSize: 13,
        lineHeight: 19,
        color: toneColor("tone-ink-muted"),
      };
    case "mono":
      return {
        fontSize: 13,
        lineHeight: 19,
        color: toneColor("tone-ink-secondary"),
      };
    case "body":
    default:
      return {
        fontSize: 14,
        lineHeight: 21,
        color: toneColor("tone-ink"),
      };
  }
}

function FieldErrorMessage(props: { error?: string }) {
  return (
    <If when={props.error}>
      {(error) => (
        <Text
          role="alert"
          style={{ fontSize: 12, lineHeight: 17, color: toneColor("tone-danger-ink"), marginTop: 4 }}
        >
          {error()}
        </Text>
      )}
    </If>
  );
}

function isBound(ctx: ToneComponentRenderContext, name: string): boolean {
  return typeof ctx.bindings()[name] === "function";
}

const SAFE_ADAPTER_ICON = /^[a-z0-9-]+$/;

function safeIcon(raw: unknown): ToneIconName | undefined {
  if (typeof raw !== "string" || raw.length === 0 || !SAFE_ADAPTER_ICON.test(raw)) return undefined;
  return raw as ToneIconName;
}

function safeUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw.length === 0) return undefined;
  return normalizeSafeCatalogUrl(raw);
}

function readStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is string => typeof v === "string");
}

function readString(raw: unknown, fallback = ""): string {
  return typeof raw === "string" ? raw : fallback;
}

// ── Layout & surfaces (6) ────────────────────────────────────────────────────

function CardAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const variant = () => (p().variant === "subtle" ? "subtle" : "raised");
  return (
    <ToneCard
      testID={ctx.testID}
      variant={variant()}
      title={p().title}
      description={p().description}
    >
      {ctx.children}
    </ToneCard>
  );
}

const STACK_GAP: Record<string, number> = { xs: 6, sm: 10, md: 16, lg: 24 };
const STACK_ALIGN: Record<string, ViewStyle["alignItems"]> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
};
const STACK_JUSTIFY: Record<string, ViewStyle["justifyContent"]> = {
  start: "flex-start",
  between: "space-between",
  end: "flex-end",
};

function StackAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const rootStyle = (): ViewStyle => {
    const direction = p().direction === "horizontal" ? "horizontal" : "vertical";
    const align = p().align ?? (direction === "horizontal" ? "center" : "stretch");
    const justify = p().justify ?? "start";
    return {
      flexDirection: direction === "horizontal" ? "row" : "column",
      gap: STACK_GAP[p().gap ?? "md"] ?? 16,
      alignItems: STACK_ALIGN[align] ?? "stretch",
      justifyContent: STACK_JUSTIFY[justify] ?? "flex-start",
      flexWrap: p().wrap ? "wrap" : "nowrap",
      alignSelf: "stretch",
      minWidth: 0,
    };
  };
  return (
    <View testID={ctx.testID} style={rootStyle()}>
      {ctx.children}
    </View>
  );
}

function TextAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const variant = () => p().variant ?? "body";
  const heading = () => variant() === "heading";
  return (
    <Text
      testID={ctx.testID}
      role={heading() ? "header" : undefined}
      class={variant() === "mono" ? "font-mono" : undefined}
      style={textStyle(variant())}
    >
      {readString(p().content)}
    </Text>
  );
}

function LabelAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  return (
    <ToneLabel
      testID={ctx.testID}
      label={p().text}
      required={p().required}
      optionalLabel={p().optionalLabel}
      disabled={p().disabled}
    />
  );
}

function SeparatorAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  return (
    <ToneSeparator
      testID={ctx.testID}
      orientation={p().orientation ?? "horizontal"}
      label={p().label}
    />
  );
}

function CollapsibleAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const open = () => (isBound(ctx, "open") ? Boolean(p().open) : p().open);
  return (
    <ToneCollapsible
      testID={ctx.testID}
      trigger={readString(p().trigger)}
      open={open()}
      defaultOpen={p().defaultOpen}
      onOpenChange={(nextOpen) => {
        ctx.bindings().open?.(nextOpen);
        ctx.emit("change", { open: nextOpen });
      }}
    >
      {ctx.children}
    </ToneCollapsible>
  );
}

// ── Status & feedback (10) ───────────────────────────────────────────────────

function AlertAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  return (
    <ToneAlert
      testID={ctx.testID}
      tone={p().tone ?? "neutral"}
      title={p().title}
      dismissible={p().dismissible}
      onDismiss={() => ctx.emit("dismiss")}
    >
      <View style={{ flexDirection: "column", gap: 4 }}>
        {p().message !== undefined ? <Text style={textStyle("body")}>{p().message}</Text> : null}
        {ctx.children}
      </View>
    </ToneAlert>
  );
}

function CalloutAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const open = () => (isBound(ctx, "open") ? Boolean(p().open) : p().open);
  return (
    <ToneCallout
      testID={ctx.testID}
      tone={p().tone ?? "neutral"}
      title={p().title}
      cite={p().cite}
      collapsible={p().collapsible}
      open={open()}
      defaultOpen={p().defaultOpen}
      onOpenChange={(nextOpen) => {
        ctx.bindings().open?.(nextOpen);
        ctx.emit("change", { open: nextOpen });
      }}
    >
      <View style={{ flexDirection: "column", gap: 4 }}>
        {p().message !== undefined ? <Text style={textStyle("body")}>{p().message}</Text> : null}
        {ctx.children}
      </View>
    </ToneCallout>
  );
}

function BannerAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  return (
    <ToneBanner
      testID={ctx.testID}
      tone={p().tone ?? "neutral"}
      title={p().title}
      dismissible={p().dismissible}
      sticky={p().sticky}
      onDismiss={() => ctx.emit("dismiss")}
    >
      <View style={{ flexDirection: "column", gap: 4 }}>
        {p().message !== undefined ? <Text style={textStyle("body")}>{p().message}</Text> : null}
        {ctx.children}
      </View>
    </ToneBanner>
  );
}

const BADGE_ICON_MAP: Record<string, ToneIconName> = {
  check: "check",
  link: "link-2",
  pause: "pause",
  clock: "clock",
  info: "info",
  cpu: "cpu",
  shield: "shield-check",
  sliders: "sliders-horizontal",
  warning: "triangle-alert",
  error: "circle-x",
  up: "arrow-up-right",
  down: "arrow-down-right",
};

function BadgeAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const icon = () => {
    const raw = p().icon;
    if (raw === "none" || raw === undefined) return undefined;
    return typeof raw === "string" ? BADGE_ICON_MAP[raw] : undefined;
  };
  return <ToneBadge testID={ctx.testID} label={p().label} tone={p().tone ?? "neutral"} icon={icon()} />;
}

const PROGRESS_TONE_MAP: Record<string, "primary" | "accent" | "success" | "warning" | "danger" | "info" | "ai"> = {
  neutral: "primary",
  accent: "accent",
  info: "info",
  success: "success",
  warning: "warning",
  destructive: "danger",
  ai: "ai",
};

function ProgressAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  return (
    <ToneProgress
      testID={ctx.testID}
      value={p().value}
      max={p().max}
      indeterminate={p().indeterminate}
      tone={PROGRESS_TONE_MAP[p().tone ?? "neutral"] ?? "primary"}
      size={p().size ?? "sm"}
      label={p().label}
      showValue={p().showValue}
      accessibilityLabel={p().ariaLabel}
    />
  );
}

function MeterAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  return (
    <View testID={ctx.testID} style={{ width: "100%", minWidth: 0 }}>
      <ToneMeter
        value={typeof p().value === "number" ? p().value : 0}
        min={p().min}
        max={p().max}
        label={p().label}
        showValue={p().showValue}
        tone={p().tone ?? "neutral"}
        size={p().size ?? "md"}
        segments={p().segments}
        thresholds={p().thresholds}
        ariaLabel={p().ariaLabel}
      />
    </View>
  );
}

function SkeletonAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const variant = () => (p().variant === undefined || p().variant === "default" ? "text" : p().variant);
  const radius = () => {
    const rounded = p().rounded ?? "md";
    return rounded === "full" ? "pill" : rounded;
  };
  return (
    <ToneSkeleton
      testID={ctx.testID}
      variant={variant()}
      radius={radius()}
      lines={p().lines}
    />
  );
}

function KbdAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  return <ToneKbd testID={ctx.testID} label={readString(p().keys)} />;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return (parts[0] ?? "").slice(0, 2).toUpperCase();
  return `${(parts[0] ?? "").slice(0, 1)}${(parts[1] ?? "").slice(0, 1)}`.toUpperCase();
}

const AVATAR_SIZE: Record<string, number> = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 };
const STATUS_DOT: Record<string, string> = {
  online: "tone-success",
  busy: "tone-danger",
  away: "tone-warning",
  offline: "tone-ink-disabled",
};

function AvatarAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const size = () => AVATAR_SIZE[p().size ?? "md"] ?? 40;
  const radius = () => (p().shape === "squircle" ? Math.round(size() * 0.3) : Math.round(size() / 2));
  const safeSrc = () => safeUrl(p().src);
  const label = () =>
    p().statusLabel ? `${readString(p().name)}, ${p().statusLabel}` : readString(p().name) || undefined;
  return (
    <View
      testID={ctx.testID}
      role="image"
      accessible
      accessibilityLabel={label()}
      style={{
        width: size(),
        height: size(),
        borderRadius: radius(),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: toneColor("tone-bg-muted"),
        position: "relative",
      }}
    >
      {safeSrc() !== undefined ? (
        <Image src={safeSrc()} style={{ width: size(), height: size(), borderRadius: radius() }} />
      ) : p().showInitials === false ? null : (
        <Text
          style={{
            fontSize: Math.round(size() * 0.36),
            fontWeight: "600",
            color: toneColor("tone-ink-secondary"),
          }}
        >
          {initialsOf(readString(p().name))}
        </Text>
      )}
      {p().status !== undefined ? (
        <View
          style={{
            position: "absolute",
            right: -1,
            bottom: -1,
            width: Math.max(8, Math.round(size() * 0.26)),
            height: Math.max(8, Math.round(size() * 0.26)),
            borderRadius: 999,
            borderWidth: 2,
            borderColor: toneColor("tone-bg-card"),
            backgroundColor: toneColor(STATUS_DOT[p().status] ?? "tone-ink-disabled"),
          }}
        />
      ) : null}
    </View>
  );
}

// ── Inputs & controls (9) ───────────────────────────────────────────────────

const KEYBOARD_TYPE: Record<string, string> = {
  email: "email-address",
  number: "numeric",
  url: "url",
  search: "default",
  text: "default",
  password: "default",
};

function InputAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const bound = () => isBound(ctx, "value");
  const value = () => (bound() ? readString(p().value) : (p().value as string | undefined));
  const error = () => (p().error !== undefined ? p().error : ctx.fieldError());
  const type = () => p().type ?? "text";
  const input = (
    <ToneInput
      testID={ctx.testID}
      name={p().name}
      value={value()}
      placeholder={p().placeholder}
      size={p().size ?? "md"}
      surface={p().surface ?? "default"}
      disabled={p().disabled}
      clearable={p().clearable}
      error={error()}
      accessibilityLabel={p().ariaLabel}
      label={p().label}
      togglePassword={type() === "password"}
      keyboardType={KEYBOARD_TYPE[type()] as never}
      onChange={(e: { value: string }) => {
        ctx.bindings().value?.(e.value);
        ctx.emit("change", { value: e.value });
      }}
      onClear={() => {
        ctx.bindings().value?.("");
        ctx.emit("clear", { value: "" });
        ctx.emit("change", { value: "" });
      }}
    />
  );
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      {input}
    </View>
  );
}

function TextareaAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const bound = () => isBound(ctx, "value");
  const value = () => (bound() ? readString(p().value) : (p().value as string | undefined));
  const error = () => (p().error !== undefined ? p().error : ctx.fieldError());
  const minHeight = () => (typeof p().rows === "number" ? Math.max(60, p().rows * 22 + 20) : undefined);
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneTextarea
        testID={ctx.testID}
        name={p().name}
        value={value()}
        placeholder={p().placeholder}
        maxLength={p().maxLength}
        showCount={p().showCount}
        size={p().size ?? "md"}
        surface={p().surface ?? "default"}
        disabled={p().disabled}
        error={error()}
        accessibilityLabel={p().ariaLabel}
        label={p().label}
        minHeight={minHeight()}
        onChange={(e: { value: string }) => {
          ctx.bindings().value?.(e.value);
          ctx.emit("change", { value: e.value });
        }}
      />
    </View>
  );
}

function SwitchAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const checked = () => (isBound(ctx, "checked") ? Boolean(p().checked) : (p().checked as boolean | undefined));
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneSwitch
        testID={ctx.testID}
        checked={checked()}
        label={p().label}
        description={p().description}
        tone={p().tone ?? "accent"}
        disabled={p().disabled}
        accessibilityLabel={p().ariaLabel}
        invalid={Boolean(ctx.fieldError())}
        onCheckedChange={(nextChecked: boolean) => {
          ctx.bindings().checked?.(nextChecked);
          ctx.emit("change", { checked: nextChecked });
        }}
      />
      <FieldErrorMessage error={ctx.fieldError()} />
    </View>
  );
}

function CheckboxAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const checked = () => {
    const raw = p().checked;
    if (isBound(ctx, "checked")) {
      if (raw === "indeterminate") return "indeterminate";
      return Boolean(raw);
    }
    return raw as boolean | "indeterminate" | undefined;
  };
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneCheckbox
        testID={ctx.testID}
        checked={checked()}
        label={p().label}
        description={p().description}
        size={p().size ?? "md"}
        disabled={p().disabled}
        required={p().required}
        invalid={Boolean(ctx.fieldError())}
        accessibilityLabel={p().ariaLabel}
        onCheckedChange={(nextChecked: boolean) => {
          ctx.bindings().checked?.(nextChecked);
          ctx.emit("change", { checked: nextChecked });
        }}
      />
      <FieldErrorMessage error={ctx.fieldError()} />
    </View>
  );
}

function SliderAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const bound = () => isBound(ctx, "value");
  const value = () =>
    bound() ? (p().value ?? p().min ?? 0) : (p().value as number | [number, number] | undefined);
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneSlider
        testID={ctx.testID}
        value={value()}
        min={p().min}
        max={p().max}
        step={p().step}
        label={p().label}
        tone={p().tone ?? "accent"}
        showValue={p().showValue}
        marks={p().marks}
        disabled={p().disabled}
        accessibilityLabel={p().ariaLabel}
        onValueChange={(nextValue: number | [number, number]) => {
          ctx.bindings().value?.(nextValue);
          ctx.emit("change", { value: nextValue });
        }}
      />
      <FieldErrorMessage error={ctx.fieldError()} />
    </View>
  );
}

function SelectAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const bound = () => isBound(ctx, "value");
  const value = () => (bound() ? readString(p().value) : (p().value as string | undefined));
  const error = () => (p().error !== undefined ? p().error : ctx.fieldError());
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneSelect
        testID={ctx.testID}
        options={Array.isArray(p().options) ? p().options : []}
        value={value()}
        label={p().label}
        placeholder={p().placeholder}
        size={p().size ?? "md"}
        disabled={p().disabled}
        error={error()}
        accessibilityLabel={p().ariaLabel ?? p().label}
        onValueChange={(nextValue: string | null) => {
          ctx.bindings().value?.(nextValue);
          ctx.emit("change", { value: nextValue });
        }}
      />
      <FieldErrorMessage error={ctx.fieldError()} />
    </View>
  );
}

function SegmentedControlAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const options = () => (Array.isArray(p().options) ? p().options : []);
  const bound = () => isBound(ctx, "value");
  const value = () => (bound() ? (p().value ?? options()[0]?.value) : (p().value as string | undefined));
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ alignSelf: "flex-start" }}>
      <ToneSegmentedControl
        testID={ctx.testID}
        options={options()}
        value={value()}
        defaultValue={p().defaultValue}
        size={p().size ?? "sm"}
        fullWidth={p().fullWidth}
        ariaLabel={p().ariaLabel}
        onChange={(nextValue: string) => {
          ctx.bindings().value?.(nextValue);
          ctx.emit("change", { value: nextValue });
        }}
      />
    </View>
  );
}

// ── Navigation & disclosure (3) ──────────────────────────────────────────────

function TabsAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const bound = () => isBound(ctx, "value");
  const items = () => (Array.isArray(p().items) ? p().items : []);
  const value = () => (bound() ? (p().value ?? items()[0]?.value) : (p().value as string | undefined));
  const tabItems = () => {
    const source = items();
    return source.map((item: AnyProps) => {
      const slotKids = () =>
        ctx.node().children.filter((child) => child.slot === item.value);
      const hasInline = item.content !== undefined;
      const hasSlots = ctx.node().children.some((child) => child.slot === item.value);
      return {
        id: String(item.value),
        label: String(item.label),
        disabled: Boolean(item.disabled),
        content:
          hasInline || hasSlots ? (
            <View style={{ flexDirection: "column", gap: 8 }}>
              {hasInline ? <Text style={textStyle("body")}>{String(item.content)}</Text> : null}
              {hasSlots ? ctx.renderNodes(slotKids) : null}
            </View>
          ) : undefined,
      };
    });
  };
  const unslotted = () => ctx.node().children.filter((child) => child.slot === undefined);
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0, gap: 8 }}>
      <ToneTabs
        testID={ctx.testID}
        items={tabItems()}
        value={value()}
        defaultValue={p().defaultValue}
        orientation={p().orientation ?? "horizontal"}
        accessibilityLabel={p().ariaLabel}
        onChange={(e: { value: string }) => {
          ctx.bindings().value?.(e.value);
          ctx.emit("change", { value: e.value });
        }}
      />
      <If when={unslotted().length > 0}>
        {() => <View>{ctx.renderNodes(unslotted)}</View>}
      </If>
    </View>
  );
}

function AccordionAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const bound = () => isBound(ctx, "value");
  const value = () => (bound() ? readStringArray(p().value) : (p().value as string[] | undefined));
  const items = () => {
    const source = Array.isArray(p().items) ? p().items : [];
    return source.map((item: AnyProps) => ({
      id: String(item.id),
      title: String(item.title),
      hint: item.meta !== undefined ? String(item.meta) : undefined,
      disabled: Boolean(item.disabled),
      content: <Text style={textStyle("body")}>{String(item.content ?? "")}</Text>,
    }));
  };
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneAccordion
        testID={ctx.testID}
        items={items()}
        value={value()}
        defaultValue={p().defaultValue}
        multiple={p().type === "multiple"}
        onValueChange={(nextValue: string[]) => {
          ctx.bindings().value?.(nextValue);
          ctx.emit("change", { value: nextValue });
        }}
      />
    </View>
  );
}

function BreadcrumbAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const crumbs = () => {
    const source = Array.isArray(p().items) ? p().items : [];
    return source.map((item: AnyProps, index: number) => ({
      label: String(item.label),
      href: safeUrl(item.href),
      onClick: () => ctx.emit("navigate", { label: item.label, href: item.href, index }),
    }));
  };
  return (
    <ToneBreadcrumb
      testID={ctx.testID}
      items={crumbs()}
      maxItems={p().maxItems}
      ariaLabel={p().ariaLabel}
    />
  );
}

// ── Core catalog registry ────────────────────────────────────────────────────

/** Implementations for the 26 core components of `toneCoreCatalog`. */
export const toneCoreImplementations: ToneRegistryImplementations = {
  Card: CardAdapter,
  Stack: StackAdapter,
  Text: TextAdapter,
  Label: LabelAdapter,
  Separator: SeparatorAdapter,
  Collapsible: CollapsibleAdapter,
  Alert: AlertAdapter,
  Callout: CalloutAdapter,
  Banner: BannerAdapter,
  Badge: BadgeAdapter,
  Progress: ProgressAdapter,
  Meter: MeterAdapter,
  Skeleton: SkeletonAdapter,
  Kbd: KbdAdapter,
  Avatar: AvatarAdapter,
  Button: ButtonAdapter,
  Input: InputAdapter,
  Textarea: TextareaAdapter,
  Switch: SwitchAdapter,
  Checkbox: CheckboxAdapter,
  Slider: SliderAdapter,
  Select: SelectAdapter,
  SegmentedControl: SegmentedControlAdapter,
  Tabs: TabsAdapter,
  Accordion: AccordionAdapter,
  Breadcrumb: BreadcrumbAdapter,
};

function ButtonAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  return (
    <ToneButton
      testID={ctx.testID}
      label={readString(p().label)}
      variant={p().variant ?? "primary"}
      size={p().size ?? "md"}
      disabled={p().disabled}
      loading={p().loading}
      type={p().type ?? "button"}
      onPress={() => ctx.emit("press")}
    />
  );
}

/** Registry for the 26-component core Tone catalog on NSH components. */
export const toneCoreRegistry = createToneRegistry(
  toneCoreCatalog,
  toneCoreImplementations as ToneRegistryImplementations<typeof toneCoreCatalog["components"]>,
);

/** Registry binding all 59 `toneCatalog` components to NSH implementations. */
export const toneRegistry = createToneRegistry(
  toneCatalog,
  {
    ...toneCoreImplementations,
    ...toneExtendedImplementations,
  } as ToneRegistryImplementations<typeof toneCatalog["components"]>,
);
