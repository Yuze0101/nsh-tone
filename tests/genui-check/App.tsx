import { computed, mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneSpecRenderer,
  type ToneRendererRuntime,
  type ToneSpec,
  type ToneValidationViolation,
} from "nsh-tone/genui";

const mainSpec: ToneSpec = {
  root: "page",
  state: {
    email: "",
    notes: "",
    notify: false,
    agree: false,
    volume: 40,
    choice: "a",
    seg: "list",
    tab: "overview",
    open: false,
    openSections: [],
    items: ["One", "Two", "Three"],
  },
  elements: {
    page: {
      type: "Stack",
      props: { direction: "vertical", gap: "sm" },
      children: [
        "heading",
        "hero-card",
        "actions",
        "fields",
        "controls",
        "feedback",
        "tabs",
        "accordion",
        "breadcrumb",
        "repeat-list",
      ],
    },
    heading: { type: "Text", props: { content: "GenUI Core Showcase", variant: "heading" } },
    "hero-card": {
      type: "Card",
      props: { title: "Account", description: "Manage your profile" },
      children: ["card-text", "card-badge"],
    },
    "card-text": { type: "Text", props: { content: "Rendered by ToneSpecRenderer.", variant: "body" } },
    "card-badge": { type: "Badge", props: { label: "Beta", tone: "info", icon: "check" } },
    actions: {
      type: "Stack",
      props: { direction: "horizontal", gap: "sm", align: "center" },
      children: ["notify-button", "submit-button", "delete-button", "toggle-button"],
    },
    "notify-button": {
      type: "Button",
      props: { label: "Notify", variant: "primary" },
      on: { press: { action: "notify", params: { title: { $template: "hello ${/email}" } } } },
    },
    "submit-button": {
      type: "Button",
      props: { label: "Submit", variant: "secondary" },
      on: {
        press: {
          action: "submitForm",
          params: { formId: "profile", payload: { email: { $state: "/email" } } },
        },
      },
    },
    "delete-button": {
      type: "Button",
      props: { label: "Delete", variant: "destructive" },
      on: {
        press: {
          action: "deleteResource",
          params: { resourceType: "deployment", resourceId: "dep-1" },
        },
      },
    },
    "toggle-button": {
      type: "Button",
      props: { label: "Toggle notify", variant: "ghost" },
      on: { press: { action: "toggleState", params: { statePath: "/notify" } } },
    },
    fields: {
      type: "Stack",
      props: { direction: "vertical", gap: "sm" },
      children: ["label-demo", "email-input", "notes-input", "choice-select", "seg-control"],
    },
    "label-demo": { type: "Label", props: { text: "Contact", required: true } },
    "email-input": {
      type: "Input",
      props: {
        label: "Email",
        value: { $bindState: "/email" },
        placeholder: "you@example.com",
        type: "email",
        clearable: true,
        name: "email",
      },
      validate: { required: true, email: true },
    },
    "notes-input": {
      type: "Textarea",
      props: {
        label: "Notes",
        value: { $bindState: "/notes" },
        placeholder: "Write notes",
        rows: 2,
        maxLength: 80,
        showCount: true,
        name: "notes",
      },
    },
    "choice-select": {
      type: "Select",
      props: {
        label: "Choice",
        value: { $bindState: "/choice" },
        options: [
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ],
        placeholder: "Pick one",
      },
    },
    "seg-control": {
      type: "SegmentedControl",
      props: {
        options: [
          { value: "list", label: "List" },
          { value: "grid", label: "Grid" },
        ],
        value: { $bindState: "/seg" },
        ariaLabel: "View mode",
      },
    },
    controls: {
      type: "Stack",
      props: { direction: "vertical", gap: "sm" },
      children: ["notify-switch", "agree-check", "volume-slider", "progress", "meter"],
    },
    "notify-switch": {
      type: "Switch",
      props: { checked: { $bindState: "/notify" }, label: "Notify me", description: "Send updates" },
    },
    "agree-check": {
      type: "Checkbox",
      props: { checked: { $bindState: "/agree" }, label: "I agree", description: "Terms apply" },
    },
    "volume-slider": {
      type: "Slider",
      props: { value: { $bindState: "/volume" }, min: 0, max: 100, label: "Volume", showValue: true },
    },
    progress: {
      type: "Progress",
      props: { value: { $state: "/volume" }, max: 100, label: "Volume level" },
    },
    meter: { type: "Meter", props: { value: 72, label: "Quota", tone: "success" } },
    feedback: {
      type: "Stack",
      props: { direction: "vertical", gap: "sm" },
      children: ["info-alert", "note-callout", "warn-banner", "details", "meta-row", "separator-demo"],
    },
    "info-alert": {
      type: "Alert",
      props: { tone: "info", title: "Heads up", message: "Read me", dismissible: true },
      on: { dismiss: { action: "notify", params: { title: "alert-dismissed" } } },
    },
    "note-callout": {
      type: "Callout",
      props: {
        tone: "neutral",
        title: "Note",
        message: "A callout body",
        cite: "Docs",
        collapsible: true,
        open: { $bindState: "/open" },
      },
    },
    "warn-banner": {
      type: "Banner",
      props: { tone: "warning", title: "Notice", message: "Banner text", dismissible: true },
      on: { dismiss: { action: "notify", params: { title: "banner-dismissed" } } },
    },
    details: {
      type: "Collapsible",
      props: { trigger: "Details", open: { $bindState: "/open" } },
      children: ["details-text"],
    },
    "details-text": { type: "Text", props: { content: "Hidden detail content", variant: "caption" } },
    "meta-row": {
      type: "Stack",
      props: { direction: "horizontal", gap: "sm", align: "center" },
      children: ["meta-stable", "kbd", "avatar", "skeleton"],
    },
    "meta-stable": { type: "Badge", props: { label: "Stable", tone: "success" } },
    kbd: { type: "Kbd", props: { keys: "⌘ K" } },
    skeleton: { type: "Skeleton", props: { variant: "text", lines: 1 } },
    avatar: {
      type: "Avatar",
      props: { name: "Ada Lovelace", status: "online", statusLabel: "Online", size: "md" },
    },
    "separator-demo": { type: "Separator", props: { label: "or" } },
    tabs: {
      type: "Tabs",
      props: {
        items: [
          { value: "overview", label: "Overview" },
          { value: "details", label: "Details" },
        ],
        value: { $bindState: "/tab" },
        ariaLabel: "Sections",
      },
      children: ["tab-overview", "tab-details"],
    },
    "tab-overview": {
      type: "Text",
      props: { content: "Overview panel from slot", variant: "body" },
      slot: "overview",
    },
    "tab-details": {
      type: "Text",
      props: { content: "Details panel from slot", variant: "body" },
      slot: "details",
    },
    accordion: {
      type: "Accordion",
      props: {
        items: [
          { id: "s1", title: "Section one", content: "First section body", meta: "1" },
          { id: "s2", title: "Section two", content: "Second section body" },
        ],
        type: "single",
        value: { $bindState: "/openSections" },
      },
    },
    breadcrumb: {
      type: "Breadcrumb",
      props: {
        items: [{ label: "Home", href: "/" }, { label: "Projects" }, { label: "Core" }],
        ariaLabel: "Breadcrumb trail",
      },
      on: { navigate: { action: "navigate", params: { to: "/projects", label: "Projects" } } },
    },
    "repeat-list": {
      type: "Stack",
      props: { direction: "vertical", gap: "xs" },
      children: ["row"],
    },
    row: {
      type: "Text",
      repeat: { statePath: "/items" },
      props: { content: { $template: "Item ${$item} #${$index}" }, variant: "caption" },
    },
  },
};

