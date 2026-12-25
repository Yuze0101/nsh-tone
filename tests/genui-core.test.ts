// W-14 GenUI core runtime tests (`nsh-tone/genui`, ported from Tone `@tone-ui/json-render` core).
// Run: node --test tests/genui-core.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import {
  BUILTIN_TONE_FUNCTIONS,
  buildToneRepairPrompt,
  consumeToneSpecReadableStream,
  countSpecComponentUsage,
  createToneFunctionRegistry,
  createToneGenUIEventBus,
  createToneRendererRuntime,
  createToneRepairStream,
  createToneStreamParser,
  deepEqual,
  defaultToneFunctionRegistry,
  defineToneFunction,
  escapePointerSegment,
  estimatePromptTokens,
  evaluateVisibility,
  findForbiddenPropViolation,
  getByPointer,
  isBindStateRef,
  isCondExpr,
  isDynamicExpression,
  isEventRef,
  isForbiddenObjectKey,
  isFnExpr,
  isIndexRef,
  isInlineEventHandlerProp,
  isItemRef,
  isPlainObject,
  isSafeCatalogUrl,
  isStateRef,
  isTemplateRef,
  isToneSpecDocument,
  isToneSpecPatch,
  isValidEmailAddress,
  mapToneActionRiskToPrimitiveRisk,
  MAX_ARRAY_INDEX,
  MAX_RENDER_NODES,
  MAX_SPEC_DEPTH,
  MAX_WATCH_CASCADE_DEPTH,
  normalizeActionTrigger,
  normalizeSafeCatalogUrl,
  parseJsonPointer,
  parseSpecPatchLines,
  parseStrictArrayIndex,
  parseToneSpecStream,
  readSafeField,
  removeByPointer,
  resolveDynamicValue,
  resolveDynamicValueWithContext,
  sanitizePlainValue,
  setByPointer,
  applySpecPatch,
  applySpecPatches,
  validateFieldValidationRule,
  validateFieldValue,
  validateForm,
  validateToneSpecDocument,
  type ToneCatalogLike,
  type ToneRendererRuntime,
  type ToneSpec,
  type ToneSpecPatch,
  type ToneValidationViolation,
} from "../packages/tone/src/genui/core/index.ts";

function chunkString(text: string, size: number): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += size) chunks.push(text.slice(i, i + size));
  return chunks;
}

function readableStringStream(chunks: readonly string[]): ReadableStream<string> {
  return new ReadableStream<string>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
}

function readableByteStream(text: string, size: number): ReadableStream<Uint8Array> {
  const encoded = new TextEncoder().encode(text);
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (let i = 0; i < encoded.length; i += size) controller.enqueue(encoded.slice(i, i + size));
      controller.close();
    },
  });
}

async function readStream(stream: ReadableStream<string>): Promise<string> {
  const reader = stream.getReader();
  let out = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) out += value;
  }
  return out;
}

/** Minimal ToneCatalogLike for core tests; production catalog lands in the next W-14 step. */
function makeTestCatalog(): ToneCatalogLike {
  const components = new Set(["Card", "Text", "Button", "Badge", "Stack", "Input", "Form", "Tabs"]);
  const actions: Record<string, { description: string; risk: "read" | "write" | "destructive" }> = {
    notify: { description: "Notify", risk: "read" },
    submitForm: { description: "Submit form", risk: "write" },
    deleteResource: { description: "Delete resource", risk: "destructive" },
    setState: { description: "Set state", risk: "write" },
    toggleState: { description: "Toggle state", risk: "write" },
    resetState: { description: "Reset state", risk: "write" },
    resetForm: { description: "Reset form", risk: "write" },
    recordNested: { description: "Record nested watch", risk: "read" },
  };
  const catalog: ToneCatalogLike = {
    name: "TestCatalog",
    version: "1.0.0",
    actions,
    hasComponent: (name) => components.has(name),
    hasAction: (name) => Object.hasOwn(actions, name),
    getActionRisk: (name) => actions[name]?.risk,
    validateProps: (componentType, props) => {
      if (!components.has(componentType)) {
        return {
          ok: false,
          code: "UNKNOWN_COMPONENT",
          message: `Component "${componentType}" is not declared.`,
          issues: [],
        };
      }
      if (
        componentType === "Button" &&
        !(props && typeof props === "object" && typeof (props as { label?: unknown }).label === "string")
      ) {
        return {
          ok: false,
          code: "INVALID_PROPS",
          message: "Button requires a string label.",
          issues: [],
        };
      }
      return { ok: true, data: props as Record<string, unknown> };
    },
    validateActionParams: (_actionName, params) => ({
      ok: true,
      data:
        params !== null && typeof params === "object" && !Array.isArray(params)
          ? (params as Record<string, unknown>)
          : {},
    }),
    validateSpec: (spec) =>
      validateToneSpecDocument(spec, catalog, {
        inspectElement: (key, element, recordIssue) => {
          if (!components.has(element.type)) {
            recordIssue(
              "UNKNOWN_COMPONENT",
              `[${key}] component "${element.type}" is not declared in catalog "${catalog.name}".`,
            );
          }
        },
      }),
  };
  return catalog;
}

function evalFn(name: string, args: unknown[], state: Record<string, unknown> = {}): unknown {
  return resolveDynamicValueWithContext({ $fn: name, args }, state);
}

test("genui core constants, spec primitives, sanitize and action risk mapping", () => {
  assert.equal(MAX_SPEC_DEPTH, 32);
  assert.equal(MAX_RENDER_NODES, 500);
  assert.equal(MAX_WATCH_CASCADE_DEPTH, 10);
  assert.equal(MAX_ARRAY_INDEX, 10_000);
  assert.equal(mapToneActionRiskToPrimitiveRisk("read"), "safe");
  assert.equal(mapToneActionRiskToPrimitiveRisk("write"), "confirm");
  assert.equal(mapToneActionRiskToPrimitiveRisk("destructive"), "destructive");

  assert.equal(isForbiddenObjectKey("__proto__"), true);
  assert.equal(isForbiddenObjectKey("constructor"), true);
  assert.equal(isForbiddenObjectKey("prototype"), true);
  assert.equal(isForbiddenObjectKey("title"), false);
  assert.equal(isPlainObject({}), true);
  assert.equal(isPlainObject(Object.create(null)), true);
  assert.equal(isPlainObject([]), false);
  assert.equal(isPlainObject(null), false);

  // Sanitization strips prototype-pollution keys recursively and caps depth.
  const dirty = JSON.parse(
    '{"ok":1,"__proto__":{"polluted":true},"constructor":{"x":1},"nested":{"prototype":{"y":2},"list":[{"__proto__":1,"v":3}]},"proto":{"__proto__":{"z":4}}}',
  );
  const clean = sanitizePlainValue(dirty) as Record<string, unknown>;
  assert.deepEqual(clean, { ok: 1, nested: { list: [{ v: 3 }] }, proto: {} });
  assert.equal(({} as Record<string, unknown>).polluted, undefined);
  assert.throws(() => sanitizePlainValue({ a: { b: 1 } }, 0, 0), /Maximum JSON nesting depth/);

  // Expression type guards.
  assert.equal(isStateRef({ $state: "/a" }), true);
  assert.equal(isStateRef({ $state: "a" }), false);
  assert.equal(isBindStateRef({ $bindState: "/a" }), true);
  assert.equal(isEventRef({ $event: "/x" }), true);
  assert.equal(isTemplateRef({ $template: "${/a}" }), true);
  assert.equal(isItemRef({ $item: "" }), true);
  assert.equal(isItemRef({ $item: "/title" }), true);
  assert.equal(isItemRef({ $item: "title" }), false);
  assert.equal(isIndexRef({ $index: true }), true);
  assert.equal(isIndexRef({ $index: 0 }), false);
  assert.equal(isFnExpr({ $fn: "count", args: [] }), true);
  assert.equal(isFnExpr({ $fn: "count", args: [], extra: 1 }), false);
  assert.equal(isFnExpr({ $fn: "", args: [] }), false);
  assert.equal(isCondExpr({ $cond: true, $then: 1 }), true);
  assert.equal(isCondExpr({ $cond: true, $then: 1, $else: 2 }), true);
  assert.equal(isCondExpr({ $cond: true }), false);
  assert.equal(isDynamicExpression({ $state: "/a" }), true);
  assert.equal(isDynamicExpression({ plain: true }), false);
  assert.equal(isDynamicExpression([{ $state: "/a" }]), false);
});

