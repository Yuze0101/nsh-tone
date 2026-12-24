import { expect, open, test } from "nsh/test";

test("ToneStatefulButton drives idle → loading → success/error and controlled states", async () => {
  const app = await open("./entries/stateful-button.tsx", { colorScheme: "light", width: 900, height: 600 });
  await app.waitFor("text:StatefulButton fixtures", { timeout: 3000 });

  // Default controlled labels: idle, loading "<label>…", "Done", "Try again".
  expect(app.texts("id:ctl-idle")[0]).toBe("Idle");
  expect(app.texts("id:ctl-loading")[0]).toBe("Load…");
  expect(app.texts("id:ctl-success")[0]).toBe("Done");
  expect(app.texts("id:ctl-error")[0]).toBe("Try again");
  expect(app.accessibility("id:ctl-loading")!.busy).toBe(true);
  expect(app.enabled("id:ctl-loading")).toBe(false);
  expect(app.viewStyle("id:ctl-error")!.backgroundColor).toBe("#ce2d32ff");

  // Async save: loading label + busy + refuses presses, then success + callbacks + reset.
  await app.press("id:state-save");
  await app.waitUntil(() => app.texts("id:state-save")[0] === "Save…", { timeout: 2000 });
  expect(app.accessibility("id:state-save")!.busy).toBe(true);
  expect(app.enabled("id:state-save")).toBe(false);
  expect(app.viewStyle("id:state-save")!.opacity ?? 1).toBe(1);
  let loadingCode = "";
  try {
    await app.press("id:state-save");
  } catch (e) {
    loadingCode = String((e as { code?: string }).code ?? e);
  }
  expect(loadingCode).toBe("ERR_NSH_TEST_DISABLED");
  await app.waitUntil(() => app.texts("id:state-save")[0] === "Saved", { timeout: 2500 });
  expect(app.accessibility("id:state-save")!.label).toBe("Saved");
  expect(app.texts("id:events")[0]).toBe("press:save|state:loading|state:success|success:saved");
  await app.waitUntil(() => app.texts("id:state-save")[0] === "Save", { timeout: 2000 });
  expect(app.texts("id:events")[0]).toBe("press:save|state:loading|state:success|success:saved|state:idle");

  // Sync action returning undefined stays idle and just fires onPress.
  await app.press("id:state-sync");
  await app.waitFor("text:sync:1", { timeout: 2000 });
  expect(app.texts("id:state-sync")[0]).toBe("Sync");
  expect(app.texts("id:events")[0]).toContain("press:sync");
  expect(app.texts("id:events")[0]).not.toContain("sync:loading");

  // Synchronous throw goes straight to error and resets.
  await app.press("id:state-throw");
  await app.waitUntil(() => app.texts("id:state-throw")[0] === "Sync failed", { timeout: 2000 });
  expect(app.texts("id:events")[0]).toContain("throw:error|error:sync-boom");
  await app.waitUntil(() => app.texts("id:state-throw")[0] === "Throw sync", { timeout: 2000 });

  // Rejected promise: error label, onError reason, reset via duration.
  await app.press("id:state-reject");
  await app.waitUntil(() => app.texts("id:state-reject")[0] === "Request failed", { timeout: 2000 });
  expect(app.texts("id:events")[0]).toContain("reject:error|reject-error:rejected");
  await app.waitUntil(() => app.texts("id:state-reject")[0] === "Reject", { timeout: 2000 });

  // Custom labels/icons/variants: publish fails with destructive error variant.
  await app.press("id:state-publish");
  await app.waitUntil(() => app.texts("id:state-publish")[0] === "Publishing…", { timeout: 2000 });
  expect(app.accessibility("id:state-publish")!.busy).toBe(true);
  await app.waitUntil(() => app.texts("id:state-publish")[0] === "Publish failed", { timeout: 2500 });
  expect(app.viewStyle("id:state-publish")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.texts("id:events")[0]).toContain("pub:error|pub-error:publish-failed");
  await app.waitUntil(() => app.texts("id:state-publish")[0] === "Publish", { timeout: 2000 });
  expect(app.viewStyle("id:state-publish")!.backgroundColor).toBe("#09090bff");

  // Success variant override (secondary) after resolve.
  await app.press("id:state-publish-ok");
  await app.waitUntil(() => app.texts("id:state-publish-ok")[0] === "Uploading…", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:state-publish-ok")[0] === "Uploaded", { timeout: 2500 });
  expect(app.viewStyle("id:state-publish-ok")!.backgroundColor).toBe("#ffffffff");
  expect(app.texts("id:events")[0]).toContain("up:success|up-success:uploaded");
  await app.waitUntil(() => app.texts("id:state-publish-ok")[0] === "Upload", { timeout: 2000 });

  // Controlled live state: parent drives labels/variants; presses pass through except loading.
  expect(app.texts("id:ctl-live")[0]).toBe("Controlled");
  await app.press("id:ctl-set-loading");
  await app.waitFor("text:Controlled loading", { timeout: 2000 });
  expect(app.enabled("id:ctl-live")).toBe(false);
  let ctlCode = "";
  try {
    await app.press("id:ctl-live");
  } catch (e) {
    ctlCode = String((e as { code?: string }).code ?? e);
  }
  expect(ctlCode).toBe("ERR_NSH_TEST_DISABLED");
  await app.press("id:ctl-set-error");
  await app.waitFor("text:Controlled error", { timeout: 2000 });
  expect(app.viewStyle("id:ctl-live")!.backgroundColor).toBe("#ce2d32ff");
  await app.press("id:ctl-live");
  await app.waitUntil(() => app.texts("id:events")[0].includes("press:ctl"), { timeout: 2000 });
  expect(app.texts("id:ctl-live")[0]).toBe("Controlled error");
  await app.press("id:ctl-set-success");
  await app.waitFor("text:Controlled done", { timeout: 2000 });
  expect(app.viewStyle("id:ctl-live")!.backgroundColor).toBe("#ffffffff");
  await app.press("id:ctl-set-idle");
  await app.waitFor("text:Controlled", { timeout: 2000 });

  // Disabled refuses presses without invoking the action.
  expect(app.enabled("id:state-disabled")).toBe(false);
  let disabledCode = "";
  try {
    await app.press("id:state-disabled");
  } catch (e) {
    disabledCode = String((e as { code?: string }).code ?? e);
  }
  expect(disabledCode).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:events")[0]).not.toContain("press:disabled");
});

test("ToneStatefulButton states follow dark tokens", async () => {
  const app = await open("./entries/stateful-button.tsx", { colorScheme: "dark", width: 900, height: 600 });
  await app.waitFor("text:StatefulButton fixtures", { timeout: 3000 });
  expect(app.viewStyle("id:state-save")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:state-sync")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:ctl-error")!.backgroundColor).toBe("#c6292eff");
  expect(app.viewStyle("id:ctl-success")!.backgroundColor).toBe("#171719ff");
  expect(app.spanStyle("text:Throw sync").color).toBe("#fafafaff");
});
