import { expect, open, test } from "nsh/test";

const workstreamsUri = new URL("./fixtures/workstreams.tsv", import.meta.url).href;

test("ToneFileDropzone light structure, queue states, hints, invalid, disabled and drag look", async () => {
  const app = await open("./entries/file-dropzone.tsx", { colorScheme: "light", width: 900, height: 2800, platform: "linux" });
  const texts = app.texts().join("|");
  for (const s of [
    "Drop files here or click to browse",
    "Any file type supported",
    "JSON / MD / PNG / CSV · max 5 MB · up to 6 files",
    "PNG / JPG / Images · max 2 MB · up to 2 files",
    "拖拽文件到此处，或点击选择",
    "图片 / PDF · 最大 2 MB · 最多 2 个",
    "tokens.json",
    "18 KB",
    "release-notes.md",
    "72%",
    "sketch.png",
    "Queued",
    "broken.csv",
    "Failed",
    "Upload failed",
    "报告.pdf",
    "失败",
    "上传失败",
    "封面.png",
    "等待中",
    "Uploads are locked",
    "Please add at least one file",
    "PNG / TSV · up to 3 files",
    "TSV · max 5 KB",
  ]) {
    expect(texts).toContain(s);
  }

  // Drop surface: 420×134, 22pt corners, card fill, strong dashed edge.
  const zone = app.viewStyle("id:fd-focus-zone")!;
  expect(zone.backgroundColor).toBe("#ffffffff");
  expect(zone.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(zone.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(zone.borderWidths).toEqual([1, 1, 1, 1]);
  expect(zone.opacity).toBe(1);
  expect(app.layout("id:fd-focus-zone")).toMatchObject({ x: 20, y: 20, width: 420, height: 134 });
  expect(app.accessibility("id:fd-focus-zone")!.role).toBe("button");
  expect(app.accessibility("id:fd-focus-zone")!.name).toContain("Drop files here or click to browse");
  expect(app.layout("id:fd-main-zone")).toMatchObject({ x: 20, y: 206, width: 420, height: 134 });

  // Queue: 4 items at 6pt gaps (46 / 47 / 50 / 64 tall; preview drives 50, error text drives 64).
  expect(app.layout("id:fd-main-list")).toMatchObject({ x: 20, y: 350, width: 420, height: 225 });
  expect(app.layout("id:fd-main-item-tokens")).toMatchObject({ x: 20, y: 350, width: 420, height: 46 });
  expect(app.layout("id:fd-main-item-notes")).toMatchObject({ x: 20, y: 402, width: 420, height: 47 });
  expect(app.layout("id:fd-main-item-sketch")).toMatchObject({ x: 20, y: 455, width: 420, height: 50 });
  expect(app.layout("id:fd-main-item-broken")).toMatchObject({ x: 20, y: 511, width: 420, height: 64 });
  const item = app.viewStyle("id:fd-main-item-tokens")!;
  expect(item.backgroundColor).toBe("#ffffffff");
  expect(item.borderColors?.[0]).toBe("#e8e8ebff");
  expect(item.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(item.borderWidths).toEqual([1, 1, 1, 1]);
  expect(app.viewStyle("id:fd-main-item-broken")!.borderColors?.[0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:fd-main-item-broken")!.backgroundColor).toBe("#ffffffff");

  // File-kind badge 28×28 and preview 32×32.
  const badge = app.viewStyle("id:fd-main-item-tokens-icon")!;
  expect(app.layout("id:fd-main-item-tokens-icon")).toMatchObject({ x: 33, y: 359, width: 28, height: 28 });
  expect(badge.backgroundColor).toBe("#fafafaff");
  expect(badge.borderColors?.[0]).toBe("#e8e8ebff");
  expect(badge.cornerRadii).toEqual([6, 6, 6, 6]);
  const preview = app.viewStyle("id:fd-main-item-sketch-preview")!;
  expect(app.layout("id:fd-main-item-sketch-preview")).toMatchObject({ x: 33, y: 464, width: 32, height: 32 });
  expect(preview.backgroundColor).toBe("#fafafaff");
  expect(preview.borderColors?.[0]).toBe("#e8e8ebff");
  expect(preview.cornerRadii).toEqual([6, 6, 6, 6]);

  // Typography: name 13/500 ink, hint 13 regular muted, alert 13/500 danger-ink, file error 13 regular danger-ink.
  const nameSpan = app.spanStyle("text:tokens.json")!;
  expect(nameSpan.color).toBe("#09090bff");
  expect(nameSpan.fontSize).toBe(13);
  expect(nameSpan.fontWeight).toBe(500);
  expect(nameSpan.lineHeight).toBeCloseTo(21.06, 1);
  const hintSpan = app.spanStyle("text:JSON / MD / PNG / CSV · max 5 MB · up to 6 files")!;
  expect(hintSpan.color).toBe("#4c4c52ff");
  expect(hintSpan.fontSize).toBe(13);
  expect(hintSpan.fontWeight).toBe(400);
  const alertSpan = app.spanStyle("text:Please add at least one file")!;
  expect(alertSpan.color).toBe("#bf2328ff");
  expect(alertSpan.fontSize).toBe(13);
  expect(alertSpan.fontWeight).toBe(500);
  expect(alertSpan.lineHeight).toBeCloseTo(21.06, 1);
  const fileErrorSpan = app.spanStyle("text:Upload failed")!;
  expect(fileErrorSpan.color).toBe("#bf2328ff");
  expect(fileErrorSpan.fontSize).toBe(13);
  expect(fileErrorSpan.fontWeight).toBe(400);

  // Progress rail on the uploading row; actions 21×21 with 4pt gap.
  expect(app.count("role:progressbar")).toBe(1);
  expect(app.layout("id:fd-main-item-notes-progress")!.height).toBe(4);
  expect(app.layout("id:fd-main-item-broken-retry")).toMatchObject({ x: 381, y: 533, width: 21, height: 21 });
  expect(app.layout("id:fd-main-item-broken-remove")).toMatchObject({ x: 406, y: 533, width: 21, height: 21 });
  expect(app.viewStyle("id:fd-main-item-broken-remove")!.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.accessibility("id:fd-main-item-broken-retry")!.label).toBe("Retry broken.csv");
  expect(app.accessibility("id:fd-main-item-broken-remove")!.label).toBe("Remove broken.csv");

  // Error row: danger edge, alert role, described description, one alert in the page.
  expect(app.viewStyle("id:fd-error-zone")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:fd-error-zone")!.backgroundColor).toBe("#ffffffff");
  expect(app.layout("id:fd-error-error")).toMatchObject({ x: 20, width: 420, height: 21 });
  const alert = app.accessibility("id:fd-error-error")!;
  expect(alert.role).toBe("alert");
  expect(alert.name).toBe("Please add at least one file");
  expect(app.accessibility("id:fd-error-zone")!.description).toBe("Please add at least one file");
  expect(app.count("role:alert")).toBe(1);

  // invalid alias: danger edge without an alert row; aria label/description mapped.
  expect(app.viewStyle("id:fd-invalid-zone")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.shows("id:fd-invalid-error")).toBe(false);
  expect(app.accessibility("id:fd-invalid-zone")!.label).toBe("Drop targets");
  expect(app.accessibility("id:fd-invalid-zone")!.description).toBe("Upload limits apply");

  // Disabled: 45% opacity, still strong edge; zone and queue actions disabled.
  const off = app.viewStyle("id:fd-disabled-zone")!;
  expect(off.backgroundColor).toBe("#ffffffff");
  expect(off.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(off.opacity).toBeCloseTo(0.45, 2);
  expect(app.enabled("id:fd-disabled-zone")).toBe(false);
  expect(app.accessibility("id:fd-disabled-zone")!.disabled).toBe(true);
  expect(app.accessibility("id:fd-disabled-item-locked-remove")!.label).toBe("Remove contract.pdf");
  expect(app.accessibility("id:fd-disabled-item-locked-remove")!.disabled).toBe(true);
  await expect(() => app.press("id:fd-disabled-zone")).rejects.toThrow(/disabled/);
  await expect(() => app.press("id:fd-disabled-item-locked-remove")).rejects.toThrow(/disabled/);

  // Dragging look: accent-soft fill, control-accent edge; dragging wins over invalid.
  expect(app.viewStyle("id:fd-drag-probe")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:fd-drag-probe")!.borderColors?.[0]).toBe("#09090bff");
  expect(app.viewStyle("id:fd-drag-invalid-probe")!.borderColors?.[0]).toBe("#09090bff");
  expect(app.viewStyle("id:fd-drag-invalid-probe")!.backgroundColor).toBe("#f4f4f5ff");

  // Keyboard focus ring (tab reaches the first zone): white cutout + accent ring + soft halo.
  await app.keyboard.press("tab");
  const focus = app.viewStyle("id:fd-focus-zone")!;
  expect(focus.boxShadow?.length).toBe(3);
  expect(focus.boxShadow?.[0]).toMatchObject({ spread: 2, color: "#f4f4f5ff" });
  expect(focus.boxShadow?.[1]).toMatchObject({ spread: 4, color: "#09090bff" });
  expect(focus.boxShadow?.[2]).toMatchObject({ spread: 6, color: "#09090b2e" });
});

test("ToneFileDropzone queue callbacks, zh labels and Enter/Space picker activation", async () => {
  const app = await open("./entries/file-dropzone.tsx", { colorScheme: "light", width: 900, height: 2800, platform: "linux" });

  // Retry a failed row: it becomes uploading at 40% with a progress rail, error text gone.
  await app.press("id:fd-main-item-broken-retry");
  await app.waitFor("text:Main tokens:auto:100,notes:auto:72,sketch:auto:0,broken:uploading:40 · log start | retry:broken");
  expect(app.texts("id:fd-main-item-broken-meta")[0]).toBe("40%");
  expect(app.shows("id:fd-main-item-broken-error-text")).toBe(false);
  expect(app.count("role:progressbar")).toBe(2);
  expect(app.texts("id:fd-main-item-broken-icon")[0] ?? "").toBe("");
  // Remove an entry: log records it and the row leaves the queue.
  await app.press("id:fd-main-item-tokens-remove");
  await app.waitFor("text:Main notes:auto:72,sketch:auto:0,broken:uploading:40 · log start | retry:broken | remove:tokens");
  expect(app.shows("id:fd-main-item-tokens")).toBe(false);

  // Chinese labels, hints and actions.
  expect(app.accessibility("id:fd-zh-item-report-retry")!.label).toBe("重试 报告.pdf");
  expect(app.accessibility("id:fd-zh-item-report-remove")!.label).toBe("移除 报告.pdf");
  expect(app.accessibility("id:fd-zh-item-waiting-remove")!.label).toBe("移除 封面.png");
  await app.press("id:fd-zh-item-report-retry");
  await app.waitFor("text:Zh report:uploading:25,waiting:auto:0 · log start | retry:report");
  expect(app.texts("id:fd-zh-item-report-meta")[0]).toBe("25%");
  await app.press("id:fd-zh-item-waiting-remove");
  await app.waitFor("text:Zh report:uploading:25 · log start | retry:report | remove:waiting");

  // Keyboard: Enter and Space each open the picker exactly once (NSH role=button activation).
  app.onPick(() => [{ name: "picked.png", type: "image/png", data: new Uint8Array(2048) }]);
  await app.keyboard.press("tab");
  expect(app.viewStyle("id:fd-focus-zone")!.boxShadow?.length).toBe(3);
  await app.keyboard.press("enter");
  await app.waitFor("text:Focus picked.png · log start | selected picked.png");
  expect(app.picks().length).toBe(1);
  await app.keyboard.press("space");
  await app.waitFor("text:Focus picked.png,picked.png · log start | selected picked.png | selected picked.png");
  expect(app.picks().length).toBe(2);
  expect(app.texts("id:fd-focus-mirror")[0]).toContain("picked.png,picked.png");
  expect(app.picks()[0]).toMatchObject({ kind: "files", multiple: true });
  expect(app.layout("id:fd-focus-item-focus-0")).toMatchObject({ width: 420, height: 46 });
  expect(app.accessibility("id:fd-focus-item-focus-0-remove")!.label).toBe("Remove picked.png");
});

test("ToneFileDropzone picker selection and accept/maxSize/maxFiles rejection", async () => {
  const app = await open("./entries/file-dropzone.tsx", { colorScheme: "light", width: 900, height: 2800, platform: "linux" });
  // Wrong type: rejected, no row added, danger edge + inline alert, onReject + message.
  app.onPick(() => [{ name: "notes.txt", type: "text/plain", data: new Uint8Array(100) }]);
  await app.press("id:fd-pick-zone");
  await app.waitFor("text:Pick none · log start | reject accept:notes.txt");
  expect(app.accessibility("id:fd-pick-error")!.role).toBe("alert");
  expect(app.accessibility("id:fd-pick-error")!.name).toBe("Unsupported file type: notes.txt");
  expect(app.viewStyle("id:fd-pick-zone")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.texts("id:fd-pick-mirror")[0]).not.toContain("selected");

  // Valid image: picker request carries filters + maxSize, callbacks fire in order, alert clears.
  app.onPick(() => [{ name: "cover.png", type: "image/png", data: new Uint8Array(2048) }]);
  await app.press("id:fd-pick-zone");
  await app.waitFor("text:Pick cover.png:2 KB · log start | reject accept:notes.txt | selected cover.png:2048:image/png:read | added cover.png | files cover.png");
  expect(app.shows("id:fd-pick-error")).toBe(false);
  expect(app.viewStyle("id:fd-pick-zone")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.layout("id:fd-pick-item-p0-0")).toMatchObject({ width: 420, height: 46 });
  expect(app.texts("id:fd-pick-item-p0-0-meta")[0]).toBe("2 KB");
  const lastReq = app.picks()[app.picks().length - 1]!;
  expect(lastReq).toMatchObject({ kind: "files", multiple: true, limit: 100, maxDimension: null, quality: null, format: "current", maxSize: 2097152 });
  expect(lastReq.filters).toEqual([
    { name: "Supported files", extensions: ["png", "jpg", "jpeg", "gif", "webp", "heic", "heif", "svg", "bmp", "tif", "tiff", "avif"] },
  ]);

  // Over the 2 MB ceiling: maxSize reject with Tone's formatted limit.
  app.onPick(() => [{ name: "huge.png", type: "image/png", data: new Uint8Array(2 * 1024 * 1024 + 1) }]);
  await app.press("id:fd-pick-zone");
  await app.waitFor("text:Pick cover.png:2 KB · log start | reject accept:notes.txt | selected cover.png:2048:image/png:read | added cover.png | files cover.png | reject maxSize:huge.png");
  expect(app.accessibility("id:fd-pick-error")!.name).toBe("huge.png exceeds 2 MB");
  expect(app.texts("id:fd-pick-mirror")[0]).toBe("Pick cover.png:2 KB · log start | reject accept:notes.txt | selected cover.png:2048:image/png:read | added cover.png | files cover.png | reject maxSize:huge.png");

  // One slot left (maxFiles=2): a.png added, b.png rejected as maxFiles.
  app.onPick(() => [
    { name: "a.png", type: "image/png", data: new Uint8Array(500) },
    { name: "b.png", type: "image/png", data: new Uint8Array(600) },
  ]);
  await app.press("id:fd-pick-zone");
  await app.waitFor("text:Pick cover.png:2 KB,a.png:1 KB · log start | reject accept:notes.txt | selected cover.png:2048:image/png:read | added cover.png | files cover.png | reject maxSize:huge.png | reject maxFiles:b.png | selected a.png:500:image/png:read | added a.png | files a.png");
  expect(app.accessibility("id:fd-pick-error")!.name).toBe("Maximum 2 files allowed");
  expect(app.texts("id:fd-pick-item-p1-0-meta")[0]).toBe("1 KB");

  // Cancelling the picker changes nothing.
  app.onPick(() => null);
  const before = app.texts("id:fd-pick-mirror")[0];
  const picksBefore = app.picks().length;
  await app.press("id:fd-pick-zone");
  await app.wait(60);
  expect(app.picks().length).toBe(picksBefore + 1);
  expect(app.texts("id:fd-pick-mirror")[0]).toBe(before);
});

test("ToneFileDropzone native drops: stat sizes, accept/maxSize/maxFiles, single and links", async () => {
  const app = await open("./entries/file-dropzone.tsx", { colorScheme: "light", width: 900, height: 2800, platform: "linux" });

  // Native drop: URI names decoded, MIME from the event, real size from fs/promises stat (fixed 8914 B fixture).
  await app.dropFiles("id:fd-drop-zone", ["file:///tmp/shot%201.png", workstreamsUri]);
  await app.waitFor("text:Drop shot 1.png:0 B,workstreams.tsv:8914 B · log start | selected shot 1.png:0:image/png:read+workstreams.tsv:8914:text/tab-separated-values:read | added shot 1.png+workstreams.tsv");
  expect(app.texts("id:fd-drop-item-d0-0-meta")[0]).toBe("Queued");
  expect(app.texts("id:fd-drop-item-d0-1-meta")[0]).toBe("Queued");
  expect(app.texts("id:fd-drop-item-d0-0-name")[0]).toBe("shot 1.png");
  expect(app.texts("id:fd-drop-item-d0-1-name")[0]).toBe("workstreams.tsv");
  expect(app.accessibility("id:fd-drop-item-d0-0-remove")!.label).toBe("Remove shot 1.png");

  // Wrong extension dropped: accept rejection with danger alert.
  await app.dropFiles("id:fd-drop-zone", ["file:///tmp/notes.pdf"]);
  await app.waitFor("text:Drop shot 1.png:0 B,workstreams.tsv:8914 B · log start | selected shot 1.png:0:image/png:read+workstreams.tsv:8914:text/tab-separated-values:read | added shot 1.png+workstreams.tsv | reject accept:notes.pdf");
  expect(app.accessibility("id:fd-drop-error")!.name).toBe("Unsupported file type: notes.pdf");
  expect(app.viewStyle("id:fd-drop-zone")!.borderColors?.[0]).toBe("#ce2d32ff");

  // A valid drop clears the reject alert and fills the third slot; a fourth hits maxFiles=3.
  await app.dropFiles("id:fd-drop-zone", ["file:///tmp/extra.png"]);
  await app.waitUntil(() => app.texts("id:fd-drop-mirror")[0].includes("Drop shot 1.png:0 B,workstreams.tsv:8914 B,extra.png:0 B"));
  expect(app.shows("id:fd-drop-error")).toBe(false);
  await app.dropFiles("id:fd-drop-zone", ["file:///tmp/last.png"]);
  await app.waitUntil(() => app.texts("id:fd-drop-mirror")[0].includes("reject maxFiles:last.png"));
  expect(app.accessibility("id:fd-drop-error")!.name).toBe("Maximum 3 files allowed");

  // maxSizeBytes 5000 rejects the 8914-byte TSV with a formatted limit, then a small TSV clears it.
  await app.dropFiles("id:fd-size-zone", [workstreamsUri]);
  await app.waitFor("text:Size 0 · log start | reject maxSize:workstreams.tsv");
  expect(app.accessibility("id:fd-size-error")!.name).toBe("workstreams.tsv exceeds 5 KB");
  await app.dropFiles("id:fd-size-zone", ["file:///tmp/small.tsv"]);
  await app.waitFor("text:Size 1 · log start | reject maxSize:workstreams.tsv");
  expect(app.shows("id:fd-size-error")).toBe(false);
  expect(app.texts("id:fd-size-item-s0-0-name")[0]).toBe("small.tsv");

  // multiple=false accepts only the first file of a multi-file drop.
  await app.dropFiles("id:fd-single-zone", ["file:///tmp/one.txt", "file:///tmp/two.txt"]);
  await app.waitFor("text:Single one.txt · log start | selected one.txt");
  expect(app.texts("id:fd-single-mirror")[0]).not.toContain("two.txt");

  // Web links without files are ignored (Tone's react-dropzone only delivers files).
  const sizeLog = app.texts("id:fd-size-mirror")[0];
  await app.dropFiles("id:fd-size-zone", ["https://example.com/cat.png"]);
  await app.wait(80);
  expect(app.texts("id:fd-size-mirror")[0]).toBe(sizeLog);

  // Disabled zones are not drop destinations (NSH drops on disabled views).
  await expect(() => app.dropFiles("id:fd-disabled-zone", ["file:///tmp/one.txt"])).rejects.toThrow(/listens to `onFileDrop`/);
});

test("ToneFileDropzone dark tokens and focus ring", async () => {
  const app = await open("./entries/file-dropzone.tsx", { colorScheme: "dark", width: 900, height: 2800, platform: "linux" });
  const zone = app.viewStyle("id:fd-focus-zone")!;
  expect(zone.backgroundColor).toBe("#171719ff");
  expect(zone.borderColors?.[0]).toBe("#3f3f44ff");
  expect(zone.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(zone.borderWidths).toEqual([1, 1, 1, 1]);
  expect(app.viewStyle("id:fd-error-zone")!.borderColors?.[0]).toBe("#cb3c41ff");
  expect(app.viewStyle("id:fd-error-zone")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:fd-invalid-zone")!.borderColors?.[0]).toBe("#cb3c41ff");
  expect(app.viewStyle("id:fd-main-item-tokens")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:fd-main-item-tokens")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:fd-main-item-broken")!.borderColors?.[0]).toBe("#e5484d57");
  expect(app.viewStyle("id:fd-main-item-broken")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:fd-main-item-sketch-preview")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:fd-main-item-sketch-preview")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:fd-main-item-tokens-icon")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:fd-disabled-zone")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:fd-disabled-zone")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.viewStyle("id:fd-disabled-zone")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.viewStyle("id:fd-drag-probe")!.backgroundColor).toBe("#fafafa1a");
  expect(app.viewStyle("id:fd-drag-probe")!.borderColors?.[0]).toBe("#fafafaff");
  expect(app.spanStyle("text:Please add at least one file")!.color).toBe("#ff9592ff");
  expect(app.spanStyle("text:Upload failed")!.color).toBe("#ff9592ff");
  expect(app.spanStyle("text:JSON / MD / PNG / CSV · max 5 MB · up to 6 files")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("text:tokens.json")!.color).toBe("#fafafaff");
  await app.keyboard.press("tab");
  const focus = app.viewStyle("id:fd-focus-zone")!;
  expect(focus.boxShadow?.length).toBe(3);
  expect(focus.boxShadow?.[0]).toMatchObject({ spread: 2, color: "#0a0a0bff" });
  expect(focus.boxShadow?.[1]).toMatchObject({ spread: 4, color: "#fafafaff" });
  expect(focus.boxShadow?.[2]).toMatchObject({ spread: 6, color: "#fafafa38" });
});
