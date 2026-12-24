/**
 * ToneRichTextEditor — Tone UI's rich text editor on `nsh/base` `RichEditor`
 * with the look from `looks/rich-text-editor.ts` and a Tone formatting
 * toolbar.
 *
 * `nsh/base` owns the document model, editing, keyboard, input methods,
 * selection, clipboard and accessibility; Tone adds the recessed frame with
 * toolbar strip, label/required/description/error framing, sm/md-sized
 * toolbar controls (marks, headings, lists, quote, code block, undo/redo)
 * reflecting the live selection, a default `StarterKit` session with
 * markdown/text/html seed content, and invalid/disabled/read-only states.
 */
import { cleanup, effect, signal, Text, View, type JSX, type StyleProp, type TextStyle, type ViewStyle } from "nsh";
import {
  RichEditor,
  StarterKit,
  command,
  createRichEditor,
  redo,
  toggleList,
  toggleMark,
  toggleNode,
  toggleWrap,
  undo,
  type RichCommand,
  type RichEditorClasses,
  type RichEditorPastedFiles,
  type RichEditorRef,
  type RichEditorSelection,
  type RichEditorSession,
  type RichEditorStyles,
} from "nsh/base";
import {
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  read,
  richTextEditorLook,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneToolbar, ToneToolbarGroup, ToneToolbarSeparator } from "./toolbar";
import { ToneToggle } from "./toggle";
import { ToneButton } from "./button";

export type RichTextFormat = "text" | "markdown" | "html";

/** A formatting action offered by the Tone toolbar. */
export type ToneRichTextAction =
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "code"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bulletList"
  | "orderedList"
  | "blockquote"
  | "codeBlock"
  | "undo"
  | "redo";

/** All toolbar actions, in the default order. */
export const TONE_RICH_TEXT_ACTIONS: readonly ToneRichTextAction[] = [
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "heading1",
  "heading2",
  "heading3",
  "bulletList",
  "orderedList",
  "blockquote",
  "codeBlock",
  "undo",
  "redo",
];

const MARK_ACTIONS = ["bold", "italic", "underline", "strike", "code"] as const;
const BLOCK_ACTIONS = [
  "heading1",
  "heading2",
  "heading3",
  "bulletList",
  "orderedList",
  "blockquote",
  "codeBlock",
] as const;
const HISTORY_ACTIONS = ["undo", "redo"] as const;

interface ActionSpec {
  label: string;
  name: string;
  kind: "toggle" | "button";
}

const ACTION_SPECS: Record<ToneRichTextAction, ActionSpec> = {
  bold: { label: "B", name: "Bold", kind: "toggle" },
  italic: { label: "I", name: "Italic", kind: "toggle" },
  underline: { label: "U", name: "Underline", kind: "toggle" },
  strike: { label: "S", name: "Strikethrough", kind: "toggle" },
  code: { label: "</>", name: "Inline code", kind: "toggle" },
  heading1: { label: "H1", name: "Heading 1", kind: "toggle" },
  heading2: { label: "H2", name: "Heading 2", kind: "toggle" },
  heading3: { label: "H3", name: "Heading 3", kind: "toggle" },
  bulletList: { label: "•", name: "Bullet list", kind: "toggle" },
  orderedList: { label: "1.", name: "Numbered list", kind: "toggle" },
  blockquote: { label: "Quote", name: "Blockquote", kind: "toggle" },
  codeBlock: { label: "{}", name: "Code block", kind: "toggle" },
  undo: { label: "Undo", name: "Undo", kind: "button" },
  redo: { label: "Redo", name: "Redo", kind: "button" },
};

function actionCommand(action: ToneRichTextAction): RichCommand {
  switch (action) {
    case "bold":
      return toggleMark("bold");
    case "italic":
      return toggleMark("italic");
    case "underline":
      return toggleMark("underline");
    case "strike":
      return toggleMark("strike");
    case "code":
      return toggleMark("code");
    case "heading1":
      return toggleNode("heading", "paragraph", { level: 1 });
    case "heading2":
      return toggleNode("heading", "paragraph", { level: 2 });
    case "heading3":
      return toggleNode("heading", "paragraph", { level: 3 });
    case "bulletList":
      return toggleList("bulletList", "listItem");
    case "orderedList":
      return toggleList("orderedList", "listItem");
    case "blockquote":
      return toggleWrap("blockquote");
    case "codeBlock":
      return command("toggleCodeBlock");
    case "undo":
      return undo();
    case "redo":
      return redo();
  }
}

