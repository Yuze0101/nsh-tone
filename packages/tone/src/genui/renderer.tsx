/**
 * NSH GenUI spec renderer: executes a `ToneSpec` through the core
 * `createToneRendererRuntime` and renders the resolved tree with NSH TSX.
 *
 * The runtime owns validation, state, bindings, `$repeat` scopes, action
 * queues, approval gates, field/form validation and streaming monotonicity.
 * This component only bridges its immutable snapshots onto NSH signals:
 * - one runtime per surface, created once and disposed on unmount;
 * - a signal updated from `runtime.subscribe` drives reactive JSX bindings;
 * - children are keyed rows (`<Each>`), so snapshots patch props/text in place
 *   instead of rebuilding the subtree;
 * - each node dispatches events through the runtime's `node.emit`.
 */
import {
  cleanup,
  computed,
  effect,
  signal,
  Text,
  untracked,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import type { ToneCatalog } from "./catalog.ts";
import type { ToneFunctionMap, ToneSpec, ToneStateChange } from "./core/index.ts";
import {
  createToneRendererRuntime,
  type ToneActionHandler,
  type ToneApprovalHandler,
  type ToneGenUIEventBus,
  type ToneRendererRuntime,
  type ToneResolvedNode,
  type ToneValidationViolation,
} from "./core/index.ts";
import {
  toneCoreRegistry,
  type ToneComponentRenderContext,
  type ToneRegistry,
} from "./registry.tsx";

export interface ToneSpecRendererProps {
  /** The GenUI flat spec to render. Changing it replaces the runtime spec. */
  readonly spec: ToneSpec;
  /** Registry binding the catalog to NSH implementations (defaults to `toneCoreRegistry`). */
  readonly registry?: ToneRegistry;
  /** Initial runtime state (ignored after mount; use `state` sync APIs on the runtime). */
  readonly state?: Readonly<Record<string, unknown>>;
  readonly isStreaming?: boolean;
  readonly actionHandlers?: Readonly<Record<string, ToneActionHandler>>;
  readonly onStateChange?: (
    nextState: Readonly<Record<string, unknown>>,
    changes: readonly ToneStateChange[],
  ) => void;
  readonly onApprovalRequired?: ToneApprovalHandler;
  readonly allowDestructiveWithoutApproval?: boolean;
  readonly onValidationError?: (violation: ToneValidationViolation) => void;
  readonly eventBus?: ToneGenUIEventBus;
  readonly functions?: ToneFunctionMap;
  /** Custom fallback for a blocked/violating root or child. */
  readonly renderBlocked?: (violation: ToneValidationViolation) => JSX.Element | null;
  /** Custom fallback when an adapter throws while building a node. */
  readonly renderNodeError?: (error: Error, elementKey: string) => JSX.Element | null;
  /** Receives the live runtime (e.g. to stream patches or read state). */
  readonly onRuntimeReady?: (runtime: ToneRendererRuntime) => void;
  readonly testID?: string;
  readonly style?: ViewStyle;
}

interface RendererBridge {
  readonly runtime: ToneRendererRuntime;
  readonly registry: ToneRegistry;
  readonly renderBlocked: (violation: ToneValidationViolation) => JSX.Element;
  readonly renderNodeError: (error: Error, elementKey: string) => JSX.Element;
  readonly reportRenderError: (violation: ToneValidationViolation) => void;
}

function emptyFallback(): JSX.Element {
  return <View />;
}

function genTestID(node: ToneResolvedNode): string {
  const base = `genui-${node.elementKey.replace(/[^A-Za-z0-9_-]+/g, "-")}`;
  return node.repeatIndex !== undefined ? `${base}-r${node.repeatIndex}` : base;
}

function GenNode(props: { readonly node: () => ToneResolvedNode; readonly bridge: RendererBridge }): JSX.Element | null {
  const node = () => props.node();
  const current = node();
  const Impl = props.bridge.registry.get(current.type);

  if (!Impl) {
    const violation: ToneValidationViolation = {
      code: "UNKNOWN_COMPONENT",
      elementKey: current.elementKey,
      componentType: current.type,
      message: `Component "${current.type}" has no implementation in registry for "${props.bridge.registry.catalog.name}".`,
    };
    return (
      <If when={node().blocked} else={props.bridge.renderBlocked(violation)}>
        {() => props.bridge.renderBlocked(node().blocked!)}
      </If>
    );
  }

  const renderNodes = (
    nodes: () => readonly ToneResolvedNode[],
    keyPrefix = "",
  ): JSX.Element => (
    <Each of={nodes()} key={(child) => `${keyPrefix}${child.instanceKey}:${child.type}`}>
      {(child) => <GenNode node={child} bridge={props.bridge} />}
    </Each>
  );

  const childrenElement = (
    <Each of={node().children} key={(child) => `${child.instanceKey}:${child.type}`}>
      {(child) => <GenNode node={child} bridge={props.bridge} />}
    </Each>
  );

  const ctx: ToneComponentRenderContext = {
    node,
    props: () => node().props,
    bindings: () => node().bindings,
    emit: (eventName, eventPayload) => {
      void node()
        .emit(eventName, eventPayload)
        .catch(() => {});
    },
    elementKey: current.elementKey,
    instanceKey: current.instanceKey,
    fieldError: () => node().validationError,
    state: () => props.bridge.runtime.getState() as Readonly<Record<string, unknown>>,
    children: childrenElement,
    renderNodes,
    validateForm: (scope) => props.bridge.runtime.validateForm(scope),
    clearFieldErrors: (key) => props.bridge.runtime.clearFieldErrors(key),
    testID: genTestID(current),
  };

  let element: JSX.Element = emptyFallback();
  try {
    element = Impl(ctx);
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    const violation: ToneValidationViolation = {
      code: "INVALID_PROPS",
      elementKey: current.elementKey,
      componentType: current.type,
      message: `Component "${current.type}" (${current.elementKey}) threw during render: ${err.message}`,
    };
    props.bridge.reportRenderError(violation);
    element = props.bridge.renderNodeError(err, current.elementKey);
  }

  return (
    <If when={node().blocked} else={element}>
      {() => props.bridge.renderBlocked(node().blocked!)}
    </If>
  );
}

export function ToneSpecRenderer(props: ToneSpecRendererProps): JSX.Element {
  const initialRegistry = untracked(() => props.registry ?? toneCoreRegistry);
  const initialSpec = untracked(() => props.spec);
  const initialStreaming = untracked(() => !!props.isStreaming);

  const runtime = createToneRendererRuntime({
    spec: initialSpec,
    catalog: initialRegistry.catalog as ToneCatalog,
    initialState: untracked(() => props.state),
    isStreaming: initialStreaming,
    actionHandlers: untracked(() => props.actionHandlers),
    functions: untracked(() => props.functions),
    eventBus: untracked(() => props.eventBus),
    onApprovalRequired: untracked(() => props.onApprovalRequired),
    allowDestructiveWithoutApproval: untracked(() => !!props.allowDestructiveWithoutApproval),
    onStateChange: (nextState, changes) => props.onStateChange?.(nextState, changes),
    onValidationError: (violation) => props.onValidationError?.(violation),
  });

  const snapshot = signal(runtime.getSnapshot());
  const unsubscribe = runtime.subscribe(() => {
    snapshot.set(runtime.getSnapshot());
  });
  cleanup(() => {
    unsubscribe();
    runtime.dispose();
  });

  const ready = untracked(() => props.onRuntimeReady);
  if (ready) ready(runtime);

  // Keep the runtime synchronized with reactive spec/streaming/options props.
  let syncedSpec = initialSpec;
  effect(() => {
    const nextSpec = props.spec;
    if (nextSpec !== syncedSpec) {
      syncedSpec = nextSpec;
      untracked(() => runtime.setSpec(nextSpec, { isStreaming: !!props.isStreaming }));
    }
  });
  effect(() => {
    const streaming = !!props.isStreaming;
    if (runtime.getSnapshot().isStreaming !== streaming) {
      untracked(() => runtime.setStreaming(streaming));
    }
  });
  effect(() => {
    runtime.updateOptions({
      actionHandlers: props.actionHandlers,
      onStateChange: (nextState, changes) => props.onStateChange?.(nextState, changes),
      onApprovalRequired: props.onApprovalRequired,
      allowDestructiveWithoutApproval: !!props.allowDestructiveWithoutApproval,
      onValidationError: (violation) => props.onValidationError?.(violation),
    });
  });

  const bridge: RendererBridge = {
    runtime,
    registry: initialRegistry,
    renderBlocked: (violation) => props.renderBlocked?.(violation) ?? emptyFallback(),
    renderNodeError: (error, elementKey) =>
      props.renderNodeError?.(error, elementKey) ?? emptyFallback(),
    reportRenderError: (violation) => {
      runtime.events.emit("render:error", { timestamp: Date.now(), violation });
      props.onValidationError?.(violation);
    },
  };

  const roots = computed(() => {
    const tree = snapshot().tree;
    return tree ? [tree] : [];
  });

  const rootStyle = (): ViewStyle => ({
    flexDirection: "column",
    minWidth: 0,
    ...(props.style ?? {}),
  });

  return (
    <View testID={untracked(() => props.testID) ?? "genui-root"} style={rootStyle()}>
      <If when={snapshot().rootViolation}>
        {() => bridge.renderBlocked(snapshot().rootViolation!)}
      </If>
      <Each of={roots()} key={(root) => `${root.instanceKey}:${root.type}`}>
        {(root) => <GenNode node={root} bridge={bridge} />}
      </Each>
    </View>
  );
}

export default ToneSpecRenderer;
