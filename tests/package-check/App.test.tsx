import { expect, open, test } from "nsh/test";

test("every package subpath resolves and main exports work together", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 700, height: 520, platform: "linux" });
  await app.waitFor("text:Package check", { timeout: 3000 });
  expect(app.texts("id:pkg-title")[0]).toBe("Package check");
  expect(app.texts("id:pkg-state")[0]).toBe("idle");
  await app.press("id:pkg-button");
  await app.waitUntil(() => app.texts("id:pkg-state")[0] === "pressed", { timeout: 2000 });
  expect(app.shows("id:pkg-icon")).toBe(true);
  expect(app.texts("id:pkg-icon-sizes")[0]).toBe("12/14/16/20/24");
  expect(app.texts("id:pkg-icons")[0]).toBe("72");
  expect(app.texts("id:pkg-reserved")[0]).toBe("0,function,function,true,function,true");
  expect(app.texts("id:pkg-genui")[0]).toBe("59,8,destructive,true,function,registry,59,ext,function-8-slack,a2ui,agui,openui");
  expect(app.texts("id:pkg-behaviors")[0]).toBe("function-function-function-function-4");
  expect(app.texts("id:pkg-fonts")[0]).toBe("misans,harmony,oppo,system|4|3");
  expect(app.texts("id:pkg-token")[0]).toBe("#ffffffff");
});