test("genui spec engine: pointers, RFC 6902 patches, spec validity and patch lines", () => {
  // JSON Pointer RFC 6901.
  assert.equal(escapePointerSegment("a/b~c"), "a~1b~0c");
  assert.equal(escapePointerSegment("plain"), "plain");
  assert.equal(parseStrictArrayIndex("0"), 0);
  assert.equal(parseStrictArrayIndex("12"), 12);
  for (const bad of ["01", "-", "1.5", "a", "", "-0"]) {
    assert.equal(parseStrictArrayIndex(bad), -1, `strict array index ${JSON.stringify(bad)}`);
  }
  assert.deepEqual(parseJsonPointer(""), []);
  assert.deepEqual(parseJsonPointer("/a/b~1c/d~0e"), ["a", "b/c", "d~e"]);
  assert.throws(() => parseJsonPointer("a/b"), /JSON Pointer/);
  assert.deepEqual(parseJsonPointer("/items/1/x"), ["items", "1", "x"]);

  const state = { a: { "b/c": [10, { d: "ok" }] }, list: [{ id: "x" }] };
  assert.equal(getByPointer(state, "/a/b~1c/1/d"), "ok");
  assert.equal(getByPointer(state, "/list/0/id"), "x");
  assert.equal(getByPointer(state, "/missing/deep"), undefined);
  assert.equal(getByPointer(state, ""), state);
  // setByPointer returns a new object and creates missing containers.
  const next = setByPointer({ a: { b: 1 } } as Record<string, unknown>, "/a/c", 2);
  assert.deepEqual(next, { a: { b: 1, c: 2 } });
  assert.deepEqual(setByPointer(state as unknown as Record<string, unknown>, "/a/b~1c/0", 11), {
    a: { "b/c": [11, { d: "ok" }] },
    list: [{ id: "x" }],
  });
  // removeByPointer removes array entries and object keys immutably.
  const removed = removeByPointer({ a: { b: 1, c: 2 }, list: [1, 2, 3] }, "/list/1");
  assert.deepEqual(removed, { a: { b: 1, c: 2 }, list: [1, 3] });
  assert.deepEqual(removeByPointer({ a: { b: 1 } }, "/a/b"), { a: {} });
  assert.throws(() => setByPointer({ a: 1 }, "/__proto__/polluted", true), /Forbidden|prototype/);

  // deepEqual.
  assert.equal(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }), true);
  assert.equal(deepEqual({ a: 1 }, { a: 2 }), false);
  assert.equal(deepEqual([1], [1, 2]), false);
  assert.equal(deepEqual(Number.NaN, Number.NaN), true);
  assert.equal(deepEqual({ a: 1 }, "a"), false);

  // Spec patches.
  const empty: ToneSpec = { root: "", elements: {} };
  let spec = applySpecPatch(empty, { op: "add", path: "/root", value: "card" });
  spec = applySpecPatch(spec, { op: "add", path: "/state", value: { n: 1 } });
  spec = applySpecPatch(spec, {
    op: "add",
    path: "/elements/card",
    value: { type: "Card", props: { title: "Hello" } },
  });
  spec = applySpecPatch(spec, {
    op: "add",
    path: "/elements/card/children/-",
    value: "badge",
  });
  spec = applySpecPatch(spec, {
    op: "add",
    path: "/elements/badge",
    value: { type: "Badge", props: { label: "New" } },
  });
  spec = applySpecPatch(spec, {
    op: "replace",
    path: "/elements/card/props/title",
    value: "Live",
  });
  assert.equal(spec.root, "card");
  assert.deepEqual(spec.state, { n: 1 });
  assert.deepEqual(spec.elements.card?.children, ["badge"]);
  assert.equal(spec.elements.card?.props.title, "Live");
  assert.equal(empty.root, "");
  spec = applySpecPatch(spec, { op: "remove", path: "/state/n" });
  assert.deepEqual(spec.state, {});
  assert.throws(() => applySpecPatch(spec, { op: "remove", path: "" }), /root/i);
  assert.throws(
    () => applySpecPatch(spec, { op: "replace", path: "/elements/missing/props/x", value: 1 }),
    /does not exist|not found|missing/i,
  );
  assert.throws(
    () => applySpecPatch(empty, { op: "add", path: "/__proto__/polluted", value: 1 }),
    /Forbidden|prototype/i,
  );
  assert.equal(applySpecPatches(empty, []).root, "");
  const multi = applySpecPatches(empty, [
    { op: "add", path: "/root", value: "r" },
    { op: "add", path: "/elements/r", value: { type: "Text", props: {} } },
  ]);
  assert.equal(multi.elements.r?.type, "Text");

  assert.equal(isToneSpecDocument({ root: "a", elements: {} }), true);
  assert.equal(isToneSpecDocument({ root: "a", elements: {} , state: { x: 1 } }), true);
  assert.equal(isToneSpecDocument({ root: 1, elements: {} }), false);
  assert.equal(isToneSpecDocument({ root: "a", elements: [] }), false);
  assert.equal(isToneSpecPatch({ op: "add", path: "/a", value: 1 }), true);
  assert.equal(isToneSpecPatch({ op: "remove", path: "/a" }), true);
  assert.equal(isToneSpecPatch({ op: "remove", path: "/a", value: 1 }), true);
  assert.equal(isToneSpecPatch({ op: "move", path: "/a" }), false);

  const patches = parseSpecPatchLines(
    [
      '{"op":"add","path":"/root","value":"a"}',
      "",
      '{"op":"add","path":"/elements/a","value":{"type":"Text","props":{}}}',
    ].join("\n"),
  );
  assert.equal(patches.length, 2);
  assert.throws(() => parseSpecPatchLines("not json"));
  assert.equal((patches[1] as ToneSpecPatch).op, "add");
  assert.deepEqual(normalizeActionTrigger({ action: "notify" }), [{ action: "notify" }]);
  assert.deepEqual(normalizeActionTrigger([{ action: "a" }, { action: "b" }]), [
    { action: "a" },
    { action: "b" },
  ]);
  assert.deepEqual(normalizeActionTrigger(undefined), []);
  assert.deepEqual(normalizeActionTrigger(null), []);
});

