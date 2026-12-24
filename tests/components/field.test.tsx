import { expect, open, test } from "nsh/test";

test("ToneField lays out label, control, description and replaces help with an alert error", async () => {
  const app = await open("./entries/field.tsx", { colorScheme: "light", width: 800, height: 900, platform: "linux" });
  await app.waitFor("text:Field fixtures", { timeout: 3000 });

  // Basic labeled field: label above control, description below.
  expect(app.spanStyle("text:Email >> nth=0").color).toBe("#09090bff");
  expect(app.spanStyle("text:Email >> nth=0").fontSize).toBe(13);
  expect(app.spanStyle("text:Email >> nth=0").fontWeight).toBe(500);
  expect(app.spanStyle("text:Receipts and theme updates only").color).toBe("#505056ff");
  expect(app.spanStyle("text:Receipts and theme updates only").fontSize).toBe(12);
  const labelY = app.layout("field-basic-label")!.y;
  const inputY = app.layout("id:field-basic-input")!.y;
  const descY = app.layout("id:field-basic-description")!.y;
  expect(labelY).toBeLessThan(inputY);
  expect(inputY).toBeLessThan(descY);
  expect(app.shows("text:Receipts and theme updates only")).toBe(true);

  // Required star and grouped reader name.
  expect(app.spanStyle("text:* >> nth=0").color).toBe("#ce2d32ff");
  expect(app.accessibility("label:API key required")).not.toBeNull();

  // Error: alert row, danger label ink, description hidden visually.
  const errorBox = app.layout("id:field-error-error")!;
  expect(errorBox).not.toBeNull();
  expect(app.accessibility("role:alert[Enter a valid email]")).not.toBeNull();
  expect(app.spanStyle("text:Enter a valid email").color).toBe("#bf2328ff");
  expect(app.spanStyle("text:Email >> nth=1").color).toBe("#bf2328ff");
  expect(app.shows("text:We never share it")).toBe(false);
  const errInputY = app.layout("id:field-error-input")!.y;
  expect(errorBox.y).toBeGreaterThan(errInputY);

  // error={true} marks the label invalid without an alert line; description stays.
  expect(app.spanStyle("text:Name").color).toBe("#bf2328ff");
  expect(app.shows("id:field-error-true-error")).toBe(false);
  expect(app.shows("id:field-error-true-description")).toBe(true);

  // Optional note (custom text) and disabled label/star.
  expect(app.spanStyle("text:可选").color).toBe("#505056ff");
  expect(app.accessibility("label:Website 可选")).not.toBeNull();
  expect(app.spanStyle("text:Locked").color).toBe("#a1a1aaff");
  expect(app.spanStyle("text:* >> nth=2").color).toBe("#a1a1aaff");

  // Trailing label action sits to the right of the label.
  expect(app.shows("id:field-trailing-link")).toBe(true);
  expect(app.layout("field-trailing-link")!.x).toBeGreaterThan(app.layout("field-trailing-label")!.x);

  // Unlabeled field shows only control and help.
  expect(app.shows("id:field-unlabeled-label-row")).toBe(false);
  expect(app.spanStyle("text:Standalone help").color).toBe("#505056ff");
  expect(app.shows("id:field-unlabeled-input")).toBe(true);
});

test("ToneField recolours label, help and error text with the scheme", async () => {
  const app = await open("./entries/field.tsx", { colorScheme: "light", width: 800, height: 900, platform: "linux" });
  expect(app.spanStyle("text:Email >> nth=0").color).toBe("#09090bff");
  expect(app.spanStyle("text:Receipts and theme updates only").color).toBe("#505056ff");
  expect(app.spanStyle("text:Enter a valid email").color).toBe("#bf2328ff");
  expect(app.spanStyle("text:Locked").color).toBe("#a1a1aaff");
  expect(app.spanStyle("text:* >> nth=0").color).toBe("#ce2d32ff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.spanStyle("text:Email >> nth=0").color === "#fafafaff", { timeout: 3000 });
  expect(app.spanStyle("text:Receipts and theme updates only").color).toBe("#b4b4baff");
  expect(app.spanStyle("text:Enter a valid email").color).toBe("#ff9592ff");
  expect(app.spanStyle("text:Locked").color).toBe("#52525bff");
  expect(app.spanStyle("text:* >> nth=0").color).toBe("#cb3c41ff");
});
