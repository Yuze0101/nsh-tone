import { expect, open, test } from "nsh/test";

// W-17 platform evidence screenshots for the platform-check fixture; run by
// `node scripts/platform-matrix.mjs --shots` (or directly on a real target):
//   nsh test --target linux .shots/PlatformShots.test.tsx
// Graphical targets write PNGs; tui writes the cell grid JSON. The matrix
// script renames `shot.png` / `shot.json` to `<target>.*` in
// docs/screenshots/platform/. Hidden `.shots/` is skipped by test discovery.
test("platform check light shot", async () => {
  const app = await open("../App.tsx", { colorScheme: "light", width: 720, height: 520, locale: "en-US" });
  await app.waitFor("id:pk-platform", { timeout: 5000 });
  await app.wait(250);
  const bytes = await app.screenshot();
  if (bytes[0] === 0x89) await app.screenshot("../../docs/screenshots/platform/shot.png");
  else await app.screenshot("../../docs/screenshots/platform/shot.json");
  expect(bytes.length).toBeGreaterThan(500);
});
