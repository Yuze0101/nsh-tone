import { expect, open, test } from "nsh/test";

test("gallery light screenshot", async () => {
  const app = await open("../App.tsx", { colorScheme: "light", width: 1100, height: 1500 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  const png = await app.screenshot("docs/screenshots/gallery/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("gallery dark screenshot", async () => {
  const app = await open("../App.tsx", { colorScheme: "dark", width: 1100, height: 1500 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  const png = await app.screenshot("docs/screenshots/gallery/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});
