import { expect, open, test } from "nsh/test";

function stateOf(app: { texts: (selector: string) => string[] }): Record<string, any> {
  return JSON.parse(app.texts("id:genui-state")[0]!) as Record<string, any>;
}

test("GenUI core renderer shows catalog components and initial state", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2400, platform: "linux" });
  await app.waitFor("text:GenUI Core Showcase", { timeout: 3000 });
  expect(app.texts("id:genui-violations")[0]).toBe("");
  expect(app.texts("id:genui-log")[0]).toBe("");
  const texts = app.texts().join("|");
  for (const expected of [
    "GenUI Core Showcase",
    "Account",
    "Manage your profile",
    "Rendered by ToneSpecRenderer.",
    "Beta",
    "Notify",
    "Submit",
    "Delete",
    "Toggle notify",
    "Contact",
    "Email",
    "Notes",
    "Choice",
    "Alpha",
    "List",
    "Grid",
    "Volume",
    "Volume level",
    "Quota",
    "Heads up",
    "Read me",
    "Note",
    "Notice",
    "Banner text",
    "Details",
    "Stable",
    "Sections",
    "or",
    "⌘ K",
    "Home",
    "Projects",
    "Core",
    "Item One #0",
    "Item Two #1",
    "Item Three #2",
  ]) {
    expect(texts).toContain(expected);
  }
  // Tabs slot routing: overview panel shows, details hidden.
  expect(texts).toContain("Overview panel from slot");
  expect(app.shows("text:Details panel from slot")).toBe(false);
  // Collapsible + callout share the bound `/open` = false state.
  expect(app.shows("text:Hidden detail content")).toBe(false);
  expect(app.shows("text:A callout body")).toBe(false);
  expect(stateOf(app).open).toBe(false);
  expect(app.accessibility("id:genui-avatar")!.label).toBe("Ada Lovelace, Online");
});

test("GenUI inputs bind state, form validation gates submit and actions dispatch", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2400, platform: "linux" });
  await app.waitFor("text:GenUI Core Showcase", { timeout: 3000 });

  // Invalid email: submitting blocks at the form gate and surfaces the field error.
  await app.type("id:genui-email-input", "bad");
  await app.waitUntil(() => app.texts("id:genui-state")[0]!.includes('"email":"bad"'), { timeout: 3000 });
  await app.press("id:genui-submit-button");
  await app.waitUntil(() => app.texts("id:genui-violations")[0]!.includes("FORM_VALIDATION_FAILED"), { timeout: 3000 });
  expect(app.texts("id:genui-log")[0]).toBe("");
  await app.waitFor("text:Please enter a valid email address.", { timeout: 3000 });

  // Fix the email: error clears on change, submit passes and gets the payload.
  await app.type("id:genui-email-input", "@example.com");
  await app.waitUntil(() => app.texts("id:genui-state")[0]!.includes('"email":"bad@example.com"'), { timeout: 3000 });
  await app.press("id:genui-submit-button");
  await app.waitUntil(() => app.texts("id:genui-log")[0]!.includes("submit:profile:bad@example.com"), { timeout: 3000 });
  expect(app.shows("text:Please enter a valid email address.")).toBe(false);

  // Notify action resolves the template param from live state.
  await app.press("id:genui-notify-button");
  await app.waitUntil(() => app.texts("id:genui-log")[0]!.includes("notify:hello bad@example.com"), { timeout: 3000 });

  // Clearable input clears both state and renders the clear event path.
  await app.press("id:genui-email-input-clear");
  await app.waitUntil(() => app.texts("id:genui-state")[0]!.includes('"email":""'), { timeout: 3000 });

  // Builtin toggleState updates bound Switch.
  await app.press("id:genui-toggle-button");
  await app.waitUntil(() => stateOf(app).notify === true, { timeout: 3000 });

  // Segmented control binds its selected value.
  await app.press("id:genui-seg-control-item-grid");
  await app.waitUntil(() => stateOf(app).seg === "grid", { timeout: 3000 });
});

