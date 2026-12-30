/**
 * TonePromptComposer — Tone UI's AI chat composer on NSH Views, Canvas,
 * `nsh/base` Input (multiline) / Button, ToneBadge, ToneButton and
 * ToneDropdownMenu.
 *
 * Renders the prompt card with focus/drag edges, an overlaid slash/mention
 * completion listbox above the input (triggered by `/` or `@` at the caret,
 * filtered live, without resizing the card), attachment chips (image preview,
 * file/audio tile, name,
 * size, remove) and mention chips (neutral mono badges with kind icon and
 * remove), a borderless auto-growing multiline Input (16pt under 640pt, base
 * above; 44–200pt) with `submitBehavior="submit"` (Enter sends, Shift+Enter
 * newlines, IME commit does not send), a footer with ghost attach control,
 * optional model picker menu, context-percent ring badge and the primary
 * send/stop button.
 *
 * NSH deviations are documented in `docs-site/src/content/api/prompt-composer.*.md`:
 * the completion menu floats above the card in a root `Overlay` anchored to the
 * composer (so opening it never grows the card),
 * while the completion menu is open it captures ArrowUp/ArrowDown from the
 * input to move the active option (wrapping at both ends, with mouse hover and
 * Enter committing the same option); Escape is reported through `onKeyPress`
 * and blurs the input, and model
 * parameter tuning awaits the standalone ToneModelSwitcher atom.
 */
import {
  Canvas,
  cleanup,
  effect,
  Image,
  keymap,
  Overlay,
  Picker,
  Path2D,
  Scroll,
  signal,
  Text,
  untracked,
  View,
  locale as nshLocale,
  type ImageAsset,
  type InputRef,
  type ViewRef,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button, Input } from "nsh/base";
import {
  pickFiltersForAccept,
  promptComposerLook,
  PROMPT_COMPOSER_MONO_FONT,
  toneColor,
  type ToneAttachmentKind,
  type ToneMentionKind,
  type ToneModelOption,
  type ToneModelParams,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneBadge } from "./badge";
import { ToneButton } from "./button";
import { ToneDropdownMenu, type ToneMenuItem } from "./dropdown-menu";
import { ToneTokenMeter, type ToneTokenMeterProps } from "./token-meter";

export type { ToneAttachmentKind, ToneMentionKind, ToneModelOption, ToneModelParams };

export interface ToneMentionChip {
  /** Stable id used for testIDs and remove callbacks. */
  id: string;
  /** Display label (mono in chips and options). */
  label: string;
  /** Kind shown as a 12pt icon and trailing option text. */
  kind: ToneMentionKind;
}

export interface TonePromptAttachment {
  /** Stable id used for testIDs and remove callbacks. */
  id: string;
  /** File name shown in the chip. */
  name: string;
  /** Visual kind (default `"file"`): image preview, audio glyph or file icon. */
  kind?: ToneAttachmentKind;
  /** Image source shown as a 28pt thumbnail when `kind="image"`. */
  previewUrl?: string | ImageAsset;
  /** Optional size label (e.g. `"1.2 MB"`). */
  size?: string;
}

export interface ToneSlashCommand {
  /** Stable id. */
  id: string;
  /** Command name after `/`. */
  command: string;
  /** Display label (also searched). */
  label: string;
  /** Optional description shown after the command (also searched). */
  description?: string;
  /** Optional leading glyph (JSX). */
  icon?: JSX.Element;
}

