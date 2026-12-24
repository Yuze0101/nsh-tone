/**
 * ToneTagInput — Tone UI's tag / chip input on `nsh/base` `Input`.
 *
 * A recessed Tone field surface wraps existing tag chips (13pt/500, 10pt
 * concentric corners, subtle fill, 16pt remove button) and a borderless
 * inline input. Typing Enter (or a comma / Chinese comma) commits the draft;
 * pasting separator-delimited text commits every tag; Backspace on an empty
 * draft first arms the last chip in danger colors and a second Backspace
 * removes it. Duplicates and blanks are skipped, `maxTags` caps the list
 * (showing a `n/max` tabular counter at the cap), `stripHash` trims a leading
 * `#`, and live-region announcements report adds / removals / the cap in
 * English or Chinese. Controlled `value` or uncontrolled `defaultValue`,
 * sm / md / lg sizes, invalid / error row, disabled, zh/en default
 * placeholders and reader labels are supported. Tone's spring popLayout chip
 * enter/exit motion and hidden form inputs are not available here (chips
 * mount/unmount immediately; `name` / `required` are accepted for parity).
 */
import { Input, type InputProps, Button } from "nsh/base";
import { signal, Text, View, type InputRef, type InputStyle, type ViewStyle } from "nsh";
import {
  read,
  tagInputLook,
  toneColor,
  type Live,
  type ToneTagInputSize,
} from "../looks";
import { ToneIcon } from "../icons";

export type { ToneTagInputSize };

export interface ToneTagInputProps {
  /** Controlled tags; without it the input keeps its own from `defaultValue`. */
  value?: Live<ReadonlyArray<string> | undefined>;
  defaultValue?: ReadonlyArray<string>;
  /** Fired with the next tag array (add, remove, paste or Backspace). */
  onChange?: (next: string[]) => void;
  placeholder?: Live<string | undefined>;
  size?: Live<ToneTagInputSize | undefined>;
  /** Maximum number of tags (default 12). At the cap a `n/max` counter shows. */
  maxTags?: Live<number | undefined>;
  /** Trim one leading `#` from committed tags. */
  stripHash?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Accepted for Tone API parity (NSH has no hidden form inputs). */
  required?: Live<boolean | undefined>;
  /** Danger edge / invalid state; a non-empty string also shows the alert row. */
  error?: Live<string | boolean | null | undefined>;
  /** `nativeID` on the input. */
  id?: string;
  /** Accepted for Tone API parity (NSH has no hidden form inputs). */
  name?: string;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  "aria-label"?: string | null;
  "aria-labelledby"?: string | null;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string | null;
  /** Locale for default placeholders, remove labels and announcements (`zh*` → Chinese); default `en`. */
  locale?: Live<string | undefined>;
  class?: string;
  className?: string;
  /** Extra style merged over the field surface. */
  style?: Live<ViewStyle | undefined>;
  /** Extra style merged over the outer wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Input test ID; field is `${testID}-field`, chips `-chip-${tag}`, remove buttons `-chip-${tag}-remove`, counter `-count`, error `-error`, live region `-live`. */
  testID?: string;
}

function safeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

interface TagChipProps {
  tag: string;
  armed: Live<boolean | undefined>;
  disabled: boolean;
  zh: boolean;
  testID?: string;
  onRemove: () => void;
}

function TagChip(props: TagChipProps) {
  const hovered = signal(false);
  const look = tagInputLook();
  return (
    <View testID={props.testID} style={look.chipStyle(props.armed)}>
      <Text style={look.chipTextStyle(props.armed)}>{props.tag}</Text>
      <Button
        testID={props.testID ? `${props.testID}-remove` : undefined}
        disabled={props.disabled}
        accessibilityLabel={props.zh ? `移除 ${props.tag}` : `Remove ${props.tag}`}
        onPress={props.onRemove}
        style={look.removeStyle}
        focusVisibleStyle={look.removeFocusVisibleStyle}
        disabledStyle={look.removeDisabledStyle}
        hitSlop={look.removeHitSlop}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
      >
        <ToneIcon
          name="x"
          size={11}
          strokeWidth={1.5}
          absoluteStrokeWidth
          tint={toneColor(hovered() && !props.disabled ? "tone-ink" : "tone-ink-muted")}
        />
      </Button>
    </View>
  );
}

