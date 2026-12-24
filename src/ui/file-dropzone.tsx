/**
 * ToneFileDropzone — Tone UI's drag-and-drop upload zone on NSH's
 * `onFileDrop` / `onFileDragEnter` / `onFileDragLeave` and `Picker.pickFiles`.
 *
 * A dashed Tone drop surface (22pt xl corners, `tone-border-strong` edge,
 * `tone-bg-card` fill; dragging swaps to `tone-control-accent` + soft accent
 * fill and scales 1.01; invalid uses `tone-danger`; disabled dims to 45%)
 * carries a 36pt upload badge, a 14pt/500 title ("Drop files here or click
 * to browse" / "Release to upload") and a hint built from `accept`,
 * `maxSizeBytes` and `maxFiles` (or a custom `hint`). Clicking or pressing
 * Enter / Space opens `Picker.pickFiles`; dropping local files arrives
 * through `onFileDrop` (native `file:` URLs get their name, MIME and size
 * from `fs/promises` stat; web drops arrive with their File objects). The
 * zone validates `accept`, `maxSizeBytes`, `maxFiles` and `multiple`,
 * reports rejections through `onReject` plus an inline `role="alert"` row,
 * and calls `onFilesSelected`, `onAddFiles` and `onFiles` with the accepted
 * files. The Tone upload queue renders each `files` entry (queued /
 * uploading / done / error) with a preview or kind/status badge, name +
 * tabular meta, progress rail, error line, retry (error) and remove buttons
 * in English or Chinese. Controlled-only: the caller owns `files`.
 */
import { Image, Picker, signal, Text, View, type ImageAsset, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { stat } from "fs/promises";
import {
  fileDropzoneLook,
  fileMatchesAccept,
  formatFileSize,
  pickFiltersForAccept,
  read,
  resolveDropzoneHint,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneProgress } from "./progress";

export type ToneUploadFileStatus = "queued" | "uploading" | "done" | "error";

export interface ToneUploadFile {
  id: string;
  name: string;
  size: string;
  progress: number;
  status?: ToneUploadFileStatus;
  error?: string;
  previewUrl?: string | ImageAsset;
}

/** A file delivered by the picker or a drop (the shape of NSH `PickedFile`). */
export interface ToneSelectedFile {
  file: File | null;
  name: string;
  type: string;
  size: number;
  status: "read" | "tooLarge";
}

export interface ToneRejectedFile {
  file: ToneSelectedFile;
  reason: "accept" | "maxSize" | "maxFiles";
}

export interface ToneFileDropzoneProps {
  /** Upload queue entries owned by the caller. */
  files: Live<ReadonlyArray<ToneUploadFile>>;
  /** Accepted file names (in addition to `onFilesSelected`). */
  onAddFiles?: (names: string[]) => void;
  /** Accepted file names. */
  onFiles?: (names: string[]) => void;
  /** Accepted files (picker picks or dropped files). */
  onFilesSelected?: (files: ToneSelectedFile[]) => void;
  /** Files refused by `accept`, `maxSizeBytes` or `maxFiles`. */
  onReject?: (rejected: ToneRejectedFile[]) => void;
  /** Remove one queue entry (the caller filters `files`). */
  onRemoveFile: (id: string) => void;
  /** Retry a failed entry (shown only with `status="error"`). */
  onRetryFile?: (id: string) => void;
  /** Allowed extensions / MIME rules, e.g. `".png,image/*,application/pdf"`. */
  accept?: Live<string | undefined>;
  /** Per-file size ceiling in bytes. */
  maxSizeBytes?: Live<number | undefined>;
  /** Maximum entries in `files`; excess dropped/picked files are rejected. */
  maxFiles?: Live<number | undefined>;
  /** Allow several files at once (default true). */
  multiple?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** A non-empty string shows the danger row; any truthy value marks the zone invalid. */
  error?: Live<string | boolean | null | undefined>;
  /** `nativeID` of the drop surface; the error row is `${id}-err`. */
  id?: string;
  /** Accepted for Tone API parity (NSH has no hidden form inputs). */
  name?: string;
  /** Custom hint text; otherwise derived from `accept`, `maxSizeBytes`, `maxFiles`. */
  hint?: Live<string | undefined>;
  /** `"zh*"` switches labels, placeholders, hints and announcements to Chinese. */
  locale?: Live<string | undefined>;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  "aria-label"?: string | null;
  /** Accepted for Tone API parity (NSH has no DOM id association). */
  "aria-labelledby"?: string | null;
  "aria-describedby"?: string | null;
  "aria-invalid"?: boolean | "true" | "false";
  class?: string;
  className?: string;
  /** Extra style merged over the root column. */
  style?: Live<ViewStyle | undefined>;
  /** Root test ID; zone `${testID}-zone`, error row `-error`, list `-list`, items `-item-${id}` (name/meta/preview/progress/retry/remove derived). */
  testID?: string;
}

function safeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

function statusOf(file: ToneUploadFile): ToneUploadFileStatus {
  if (file.status) return file.status;
  if (file.error) return "error";
  if (file.progress >= 100) return "done";
  if (file.progress > 0) return "uploading";
  return "queued";
}

function metaOf(file: ToneUploadFile, status: ToneUploadFileStatus, zh: boolean): string {
  if (status === "uploading") return `${file.progress}%`;
  if (status === "queued") return zh ? "等待中" : "Queued";
  if (status === "error") return zh ? "失败" : "Failed";
  return file.size;
}

function statusIcon(status: ToneUploadFileStatus): { name: ToneIconName; token: string } | null {
  if (status === "error") return { name: "circle-alert", token: "tone-danger" };
  if (status === "done") return { name: "circle-check", token: "tone-success" };
  if (status === "queued") return { name: "clock", token: "tone-ink-muted" };
  return null;
}

function fileNameFromUri(uri: string): string {
  try {
    const u = new URL(uri);
    const parts = u.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1] ?? "";
    return decodeURIComponent(last) || uri;
  } catch {
    const parts = uri.split("/").filter(Boolean);
    const last = parts[parts.length - 1] ?? uri;
    try {
      return decodeURIComponent(last);
    } catch {
      return last;
    }
  }
}

