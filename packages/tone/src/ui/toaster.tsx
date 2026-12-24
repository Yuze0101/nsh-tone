/**
 * ToneToaster — Tone UI's toast notifications on `nsh/base`
 * `ToastManager` / `ToastStack` / `Toast`.
 *
 * A single `<ToneToaster />` mounted at the app root renders the active
 * toasts; `toast(...)` shows one from anywhere, `updateToast` changes one in
 * place, `dismissToast` / `dismissAllToasts` close them. Toasts use
 * `toastLook` (paper card, hairline border, matte popover shadow), kind
 * icons tinted by `toastKindTint`, `toastTitle` / `toastText`, a compact
 * link action and a ghost close button. The stack is placed in an `Overlay`
 * (pointer: bottom-right cards 340 wide; touch: full width above the bottom
 * safe area), swiped right / down, heard with Escape, and expands under the
 * pointer or a finger (pausing timeouts while expanded). The enter / exit
 * follow the manager's lifecycle through Tailwind transition classes.
 */
import { Overlay, platform, reduceMotion, safeArea, signal, Text, View, type ViewStyle } from "nsh";
import { Toast, type ToastEntry, ToastManager, ToastStack } from "nsh/base";
import {
  read,
  toastIconBoxStyle,
  toastKindTint,
  toastLook,
  toastText,
  toastTitle,
  type Live,
  type ToneToastKind,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";

export type { ToneToastKind };

/** Where the stack anchors: the newest toast is nearest the edge. */
export type ToneToastPlacement =
  | "topLeft"
  | "topCenter"
  | "topRight"
  | "bottomLeft"
  | "bottomCenter"
  | "bottomRight"
  | "leftCenter"
  | "rightCenter";

export interface ToneToastAction {
  /** Action label (e.g. "Undo"). */
  label: string;
  /** Called before the toast closes. */
  onPress?: () => void;
  /** Keep the toast open after the action (default false: dismiss). */
  keepsOpen?: boolean;
}

export interface ToneToastOptions {
  /** Unique id; showing another toast with the same id replaces it. */
  id?: string;
  title: string;
  description?: string;
  /** `neutral` (default), `success`, `warning`, `danger`, `info`, `loading`. */
  kind?: ToneToastKind;
  /** Icon override (defaults to the kind's icon). */
  icon?: ToneIconName;
  /** Milliseconds shown while present and not paused (default 5000; `Infinity` stays). */
  duration?: number;
  /** Inline action at the trailing side. */
  action?: ToneToastAction;
  /** Show the ghost close button (default true). */
  dismissible?: boolean;
  /** Accessible label of the close button (default "Dismiss notification"). */
  dismissLabel?: string;
  /** Reader role (default: `alert` for danger/warning, `status` otherwise). */
  role?: "alert" | "status";
  /** Called once the toast has fully left (timeout, swipe, Escape, action or close). */
  onDismiss?: () => void;
}

export interface ToneToasterProps {
  /** Stack anchor (default: bottomRight with a pointer, bottomCenter on touch). */
  placement?: ToneToastPlacement;
  /** Escape dismisses the newest toast while any shows (default true). */
  closeOnEscape?: boolean;
  /** Card width on desktop (default 340; touch uses the full width up to 480). */
  width?: number;
  /** Margin from the viewport edge / safe area (default 16). */
  offset?: number;
  /** Extra stack style. */
  style?: Live<ViewStyle | undefined>;
  /** Root test id; toasts are `${testID ?? "tone-toaster"}-toast-${id}`. */
  testID?: string;
}

const DEFAULT_DURATION = 5000;
const TICK = 50;
const KIND_ICONS: Record<ToneToastKind, ToneIconName> = {
  neutral: "bell",
  success: "circle-check",
  warning: "triangle-alert",
  danger: "circle-x",
  info: "info",
  loading: "refresh-cw",
};

const manager = new ToastManager();
const shown = signal<ToastEntry[]>([]);
const contents = signal<Record<string, ToneToastOptions>>({});
const expanded = signal(false);
let timer: ReturnType<typeof setInterval> | undefined;
let seq = 0;

function visibleLimit(): number {
  return 3;
}

function sync() {
  shown.set(manager.visible(visibleLimit()));
}

function tick() {
  const advanced = manager.advance(expanded());
  for (const gone of advanced.removed) {
    const options = contents()[gone.id];
    if (options) {
      const { [gone.id]: _, ...rest } = contents();
      contents.set(rest);
      options.onDismiss?.();
    }
  }
  if (advanced.changed || advanced.removed.length > 0) sync();
  if (manager.isEmpty()) {
    expanded.set(false);
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  }
}

function run() {
  sync();
  if (manager.isEmpty()) return;
  timer ??= setInterval(tick, TICK);
}

/**
 * Shows a toast through the mounted `<ToneToaster />` and returns its id.
 * The manager's enter / exit and timeout follow its Sonner motion.
 */
export function toast(options: ToneToastOptions): string {
  const id = options.id ?? `tone-toast-${++seq}`;
  contents.set({ ...contents(), [id]: options });
  const duration = options.duration ?? DEFAULT_DURATION;
  manager.push(id, id, { timeout: Number.isFinite(duration) ? duration : null });
  run();
  return id;
}

/**
 * Changes a showing toast in place (title, description, kind, icon, action,
 * dismissible, dismissLabel, role, onDismiss); returns false when no toast
 * has that id. `duration` is fixed when the toast is pushed: dismiss and
 * show it again to restart its timeout.
 */
export function updateToast(id: string, patch: Partial<Omit<ToneToastOptions, "id" | "duration">>): boolean {
  const current = contents()[id];
  if (!current) return false;
  contents.set({ ...contents(), [id]: { ...current, ...patch, id: current.id } });
  return true;
}

/** Begins closing one toast, or every toast when `id` is omitted. */
export function dismissToast(id?: string): void {
  if (id === undefined) manager.dismissAll();
  else manager.dismiss(id);
  run();
}

/** Alias of `dismissToast()` with no id: closes every showing toast. */
export function dismissAllToasts(): void {
  dismissToast();
}

function newestActiveId(): string | undefined {
  const active = shown().filter((entry) => entry.status !== "ending");
  return active.length > 0 ? active[active.length - 1].id : undefined;
}

function placementFor(placement?: ToneToastPlacement): ToneToastPlacement {
  return placement ?? (platform.desktop ? "bottomRight" : "bottomCenter");
}

function overlayStyle(placement: ToneToastPlacement, offset: number): ViewStyle {
  const insets = safeArea();
  const style: ViewStyle = { pointerEvents: "box-none" };
  const vertical = placement.startsWith("top") ? "top" : placement.startsWith("bottom") ? "bottom" : "center";
  const horizontal =
    placement === "topLeft" || placement === "bottomLeft" || placement === "leftCenter"
      ? "left"
      : placement === "topRight" || placement === "bottomRight" || placement === "rightCenter"
        ? "right"
        : "center";
  if (vertical === "top") {
    style.top = 0;
    style.paddingTop = offset;
  } else if (vertical === "bottom") {
    style.bottom = 0;
    style.paddingBottom = insets.bottom + offset;
  } else {
    style.top = 0;
    style.bottom = 0;
    style.justifyContent = "center";
  }
  if (horizontal === "left") {
    style.left = 0;
    style.paddingLeft = insets.left + offset;
  } else if (horizontal === "right") {
    style.right = 0;
    style.paddingRight = insets.right + offset;
  } else {
    style.left = 0;
    style.right = 0;
    style.paddingHorizontal = 16;
  }
  style.alignItems = horizontal === "left" ? "flex-start" : horizontal === "right" ? "flex-end" : "center";
  return style;
}

function ToastItem(props: { entry: ToastEntry; idPrefix: string }) {
  const base = () => `${props.idPrefix}-toast-${props.entry.id}`;
  const content = () => contents()[props.entry.id] ?? { title: "" };
  const kind = (): ToneToastKind => content().kind ?? "neutral";
  const iconName = (): ToneIconName => content().icon ?? KIND_ICONS[kind()];
  const role = (): "alert" | "status" =>
    content().role ?? (kind() === "danger" || kind() === "warning" ? "alert" : "status");
  const label = () => [content().title, content().description].filter(Boolean).join(". ");

  const runAction = () => {
    const action = content().action;
    action?.onPress?.();
    if (action?.keepsOpen !== true) dismissToast(props.entry.id);
  };

  return (
    <Toast
      testID={base()}
      transitionStatus={props.entry.status}
      accessibilityLabel={label()}
      role={role()}
      onDismissRequest={() => dismissToast(props.entry.id)}
      class="transition-all duration-200 ease-out"
      startingClass="opacity-0 translate-y-4"
      endingClass="opacity-0 scale-95"
      swipingClass="transition-none"
      swipeDirection={platform.desktop ? "right" : "down"}
      style={toastLook()}
    >
      <View testID={`${base()}-icon`} style={toastIconBoxStyle()}>
        {kind() === "loading" ? (
          <View class={reduceMotion() ? "" : "animate-spin"}>
            <ToneIcon name={iconName()} size={16} tint={toastKindTint(kind())} />
          </View>
        ) : (
          <ToneIcon name={iconName()} size={16} tint={toastKindTint(kind())} />
        )}
      </View>
      <View style={{ flexGrow: 1, flexShrink: 1, gap: 2 }}>
        <Text style={toastTitle()}>{content().title}</Text>
        {content().description !== undefined ? <Text style={toastText()}>{content().description}</Text> : null}
      </View>
      {content().action !== undefined ? (
        <ToneButton
          testID={`${base()}-action`}
          variant="link"
          size="sm"
          label={content().action!.label}
          onPress={runAction}
          style={{ flexShrink: 0 }}
        />
      ) : null}
      {content().dismissible !== false ? (
        <ToneButton
          testID={`${base()}-close`}
          variant="ghost"
          size="icon-sm"
          icon="x"
          accessibilityLabel={content().dismissLabel ?? "Dismiss notification"}
          onPress={() => dismissToast(props.entry.id)}
          style={{ flexShrink: 0 }}
        />
      ) : null}
    </Toast>
  );
}

/**
 * Mounts the toast stack once near the app root; shows what `toast(...)`
 * pushed and lays it out in an `Overlay` (pointer: bottom-right cards;
 * touch: full-width capsules above the bottom safe area).
 */
export function ToneToaster(props: ToneToasterProps) {
  const placement = placementFor(props.placement);
  const offset = props.offset ?? 16;
  const width = props.width ?? 340;
  const prefix = props.testID ?? "tone-toaster";

  const stackStyle = (): ViewStyle => ({
    width: platform.desktop ? width : "100%",
    maxWidth: 480,
    ...(read(props.style) ?? {}),
  });

  return (
    <Overlay testID={props.testID} style={overlayStyle(placement, offset)}>
      <ToastStack
        placement={placement}
        closeOnEscape={props.closeOnEscape ?? true}
        onExpandedChange={(event) => expanded.set(event.expanded)}
        onCancel={() => {
          const newest = newestActiveId();
          if (newest !== undefined) dismissToast(newest);
        }}
        style={stackStyle()}
      >
        <Each of={shown()} key={(entry: ToastEntry) => entry.id}>
          {(entry) => <ToastItem entry={entry()} idPrefix={prefix} />}
        </Each>
      </ToastStack>
    </Overlay>
  );
}

export default ToneToaster;