export interface TonePromptComposerProps {
  /** Controlled text. */
  value: string;
  /** Text changed (typing, completion insertion). */
  onChange: (val: string) => void;
  /** Enter (without Shift) or the send button pressed with a sendable prompt. */
  onSubmit: () => void;
  /** Stop handler used while `streaming` (button and Escape). */
  onStop?: () => void;
  /** Streaming mode: the primary button becomes Stop and Enter submits nothing. */
  streaming?: boolean;
  /** Input placeholder and accessible name (localized default). */
  placeholder?: string;
  /** Attached mention chips shown above the input. */
  mentions?: ReadonlyArray<ToneMentionChip>;
  onRemoveMention?: (id: string) => void;
  /** Attached files shown above the input. */
  attachments?: ReadonlyArray<TonePromptAttachment>;
  /** Attach button handler; when absent the button opens the NSH file picker and calls `onFilesAdded`. */
  onAddAttachment?: () => void;
  /** Files from the picker, paste or drag-and-drop. Enables the attach button and drop target. */
  onFilesAdded?: (files: File[]) => void;
  /** `file:` URLs of local files copied in a file manager or dropped from the OS.
   * When omitted, `onFilesAdded` receives synthesized placeholder `File`s for these paths. */
  onFileUrisAdded?: (uris: string[]) => void;
  /** Accepted extensions/MIME types for the file picker (e.g. `"image/*,.pdf"`). */
  accept?: string;
  onRemoveAttachment?: (id: string) => void;
  /** Slash commands offered when the text before the caret ends with `/query`. */
  slashCommands?: ReadonlyArray<ToneSlashCommand>;
  /** Mention candidates offered when the text before the caret ends with `@query`. */
  mentionCandidates?: ReadonlyArray<ToneMentionChip>;
  /** Chosen slash command; when provided, the typed token is removed without inserting `/<command> `. */
  onSelectSlashCommand?: (command: ToneSlashCommand) => void;
  /** Chosen mention; when provided, the typed token is removed without inserting `@<label> `. */
  onSelectMention?: (mention: ToneMentionChip) => void;
  /** Models for the optional inline model picker (shown with `model` and `onModelChange`). */
  models?: ReadonlyArray<ToneModelOption>;
  model?: string;
  onModelChange?: (m: string) => void;
  /** Accepted for parity; parameter tuning UI awaits ToneModelSwitcher. */
  modelParams?: ToneModelParams;
  onModelParamsChange?: (next: ToneModelParams) => void;
  /** Context window usage percentage (0–100); clamped and hidden when omitted. */
  contextPercent?: number;
  /** Full context meter rendered in the footer instead of the compact percent badge. */
  contextMeter?: Omit<ToneTokenMeterProps, "testID" | "align" | "style" | "openOnHover">;
  /** Extra control(s) rendered in the footer's left cluster after the attach and
   * model controls and before the context badge. */
  footerAccessory?: JSX.Element | JSX.Element[] | string;
  /** Accepted for parity; NSH keeps focused inputs above the software keyboard natively. */
  stickyKeyboard?: boolean;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Accessible name override for the input (defaults to the placeholder). */
  accessibilityLabel?: string | null;
  /** Extra root classes. */
  class?: string;
  /** Extra root classes (Tone parity). */
  className?: string;
  /** Extra root styles. */
  style?: ViewStyle;
  /** Root id; suffixes: `-attachments` (`-attachment-${id}`: `-preview` / `-icon`, `-name`, `-size`, `-remove`), `-mentions` (`-mention-${id}`: `-icon`, `-label`, `-remove`), `-menu` (`-menu-heading`, `-menu-option-${index}`), `-input`, `-footer`, `-attach` (`-attach-icon`), `-model-menu` (`-model-trigger`, rows `-model-opt-${value}`), `-context` (`-context-ring`, `-context-text`), `-send` (`-send-icon` / `-stop-icon`). */
  testID?: string;
}

type ActiveTrigger =
  | { kind: "slash"; tokenStart: number; tokenEnd: number; key: string; items: ReadonlyArray<ToneSlashCommand> }
  | { kind: "mention"; tokenStart: number; tokenEnd: number; key: string; items: ReadonlyArray<ToneMentionChip> };

function mentionKindIcon(kind: ToneMentionKind): ToneIconName {
  switch (kind) {
    case "file":
      return "file-text";
    case "skill":
      return "cpu";
    case "plugin":
      return "plug";
    default:
      return "terminal";
  }
}