test("genui spec engine: dynamic values, templates, conditions and visibility", () => {
  const state = {
    user: { name: "Ada", tags: ["ai", "ui"], count: 2 },
    status: "ready",
    tasks: [
      { id: "t1", title: "Draft", done: false, score: 3 },
      { id: "t2", title: "Ship", done: true, score: 9 },
    ],
  };
  const repeat = {
    item: state.tasks[1],
    index: 1,
    statePath: "/tasks",
    itemPointer: "/tasks/1",
    key: "t2",
  };

  assert.equal(resolveDynamicValueWithContext({ $state: "/user/name" }, state), "Ada");
  assert.equal(resolveDynamicValueWithContext({ $bindState: "/status" }, state), "ready");
  assert.equal(
    resolveDynamicValueWithContext({ $event: "/value" }, state, { eventPayload: { value: 42 } }),
    42,
  );
  assert.equal(resolveDynamicValueWithContext({ $event: "/value" }, state), undefined);
  assert.equal(resolveDynamicValueWithContext({ $template: "Hi ${/user/name} (${/user/count})" }, state), "Hi Ada (2)");
  assert.equal(resolveDynamicValueWithContext({ $template: "${/missing}|${/user/tags}" }, state), '|["ai","ui"]');
  assert.equal(
    resolveDynamicValueWithContext({ $template: "#${$index}: ${$item/title}" }, state, { repeat }),
    "#1: Ship",
  );
  assert.equal(resolveDynamicValueWithContext({ $item: "/done" }, state, { repeat }), true);
  assert.equal(resolveDynamicValueWithContext({ $index: true }, state, { repeat }), 1);
  assert.equal(resolveDynamicValueWithContext({ $item: "" }, state, { repeat }), repeat.item);
  assert.equal(resolveDynamicValueWithContext({ $item: "/done" }, state), undefined);
  assert.equal(resolveDynamicValueWithContext({ $index: true }, state), undefined);

  // Composite expressions: cond, fn, nested arrays/objects.
  assert.equal(
    resolveDynamicValueWithContext(
      { $cond: { $state: "/user/count", gte: 2 }, $then: "many", $else: "few" },
      state,
    ),
    "many",
  );
  assert.equal(
    resolveDynamicValueWithContext(
      { $cond: { $state: "/status", eq: "busy" }, $then: "busy", $else: { $state: "/user/name" } },
      state,
    ),
    "Ada",
  );
  assert.deepEqual(
    resolveDynamicValueWithContext(
      {
        label: { $fn: "join", args: [{ $state: "/user/tags" }, "+"] },
        nested: [{ $state: "/status" }, { $template: "${/user/name}!" }],
      },
      state,
    ),
    { label: "ai+ui", nested: ["ready", "Ada!"] },
  );
  assert.equal(
    resolveDynamicValueWithContext(
      { $fn: "sum", args: [{ $fn: "filter", args: [{ $state: "/tasks" }, "done"] }, "score"] },
      state,
    ),
    9,
  );
  // Legacy overload with event payload.
  assert.equal(resolveDynamicValue({ $event: "/x" }, state, { x: 5 }), 5);
  assert.throws(
    () => resolveDynamicValueWithContext(JSON.parse('{"__proto__":{"polluted":true}}'), state),
    /Forbidden object key/,
  );
  // Depth limit.
  let deep: unknown = { $state: "/status" };
  for (let i = 0; i < 40; i++) deep = { node: deep };
  assert.throws(() => resolveDynamicValueWithContext(deep, state), /nesting depth/i);

  // evaluateVisibility: literals, state/item/fn comparisons, groups, repeat.
  assert.equal(evaluateVisibility(undefined, state), true);
  assert.equal(evaluateVisibility(true, state), true);
  assert.equal(evaluateVisibility(false, state), false);
  assert.equal(evaluateVisibility({ $state: "/status" }, state), true);
  assert.equal(evaluateVisibility({ $state: "/status", eq: "ready" }, state), true);
  assert.equal(evaluateVisibility({ $state: "/status", neq: "ready" }, state), false);
  assert.equal(evaluateVisibility({ $state: "/user/count", gt: 1 }, state), true);
  assert.equal(evaluateVisibility({ $state: "/user/count", gte: 2 }, state), true);
  assert.equal(evaluateVisibility({ $state: "/user/count", lt: 2 }, state), false);
  assert.equal(evaluateVisibility({ $state: "/user/count", lte: 2 }, state), true);
  assert.equal(evaluateVisibility({ $state: "/user/count", eq: 2, not: true }, state), false);
  assert.equal(
    evaluateVisibility(
      { $and: [{ $state: "/user/count", eq: 2 }, { $state: "/status", eq: "ready" }] },
      state,
    ),
    true,
  );
  assert.equal(
    evaluateVisibility(
      { $or: [{ $state: "/status", eq: "busy" }, { $state: "/user/count", gt: 1 }] },
      state,
    ),
    true,
  );
  assert.equal(evaluateVisibility({ $not: { $state: "/status", eq: "busy" } }, state), true);
  assert.equal(
    evaluateVisibility(
      [{ $state: "/status", eq: "ready" }, { $fn: "count", args: [{ $state: "/tasks" }], eq: 2 }],
      state,
    ),
    true,
  );
  assert.equal(
    evaluateVisibility(
      { $fn: "count", args: [{ $state: "/tasks" }], lt: 2 },
      state,
    ),
    false,
  );
  assert.equal(
    evaluateVisibility({ $item: "/done", eq: true }, state, { repeat }),
    true,
  );
  assert.equal(
    evaluateVisibility({ $item: "/score", gte: 10 }, state, { repeat }),
    false,
  );
  assert.equal(evaluateVisibility({ $fn: "count", args: [{ $state: "/tasks" }], gte: 2 }, state), true);
  // Comparisons across types are false for numeric operators; depth overflow is false.
  assert.equal(evaluateVisibility({ $state: "/status", gt: 1 }, state), false);
  let nested: unknown = { $state: "/status", eq: "ready" };
  for (let i = 0; i < 42; i++) nested = { $not: nested };
  assert.equal(typeof evaluateVisibility(nested as never, state), "boolean");
  assert.equal(evaluateVisibility({ $state: "/status", eq: "ready" }, state, { depth: 33 }), false);
});

test("genui whitelisted pure functions: 18 built-ins, custom registry, safe fields", () => {
  assert.equal(Object.keys(BUILTIN_TONE_FUNCTIONS).length, 18);
  const orders = [
    { id: "o1", region: "US", amount: 120.456, active: true, tags: ["vip", "fast"] },
    { id: "o2", region: "EU", amount: 80.1, active: false, tags: ["std"] },
    { id: "o3", region: "US", amount: 200.0, active: true, tags: ["vip"] },
  ];
  const state = {
    orders,
    nums: [10, 4, 25, 1],
    label: "tone",
    meta: { a: 1, b: 2 },
    fallback: "ready",
    dateIso: "2026-06-15T12:30:00.000Z",
  };
  const ev = (name: string, args: unknown[]) => evalFn(name, args, state);

  assert.equal(ev("count", [{ $state: "/orders" }]), 3);
  assert.equal(ev("count", [{ $state: "/label" }]), 4);
  assert.equal(ev("count", [{ $state: "/meta" }]), 2);
  assert.equal(ev("count", [null]), 0);
  assert.equal(ev("sum", [{ $state: "/nums" }]), 40);
  assert.ok(Math.abs((ev("sum", [{ $state: "/orders" }, "amount"]) as number) - 400.556) < 1e-4);
  assert.equal(ev("avg", [{ $state: "/nums" }]), 10);
  assert.equal(ev("avg", [[]]), 0);
  assert.equal(ev("min", [{ $state: "/nums" }]), 1);
  assert.equal(ev("max", [{ $state: "/nums" }]), 25);
  assert.equal(ev("min", [{ $state: "/orders" }, "amount"]), 80.1);
  assert.equal(ev("max", [{ $state: "/orders" }, "amount"]), 200);
  assert.equal(ev("min", [9, 3, 7]), 3);
  assert.equal(ev("min", [[]]), null);
  assert.equal(ev("first", [{ $state: "/nums" }]), 10);
  assert.equal(ev("last", [{ $state: "/nums" }]), 1);
  assert.equal(ev("first", [[]]), undefined);
  assert.equal((ev("filter", [{ $state: "/orders" }, "region", "US"]) as unknown[]).length, 2);
  assert.equal((ev("filter", [{ $state: "/orders" }, "amount", "gt", 100]) as unknown[]).length, 2);
  assert.equal((ev("filter", [{ $state: "/orders" }, "active"]) as unknown[]).length, 2);
  assert.equal((ev("filter", [{ $state: "/orders" }, { region: "EU", active: false }]) as unknown[]).length, 1);
  assert.equal((ev("filter", [{ $state: "/orders" }, "id", "startsWith", "o"]) as unknown[]).length, 3);
  assert.equal((ev("filter", [{ $state: "/orders" }, "tags", "contains", "vip"]) as unknown[]).length, 2);
  assert.deepEqual(ev("sort", [{ $state: "/nums" }, "asc"]), [1, 4, 10, 25]);
  assert.deepEqual(ev("sort", [{ $state: "/nums" }, "desc"]), [25, 10, 4, 1]);
  assert.deepEqual(state.nums, [10, 4, 25, 1]);
  assert.deepEqual(
    (ev("sort", [{ $state: "/orders" }, "amount", "desc"]) as typeof orders).map((o) => o.id),
    ["o3", "o1", "o2"],
  );
  assert.equal(ev("round", [120.456, 2]), 120.46);
  assert.equal(ev("round", [4.6]), 5);
  assert.equal(ev("abs", [-42.5]), 42.5);
  assert.equal(ev("floor", [4.9]), 4);
  assert.equal(ev("ceil", [4.1]), 5);
  assert.equal(ev("formatNumber", [12345.678, 1]), "12,345.7");
  assert.equal(ev("formatCurrency", [1250.5, "USD", "en-US"]), "$1,250.50");
  assert.equal(ev("formatDate", [{ $state: "/dateIso" }, "date"]), "2026-06-15");
  assert.equal(ev("formatDate", [{ $state: "/dateIso" }, "iso"]), "2026-06-15T12:30:00.000Z");
  assert.equal(ev("formatDate", ["not-a-date"]), "");
  assert.equal(ev("join", [["alpha", "beta", "gamma"], " · "]), "alpha · beta · gamma");
  assert.equal(ev("coalesce", [null, undefined, { $state: "/fallback" }, "never"]), "ready");
  assert.equal(
    ev("round", [
      { $fn: "sum", args: [{ $fn: "filter", args: [{ $state: "/orders" }, "region", "US"] }, "amount"] },
      2,
    ]),
    320.46,
  );

  // Security: inherited keys, prototype pollution, unknown functions.
  assert.throws(() => ev("eval", ["1+1"]), /not registered/);
  assert.throws(() => ev("constructor", []), /Forbidden function name/);
  assert.throws(() => ev("__proto__", []), /Forbidden function name/);
  assert.throws(() => readSafeField({ a: 1 }, "__proto__"), /Forbidden property key/);
  assert.throws(() => readSafeField({ a: 1 }, "constructor.prototype"), /Forbidden property key/);
  assert.throws(() => readSafeField({ a: 1 }, "/__proto__/polluted"), /Forbidden property key/);
  assert.equal(readSafeField({ a: 1 }, "toString"), undefined);
  assert.equal(readSafeField({ a: { b: [10, 20] } }, "a.b.1"), 20);
  assert.equal(readSafeField({ a: { b: [10, 20] } }, "a.b.0"), 10);
  assert.equal(readSafeField({ a: { b: [10, 20] } }, "/a/b/1"), 20);

  assert.equal(Object.keys(BUILTIN_TONE_FUNCTIONS).includes("double"), false);
  const doubleFn = defineToneFunction({
    name: "double",
    description: "Doubles a finite number.",
    minArgs: 1,
    maxArgs: 1,
    evaluate: ([n]) => (typeof n === "number" ? n * 2 : 0),
  });
  const registry = createToneFunctionRegistry({ double: doubleFn });
  assert.equal(defaultToneFunctionRegistry.has("double"), false);
  assert.equal(registry.has("double"), true);
  assert.equal(
    resolveDynamicValueWithContext({ $fn: "double", args: [21] }, {}, { functions: registry }),
    42,
  );
  assert.throws(
    () => resolveDynamicValueWithContext({ $fn: "double", args: [] }, {}, { functions: registry }),
    /at least 1 argument/,
  );
  // Extending the default registry keeps built-ins.
  const extended = defaultToneFunctionRegistry.extend({ add: { double: doubleFn } });
  assert.equal(extended.has("count"), true);
  assert.equal(extended.has("double"), true);
  const trimmed = defaultToneFunctionRegistry.extend({ remove: ["count"] });
  assert.equal(trimmed.has("count"), false);
  assert.equal(trimmed.has("sum"), true);
  // Argument count checks throw for built-ins with min/max.
  assert.throws(() => evalFn("round", []), /argument|args|requires/i);
});