export interface ToneRichTextEditorProps {
  /** An existing session to show and edit; without it Tone owns a `StarterKit` session seeded from `content`/`format`. */
  editor?: RichEditorSession | null;
  /** Seed content of the owned session (ignored with `editor`). */
  content?: string;
  /** How `content` is read: `"text"` (default), `"markdown"` or `"html"`. */
  format?: RichTextFormat;
  /** Muted placeholder shown in an empty editable block (default `"Write something…"`; `null` hides it). */
  placeholder?: string | null;
  /** Whether the document can be edited (default true). */
  editable?: boolean;
  /** Disables editing and the toolbar and dims the frame. */
  disabled?: boolean;
  /** Visible label above the editor; `required` appends ` *`. */
  label?: string;
  /** Help line under the editor (replaced visually by the error when invalid). */
  description?: string;
  /** Error message (string) or invalid flag (true); marks the editor invalid. */
  error?: string | boolean | null;
  /** Marks the editor invalid independently of `error`. */
  invalid?: boolean;
  /** Shows a required star after `label`. */
  required?: boolean;
  /** Minimum height of the editing area in points (default 120). */
  minHeight?: number;
  /** Maximum height of the editing area in points; beyond it the document scrolls. */
  maxHeight?: number;
  /** Show the formatting toolbar strip (default true). */
  toolbar?: boolean;
  /** Which actions the toolbar offers and in what categories (default all). */
  toolbarActions?: readonly ToneRichTextAction[];
  /** Reader name for the toolbar strip (default `"Formatting"`). */
  toolbarLabel?: string;
  /** Reader name for the editor (defaults to `label`, then `placeholder`, then `"Rich text editor"`). */
  accessibilityLabel?: string | null;
  /** The document changed. */
  onChange?: (event: { change: { revision: number } }) => void;
  /** The selection changed. */
  onSelectionChange?: (event: { selection: RichEditorSelection }) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onCompositionChange?: (event: { composing: boolean }) => void;
  onReadonlyInput?: () => void;
  onPasteFiles?: (event: { paste: RichEditorPastedFiles }) => void;
  onContentSizeChange?: (event: { contentSize: { width: number; height: number } }) => void;
  onScroll?: (event: { offset: { x: number; y: number }; contentSize: { width: number; height: number }; size: { width: number; height: number } }) => void;
  /** Takes the editor focus when mounted. */
  autoFocus?: boolean;
  autoCorrect?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  showOnlyWhenEditable?: boolean;
  showOnlyCurrent?: boolean;
  includeChildren?: boolean;
  /** `"all"` (default), `"deepest"` or `"shallowest"` blocks take `focusedNode` while the editor has focus. */
  focusMode?: string | null;
  /** Forwarded `RichEditor` ref for focus/blur, document JSON, selection and scrolling. */
  editorRef?: RichEditorRef | ((ref: RichEditorRef) => void);
  /** Extra inline styles merged over the Tone document styles (`nodes`, `marks`, parts). */
  editorStyles?: RichEditorStyles;
  /** Extra classes forwarded to `RichEditor` (Tone styles win unless overridden there). */
  editorClasses?: RichEditorClasses;
  /** Extra style on the outer label/editor/help wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the editor frame. */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes on the editor frame. */
  class?: string;
  /** Root wrapper id; also prefixes `-label`, `-frame`, `-toolbar`, `-editor`, `-error`, `-description` and each action's id (`-bold`, `-heading1`, …). */
  testID?: string;
}