const updatedSpec: ToneSpec = {
  ...mainSpec,
  elements: {
    ...mainSpec.elements,
    heading: { type: "Text", props: { content: "Updated heading", variant: "heading" } },
  },
};

function App() {
  const logs = signal<string[]>([]);
  const stateText = signal("{}");
  const violations = signal<string[]>([]);
  const runtimeSig = signal<ToneRendererRuntime | undefined>(undefined);
  const approveNext = signal(false);
  const approvals = signal(0);
  const specMode = signal(0);
  const activeSpec = computed<ToneSpec>(() => (specMode() === 0 ? mainSpec : updatedSpec));

  const log = (entry: string) => logs.update((list) => [...list, entry]);

  const streamNote = () => {
    const runtime = runtimeSig();
    if (!runtime) return;
    runtime.applyPatch({
      op: "add",
      path: "/elements/stream-note",
      value: { type: "Text", props: { content: "Streamed note", variant: "caption" } },
    });
    runtime.applyPatch({ op: "add", path: "/elements/page/children/-", value: "stream-note" });
  };

  return (
    <View testID="fixture-root" style={{ flex: 1, padding: 16, gap: 10 }}>
      <View testID="toolbar" style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <View
          testID="toggle-approve"
          accessibilityLabel="Toggle approval"
          style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: "#d4d4d8" }}
          onPress={() => approveNext.update((v) => !v)}
        >
          <Text>{`Approval: ${approveNext() ? "approve" : "deny"}`}</Text>
        </View>
        <View
          testID="stream-note-button"
          accessibilityLabel="Stream note"
          style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: "#d4d4d8" }}
          onPress={streamNote}
        >
          <Text>Stream note</Text>
        </View>
        <View
          testID="swap-spec-button"
          accessibilityLabel="Swap heading"
          style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: "#d4d4d8" }}
          onPress={() => specMode.set(1)}
        >
          <Text>Swap heading</Text>
        </View>
        <Text testID="approvals">{`Approvals: ${approvals()}`}</Text>
      </View>
      <Text testID="genui-log">{logs().join("|")}</Text>
      <Text testID="genui-violations">{violations().join("|")}</Text>
      <Text testID="genui-state">{stateText()}</Text>
      <ToneSpecRenderer
        testID="main"
        spec={activeSpec()}
        actionHandlers={{
          notify: (params) => {
            log(`notify:${String(params.title ?? "")}`);
          },
          submitForm: (params) => {
            const payload = (params.payload ?? {}) as Record<string, unknown>;
            log(`submit:${String(params.formId ?? "")}:${String(payload.email ?? "")}`);
          },
          navigate: (params) => {
            log(`navigate:${String(params.to ?? "")}`);
          },
          deleteResource: (params) => {
            log(`delete:${String(params.resourceType ?? "")}:${String(params.resourceId ?? "")}`);
          },
        }}
        onApprovalRequired={() => {
          approvals.update((n) => n + 1);
          return approveNext();
        }}
        onStateChange={(nextState) => {
          stateText.set(JSON.stringify(nextState));
        }}
        onValidationError={(violation: ToneValidationViolation) => {
          violations.update((list) => [...list, violation.code]);
        }}
        onRuntimeReady={(runtime) => {
          runtimeSig.set(runtime);
          stateText.set(JSON.stringify(runtime.getState()));
        }}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <App />
  </Window>
));
