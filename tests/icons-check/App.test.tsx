import { expect, open, test } from "nsh/test";

test("icons render at 12/14/16/20/24 and token sizes, across the Lucide subset", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 900, height: 900 });
  for (const [id, size] of [
    ["icon-12", 12], ["icon-14", 14], ["icon-16", 16], ["icon-20", 20], ["icon-24", 24],
    ["icon-xs", 12], ["icon-sm", 14], ["icon-md", 16], ["icon-lg", 20], ["icon-xl", 24],
    ["abs-16", 16], ["thick", 20], ["sized", 24],
  ] as const) {
    const box = app.layout(`id:${id}`);
    expect(box).not.toBeNull();
    expect(box!.width).toBe(size);
    expect(box!.height).toBe(size);
  }
  const ids = [
    "n-bell","n-trash","n-send","n-search","n-settings","n-refresh","n-check","n-copy","n-cpu",
    "n-sunmoon","n-lock","n-menu","n-heart","n-bookmark","n-folder","n-terminal","n-download",
    "n-upload","n-eye","n-zap","n-shield","n-plus","n-arrow-right","n-layers","n-warning",
    "n-error","n-success","n-close","n-chevron-down","n-chevron-right",
  ];
  for (const id of ids) expect(app.layout(`id:${id}`)).not.toBeNull();
  const named = [
    "named-bell","named-trash","named-send","named-search","named-settings","named-refresh",
    "named-check","named-copy","named-sparkles","named-sunmoon","named-lock","named-menu",
    "named-heart","named-bookmark","named-folder","named-terminal","named-download","named-upload",
    "named-eye","named-zap","named-shield","named-plus","named-arrow-right","named-layers",
  ];
  for (const id of named) expect(app.layout(`id:${id}`)).not.toBeNull();
  expect(app.texts("id:counts")[0]).toBe("62/24/triangle-alert");
  expect(app.texts("id:svg")[0]).toContain("data:image/svg+xml");
});

test("icons re-tint after a theme switch without remounting errors", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 900, height: 900 });
  expect(app.layout("id:named-bell")).not.toBeNull();
  await app.press("id:cycle");
  expect(app.layout("id:thick")).not.toBeNull();
  await app.press("id:cycle");
  expect(app.layout("id:n-heart")).not.toBeNull();
});

test("dark appearance renders icons unchanged in size", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 900, height: 900 });
  expect(app.layout("id:icon-16")).toMatchObject({ width: 16, height: 16 });
  expect(app.layout("id:named-trash")).toMatchObject({ width: 20, height: 20 });
});