test("genui validation: field rules, email/URL allowlists, forbidden props and spec doc", () => {
  assert.equal(validateFieldValue("", { required: true }).valid, false);
  assert.deepEqual(validateFieldValue("   ", { required: "Name needed" }), {
    valid: false,
    rule: "required",
    message: "Name needed",
  });
  assert.equal(validateFieldValue(0, { required: true }).valid, true);
  assert.equal(validateFieldValue(false, { required: true }).valid, false);
  assert.equal(validateFieldValue("", { email: true, minLength: 5 }).valid, true);
  assert.equal(validateFieldValue("ab", { minLength: 3 }).valid, false);
  assert.deepEqual(validateFieldValue("abcdef", { maxLength: { value: 4, message: "Too long" } }), {
    valid: false,
    rule: "maxLength",
    message: "Too long",
  });
  assert.equal(validateFieldValue(5, { min: 10 }).valid, false);
  assert.equal(validateFieldValue(15, { max: 10 }).valid, false);
  assert.equal(validateFieldValue("12", { min: 10, max: 20 }).valid, true);
  assert.equal(validateFieldValue("not-an-email", { email: true }).valid, false);
  assert.equal(validateFieldValue("javascript:alert(1)", { safeUrl: true }).valid, false);
  assert.equal(validateFieldValue("/docs/genui", { safeUrl: true }).valid, true);
  assert.match(validateFieldValidationRule({ pattern: "(a+)+$" }) ?? "", /Unsupported validation rule "pattern"/);
  assert.equal(validateFieldValidationRule({ required: true, email: true }), null);
  assert.equal(validateFieldValidationRule({ minLength: 0 }), null);
  assert.equal(validateFieldValidationRule({ minLength: "3" }), 'Validation rule "minLength" must be a finite number or { value, message }.');

  assert.equal(isValidEmailAddress("ada@tonenote.dev"), true);
  assert.equal(isValidEmailAddress("bad@@example.com"), false);
  assert.equal(isValidEmailAddress("user@.example.com"), false);
  assert.equal(isValidEmailAddress("user@localhost"), false);
  assert.equal(isValidEmailAddress(" user@example.com "), true);
  const adversarial = `${"a.".repeat(25_000)}@${"b-".repeat(25_000)}`;
  const started = performance.now();
  assert.equal(isValidEmailAddress(adversarial), false);
  assert.ok(performance.now() - started < 100);

  assert.equal(isSafeCatalogUrl("https://tonenote.chendahuang.com"), true);
  assert.equal(isSafeCatalogUrl("http://example.com/a"), true);
  assert.equal(isSafeCatalogUrl("mailto:hi@example.com"), true);
  assert.equal(isSafeCatalogUrl("tel:+123"), true);
  assert.equal(isSafeCatalogUrl("/docs/genui"), true);
  assert.equal(isSafeCatalogUrl("#section"), true);
  assert.equal(isSafeCatalogUrl("./a"), true);
  assert.equal(isSafeCatalogUrl("../a"), true);
  assert.equal(isSafeCatalogUrl("javascript:alert(1)"), false);
  assert.equal(isSafeCatalogUrl("java\tscript:alert(1)"), false);
  assert.equal(isSafeCatalogUrl("data:text/html,<script>"), false);
  assert.equal(isSafeCatalogUrl("//evil.example"), false);
  assert.equal(isSafeCatalogUrl(""), true);
  assert.equal(normalizeSafeCatalogUrl(" java\nscript:alert(1) "), undefined);
  assert.equal(normalizeSafeCatalogUrl("  https://example.com/a "), "https://example.com/a");

  // Forbidden prop scan is recursive and checks event handlers / URLs.
  assert.match(findForbiddenPropViolation({ dangerouslySetInnerHTML: { __html: "x" } })!, /Forbidden prop/);
  assert.match(findForbiddenPropViolation({ innerHTML: "x" })!, /Forbidden prop/);
  assert.match(findForbiddenPropViolation({ onClick: "alert(1)" })!, /Inline event prop/);
  assert.match(findForbiddenPropViolation({ nested: [{ onMouseOver: "x" }] })!, /Inline event prop/);
  assert.match(findForbiddenPropViolation({ href: "javascript:alert(1)" })!, /Unsafe URL scheme/);
  assert.match(findForbiddenPropViolation({ src: "data:image/png;base64,AA" })!, /Unsafe URL scheme/);
  assert.equal(findForbiddenPropViolation({ href: "https://example.com", title: "ok" }), null);
  assert.match(findForbiddenPropViolation({ render: "x" })!, /Forbidden prop/);
  assert.match(findForbiddenPropViolation({ asChild: true })!, /Forbidden prop/);
  assert.equal(isInlineEventHandlerProp("onClick"), true);
  assert.equal(isInlineEventHandlerProp("onclick"), true);
  assert.equal(isInlineEventHandlerProp("onPress"), true);
  assert.equal(isInlineEventHandlerProp("foo"), false);

  // validateForm over registered fields.
  const fields = [
    { fieldKey: "f1", elementKey: "e1", statePath: "/email", rule: { required: true, email: true } },
    { fieldKey: "f2", elementKey: "e2", statePath: "/name", rule: { minLength: 3 } },
    { fieldKey: "f3", elementKey: "e3", getValue: () => "https://ok.example", rule: { safeUrl: true } },
  ];
  const formFail = validateForm(fields, (p) => (p === "/email" ? "bad" : "Al"));
  assert.equal(formFail.valid, false);
  assert.deepEqual(Object.keys(formFail.errors).sort(), ["f1", "f2"]);
  assert.equal(formFail.fields.length, 2);
  assert.equal(formFail.fields[0]?.fieldKey, "f1");
  const formOk = validateForm(fields, (p) => (p === "/email" ? "ada@example.com" : "Ada"));
  assert.equal(formOk.valid, true);
  assert.deepEqual(formOk.errors, {});
  // Scope filtering: fields with a different formScopeKey are skipped.
  const scoped = validateForm(
    [
      { fieldKey: "a", elementKey: "ea", formScopeKey: "form-a", rule: { required: true }, getValue: () => "" },
      { fieldKey: "b", elementKey: "eb", formScopeKey: "form-b", rule: { required: true }, getValue: () => "" },
    ],
    () => undefined,
    "form-a",
  );
  assert.deepEqual(Object.keys(scoped.errors), ["a"]);

  // Spec document validator with catalog.
  const catalog = makeTestCatalog();
  const validSpec: ToneSpec = {
    root: "card",
    state: { ok: true },
    elements: {
      card: {
        type: "Card",
        props: { title: "Hello" },
        children: ["txt"],
        on: { press: { action: "notify", params: { title: "x" } } },
      },
      txt: { type: "Text", props: { content: { $state: "/ok" } } },
    },
  };
  const okSpec = validateToneSpecDocument(validSpec, catalog);
  assert.equal(okSpec.ok, true);
  if (okSpec.ok) assert.equal(okSpec.data.root, "card");

  const badSpec = validateToneSpecDocument(
    {
      root: "card",
      elements: {
        card: {
          type: "Card",
          props: {},
          children: ["ghost", "self"],
          on: { press: { action: "hack" } },
        },
        self: { type: "Card", props: {}, children: ["self"] },
        bad: { type: "Hallucinated", props: { onClick: "x" } },
      },
    },
    catalog,
    { inspectElement: (key, element, record) => {
      if (!catalog.hasComponent(element.type)) record("UNKNOWN_COMPONENT", `[${key}] unknown ${element.type}`);
    }, joinIssueMessages: true },
  );
  assert.equal(badSpec.ok, false);
  if (!badSpec.ok) {
    assert.ok(badSpec.issues.some((i) => i.includes("ghost")));
    assert.ok(badSpec.issues.some((i) => i.includes("UNKNOWN_ACTION") || i.includes("undeclared action")));
    assert.ok(badSpec.issues.some((i) => i.includes("Hallucinated")));
  }
  assert.equal(validateToneSpecDocument(null, catalog).ok, false);
  assert.equal(validateToneSpecDocument({ root: 1, elements: {} }, catalog).ok, false);
  assert.equal(validateToneSpecDocument({ root: "a", elements: [] }, catalog).ok, false);
  assert.equal(validateToneSpecDocument({ root: "", elements: {} }, catalog, { requireRoot: true }).ok, false);
});

