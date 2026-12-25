// W-14 GenUI AG-UI adapter tests — ported from Tone's @tone-ui/json-render
// openui-agui suite Layer 3 (MIT), adapted to node:test.
// Run: node --test tests/genui-agui.test.ts
import { describe, it } from "node:test";
import { expect } from "./helpers/expect.ts";
import {
  AGUIEventType,
  applyAgUiStateDelta,
  createAgUiSseParser,
  createToneAgUiAdapter,
  parseAgUiSseChunk,
  type AgUiAdapterError,
  type AgUiCustomEvent,
  type AgUiEvent,
  type AgUiMessage,
} from "../packages/tone/src/genui/ag-ui/index.ts";
import { toneCatalog } from "../packages/tone/src/genui/catalog.ts";
import { createToneRendererRuntime, createToneStreamParser } from "../packages/tone/src/genui/core/index.ts";

function chunkString(text: string, size: number): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}


describe("Layer 3 — Zero-Dependency AG-UI SSE & Runtime Adapter", () => {
  it("parses AG-UI SSE streams across 1-char splits, CRLF splits, heartbeat comments, [DONE], and malformed lines", () => {
    const rawSse = [
      ": keep-alive heartbeat",
      "",
      "event: message",
      'data: {"type":"RUN_STARTED","threadId":"t1","runId":"r1"}',
      "",
      "data: not-valid-json",
      "",
      ": ping",
      'data: {"type":"TEXT_MESSAGE_START","messageId":"m1","role":"assistant"}',
      'data: {"type":"TEXT_MESSAGE_CONTENT","messageId":"m1","delta":"Hello"}',
      "",
      "data: [DONE]",
      "",
    ].join("\r\n");

    // 1-character chunk stress test
    const parser = createAgUiSseParser();
    const events: AgUiEvent[] = [];
    for (const ch of chunkString(rawSse, 1)) {
      events.push(...parser.push(ch));
    }
    events.push(...parser.end());

    expect(events.map((e) => e.type)).toEqual([
      AGUIEventType.RUN_STARTED,
      AGUIEventType.TEXT_MESSAGE_START,
      AGUIEventType.TEXT_MESSAGE_CONTENT,
    ]);
    expect(parser.getDiagnostics()).toHaveLength(1);
    expect(parser.getDiagnostics()[0]!.code).toBe("INVALID_JSON");

    // Stateless chunk helper with trailing split remainder
    const partial = parseAgUiSseChunk(
      'data: {"type":"STEP_STARTED","stepName":"plan"}\n\ndata: {"type":"STEP_'
    );
    expect(partial.events).toHaveLength(1);
    expect(partial.events[0]!.type).toBe("STEP_STARTED");
    expect(partial.remainder).toBe('data: {"type":"STEP_');
  });

  it("drives ToneStreamParser from TEXT_MESSAGE_CONTENT and syncs fenced tone-ui Spec + STATE_SNAPSHOT/STATE_DELTA into ToneRendererRuntime", () => {
    const runtime = createToneRendererRuntime({
      spec: { root: "", elements: {} },
      catalog: toneCatalog,
    });
    const streamParser = createToneStreamParser();
    const seenMessages: AgUiMessage[] = [];
    const seenCustom: AgUiCustomEvent[] = [];
    const seenErrors: AgUiAdapterError[] = [];

    const adapter = createToneAgUiAdapter({
      runtime,
      streamParser,
      onMessage: (msg) => seenMessages.push(msg),
      onCustom: (ev) => seenCustom.push(ev),
      onError: (err) => seenErrors.push(err),
    });

    const fullAssistantText = [
      "Here is the live status card:",
      "```tone-ui",
      '{"op":"add","path":"/root","value":"card"}',
      '{"op":"add","path":"/elements/card","value":{"type":"Card","props":{"title":"Cluster"},"children":["status"]}}',
      '{"op":"add","path":"/elements/status","value":{"type":"Text","props":{"content":{"$state":"/statusText"}}}}',
      "```",
    ].join("\n");

    adapter.pushEvent({ type: "RUN_STARTED", threadId: "th-1", runId: "run-1" });
    adapter.pushEvent({ type: "STEP_STARTED", stepName: "render-ui" });
    adapter.pushEvent({
      type: "STATE_SNAPSHOT",
      snapshot: { statusText: "Booting", items: ["a"] },
    });
    adapter.pushEvent({ type: "TEXT_MESSAGE_START", messageId: "m1", role: "assistant" });

    for (const part of chunkString(fullAssistantText, 19)) {
      adapter.pushEvent({ type: "TEXT_MESSAGE_CONTENT", messageId: "m1", delta: part });
    }
    adapter.pushEvent({ type: "TEXT_MESSAGE_END", messageId: "m1" });

    // Apply RFC 6902 STATE_DELTA including array append and replace
    adapter.pushEvent({
      type: "STATE_DELTA",
      delta: [
        { op: "replace", path: "/statusText", value: "Operational" },
        { op: "add", path: "/items/-", value: "b" },
      ],
    });
    adapter.pushEvent({ type: "CUSTOM", name: "tone.telemetry", value: { latencyMs: 42 } });
    adapter.pushEvent({ type: "STEP_FINISHED", stepName: "render-ui" });
    adapter.pushEvent({ type: "RUN_FINISHED", threadId: "th-1", runId: "run-1" });

    const snap = adapter.getSnapshot();
    expect(snap.status).toBe("finished");
    expect(snap.completedSteps).toEqual(["render-ui"]);
    expect(snap.streamSnapshot.hasSpec).toBe(true);
    expect(snap.streamSnapshot.isSettled).toBe(true);
    expect(snap.streamSnapshot.markdown).toContain("Here is the live status card:");
    expect(seenCustom).toHaveLength(1);
    expect(seenErrors).toHaveLength(0);
    expect(seenMessages[seenMessages.length - 1]!.isComplete).toBe(true);

    // ToneRendererRuntime reflects both streamed Spec AND live STATE_DELTA values
    const rtSnap = runtime.getSnapshot();
    expect(rtSnap.isStreaming).toBe(false);
    expect(rtSnap.tree?.type).toBe("Card");
    expect(rtSnap.tree?.children[0]?.props.content).toBe("Operational");
    expect(runtime.getState("/items")).toEqual(["a", "b"]);
  });

  it("blocks prototype pollution in STATE_SNAPSHOT and RFC 6902 STATE_DELTA", () => {
    const runtime = createToneRendererRuntime({
      spec: { root: "", elements: {} },
      catalog: toneCatalog,
    });
    const errors: AgUiAdapterError[] = [];
    const adapter = createToneAgUiAdapter({ runtime, onError: (e) => errors.push(e) });

    const pollutedSnapshot = JSON.parse(
      '{"safe":1,"__proto__":{"pwned":true},"nested":{"constructor":{"prototype":{"bad":1}}}}'
    ) as Record<string, unknown>;

    adapter.pushEvent({ type: "STATE_SNAPSHOT", snapshot: pollutedSnapshot });
    adapter.pushEvent({
      type: "STATE_DELTA",
      delta: [
        { op: "add", path: "/__proto__/polluted", value: true },
        { op: "replace", path: "/constructor/prototype/polluted", value: true },
        { op: "add", path: "/validKey", value: "ok" },
      ],
    });

    expect(({} as Record<string, unknown>).pwned).toBeUndefined();
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(runtime.getState("/safe")).toBe(1);
    expect(runtime.getState("/validKey")).toBe("ok");
    expect(errors.filter((e) => e.code === "FORBIDDEN_STATE_PATH").length).toBeGreaterThanOrEqual(
      3
    );

    // Direct applyAgUiStateDelta test for move/copy/remove/test
    const direct = applyAgUiStateDelta({ a: 1, b: 2 }, [
      { op: "test", path: "/a", value: 1 },
      { op: "copy", from: "/a", path: "/c" },
      { op: "move", from: "/b", path: "/d" },
      { op: "remove", path: "/a" },
    ]);
    expect(direct.errors).toHaveLength(0);
    expect(direct.state).toEqual({ c: 1, d: 2 });
  });

  it("deduplicates OpenAI Responses API full-snapshot TOOL_CALL_ARGS via argsEmittedSoFar while preserving normal incremental deltas", () => {
    const toolEvents: Array<{ phase: string; delta?: string; args: string }> = [];
    const adapter = createToneAgUiAdapter({
      onToolCall: (tc, meta) => {
        toolEvents.push({ phase: meta.phase, delta: meta.delta, args: tc.args });
      },
    });

    // Case A: OpenAI Responses snapshot-style re-emission
    adapter.pushEvent({
      type: "TOOL_CALL_START",
      toolCallId: "call_responses",
      toolCallName: "get_weather",
    });
    adapter.pushEvent({
      type: "TOOL_CALL_ARGS",
      toolCallId: "call_responses",
      delta: '{"city":"To',
    });
    adapter.pushEvent({
      type: "TOOL_CALL_ARGS",
      toolCallId: "call_responses",
      delta: '{"city":"Tokyo"}', // full snapshot prefix match -> only suffix 'kyo"}' appended
    });
    adapter.pushEvent({
      type: "TOOL_CALL_ARGS",
      toolCallId: "call_responses",
      delta: '{"city":"Tokyo"}', // exact duplicate -> completely ignored
    });
    adapter.pushEvent({ type: "TOOL_CALL_END", toolCallId: "call_responses" });
    adapter.pushEvent({
      type: "TOOL_CALL_RESULT",
      toolCallId: "call_responses",
      content: '{"tempC":22}',
    });

    // Case B: Standard incremental append-only deltas
    adapter.pushEvent({
      type: "TOOL_CALL_START",
      toolCallId: "call_incremental",
      toolCallName: "search_docs",
    });
    adapter.pushEvent({
      type: "TOOL_CALL_ARGS",
      toolCallId: "call_incremental",
      delta: '{"query":',
    });
    adapter.pushEvent({
      type: "TOOL_CALL_ARGS",
      toolCallId: "call_incremental",
      delta: '"tone ui"}',
    });
    adapter.pushEvent({ type: "TOOL_CALL_END", toolCallId: "call_incremental" });

    const snap = adapter.getSnapshot();
    const responsesTc = snap.toolCalls.find((t) => t.id === "call_responses")!;
    expect(responsesTc.args).toBe('{"city":"Tokyo"}');
    expect(responsesTc.parsedArgs).toEqual({ city: "Tokyo" });
    expect(responsesTc.status).toBe("completed");
    expect(responsesTc.result).toBe('{"tempC":22}');

    // Exact duplicate snapshot did not fire a redundant args callback
    const responsesArgCallbacks = toolEvents.filter(
      (e) => e.phase === "args" && e.args.includes("city")
    );
    expect(responsesArgCallbacks.map((e) => e.delta)).toEqual(['{"city":"To', 'kyo"}']);

    const incrementalTc = snap.toolCalls.find((t) => t.id === "call_incremental")!;
    expect(incrementalTc.args).toBe('{"query":"tone ui"}');
    expect(incrementalTc.parsedArgs).toEqual({ query: "tone ui" });
    expect(incrementalTc.status).toBe("executing");
  });

  it("consumes ReadableStream<Uint8Array> with multi-byte UTF-8 splits and handles MESSAGES_SNAPSHOT & RUN_ERROR", async () => {
    const ssePayload = [
      'data: {"type":"RUN_STARTED","runId":"r-stream"}',
      "",
      'data: {"type":"MESSAGES_SNAPSHOT","messages":[{"id":"u1","role":"user","content":"你好"}]}',
      "",
      'data: {"type":"TEXT_MESSAGE_START","messageId":"a1","role":"assistant"}',
      "",
      'data: {"type":"TEXT_MESSAGE_CONTENT","messageId":"a1","delta":"中文流式输出测试"}',
      "",
      'data: {"type":"TEXT_MESSAGE_END","messageId":"a1"}',
      "",
      'data: {"type":"RUN_FINISHED","runId":"r-stream"}',
      "",
    ].join("\n");

    const encoded = new TextEncoder().encode(ssePayload);
    // Split every 5 bytes so multi-byte UTF-8 Chinese chars cross chunk boundaries
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (let i = 0; i < encoded.length; i += 5) {
          controller.enqueue(encoded.slice(i, i + 5));
        }
        controller.close();
      },
    });

    const adapter = createToneAgUiAdapter();
    const snap = await adapter.consumeStream(stream);

    expect(snap.status).toBe("finished");
    expect(snap.messages).toHaveLength(2);
    expect(snap.messages[0]!.content).toBe("你好");
    expect(snap.messages[1]!.content).toBe("中文流式输出测试");
    expect(snap.messages[1]!.isComplete).toBe(true);

    // RUN_ERROR marks in-flight tool calls as error
    const errAdapter = createToneAgUiAdapter();
    errAdapter.pushEvent({
      type: "TOOL_CALL_START",
      toolCallId: "t-hang",
      toolCallName: "slow_op",
    });
    errAdapter.pushEvent({ type: "RUN_ERROR", message: "Upstream timeout", code: "TIMEOUT" });
    const errSnap = errAdapter.getSnapshot();
    expect(errSnap.status).toBe("error");
    expect(errSnap.toolCalls[0]!.status).toBe("error");
    expect(errSnap.errors[0]!.code).toBe("RUN_ERROR");
  });

  it("handles TOOL_CALL_CHUNK, TEXT_MESSAGE_CHUNK, AsyncIterable streams, AbortSignal, STATE_SNAPSHOT key removal, subscribe, and reset", async () => {
    const runtime = createToneRendererRuntime({
      spec: { root: "", elements: {} },
      catalog: toneCatalog,
    });
    const notifications: number[] = [];
    const adapter = createToneAgUiAdapter({ runtime });
    const unsub = adapter.subscribe((snap) => notifications.push(snap.messages.length));

    // AsyncIterable source with combined chunk events
    async function* sseGenerator(): AsyncGenerator<string> {
      yield 'data: {"type":"STATE_SNAPSHOT","snapshot":{"a":1,"oldKey":"gone"}}\n\n';
      yield 'data: {"type":"STATE_SNAPSHOT","snapshot":{"a":2}}\n\n';
      yield 'data: {"type":"TEXT_MESSAGE_CHUNK","messageId":"c1","delta":"Hi "}\n\n';
      yield 'data: {"type":"TEXT_MESSAGE_CHUNK","messageId":"c1","delta":"there"}\n\n';
      yield 'data: {"type":"TOOL_CALL_CHUNK","toolCallId":"tc1","toolCallName":"fetch","delta":"{\\"id\\":1}"}\n\n';
    }

    const snap = await adapter.consumeStream(sseGenerator());
    expect(notifications.length).toBeGreaterThan(0);
    expect(snap.messages[0]!.content).toBe("Hi there");
    expect(snap.toolCalls[0]!.parsedArgs).toEqual({ id: 1 });
    expect(runtime.getState("/a")).toBe(2);
    expect(runtime.getState("/oldKey")).toBeUndefined();

    // AbortSignal stops consumption cleanly
    const controller = new AbortController();
    controller.abort();
    const abortedAdapter = createToneAgUiAdapter();
    async function* infiniteStream(): AsyncGenerator<string> {
      yield 'data: {"type":"TEXT_MESSAGE_CHUNK","messageId":"x","delta":"never"}\n\n';
    }
    const abortedSnap = await abortedAdapter.consumeStream(infiniteStream(), {
      signal: controller.signal,
    });
    expect(abortedSnap.messages).toHaveLength(0);

    // Reset clears adapter state
    unsub();
    const resetSnap = adapter.reset();
    expect(resetSnap.status).toBe("idle");
    expect(resetSnap.messages).toHaveLength(0);
    expect(resetSnap.toolCalls).toHaveLength(0);
  });
});