test("GenUI destructive actions fail closed on approval denial and run once approved", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2400, platform: "linux" });
  await app.waitFor("text:GenUI Core Showcase", { timeout: 3000 });

  await app.press("id:genui-delete-button");
  await app.waitUntil(() => app.texts("id:approvals")[0] === "Approvals: 1", { timeout: 3000 });
  await app.waitUntil(() => app.texts("id:genui-violations")[0]!.includes("APPROVAL_REJECTED"), { timeout: 3000 });
  expect(app.texts("id:genui-log")[0]).not.toContain("delete:");

  // Toggle approval then retry: handler runs with validated params.
  await app.press("id:toggle-approve");
  await app.waitFor("text:Approval: approve", { timeout: 3000 });
  await app.press("id:genui-delete-button");
  await app.waitUntil(() => app.texts("id:genui-log")[0]!.includes("delete:deployment:dep-1"), { timeout: 3000 });
  expect(app.texts("id:approvals")[0]).toBe("Approvals: 2");
});

test("GenUI tabs, accordion, collapsible, callout, dismissible alerts and breadcrumb dispatch events", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2400, platform: "linux" });
  await app.waitFor("text:GenUI Core Showcase", { timeout: 3000 });

  // Tabs slot children route into the active panel.
  await app.press("id:genui-tabs-tab-details");
  await app.waitFor("text:Details panel from slot", { timeout: 3000 });
  expect(app.shows("text:Overview panel from slot")).toBe(false);
  await app.waitUntil(() => stateOf(app).tab === "details", { timeout: 3000 });

  // Accordion sections open one at a time and update the bound state.
  await app.press("id:genui-accordion-trigger-s1");
  await app.waitFor("text:First section body", { timeout: 3000 });
  await app.waitUntil(() => JSON.stringify(stateOf(app).openSections) === '["s1"]', { timeout: 3000 });
  await app.press("id:genui-accordion-trigger-s2");
  await app.waitFor("text:Second section body", { timeout: 3000 });
  await app.waitUntil(() => JSON.stringify(stateOf(app).openSections) === '["s2"]', { timeout: 3000 });
  await app.waitUntil(() => !app.shows("text:First section body"), { timeout: 3000 });

  // Collapsible + callout share /open: opening reveals both bodies.
  await app.press("id:genui-details-trigger");
  await app.waitFor("text:Hidden detail content", { timeout: 3000 });
  await app.waitFor("text:A callout body", { timeout: 3000 });
  expect(stateOf(app).open).toBe(true);
  await app.press("id:genui-details-trigger");
  await app.waitUntil(() => stateOf(app).open === false, { timeout: 3000 });
  expect(app.shows("text:Hidden detail content")).toBe(false);

  // Dismissible alert and banner emit dismiss -> catalog notify action.
  await app.press("id:genui-info-alert-dismiss");
  await app.waitUntil(() => app.texts("id:genui-log")[0]!.includes("notify:alert-dismissed"), { timeout: 3000 });
  await app.press("id:genui-warn-banner-dismiss");
  await app.waitUntil(() => app.texts("id:genui-log")[0]!.includes("notify:banner-dismissed"), { timeout: 3000 });

  // Breadcrumb crumb press emits navigate -> catalog navigate action.
  await app.press("text:Projects");
  await app.waitUntil(() => app.texts("id:genui-log")[0]!.includes("navigate:/projects"), { timeout: 3000 });
});

test("GenUI runtime patches stream into the rendered tree and reactive spec prop updates", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2400, platform: "linux" });
  await app.waitFor("text:GenUI Core Showcase", { timeout: 3000 });
  expect(app.shows("text:Streamed note")).toBe(false);

  // RFC 6902 patches applied through the live runtime appear in place.
  await app.press("id:stream-note-button");
  await app.waitFor("text:Streamed note", { timeout: 3000 });
  expect(app.texts("id:genui-violations")[0]).toBe("");

  // Reactive spec prop: replacing the spec updates the rendered heading.
  await app.press("id:swap-spec-button");
  await app.waitFor("text:Updated heading", { timeout: 3000 });
  expect(app.shows("text:GenUI Core Showcase")).toBe(false);
  expect(app.texts("id:genui-violations")[0]).toBe("");
});
