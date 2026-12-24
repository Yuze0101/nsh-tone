import { expect, open, test } from "nsh/test";

test("setTheme changes token() values at runtime", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 800, height: 600 });
  const before = app.texts("id:primary")[0];
  expect(app.texts("id:radius")[0]).toBe("10");
  expect(before).toBe("#0071dfff");
  await app.press("id:toggle");
  await app.waitFor("text:22");
  expect(app.texts("id:radius")[0]).toBe("22");
  expect(app.texts("id:primary")[0]).toBe("#ff0000ff");
  await app.press("id:toggle");
  await app.waitFor("text:10");
  expect(app.texts("id:radius")[0]).toBe("10");
  expect(app.texts("id:primary")[0]).toBe(before);
});

test("dark appearance resolves dark token; composition handler mounts", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 800, height: 600 });
  expect(app.texts("id:scheme")[0]).toBe("dark");
  expect(app.texts("id:composing")[0]).toBe("none");
  expect(app.texts()).toContain("Gradient");
});