test("genui event bus, component usage, token estimates and stream parser convergence", async () => {
  const sampleJsonl = [
    '{"op":"add","path":"/root","value":"main-card"}',
    '{"op":"add","path":"/state","value":{"status":"ready","count":3}}',
    '{"op":"add","path":"/elements/main-card","value":{"type":"Card","props":{"title":"Deployment Overview"}}}',
    '{"op":"add","path":"/elements/status-badge","value":{"type":"Badge","props":{"label":{"$template":"Status: ${/status}"},"tone":"success"}}}',
    '{"op":"add","path":"/elements/main-card/children/-","value":"status-badge"}',
    '{"op":"replace","path":"/elements/main-card/props/title","value":"Deployment Live"}',
  ].join("\n");

  const baseline = parseToneSpecStream(sampleJsonl);
  assert.equal(baseline.isSettled, true);
  assert.equal(baseline.isStreaming, false);
  assert.deepEqual(baseline.diagnostics, []);
  assert.equal(baseline.patches.length, 6);
  assert.equal(baseline.spec.root, "main-card");
  assert.equal(baseline.spec.elements["main-card"]?.props.title, "Deployment Live");
  assert.deepEqual(baseline.spec.elements["main-card"]?.children, ["status-badge"]);
  assert.deepEqual(countSpecComponentUsage(baseline.spec), { Card: 1, Badge: 1 });

  for (const size of [1, 2, 3, 7, 19]) {
    const parser = createToneStreamParser();
    for (const chunk of chunkString(sampleJsonl, size)) parser.push(chunk);
    const streamed = parser.end();
    assert.deepEqual(streamed.spec, baseline.spec);
    assert.deepEqual(streamed.patches, baseline.patches);
    assert.deepEqual(streamed.diagnostics, baseline.diagnostics);
    assert.deepEqual(streamed.segments, baseline.segments);
  }
  const crlfPayload = sampleJsonl.replace(/\n/g, "\r\n");
  const crlfParser = createToneStreamParser();
  for (const ch of chunkString(crlfPayload, 1)) crlfParser.push(ch);
  const crlf = crlfParser.end();
  assert.deepEqual(crlf.spec, baseline.spec);
  assert.deepEqual(crlf.patches, baseline.patches);
  assert.deepEqual(crlf.diagnostics, []);

  // Pretty-printed full JSON spec and top-level patch array.
  const prettySpec = JSON.stringify(
    {
      root: "card",
      state: { ok: true },
      elements: {
        card: { type: "Card", props: { title: "Pretty JSON" }, children: ["txt"] },
        txt: { type: "Text", props: { content: "Loaded cleanly" } },
      },
    },
    null,
    2,
  );
  const prettyParser = createToneStreamParser();
  for (const chunk of chunkString(prettySpec, 5)) prettyParser.push(chunk);
  const pretty = prettyParser.end();
  assert.deepEqual(pretty.diagnostics, []);
  assert.equal(pretty.hasSpec, true);
  assert.equal(pretty.spec.root, "card");
  assert.equal(pretty.spec.elements.txt?.props.content, "Loaded cleanly");
  const arrRes = parseToneSpecStream(
    JSON.stringify(
      [
        { op: "add", path: "/root", value: "badge" },
        { op: "add", path: "/elements/badge", value: { type: "Badge", props: { label: "Array" } } },
      ],
      null,
      2,
    ),
  );
  assert.deepEqual(arrRes.diagnostics, []);
  assert.equal(arrRes.patches.length, 2);
  assert.equal(arrRes.spec.elements.badge?.props.label, "Array");

  // Mixed Markdown + fenced spec blocks; foreign fences stay Markdown.
  const mixed = [
    "Here is a quick overview with code:",
    "```ts",
    "const ok = true;",
    "```",
    "",
    "```tone-ui",
    '{"op":"add","path":"/root","value":"summary"}',
    '{"op":"add","path":"/elements/summary","value":{"type":"Badge","props":{"label":"Healthy","tone":"success"}}}',
    "```",
    "And here is a follow-up patch block:",
    "```json-patch",
    '{"op":"add","path":"/root","value":"alert"}',
    '{"op":"add","path":"/elements/alert","value":{"type":"Alert","props":{"title":"Done","tone":"info"}}}',
    "```",
    "All finished!",
  ].join("\n");
  const oneShot = parseToneSpecStream(mixed);
  assert.deepEqual(oneShot.diagnostics, []);
  assert.equal(oneShot.segments.length, 5);
  assert.equal(oneShot.segments[0]?.kind, "markdown");
  assert.equal(oneShot.segments[1]?.kind, "spec");
  if (oneShot.segments[1]?.kind === "spec") {
    assert.equal(oneShot.segments[1].fenceTag, "tone-ui");
    assert.equal(oneShot.segments[1].isComplete, true);
    assert.equal(oneShot.segments[1].spec.root, "summary");
  }
  assert.equal(oneShot.segments[3]?.kind, "spec");
  if (oneShot.segments[3]?.kind === "spec") {
    assert.equal(oneShot.segments[3].fenceTag, "json-patch");
    assert.equal(oneShot.segments[3].spec.root, "alert");
  }
  assert.ok(oneShot.markdown.includes("All finished!"));
  const charParser = createToneStreamParser();
  for (const ch of chunkString(mixed, 1)) charParser.push(ch);
  const charRes = charParser.end();
  assert.deepEqual(charRes.segments, oneShot.segments);
  assert.deepEqual(charRes.spec, oneShot.spec);
  assert.equal(charRes.markdown, oneShot.markdown);

  // Single-line error isolation and diagnostics.
  const brokenJsonl = [
    '{"op":"add","path":"/root","value":"card"}',
    '{"op":"add","path":"/elements/bad", BROKEN_LINE',
    '{"not":"a-patch-or-spec"}',
    '{"op":"add","path":"/__proto__/polluted","value":true}',
    '{"op":"replace","path":"/elements/nonexistent/props/title","value":"nope"}',
    '{"op":"add","path":"/elements/card","value":{"type":"Card","props":{"title":"Survived"}}}',
  ].join("\n");
  const broken = parseToneSpecStream(brokenJsonl);
  assert.equal(broken.spec.root, "card");
  assert.equal(broken.spec.elements.card?.props.title, "Survived");
  assert.equal(({} as Record<string, unknown>).polluted, undefined);
  assert.deepEqual(
    broken.diagnostics.map((d) => d.code),
    ["INVALID_JSON", "INVALID_PATCH", "PATCH_APPLY_ERROR", "PATCH_APPLY_ERROR"],
  );
  assert.equal(broken.diagnostics[0]?.line, 2);

  // Unclosed fence keeps valid patches and reports UNCLOSED_FENCE.
  const unclosed = [
    "Generating...",
    "```tone-ui",
    '{"op":"add","path":"/root","value":"t"}',
    '{"op":"add","path":"/elements/t","value":{"type":"Text","props":{"content":"Partial OK"}}}',
  ].join("\n");
  const partial = parseToneSpecStream(unclosed);
  assert.equal(partial.spec.elements.t?.props.content, "Partial OK");
  assert.ok(partial.diagnostics.some((d) => d.code === "UNCLOSED_FENCE"));

  // Incremental parser API: subscribe, applyPatch, reset.
  const parser = createToneStreamParser();
  const snapshots: number[] = [];
  const unsubscribe = parser.subscribe((snap) => snapshots.push(snap.chunkCount));
  parser.applyPatch({ op: "add", path: "/root", value: "r" });
  parser.applyPatch({ op: "add", path: "/elements/r", value: { type: "Text", props: {} } });
  assert.equal(parser.getSnapshot().spec.root, "r");
  assert.ok(snapshots.length >= 2);
  unsubscribe();
  const reset = parser.reset({ root: "new", elements: { new: { type: "Text", props: {} } } });
  assert.equal(reset.spec.root, "new");

  // Web ReadableStream byte chunks split across multi-byte UTF-8 + observability.
  const payload = [
    "中文说明 🚀",
    "```tone-ui",
    '{"op":"add","path":"/root","value":"cn"}',
    '{"op":"add","path":"/elements/cn","value":{"type":"Text","props":{"content":"你好世界 ✨"}}}',
    "```",
  ].join("\n");
  const bus = createToneGenUIEventBus({ maxHistory: 3 });
  const seen: string[] = [];
  bus.onAny((event) => seen.push(event.type));
  let onceCount = 0;
  bus.once("stream:start", () => {
    onceCount += 1;
  });
  const consumed = await consumeToneSpecReadableStream(readableByteStream(payload, 2), { eventBus: bus });
  assert.deepEqual(consumed.diagnostics, []);
  assert.equal(consumed.markdown, "中文说明 🚀");
  assert.equal(consumed.spec.elements.cn?.props.content, "你好世界 ✨");
  assert.ok(seen.includes("stream:start"));
  assert.ok(seen.includes("stream:ttft"));
  assert.ok(seen.includes("stream:chunk"));
  assert.ok(seen.includes("stream:settled"));
  assert.equal(onceCount, 1);
  const settled = bus.getHistory().find((e) => e.type === "stream:settled");
  assert.ok(settled);
  assert.equal(bus.getHistory().length, 3);
  const stats = bus.getStats();
  assert.equal(stats.totalStreams, 1);
  assert.equal(stats.settledStreams, 1);
  assert.equal(stats.totalStreamErrors, 0);
  assert.equal(stats.componentUsage.Text, 1);
  assert.equal(estimatePromptTokens(""), 0);
  assert.equal(estimatePromptTokens("a".repeat(400)), 100);
  assert.ok(estimatePromptTokens("你好世界测试文本") > estimatePromptTokens("abcdefgh"));
});

