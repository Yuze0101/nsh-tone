// Theme toggle: stores the choice, flips `data-theme` on <html>, and tells
// every demo iframe and the playground (same origin) to switch appearance.
const root = document.documentElement;
/** Minimum preview height (px) of a demo iframe before and after measurement. */
const DEMO_MIN_HEIGHT = 180;

function theme(): "light" | "dark" {
  return root.dataset.theme === "dark" ? "dark" : "light";
}

function pushTheme(): void {
  const dark = theme() === "dark";
  document.querySelectorAll<HTMLElement>("[data-icon-light]").forEach((el) => (el.style.display = dark ? "none" : ""));
  document.querySelectorAll<HTMLElement>("[data-icon-dark]").forEach((el) => (el.style.display = dark ? "" : "none"));
  document.querySelectorAll<HTMLIFrameElement>("iframe[data-demo-frame], iframe[data-pg-frame]").forEach((frame) => {
    try {
      frame.contentWindow?.postMessage({ type: "theme", theme: theme() }, location.origin);
    } catch {}
  });
}

document.addEventListener("click", (event) => {
  const target = (event.target as Element | null)?.closest?.("[data-theme-toggle]");
  if (!target) return;
  const next = theme() === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("nsh-tone-theme", next);
  } catch {}
  pushTheme();
});

window.addEventListener("message", (event) => {
  if (event.origin !== location.origin) return;
  const data = event.data ?? {};
  if (data.source !== "nsh-tone-player") return;
  if (data.type === "height" && typeof data.height === "number") {
    for (const frame of document.querySelectorAll<HTMLIFrameElement>("iframe[data-demo-frame]")) {
      if (frame.contentWindow === event.source) {
        // Demos with scrolling containers report the full scroll height; cap
        // the frame a little above the viewport height so tall tables show a
        // scrollable window instead of a very tall card, and give the window
        // enough room for the last row to be visible in a screenshot. A demo
        // that has not drawn its content yet reports a tiny height; keep the
        // frame at least DEMO_MIN_HEIGHT so the viewport has room to lay out
        // and later measurements can grow it.
        const max = Math.max(640, Math.round(window.innerHeight * 0.72));
        const h = Math.max(DEMO_MIN_HEIGHT, Math.min(max, Math.ceil(data.height) + 24));
        frame.style.height = `${h}px`;
        frame.dataset.measured = "1";
      }
    }
  }
  if (data.type === "ready") {
    // A frame that just loaded: hand it the current theme and ask for its size.
    for (const frame of document.querySelectorAll<HTMLIFrameElement>("iframe[data-demo-frame], iframe[data-pg-frame]")) {
      if (frame.contentWindow === event.source) {
        try {
          frame.contentWindow?.postMessage({ type: "theme", theme: theme() }, location.origin);
        } catch {}
      }
    }
  }
  if (data.type === "rendered" || data.type === "height") {
    for (const frame of document.querySelectorAll<HTMLIFrameElement>("iframe[data-demo-frame]")) {
      if (frame.contentWindow === event.source) frame.parentElement?.classList.add("is-ready");
    }
  }
  if (data.type === "error") {
    for (const frame of document.querySelectorAll<HTMLIFrameElement>("iframe[data-demo-frame]")) {
      if (frame.contentWindow === event.source) frame.parentElement?.classList.add("is-error");
    }
  }
});

pushTheme();
setTimeout(pushTheme, 300);
