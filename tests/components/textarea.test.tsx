import { expect, open, test } from "nsh/test";

test("ToneTextarea well, counter states, sizes, error and ghost in light", async () => {
  const app = await open("./entries/textarea.tsx", { colorScheme: "light", width: 900, height: 2200 });
  const texts = app.texts().join("|");
  for (const s of ["Bio", "Markdown supported", "17 / 120", "Feedback *", "Too short", "10 / 10", "9 / 10", "3 / 10", "Ghost", "Locked"]) {
    expect(texts).toContain(s);
  }
  const bio = app.viewStyle("id:ta-bio")!;
  expect(bio).not.toBeNull();
  expect(bio.backgroundColor).toBe("#ffffffff");
  expect(bio.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.value("id:ta-bio")).toBe("Line one\nLine two");
  expect(app.viewStyle("id:ta-invalid")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:ta-ghost")!.backgroundColor).toBeUndefined();
  expect(app.enabled("id:ta-disabled")).toBe(false);
  // Counter colours: danger at limit, warning near, muted under.
  expect(app.spanStyle("text:10 / 10").color).toBe("#bf2328ff");
  expect(app.spanStyle("text:9 / 10").color).toBe("#8a4f00ff");
  expect(app.spanStyle("text:3 / 10").color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:10 / 10").fontWeight).toBe(500);
  // Minimum heights sm/md/lg = 68/84/108.
  for (const [id, h] of [["ta-sm", 68], ["ta-md", 84], ["ta-lg", 108]] as const) {
    const box = app.layout(`id:${id}`);
    expect(box).not.toBeNull();
    expect(box!.height).toBe(h);
  }
});

test("ToneTextarea typing updates value and counter; auto-grow grows then clamps", async () => {
  const app = await open("./entries/textarea.tsx", { colorScheme: "light", width: 900, height: 2200 });
  await app.type("id:ta-bio", "!");
  expect(app.value("id:ta-bio")).toBe("Line one\nLine two!");
  await app.waitFor("text:BioLen 18", { timeout: 3000 });
  expect(app.texts("id:ta-bio-count")[0]).toBe("18 / 120");

  const before = app.layout("id:ta-grow")!.height;
  await app.type("id:ta-grow", "\n\n\n\n\n\n\n\n\n\n");
  await app.waitFor("text:BioLen 18", { timeout: 1000 }).catch(() => {});
  const after = app.layout("id:ta-grow")!.height;
  expect(before).toBe(60);
  expect(after).toBe(160);
});

test("ToneTextarea IME composition flow and submit", async () => {
  const app = await open("./entries/textarea.tsx", { colorScheme: "light", width: 900, height: 2200 });
  await app.compose("id:ta-ime", "teng");
  await app.waitFor("text:Compose true:teng · Submit 0", { timeout: 3000 });
  await app.compose("id:ta-ime", "");
  await app.waitFor("text:Compose false: · Submit 0", { timeout: 3000 });
  await app.submit("id:ta-ime");
  await app.waitFor("text:Compose false: · Submit 1", { timeout: 3000 });
  expect(app.texts("id:ime-state")[0]).toBe("Compose false: · Submit 1");
});

test("ToneTextarea follows dark scheme", async () => {
  const app = await open("./entries/textarea.tsx", { colorScheme: "light", width: 900, height: 2200 });
  expect(app.viewStyle("id:ta-bio")!.backgroundColor).toBe("#ffffffff");
  await app.press("id:toggle-scheme");
  expect(app.viewStyle("id:ta-bio")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:ta-bio")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.spanStyle("text:17 / 120").color).toBe("#b4b4baff");
});