test("genui repair stream: fenced/unfenced self-healing, diagnostics and prompt builder", async () => {
  const catalog = makeTestCatalog();
  const validFenced = [
    "Here is your status card:",
    "```tone-ui",
    '{"op":"add","path":"/root","value":"card"}',
    '{"op":"add","path":"/elements/card","value":{"type":"Card","props":{"title":"All Good"}}}',
    "```",
    "Let me know if you need changes.",
  ].join("\n");
  let repairCalls = 0;
  let lastDiagnostics: unknown[] = [];
  const passthrough = await readStream(
    readableStringStream(chunkString(validFenced, 11)).pipeThrough(
      createToneRepairStream({
        catalog,
        onRepair: () => {
          repairCalls += 1;
          return null;
        },
        onDiagnostics: (diagnostics) => {
          lastDiagnostics = [...diagnostics];
        },
      }),
    ),
  );
  assert.equal(repairCalls, 0);
  assert.equal(passthrough, validFenced);
  assert.deepEqual(lastDiagnostics, []);
  assert.deepEqual(parseToneSpecStream(passthrough).diagnostics, []);
  assert.equal(catalog.validateSpec(parseToneSpecStream(passthrough).spec).ok, true);

  const brokenFenced = [
    "Building card...",
    "```tone-ui",
    '{"op":"add","path":"/root","value":"card"}',
    '{"op":"add","path":"/elements/card","value":{"type":"Card","props":{"title":"Broken"},"children":["bad-node"]}}',
    '{"op":"add","path":"/elements/bad-node","value":{"type":"HallucinatedWidget","props":{"foo":"bar"}}}',
    "```",
    "Done!",
  ].join("\n");
  let capturedPrompt = "";
  const repaired = await readStream(
    readableStringStream(chunkString(brokenFenced, 9)).pipeThrough(
      createToneRepairStream({
        catalog,
        onRepair: (diagnostics, spec) => {
          capturedPrompt = buildToneRepairPrompt(diagnostics, spec);
          return [
            {
              op: "replace",
              path: "/elements/bad-node",
              value: { type: "Badge", props: { label: "Repaired", tone: "success" } },
            },
          ];
        },
      }),
    ),
  );
  assert.ok(capturedPrompt.includes("UNKNOWN_COMPONENT"));
  assert.ok(capturedPrompt.includes("HallucinatedWidget"));
  assert.ok(capturedPrompt.includes("RFC 6902 JSONL"));
  assert.ok(capturedPrompt.includes("Current Spec Snapshot"));
  const repairIdx = repaired.indexOf('"Repaired"');
  const closeFenceIdx = repaired.lastIndexOf("```");
  const doneIdx = repaired.lastIndexOf("Done!");
  assert.ok(repairIdx > -1);
  assert.ok(repairIdx < closeFenceIdx);
  assert.ok(closeFenceIdx < doneIdx);
  const finalSnap = parseToneSpecStream(repaired);
  assert.deepEqual(finalSnap.diagnostics, []);
  assert.equal(catalog.validateSpec(finalSnap.spec).ok, true);
  assert.equal(finalSnap.spec.elements["bad-node"]?.type, "Badge");
  assert.ok(finalSnap.markdown.includes("Done!"));

  const brokenJsonl = [
    '{"op":"add","path":"/root","value":"btn"}',
    '{"op":"add","path":"/elements/btn","value":{"type":"Button","props":{"variant":"primary"}}}',
  ].join("\n");
  const fixed = await readStream(
    readableStringStream(chunkString(brokenJsonl, 7)).pipeThrough(
      createToneRepairStream({
        catalog,
        onRepair: () => '{"op":"add","path":"/elements/btn/props/label","value":"Fixed Label"}',
      }),
    ),
  );
  const fixedSnap = parseToneSpecStream(fixed);
  assert.equal(catalog.validateSpec(fixedSnap.spec).ok, true);
  assert.equal(fixedSnap.spec.elements.btn?.props.label, "Fixed Label");
});

