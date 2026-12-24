import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/tree-view.tsx", { colorScheme, width: 900, height: 2000, platform: "linux" });
  await app.waitFor("text:Tree view fixtures", { timeout: 3000 });
  return app;
}

function log(app: any): string {
  return app.texts("id:log")[0] ?? "";
}

test("ToneTreeView renders a tree, selects rows, toggles branches and excludes disabled rows", async () => {
  const app = await boot();
  expect(app.accessibility("role:tree[Organisation]")!.role).toBe("tree");
  // Rows and roles/levels/expanded/selected/disabled.
  const eng = app.accessibility("id:tv-default-row-eng")!;
  expect(eng.role).toBe("treeitem");
  expect(eng.label).toBe("Engineering");
  expect(eng.expanded).toBe(true);
  expect(eng.selected).toBe(false);
  expect(eng.level).toBe(1);
  const platform = app.accessibility("id:tv-default-row-platform")!;
  expect(platform.level).toBe(2);
  expect(platform.expanded).toBe(true);
  const runtime = app.accessibility("id:tv-default-row-runtime")!;
  expect(runtime.level).toBe(3);
  expect(runtime.selected).toBe(true);
  expect(app.accessibility("id:tv-default-row-renderer")!.disabled).toBe(true);
  expect(app.accessibility("id:tv-default-row-ops")!.disabled).toBe(true);
  expect(app.shows("id:tv-default-group-eng")).toBe(true);
  expect(app.shows("id:tv-default-group-platform")).toBe(true);
  // Selected pill: bg-selected, ink/500, 10pt corners; unselected row ink-secondary/400.
  const runtimeStyle = app.viewStyle("id:tv-default-row-runtime")!;
  expect(runtimeStyle.backgroundColor).toBe("#09090b0f");
  expect(runtimeStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.spanStyle("text:Runtime")!.color).toBe("#09090bff");
  expect(app.spanStyle("text:Runtime")!.fontWeight).toBe(500);
  expect(app.spanStyle("text:Engineering")!.color).toBe("#323236ff");
  expect(app.spanStyle("text:Engineering")!.fontWeight).toBe(400);
  // Geometry: row spans the 320pt tree, chevron 12×12, indent 14pt per level.
  const engBox = app.layout("id:tv-default-row-eng")!;
  expect(engBox.width).toBe(320);
  expect(app.layout("id:tv-default-chevron-eng")!.width).toBe(12);
  expect(app.layout("id:tv-default-chevron-eng")!.height).toBe(12);
  const engLabel = app.layout("id:tv-default-label-eng")!;
  const platformLabel = app.layout("id:tv-default-label-platform")!;
  const runtimeLabel = app.layout("id:tv-default-label-runtime")!;
  expect(platformLabel.x - engLabel.x).toBe(14);
  expect(runtimeLabel.x - platformLabel.x).toBe(14);
  // Badges; disabled row dims to 45%.
  expect(app.texts("id:tv-default-badge-eng")[0]).toBe("12");
  expect(app.texts("id:tv-default-badge-design")[0]).toBe("4");
  expect(Math.round((app.viewStyle("id:tv-default-row-ops")!.opacity ?? 1) * 100)).toBe(45);
  // Pressing a leaf selects it (controlled parent updates selectedId).
  await app.press("id:tv-default-row-design");
  await app.waitFor("text:Log: select design", { timeout: 3000 });
  expect(app.accessibility("id:tv-default-row-design")!.selected).toBe(true);
  expect(app.accessibility("id:tv-default-row-runtime")!.selected).toBe(false);
  expect(app.viewStyle("id:tv-default-row-design")!.backgroundColor).toBe("#09090b0f");
  // Pressing a branch toggles expanded (controlled) and selects it.
  await app.press("id:tv-default-row-platform");
  await app.waitUntil(() => !app.shows("id:tv-default-row-runtime"), { timeout: 3000 });
  await app.waitFor("text:Log: select platform", { timeout: 3000 });
  await app.waitFor("text:Expanded: eng", { timeout: 3000 });
  expect(app.accessibility("id:tv-default-row-platform")!.expanded).toBe(false);
  expect(app.accessibility("id:tv-default-row-platform")!.selected).toBe(true);
  expect(app.shows("id:tv-default-row-renderer")).toBe(false);
  await app.press("id:tv-default-row-platform");
  await app.waitFor("id:tv-default-row-runtime", { timeout: 3000 });
  expect(app.accessibility("id:tv-default-row-platform")!.expanded).toBe(true);
  // Disabled row refuses presses and does not select.
  const before = log(app);
  let code = "";
  try {
    await app.press("id:tv-default-row-ops");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(log(app)).toBe(before);
  expect(app.accessibility("id:tv-default-row-ops")!.selected).toBe(false);
});

test("ToneTreeView navigates with keyboard keys and typeahead", async () => {
  const app = await boot();
  // Pressing focuses the row; ArrowUp moves focus to the previous enabled row, Enter activates it.
  await app.press("id:tv-default-row-design");
  await app.waitFor("text:Log: select design", { timeout: 3000 });
  await app.keyboard.press("up");
  await app.keyboard.press("enter");
  await app.waitFor("text:Log: select product", { timeout: 3000 });
  expect(app.accessibility("id:tv-default-row-product")!.selected).toBe(true);
  // ArrowLeft on a leaf moves focus to its parent; Enter toggles the branch and selects it.
  await app.keyboard.press("left");
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("id:tv-default-row-runtime"), { timeout: 3000 });
  expect(app.accessibility("id:tv-default-row-eng")!.selected).toBe(true);
  expect(app.accessibility("id:tv-default-row-eng")!.expanded).toBe(false);
  // ArrowRight expands a collapsed branch without selecting it...
  await app.keyboard.press("right");
  await app.waitFor("id:tv-default-row-platform", { timeout: 3000 });
  expect(app.accessibility("id:tv-default-row-eng")!.expanded).toBe(true);
  expect(app.accessibility("id:tv-default-row-eng")!.selected).toBe(true);
  // ...and again moves focus to the first enabled child; Enter selects it.
  await app.keyboard.press("right");
  await app.keyboard.press("enter");
  await app.waitFor("text:Log: select platform", { timeout: 3000 });
  expect(app.accessibility("id:tv-default-row-platform")!.selected).toBe(true);
  // Home focuses the first enabled row (Engineering); typeahead "d" wraps to Design and Enter selects it.
  await app.keyboard.press("home");
  await app.keyboard.press("d");
  await app.keyboard.press("enter");
  await app.waitFor("text:Log: select design", { timeout: 3000 });
  expect(app.accessibility("id:tv-default-row-design")!.selected).toBe(true);
  // End focuses the last enabled row (Design, skipping disabled Ops).
  await app.keyboard.press("end");
  await app.keyboard.press("d");
  await app.keyboard.press("enter");
  await app.waitFor("text:Log: select design", { timeout: 3000 });
  // Space on an enabled row expands/selects too.
  await app.press("id:tv-default-row-product");
  await app.waitFor("text:Log: select product", { timeout: 3000 });
  await app.keyboard.press("space");
  await app.waitFor("text:Log: select product", { timeout: 3000 });
});