/** Caret position after a single edit, used until NSH reports the real selection. */
function nextCaret(prev: string, next: string, oldCaret: number): number {
  if (next === prev) return Math.min(oldCaret, next.length);
  let prefix = 0;
  const maxPrefix = Math.min(prev.length, next.length);
  while (prefix < maxPrefix && prev.charCodeAt(prefix) === next.charCodeAt(prefix)) prefix += 1;
  let suffix = 0;
  const maxSuffix = Math.min(prev.length, next.length) - prefix;
  while (
    suffix < maxSuffix &&
    prev.charCodeAt(prev.length - 1 - suffix) === next.charCodeAt(next.length - 1 - suffix)
  ) {
    suffix += 1;
  }
  const oldEnd = prev.length - suffix;
  if (oldCaret >= prefix && oldCaret <= oldEnd) {
    return prefix + Math.max(0, next.length - prefix - suffix);
  }
  return next.length;
}

/** Lucide Paperclip drawn on Canvas at Tone's 1.5pt stroke. */
function PaperclipGlyph(props: { size: number; testID?: string }) {
  return (
    <Canvas
      testID={props.testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: props.size, height: props.size }}
      draw={(cx: any, { width }: { width: number }) => {
        cx.save();
        cx.scale(width / 24, width / 24);
        cx.strokeStyle = toneColor("tone-ink-secondary");
        cx.lineWidth = (1.5 * 24) / width;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        cx.stroke(
          new Path2D(
            "m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"
          )
        );
        cx.restore();
      }}
    />
  );
}

/** Lucide Volume2 drawn on Canvas for audio attachment tiles. */
function VolumeGlyph(props: { size: number; testID?: string }) {
  return (
    <Canvas
      testID={props.testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: props.size, height: props.size }}
      draw={(cx: any, { width }: { width: number }) => {
        cx.save();
        cx.scale(width / 24, width / 24);
        cx.strokeStyle = toneColor("tone-ink-muted");
        cx.lineWidth = (1.5 * 24) / width;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        cx.stroke(
          new Path2D(
            "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"
          )
        );
        cx.stroke(new Path2D("M16 9a5 5 0 0 1 0 6"));
        cx.stroke(new Path2D("M19.364 18.364a9 9 0 0 0 0-12.728"));
        cx.restore();
      }}
    />
  );
}

/** 16pt context ring: muted track + accent (warning above 80%) arc from −90°. */
function ContextRingGlyph(props: { value: number; style: ViewStyle; testID?: string }) {
  return (
    <Canvas
      testID={props.testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={props.style}
      draw={(cx: any, { width, height }: { width: number; height: number }) => {
        const pct = Math.max(0, Math.min(100, props.value));
        const stroke = 1.5;
        const w = Math.min(width, height);
        const r = Math.max(1, (w - stroke) / 2);
        const c = w / 2;
        cx.strokeStyle = toneColor("tone-bg-muted");
        cx.lineWidth = stroke;
        cx.beginPath();
        cx.arc(c, c, r, 0, Math.PI * 2);
        cx.stroke();
        if (pct > 0) {
          cx.strokeStyle = toneColor(pct > 80 ? "tone-warning" : "tone-accent");
          cx.lineWidth = stroke;
          cx.lineCap = "round";
          cx.beginPath();
          cx.arc(c, c, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct) / 100);
          cx.stroke();
        }
      }}
    />
  );
}

