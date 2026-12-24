import { expect, open, test } from "nsh/test";

test("generated theme resolves built-in, raw and scale tokens", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 800, height: 900 });
  expect(app.texts("id:token-bg")[0]).toBe("#ffffffff");
  expect(app.texts("id:token-radius")[0]).toBe("10");
  expect(app.texts("id:token-control-h")[0]).toBe("36");
  expect(app.texts("id:token-radius-md")[0]).toBe("10");
  expect(app.texts("id:token-success")[0]).toBe("#1a7e64ff");
  expect(app.texts("id:token-font")[0]).toContain("Tone CJK Sans");
  expect(app.texts("id:token-font")[0]).toContain("sans-serif");
  expect(app.texts("id:card-fg")[0]).toBe("Card title");
  expect(app.texts("id:muted")[0]).toBe("Muted copy");
});

test("dark appearance resolves the dark palette", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 800, height: 900 });
  expect(app.texts("id:token-bg")[0]).toBe("#0a0a0bff");
  expect(app.texts("id:token-success")[0]).toBe("#17785eff");
});
