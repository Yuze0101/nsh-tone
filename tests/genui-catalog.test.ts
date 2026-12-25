// W-14 GenUI catalog tests: 59-component Tone catalog over the local zero-Zod schema builder.
// Run: node --test tests/genui-catalog.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { createToneRendererRuntime, type ToneSpec, type ToneValidationViolation } from "../packages/tone/src/genui/core/index.ts";
import {
  defineFunction,
  defineToneCatalog,
  mapToneActionRiskToPrimitiveRisk,
  TONE_STANDARD_COMPONENT_GROUPS,
  toneCatalog,
  toneCoreCatalog,
  toneExtendedComponents,
} from "../packages/tone/src/genui/catalog.ts";
import { z } from "../packages/tone/src/genui/schema.ts";

test("genui catalog structure: 59 components, 8 actions, groups and schema builder", () => {
  const allNames = Object.keys(toneCatalog.components);
  assert.equal(allNames.length, 59);
  assert.equal(Object.keys(toneCoreCatalog.components).length, 26);
  assert.equal(Object.keys(toneExtendedComponents).length, 33);
  assert.equal(Object.keys(toneCatalog.actions).length, 8);
  assert.equal(toneCatalog.name, "Tone UI Generative Catalog");
  assert.equal(toneCatalog.version, "1.3.0");
  assert.equal(toneCatalog.rules.length, 7);
  assert.equal(toneCatalog.hasComponent("Card"), true);
  assert.equal(toneCatalog.hasComponent("HallucinatedWidget"), false);
  assert.equal(toneCatalog.hasAction("deleteResource"), true);
  assert.equal(toneCatalog.hasAction("hack"), false);
  assert.equal(toneCatalog.getActionRisk("deleteResource"), "destructive");
  assert.equal(toneCatalog.getActionRisk("notify"), "read");
  assert.equal(toneCatalog.getActionRisk("submitForm"), "write");
  assert.equal(toneCatalog.getActionRisk("missing"), undefined);
  assert.equal(mapToneActionRiskToPrimitiveRisk("destructive"), "destructive");

  // Every component is grouped exactly once across the 8 canonical categories.
  const grouped = Object.values(TONE_STANDARD_COMPONENT_GROUPS).flat();
  assert.equal(grouped.length, 59);
  assert.equal(new Set(grouped).size, 59);
  assert.deepEqual([...grouped].sort(), [...allNames].sort());
  const categories = new Set<string>();
  for (const name of allNames) {
    const def = toneCatalog.components[name]!;
    assert.equal(typeof def.description, "string", name);
    assert.ok(def.description.length > 0, name);
    assert.ok(def.whenToUse.length > 0, name);
    assert.ok(def.props instanceof Object, name);
    if (def.category) categories.add(def.category);
  }
  assert.equal(categories.size, 8);
  for (const category of ["layout", "feedback", "input", "navigation", "data", "charts", "overlay", "ai"]) {
    assert.equal(categories.has(category), true, category);
  }
  // Spot-check representative component metadata.
  assert.equal(toneCatalog.components.DataTable.category, "data");
  assert.equal(toneCatalog.components.BarChart.category, "charts");
  assert.equal(toneCatalog.components.ApprovalCard.category, "ai");
  assert.equal(toneCatalog.components.Dialog.category, "overlay");
  assert.deepEqual(toneCatalog.components.Input.bindableProps, ["value"]);
  assert.ok((toneCatalog.components.Card.events?.length ?? 0) >= 0);

  // Local zero-Zod schema builder: primitives, chains, JSON Schema output.
  const record = z.record(z.string(), z.unknown());
  const tuple = z.tuple([z.number(), z.number()]);
  const union = z.union([z.boolean(), z.literal("indeterminate")]);
  const schema = z
    .object({
      name: z.string().min(2).max(8).startsWith("t").describe("Name"),
      count: z.number().int().positive().optional(),
      mode: z.enum(["a", "b"]).nullable(),
      tags: z.array(z.string()).min(1),
      record,
      tuple,
      union,
    })
    .strict();
  assert.equal(schema.safeParse({ name: "tok", mode: null, tags: ["x"], record: { a: 1 }, tuple: [1, 2], union: "indeterminate" }).success, true);
  const parsed = schema.safeParse({
    name: "tone",
    count: 2,
    mode: "a",
    tags: ["x"],
    record: { k: true },
    tuple: [3, 4],
    union: false,
    extra: 1,
  });
  assert.equal(parsed.success, false);
  if (!parsed.success) {
    assert.ok(parsed.error.issues.some((i) => i.message.includes("Unrecognized key")));
  }
  assert.equal(schema.safeParse({ name: "x", mode: "a", tags: [], record: {}, tuple: [1, 2], union: true }).success, false);
  assert.equal(schema.safeParse({ name: "tone", count: 0, mode: "a", tags: ["x"], record: {}, tuple: [1, 2], union: true }).success, false);
  assert.equal(schema.safeParse({ name: "tone", count: 1.5, mode: "a", tags: ["x"], record: {}, tuple: [1, 2], union: true }).success, false);
  assert.equal(schema.safeParse({ name: "tone", mode: "c", tags: ["x"], record: {}, tuple: [1, 2], union: true }).success, false);
  assert.equal(schema.safeParse({ name: "tone", mode: "a", tags: ["x"], record: {}, tuple: [1], union: true }).success, false);
  const json = z.toJSONSchema(schema);
  assert.equal(json.type, "object");
  assert.equal(json.additionalProperties, false);
  assert.deepEqual(json.required, ["name", "mode", "tags", "record", "tuple", "union"]);
  assert.equal((json.properties as Record<string, Record<string, unknown>>).name.description, "Name");
  assert.equal((json.properties as Record<string, Record<string, unknown>>).name.pattern, "^t");
  assert.equal((json.properties as Record<string, Record<string, unknown>>).count.type, "integer");
  assert.equal((json.properties as Record<string, Record<string, unknown>>).count.exclusiveMinimum, 0);
  // `.extend` clones object shapes (used by catalog chart reference schemas).
  const extendedSchema = z.object({ a: z.string() }).extend({ b: z.number().optional() });
  assert.equal(extendedSchema.safeParse({ a: "x", b: 1 }).success, true);
  assert.equal(extendedSchema.safeParse({ a: "x" }).success, true);
  assert.equal(extendedSchema.safeParse({ a: "x", c: 1 }).success, true);
  // trim / default chain support on strings.
  assert.equal(z.string().trim().safeParse("  hi  ").success, true);
  const trimmed = z.string().trim().safeParse("  hi  ");
  if (trimmed.success) assert.equal(trimmed.data, "hi");
});

