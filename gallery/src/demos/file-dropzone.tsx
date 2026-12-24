import { signal, Text, token, View } from "nsh";
import { ToneFileDropzone, type ToneUploadFile } from "nsh-tone";
import thumb from "../assets/file-thumb.png";

const inkMuted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `file-dropzone` (ToneFileDropzone): a controlled upload
 * queue with done / uploading / preview / failed rows and retry + remove, a
 * validated empty zone (accept, maxSizeBytes, maxFiles) and a disabled zone,
 * plus a live status line.
 */
export function FileDropzoneDemo() {
  const main = signal<ToneUploadFile[]>([
    { id: "tokens", name: "tokens.json", size: "18 KB", progress: 100 },
    { id: "notes", name: "release-notes.md", size: "6.4 KB", progress: 72 },
    { id: "sketch", name: "sketch.png", size: "240 KB", progress: 100, previewUrl: thumb },
    { id: "broken", name: "broken.csv", size: "80 KB", progress: 12, status: "error", error: "Upload failed" },
  ]);
  const limit = signal<ToneUploadFile[]>([]);
  const retries = signal(0);
  const rejects = signal<string[]>([]);
  let mainCounter = 0;
  let limitCounter = 0;

  const recordReject = (rejected: { file: { name: string }; reason: string }[]) =>
    rejects.update((l) => [...l, rejected.map((r) => `${r.reason}:${r.file.name}`).join("+")]);

  return (
    <View testID="demo-fd" style={{ gap: 10 }}>
      <ToneFileDropzone
        testID="demo-fd-main"
        files={main()}
        accept=".json,.md,.png,.csv"
        maxSizeBytes={5 * 1024 * 1024}
        maxFiles={6}
        onFilesSelected={(files) => {
          const base = mainCounter++;
          main.update((prev) => [
            ...prev,
            ...files.map((f, i) => ({
              id: `g${base}-${i}`,
              name: f.name,
              size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
              progress: 100,
              status: "done" as const,
            })),
          ]);
        }}
        onReject={(rejected) => recordReject(rejected)}
        onRemoveFile={(id) => main.update((prev) => prev.filter((f) => f.id !== id))}
        onRetryFile={(id) => {
          main.update((prev) =>
            prev.map((f) => (f.id === id ? { ...f, status: "uploading" as const, progress: 40, error: undefined } : f))
          );
          retries.update((n) => n + 1);
        }}
      />
      <ToneFileDropzone
        testID="demo-fd-limit"
        files={limit()}
        accept="image/*,.pdf"
        maxSizeBytes={2 * 1024 * 1024}
        maxFiles={2}
        onFilesSelected={(files) => {
          const base = limitCounter++;
          limit.update((prev) => [
            ...prev,
            ...files.map((f, i) => ({
              id: `l${base}-${i}`,
              name: f.name,
              size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
              progress: 100,
              status: "done" as const,
            })),
          ]);
        }}
        onReject={(rejected) => recordReject(rejected)}
        onRemoveFile={(id) => limit.update((prev) => prev.filter((f) => f.id !== id))}
      />
      <ToneFileDropzone
        testID="demo-fd-disabled"
        files={[]}
        disabled
        hint="Uploads are locked"
        onRemoveFile={() => {}}
      />
      <Text testID="demo-fd-status" style={{ fontSize: 12, color: inkMuted() }}>
        {`main ${main().length} · limit ${limit().length} · retries ${retries()} · rejects ${rejects().join(",") || "none"}`}
      </Text>
    </View>
  );
}