test("genui renderer runtime: tree, templates, repeat closures and streaming monotonicity", async () => {
  const catalog = makeTestCatalog();
  const notified: Array<Record<string, unknown>> = [];
  const spec: ToneSpec = {
    root: "list-card",
    state: {
      tasks: [
        { id: "t-alpha", title: "Draft RFC", visible: true },
        { id: "t-hidden", title: "Hidden Draft", visible: false },
        { id: "t-beta", title: "Ship GenUI 2.0", visible: true },
      ],
    },
    elements: {
      "list-card": {
        type: "Card",
        props: { title: { $template: "Tasks (${/tasks/0/id})" } },
        children: ["count-badge", "task-row"],
      },
      "count-badge": {
        type: "Badge",
        props: { label: { $fn: "join", args: [["Total", { $fn: "count", args: [{ $state: "/tasks" }] }], ": "] } },
      },
      "task-row": {
        type: "Stack",
        repeat: { statePath: "/tasks", key: "id" },
        visible: { $item: "/visible", eq: true },
        props: { direction: "horizontal" },
        children: ["task-title", "task-btn"],
      },
      "task-title": { type: "Text", props: { content: { $template: "#${$index}: ${$item/title}" } } },
      "task-btn": {
        type: "Button",
        props: { label: "Inspect" },
        on: {
          press: {
            action: "notify",
            params: {
              title: { $item: "/id" },
              message: { $template: "idx=${$index}|title=${$item/title}" },
            },
          },
        },
      },
    },
  };
  const runtime = createToneRendererRuntime({
    spec,
    catalog,
    actionHandlers: { notify: (params) => notified.push(params) },
  });
  const tree = runtime.getSnapshot().tree;
  assert.ok(tree);
  assert.equal(tree.children.length, 3);
  assert.equal(tree.children[0]?.props.label, "Total: 3");
  const row0 = tree.children[1];
  const row2 = tree.children[2];
  assert.equal(row0?.repeatKey, "t-alpha");
  assert.equal(row0?.repeatIndex, 0);
  assert.equal(row2?.repeatKey, "t-beta");
  assert.equal(row2?.repeatIndex, 2);
  assert.equal(row0?.children[0]?.props.content, "#0: Draft RFC");
  assert.equal(row2?.children[0]?.props.content, "#2: Ship GenUI 2.0");
  assert.equal(row2?.instanceKey.includes("task-row"), true);

  // Frozen repeat closures survive list mutation.
  const btn0 = row0?.children[1];
  const btn2 = row2?.children[1];
  runtime.setState("/tasks", [{ id: "t-replaced", title: "Replaced", visible: true }]);
  await btn2?.emit("press");
  await btn0?.emit("press");
  assert.deepEqual(notified, [
    { title: "t-beta", message: "idx=2|title=Ship GenUI 2.0" },
    { title: "t-alpha", message: "idx=0|title=Draft RFC" },
  ]);

  // Streaming skips unarrived children; after settle missing children report MISSING_ELEMENT.
  const streamingViolations: ToneValidationViolation[] = [];
  const partialSpec: ToneSpec = {
    root: "card",
    elements: {
      card: { type: "Card", props: {}, children: ["ghost"] },
    },
  };
  const streaming = createToneRendererRuntime({
    spec: partialSpec,
    catalog,
    isStreaming: true,
    onValidationError: (v) => streamingViolations.push(v),
  });
  assert.equal(streaming.getSnapshot().tree?.children.length, 0);
  assert.deepEqual(streamingViolations, []);
  streaming.setStreaming(false);
  assert.equal(streaming.getSnapshot().tree?.children[0]?.blocked?.code, "MISSING_ELEMENT");

  // Missing root while streaming waits silently; empty root at rest reports MISSING_ELEMENT.
  const emptyStreaming = createToneRendererRuntime({
    spec: { root: "", elements: {} },
    catalog,
    isStreaming: true,
  });
  assert.equal(emptyStreaming.getSnapshot().tree, null);
  assert.equal(emptyStreaming.getSnapshot().rootViolation, null);
  emptyStreaming.setStreaming(false);
  assert.equal(emptyStreaming.getSnapshot().rootViolation?.code, "MISSING_ELEMENT");

  // getSnapshot is cached until state/spec changes; subscribe fires on commit.
  let notifications = 0;
  const unsubscribe = runtime.subscribe(() => {
    notifications += 1;
  });
  const cached = runtime.getSnapshot();
  assert.equal(runtime.getSnapshot(), cached);
  runtime.setState("/extra", 1);
  assert.ok(notifications >= 1);
  unsubscribe();
  runtime.dispose();
  assert.equal(runtime.isDisposed(), true);
});

test("genui renderer runtime: form validation gate, actions, approvals, slots and watchers", async () => {
  const catalog = makeTestCatalog();
  const submitCalls: Array<Record<string, unknown>> = [];
  const violations: ToneValidationViolation[] = [];
  const spec: ToneSpec = {
    root: "card",
    state: { email: "bad", website: "javascript:alert(1)" },
    elements: {
      card: {
        type: "Form",
        props: { title: "Signup" },
        children: ["email-input", "url-input", "submit-btn"],
      },
      "email-input": {
        type: "Input",
        props: { label: "Email", value: { $bindState: "/email" } },
        validate: { required: true, email: "Enter a work email." },
      },
      "url-input": {
        type: "Input",
        props: { label: "Website", value: { $bindState: "/website" } },
        validate: { safeUrl: "URL must be safe." },
      },
      "submit-btn": {
        type: "Button",
        props: { label: "Submit" },
        on: {
          press: {
            action: "submitForm",
            params: { formId: "signup", payload: { email: { $state: "/email" } } },
          },
        },
      },
    },
  };
  const runtime = createToneRendererRuntime({
    spec,
    catalog,
    actionHandlers: { submitForm: (params) => submitCalls.push(params) },
    onValidationError: (v) => violations.push(v),
  });
  const snap1 = runtime.getSnapshot();
  assert.equal(snap1.registeredFields.length, 2);
  await snap1.tree?.children[2]?.emit("press");
  assert.equal(submitCalls.length, 0);
  assert.ok(violations.some((v) => v.code === "FORM_VALIDATION_FAILED"));
  const afterFail = runtime.getSnapshot();
  assert.equal(afterFail.tree?.children[0]?.validationError, "Enter a work email.");
  assert.equal(afterFail.tree?.children[1]?.validationError, "URL must be safe.");
  assert.equal(afterFail.tree?.children[0]?.bindings.value !== undefined, true);
  assert.equal(afterFail.tree?.children[0]?.bindPaths.value, "/email");

  // Live edit clears email error only.
  afterFail.tree?.children[0]?.bindings.value?.("ada@tonenote.dev");
  const mid = runtime.getSnapshot();
  assert.equal(mid.tree?.children[0]?.validationError, undefined);
  assert.equal(mid.tree?.children[1]?.validationError, "URL must be safe.");
  mid.tree?.children[1]?.bindings.value?.("https://tonenote.chendahuang.dev");
  await runtime.getSnapshot().tree?.children[2]?.emit("press");
  assert.equal(submitCalls.length, 1);
  assert.deepEqual(submitCalls[0], { formId: "signup", payload: { email: "ada@tonenote.dev" } });

  // Actions: slot metadata, serial dispatch, fail-closed destructive approval.
  const order: string[] = [];
  const bus = createToneGenUIEventBus();
  const actionViolations: ToneValidationViolation[] = [];
  const actionRuntime = createToneRendererRuntime({
    spec: {
      root: "tabs",
      state: { tab: "a" },
      elements: {
        tabs: {
          type: "Tabs",
          props: { value: { $bindState: "/tab" } },
          children: ["panel-a", "delete-btn"],
        },
        "panel-a": { type: "Text", slot: "a", props: { content: "Slotted A" } },
        "delete-btn": {
          type: "Button",
          slot: "b",
          props: { label: "Purge" },
          on: { press: { action: "deleteResource", params: { resourceType: "cluster", resourceId: "c-1" } } },
        },
      },
    },
    catalog,
    eventBus: bus,
    onValidationError: (v) => actionViolations.push(v),
    actionHandlers: {
      notify: async (params) => {
        const label = String(params.title);
        order.push(`start:${label}`);
        await new Promise((resolve) => setTimeout(resolve, label === "first" ? 20 : 2));
        order.push(`end:${label}`);
      },
      deleteResource: () => {
        order.push("deleted");
      },
    },
  });
  const tabSnap = actionRuntime.getSnapshot();
  assert.equal(tabSnap.tree?.children[0]?.slot, "a");
  assert.equal(tabSnap.tree?.children[1]?.slot, "b");
  await Promise.all([
    actionRuntime.dispatchAction({ action: "notify", params: { title: "first" } }),
    actionRuntime.dispatchAction({ action: "notify", params: { title: "second" } }),
  ]);
  assert.deepEqual(order, ["start:first", "end:first", "start:second", "end:second"]);
  await tabSnap.tree?.children[1]?.emit("press");
  assert.equal(order.includes("deleted"), false);
  assert.ok(actionViolations.some((v) => v.code === "APPROVAL_REQUIRED"));
  actionRuntime.updateOptions({
    onApprovalRequired: async (request) => {
      assert.equal(request.primitiveRisk, "destructive");
      return { approved: true };
    },
  });
  await tabSnap.tree?.children[1]?.emit("press");
  assert.equal(order.includes("deleted"), true);
  const busStats = bus.getStats();
  assert.equal(busStats.approvalsRequested, 1);
  assert.equal(busStats.approvalsApproved, 1);
  assert.equal(busStats.actionDispatches.notify, 2);
  assert.equal(busStats.actionDispatches.deleteResource, 2);
  // Denied approval path.
  actionRuntime.updateOptions({ onApprovalRequired: () => ({ approved: false, reason: "nope" }) });
  await tabSnap.tree?.children[1]?.emit("press");
  assert.ok(actionViolations.some((v) => v.code === "APPROVAL_REJECTED"));
  actionRuntime.dispose();
});