/**
 * ToneTagInput: chip-style tag editor with Enter / comma / paste commit,
 * two-step Backspace removal, max-tag cap, optional hash stripping, inline
 * invalid row and English / Chinese announcements.
 */
export function ToneTagInput(props: ToneTagInputProps) {
  const uncontrolled = signal<string[]>([...(props.defaultValue ?? [])]);
  const draft = signal("");
  const composing = signal(false);
  const armLast = signal(false);
  const announcement = signal("");
  let inputRef: InputRef | undefined;

  const isZh = () => (read(props.locale) ?? "en").toLowerCase().startsWith("zh");
  const disabled = () => !!read(props.disabled);
  const maxTags = () => {
    const n = read(props.maxTags) ?? 12;
    if (typeof n !== "number" || !Number.isFinite(n) || n < 0) return 12;
    return Math.floor(n);
  };
  const stripHash = () => !!read(props.stripHash);
  const current = (): ReadonlyArray<string> => read(props.value) ?? uncontrolled();
  const hasError = () => {
    const e = read(props.error);
    return Boolean(e) || props["aria-invalid"] === true || props["aria-invalid"] === "true";
  };
  const errorMessage = (): string | undefined => {
    const e = read(props.error);
    return typeof e === "string" && e.length > 0 ? e : undefined;
  };
  const atMax = () => current().length >= maxTags();
  const placeholderText = (): string => {
    const tags = current();
    const max = maxTags();
    const custom = read(props.placeholder);
    const zh = isZh();
    if (tags.length === 0) {
      return custom ?? (zh ? "输入标签后回车..." : "Type tag and press Enter...");
    }
    if (tags.length >= max) {
      return zh ? `已达上限 ${max}` : `Max ${max}`;
    }
    return zh ? "添加..." : "Add...";
  };

  const look = tagInputLook({
    size: () => read(props.size),
    invalid: hasError,
    disabled,
    style: () => read(props.style),
  });

  const commitTags = (next: string[], msg?: string) => {
    if (read(props.value) === undefined) uncontrolled.set(next);
    props.onChange?.(next);
    if (msg !== undefined) announcement.set(msg);
  };
  const commitMany = (rawItems: string[]) => {
    if (disabled()) return;
    const zh = isZh();
    const max = maxTags();
    const next = [...current()];
    let hitLimit = false;
    const added: string[] = [];
    for (const raw of rawItems) {
      const cleanedRaw = raw.trim();
      const clean = stripHash() ? cleanedRaw.replace(/^#/, "") : cleanedRaw;
      if (!clean || next.includes(clean)) continue;
      if (next.length >= max) {
        hitLimit = true;
        break;
      }
      next.push(clean);
      added.push(clean);
    }
    if (added.length > 0) {
      commitTags(
        next,
        hitLimit
          ? zh
            ? `已添加 ${added.join("、")}，已达上限 ${max} 个`
            : `Added ${added.join(", ")}. Reached maximum of ${max} tags`
          : zh
            ? `已添加 ${added.join("、")}`
            : `Added ${added.join(", ")}`
      );
    } else if (hitLimit) {
      announcement.set(zh ? `已达上限 ${max} 个标签` : `Maximum of ${max} tags reached`);
    }
    draft.set("");
    armLast.set(false);
  };
  const removeTag = (tag: string) => {
    if (disabled()) return;
    armLast.set(false);
    commitTags(
      current().filter((t) => t !== tag),
      isZh() ? `已移除 ${tag}` : `Removed ${tag}`
    );
  };

  const handleChange = (e: { value: string }) => {
    if (disabled()) return;
    if (composing()) {
      draft.set(e.value);
      return;
    }
    if (/[,，]/.test(e.value)) {
      commitMany(e.value.split(/[,，]+/));
      return;
    }
    draft.set(e.value);
    armLast.set(false);
  };
  const handleSubmit = (e: { text: string }) => {
    if (disabled() || composing()) return;
    commitMany([draft() || e.text]);
  };
  const handlePaste = (e: { text: string }) => {
    if (disabled()) return;
    const pasted = e.text;
    if (!pasted) return;
    if (/[,，;；\n]/.test(pasted)) {
      commitMany(pasted.split(/[,，;；\n]+/));
      return;
    }
    inputRef?.insertText(pasted);
  };
  const handleKeyPress = (e: { key: string }) => {
    if (disabled() || composing()) return;
    if (e.key !== "Backspace" || draft() !== "") return;
    const tags = current();
    if (tags.length === 0) return;
    if (armLast()) {
      const removed = tags[tags.length - 1]!;
      armLast.set(false);
      commitTags(
        tags.slice(0, -1),
        isZh() ? `已移除 ${removed}` : `Removed ${removed}`
      );
    } else {
      armLast.set(true);
    }
  };
  const handleComposition = (e: { composing: boolean; text: string }) => {
    composing.set(e.composing);
  };

  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const countText = () => `${current().length}/${maxTags()}`;

  return (
    <View style={{ ...look.rootStyle, ...(read(props.wrapperStyle) ?? {}) }}>
      <View testID={id("live")} accessibilityLiveRegion="polite" style={look.liveStyle}>
        <Text style={look.liveTextStyle}>{announcement()}</Text>
      </View>
      <View
        testID={id("field")}
        nativeID={props.id ? `${props.id}-field` : undefined}
        class={props.className ?? props.class}
        focusable={false}
        accessible={false}
        onPress={() => {
          if (!disabled()) inputRef?.focus();
        }}
        style={look.style}
        hoverStyle={look.hoverStyle}
        focusWithinStyle={look.focusWithinStyle}
        focusStyle={look.focusStyle}
      >
        {current().map((tag, index) => (
          <TagChip
            tag={tag}
            armed={() => armLast() && index === current().length - 1}
            disabled={disabled()}
            zh={isZh()}
            testID={id(`chip-${safeId(tag)}`)}
            onRemove={() => removeTag(tag)}
          />
        ))}
        <Input
          ref={(node: InputRef) => {
            inputRef = node;
          }}
          testID={props.testID}
          nativeID={props.id}
          style={look.inputStyle as InputStyle}
          focusStyle={{}}
          disabledStyle={{ opacity: 1 }}
          value={draft()}
          placeholder={placeholderText()}
          disabled={disabled()}
          pasteBehavior="report"
          submitBehavior="submit"
          onChange={handleChange}
          onSubmit={handleSubmit}
          onPaste={handlePaste as InputProps["onPaste"]}
          onKeyPress={handleKeyPress}
          onCompositionChange={handleComposition}
          onBlur={() => armLast.set(false)}
          accessibilityLabel={props.accessibilityLabel ?? props["aria-label"] ?? undefined}
          accessibilityHint={props.accessibilityHint ?? undefined}
          accessibilityDescription={errorMessage() ?? props["aria-describedby"] ?? undefined}
          accessibilityState={{ invalid: hasError() }}
        />
        {atMax() ? (
          <Text testID={id("count")} style={look.countStyle}>
            {countText()}
          </Text>
        ) : null}
      </View>
      {errorMessage() !== undefined ? (
        <View testID={id("error")} role="alert" style={look.errorRowStyle}>
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={look.errorTextStyle}>{errorMessage()}</Text>
        </View>
      ) : null}
    </View>
  );
}

export type TagInputProps = ToneTagInputProps;
export const TagInput = ToneTagInput;
export default ToneTagInput;
