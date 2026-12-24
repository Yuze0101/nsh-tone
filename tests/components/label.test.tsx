import { expect, open, test } from "nsh/test";

test("ToneLabel renders sizes, tones, states and required/optional marks", async () => {
  const app = await open("./entries/label.tsx", { colorScheme: "light", width: 800, height: 700, platform: "linux" });
  await app.waitFor("text:Label fixtures", { timeout: 3000 });

  expect(app.spanStyle("text:Email >> nth=0").color).toBe("#09090bff");
  expect(app.spanStyle("text:Email >> nth=0").fontSize).toBe(13);
  expect(app.spanStyle("text:Email >> nth=0").fontWeight).toBe(500);
  expect(app.shows("text:*")).toBe(true);
  expect(app.spanStyle("text:* >> nth=0").color).toBe("#ce2d32ff");
  expect(app.accessibility("label:Email required")).not.toBeNull();

  // Optional note (default and custom text) and required precedence.
  expect(app.spanStyle("text:Optional").color).toBe("#505056ff");
  expect(app.spanStyle("text:Optional").fontWeight).toBe(400);
  expect(app.accessibility("label:Website Optional")).not.toBeNull();
  expect(app.shows("text:可选")).toBe(true);
  expect(app.accessibility("label:备注 可选")).not.toBeNull();
  expect(app.shows("id:label-optional-required-optional")).toBe(false);
  expect(app.shows("id:label-optional-required-required")).toBe(true);

  // Tones and states.
  expect(app.spanStyle("text:Hint").color).toBe("#505056ff");
  expect(app.spanStyle("text:API key").color).toBe("#bf2328ff");
  expect(app.spanStyle("text:API key").fontWeight).toBe(500);
  expect(app.spanStyle("text:Locked >> nth=0").color).toBe("#a1a1aaff");
  expect(app.spanStyle("text:Locked hint").color).toBe("#a1a1aaff");
  expect(app.spanStyle("text:* >> nth=3").color).toBe("#a1a1aaff");

  // Sizes.
  expect(app.spanStyle("text:Small").fontSize).toBe(12);
  expect(app.spanStyle("text:Small").fontWeight).toBe(500);
  expect(app.spanStyle("text:Large").fontSize).toBe(15);
  expect(app.spanStyle("text:Large").fontWeight).toBe(600);

  // Custom accessibility label, custom content and root style.
  expect(app.accessibility("label:Password (required)")).not.toBeNull();
  expect(app.shows("text:Custom label")).toBe(true);
  expect(app.spanStyle("text:Custom label").fontSize).toBe(18);
  expect(app.layout("id:label-styled")!.x - app.layout("id:root")!.x).toBe(24 + 12);
});

test("ToneLabel recolours ink, marks and optional note when the scheme toggles", async () => {
  const app = await open("./entries/label.tsx", { colorScheme: "light", width: 800, height: 700, platform: "linux" });
  expect(app.spanStyle("text:Email >> nth=0").color).toBe("#09090bff");
  expect(app.spanStyle("text:Hint").color).toBe("#505056ff");
  expect(app.spanStyle("text:API key").color).toBe("#bf2328ff");
  expect(app.spanStyle("text:* >> nth=0").color).toBe("#ce2d32ff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.spanStyle("text:Email >> nth=0").color === "#fafafaff", { timeout: 3000 });
  expect(app.spanStyle("text:Hint").color).toBe("#b4b4baff");
  expect(app.spanStyle("text:API key").color).toBe("#ff9592ff");
  expect(app.spanStyle("text:Locked >> nth=0").color).toBe("#52525bff");
  expect(app.spanStyle("text:* >> nth=0").color).toBe("#cb3c41ff");
  expect(app.spanStyle("text:Optional").color).toBe("#b4b4baff");
});
