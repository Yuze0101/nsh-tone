import { expect, open, test } from "nsh/test";

test("ToneForm, ToneFieldset and ToneFormField structure, styles, errors and disabled fieldset", async () => {
  const app = await open("./entries/form.tsx", { colorScheme: "light", width: 900, height: 1600, platform: "linux" });
  const texts = app.texts().join("|");
  for (const s of [
    "Project",
    "Manage core settings",
    "Project name",
    "3+ chars",
    "At least 3 characters",
    "Alert email",
    "Used for build alerts",
    "Submit",
    "Cancel",
    "API key is required",
    "Bio",
    "Too short",
    "Slug",
    "Override error",
    "Ignored",
    "Workspace",
    "Card surface",
    "Locked",
    "Locked action",
    "Handle",
    "Public handle",
    "Touch",
    "Object error",
  ]) {
    expect(texts).toContain(s);
  }
  expect(app.shows("text:Slug taken")).toBe(false);
  expect(app.shows("text:Should be suppressed")).toBe(false);
  expect(app.count("role:alert")).toBe(4);
  expect(app.shows("id:field-ignored-error")).toBe(false);
  expect(app.shows("id:adapter-field-error")).toBe(false);

  // ToneForm: 420-wide column, named group; 16pt gap before the fieldset and buttons.
  expect(app.layout("id:form-basic")).toMatchObject({ x: 20, y: 20, width: 420, height: 289 });
  expect(app.accessibility("id:form-basic")!.role).toBe("group");
  expect(app.accessibility("id:form-basic")!.label).toBe("Project form");

  // Plain fieldset: legend 15/600 heading tracking, muted description 6pt under it, fields stacked.
  const profile = app.layout("id:form-profile")!;
  expect(profile).toMatchObject({ x: 20, y: 20, width: 420, height: 245 });
  expect(app.viewStyle("id:form-profile")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:form-profile")!.borderWidths).toBeUndefined();
  expect(app.layout("id:form-profile-legend")).toMatchObject({ x: 20, y: 20, width: 420, height: 24 });
  const legend = app.spanStyle("id:form-profile-legend >> text:Project >> nth=0")!;
  expect(legend.color).toBe("#09090bff");
  expect(legend.fontSize).toBe(15);
  expect(legend.fontWeight).toBe(600);
  expect(legend.lineHeight).toBeCloseTo(24.3, 1);
  expect(legend.letterSpacing).toBeCloseTo(-0.225, 2);
  expect(app.layout("id:form-profile-description")).toMatchObject({ x: 20, y: 50, width: 420, height: 21 });
  const desc = app.spanStyle("text:Manage core settings")!;
  expect(desc.color).toBe("#505056ff");
  expect(desc.fontSize).toBe(13);
  expect(desc.fontWeight).toBe(400);
  expect(desc.lineHeight).toBeCloseTo(21.13, 1);

  // ToneField inside the form: label row with hint, input inherits the form error once.
  expect(app.layout("id:field-name")).toMatchObject({ x: 20, y: 83, width: 420, height: 86 });
  expect(app.layout("id:field-name-label")).toMatchObject({ x: 20, y: 83, width: 96, height: 16 });
  expect(app.layout("id:field-name-hint")).toMatchObject({ x: 382, y: 83, width: 58, height: 18 });
  expect(app.spanStyle("text:3+ chars")!.color).toBe("#505056ff");
  expect(app.spanStyle("text:3+ chars")!.fontSize).toBe(13);
  expect(app.layout("id:input-name")).toMatchObject({ x: 20, y: 107, width: 420, height: 36 });
  const nameInput = app.viewStyle("id:input-name")!;
  expect(nameInput.backgroundColor).toBe("#ffffffff");
  expect(nameInput.borderColors?.[0]).toBe("#ce2d32ff");
  expect(nameInput.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(nameInput.borderWidths).toEqual([1, 1, 1, 1]);
  expect(nameInput.boxShadow).toEqual([{ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06", inset: false }]);
  expect(app.accessibility("id:input-name")!.label).toBe("Project name");
  expect(app.accessibility("id:input-name")!.description).toBe("At least 3 characters");
  expect(app.layout("id:field-name-error")).toMatchObject({ x: 20, y: 149, width: 420, height: 20 });
  expect(app.accessibility("id:field-name-error")!.role).toBe("alert");
  expect(app.accessibility("id:field-name-error")!.name).toBe("At least 3 characters");
  const errSpan = app.spanStyle("text:At least 3 characters")!;
  expect(errSpan.color).toBe("#bf2328ff");
  expect(errSpan.fontSize).toBe(12);
  expect(errSpan.lineHeight).toBeCloseTo(19.8, 1);
  expect(app.spanStyle("text:Project name")!.color).toBe("#bf2328ff");
  expect(app.layout("id:field-email")).toMatchObject({ x: 20, y: 181, width: 420, height: 84 });
  expect(app.layout("id:btn-submit")).toMatchObject({ x: 20, y: 281, width: 69, height: 28 });
  expect(app.layout("id:btn-cancel")).toMatchObject({ x: 97, y: 281, width: 69, height: 28 });
  expect(app.accessibility("id:btn-submit")!.label).toBe("Submit");
  expect(app.accessibility("id:btn-cancel")!.label).toBe("Cancel");

  // Error propagation: bare input error, textarea array error (first), explicit override, error={false} suppression.
  expect(app.accessibility("role:alert[API key is required]")).not.toBeNull();
  expect(app.accessibility("id:input-apikey")!.description).toBe("API key is required");
  expect(app.viewStyle("id:input-apikey")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.accessibility("id:field-bio-error")!.name).toBe("Too short");
  expect(app.texts().filter((t) => t === "Too short").length).toBe(1);
  expect(app.accessibility("id:input-bio")!.description).toBe("Too short");
  expect(app.viewStyle("id:input-bio")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.accessibility("id:field-slug-error")!.name).toBe("Override error");
  expect(app.accessibility("id:input-slug")!.description).toBe("Override error");
  expect(app.texts().filter((t) => t === "Override error").length).toBe(1);
  expect(app.viewStyle("id:input-ignored")!.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.shows("id:field-ignored-error")).toBe(false);

  // Card fieldset: surface fill, 1pt border, 16pt radius and padding; legend/description/body stack.
  const card = app.layout("id:form-card")!;
  expect(card).toMatchObject({ x: 460, width: 420, height: 181 });
  const cardStyle = app.viewStyle("id:form-card")!;
  expect(cardStyle.backgroundColor).toBe("#ffffffff");
  expect(cardStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(cardStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(cardStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(app.accessibility("id:form-card")!.role).toBe("group");
  expect(app.accessibility("id:form-card")!.label).toBe("Workspace");
  expect(app.layout("id:form-card-legend")).toMatchObject({ x: card.x + 17, y: card.y + 17, width: 386, height: 24 });
  const cardLegend = app.spanStyle("id:form-card-legend >> text:Workspace >> nth=0")!;
  expect(cardLegend.color).toBe("#09090bff");
  expect(cardLegend.fontSize).toBe(15);
  expect(cardLegend.fontWeight).toBe(600);
  const cardDesc = app.layout("id:form-card-description")!;
  expect(cardDesc).toMatchObject({ x: card.x + 17, width: 386, height: 21 });
  expect(cardDesc.y).toBe(card.y + 17 + 24 + 6);
  expect(app.spanStyle("id:form-card-description >> text:Card surface >> nth=0")!.color).toBe("#505056ff");
  expect(app.layout("id:form-card-body")).toMatchObject({ x: card.x + 17, width: 386, height: 84 });
  expect(app.layout("id:form-card-body")!.y).toBe(cardDesc.y + 21 + 12);

  // Disabled fieldset: 45% opacity, group disabled, inner field/input/button disabled.
  const off = app.viewStyle("id:form-off")!;
  expect(off.opacity).toBeCloseTo(0.45, 2);
  expect(app.accessibility("id:form-off")!.role).toBe("group");
  expect(app.accessibility("id:form-off")!.label).toBe("Locked");
  expect(app.accessibility("id:form-off")!.disabled).toBe(true);
  expect(app.enabled("id:input-locked")).toBe(false);
  expect(app.enabled("id:btn-locked")).toBe(false);
  await expect(() => app.press("id:btn-locked")).rejects.toThrow(/disabled/);
  expect(app.texts("id:form-off-mirror")[0]).toBe("locked 0");
});

test("ToneForm submit lifecycle: raw onSubmit, valid onFormSubmit values, Enter, explicit values and preventDefault", async () => {
  const app = await open("./entries/form.tsx", { colorScheme: "light", width: 900, height: 1600, platform: "linux" });
  const mirror = () => app.texts("id:form-basic-mirror")[0];

  // Initial errors block onFormSubmit but not the raw onSubmit; Cancel never submits.
  expect(mirror()).toBe("values none · submits 0 · raw 0 · cancel 0 · none · prevented no");
  await app.press("id:btn-submit");
  await app.waitUntil(() => mirror() === "values none · submits 0 · raw 1 · cancel 0 · none · prevented no");
  expect(app.shows("id:field-name-error")).toBe(true);
  await app.press("id:btn-cancel");
  await app.waitUntil(() => mirror() === "values none · submits 0 · raw 1 · cancel 1 · none · prevented no");
  expect(app.shows("id:field-name-error")).toBe(true);

  // Fixing the field clears its error; submit now passes registered values to onFormSubmit.
  await app.clear("id:input-name");
  await app.type("id:input-name", "alpha");
  await app.waitUntil(() => app.value("id:input-name") === "alpha");
  await app.waitUntil(() => !app.shows("id:field-name-error"));
  expect(app.count("role:alert")).toBe(3);
  await app.press("id:btn-submit");
  await app.waitUntil(
    () => mirror() === "values name=alpha;email=ops@acme.dev · submits 1 · raw 2 · cancel 1 · saved alpha|ops@acme.dev · prevented no"
  );
  expect(app.shows("id:field-name-error")).toBe(false);

  // A handler-side error: onFormSubmit runs, sets errors.email, and the field shows it.
  await app.clear("id:input-email");
  await app.type("id:input-email", "bad");
  await app.waitUntil(() => app.value("id:input-email") === "bad");
  await app.press("id:btn-submit");
  await app.waitUntil(() => app.accessibility("id:field-email-error")?.name === "Enter a valid email");
  expect(mirror()).toBe("values name=alpha;email=ops@acme.dev · submits 1 · raw 3 · cancel 1 · saved alpha|ops@acme.dev · prevented no");
  expect(app.viewStyle("id:input-email")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.count("role:alert")).toBe(4);

  // Typing a valid email clears it; Enter in the input submits the form.
  await app.clear("id:input-email");
  await app.type("id:input-email", "ops@tone.dev");
  await app.waitUntil(() => !app.shows("id:field-email-error"));
  await app.submit("id:input-email");
  await app.waitUntil(
    () => mirror() === "values name=alpha;email=ops@tone.dev · submits 2 · raw 4 · cancel 1 · saved alpha|ops@tone.dev · prevented no"
  );

  // Explicit `values` merges over registered controls; preventDefault stops onFormSubmit.
  const preventMirror = () => app.texts("id:form-prevent-mirror")[0];
  expect(preventMirror()).toBe("prevent off · submits 0 · raw 0 · log start · values none");
  await app.press("id:btn-prevent-submit");
  await app.waitUntil(
    () => preventMirror() === 'prevent off · submits 1 · raw 1 · log start | raw:false · values {"note":"hello","extra":"extra-value"}'
  );
  await app.press("id:btn-toggle-prevent");
  await app.waitUntil(() => app.accessibility("id:btn-toggle-prevent")!.label === "Prevent: on");
  await app.press("id:btn-prevent-submit");
  await app.waitUntil(
    () => preventMirror() === 'prevent on · submits 1 · raw 2 · log start | raw:false | prevented:true · values {"note":"hello","extra":"extra-value"}'
  );
  // Editing a registered control changes the collected value on the next submit.
  await app.press("id:btn-toggle-prevent");
  await app.clear("id:input-note");
  await app.type("id:input-note", "hi");
  await app.waitUntil(() => app.value("id:input-note") === "hi");
  await app.press("id:btn-prevent-submit");
  await app.waitUntil(
    () => preventMirror() === 'prevent off · submits 2 · raw 3 · log start | raw:false | prevented:true | raw:false · values {"note":"hi","extra":"extra-value"}'
  );
});

test("ToneForm blocks submission on errors and collects input, textarea and adapter values", async () => {
  const app = await open("./entries/form.tsx", { colorScheme: "light", width: 900, height: 1600, platform: "linux" });
  const extraMirror = () => app.texts("id:form-extra-mirror")[0];
  expect(extraMirror()).toBe("extra 0 raw 0 values none · ws tone-ui");

  // Errors block onFormSubmit while still firing raw onSubmit.
  await app.press("id:btn-extra-submit");
  await app.waitUntil(() => extraMirror() === "extra 0 raw 1 values none · ws tone-ui");
  expect(app.accessibility("role:alert[API key is required]")).not.toBeNull();
  expect(app.accessibility("id:field-bio-error")!.name).toBe("Too short");

  // Clearing the errors map and the explicit override makes the form valid.
  await app.press("id:btn-clear-extra");
  await app.waitUntil(() => app.shows("id:field-slug-error") === false);
  await app.waitUntil(() => app.shows("id:field-bio-error") === false);
  await app.waitUntil(() => app.shows("id:field-ignored-error") === false);
  expect(app.count("role:alert")).toBe(1);
  expect(app.viewStyle("id:input-slug")!.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.viewStyle("id:input-apikey")!.borderColors?.[0]).toBe("#8c8c91ff");
  await app.press("id:btn-extra-submit");
  await app.waitUntil(
    () => extraMirror() === "extra 1 raw 2 values apiKey=sk_test;bio=hi;slug=taken;ignored=ok;ws=tone-ui · ws tone-ui"
  );
  expect(extraMirror()).toBe("extra 1 raw 2 values apiKey=sk_test;bio=hi;slug=taken;ignored=ok;ws=tone-ui · ws tone-ui");

  // ToneFormField adapter: errors stay hidden until touched; string and object messages extract.
  expect(app.accessibility("id:input-handle")!.label).toBe("Handle");
  expect(app.shows("text:Handle")).toBe(true);
  expect(app.shows("text:Public handle")).toBe(true);
  await app.press("id:btn-toggle-touched");
  await app.waitUntil(() => app.accessibility("id:adapter-field-error")?.name === "Too short");
  expect(app.shows("text:Public handle")).toBe(false);
  expect(app.viewStyle("id:input-handle")!.borderColors?.[0]).toBe("#ce2d32ff");
  await app.press("id:btn-object-error");
  await app.waitUntil(() => app.accessibility("id:adapter-field-error")?.name === "Object issue");
  expect(app.texts().filter((t) => t === "Object issue").length).toBe(1);
});

test("ToneForm and ToneFieldset dark tokens", async () => {
  const app = await open("./entries/form.tsx", { colorScheme: "dark", width: 900, height: 1600, platform: "linux" });
  const card = app.viewStyle("id:form-card")!;
  expect(card.backgroundColor).toBe("#171719ff");
  expect(card.borderColors?.[0]).toBe("#262629ff");
  expect(card.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.viewStyle("id:form-off")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.spanStyle("id:form-profile-legend >> text:Project >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("text:Manage core settings")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("text:3+ chars")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("text:At least 3 characters")!.color).toBe("#ff9592ff");
  expect(app.spanStyle("text:Project name")!.color).toBe("#ff9592ff");
  const nameInput = app.viewStyle("id:input-name")!;
  expect(nameInput.backgroundColor).toBe("#121213ff");
  expect(nameInput.borderColors?.[0]).toBe("#cb3c41ff");
  expect(nameInput.boxShadow).toEqual([{ x: 0, y: 1, blur: 1.5, spread: 0, color: "#0000003d", inset: true }]);
});
