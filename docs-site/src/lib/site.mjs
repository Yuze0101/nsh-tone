/** Published address, title and copy of the NSH Tone docs site. */
export const SITE_ORIGIN = "https://yuze0101.github.io";
/** The repository's GitHub Pages subpath (project pages). */
export const SITE_BASE = "/nsh-tone/";
export const SITE_URL = `${SITE_ORIGIN}${SITE_BASE.replace(/\/+$/, "")}`;
export const SITE_TITLE = "NSH Tone";
export const SITE_DESCRIPTION =
  "NSH Tone is the native rebuild of the Tone UI v1.3 design system for Native Shell (NSH): tokens, looks, 116 components and patterns for iOS, Android, macOS, Windows, Linux, the web, GPUI and TUI.";
export const REPO_URL = "https://github.com/Yuze0101/nsh-tone";
/** The Tone UI design system this library rebuilds. */
export const TONE_URL = "https://github.com/realchendahuang/tonenote";

export const BASE = `${(import.meta.env.BASE_URL || "/").replace(/\/+$/, "")}/`;

/** A site path (`components/button`) below the base. */
export function url(path = "") {
  const joined = `${BASE}${String(path).replace(/^\/+/, "")}`;
  return joined.length > 1 ? joined.replace(/\/+$/, "") : joined;
}

/** Every URL as an absolute address on the published site. */
export function abs(path = "") {
  return `${SITE_URL}/${String(path).replace(/^\/+/, "")}`;
}

export const LANGS = ["en", "zh"];

export const GROUP_LABELS = {
  core: { en: "Core", zh: "核心" },
  form: { en: "Form & input", zh: "表单与输入" },
  feedback: { en: "Feedback", zh: "反馈" },
};

export const COPY = {
  en: {
    lang: "en",
    home: "Home",
    components: "Components",
    playground: "Playground",
    genui: "GenUI",
    tokens: "Tokens",
    guide: "Guide",
    docs: "Docs",
    theme: "Theme",
    language: "中文",
    siteTitle: "NSH Tone",
    tagline: "Tone UI v1.3, natively rebuilt for Native Shell.",
    intro:
      "One theme pipeline, reactive look objects and platform-native primitives compose into the Tone design system on every NSH target: iOS, Android, macOS, Windows, Linux, the web, GPUI and TUI.",
    getStarted: "Get started",
    browse: "Browse components",
    count: (n) => `${n} components documented`,
    onThisPage: "On this page",
    source: "Source",
    demo: "Demo",
    markdown: "Markdown",
    editOnGithub: "Edit on GitHub",
    prev: "Previous",
    next: "Next",
    backHome: "All components",
    search: "Filter components…",
    noResults: "No component matches that filter.",
    playgroundTitle: "Playground",
    playgroundIntro:
      "Write an NSH Tone app in the browser: the page compiles the TSX and runs it right away with the web player.",
    run: "Run",
    reset: "Reset",
    example: "Example",
    editor: "Code",
    output: "Output",
    statusReady: "Loading runtime…",
    statusCompiled: "Compiled and running",
    statusError: "Compile error",
    emptyOutput: "No output. console.log calls and errors show up here.",
    note: "Imports: nsh, nsh/base, nsh-tone. Tap the preview to interact. Nothing is sent to a server.",
    tokensTitle: "Theme tokens",
    tokensIntro: "Every color, radius, spacing and typography token the Tone theme exposes, in light and dark.",
    genuiTitle: "GenUI",
    genuiIntro:
      "The json-render engine ported for NSH: spec validation, streaming, eight channel compilers, A2UI, AG-UI and OpenUI adapters, and the 59-component Tone catalog.",
  },
  zh: {
    lang: "zh",
    home: "首页",
    components: "组件",
    playground: "在线试用",
    genui: "GenUI",
    tokens: "主题 Token",
    guide: "指南",
    docs: "文档",
    theme: "主题",
    language: "English",
    siteTitle: "NSH Tone",
    tagline: "Tone UI v1.3 的 Native Shell 原生重建。",
    intro:
      "一套主题管线、响应式 look 对象与平台原生原语，在所有 NSH 目标上组合出 Tone 设计系统：iOS、Android、macOS、Windows、Linux、Web、GPUI 与 TUI。",
    getStarted: "开始使用",
    browse: "浏览组件",
    count: (n) => `已收录 ${n} 个组件文档`,
    onThisPage: "本页目录",
    source: "源码",
    demo: "示例",
    markdown: "Markdown",
    editOnGithub: "在 GitHub 上编辑",
    prev: "上一项",
    next: "下一项",
    backHome: "全部组件",
    search: "筛选组件…",
    noResults: "没有匹配的组件。",
    playgroundTitle: "在线试用",
    playgroundIntro: "在浏览器里编写 NSH Tone 应用：页面即时编译 TSX 并通过 web player 运行。",
    run: "运行",
    reset: "重置",
    example: "示例",
    editor: "代码",
    output: "输出",
    statusReady: "正在加载运行时…",
    statusCompiled: "已编译并运行",
    statusError: "编译错误",
    emptyOutput: "没有输出。console.log 与错误会显示在这里。",
    note: "可导入：nsh、nsh/base、nsh-tone。点击预览即可交互。不会向服务器发送任何内容。",
    tokensTitle: "主题 Token",
    tokensIntro: "Tone 主题暴露的全部颜色、圆角、间距与字体 token，含浅色与深色。",
    genuiTitle: "GenUI",
    genuiIntro:
      "为 NSH 移植的 json-render 引擎：spec 校验、流式解析、8 个渠道编译器、A2UI / AG-UI / OpenUI 适配器与 59 组件的 Tone catalog。",
  },
};

export function otherLang(lang) {
  return lang === "en" ? "zh" : "en";
}

/** Route of a component page (`button`) in a language. */
export function componentRoute(id, lang) {
  return lang === "zh" ? `zh/components/${id}` : `components/${id}`;
}