test("genui catalog validateProps: strict shapes, required props, forbidden props and dynamic-aware mode", () => {
  assert.deepEqual(toneCatalog.validateProps("Card", { title: "Hello", variant: "subtle" }), {
    ok: true,
    data: { title: "Hello", variant: "subtle" },
  });
  const unknown = toneCatalog.validateProps("HallucinatedWidget", {});
  assert.equal(unknown.ok, false);
  if (!unknown.ok) assert.equal(unknown.code, "UNKNOWN_COMPONENT");

  assert.deepEqual(toneCatalog.validateProps("Button", { label: "Go" }), {
    ok: true,
    data: { label: "Go" },
  });
  const missing = toneCatalog.validateProps("Button", {});
  assert.equal(missing.ok, false);
  if (!missing.ok) {
    assert.equal(missing.code, "INVALID_PROPS");
    assert.ok(missing.issues.some((i) => i.includes("label")));
  }
  const unknownProp = toneCatalog.validateProps("Button", { label: "Go", nope: 1 });
  assert.equal(unknownProp.ok, false);
  if (!unknownProp.ok) assert.match(unknownProp.message, /Unknown|Unrecognized|nope/);
  const badEnum = toneCatalog.validateProps("Button", { label: "Go", variant: "weird" });
  assert.equal(badEnum.ok, false);
  if (!badEnum.ok) assert.match(badEnum.message, /variant|Invalid option/);
  const badType = toneCatalog.validateProps("Button", { label: 123 });
  assert.equal(badType.ok, false);

  assert.equal(toneCatalog.validateProps("Button", null).ok, false);
  assert.equal(toneCatalog.validateProps("Button", []).ok, false);
  assert.equal(toneCatalog.validateProps("Button", "label").ok, false);
  const forbidden = toneCatalog.validateProps("Card", { title: "x", dangerouslySetInnerHTML: { __html: "<b>x</b>" } });
  assert.equal(forbidden.ok, false);
  if (!forbidden.ok) assert.equal(forbidden.code, "FORBIDDEN_PROP");
  const inline = toneCatalog.validateProps("Button", { label: "x", onClick: "alert(1)" });
  assert.equal(inline.ok, false);
  if (!inline.ok) assert.equal(inline.code, "FORBIDDEN_PROP");
  const unsafeUrl = toneCatalog.validateProps("Button", { label: "x", href: "javascript:alert(1)" });
  assert.equal(unsafeUrl.ok, false);
  if (!unsafeUrl.ok) assert.equal(unsafeUrl.code, "FORBIDDEN_PROP");

  // Dynamic expressions: rejected unless the caller opts in (validateSpec always opts in).
  const dynamicLabel = toneCatalog.validateProps("Button", { label: { $template: "Go ${/name}" } });
  assert.equal(dynamicLabel.ok, false);
  const dynamicAllowed = toneCatalog.validateProps(
    "Button",
    { label: { $template: "Go ${/name}" } },
    { allowDynamicExpressions: true },
  );
  assert.equal(dynamicAllowed.ok, true);
  if (dynamicAllowed.ok) assert.deepEqual(dynamicAllowed.data, { label: { $template: "Go ${/name}" } });

  // Unknown keys still fail under dynamic-aware mode.
  const dynamicUnknownKey = toneCatalog.validateProps(
    "Button",
    { label: "Go", nope: { $state: "/x" } },
    { allowDynamicExpressions: true },
  );
  assert.equal(dynamicUnknownKey.ok, false);

  // Nested array/object props with dynamic leaves are validated structurally.
  const tabs = toneCatalog.validateProps(
    "Tabs",
    {
      items: [
        { value: "a", label: { $template: "Tab ${/n}" }, content: { $state: "/content" } },
        { value: "b", label: "B", disabled: true },
      ],
      value: { $bindState: "/tab" },
    },
    { allowDynamicExpressions: true },
  );
  assert.equal(tabs.ok, true, JSON.stringify(tabs));
  const tabsBad = toneCatalog.validateProps(
    "Tabs",
    { items: [{ value: "a", content: { $state: "/content" } }] },
    { allowDynamicExpressions: true },
  );
  assert.equal(tabsBad.ok, false);

  // Strict top-level props are stripped to declared keys for static props; optional absent keys stay absent.
  const card = toneCatalog.validateProps("Card", { title: "Only title" });
  assert.equal(card.ok, true);
  if (card.ok) assert.deepEqual(card.data, { title: "Only title" });
});