function uriToPath(uri: string): string {
  try {
    const u = new URL(uri);
    let p = decodeURIComponent(u.pathname);
    if (/^\/[A-Za-z]:/.test(p)) p = p.slice(1);
    return p;
  } catch {
    return uri;
  }
}

async function droppedSize(uri: string): Promise<number> {
  try {
    const info = await stat(uriToPath(uri));
    return info.isFile() ? info.size : 0;
  } catch {
    return 0;
  }
}

interface DropEventPayload {
  uris: string[];
  mimeTypes: string[];
  pagePosition?: { x: number; y: number };
  files: { file: File | null; name: string; type: string; size: number; status: "read" | "tooLarge" }[];
  links: string[];
}

function ActionButton(props: {
  testID?: string;
  icon: ToneIconName;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const hovered = signal(false);
  const look = fileDropzoneLook();
  return (
    <Button
      testID={props.testID}
      disabled={props.disabled}
      accessibilityLabel={props.label}
      onPress={props.onPress}
      style={look.actionButtonStyle}
      hoverStyle={look.actionHoverStyle}
      focusVisibleStyle={look.actionFocusVisibleStyle}
      disabledStyle={look.actionDisabledStyle}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
    >
      <ToneIcon
        name={props.icon}
        size={13}
        strokeWidth={1.5}
        absoluteStrokeWidth
        tint={toneColor(hovered() && !props.disabled ? "tone-ink" : "tone-ink-muted")}
      />
    </Button>
  );
}

function FileRow(props: {
  file: ToneUploadFile;
  zh: boolean;
  disabled: boolean;
  testID?: string;
  onRemove: () => void;
  onRetry?: () => void;
}) {
  const look = fileDropzoneLook();
  const status = () => statusOf(props.file);
  const icon = () => statusIcon(status());
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  return (
    <View testID={props.testID} style={look.itemStyle(status() === "error")}>
      {props.file.previewUrl ? (
        <Image
          testID={id("preview")}
          src={props.file.previewUrl}
          accessibilityLabel={props.file.name}
          style={look.previewStyle}
        />
      ) : (
        <View testID={id("icon")} style={look.fileIconStyle}>
          {icon() ? (
            <ToneIcon
              name={icon()!.name}
              size={14}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={toneColor(icon()!.token)}
            />
          ) : (
            <ToneIcon
              name="file-text"
              size={16}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={look.fileKindTint(props.file.name)}
            />
          )}
        </View>
      )}
      <View style={look.bodyStyle}>
        <View style={look.topRowStyle}>
          <Text testID={id("name")} style={look.nameStyle}>
            {props.file.name}
          </Text>
          <Text testID={id("meta")} style={look.metaStyle}>
            {metaOf(props.file, status(), props.zh)}
          </Text>
        </View>
        {status() === "uploading" ? (
          <ToneProgress testID={id("progress")} value={props.file.progress} size="sm" />
        ) : null}
        {status() === "error" && props.file.error ? (
          <Text testID={id("error-text")} style={look.fileErrorTextStyle}>
            {props.file.error}
          </Text>
        ) : null}
      </View>
      <View style={look.actionsStyle}>
        {status() === "error" && props.onRetry ? (
          <ActionButton
            testID={id("retry")}
            icon="refresh-cw"
            label={props.zh ? `重试 ${props.file.name}` : `Retry ${props.file.name}`}
            disabled={props.disabled}
            onPress={props.onRetry}
          />
        ) : null}
        <ActionButton
          testID={id("remove")}
          icon="trash"
          label={props.zh ? `移除 ${props.file.name}` : `Remove ${props.file.name}`}
          disabled={props.disabled}
          onPress={props.onRemove}
        />
      </View>
    </View>
  );
}

/**
 * ToneFileDropzone: dashed drag-and-drop upload zone with picker, validation
 * and the Tone upload queue.
 */
export function ToneFileDropzone(props: ToneFileDropzoneProps) {
  const rawDragging = signal(false);
  const rejectMessage = signal<string | null>(null);
  const look = fileDropzoneLook({
    dragging: () => rawDragging() && !disabled(),
    invalid: () => hasError(),
    style: props.style,
  });

  const isZh = () => (read(props.locale) ?? "en").toLowerCase().startsWith("zh");
  const filesNow = (): ReadonlyArray<ToneUploadFile> => read(props.files, []);
  const disabled = () => !!read(props.disabled);
  const multiple = () => {
    const m = read(props.multiple);
    return m === undefined ? true : !!m;
  };
  const accept = () => read(props.accept);
  const maxSizeBytes = () => read(props.maxSizeBytes);
  const maxFiles = () => read(props.maxFiles);
  const externalError = (): string | null => {
    const e = read(props.error);
    return typeof e === "string" && e.length > 0 ? e : null;
  };
  const displayedError = (): string | null => externalError() ?? rejectMessage();
  const hasError = () => {
    const e = read(props.error);
    return Boolean(e) || props["aria-invalid"] === true || props["aria-invalid"] === "true" || Boolean(displayedError());
  };
  const hintText = () =>
    resolveDropzoneHint({
      accept: accept(),
      maxSizeBytes: maxSizeBytes(),
      maxFiles: maxFiles(),
      hint: read(props.hint),
      zh: isZh(),
    });

  const dispatchFiles = (rawList: ToneSelectedFile[]) => {
    if (disabled() || rawList.length === 0) return;
    const valid: ToneSelectedFile[] = [];
    const rejected: ToneRejectedFile[] = [];
    const acceptValue = accept();
    const sizeLimit = maxSizeBytes();
    const limit = maxFiles();
    const remainingSlots = limit !== undefined ? Math.max(0, limit - filesNow().length) : Number.POSITIVE_INFINITY;
    for (const file of rawList) {
      if (!fileMatchesAccept(file.name, file.type, acceptValue)) {
        rejected.push({ file, reason: "accept" });
        continue;
      }
      if (sizeLimit !== undefined && file.size > sizeLimit) {
        rejected.push({ file, reason: "maxSize" });
        continue;
      }
      if (valid.length >= remainingSlots) {
        rejected.push({ file, reason: "maxFiles" });
        continue;
      }
      valid.push(file);
      if (!multiple()) break;
    }
    if (rejected.length > 0) {
      props.onReject?.(rejected);
      const first = rejected[0]!;
      const zh = isZh();
      const msg =
        first.reason === "accept"
          ? zh
            ? `不支持的文件格式：${first.file.name}`
            : `Unsupported file type: ${first.file.name}`
          : first.reason === "maxSize"
            ? zh
              ? `${first.file.name} 超过大小上限 (${formatFileSize(sizeLimit!)})`
              : `${first.file.name} exceeds ${formatFileSize(sizeLimit!)}`
            : zh
              ? `最多仅支持上传 ${limit} 个文件`
              : `Maximum ${limit} files allowed`;
      rejectMessage.set(msg);
    } else {
      rejectMessage.set(null);
    }
    if (valid.length === 0) return;
    props.onFilesSelected?.(valid);
    const names = valid.map((f) => f.name);
    props.onAddFiles?.(names);
    props.onFiles?.(names);
  };

  const openPicker = () => {
    if (disabled()) return;
    const zh = isZh();
    const opts: { multiple: boolean; filters?: { name: string; extensions: string[] }[]; maxSize?: number } = {
      multiple: multiple(),
    };
    const filters = pickFiltersForAccept(accept(), zh);
    if (filters) opts.filters = filters;
    const sizeLimit = maxSizeBytes();
    if (sizeLimit !== undefined) opts.maxSize = sizeLimit;
    try {
      Picker.pickFiles(opts)
        .then((picked) => {
          if (!picked || picked.length === 0) return;
          dispatchFiles(
            picked.map((p) => ({
              file: p.file ?? null,
              name: p.name,
              type: p.type ?? "",
              size: typeof p.size === "number" ? p.size : 0,
              status: p.status === "tooLarge" ? ("tooLarge" as const) : ("read" as const),
            }))
          );
        })
        .catch(() => {});
    } catch {
      // Picker.pickFiles rejects out-of-range options or ungranted capabilities; treat as cancelled.
    }
  };

  const handleFileDrop = (e: DropEventPayload) => {
    rawDragging.set(false);
    if (disabled()) return;
    const payload = e;
    void (async () => {
      const entries: ToneSelectedFile[] = [];
      if (payload.files && payload.files.length > 0) {
        for (const f of payload.files) {
          entries.push({
            file: f.file ?? null,
            name: f.name || fileNameFromUri(f.file?.name ?? ""),
            type: f.type ?? "",
            size: typeof f.size === "number" ? f.size : 0,
            status: f.status === "tooLarge" ? "tooLarge" : "read",
          });
        }
      } else if (payload.uris && payload.uris.length > 0) {
        const entriesFromUris = await Promise.all(
          payload.uris.map(async (uri, i) => ({
            file: null,
            name: fileNameFromUri(uri),
            type: payload.mimeTypes?.[i] ?? "",
            size: await droppedSize(uri),
            status: "read" as const,
          }))
        );
        entries.push(...entriesFromUris);
      }
      dispatchFiles(entries);
    })();
  };

  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const errorNativeId = `${props.id ?? props.testID ?? "tone-file-dropzone"}-err`;
  const zoneLabel = props.accessibilityLabel ?? props["aria-label"] ?? undefined;
  const zoneHintProp = props.accessibilityHint ?? undefined;
  const description = () => displayedError() ?? props["aria-describedby"] ?? undefined;

  return (
    <View
      testID={props.testID}
      nativeID={props.id}
      class={props.className ?? props.class}
      style={{ ...look.rootStyle, ...(read(props.style) ?? {}) }}
    >
      <View
        testID={id("zone")}
        role="button"
        focusable={!disabled()}
        disabled={disabled()}
        accessibilityLabel={zoneLabel}
        accessibilityHint={zoneHintProp}
        accessibilityDescription={description()}
        accessibilityState={{ disabled: disabled(), invalid: hasError() }}
        onPress={openPicker}
        onFileDragEnter={() => {
          if (!disabled()) rawDragging.set(true);
        }}
        onFileDragLeave={() => rawDragging.set(false)}
        onFileDrop={handleFileDrop}
        style={look.zoneStyle}
        focusVisibleStyle={look.focusVisibleStyle}
        disabledStyle={look.disabledStyle}
      >
        <View style={look.iconBadgeStyle}>
          <ToneIcon
            name="upload"
            size={16}
            strokeWidth={1.5}
            absoluteStrokeWidth
            tint={toneColor("tone-ink")}
          />
        </View>
        <Text style={look.zoneTitleStyle}>
          {() => rawDragging() && !disabled()
            ? isZh()
              ? "松开即可上传"
              : "Release to upload"
            : isZh()
              ? "拖拽文件到此处，或点击选择"
              : "Drop files here or click to browse"}
        </Text>
        <Text style={look.zoneHintStyle}>{hintText}</Text>
      </View>

      {displayedError() !== null ? (
        <View testID={id("error")} nativeID={errorNativeId} role="alert" style={look.errorRowStyle}>
          <ToneIcon name="circle-alert" size={12} strokeWidth={1.5} absoluteStrokeWidth tint={toneColor("tone-danger-ink")} />
          <Text testID={id("error-text")} style={look.errorTextStyle}>
            {displayedError()}
          </Text>
        </View>
      ) : null}

      <View testID={id("list")} style={look.listStyle}>
        {filesNow().map((file) => (
          <FileRow
            file={file}
            zh={isZh()}
            disabled={disabled()}
            testID={id(`item-${safeId(file.id)}`)}
            onRemove={() => props.onRemoveFile(file.id)}
            onRetry={props.onRetryFile ? () => props.onRetryFile?.(file.id) : undefined}
          />
        ))}
      </View>
    </View>
  );
}

export const FileDropzone = ToneFileDropzone;
export type FileDropzoneProps = ToneFileDropzoneProps;
export type UploadFile = ToneUploadFile;
export type UploadFileStatus = ToneUploadFileStatus;
export type RejectedFile = ToneRejectedFile;
export type SelectedFile = ToneSelectedFile;
export default ToneFileDropzone;
