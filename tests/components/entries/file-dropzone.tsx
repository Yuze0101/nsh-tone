import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneFileDropzone, fileDropzoneLook, type ToneUploadFile } from "nsh-tone";
import thumb from "../assets/file-thumb.png";

const mirrorStyle = () => ({ fontSize: 12, color: String(token("tone-ink-muted")) });

function FileDropzoneFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  // 1. Keyboard focus target (first focusable view), default hint, picker adds files.
  const focusFiles = signal<ToneUploadFile[]>([]);
  const focusLog = signal<string[]>(["start"]);

  // 2. Main upload queue with all statuses and a preview.
  const main = signal<ToneUploadFile[]>([
    { id: "tokens", name: "tokens.json", size: "18 KB", progress: 100 },
    { id: "notes", name: "release-notes.md", size: "6.4 KB", progress: 72 },
    { id: "sketch", name: "sketch.png", size: "240 KB", progress: 0, previewUrl: thumb },
    { id: "broken", name: "broken.csv", size: "80 KB", progress: 12, status: "error", error: "Upload failed" },
  ]);
  const mainLog = signal<string[]>(["start"]);
  let mainCounter = 0;

  // 3. Picker validation: accept / maxSizeBytes / maxFiles / multiple.
  const pickFiles = signal<ToneUploadFile[]>([]);
  const pickLog = signal<string[]>(["start"]);
  let pickCounter = 0;

  // 4. Chinese locale + error/queued entries.
  const zhFiles = signal<ToneUploadFile[]>([
    { id: "report", name: "报告.pdf", size: "1 MB", progress: 0, status: "error", error: "上传失败" },
    { id: "waiting", name: "封面.png", size: "240 KB", progress: 0 },
  ]);
  const zhLog = signal<string[]>(["start"]);

  // 5. Native file drop: accept .png/.tsv, maxFiles 3.
  const dropFiles = signal<ToneUploadFile[]>([]);
  const dropLog = signal<string[]>(["start"]);
  let dropCounter = 0;

  // 6. Native file drop size rejection.
  const sizeFiles = signal<ToneUploadFile[]>([]);
  const sizeLog = signal<string[]>(["start"]);

  // 7. Single-file drop.
  const singleFiles = signal<ToneUploadFile[]>([]);
  const singleLog = signal<string[]>(["start"]);

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 420 }}>
        <ToneFileDropzone
          testID="fd-focus"
          files={focusFiles()}
          onFilesSelected={(files) => {
            const names = files.map((f) => f.name);
            focusLog.update((l) => [...l, `selected ${names.join("+")}`]);
            focusFiles.update((prev) => [
              ...prev,
              ...files.map((f, i) => ({
                id: `focus-${focusFiles().length + i}`,
                name: f.name,
                size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                progress: 100,
                status: "done" as const,
              })),
            ]);
          }}
          onRemoveFile={() => {}}
        />
      </View>
      <Text testID="fd-focus-mirror" style={mirrorStyle()}>
        {`Focus ${focusFiles().map((f) => f.name).join(",") || "none"} · log ${focusLog().join(" | ")}`}
      </Text>

      <View style={{ width: 420 }}>
        <ToneFileDropzone
          testID="fd-main"
          files={main()}
          accept=".json,.md,.png,.csv"
          maxSizeBytes={5 * 1024 * 1024}
          maxFiles={6}
          onFilesSelected={(files) => {
            main.update((prev) => [
              ...prev,
              ...files.map((f, i) => ({
                id: `added-${mainCounter++}-${i}`,
                name: f.name,
                size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                progress: 100,
                status: "done" as const,
              })),
            ]);
            mainLog.update((l) => [...l, `selected ${files.map((f) => f.name).join("+")}`]);
          }}
          onRemoveFile={(id) => {
            main.update((prev) => prev.filter((f) => f.id !== id));
            mainLog.update((l) => [...l, `remove:${id}`]);
          }}
          onRetryFile={(id) => {
            main.update((prev) =>
              prev.map((f) => (f.id === id ? { ...f, status: "uploading" as const, progress: 40, error: undefined } : f))
            );
            mainLog.update((l) => [...l, `retry:${id}`]);
          }}
        />
      </View>
      <Text testID="fd-main-mirror" style={mirrorStyle()}>
        {`Main ${main().map((f) => `${f.id}:${f.status ?? "auto"}:${f.progress}`).join(",")} · log ${mainLog().join(" | ")}`}
      </Text>

      <View style={{ width: 420 }}>
        <ToneFileDropzone
          testID="fd-pick"
          files={pickFiles()}
          accept=".png,.jpg,image/*"
          maxSizeBytes={2 * 1024 * 1024}
          maxFiles={2}
          onFilesSelected={(files) => {
            const base = pickCounter++;
            pickLog.update((l) => [
              ...l,
              `selected ${files.map((f) => `${f.name}:${f.size}:${f.type}:${f.status}`).join("+")}`,
            ]);
            pickFiles.update((prev) => [
              ...prev,
              ...files.map((f, i) => ({
                id: `p${base}-${i}`,
                name: f.name,
                size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                progress: 100,
                status: "done" as const,
              })),
            ]);
          }}
          onAddFiles={(names) => pickLog.update((l) => [...l, `added ${names.join("+")}`])}
          onFiles={(names) => pickLog.update((l) => [...l, `files ${names.join("+")}`])}
          onReject={(rejected) =>
            pickLog.update((l) => [...l, `reject ${rejected.map((r) => `${r.reason}:${r.file.name}`).join("+")}`])
          }
          onRemoveFile={(id) => pickFiles.update((prev) => prev.filter((f) => f.id !== id))}
        />
      </View>
      <Text testID="fd-pick-mirror" style={mirrorStyle()}>
        {`Pick ${pickFiles().map((f) => `${f.name}:${f.size}`).join(",") || "none"} · log ${pickLog().join(" | ")}`}
      </Text>

      <View style={{ width: 420 }}>
        <ToneFileDropzone
          testID="fd-zh"
          files={zhFiles()}
          locale="zh-CN"
          accept="image/*,application/pdf"
          maxSizeBytes={2 * 1024 * 1024}
          maxFiles={2}
          onRemoveFile={(id) => {
            zhFiles.update((prev) => prev.filter((f) => f.id !== id));
            zhLog.update((l) => [...l, `remove:${id}`]);
          }}
          onRetryFile={(id) => {
            zhFiles.update((prev) =>
              prev.map((f) => (f.id === id ? { ...f, status: "uploading" as const, progress: 25, error: undefined } : f))
            );
            zhLog.update((l) => [...l, `retry:${id}`]);
          }}
        />
      </View>
      <Text testID="fd-zh-mirror" style={mirrorStyle()}>
        {`Zh ${zhFiles().map((f) => `${f.id}:${f.status ?? "auto"}:${f.progress}`).join(",")} · log ${zhLog().join(" | ")}`}
      </Text>

      <View style={{ width: 420 }}>
        <ToneFileDropzone
          testID="fd-disabled"
          files={[{ id: "locked", name: "contract.pdf", size: "1.2 MB", progress: 0, status: "queued" }]}
          disabled
          hint="Uploads are locked"
          onRemoveFile={() => {}}
        />
      </View>

      <View style={{ width: 420 }}>
        <ToneFileDropzone
          testID="fd-error"
          files={[]}
          error="Please add at least one file"
          onRemoveFile={() => {}}
        />
      </View>

      <View style={{ width: 420 }}>
        <ToneFileDropzone
          testID="fd-invalid"
          files={[]}
          error
          aria-label="Drop targets"
          aria-describedby="Upload limits apply"
          onRemoveFile={() => {}}
        />
      </View>

      <View style={{ width: 420 }}>
        <ToneFileDropzone
          testID="fd-drop"
          files={dropFiles()}
          accept=".png,.tsv"
          maxFiles={3}
          onFilesSelected={(files) => {
            const base = dropCounter++;
            dropLog.update((l) => [
              ...l,
              `selected ${files.map((f) => `${f.name}:${f.size}:${f.type}:${f.status}`).join("+")}`,
            ]);
            dropFiles.update((prev) => [
              ...prev,
              ...files.map((f, i) => ({
                id: `d${base}-${i}`,
                name: f.name,
                size: `${f.size} B`,
                progress: 0,
                status: "queued" as const,
              })),
            ]);
          }}
          onAddFiles={(names) => dropLog.update((l) => [...l, `added ${names.join("+")}`])}
          onReject={(rejected) =>
            dropLog.update((l) => [...l, `reject ${rejected.map((r) => `${r.reason}:${r.file.name}`).join("+")}`])
          }
          onRemoveFile={(id) => dropFiles.update((prev) => prev.filter((f) => f.id !== id))}
        />
      </View>
      <Text testID="fd-drop-mirror" style={mirrorStyle()}>
        {`Drop ${dropFiles().map((f) => `${f.name}:${f.size}`).join(",") || "none"} · log ${dropLog().join(" | ")}`}
      </Text>

      <View style={{ width: 420 }}>
        <ToneFileDropzone
          testID="fd-size"
          files={sizeFiles()}
          accept=".tsv"
          maxSizeBytes={5000}
          onFilesSelected={(files) => {
            sizeFiles.update((prev) => [
              ...prev,
              ...files.map((f, i) => ({
                id: `s${sizeFiles().length}-${i}`,
                name: f.name,
                size: `${f.size} B`,
                progress: 100,
                status: "done" as const,
              })),
            ]);
          }}
          onReject={(rejected) =>
            sizeLog.update((l) => [...l, `reject ${rejected.map((r) => `${r.reason}:${r.file.name}`).join("+")}`])
          }
          onRemoveFile={(id) => sizeFiles.update((prev) => prev.filter((f) => f.id !== id))}
        />
      </View>
      <Text testID="fd-size-mirror" style={mirrorStyle()}>
        {`Size ${sizeFiles().length} · log ${sizeLog().join(" | ")}`}
      </Text>

      <View style={{ width: 420 }}>
        <ToneFileDropzone
          testID="fd-single"
          files={singleFiles()}
          multiple={false}
          onFilesSelected={(files) => {
            singleLog.update((l) => [...l, `selected ${files.map((f) => f.name).join("+")}`]);
            singleFiles.update(() => [
              { id: "single", name: files[0]!.name, size: `${files[0]!.size} B`, progress: 100 },
            ]);
          }}
          onRemoveFile={() => {}}
        />
      </View>
      <Text testID="fd-single-mirror" style={mirrorStyle()}>
        {`Single ${singleFiles().map((f) => f.name).join(",") || "none"} · log ${singleLog().join(" | ")}`}
      </Text>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <View testID="fd-drag-probe" style={fileDropzoneLook({ dragging: true }).zoneStyle} />
        <View testID="fd-drag-invalid-probe" style={fileDropzoneLook({ dragging: true, invalid: true }).zoneStyle} />
      </View>

      <View
        testID="toggle-scheme"
        role="button"
        onPress={scheme}
        style={{ alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 6 }}
      >
        <Text style={{ fontSize: 12, color: String(token("tone-ink")) }}>Toggle scheme</Text>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FileDropzoneFixture />
  </Window>
));