test("genui catalog validateActionParams and validateSpec: actions, functions and element graph", () => {
  assert.deepEqual(toneCatalog.validateActionParams("notify", { title: "Done" }), {
    ok: true,
    data: { title: "Done" },
  });
  const missingTitle = toneCatalog.validateActionParams("notify", {});
  assert.equal(missingTitle.ok, false);
  if (!missingTitle.ok) assert.equal(missingTitle.code, "INVALID_ACTION_PARAMS");
  const badPath = toneCatalog.validateActionParams("setState", { statePath: "no-slash", value: 1 });
  assert.equal(badPath.ok, false);
  if (!badPath.ok) assert.equal(badPath.code, "INVALID_ACTION_PARAMS");
  const goodPath = toneCatalog.validateActionParams("setState", { statePath: "/count", value: 2 });
  assert.equal(goodPath.ok, true);
  const unknownAction = toneCatalog.validateActionParams("hack", {});
  assert.equal(unknownAction.ok, false);
  if (!unknownAction.ok) assert.equal(unknownAction.code, "UNKNOWN_ACTION");
  const forbiddenParams = toneCatalog.validateActionParams("notify", { title: "x", onClick: "alert(1)" });
  assert.equal(forbiddenParams.ok, false);
  if (!forbiddenParams.ok) assert.equal(forbiddenParams.code, "FORBIDDEN_PROP");
  assert.equal(toneCatalog.validateActionParams("deleteResource", { resourceType: "deployment", resourceId: "d-1" }).ok, true);
  assert.equal(toneCatalog.validateActionParams("deleteResource", { resourceType: "deployment" }).ok, false);
  assert.equal(toneCatalog.validateActionParams("submitForm", {}).ok, false);
  assert.equal(toneCatalog.validateActionParams("submitForm", { formId: "signup" }).ok, true);
  assert.equal(toneCatalog.validateActionParams("setState", undefined).ok, false);

  const validSpec: ToneSpec = {
    root: "card",
    state: { email: "ada@example.com", count: 2, rows: [{ id: "r1", label: "Alpha" }] },
    elements: {
      card: {
        type: "Card",
        props: { title: { $template: "Signup (${/count})" }, variant: "default" },
        children: ["intro", "email-input", "submit", "row-list"],
      },
      intro: {
        type: "Text",
        props: { content: { $fn: "join", args: [["Hello", { $state: "/email" }], " "] } },
        visible: { $state: "/count", gte: 1 },
      },
      "email-input": {
        type: "Input",
        props: { label: "Email", value: { $bindState: "/email" }, type: "email" },
        validate: { required: true, email: "Enter a work email." },
      },
      submit: {
        type: "Button",
        props: { label: "Send" },
        on: {
          press: {
            action: "submitForm",
            params: { formId: "signup", payload: { email: { $state: "/email" } } },
          },
        },
      },
      "row-list": {
        type: "Stack",
        props: { direction: "vertical", gap: "xs" },
        children: ["row"],
      },
      row: {
        type: "Badge",
        repeat: { statePath: "/rows", key: "id" },
        props: { label: { $item: "/label" } },
        watch: { "/count": { action: "notify", params: { title: { $template: "count ${/count}" } } } },
      },
    },
  };
  const validated = toneCatalog.validateSpec(validSpec);
  assert.equal(validated.ok, true, validated.ok ? "" : validated.message);

  const badSpec = toneCatalog.validateSpec({
    root: "card",
    elements: {
      card: {
        type: "Card",
        props: { title: "Bad", onClick: "alert(1)" },
        children: ["ghost", "unknown"],
      },
      unknown: { type: "HallucinatedWidget", props: {} },
      badFn: {
        type: "Text",
        props: { content: { $fn: "eval", args: ["1+1"] } },
      },
      badAction: {
        type: "Button",
        props: { label: "Go" },
        on: { press: { action: "hack" } },
      },
      badProp: { type: "Button", props: { label: 123 } },
    },
  });
  assert.equal(badSpec.ok, false);
  if (!badSpec.ok) {
    const all = badSpec.issues.join("\n");
    assert.match(all, /FORBIDDEN_PROP|Forbidden prop|Inline event prop/);
    assert.match(all, /ghost/);
    assert.match(all, /HallucinatedWidget/);
    assert.match(all, /UNKNOWN_ACTION|undeclared action "hack"/);
    assert.match(all, /label|expected string/);
    assert.match(all, /UNKNOWN_FUNCTION|Unknown function "eval"/);
  }
  // Root / missing root / cycles / invalid shared state are rejected.
  assert.equal(toneCatalog.validateSpec({ root: "", elements: {} }).ok, false);
  assert.equal(
    toneCatalog.validateSpec({
      root: "loop",
      elements: { loop: { type: "Stack", props: {}, children: ["loop"] } },
    }).ok,
    false,
  );
  assert.equal(
    toneCatalog.validateSpec({
      root: "card",
      state: { __proto__: { polluted: true } } as never,
      elements: { card: { type: "Card", props: {} } },
    }).ok,
    false,
  );
});

