import { expect, open, test } from "nsh/test";

test("Latin default + CJK feature modules render with their family stacks", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 900, height: 900 });
  await app.waitFor("text:ready", { timeout: 15000 });
  const ready = app.texts("id:ready-detail")[0]!;
  expect(ready).toContain("Inter Variable");
  expect(ready).toContain("MiSans VF");
  expect(ready).toContain("HarmonyOS Sans SC");
  expect(ready).toContain("OPPO Sans 4.0");
  const all = app.texts().join("|");
  expect(all).toContain("MiSans中文排版测试");
  expect(all).toContain("HarmonyOS中文排版测试");
  expect(all).toContain("OPPOSans中文排版测试");
  expect(all).toContain("系统字体中文");
  for (const id of ["misans", "misans-bold", "harmony", "harmony-semibold", "oppo", "oppo-bold", "system", "latin-display", "latin-mono"]) {
    const box = app.layout(`id:${id}`);
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThan(0);
    expect(box!.height).toBeGreaterThan(0);
  }
  expect(app.spanStyle("text:MiSans中文排版测试").fontFamily).toContain("MiSans VF");
  expect(app.spanStyle("text:HarmonyOS中文排版测试").fontFamily).toContain("HarmonyOS Sans SC");
  expect(app.spanStyle("text:OPPOSans中文排版测试").fontFamily).toContain("OPPO Sans 4.0");
  expect(app.spanStyle("text:Inter Latin 400").fontFamily ?? "").toContain("Inter Variable");
  expect(app.texts("id:meta")[0]).toContain("Inter Variable|HarmonyOS Sans SC|\"Inter Variable\", InterVariable, Inter, \"OPPO Sans 4.0\"");
  expect(app.spanStyle("text:鸿蒙半粗").fontWeight).toBe(600);
});

test("system-only feature entry works without bundling CJK assets", async () => {
  const app = await open("./SystemOnly.tsx", { colorScheme: "light", width: 600, height: 300 });
  expect(app.texts().join("")).toContain("系统CJK-only");
  expect(app.spanStyle("text:系统CJK-only").fontFamily).toContain("PingFang SC");
});
