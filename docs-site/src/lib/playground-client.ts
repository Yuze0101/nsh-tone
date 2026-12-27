// The Playground page: a TSX editor beside the web player iframe
// (`play/index.html?playground`), which compiles the source with
// `nsh-playground.wasm` and runs it on the browser's JavaScript engine.
// `nsh-tone` resolves through the player's import map to `play/lib/nsh-tone.js`.
interface PlaygroundCopy {
  ready: string;
  compiled: string;
  error: string;
  empty: string;
}

const root = document.querySelector<HTMLElement>("[data-playground]");
if (root) {
  const hasPlayer = root.dataset.hasPlayer === "1" || root.dataset.hasPlayer === "true";
  const frame = root.querySelector<HTMLIFrameElement>("[data-pg-frame]")!;
  const editor = root.querySelector<HTMLTextAreaElement>("[data-pg-editor]")!;
  const output = root.querySelector<HTMLElement>("[data-pg-output]")!;
  const status = root.querySelector<HTMLElement>("[data-pg-status]")!;
  const example = root.querySelector<HTMLSelectElement>("[data-pg-example]")!;
  const runButton = root.querySelector<HTMLButtonElement>("[data-pg-run]")!;
  const resetButton = root.querySelector<HTMLButtonElement>("[data-pg-reset]")!;
  const themeButton = root.querySelector<HTMLButtonElement>("[data-pg-theme]")!;
  const examplesEl = root.querySelector<HTMLScriptElement>("[data-pg-examples]");
  const examples: Record<string, string> = examplesEl ? JSON.parse(examplesEl.textContent || "{}") : {};
  const copy: PlaygroundCopy = {
    ready: status.textContent || "Loading runtime…",
    compiled: "Compiled and running",
    error: "Compile error",
    empty: output.textContent || "",
  };
  const STORAGE_KEY = "nsh-tone-playground-code";

  let ready = false;
  let dark = document.documentElement.dataset.theme !== "light";
  let lines: Array<{ level: string; message: string }> = [];
  let timer: number | undefined;

  function renderOutput() {
    if (lines.length === 0) {
      output.textContent = copy.empty;
      return;
    }
    output.innerHTML = "";
    for (const line of lines.slice(-40)) {
      const div = document.createElement("div");
      if (line.level === "error") div.className = "err";
      div.textContent = line.message;
      output.append(div);
    }
  }

  function send() {
    if (!hasPlayer) return;
    lines = [];
    renderOutput();
    status.textContent = "Compiling…";
    frame.contentWindow?.postMessage({ type: "run", source: editor.value, name: "App.tsx" }, location.origin);
  }

  function schedule() {
    window.clearTimeout(timer);
    timer = window.setTimeout(send, 700);
  }

  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin) return;
    const data = event.data ?? {};
    if (data.source !== "nsh-tone-player") return;
    if (data.type === "ready") {
      ready = true;
      if (data.error) {
        status.textContent = "Runtime unavailable";
        lines.push({ level: "error", message: String(data.error) });
        renderOutput();
        return;
      }
      status.textContent = hasPlayer ? copy.compiled : copy.ready;
      send();
    }
    if (data.type === "compiled") {
      status.textContent = data.error ? copy.error : copy.compiled;
      if (data.error) lines.push({ level: "error", message: String(data.error) });
      renderOutput();
    }
    if (data.type === "log" && typeof data.message === "string") {
      if (data.message === "Compiling…") return;
      lines.push({ level: String(data.level || "log"), message: data.message });
      renderOutput();
    }
    if (data.type === "runtime-error" && typeof data.message === "string") {
      lines.push({ level: "error", message: data.message });
      renderOutput();
    }
  });

  editor.addEventListener("input", schedule);
  editor.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      schedule();
    }
    if (event.key === "Tab") {
      event.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = editor.value.slice(0, start) + "  " + editor.value.slice(end);
      editor.selectionStart = editor.selectionEnd = start + 2;
    }
  });
  runButton.addEventListener("click", send);
  example.addEventListener("change", () => {
    editor.value = examples[example.value] ?? editor.value;
    try {
      localStorage.setItem(STORAGE_KEY, editor.value);
    } catch {}
    schedule();
  });
  resetButton.addEventListener("click", () => {
    editor.value = examples[example.value] ?? "";
    try {
      localStorage.setItem(STORAGE_KEY, editor.value);
    } catch {}
    schedule();
  });
  themeButton.addEventListener("click", () => {
    dark = !dark;
    frame.contentWindow?.postMessage({ type: "theme", theme: dark ? "dark" : "light" }, location.origin);
  });

  const params = new URLSearchParams(location.search);
  const demo = params.get("demo");
  if (demo) {
    // Deep link from a component page: load that component's gallery demo source.
    fetch(`../play/demos/${encodeURIComponent(demo)}.js`, { method: "HEAD" })
      .catch(() => null);
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const hash = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (hash && hash.length > 0) editor.value = hash;
    else if (saved && !example.value) editor.value = saved;
  } catch {}
  const pushTheme = () => {
    dark = document.documentElement.dataset.theme !== "light";
    frame.contentWindow?.postMessage({ type: "theme", theme: dark ? "dark" : "light" }, location.origin);
  };
  frame.addEventListener("load", () => {
    if (!hasPlayer) return;
    pushTheme();
  });
  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin) return;
    if (event.data?.source === "nsh-tone-player" && event.data.type === "ready") setTimeout(pushTheme, 0);
  });
  // The page's theme toggle broadcasts to demo frames; mirror it here too.
  new MutationObserver(pushTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (!ready && !hasPlayer) status.textContent = copy.ready;
}