test("ToneTreeView renders files variant, custom icons, renderIcon and scrolling for many rows", async () => {
  const app = await boot();
  // Files variant auto-detected from `kind`, aria label "File tree", mono labels.
  expect(app.accessibility("role:tree[File tree]")!.role).toBe("tree");
  expect(app.spanStyle("text:main.tsx")!.fontFamily).toContain("mono");
  expect(app.shows("id:tv-files-icon-src")).toBe(true);
  expect(app.shows("id:tv-files-icon-main")).toBe(true);
  // Clicking a folder selects + collapses it (defaultExpanded internal).
  await app.press("id:tv-files-row-src");
  await app.waitFor("text:Log: file src", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:tv-files-row-main"), { timeout: 3000 });
  expect(app.accessibility("id:tv-files-row-src")!.expanded).toBe(false);
  await app.press("id:tv-files-row-src");
  await app.waitFor("id:tv-files-row-main", { timeout: 3000 });
  expect(app.accessibility("id:tv-files-row-src")!.expanded).toBe(true);

  // Custom node.icon wins; renderIcon covers nodes without icon; badges render.
  expect(app.shows("text:◆")).toBe(true);
  expect(app.shows("text:●")).toBe(true);
  expect(app.texts("id:tv-icons-badge-layers")[0]).toBe("2");
  await app.press("id:tv-icons-row-cpu");
  await app.waitFor("text:Log: icon cpu", { timeout: 3000 });

  // Many rows scroll inside a 360pt viewport.
  expect(app.shows("id:tv-many-scroll")).toBe(true);
  const scrollBox = app.layout("id:tv-many-scroll")!;
  expect(scrollBox.height).toBeLessThanOrEqual(360);
  const before = app.layout("id:tv-many-row-n0")!.y;
  await app.wheel("id:tv-many-scroll", { y: 240 });
  await app.waitUntil(() => {
    const y = app.layout("id:tv-many-row-n0")?.y;
    return y === undefined || y < before;
  }, { timeout: 3000 });
});

test("ToneTreeView checkable mode cascades bottom-up, supports Space and excludes disabled nodes", async () => {
  const app = await boot();
  // Controlled starts unchecked; disabled admin checkbox is disabled.
  expect(app.accessibility("id:tv-check-check-admin")!.disabled).toBe(true);
  expect(app.accessibility("id:tv-check-row-admin")!.disabled).toBe(true);
  // Checking Docs: Read and Permissions become mixed (indeterminate).
  await app.press("id:tv-check-check-docs");
  await app.waitFor("text:Log: checked docs", { timeout: 3000 });
  expect(app.accessibility("id:tv-check-row-read")!.checked).toBe("mixed");
  expect(app.accessibility("id:tv-check-row-permissions")!.checked).toBe("mixed");
  expect(app.accessibility("id:tv-check-check-docs")!.checked).toBe("true");
  // Checking Read cascades down (docs+source) and up (Read, Permissions? write still unchecked -> Read true, Permissions mixed).
  await app.press("id:tv-check-check-read");
  await app.waitFor("text:Log: checked docs,source,read", { timeout: 3000 });
  expect(app.accessibility("id:tv-check-row-read")!.checked).toBe("true");
  expect(app.accessibility("id:tv-check-row-permissions")!.checked).toBe("mixed");
  // Checking Write completes Permissions (all enabled leaves: docs, source, write; admin excluded).
  await app.press("id:tv-check-check-write");
  await app.waitFor("text:Log: checked docs,source,write,read,permissions", { timeout: 3000 });
  expect(app.accessibility("id:tv-check-row-permissions")!.checked).toBe("true");
  expect(app.accessibility("id:tv-check-row-admin")!.checked).toBe("false");
  // Unchecking Permissions clears its enabled leaves but leaves disabled admin untouched.
  await app.press("id:tv-check-check-permissions");
  await app.waitFor("text:Log: checked ", { timeout: 3000 });
  expect(app.accessibility("id:tv-check-row-read")!.checked).toBe("false");
  expect(app.accessibility("id:tv-check-check-docs")!.checked).toBe("false");
  // Space on a focused row toggles its checkbox (not row selection).
  await app.press("id:tv-check-row-write");
  await app.keyboard.press("space");
  await app.waitFor("text:Log: checked write", { timeout: 3000 });
  expect(app.accessibility("id:tv-check-check-write")!.checked).toBe("true");
  // Uncontrolled defaultCheckedIds seeds leaves and reconciles parents; pressing Read adds Source.
  expect(app.accessibility("id:tv-uncontrolled-check-row-read")!.checked).toBe("mixed");
  expect(app.accessibility("id:tv-uncontrolled-check-row-permissions")!.checked).toBe("mixed");
  await app.press("id:tv-uncontrolled-check-check-read");
  await app.waitFor("text:Log: uncontrolled docs,source,read", { timeout: 3000 });
  expect(app.accessibility("id:tv-uncontrolled-check-row-read")!.checked).toBe("true");
  await app.press("id:tv-uncontrolled-check-check-permissions");
  await app.waitFor("text:Log: uncontrolled docs,source,write,read,permissions", { timeout: 3000 });
  expect(app.accessibility("id:tv-uncontrolled-check-row-permissions")!.checked).toBe("true");
});

test("ToneTreeView recolours with the dark scheme and live toggle", async () => {
  const app = await boot();
  expect(app.viewStyle("id:tv-default-row-runtime")!.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("text:Runtime")!.color).toBe("#09090bff");
  expect(app.spanStyle("text:Engineering")!.color).toBe("#323236ff");
  await app.press("id:toggle-scheme");
  await app.wait(120);
  expect(app.viewStyle("id:tv-default-row-runtime")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("text:Runtime")!.color).toBe("#fafafaff");
  expect(app.spanStyle("text:Engineering")!.color).toBe("#d4d4d8ff");
  await app.press("id:toggle-scheme");
  await app.wait(120);
  expect(app.viewStyle("id:tv-default-row-runtime")!.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("text:Runtime")!.color).toBe("#09090bff");
});