function mergeEditorStyles(base: RichEditorStyles, extra?: RichEditorStyles): RichEditorStyles {
  if (!extra) return base;
  const pick = (s: StyleProp<TextStyle> | null | undefined): TextStyle =>
    s && typeof s === "object" && !Array.isArray(s) ? (s as TextStyle) : {};
  const merge = (a: StyleProp<TextStyle> | null | undefined, b: StyleProp<TextStyle> | null | undefined): TextStyle => ({
    ...pick(a),
    ...pick(b),
  });
  const merged: RichEditorStyles = { ...base };
  const keys = [
    "root",
    "content",
    "caret",
    "selection",
    "placeholder",
    "gapCursor",
    "dropCursor",
    "taskCheckbox",
    "taskCheckmark",
    "focusedNode",
    "composition",
    "selectedNode",
    "bulletMarker",
    "orderedMarker",
    "selectedCell",
    "tableGrip",
    "tableResizeHandle",
    "tableDropIndicator",
    "selectionHandle",
    "selectionHandleStart",
    "selectionHandleEnd",
  ] as const;
  for (const key of keys) {
    if (extra[key] !== undefined) merged[key] = merge(base[key], extra[key]);
  }
  if (extra.nodes) {
    merged.nodes = { ...(base.nodes ?? {}) };
    for (const [name, style] of Object.entries(extra.nodes)) {
      merged.nodes[name] = merge(merged.nodes[name], style);
    }
  }
  if (extra.marks) {
    merged.marks = { ...(base.marks ?? {}) };
    for (const [name, style] of Object.entries(extra.marks)) {
      merged.marks[name] = merge(merged.marks[name], style);
    }
  }
  return merged;
}

/**
 * ToneRichTextEditor: label + framed rich text document with a Tone
 * formatting toolbar + error/description, built on `nsh/base` `RichEditor`.
 */
