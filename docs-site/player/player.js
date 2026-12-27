// NSH Tone docs player: runs a demo module (`demos/<id>.js`, built by
// `scripts/build-demos.mjs` from `gallery/src/demos/<id>.tsx`) or the
// Playground's TSX (`?playground`, compiled by `nsh-playground.wasm`) on the
// NSH web runtime (`nsh.js` + `nsh.wasm`). Same-origin only: the docs site
// embeds it in iframes of its own pages and reads the content height.
import { createPlayer } from "./nsh.js";

const params = new URLSearchParams(location.search);
const playground = params.has("playground");
const theme = params.get("theme");
const status = document.getElementById("status");
const post = (message) => {
  if (parent !== window) parent.postMessage({ source: "nsh-tone-player", ...message }, "*");
};

const options = {
  dialogs: "viewport",
  assetBase: new URL("assets/", location.href).href,
  wasm: playground ? "./nsh-playground.wasm" : "./nsh.wasm",
  data: { syntaxes: "./nsh-syntaxes.bin" },
  embedded: true,
  history: false,
  onError: (message) => post({ type: "runtime-error", message }),
  onLog: (level, message) => post({ type: "log", level, message }),
};
if (theme === "dark" || theme === "light") options.dark = theme === "dark";

let loading;
const ready = () => (loading ??= createPlayer(document.getElementById("app"), options));

// Content height of a running demo: the bottom of the lowest drawn view, so
// the embedding page can size the iframe to the demo instead of guessing.
function measure() {
  const app = document.getElementById("app");
  if (!app) return 0;
  const full = window.innerHeight;
  let bottom = 0;
  const walk = (el, clip) => {
    const r = el.getBoundingClientRect();
    let inner = clip;
    if (r.height >= full * 0.9) {
      const hidden = el.classList?.contains("nsh-scroll") ? el.scrollHeight - el.clientHeight : 0;
      if (hidden > 1) bottom = Math.max(bottom, full + hidden);
    } else if (r.width > 0 && r.height > 0) {
      const style = getComputedStyle(el);
      const draws = el.childElementCount === 0 || style.backgroundColor !== "rgba(0, 0, 0, 0)";
      if (draws && r.top < Math.min(full, clip)) bottom = Math.max(bottom, Math.min(full, clip, r.bottom));
      if (style.overflowY !== "visible") inner = Math.min(clip, r.bottom);
    }
    for (const child of el.children) walk(child, inner);
  };
  walk(app, Infinity);
  return Math.ceil(bottom);
}

function scheduleMeasure() {
  setTimeout(() => {
    const h = measure();
    if (h > 0) post({ type: "height", height: h });
  }, 120);
}

async function runDemo() {
  const name = decodeURIComponent(location.hash.slice(1)) || "";
  if (!name) return;
  try {
    const p = await ready();
    status.style.display = "none";
    await p.runModule(new URL(`demos/${encodeURIComponent(name)}.js`, location.href).href);
    scheduleMeasure();
    post({ type: "rendered", name });
  } catch (err) {
    status.textContent = String(err?.message ?? err);
    status.style.display = "";
    post({ type: "error", message: String(err?.message ?? err) });
  }
}

let runs = 0;
// `console.log` and uncaught errors of playground apps go to the page's output.
const reportConsole = (level, args) => {
  try {
    post({ type: "log", level, message: args.map((a) => (typeof a === "string" ? a : JSON.stringify(a))).join(" ") });
  } catch {}
};
for (const level of ["log", "info", "warn", "error"]) {
  const original = console[level].bind(console);
  console[level] = (...args) => {
    original(...args);
    if (playground) reportConsole(level, args);
  };
}
window.addEventListener("error", (event) => {
  if (playground && event.message) reportConsole("error", [event.message]);
});
window.addEventListener("unhandledrejection", (event) => {
  if (playground) reportConsole("error", [String(event.reason?.message ?? event.reason)]);
});

async function runSource(source, name) {
  const run = ++runs; // eslint-disable-line no-unused-vars
  try {
    const p = await ready();
    status.style.display = "none";
    const compiled = p.compile(source, name ?? "App.tsx");
    if (compiled.error) {
      if (run === runs) post({ type: "compiled", error: String(compiled.error) });
      return;
    }
    if (run !== runs) return;
    // Apply the Tone theme before the app mounts: `applyToneTheme()` runs at
    // the top of the module, after the hoisted imports. The compiled module's
    // own imports of `nsh-tone` resolve through the import map entry the
    // runtime installs (`imports`); the library's transitive `nsh` / `nsh/base`
    // imports resolve to the runtime's facades.
    const wrapped = `import { applyToneTheme } from "nsh-tone";\napplyToneTheme();\n${compiled.code}`;
    const url = URL.createObjectURL(new Blob([wrapped], { type: "text/javascript" }));
    try {
      await p.runModule(url, {
        appId: "com.nshtone.playground",
        imports: { "nsh-tone": new URL("./lib/nsh-tone.js", location.href).href },
      });
      if (run === runs) post({ type: "compiled", error: null });
      scheduleMeasure();
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch (err) {
    if (run === runs) post({ type: "compiled", error: String(err?.message ?? err) });
  }
}

addEventListener("message", async (event) => {
  const data = event.data ?? {};
  if (data.type === "theme" && (data.theme === "dark" || data.theme === "light")) {
    // The embedding page's theme also paints the iframe's own backdrop, so a
    // demo's transparent root shows the matching page colour (no flash on toggle).
    document.documentElement.style.background = data.theme === "dark" ? "#0f0f10" : "#ffffff";
    try {
      const p = await ready();
      p.setDark(data.theme === "dark");
      scheduleMeasure();
    } catch {}
  }
  if (data.type === "run" && playground && typeof data.source === "string") {
    await runSource(data.source, data.name);
  }
  if (data.type === "measure") scheduleMeasure();
});

if (playground) {
  ready().then(
    () => {
      status.textContent = "";
      post({ type: "ready" });
    },
    (err) => {
      status.textContent = String(err?.message ?? err);
      post({ type: "ready", error: String(err?.message ?? err) });
    }
  );
} else {
  runDemo();
}