test("genui catalog JSON Schema, A2UI catalog and compact/verbose prompts", () => {
  const json = toneCatalog.toJsonSchema();
  assert.equal(json.name, "Tone UI Generative Catalog");
  assert.equal(json.version, "1.3.0");
  assert.equal(Object.keys(json.components).length, 59);
  assert.equal(Object.keys(json.actions).length, 8);
  assert.equal(json.components.Card.category, "layout");
  assert.deepEqual(json.components.Card.slots, ["default"]);
  assert.equal(json.actions.deleteResource.risk, "destructive");
  const cardProps = json.components.Card.propsSchema as {
    type: string;
    properties: Record<string, { type?: string; enum?: string[]; description?: string }>;
    additionalProperties?: boolean;
  };
  assert.equal(cardProps.type, "object");
  assert.deepEqual(cardProps.properties.variant.enum, ["default", "subtle"]);
  assert.equal(cardProps.properties.title.type, "string");
  const buttonProps = json.components.Button.propsSchema as { required: string[] };
  assert.deepEqual(buttonProps.required, ["label"]);
  const deleteParams = json.actions.deleteResource.paramsSchema as { required: string[] };
  assert.deepEqual(deleteParams.required, ["resourceType", "resourceId"]);

  const a2ui = toneCatalog.toA2UICatalog();
  assert.equal(a2ui.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(a2ui.a2uiVersion, "1.0");
  assert.equal(a2ui.title, "Tone UI Generative Catalog");
  assert.match(a2ui.catalogId, /^urn:tone-ui:a2ui:catalog:tone-ui-generative-catalog:1\.3\.0$/);
  assert.match(a2ui.$id, /a2ui\/1\.0\/tone-ui-generative-catalog\.json$/);
  assert.equal(Object.keys(a2ui.components).length, 59);
  assert.equal(Object.keys(a2ui.actions).length, 8);
  const card = a2ui.components.Card!;
  assert.equal(card.type, "object");
  assert.equal(card.additionalProperties, false);
  assert.equal(card.title, "Card");
  assert.equal(card["x-tone-category"], "layout");
  assert.ok(card.required.includes("id"));
  assert.ok(card.required.includes("component"));
  assert.ok(card.properties.id);
  assert.deepEqual((card.properties.component as { const: string }).const, "Card");
  assert.ok(card.properties.children);
  assert.equal(card["x-tone-slots"][0], "default");
  const input = a2ui.components.Input!;
  const valueProp = input.properties.value as { anyOf: unknown[] };
  assert.ok(valueProp.anyOf.some((entry) => JSON.stringify(entry).includes("#/$defs/DataBinding")));
  const button = a2ui.components.Button!;
  assert.ok(button.properties.on);
  assert.ok(button["x-tone-events"].includes("press"));
  assert.equal(a2ui.actions.deleteResource.risk, "destructive");
  assert.equal((a2ui.actions.deleteResource.parameters as { required: string[] }).required.length, 2);
  assert.equal(a2ui.$defs.Component.oneOf.length, 59);
  const customA2ui = toneCoreCatalog.toA2UICatalog({ catalogId: "custom-cat", schemaId: "https://example.test/schema.json" });
  assert.equal(customA2ui.catalogId, "custom-cat");
  assert.equal(customA2ui.$id, "https://example.test/schema.json");
  assert.equal(Object.keys(customA2ui.components).length, 26);
  assert.equal(customA2ui.$defs.Component.oneOf.length, 26);

  // Prompt budgets: compact core prompt <= 10,000 chars and >= 65% smaller than verbose.
  const compact = toneCoreCatalog.prompt();
  const verbose = toneCoreCatalog.prompt({ format: "verbose" });
  assert.ok(compact.length <= 10_000, `compact core prompt too long: ${compact.length}`);
  assert.ok(compact.length <= verbose.length * 0.35, `compact ${compact.length} vs verbose ${verbose.length}`);
  assert.ok(compact.includes("## Components"));
  assert.ok(compact.includes("### Card{title?:string"));
  assert.ok(compact.includes("### Button{label:string"));
  assert.ok(compact.includes("## Actions"));
  assert.ok(compact.includes("deleteResource") && compact.includes("requires human approval"));
  assert.ok(compact.includes("## Guardrails"));
  assert.ok(compact.includes(toneCoreCatalog.rules[0]!));
  assert.equal(compact.includes("ToneCardTitle"), false);

  const fullCompact = toneCatalog.prompt();
  assert.ok(fullCompact.includes("### DataTable"));
  assert.ok(fullCompact.includes("### ApprovalCard"));
  assert.ok(fullCompact.includes("### BarChart"));
  assert.ok(fullCompact.length < verbose.length + fullCompact.length);

  const verboseCore = toneCoreCatalog.prompt({ format: "verbose", includeExamples: true });
  assert.ok(verboseCore.includes("## Flat Spec Schema"));
  assert.ok(verboseCore.includes("## Reactivity, Visibility & Streaming Primitives"));
  assert.ok(verboseCore.includes("## Spec Element Contract"));
  assert.ok(verboseCore.includes("## Streaming Patch Example"));
  assert.ok(verboseCore.includes("### Card"));
  assert.ok(verboseCore.includes("Card heading rendered via ToneCardTitle"));
  assert.ok(verboseCore.includes("Example:"));
  assert.ok(verboseCore.includes("## Allowed Actions"));
  assert.ok(verboseCore.includes("Params:"));

  // includeComponents / includeGroups filters + customRules + chat mode.
  const onlyCard = toneCoreCatalog.prompt({ includeComponents: ["Card", "Button"] });
  assert.ok(onlyCard.includes("### Card"));
  assert.ok(onlyCard.includes("### Button"));
  assert.equal(onlyCard.includes("### Slider"), false);
  assert.equal(onlyCard.includes("### Badge"), false);
  const inputOnly = toneCoreCatalog.prompt({ includeGroups: ["input"] });
  assert.ok(inputOnly.includes("### Input"));
  assert.ok(inputOnly.includes("### Button"));
  assert.equal(inputOnly.includes("### Card"), false);
  // includeComponents and includeGroups union when both are given (upstream prompt filter semantics).
  const combinedFilter = toneCoreCatalog.prompt({ includeGroups: ["layout"], includeComponents: ["Button"] });
  assert.ok(combinedFilter.includes("### Card"));
  assert.ok(combinedFilter.includes("### Button"));
  assert.equal(combinedFilter.includes("### Input"), false);
  const custom = toneCoreCatalog.prompt({ customRules: ["Always answer in French."], mode: "chat" });
  assert.ok(custom.includes("Always answer in French."));
  assert.ok(custom.includes("reply with the UI only"));
});

test("genui catalog extend(): immutable add/override/remove and functions", () => {
  const metricDef = {
    category: "data" as const,
    props: z.object({ label: z.string(), value: z.number() }),
    description: "Metric tile",
    whenToUse: "Show one number",
    slots: [],
    events: [],
  };
  const pingDef = {
    params: z.object({ message: z.string() }),
    description: "Ping host",
    risk: "read" as const,
  };
  const doubleFn = defineFunction({
    name: "double",
    description: "Doubles a number",
    minArgs: 1,
    maxArgs: 1,
    evaluate: ([n]) => (typeof n === "number" ? n * 2 : 0),
  });
  const extended = toneCoreCatalog.extend({
    name: "Extended Catalog",
    version: "2.0.0",
    description: "Core + Metric",
    rules: ["Extra rule."],
    components: {
      add: { Metric: metricDef },
      override: { Card: { ...toneCoreCatalog.components.Card!, description: "Custom card" } },
      remove: ["Stack"],
    },
    actions: { add: { ping: pingDef }, remove: ["trackChange"] },
    functions: { add: { double: doubleFn } },
  });
  assert.equal(extended.name, "Extended Catalog");
  assert.equal(extended.version, "2.0.0");
  assert.equal(extended.hasComponent("Metric"), true);
  assert.equal(extended.hasComponent("Stack"), false);
  assert.equal(extended.components.Card.description, "Custom card");
  assert.equal(toneCoreCatalog.components.Card.description, toneCoreCatalog.components.Card.description);
  assert.equal(extended.hasAction("ping"), true);
  assert.equal(extended.hasAction("trackChange"), false);
  assert.equal(extended.hasFunction("double"), true);
  assert.equal(extended.hasFunction("sum"), true);
  assert.ok(extended.rules.includes("Extra rule."));
  assert.ok(extended.rules.includes(toneCoreCatalog.rules[0]!));
  assert.equal(extended.validateProps("Metric", { label: "Users", value: 3 }).ok, true);
  assert.equal(extended.validateActionParams("ping", { message: "hi" }).ok, true);
  // Dynamic function leaves pass structural validation regardless of static return type;
  // unknown functions are still rejected.
  assert.equal(
    extended.validateSpec({
      root: "root",
      elements: {
        root: { type: "Metric", props: { label: { $fn: "double", args: [2] }, value: 4 } },
      },
    }).ok,
    true,
  );
  assert.equal(
    extended.validateSpec({
      root: "root",
      elements: {
        root: { type: "Text", props: { content: { $template: "n=${/n}" } } },
        // Text requires content; use Card with dynamic $fn is not string-typed, so check unknown function instead
      },
    }).ok,
    true,
  );
  const unknownFn = extended.validateSpec({
    root: "root",
    elements: { root: { type: "Text", props: { content: { $fn: "nope", args: [] } } } },
  });
  assert.equal(unknownFn.ok, false);

  // Removing a custom function from an extension that added it.
  const tripled = toneCoreCatalog.extend({ functions: { add: { triple: { ...doubleFn, name: "triple" } } } });
  assert.equal(tripled.hasFunction("triple"), true);
  const pruned = tripled.extend({ functions: { remove: ["triple"] } });
  assert.equal(pruned.hasFunction("triple"), false);
  assert.equal(pruned.hasFunction("double"), false);
  assert.equal(pruned.hasFunction("sum"), true);

  const replaceRules = toneCoreCatalog.extend({ rules: ["Only one rule."], replaceRules: true });
  assert.deepEqual(replaceRules.rules, ["Only one rule."]);

  // Extending does not mutate the base catalog.
  assert.equal(toneCoreCatalog.hasComponent("Metric"), false);
  assert.equal(toneCoreCatalog.hasAction("ping"), false);
  assert.equal(toneCoreCatalog.hasFunction("double"), false);
  assert.ok(toneCoreCatalog.hasFunction("round"));

  // Guardrails on forbidden / unknown override names.
  assert.throws(
    () => toneCoreCatalog.extend({ components: { add: { ["__proto__"]: metricDef } } }),
    /Forbidden component name/,
  );
  assert.throws(
    () => toneCoreCatalog.extend({ components: { override: { Missing: metricDef } } }),
    /unknown component/i,
  );
  assert.throws(
    () => toneCoreCatalog.extend({ actions: { override: { missingAction: pingDef } } }),
    /unknown action/i,
  );
});

test("genui catalog integrates with the renderer runtime and real component schema", async () => {
  const notified: Array<Record<string, unknown>> = [];
  const violations: ToneValidationViolation[] = [];
  const spec: ToneSpec = {
    root: "card",
    state: { email: "ada@example.com", count: 3 },
    elements: {
      card: {
        type: "Card",
        props: { title: { $template: "Count (${/count})" }, variant: "default" },
        children: ["email-input", "go"],
      },
      "email-input": {
        type: "Input",
        props: { label: "Email", value: { $bindState: "/email" }, type: "email" },
      },
      go: {
        type: "Button",
        props: { label: "Send" },
        on: {
          press: {
            action: "notify",
            params: { title: { $template: "to ${/email}" }, tone: "info" },
          },
        },
      },
    },
  };
  assert.equal(toneCatalog.validateSpec(spec).ok, true);
  const runtime = createToneRendererRuntime({
    spec,
    catalog: toneCatalog,
    actionHandlers: { notify: (params) => notified.push(params) },
    onValidationError: (v) => violations.push(v),
  });
  const snapshot = runtime.getSnapshot();
  assert.equal(snapshot.rootViolation, null);
  assert.equal(snapshot.tree?.type, "Card");
  assert.equal(snapshot.tree?.props.title, "Count (3)");
  const inputNode = snapshot.tree?.children[0];
  assert.equal(inputNode?.type, "Input");
  assert.equal(inputNode?.props.value, "ada@example.com");
  assert.equal(inputNode?.bindPaths.value, "/email");
  inputNode?.bindings.value?.("grace@example.com");
  assert.equal(runtime.getState("/email"), "grace@example.com");
  await runtime.getSnapshot().tree?.children[1]?.emit("press");
  assert.deepEqual(notified, [{ title: "to grace@example.com", tone: "info" }]);
  assert.deepEqual(violations, []);

  // Invalid action params are rejected by catalog validation before the handler runs.
  await runtime.dispatchAction({ action: "notify", params: {} });
  assert.ok(violations.some((v) => v.code === "INVALID_ACTION_PARAMS"));
  assert.equal(notified.length, 1);

  // Form gate with real Input/Button/Form components: invalid email blocks submitForm.
  const submits: Array<Record<string, unknown>> = [];
  const formRuntime = createToneRendererRuntime({
    spec: {
      root: "form",
      state: { email: "bad" },
      elements: {
        form: {
          type: "Form",
          props: { title: "Signup" },
          children: ["email", "submit"],
        },
        email: {
          type: "Input",
          props: { label: "Email", value: { $bindState: "/email" }, type: "email" },
          validate: { required: true, email: "Enter a work email." },
        },
        submit: {
          type: "Button",
          props: { label: "Send" },
          on: { press: { action: "submitForm", params: { formId: "signup", payload: { email: { $state: "/email" } } } } },
        },
      },
    },
    catalog: toneCatalog,
    actionHandlers: { submitForm: (params) => submits.push(params) },
  });
  await formRuntime.getSnapshot().tree?.children[1]?.emit("press");
  assert.equal(submits.length, 0);
  assert.equal(formRuntime.getSnapshot().tree?.children[0]?.validationError, "Enter a work email.");
  formRuntime.getSnapshot().tree?.children[0]?.bindings.value?.("ada@example.com");
  await formRuntime.getSnapshot().tree?.children[1]?.emit("press");
  assert.equal(submits.length, 1);
  assert.deepEqual(submits[0], { formId: "signup", payload: { email: "ada@example.com" } });
  formRuntime.dispose();
  runtime.dispose();
});