export function ToneRichTextEditor(props: ToneRichTextEditorProps) {
  const owned = props.editor == null;
  const canEdit = () => props.editable !== false && !props.disabled;
  const session: RichEditorSession = props.editor ??
    createRichEditor({
      extensions: [StarterKit.configure()],
      content: props.content ?? "",
      format: props.format ?? "text",
      editable: canEdit(),
    });

  const bump = signal(0);
  const focused = signal(false);
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () =>
    typeof props.error === "string" && props.error.length > 0 ? props.error : undefined;

  const refresh = () => bump.set(bump() + 1);
  const offRevision = session.on("revision", refresh);
  const offSelection = session.on("selectionUpdate", refresh);
  cleanup(() => {
    offRevision();
    offSelection();
    if (owned) session.dispose();
  });
  effect(() => {
    if (owned) session.setEditable(canEdit());
  });

  const look = richTextEditorLook({
    invalid,
    disabled: () => !!props.disabled,
    focused,
    minHeight: () => props.minHeight,
    maxHeight: () => props.maxHeight,
    style: props.style,
  });

  const actions = (): readonly ToneRichTextAction[] => {
    const requested = props.toolbarActions ?? TONE_RICH_TEXT_ACTIONS;
    const groupOrder: readonly (readonly ToneRichTextAction[])[] = [
      MARK_ACTIONS,
      BLOCK_ACTIONS,
      HISTORY_ACTIONS,
    ];
    const out: ToneRichTextAction[] = [];
    for (const group of groupOrder) {
      for (const action of group) if (requested.includes(action)) out.push(action);
    }
    return out;
  };

  const runs = (action: ToneRichTextAction): boolean => {
    try {
      return session.run(actionCommand(action));
    } catch {
      return false;
    }
  };
  const canRun = (action: ToneRichTextAction): boolean => {
    bump();
    if (!canEdit()) return false;
    try {
      return session.can(actionCommand(action));
    } catch {
      return false;
    }
  };
  const isActive = (action: ToneRichTextAction): boolean => {
    bump();
    try {
      switch (action) {
        case "bold":
        case "italic":
        case "underline":
        case "strike":
        case "code":
          return session.isActive(action);
        case "heading1":
          return session.isActive("heading", { level: 1 });
        case "heading2":
          return session.isActive("heading", { level: 2 });
        case "heading3":
          return session.isActive("heading", { level: 3 });
        case "bulletList":
          return session.isActive("bulletList");
        case "orderedList":
          return session.isActive("orderedList");
        case "blockquote":
          return session.isActive("blockquote");
        case "codeBlock":
          return session.isActive("codeBlock");
        default:
          return false;
      }
    } catch {
      return false;
    }
  };

  const onAction = (action: ToneRichTextAction) => {
    runs(action);
    refresh();
  };

  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const placeholder = () => (props.placeholder === null ? null : props.placeholder ?? "Write something…");
  const accessibleName = () => {
    if (props.accessibilityLabel !== undefined) return props.accessibilityLabel;
    if (props.label) return props.label;
    const ph = placeholder();
    return ph || "Rich text editor";
  };
  const styles = (): RichEditorStyles => mergeEditorStyles(look.editorStyles, props.editorStyles);

  const renderAction = (action: ToneRichTextAction): JSX.Element => {
    const spec = ACTION_SPECS[action];
    if (spec.kind === "button") {
      return (
        <ToneButton
          testID={id(action)}
          label={spec.label}
          variant="ghost"
          size="sm"
          disabled={() => !canRun(action)}
          accessibilityLabel={spec.name}
          onPress={() => onAction(action)}
        />
      );
    }
    return (
      <ToneToggle
        testID={id(action)}
        label={spec.label}
        variant="ghost"
        size="sm"
        pressed={() => isActive(action)}
        disabled={() => !canRun(action)}
        accessibilityLabel={spec.name}
        onChange={() => onAction(action)}
      />
    );
  };

  const group = (label: string, groupActions: readonly ToneRichTextAction[], testSuffix: string): JSX.Element => (
    <ToneToolbarGroup accessibilityLabel={label} testID={id(testSuffix)} gap={2}>
      {groupActions.map((action) => renderAction(action))}
    </ToneToolbarGroup>
  );

  const toolbarGroups = () => {
    const list = actions();
    const present = [
      { key: "marks", label: "Text style", items: list.filter((a) => (MARK_ACTIONS as readonly string[]).includes(a)) },
      { key: "blocks", label: "Blocks", items: list.filter((a) => (BLOCK_ACTIONS as readonly string[]).includes(a)) },
      { key: "history", label: "History", items: list.filter((a) => (HISTORY_ACTIONS as readonly string[]).includes(a)) },
    ].filter((g) => g.items.length > 0);
    const nodes: JSX.Element[] = [];
    present.forEach((g, index) => {
      if (index > 0) {
        nodes.push(<ToneToolbarSeparator size="sm" testID={id(`separator-${g.key}`)} />);
      }
      nodes.push(group(g.label, g.items, `group-${g.key}`));
    });
    return nodes;
  };

  return (
    <View style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }} testID={props.testID}>
      {props.label !== undefined ? (
        <Text testID={id("label")} style={fieldLabelStyle()}>
          {props.required ? `${props.label} *` : props.label}
        </Text>
      ) : null}
      <View
        testID={id("frame")}
        class={props.class}
        style={look.frameStyle}
        hoverStyle={look.frameHoverStyle}
        onFocusIn={() => focused.set(true)}
        onFocusOut={() => focused.set(false)}
      >
        {props.toolbar !== false ? (
          <ToneToolbar
            testID={id("toolbar")}
            variant="ghost"
            size="sm"
            wrap
            fullWidth
            disabled={!canEdit()}
            accessibilityLabel={props.toolbarLabel ?? "Formatting"}
            style={() => look.toolbarStyle}
          >
            {toolbarGroups()}
          </ToneToolbar>
        ) : null}
        <RichEditor
          ref={props.editorRef}
          testID={id("editor")}
          editor={session}
          editable={canEdit()}
          placeholder={placeholder()}
          styles={styles()}
          classes={props.editorClasses}
          accessibilityLabel={accessibleName()}
          autoFocus={props.autoFocus}
          autoCorrect={props.autoCorrect}
          autoCapitalize={props.autoCapitalize}
          showOnlyWhenEditable={props.showOnlyWhenEditable}
          showOnlyCurrent={props.showOnlyCurrent}
          includeChildren={props.includeChildren}
          focusMode={props.focusMode}
          onFocus={() => {
            focused.set(true);
            props.onFocus?.();
          }}
          onBlur={() => {
            focused.set(false);
            props.onBlur?.();
          }}
          onChange={(event) => {
            refresh();
            props.onChange?.(event);
          }}
          onSelectionChange={props.onSelectionChange}
          onCompositionChange={props.onCompositionChange}
          onReadonlyInput={props.onReadonlyInput}
          onPasteFiles={props.onPasteFiles}
          onContentSizeChange={props.onContentSizeChange}
          onScroll={props.onScroll}
        />
      </View>
      {errorMessage() ? (
        <View testID={id("error")} role="alert" style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : props.description !== undefined ? (
        <Text testID={id("description")} style={fieldDescriptionStyle()}>
          {props.description}
        </Text>
      ) : null}
    </View>
  );
}

export default ToneRichTextEditor;