test("genui renderer runtime: dirty-path protection, watchers, caps and security guards", async () => {
  const catalog = makeTestCatalog();
  const spec: ToneSpec = {
    root: "form",
    state: {
      form: { email: "init@example.com", email2: "backup@example.com", profile: { name: "Ada" } },
      banner: "Streaming v1",
    },
    elements: {
      form: {
        type: "Form",
        props: { title: "Settings" },
        children: ["email-input", "banner-text", "reset-btn"],
        on: { reset: { action: "resetState", params: {} } },
      },
      "email-input": {
        type: "Input",
        props: { label: "Email", value: { $bindState: "/form/email" } },
      },
      "banner-text": { type: "Text", props: { content: { $state: "/banner" } } },
      "reset-btn": {
        type: "Button",
        props: { label: "Reset" },
        on: { press: { action: "resetState", params: { statePath: "/form/email" } } },
      },
    },
  };
  const runtime = createToneRendererRuntime({ spec, catalog, isStreaming: true });
  assert.equal(runtime.getDirtyPaths().size, 0);
  runtime.applyPatch({ op: "replace", path: "/state/banner", value: "Streaming v2" });
  assert.equal(runtime.getState("/banner"), "Streaming v2");
  assert.equal(runtime.getDirtyPaths().size, 0);

  const snap1 = runtime.getSnapshot();
  snap1.tree?.children[0]?.bindings.value?.("user@tonenote.dev");
  runtime.setState("/form/profile", { name: "User Profile" });
  assert.equal(runtime.getDirtyPaths().has("/form/email"), true);
  assert.equal(runtime.getDirtyPaths().has("/form/profile"), true);

  runtime.setSpec(
    {
      ...runtime.getSnapshot().spec,
      state: {
        form: {
          email: "stream-overwrite@example.com",
          email2: "stream-backup@example.com",
          profile: { name: "Stream Profile" },
        },
        banner: "Streaming v3",
      },
    },
    { isStreaming: true },
  );
  assert.equal(runtime.getState("/form/email"), "user@tonenote.dev");
  assert.equal(runtime.getState("/form/profile/name"), "User Profile");
  assert.equal(runtime.getState("/form/email2"), "stream-backup@example.com");
  assert.equal(runtime.getState("/banner"), "Streaming v3");

  runtime.setSpec(
    {
      ...runtime.getSnapshot().spec,
      state: { form: "replaced-parent", banner: "Streaming v4" },
    },
    { isStreaming: true },
  );
  assert.equal(runtime.getState("/form/email"), "user@tonenote.dev");
  assert.equal(runtime.getState("/banner"), "Streaming v4");

  await runtime.getSnapshot().tree?.children[2]?.emit("press");
  assert.equal(runtime.getDirtyPaths().has("/form/email"), false);
  assert.equal(runtime.getDirtyPaths().has("/form/profile"), true);
  assert.equal(runtime.getState("/form/email"), "init@example.com");
  runtime.resetDirtyPaths();
  assert.equal(runtime.getDirtyPaths().size, 0);
  runtime.setSpec(
    {
      ...runtime.getSnapshot().spec,
      state: {
        form: { email: "final@example.com", email2: "final2@example.com", profile: { name: "Final Profile" } },
        banner: "Settled",
      },
    },
    { isStreaming: false },
  );
  assert.equal(runtime.getState("/form/email"), "final@example.com");
  assert.equal(runtime.getState("/form/email2"), "final2@example.com");
  assert.equal(runtime.getState("/form/profile/name"), "Final Profile");
  assert.equal(runtime.getState("/banner"), "Settled");
  runtime.dispose();

  // Nested repeat watchers carry frozen parent/child scopes.
  const observed: Array<Record<string, unknown>> = [];
  const watchRuntime = createToneRendererRuntime({
    spec: {
      root: "root",
      state: {
        groups: [{ id: "g1" }],
        tasks: [
          { id: "t1", label: "Alpha" },
          { id: "t2", label: "Beta" },
        ],
        trigger: 0,
      },
      elements: {
        root: { type: "Stack", props: {}, children: ["group-row"] },
        "group-row": { type: "Stack", props: {}, repeat: { statePath: "/groups", key: "id" }, children: ["task-row"] },
        "task-row": {
          type: "Badge",
          props: { label: { $item: "/label" } },
          repeat: { statePath: "/tasks", key: "id" },
          watch: {
            "/trigger": {
              action: "recordNested",
              params: { taskId: { $item: "/id" }, trigger: { $state: "/trigger" } },
            },
          },
        },
      },
    },
    catalog,
    actionHandlers: { recordNested: (params) => observed.push(params) },
  });
  watchRuntime.setState("/trigger", 42);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(observed, [
    { taskId: "t1", trigger: 42 },
    { taskId: "t2", trigger: 42 },
  ]);
  watchRuntime.dispose();

  // MAX_RENDER_NODES budget.
  const budgetViolations: ToneValidationViolation[] = [];
  const hugeList = Array.from({ length: MAX_RENDER_NODES + 50 }, (_, i) => ({ id: i }));
  const budgetRuntime = createToneRendererRuntime({
    spec: {
      root: "list",
      state: { rows: hugeList },
      elements: {
        list: { type: "Stack", props: {}, children: ["row"] },
        row: { type: "Badge", repeat: { statePath: "/rows", key: "id" }, props: { label: { $template: "Row ${$index}" } } },
      },
    },
    catalog,
    onValidationError: (v) => budgetViolations.push(v),
  });
  assert.equal(budgetRuntime.getSnapshot().rootViolation?.code, "INVALID_SPEC");
  assert.ok(budgetRuntime.getSnapshot().rootViolation?.message.includes(String(MAX_RENDER_NODES)));
  assert.ok(budgetViolations.some((v) => v.code === "INVALID_SPEC"));
  budgetRuntime.dispose();

  // Forbidden prop, unknown component, cycle and unknown action guards.
  const guardViolations: ToneValidationViolation[] = [];
  const guardRuntime = createToneRendererRuntime({
    spec: {
      root: "root",
      elements: {
        root: { type: "Stack", props: {}, children: ["bad", "cycle", "unknown"] },
        bad: {
          type: "Text",
          props: { content: "x", dangerouslySetInnerHTML: { __html: "<b>x</b>" } },
        },
        cycle: { type: "Stack", props: {}, children: ["cycle"] },
        unknown: { type: "Hallucinated", props: {} },
      },
    },
    catalog,
    onValidationError: (v) => guardViolations.push(v),
  });
  const guardChildren = guardRuntime.getSnapshot().tree?.children ?? [];
  assert.equal(guardChildren[0]?.blocked?.code, "FORBIDDEN_PROP");
  assert.equal(guardChildren[1]?.children[0]?.blocked?.code, "CYCLE_DETECTED");
  assert.equal(guardChildren[2]?.blocked?.code, "UNKNOWN_COMPONENT");
  await guardRuntime.dispatchAction({ action: "missing" });
  assert.ok(guardViolations.some((v) => v.code === "UNKNOWN_ACTION"));
  guardRuntime.dispose();

  // Built-in setState / toggleState / resetForm handlers and external state sync.
  const builtinRuntime = createToneRendererRuntime({
    spec: {
      root: "root",
      state: { flag: false, nested: { a: 1 } },
      elements: {
        root: { type: "Stack", props: {}, children: ["btn"] },
        btn: {
          type: "Button",
          props: { label: "Toggle" },
          on: { press: { action: "toggleState", params: { statePath: "/flag" } } },
        },
      },
    },
    catalog,
  });
  await builtinRuntime.getSnapshot().tree?.children[0]?.emit("press");
  assert.equal(builtinRuntime.getState("/flag"), true);
  builtinRuntime.syncExternalState({ flag: false, nested: { a: 2 } });
  assert.equal(builtinRuntime.getState("/flag"), false);
  assert.equal(builtinRuntime.getState("/nested/a"), 2);
  assert.equal(builtinRuntime.getDirtyPaths().has("/nested/a"), false);
  assert.equal(builtinRuntime.getDirtyPaths().has("/flag"), true);
  builtinRuntime.dispose();
});