export function TonePromptComposer(props: TonePromptComposerProps) {
  let inputRef: InputRef | undefined;
  let rootRef: ViewRef | undefined;
  const rootWidth = signal(0);
  const focused = signal(false);
  const dragOver = signal(false);
  const caretPos = signal(props.value.length);
  const contentHeight = signal(0);
  const menuDismissedAt = signal<string | null>(null);
  const hoverIdx = signal<number | null>(null);

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const cls = () => {
    const parts = [props.class, props.className].filter((c) => typeof c === "string" && c.length > 0);
    return parts.length > 0 ? parts.join(" ") : undefined;
  };

  const uiLocale = () => String(props.locale ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().trim().toLowerCase().startsWith("zh");
  const streaming = () => !!props.streaming;
  const attachments = () => props.attachments ?? [];
  const mentions = () => props.mentions ?? [];
  const slashCommands = () => props.slashCommands ?? [];
  const mentionCandidates = () => props.mentionCandidates ?? [];

  const look = promptComposerLook({
    focused,
    dragOver,
    style: props.style,
  });

  const resolvedPlaceholder = () =>
    props.placeholder ??
    (isZh() ? "输入任务、/ 命令或 @ 引用文件..." : "Ask, type / command, or @mention...");

  const clampedCtx = (): number | null => {
    const raw = props.contextPercent;
    if (raw === undefined || !Number.isFinite(raw)) return null;
    return Math.min(100, Math.max(0, raw));
  };

  const canSend = () =>
    streaming() ? Boolean(props.onStop) : props.value.trim().length > 0 || attachments().length > 0;
  const canAttach = () => Boolean(props.onAddAttachment || props.onFilesAdded);

  const activeTrigger = (): ActiveTrigger | null => {
    const value = props.value;
    const caret = Math.min(Math.max(0, caretPos()), value.length);
    const before = value.slice(0, caret);
    const match = before.match(/(?:^|\s)([/@])([^\s/@]*)$/);
    if (!match) return null;
    const triggerChar = match[1] as "/" | "@";
    const queryText = match[2] ?? "";
    const tokenStart = caret - queryText.length - 1;
    const key = `${tokenStart}:${triggerChar}${queryText}`;
    if (menuDismissedAt() === key) return null;
    const q = queryText.toLowerCase();
    if (triggerChar === "/" && slashCommands().length > 0) {
      const items = slashCommands().filter(
        (cmd) =>
          cmd.command.toLowerCase().includes(q) ||
          cmd.label.toLowerCase().includes(q) ||
          (cmd.description ?? "").toLowerCase().includes(q)
      );
      if (items.length === 0) return null;
      return { kind: "slash", tokenStart, tokenEnd: caret, key, items };
    }
    if (triggerChar === "@" && mentionCandidates().length > 0) {
      const items = mentionCandidates().filter(
        (m) => m.label.toLowerCase().includes(q) || m.kind.toLowerCase().includes(q)
      );
      if (items.length === 0) return null;
      return { kind: "mention", tokenStart, tokenEnd: caret, key, items };
    }
    return null;
  };

  const activeIdx = () => {
    const trig = activeTrigger();
    if (!trig) return 0;
    const idx = hoverIdx() ?? 0;
    return Math.min(Math.max(0, idx), trig.items.length - 1);
  };

  const moveSelection = (delta: number) => {
    const trig = activeTrigger();
    if (!trig || trig.items.length === 0) return;
    const count = trig.items.length;
    hoverIdx.set((activeIdx() + delta + count) % count);
  };

  const commitSelection = (index: number) => {
    const trig = activeTrigger();
    if (!trig) return;
    const value = props.value;
    const before = value.slice(0, trig.tokenStart);
    const after = value.slice(trig.tokenEnd);
    if (trig.kind === "slash") {
      const cmd = trig.items[index];
      if (!cmd) return;
      const inserted = props.onSelectSlashCommand ? "" : `/${cmd.command} `;
      const nextVal = `${before}${inserted}${after}`;
      caretPos.set(before.length + inserted.length);
      menuDismissedAt.set(null);
      hoverIdx.set(null);
      props.onChange(nextVal);
      props.onSelectSlashCommand?.(cmd);
    } else {
      const mention = trig.items[index];
      if (!mention) return;
      const inserted = props.onSelectMention ? "" : `@${mention.label} `;
      const nextVal = `${before}${inserted}${after}`;
      caretPos.set(before.length + inserted.length);
      menuDismissedAt.set(null);
      hoverIdx.set(null);
      props.onChange(nextVal);
      props.onSelectMention?.(mention);
    }
    inputRef?.focus();
  };

  const emitFiles = (list: ReadonlyArray<File> | null | undefined) => {
    if (!props.onFilesAdded || !list || list.length === 0) return;
    props.onFilesAdded([...list]);
  };

  const openPicker = () => {
    if (props.onAddAttachment) {
      props.onAddAttachment();
      return;
    }
    if (!props.onFilesAdded) return;
    const opts: { multiple: boolean; filters?: { name: string; extensions: string[] }[] } = { multiple: true };
    const filters = pickFiltersForAccept(props.accept, isZh());
    if (filters) opts.filters = filters;
    try {
      Picker.pickFiles(opts)
        .then((picked) => {
          if (!picked || picked.length === 0) return;
          const files: File[] = [];
          for (const p of picked) {
            if (p.file) files.push(p.file);
          }
          emitFiles(files);
        })
        .catch(() => {});
    } catch {
      // Picker.pickFiles rejects ungranted capabilities; treat as cancelled.
    }
  };

  const handleChange = (e: { value: string }) => {
    const prev = props.value;
    const next = e.value;
    caretPos.set(nextCaret(prev, next, Math.min(caretPos(), prev.length)));
    menuDismissedAt.set(null);
    hoverIdx.set(null);
    props.onChange(next);
  };

  const handleSubmit = () => {
    const trig = activeTrigger();
    if (trig) {
      commitSelection(activeIdx());
      return;
    }
    if (!streaming() && (props.value.trim().length > 0 || attachments().length > 0)) props.onSubmit();
  };

  const handleKeyPress = (e: { key: string }) => {
    if (e.key !== "Escape") return;
    const trig = activeTrigger();
    if (trig) {
      menuDismissedAt.set(trig.key);
      hoverIdx.set(null);
      return;
    }
    if (streaming() && props.onStop) props.onStop();
  };

  let menuKeyUnbinds: Array<() => void> = [];
  const unbindMenuKeys = () => {
    for (const unbind of menuKeyUnbinds) unbind();
    menuKeyUnbinds = [];
  };
  effect(() => {
    const trig = focused() ? activeTrigger() : null;
    const open = !!trig && trig.items.length > 0;
    untracked(() => {
      unbindMenuKeys();
      if (!open) return;
      const opts = { when: "always" as const, forFocus: true, repeat: true };
      menuKeyUnbinds = [
        keymap.bind(
          "down",
          () => {
            if (activeTrigger()) moveSelection(1);
          },
          opts,
        ),
        keymap.bind(
          "up",
          () => {
            if (activeTrigger()) moveSelection(-1);
          },
          opts,
        ),
      ];
    });
  });
  cleanup(() => unbindMenuKeys());

  const emitUris = (uris: ReadonlyArray<string> | null | undefined) => {
    if (!uris || uris.length === 0) return;
    if (props.onFileUrisAdded) {
      props.onFileUrisAdded([...uris]);
      return;
    }
    // Fallback for callers that handle only File objects: surface the path
    // as the name so the app can resolve the local file itself.
    const files = uris.map((uri, index) => {
      const name = uri.startsWith("file://") ? decodeURIComponent(uri.split("/").pop() ?? uri) : uri;
      return new File([], name, { type: "application/octet-stream", lastModified: index });
    });
    emitFiles(files);
  };

  const handlePaste = (e: {
    files?: ReadonlyArray<File>;
    uris?: ReadonlyArray<string>;
  }) => {
    if (!props.onFilesAdded && !props.onFileUrisAdded) return;
    emitFiles(e?.files);
    emitUris(e?.uris);
  };

  const handleFileDrop = (e: {
    files?: ReadonlyArray<{ file: File | null; status: string }>;
    uris?: ReadonlyArray<string>;
  }) => {
    dragOver.set(false);
    if (!props.onFilesAdded && !props.onFileUrisAdded) return;
    const files: File[] = [];
    for (const f of e?.files ?? []) {
      if (f.file) files.push(f.file);
    }
    emitFiles(files);
    emitUris(e?.uris);
  };

  const inputHeight = () => {
    const raw = contentHeight();
    if (raw <= 0) return undefined;
    return Math.max(44, Math.min(200, Math.ceil(raw)));
  };

  const inputStyle = () => {
    const style = look.inputStyle();
    const h = inputHeight();
    if (h !== undefined) {
      style.height = h;
      style.minHeight = h;
    }
    return style;
  };

  const optionButton = (index: number, content: JSX.Element) => {
    const active = () => activeIdx() === index;
    return (
      <Button
        testID={base(`menu-option-${index}`)}
        role="option"
        accessibilityState={{ selected: active() }}
        style={look.optionStyle(active())}
        hoverStyle={look.optionHoverStyle}
        focusVisibleStyle={look.optionFocusVisibleStyle}
        onMouseEnter={() => hoverIdx.set(index)}
        onPress={() => commitSelection(index)}
      >
        {content}
      </Button>
    );
  };

  const slashOption = (cmd: ToneSlashCommand, index: number) =>
    optionButton(
      index,
      <>
        <View style={look.optionLeftStyle}>
          {cmd.icon !== undefined ? (
            <View testID={base(`menu-option-${index}-icon`)} style={look.optionIconStyle}>
              {cmd.icon}
            </View>
          ) : null}
          <Text testID={base(`menu-option-${index}-command`)} style={look.commandStyle}>
            {`/${cmd.command}`}
          </Text>
          <Text testID={base(`menu-option-${index}-description`)} style={look.optionDescriptionStyle}>
            {cmd.description ?? cmd.label}
          </Text>
        </View>
      </>
    );

  const mentionOption = (m: ToneMentionChip, index: number) =>
    optionButton(
      index,
      <>
        <View style={look.optionLeftStyle}>
          <View testID={base(`menu-option-${index}-icon`)} style={look.optionIconStyle}>
            <ToneIcon
              name={mentionKindIcon(m.kind)}
              size={12}
              absoluteStrokeWidth
              tint={toneColor("tone-ink-muted")}
            />
          </View>
          <Text testID={base(`menu-option-${index}-label`)} style={look.mentionLabelOptionStyle}>
            {m.label}
          </Text>
        </View>
        <Text testID={base(`menu-option-${index}-kind`)} style={look.optionKindStyle}>
          {m.kind}
        </Text>
      </>
    );

  const menuView = () => {
    const trig = activeTrigger();
    if (!trig) return null;
    // Floating over the composer so the completion list never stretches the
    // input card's layout. Match the composer card's measured width: an
    // Overlay's percentage width is relative to the root view, not the anchor.
    const width = rootWidth() || undefined;
    return (
      <Overlay
        testID={base("menu")}
        anchor={rootRef}
        placement="top"
        align="start"
        offset={8}
        margin={8}
        onPressOutside={() => {
          menuDismissedAt.set(trig.key);
          hoverIdx.set(null);
        }}
        style={{ ...look.menuStyle, ...(width ? { width } : {}) }}
      >
        {menuContent(trig)}
      </Overlay>
    );
  };

  const menuContent = (trig: ActiveTrigger) => {
    const heading =
      trig.kind === "slash"
        ? isZh()
          ? "命令 (/)"
          : "Commands (/)"
        : isZh()
          ? "引用 (@)"
          : "Mentions (@)";
    const listboxLabel =
      trig.kind === "slash"
        ? isZh()
          ? "斜杠命令"
          : "Slash commands"
        : isZh()
          ? "引用候选项"
          : "Mention suggestions";
    return (
      <View
        role="listbox"
        accessibilityLabel={listboxLabel}
      >
        <Scroll scrollbar={false} style={look.menuScrollStyle}>
          <View style={look.menuInnerStyle}>
            <Text testID={base("menu-heading")} style={look.menuHeadingStyle}>
              {heading}
            </Text>
            {trig.kind === "slash"
              ? trig.items.map((cmd, idx) => slashOption(cmd, idx))
              : trig.items.map((m, idx) => mentionOption(m, idx))}
          </View>
        </Scroll>
      </View>
    );
  };

  const attachmentChip = (att: TonePromptAttachment) => {
    const chipBase = (suffix: string) => base(`attachment-${att.id}-${suffix}`);
    return (
      <View testID={base(`attachment-${att.id}`)} style={look.attachmentChipStyle}>
        {att.kind === "image" && att.previewUrl !== undefined ? (
          <Image
            testID={chipBase("preview")}
            src={att.previewUrl}
            accessibilityLabel={att.name}
            style={look.attachmentPreviewStyle}
          />
        ) : (
          <View testID={chipBase("icon")} style={look.attachmentIconStyle}>
            {att.kind === "audio" ? (
              <VolumeGlyph testID={chipBase("audio-icon")} size={13} />
            ) : (
              <ToneIcon
                testID={chipBase("file-icon")}
                name="file-text"
                size={16}
                tint={toneColor("tone-ink-muted")}
              />
            )}
          </View>
        )}
        <View style={look.attachmentBodyStyle}>
          <Text testID={chipBase("name")} style={look.attachmentNameStyle}>
            {att.name}
          </Text>
          {att.size ? (
            <Text testID={chipBase("size")} style={look.attachmentSizeStyle}>
              {att.size}
            </Text>
          ) : null}
        </View>
        {props.onRemoveAttachment ? (
          <Button
            testID={chipBase("remove")}
            accessibilityLabel={
              isZh() ? `移除附件 ${att.name}` : `Remove attachment ${att.name}`
            }
            onPress={() => props.onRemoveAttachment?.(att.id)}
            style={look.chipRemoveStyle}
            hoverStyle={look.chipRemoveHoverStyle}
            focusVisibleStyle={look.chipRemoveFocusVisibleStyle}
            hitSlop={8}
          >
            <ToneIcon
              name="x"
              size={11}
              absoluteStrokeWidth
              tint={toneColor("tone-ink-muted")}
            />
          </Button>
        ) : null}
      </View>
    );
  };

  const attachmentsView = () => {
    const list = attachments();
    if (list.length === 0) return null;
    return (
      <View testID={base("attachments")} style={look.attachmentsStyle}>
        {list.map(attachmentChip)}
      </View>
    );
  };

  const mentionChip = (m: ToneMentionChip) => {
    const chipBase = (suffix: string) => base(`mention-${m.id}-${suffix}`);
    return (
      <ToneBadge
        testID={base(`mention-${m.id}`)}
        tone="neutral"
        style={look.mentionBadgeStyle}
      >
        <View style={look.mentionContentStyle}>
          <View testID={chipBase("icon")} style={look.mentionIconStyle}>
            <ToneIcon
              name={mentionKindIcon(m.kind)}
              size={12}
              absoluteStrokeWidth
              tint={toneColor("tone-ink-muted")}
            />
          </View>
          <Text testID={chipBase("label")} style={look.mentionLabelStyle}>
            {m.label}
          </Text>
          {props.onRemoveMention ? (
            <Button
              testID={chipBase("remove")}
              accessibilityLabel={isZh() ? `移除 ${m.label}` : `Remove ${m.label}`}
              onPress={() => props.onRemoveMention?.(m.id)}
              style={look.mentionRemoveStyle}
              hoverStyle={look.chipRemoveHoverStyle}
              focusVisibleStyle={look.chipRemoveFocusVisibleStyle}
              hitSlop={8}
            >
              <ToneIcon
                name="x"
                size={11}
                absoluteStrokeWidth
                tint={toneColor("tone-ink-muted")}
              />
            </Button>
          ) : null}
        </View>
      </ToneBadge>
    );
  };

  const mentionsView = () => {
    const list = mentions();
    if (list.length === 0) return null;
    return (
      <View testID={base("mentions")} style={look.mentionsStyle}>
        {list.map(mentionChip)}
      </View>
    );
  };

  const modelControl = () => {
    const models = props.models;
    if (!models || models.length === 0 || props.model === undefined || !props.onModelChange) return null;
    const active = models.find((m) => m.value === props.model) ?? models[0];
    const items: ToneMenuItem[] = [];
    let lastGroup: string | undefined;
    models.forEach((m, idx) => {
      if (m.group && m.group !== lastGroup) {
        items.push({ id: `group-${idx}`, type: "label", label: m.group });
      }
      lastGroup = m.group;
      items.push({
        id: `opt-${m.value}`,
        type: "radio",
        label: m.label,
        shortcut: m.badge ?? m.provider,
        checked: active ? m.value === active.value : false,
        disabled: m.disabled,
        onSelect: () => props.onModelChange?.(m.value),
      });
    });
    return (
      <ToneDropdownMenu
        testID={base("model-menu")}
        trigger={
          <ToneButton
            testID={base("model-trigger")}
            variant="ghost"
            size="sm"
            label={active?.label ?? props.model}
            trailingIcon="chevron-down"
            accessibilityLabel={isZh() ? "选择模型" : "Select model"}
          />
        }
        items={items}
        placement="top"
        offset={4}
      />
    );
  };

  const attachControl = () => {
    if (!canAttach()) return null;
    return (
      <ToneButton
        testID={base("attach")}
        variant="ghost"
        size="icon-sm"
        accessibilityLabel={isZh() ? "添加附件" : "Add attachment"}
        onPress={openPicker}
      >
        <PaperclipGlyph testID={base("attach-icon")} size={14} />
      </ToneButton>
    );
  };

  const contextView = () => {
    if (props.contextMeter) {
      return (
        <ToneTokenMeter
          {...props.contextMeter}
          testID={base("context")}
          align="end"
          openOnHover
        />
      );
    }
    const pct = clampedCtx();
    if (pct === null) return null;
    const label = isZh() ? `上下文 ${pct}%` : `Context ${pct}%`;
    return (
      <View
        testID={base("context")}
        role="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(pct), text: `${pct}%` }}
        style={look.contextStyle}
      >
        <ContextRingGlyph testID={base("context-ring")} value={pct} style={look.ringStyle} />
        <Text testID={base("context-text")} style={look.contextTextStyle}>
          {`${pct}%`}
        </Text>
      </View>
    );
  };

  const sendControl = () => (
    <ToneButton
      testID={base("send")}
      variant="primary"
      size="icon-sm"
      accessibilityLabel={
        streaming()
          ? isZh()
            ? "停止"
            : "Stop"
          : isZh()
            ? "发送"
            : "Send"
      }
      disabled={!canSend()}
      onPress={streaming() ? props.onStop : props.onSubmit}
    >
      {streaming() ? (
        <View
          testID={base("stop-icon")}
          style={{ alignItems: "center", justifyContent: "center" }}
        >
          <View style={look.stopGlyphStyle} />
        </View>
      ) : (
        <View
          testID={base("send-icon")}
          style={{ alignItems: "center", justifyContent: "center" }}
        >
          <ToneIcon
            name="send"
            size={14}
            absoluteStrokeWidth
            tint={toneColor("tone-ink-on-primary")}
          />
        </View>
      )}
    </ToneButton>
  );

  return (
    <View
      ref={(node: ViewRef) => {
        rootRef = node;
        void node?.measure().then((measured) => {
          if (measured) rootWidth.set(measured.bounds.size.width);
        });
      }}
      onLayout={(e: { bounds: { size: { width: number } } }) => {
        rootWidth.set(e.bounds.size.width);
      }}
      testID={props.testID}
      class={cls()}
      style={look.rootStyle}
      onFileDragEnter={
        props.onFilesAdded
          ? () => {
              dragOver.set(true);
            }
          : undefined
      }
      onFileDragLeave={
        props.onFilesAdded
          ? () => {
              dragOver.set(false);
            }
          : undefined
      }
      onFileDrop={props.onFilesAdded ? handleFileDrop : undefined}
    >
      {menuView()}
      {attachmentsView()}
      {mentionsView()}
      <Input
        ref={(node: InputRef) => {
          inputRef = node;
        }}
        testID={base("input")}
        multiline
        submitBehavior="submit"
        value={props.value}
        placeholder={resolvedPlaceholder()}
        accessibilityLabel={props.accessibilityLabel ?? resolvedPlaceholder()}
        style={inputStyle()}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onKeyPress={handleKeyPress}
        onPaste={handlePaste}
        onSelectionChange={(e: { start: number; end: number }) => {
          caretPos.set(Math.min(props.value.length, Math.max(0, e.start)));
        }}
        onContentSizeChange={(e: { size: { width: number; height: number } }) => {
          contentHeight.set(e.size.height);
        }}
        onFocus={() => focused.set(true)}
        onBlur={() => focused.set(false)}
      />
      <View testID={base("footer")} style={look.footerStyle}>
        <View style={look.footerLeftStyle}>
          {attachControl()}
          {modelControl()}
          {props.footerAccessory ?? null}
          {contextView()}
        </View>
        {sendControl()}
      </View>
    </View>
  );
}

export default TonePromptComposer;
