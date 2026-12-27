#!/usr/bin/env node
/**
 * NSH Tone audit CLI (v1) — the NSH rewrite of Tone's offline `tone.mjs`.
 *
 * Zero dependencies, Node 18+. Commands:
 *   audit [paths...]     24 static rules (TONE-001..TONE-024) over TSX/TS
 *   principles [query]   Tone's 11 design principles (zh/en)
 *   tokens --slice <q>   slice the 362 Tone tokens with light/dark values
 *   api <id>             component metadata + usage from the registry/docs
 *   recipe <name>        copy-in TSX recipes built on nsh-tone
 *   scaffold <kind>      ready-to-run starter apps (--out writes a file)
 *   plan [--next N]      next actionable queue items
 *   handoff              compact brief for handing work to another agent
 *
 * Usage: node scripts/tone.mjs <command> [options]
 * Run `node scripts/tone.mjs help` for flags.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SELF = fileURLToPath(import.meta.url);

// ---------------------------------------------------------------------------
// Source scanning helpers (comments stripped, strings preserved)
// ---------------------------------------------------------------------------

/** Replace comments with spaces while preserving newlines and string contents. */
export function stripComments(source) {
  let out = "";
  let i = 0;
  let quote = null;
  while (i < source.length) {
    const c = source[i];
    const n = source[i + 1];
    if (quote) {
      if (c === "\\") {
        out += c + (source[i + 1] ?? "");
        i += 2;
        continue;
      }
      out += c;
      if (c === quote) quote = null;
      i++;
      continue;
    }
    if (c === "/" && n === "/") {
      out += "  ";
      i += 2;
      while (i < source.length && source[i] !== "\n") {
        out += " ";
        i++;
      }
      continue;
    }
    if (c === "/" && n === "*") {
      out += "  ";
      i += 2;
      while (i < source.length && !(source[i] === "*" && source[i + 1] === "/")) {
        out += source[i] === "\n" ? "\n" : " ";
        i++;
      }
      if (i < source.length) {
        out += "  ";
        i += 2;
      }
      continue;
    }
    if (c === "'" || c === '"' || c === "`") {
      quote = c;
      out += c;
      i++;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

function lineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1);
  return starts;
}

function lineOf(starts, index) {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= index) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}

/** String literals (single, double, template) with their starting line. */
function extractStrings(code, starts) {
  const out = [];
  let i = 0;
  while (i < code.length) {
    const c = code[i];
    if (c !== "'" && c !== '"' && c !== "`") {
      i++;
      continue;
    }
    const line = lineOf(starts, i);
    let value = "";
    i++;
    while (i < code.length) {
      const ch = code[i];
      if (ch === "\\") {
        value += ch + (code[i + 1] ?? "");
        i += 2;
        continue;
      }
      if (ch === c) {
        i++;
        break;
      }
      value += ch;
      i++;
    }
    out.push({ line, value });
  }
  return out;
}

function lineHits(code, regex) {
  const hits = [];
  const lines = code.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (regex.test(lines[i])) hits.push({ line: i + 1, snippet: lines[i].trim().slice(0, 160) });
  }
  return hits;
}

function stringHits(ctx, predicate) {
  const hits = [];
  for (const s of ctx.strings) {
    if (predicate(s.value)) hits.push({ line: s.line, snippet: s.value.replace(/\s+/g, " ").trim().slice(0, 160) });
  }
  return hits;
}

function tokensOf(value) {
  return value
    .split(/\s+/)
    .map((t) => t.replace(/^["'`]+|["'`,;]+$/g, ""))
    .filter(Boolean);
}

function baseUtility(token) {
  let depth = 0;
  let cut = -1;
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === "[") depth++;
    else if (c === "]") depth = Math.max(0, depth - 1);
    else if (c === ":" && depth === 0) cut = i;
  }
  return cut >= 0 ? token.slice(cut + 1) : token;
}

// ---------------------------------------------------------------------------
// The 24 static rules
// ---------------------------------------------------------------------------

const ENGINE_FILES = new Set([
  "packages/tone/src/theme.ts",
  "packages/tone/src/color.ts",
  "packages/tone/src/finishes.ts",
  // W-14 GenUI security whitelist: names forbidden prop keys on purpose.
  "packages/tone/src/genui/core/types.ts",
  // W-14 GenUI catalog engine: prompt() is the LLM prompt generator API (not window.prompt),
  // and prompt guardrail text names forbidden props/HTML on purpose.
  "packages/tone/src/genui/catalog.ts",
  // W-14 GenUI channel compilers (Feishu/DingTalk/WeCom/Slack/Discord/Teams/Telegram/Email):
  // external protocol executors, not NSH UI — card/SVG payloads carry protocol colour literals,
  // `prompt()` is the LLM prompt generator API, and guardrail/chat text uses channel emoji markers.
  "packages/tone/src/genui/channels/types.ts",
  "packages/tone/src/genui/channels/core.ts",
  "packages/tone/src/genui/channels/feishu.ts",
  "packages/tone/src/genui/channels/dingtalk.ts",
  "packages/tone/src/genui/channels/wecom.ts",
  "packages/tone/src/genui/channels/slack.ts",
  "packages/tone/src/genui/channels/discord.ts",
  "packages/tone/src/genui/channels/teams.ts",
  "packages/tone/src/genui/channels/telegram.ts",
  "packages/tone/src/genui/channels/email.ts",
  "packages/tone/src/genui/channels/index.ts",
  // W-14 GenUI OpenUI bridge: external OpenUI Lang adapter — `prompt()` is the library prompt
  // generator API, rule text names forbidden DOM props on purpose, and the compat bridge carries
  // OpenUI syntax/class fixtures mapped to Tone props (not NSH UI source).
  "packages/tone/src/genui/openui/types.ts",
  "packages/tone/src/genui/openui/library-adapter.ts",
  "packages/tone/src/genui/openui/compat-bridge.ts",
  "packages/tone/src/genui/openui/index.ts",
]);

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";

const COLOR_LITERAL_PATTERNS = [
  /#[0-9a-fA-F]{3,8}\b/,
  /\brgba?\(/,
  /\bhsla?\(/,
  /\bokl(?:ch|ab)\(/,
  /\bcolor-mix\(/,
  /\b(?:text|bg|border|fill|stroke|ring|outline|from|via|to)-\[#/,
  /-\[\$\{/,
  /\b(?:color|backgroundColor|borderColor|boxShadow|outlineColor|tint|tintColor)\s*:\s*["'](?:white|black|red|blue|green|yellow|orange|purple|pink|gray|grey|silver|navy|teal|aqua|maroon|olive|lime|fuchsia|cyan|brown|gold|indigo|violet)\b/i,
];

const ARBITRARY_UTILITY =
  /^-?(?:p[xytblr]?|m[xytblr]?|gap(?:-[xy])?|w|h|size|rounded(?:-[a-z]+)?|text|leading|tracking|min-w|max-w|min-h|max-h|inset(?:-[xy])?|top|right|bottom|left|z)-\[[^\]]+\]$/;

const COLORED_SOLID = /\b(?:bg|tone)-(?:accent|danger|success|warning|info|ai)(?:-(?:solid|fill))?\b/;
const PRIMARY_INK = /\b(?:text-)?(?:tone-)?ink-on-primary\b|\bbevel-primary\b/;

/** Find `ToneCard` nested inside another `ToneCard` in the same file. */
function nestedCardHits(code, starts) {
  const hits = [];
  const tagRe = /<(\/?)ToneCard\b/g;
  let depth = 0;
  let m;
  while ((m = tagRe.exec(code))) {
    if (m[1] === "/") {
      if (depth > 0) depth--;
      continue;
    }
    let i = tagRe.lastIndex;
    let quote = null;
    let braces = 0;
    let selfClose = false;
    while (i < code.length) {
      const c = code[i];
      if (quote) {
        if (c === "\\") {
          i += 2;
          continue;
        }
        if (c === quote) quote = null;
        i++;
        continue;
      }
      if (c === "'" || c === '"' || c === "`") {
        quote = c;
        i++;
        continue;
      }
      if (c === "{") {
        braces++;
        i++;
        continue;
      }
      if (c === "}") {
        braces = Math.max(0, braces - 1);
        i++;
        continue;
      }
      if (c === ">" && braces === 0) {
        if (code[i - 1] === "/") selfClose = true;
        break;
      }
      i++;
    }
    if (depth > 0) {
      const line = lineOf(starts, m.index);
      hits.push({ line, snippet: code.split("\n")[line - 1].trim().slice(0, 160) });
    }
    if (!selfClose) depth++;
    tagRe.lastIndex = Math.max(tagRe.lastIndex, i + 1);
  }
  return hits;
}

function checkPolarity(_code, ctx) {
  const out = [];
  for (const s of ctx.strings) {
    if (COLORED_SOLID.test(s.value) && PRIMARY_INK.test(s.value)) {
      out.push({ line: s.line, snippet: s.value.replace(/\s+/g, " ").trim().slice(0, 160) });
    }
  }
  return out;
}

function checkOpacity(_code, ctx) {
  const out = [];
  const lines = ctx.code.split("\n");
  const low = (v) => v > 0 && v < 0.45;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const styleMatch = line.match(/\bopacity\s*:\s*(0?\.\d+)/);
    if (styleMatch && low(Number(styleMatch[1]))) {
      out.push({ line: i + 1, snippet: line.trim().slice(0, 160) });
      continue;
    }
  }
  for (const s of ctx.strings) {
    for (const token of tokensOf(s.value)) {
      const u = baseUtility(token);
      let pct;
      const arb = u.match(/^opacity-\[(0?\.\d+)\]$/);
      if (arb) pct = Number(arb[1]) * 100;
      else {
        const m = u.match(/^opacity-(\d{1,3})$/);
        if (m) pct = Number(m[1]);
      }
      if (pct !== undefined && pct > 0 && pct < 45) {
        out.push({ line: s.line, snippet: token });
        break;
      }
    }
  }
  return out;
}

export const RULES = [
  {
    id: "TONE-001",
    severity: "must",
    title: "No transition-all",
    titleZh: "禁用 transition-all",
    description: "Animate explicit properties; `transition-all` animates unrelated properties and defeats reduced-motion budgets.",
    descriptionZh: "只过渡明确属性；`transition-all` 会带动无关属性并破坏减弱动效预算。",
    fix: "Use `transition` / `transitionProperty: \"opacity, transform\"` or toneTransitionStyle().",
    fixZh: "改用 `transition` / `transitionProperty: \"opacity, transform\"` 或 toneTransitionStyle()。",
    check(code) {
      return lineHits(code, /\btransition-all\b|transitionProperty\s*:\s*["']all["']|\btransition\s*:\s*["'][^"']*\ball\b/);
    },
  },
  {
    id: "TONE-002",
    severity: "must",
    title: "No inline --tone-* CSS variables",
    titleZh: "禁止内联 --tone-* CSS 变量",
    description: "Read tokens through `token()`, tailwind classes or looks; raw `var(--tone-*)` bypasses the theme controller.",
    descriptionZh: "通过 `token()`、Tailwind 类或 look 读取 token；裸写 `var(--tone-*)` 会绕过主题控制器。",
    fix: "Use `token(\"tone-…\")` / `toneColor(\"tone-…\")` or a `bg-tone-*` class.",
    fixZh: "改用 `token(\"tone-…\")` / `toneColor(\"tone-…\")` 或 `bg-tone-*` 类。",
    check(code, ctx) {
      if (ENGINE_FILES.has(ctx.repoRel)) return [];
      return lineHits(code, /\bvar\s*\(\s*--tone-[\w-]+\s*\)/);
    },
  },
  {
    id: "TONE-003",
    severity: "must",
    title: "No bold weights above 600",
    titleZh: "禁止 600 以上粗体",
    description: "Tone's ladder caps at 600 (semibold); `font-bold`/700+ destroys hierarchy and density.",
    descriptionZh: "Tone 字重阶梯上限 600（semibold）；`font-bold`/700+ 会破坏层级与密度。",
    fix: "Use 400/500/600 (`font-medium`/`font-semibold`) or the display font for emphasis.",
    fixZh: "使用 400/500/600（`font-medium`/`font-semibold`），标题强调改用展示字体。",
    check(code) {
      return lineHits(code, /\bfont-(?:bold|extrabold|black)\b|fontWeight\s*:\s*["']?(?:bold|bolder|[7-9]00)["']?/);
    },
  },
  {
    id: "TONE-004",
    severity: "should",
    title: "No Tailwind shadow utilities",
    titleZh: "避免 Tailwind 阴影工具类",
    description: "Shadows come from the calibrated Tone elevation tokens (light/dark aware), not Tailwind's generic scale.",
    descriptionZh: "阴影应来自校准过的 Tone elevation token（随明暗切换），而非 Tailwind 通用阴影阶梯。",
    fix: "Use `boxShadow: toneFinishes().elevation.shadowCard` / `shadowSm` or an overlay look.",
    fixZh: "使用 `boxShadow: toneFinishes().elevation.shadowCard` / `shadowSm` 或浮层 look。",
    check(code) {
      return lineHits(code, /\bshadow-(?:sm|md|lg|xl|2xl)\b|\bboxShadow\s*:\s*["'`][^"'`]*\d+(?:px|pt)/);
    },
  },
  {
    id: "TONE-005",
    severity: "should",
    title: "Avoid arbitrary utility values",
    titleZh: "避免任意值工具类",
    description: "Arbitrary `w-[…]` / `text-[…]` values skip the token scales; prefer theme spacing, type and radius steps.",
    descriptionZh: "`w-[…]` / `text-[…]` 等任意值绕过 token 阶梯；优先主题间距、字号与圆角。",
    fix: "Use token steps (`p-4`, `w-40`, `text-sm`, `rounded-md`) or a look for component geometry.",
    fixZh: "使用 token 阶梯（`p-4`、`w-40`、`text-sm`、`rounded-md`），组件几何放进 look。",
    check(_code, ctx) {
      return stringHits(ctx, (value) => tokensOf(value).some((t) => ARBITRARY_UTILITY.test(baseUtility(t))));
    },
  },
  {
    id: "TONE-006",
    severity: "must",
    title: "No raw font-family literals",
    titleZh: "禁止字面量字体族",
    description: "Fonts are registered through the font features; literal stacks bypass CJK fallback and feature selection.",
    descriptionZh: "字体经 feature 注册；字面量字体栈会绕过 CJK 回退与 feature 选择。",
    fix: "Use `font-sans` / `font-mono` / `font-kbd` or `toneFontFamily(preset, role)`.",
    fixZh: "使用 `font-sans` / `font-mono` / `font-kbd` 或 `toneFontFamily(preset, role)`。",
    check(code) {
      return lineHits(code, /\bfontFamily\s*:\s*["'][^"']+["']|\bfont-\[[^\]]+\]/);
    },
  },
  {
    id: "TONE-007",
    severity: "must",
    title: "Glass effects only via finishes",
    titleZh: "玻璃效果仅经 finishes 使用",
    description: "Ad-hoc `backdrop-blur` cannot degrade on Linux/GPUI and skips the solid-first rule.",
    descriptionZh: "随手写 `backdrop-blur` 无法在 Linux/GPUI 降级，也绕过实色优先规则。",
    fix: "Use `toneGlassStyle(kind, { clarity })` / `glassSurfaceLook` from finishes/looks.",
    fixZh: "改用 finishes/looks 的 `toneGlassStyle(kind, { clarity })` / `glassSurfaceLook`。",
    check(code, ctx) {
      if (ENGINE_FILES.has(ctx.repoRel)) return [];
      return lineHits(code, /\bbackdrop-blur(?:-[\w\[\]./-]+)?\b|\bbackdropFilter\s*:\s*["'`]/);
    },
  },
  {
    id: "TONE-008",
    severity: "must",
    title: "No unsupported arbitrary properties or !important",
    titleZh: "禁用不支持的任意属性与 !important",
    description: "NSH's Tailwind subset has no `[property:value]` escapes or `!important` classes; write a style or look instead.",
    descriptionZh: "NSH 的 Tailwind 子集不支持 `[property:value]` 与 `!important` 类；改写 style 或 look。",
    fix: "Move the declaration into `style={{ … }}` or a look.",
    fixZh: "把声明放进 `style={{ … }}` 或 look。",
    check(_code, ctx) {
      if (ENGINE_FILES.has(ctx.repoRel)) return [];
      return stringHits(ctx, (value) =>
        tokensOf(value).some((t) => {
          const u = baseUtility(t);
          return (
            /^\[[a-z][a-z-]*:[^\]]+\]$/.test(u) ||
            /^!?[a-z][a-z0-9-]*(?:\[[a-z][a-z-]*:[^\]]+\])$/.test(u) ||
            /^![a-z][a-z0-9-]*(?:-[\w./]+|\[[^\]]+\])*$/.test(u)
          );
        })
      );
    },
  },
  {
    id: "TONE-009",
    severity: "must",
    title: "12pt text floor",
    titleZh: "12pt 字号下限",
    description: "Interface text below 12pt fails legibility, especially for CJK glyphs.",
    descriptionZh: "界面文字低于 12pt 可读性不足，CJK 字形尤甚。",
    fix: "Use 12pt (`tone-text-xs` / `text-xs`) or larger; compact glyph tables belong in looks with tested tokens.",
    fixZh: "使用 12pt（`tone-text-xs` / `text-xs`）或更大；紧凑字形表放入经测试的 look。",
    check(code, ctx) {
      if (!/\.tsx$/.test(ctx.file)) return [];
      const hits = [];
      const lines = code.split("\n");
      for (let i = 0; i < lines.length; i++) {
        const fm = lines[i].match(/\bfontSize\s*:\s*(\d+(?:\.\d+)?)/);
        if (fm && Number(fm[1]) < 12) {
          hits.push({ line: i + 1, snippet: lines[i].trim().slice(0, 160) });
          continue;
        }
        if (/\btext-\[(\d+(?:\.\d+)?)px\]/.test(lines[i])) {
          const tm = lines[i].match(/\btext-\[(\d+(?:\.\d+)?)px\]/);
          if (tm && Number(tm[1]) < 12) hits.push({ line: i + 1, snippet: lines[i].trim().slice(0, 160) });
        }
      }
      return hits;
    },
  },
  {
    id: "TONE-010",
    severity: "must",
    title: "No unsafe eval or HTML injection",
    titleZh: "禁止 eval 与 HTML 注入",
    description: "TSX nshm runs in QuickJS/native views; eval, Function and innerHTML are unsafe and non-portable.",
    descriptionZh: "TSX nshm 运行于 QuickJS/原生视图；eval、Function 与 innerHTML 既不安全也不可移植。",
    fix: "Use NSH primitives, signals and `Text`/`View`.",
    fixZh: "使用 NSH 原语、signal 与 `Text`/`View`。",
    check(code, ctx) {
      if (ENGINE_FILES.has(ctx.repoRel)) return [];
      return lineHits(code, /\beval\s*\(|\bnew\s+Function\s*\(|\binnerHTML\b|\bdangerouslySetInnerHTML\b/);
    },
  },
  {
    id: "TONE-011",
    severity: "must",
    title: "No default Tailwind palette classes",
    titleZh: "禁用 Tailwind 默认调色板类",
    description: "Default palette utilities ignore the Tone accent/canvas pairing and dark mode calibration.",
    descriptionZh: "默认调色板工具类忽略 Tone 强调色/画布配对与深色校准。",
    fix: "Use semantic token classes (`bg-tone-bg-card`, `text-tone-ink-muted`) or theme aliases (`bg-primary`).",
    fixZh: "改用语义 token 类（`bg-tone-bg-card`、`text-tone-ink-muted`）或主题别名（`bg-primary`）。",
    check(_code, ctx) {
      const re = new RegExp(`\\b(?:text|bg|border|fill|stroke|ring|outline|from|via|to|divide|shadow|accent|caret|decoration|placeholder)-(?:${PALETTE})[-/]?\\d{2,3}\\b`);
      return stringHits(ctx, (value) => re.test(value));
    },
  },
  {
    id: "TONE-012",
    severity: "must",
    title: "Polarity: primary ink only on primary surfaces",
    titleZh: "极性：primary 墨色只配 primary 表面",
    description: "`ink-on-primary`/`bevel-primary` on colored solid surfaces breaks contrast polarity; colored solids use `ink-on-accent`/`bevel-solid`.",
    descriptionZh: "`ink-on-primary`/`bevel-primary` 不可配彩色实面；彩色实面使用 `ink-on-accent`/`bevel-solid`。",
    fix: "Pair colored solids with `ink-on-accent`/`bevel-solid`.",
    fixZh: "彩色实面搭配 `ink-on-accent`/`bevel-solid`。",
    check: checkPolarity,
  },
  {
    id: "TONE-013",
    severity: "should",
    title: "No emoji as UI icons",
    titleZh: "不以 emoji 充当图标",
    description: "Emoji render inconsistently across platforms and cannot follow the ink tint; use the bundled Lucide set.",
    descriptionZh: "emoji 跨平台渲染不一致且不能跟随墨色；使用内置 Lucide 图标集。",
    fix: "Use `<ToneIcon name=\"…\" size={16} />`.",
    fixZh: "使用 `<ToneIcon name=\"…\" size={16} />`。",
    check(code, ctx) {
      if (ENGINE_FILES.has(ctx.repoRel)) return [];
      const re = /\p{Extended_Pictographic}/u;
      const hits = [];
      const lines = code.split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (re.test(lines[i])) hits.push({ line: i + 1, snippet: lines[i].trim().slice(0, 160) });
      }
      return hits;
    },
  },
  {
    id: "TONE-014",
    severity: "must",
    title: "No DOM/HTML primitives in TSX",
    titleZh: "TSX 中不使用 DOM/HTML 原语",
    description: "NSH has no DOM; JSX elements must be NSH primitives (`View`, `Text`, `Input`, `nsh/base` components).",
    descriptionZh: "NSH 没有 DOM；JSX 元素必须是 NSH 原语（`View`、`Text`、`Input`、`nsh/base` 组件）。",
    fix: "Replace `<div>/<span>/<button>/<input>` with NSH elements or `nsh/base` wrappers.",
    fixZh: "把 `<div>/<span>/<button>/<input>` 换为 NSH 元素或 `nsh/base` 包装。",
    check(code, ctx) {
      if (!/\.tsx$/.test(ctx.file)) return [];
      return lineHits(code, /<(?:div|span|button|input|select|textarea|a|img|p|h[1-6]|ul|ol|li|form|table)\b[\s>]/);
    },
  },
  {
    id: "TONE-015",
    severity: "must",
    title: "No hardcoded colour literals",
    titleZh: "禁止硬编码颜色字面量",
    description: "Hex/rgb/hsl/oklch literals and named colours bypass tokens, dark mode and accent re-derivation.",
    descriptionZh: "hex/rgb/hsl/oklch 与命名颜色绕过 token、深色模式与强调色重派生。",
    fix: "Use `toneColor(\"tone-…\")`, `token(\"tone-…\")` or a token class.",
    fixZh: "使用 `toneColor(\"tone-…\")`、`token(\"tone-…\")` 或 token 类。",
    check(code, ctx) {
      if (ENGINE_FILES.has(ctx.repoRel)) return [];
      const hits = [];
      const lines = code.split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (COLOR_LITERAL_PATTERNS.some((re) => re.test(lines[i]))) {
          hits.push({ line: i + 1, snippet: lines[i].trim().slice(0, 160) });
        }
      }
      return hits;
    },
  },
  {
    id: "TONE-016",
    severity: "should",
    title: "Keep focus rings visible",
    titleZh: "保持焦点环可见",
    description: "`outline-none` without a `focus-visible:` replacement hides keyboard focus.",
    descriptionZh: "`outline-none` 若无 `focus-visible:` 替代会隐藏键盘焦点。",
    fix: "Pair `outline-none` with `focus-visible:ring-*`/`boxShadow`, or use the look's focusVisibleStyle.",
    fixZh: "为 `outline-none` 配 `focus-visible:ring-*`/`boxShadow`，或使用 look 的 focusVisibleStyle。",
    check(code, ctx) {
      const hits = lineHits(code, /\boutline\s*:\s*["']none["']/);
      for (const s of ctx.strings) {
        const toks = tokensOf(s.value);
        if (toks.some((t) => baseUtility(t) === "outline-none") && !toks.some((t) => /^focus-visible:/.test(t))) {
          hits.push({ line: s.line, snippet: s.value.replace(/\s+/g, " ").trim().slice(0, 160) });
        }
      }
      return hits;
    },
  },
  {
    id: "TONE-017",
    severity: "must",
    title: "No raw CSS animationName",
    titleZh: "禁止裸写 CSS animationName",
    description: "Named CSS keyframes are not part of NSH's portable animation set; use animate-* utilities, motion or animated values with reduced-motion guards.",
    descriptionZh: "命名 CSS 关键帧不在 NSH 可移植动画集内；使用带减弱动效守卫的 animate-*、motion 或 animated value。",
    fix: "Use `animate-spin|pulse|ping|bounce`, `createMotion` or `createAnimatedValue`.",
    fixZh: "使用 `animate-spin|pulse|ping|bounce`、`createMotion` 或 `createAnimatedValue`。",
    check(code) {
      return lineHits(code, /\banimationName\s*:/);
    },
  },
  {
    id: "TONE-018",
    severity: "must",
    title: "Animate utilities honour reduced motion",
    titleZh: "动画工具类遵循减弱动效",
    description: "Every `animate-*` use must be gated by `reduceMotion()` in the file or paired with `motion-reduce:animate-none`.",
    descriptionZh: "每个 `animate-*` 必须由文件内 `reduceMotion()` 守卫或配 `motion-reduce:animate-none`。",
    fix: "Wrap the class in `reduceMotion() ? \"\" : \"animate-…\"` or add `motion-reduce:animate-none`.",
    fixZh: "用 `reduceMotion() ? \"\" : \"animate-…\"` 包裹，或附加 `motion-reduce:animate-none`。",
    check(code, ctx) {
      const guarded = /\breduceMotion\b/.test(code);
      const hits = [];
      const lines = code.split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (/\banimate-(?:spin|pulse|ping|bounce)\b/.test(lines[i])) {
          if (guarded || /motion-reduce:animate-none/.test(lines[i])) continue;
          hits.push({ line: i + 1, snippet: lines[i].trim().slice(0, 160) });
        }
      }
      return hits;
    },
  },
  {
    id: "TONE-019",
    severity: "must",
    title: "No native browser alerts",
    titleZh: "禁用浏览器原生弹窗",
    description: "`alert()`/`window.confirm()` block the UI thread and ignore theming/localization.",
    descriptionZh: "`alert()`/`window.confirm()` 阻塞 UI 线程且无视主题与本地化。",
    fix: "Use `ToneDialog role=\"alertdialog\"` (or a toast for non-blocking feedback).",
    fixZh: "使用 `ToneDialog role=\"alertdialog\"`（非阻塞反馈用 toast）。",
    check(code, ctx) {
      if (ENGINE_FILES.has(ctx.repoRel)) return [];
      return lineHits(code, /(?<![.\w$])(?:alert|prompt)\s*\(|\b(?:window|globalThis)\.(?:alert|confirm|prompt)\s*\(/);
    },
  },
  {
    id: "TONE-020",
    severity: "must",
    title: "No nested cards",
    titleZh: "禁止卡片嵌套卡片",
    description: "A card inside a card doubles borders and shadows; use an inset surface, separator or plain content instead.",
    descriptionZh: "卡中卡会叠加边框与阴影；改用内嵌表面、分隔线或普通内容。",
    fix: "Replace the inner `ToneCard` with a plain `View`/`ToneSeparator` or use `variant=\"subtle\"` on a single card.",
    fixZh: "把内层 `ToneCard` 换成普通 `View`/`ToneSeparator`，或在单个卡片上用 `variant=\"subtle\"`。",
    check(code, ctx) {
      return nestedCardHits(code, ctx.starts);
    },
  },
  {
    id: "TONE-021",
    severity: "must",
    title: "No fixed positioning",
    titleZh: "禁止 fixed 定位",
    description: "Overlays must use NSH `Overlay`/`Popover`/`Dialog` primitives so they attach to the right window and safe area.",
    descriptionZh: "浮层必须使用 NSH `Overlay`/`Popover`/`Dialog` 原语，才能挂到正确窗口与安全区。",
    fix: "Use `nsh/base` Overlay/Dialog/Popover instead of `position: \"fixed\"` or class `fixed`.",
    fixZh: "使用 `nsh/base` Overlay/Dialog/Popover，而非 `position: \"fixed\"` 或类 `fixed`。",
    check(code, ctx) {
      const hits = lineHits(code, /\bposition\s*:\s*["']fixed["']/);
      for (const s of ctx.strings) {
        // Only treat strings that look like class lists (fixed alone or alongside layout utilities).
        const toks = tokensOf(s.value);
        if (toks.includes("fixed") && toks.some((t) => /^(?:z-|top-|left-|right-|bottom-|inset-|w-|h-|flex|grid|bg-|p-|m-)/.test(baseUtility(t)) || toks.length === 1)) {
          hits.push({ line: s.line, snippet: s.value.replace(/\s+/g, " ").trim().slice(0, 160) });
        }
      }
      return hits;
    },
  },
  {
    id: "TONE-022",
    severity: "should",
    title: "No partial opacity below 45%",
    titleZh: "避免 0–45% 的部分透明",
    description: "Dimmed UI either hides (0) or uses the disabled floor (0.45 / 45%); lower partial values harm contrast.",
    descriptionZh: "变暗界面要么隐藏（0）要么用禁用下限（0.45 / 45%）；更低的部分透明会损害对比度。",
    fix: "Use 0 for hidden states, 0.45 for disabled, or a calibrated token colour.",
    fixZh: "隐藏态用 0，禁用态用 0.45，或使用校准过的 token 颜色。",
    check: checkOpacity,
  },
  {
    id: "TONE-023",
    severity: "must",
    title: "No raw blur/filter stacks",
    titleZh: "禁止裸写模糊/滤镜栈",
    description: "Literal CSS `blur()/saturate()` stacks bypass `toneGlassStyle` and platform fallbacks.",
    descriptionZh: "字面量 CSS `blur()/saturate()` 栈绕过 `toneGlassStyle` 与平台降级。",
    fix: "Use `toneGlassStyle`, `toneBackdropFilter` or the `glass` finishes.",
    fixZh: "使用 `toneGlassStyle`、`toneBackdropFilter` 或 `glass` finishes。",
    check(code, ctx) {
      if (ENGINE_FILES.has(ctx.repoRel)) return [];
      return lineHits(code, /\b(?:backdropFilter|filter)\s*:\s*["'`][^"'`]*\b(?:blur|saturate|brightness|contrast)\(/);
    },
  },
  {
    id: "TONE-024",
    severity: "must",
    title: "Library code stays platform-agnostic",
    titleZh: "库代码保持平台无关",
    description: "`packages/tone/src` must not import app or platform targets (`nsh/desktop`, `nsh/mobile`, `nsh/web`, `vendor/`, `gallery/`).",
    descriptionZh: "`packages/tone/src` 不得导入应用或平台目标（`nsh/desktop`、`nsh/mobile`、`nsh/web`、`vendor/`、`gallery/`）。",
    fix: "Move platform-specific code to the app or a wrapper; keep the library on `nsh` + `nsh/base`.",
    fixZh: "把平台相关代码移到应用或包装层；库内只用 `nsh` + `nsh/base`。",
    check(code, ctx) {
      if (!ctx.repoRel.startsWith("packages/tone/src/")) return [];
      return lineHits(code, /\bfrom\s+["'](?:nsh\/(?:desktop|mobile|web|server)|vendor\/|gallery\/|docs-site\/)/);
    },
  },
];

/** Audit one source string. `file` is used for display and rule scoping. */
export function auditSource(source, file = "input.tsx", repoRel = file) {
  const code = stripComments(source);
  const starts = lineStarts(code);
  const strings = extractStrings(code, starts);
  const ctx = { file, repoRel, code, starts, strings };
  const violations = [];
  for (const rule of RULES) {
    const hits = rule.check(code, ctx);
    const seen = new Set();
    for (const hit of hits) {
      if (seen.has(hit.line)) continue;
      seen.add(hit.line);
      violations.push({
        file,
        line: hit.line,
        rule: rule.id,
        severity: rule.severity,
        title: rule.title,
        titleZh: rule.titleZh,
        message: hit.snippet,
      });
    }
  }
  return violations;
}

const SKIP_DIRS = new Set([
  "node_modules",
  ".nsh",
  ".git",
  "vendor",
  "target",
  "dist",
  "generated",
  "fonts",
  ".shots",
  "docs",
  "docs-site",
]);

function collectFiles(inputs, warnings) {
  const out = [];
  const walk = (abs) => {
    const st = statSync(abs);
    if (st.isDirectory()) {
      for (const entry of readdirSync(abs, { withFileTypes: true })) {
        if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name)) continue;
        walk(join(abs, entry.name));
      }
      return;
    }
    if (!/\.(?:ts|tsx)$/.test(abs) || /\.test\.(?:ts|tsx)$/.test(abs) || abs.endsWith(".d.ts")) return;
    out.push(abs);
  };
  for (const input of inputs) {
    const abs = isAbsolute(input) ? input : resolve(process.cwd(), input);
    if (!existsSync(abs)) {
      warnings.push(`skipped missing path: ${input}`);
      continue;
    }
    walk(abs);
  }
  return out.sort();
}

export function runAudit(inputs = [], options = {}) {
  const warnings = [];
  const targets = inputs.length ? inputs : [join(ROOT, "packages/tone/src"), join(ROOT, "gallery")];
  const files = collectFiles(targets, warnings);
  const violations = [];
  for (const abs of files) {
    const source = readFileSync(abs, "utf8");
    const relRoot = relative(ROOT, abs).split(sep).join("/");
    const display = (() => {
      const relCwd = relative(process.cwd(), abs).split(sep).join("/");
      return relCwd && !relCwd.startsWith("..") ? relCwd : relRoot || basename(abs);
    })();
    let hits = auditSource(source, display, relRoot);
    if (options.rule) {
      const wanted = new Set(String(options.rule).split(",").map((s) => s.trim().toUpperCase()));
      hits = hits.filter((v) => wanted.has(v.rule));
    }
    violations.push(...hits);
  }
  violations.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeCompare(b.rule));
  const summary = {
    files: files.length,
    must: violations.filter((v) => v.severity === "must").length,
    should: violations.filter((v) => v.severity === "should").length,
    total: violations.length,
  };
  return { rules: RULES.length, files: files.length, summary, violations, warnings };
}

// ---------------------------------------------------------------------------
// Content: principles
// ---------------------------------------------------------------------------

export const PRINCIPLES = [
  {
    id: "P0-01",
    title: "Occam's Razor",
    titleZh: "奥卡姆剃刀",
    summary: "Do the simplest thing that fully solves the user's task; delete options and layers with no job.",
    summaryZh: "用最简单的方式完整解决用户任务；删除没有职责的选项与层。",
  },
  {
    id: "P0-02",
    title: "Separation of Concerns",
    titleZh: "关注点分离",
    summary: "Tokens → looks → nsh/base behavior → app code. Each layer owns one concern and never reaches across.",
    summaryZh: "token → look → nsh/base 行为 → 应用代码；每层各司其职、不越层。",
  },
  {
    id: "P0-03",
    title: "Progressive Disclosure",
    titleZh: "渐进披露",
    summary: "Show the common path first; advanced controls appear on request, never all at once.",
    summaryZh: "先呈现常用路径；高级控件按需出现，绝不一次全部摊开。",
  },
  {
    id: "P0-04",
    title: "Whitespace over Decoration",
    titleZh: "留白胜装饰",
    summary: "Spacing and alignment create hierarchy; shadows, borders and colour are reserved for meaning.",
    summaryZh: "用间距与对齐建立层级；阴影、边框与颜色只用于表达含义。",
  },
  {
    id: "P0-05",
    title: "90/9/1 Single Focus",
    titleZh: "90/9/1 单一焦点",
    summary: "90% neutral canvas, 9% secondary structure, 1% accent — one primary action per view.",
    summaryZh: "90% 中性画布、9% 次级结构、1% 强调色——每个视图只有一个主操作。",
  },
  {
    id: "P0-06",
    title: "Intuition First",
    titleZh: "直觉优先",
    summary: "Controls look and behave like their platform's familiar counterparts; no novel gestures required.",
    summaryZh: "控件的外观与行为贴近平台熟悉形态；不要求用户学习新 gestures。",
  },
  {
    id: "P0-07",
    title: "Clear Copy",
    titleZh: "清晰文案",
    summary: "Labels name the outcome, errors say how to fix it; short, localizable, no jargon.",
    summaryZh: "标签说明结果，错误告知如何修复；简短、可本地化、无术语。",
  },
  {
    id: "P1-08",
    title: "Consistent Habits",
    titleZh: "习惯一致",
    summary: "The same control means the same thing everywhere: acknowledge, labels, focus, disabled and busy semantics.",
    summaryZh: "相同控件在任何地方含义一致：确认、标签、焦点、禁用与忙碌语义。",
  },
  {
    id: "P1-09",
    title: "Immediate Feedback",
    titleZh: "即时反馈",
    summary: "Every press responds within 90ms (press-in scale/ink); long work shows progress or busy state.",
    summaryZh: "每次按压 90ms 内响应（按入缩放/墨色）；长任务显示进度或忙碌态。",
  },
  {
    id: "P1-10",
    title: "Forgiving",
    titleZh: "可容错",
    summary: "Undo where possible, confirm destructive actions, keep user input on error, never dead-end.",
    summaryZh: "尽量提供撤销；破坏性操作需确认；出错保留输入；不制造死路。",
  },
  {
    id: "P1-11",
    title: "Accessible by Default",
    titleZh: "默认可访问",
    summary: "Roles, names, 44pt touch targets, contrast, reduced motion and keyboard paths are built in, not opt-in.",
    summaryZh: "角色、名称、44pt 触控目标、对比度、减弱动效与键盘路径默认内置，而非选配。",
  },
];

// ---------------------------------------------------------------------------
// Content: recipes and scaffolds
// ---------------------------------------------------------------------------

export const RECIPES = {
  form: {
    title: "Validated form field",
    description: "ToneField + ToneInput with live invalid state and a submit action.",
    code: `import { signal } from "nsh";
import { ToneButton, ToneField, ToneInput } from "nsh-tone";

const email = signal("");
const touched = signal(false);
const valid = () => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email());

export function EmailForm() {
  return (
    <ToneField
      label="Work email"
      required
      description="Receipts and product updates only."
      error={touched() && !valid() ? "Enter a valid email address." : undefined}
    >
      <ToneInput
        value={email()}
        placeholder="you@example.com"
        clearable
        invalid={touched() && !valid()}
        onChange={(e) => {
          email.set(e.value);
          touched.set(true);
        }}
      />
    </ToneField>
  );
}`,
  },
  dialog: {
    title: "Destructive confirmation",
    description: "ToneDialog alertdialog with a cancel ghost and destructive confirm.",
    code: `import { signal } from "nsh";
import { ToneButton, ToneDialog } from "nsh-tone";

const open = signal(false);

export function DeleteNoteButton(props: { onDelete: () => void }) {
  return (
    <>
      <ToneButton variant="destructive" label="Delete note" onPress={() => open.set(true)} />
      <ToneDialog
        role="alertdialog"
        size="sm"
        showClose={false}
        open={open()}
        title="Delete this note?"
        description="This action cannot be undone."
        onOpenChange={(e) => open.set(e.open)}
        footer={
          <>
            <ToneButton variant="ghost" label="Cancel" onPress={() => open.set(false)} />
            <ToneButton
              variant="destructive"
              label="Delete"
              onPress={() => {
                props.onDelete();
                open.set(false);
              }}
            />
          </>
        }
      />
    </>
  );
}`,
  },
  toast: {
    title: "Toast feedback",
    description: "Mount ToneToaster once; call toast() for success, error and undo actions.",
    code: `import { ToneToaster, toast, updateToast, dismissToast } from "nsh-tone";

// Mount once near the app root.
export function AppToaster() {
  return <ToneToaster testID="toaster" />;
}

export function runUpload(undo: () => void) {
  const id = toast({
    title: "Upload started",
    description: "notes.md · 2.4 MB",
    kind: "loading",
  });
  updateToast(id, { title: "Saved", description: "notes.md uploaded.", kind: "success" });
  toast({
    title: "Saved",
    description: "Your changes are live.",
    kind: "success",
    action: { label: "Undo", onPress: undo },
  });
  dismissToast(id);
}`,
  },
  settings: {
    title: "Settings card",
    description: "ToneCard with switches and a radio group wired to signals.",
    code: `import { signal, Text, View } from "nsh";
import { ToneCard, ToneRadioGroup, ToneSwitch } from "nsh-tone";

const notify = signal(true);
const density = signal("default");

export function SettingsCard() {
  return (
    <ToneCard title="Preferences" description="Applied instantly across the app.">
      <View style={{ gap: 14 }}>
        <ToneSwitch
          label="Notifications"
          description="Email and push alerts"
          checked={notify()}
          onChange={(e) => notify.set(e.checked)}
        />
        <ToneRadioGroup
          label="Density"
          options={[
            { value: "compact", label: "Compact", description: "More rows per screen" },
            { value: "default", label: "Default", description: "Balanced spacing" },
            { value: "spacious", label: "Spacious", description: "Relaxed reading" },
          ]}
          value={density()}
          onChange={(v) => density.set(v)}
        />
        <Text>Current density: {density()}</Text>
      </View>
    </ToneCard>
  );
}`,
  },
  empty: {
    title: "Empty state",
    description: "A calm empty state using ToneIcon, title, description and one primary action.",
    code: `import { Text, View } from "nsh";
import { ToneButton, ToneCard, ToneIcon } from "nsh-tone";

export function EmptyInbox(props: { onCompose: () => void }) {
  return (
    <ToneCard>
      <View style={{ alignItems: "center", gap: 8, paddingVertical: 24 }}>
        <ToneIcon name="folder" size={24} />
        <Text style={{ fontSize: 15, fontWeight: 600 }}>No messages yet</Text>
        <Text style={{ fontSize: 13 }}>New conversations will appear here.</Text>
        <ToneButton label="Compose message" onPress={props.onCompose} />
      </View>
    </ToneCard>
  );
}`,
  },
};

export const SCAFFOLDS = {
  page: {
    title: "Tone page",
    description: "A ready-to-run NSH window with ToneApp, header, metric cards and actions.",
    code: `import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneApp, ToneBadge, ToneButton, ToneCard } from "nsh-tone";

function Page() {
  const saved = signal("Ready");
  return (
    <ToneApp>
      <View style={{ flex: 1, padding: 24, gap: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <View style={{ gap: 2 }}>
            <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")) }}>Overview</Text>
            <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")) }}>{saved()}</Text>
          </View>
          <ToneButton label="Save changes" onPress={() => saved.set("Saved just now")} />
        </View>
        <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
          <ToneCard title="Active projects" description="This week" actions={<ToneBadge tone="success" label="Live" />}>
            <Text style={{ fontSize: 25, fontWeight: 600 }}>12</Text>
          </ToneCard>
          <ToneCard title="Open tasks" description="Across 4 projects">
            <Text style={{ fontSize: 25, fontWeight: 600 }}>38</Text>
          </ToneCard>
        </View>
      </View>
    </ToneApp>
  );
}

mount(() => (
  <Window id="main">
    <Page />
  </Window>
));`,
  },
  form: {
    title: "Validated form",
    description: "ToneField + ToneInput + required marks, validation and submit feedback.",
    code: `import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneApp, ToneButton, ToneCard, ToneField, ToneInput } from "nsh-tone";

function Form() {
  const email = signal("");
  const submitted = signal(false);
  const valid = () => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email());
  return (
    <ToneApp>
      <View style={{ flex: 1, padding: 24, gap: 16, alignItems: "center" }}>
        <View style={{ width: 420 }}>
          <ToneCard title="Invite a teammate" description="They will receive an email to join the workspace.">
            <View style={{ gap: 14 }}>
              <ToneField
                label="Work email"
                required
                description="Receipts and product updates only."
                error={submitted() && !valid() ? "Enter a valid email address." : undefined}
              >
                <ToneInput
                  value={email()}
                  placeholder="you@example.com"
                  clearable
                  invalid={submitted() && !valid()}
                  onChange={(e) => email.set(e.value)}
                />
              </ToneField>
              <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 8 }}>
                <ToneButton variant="ghost" label="Cancel" onPress={() => { email.set(""); submitted.set(false); }} />
                <ToneButton
                  label="Send invite"
                  onPress={() => {
                    submitted.set(true);
                    if (valid()) email.set("");
                  }}
                />
              </View>
              {submitted() && valid() ? (
                <Text style={{ fontSize: 12, color: String(token("tone-success-ink")) }}>Invite sent.</Text>
              ) : null}
            </View>
          </ToneCard>
        </View>
      </View>
    </ToneApp>
  );
}

mount(() => (
  <Window id="main">
    <Form />
  </Window>
));`,
  },
  settings: {
    title: "Settings screen",
    description: "ToneSwitch, ToneRadioGroup and ToneCard wired to NSH signals.",
    code: `import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneApp, ToneCard, ToneRadioGroup, ToneSwitch } from "nsh-tone";

function Settings() {
  const notify = signal(true);
  const density = signal("default");
  return (
    <ToneApp>
      <View style={{ flex: 1, padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: 600 }}>Settings</Text>
        <View style={{ maxWidth: 520 }}>
          <ToneCard title="Preferences" description="Applied instantly across the app.">
            <View style={{ gap: 14 }}>
              <ToneSwitch
                label="Notifications"
                description="Email and push alerts"
                checked={notify()}
                onChange={(e) => notify.set(e.checked)}
              />
              <ToneRadioGroup
                label="Density"
                options={[
                  { value: "compact", label: "Compact", description: "More rows per screen" },
                  { value: "default", label: "Default", description: "Balanced spacing" },
                  { value: "spacious", label: "Spacious", description: "Relaxed reading" },
                ]}
                value={density()}
                onChange={(v) => density.set(v)}
              />
            </View>
          </ToneCard>
        </View>
      </View>
    </ToneApp>
  );
}

mount(() => (
  <Window id="main">
    <Settings />
  </Window>
));`,
  },
  dialog: {
    title: "Confirm dialog",
    description: "A ToneDialog alertdialog opened by a destructive action.",
    code: `import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneApp, ToneButton, ToneCard, ToneDialog } from "nsh-tone";

function Confirm() {
  const open = signal(false);
  const deleted = signal(false);
  return (
    <ToneApp>
      <View style={{ flex: 1, padding: 24, gap: 16 }}>
        <View style={{ maxWidth: 460 }}>
          <ToneCard title="Danger zone" description="Deleting a project removes its notes and files.">
            <ToneButton variant="destructive" label="Delete project" onPress={() => open.set(true)} />
            {deleted() ? <Text style={{ fontSize: 13 }}>Project deleted.</Text> : null}
          </ToneCard>
        </View>
      </View>
      <ToneDialog
        role="alertdialog"
        size="sm"
        showClose={false}
        open={open()}
        title="Delete project?"
        description="This action cannot be undone."
        onOpenChange={(e) => open.set(e.open)}
        footer={
          <>
            <ToneButton variant="ghost" label="Cancel" onPress={() => open.set(false)} />
            <ToneButton variant="destructive" label="Delete" onPress={() => { deleted.set(true); open.set(false); }} />
          </>
        }
      />
    </ToneApp>
  );
}

mount(() => (
  <Window id="main">
    <Confirm />
  </Window>
));`,
  },
  toast: {
    title: "Toast actions",
    description: "ToneToaster mounted at the root with buttons firing success and danger toasts.",
    code: `import { mount, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneApp, ToneButton, ToneCard, ToneToaster, toast } from "nsh-tone";

function Toasts() {
  return (
    <ToneApp>
      <View style={{ flex: 1, padding: 24, gap: 16 }}>
        <View style={{ maxWidth: 460 }}>
          <ToneCard title="Notifications" description="Trigger feedback without blocking the page.">
            <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              <ToneButton
                label="Show success"
                onPress={() => toast({ id: "saved", title: "Saved", description: "Changes applied live.", kind: "success" })}
              />
              <ToneButton
                variant="secondary"
                label="Show error"
                onPress={() => toast({ id: "failed", title: "Upload failed", description: "Check your connection.", kind: "danger" })}
              />
            </View>
          </ToneCard>
        </View>
      </View>
      <ToneToaster testID="scaffold-toaster" />
    </ToneApp>
  );
}

mount(() => (
  <Window id="main">
    <Toasts />
  </Window>
));`,
  },
};

// ---------------------------------------------------------------------------
// Registry / token / api data
// ---------------------------------------------------------------------------

function parseTsv(file) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/).filter((l) => l.trim() !== "");
  const header = lines[0].split("\t");
  return lines.slice(1).map((line) => {
    const cells = line.split("\t");
    const row = {};
    header.forEach((h, i) => (row[h] = (cells[i] ?? "").trim()));
    return row;
  });
}

export function sliceTokens(query, { limit, family } = {}) {
  const theme = JSON.parse(readFileSync(join(ROOT, "packages/tone/theme/tone.theme.json"), "utf8"));
  const names = JSON.parse(readFileSync(join(ROOT, "theme/schema/tone-token-names.json"), "utf8")).tokens;
  let values = {};
  try {
    values = JSON.parse(readFileSync(join(ROOT, "packages/tone/theme/token-values.json"), "utf8")).tokens ?? {};
  } catch {
    values = {};
  }
  let match;
  if (query === undefined || query === null || query === "") {
    match = () => true;
  } else if (query.startsWith("/") && query.endsWith("/") && query.length > 2) {
    const re = new RegExp(query.slice(1, -1), "i");
    match = (name) => re.test(name);
  } else if (query.includes("*")) {
    const re = new RegExp("^" + query.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$", "i");
    match = (name) => re.test(name);
  } else {
    const q = query.toLowerCase();
    match = (name) => name.toLowerCase().includes(q) || name.toLowerCase().replace(/^tone-/, "").includes(q);
  }
  const vars = theme.cssVars ?? {};
  let rows = names
    .filter(match)
    .map((name) => {
      const tv = values[name];
      return {
        name,
        cssVar: `--${name}`,
        light: vars.light?.[name] ?? vars.theme?.[name] ?? tv?.light,
        dark: vars.dark?.[name] ?? vars.theme?.[name] ?? tv?.dark,
        theme: vars.theme?.[name],
        family: tv?.family,
        source: tv?.source,
      };
    })
    .filter((row) => !family || row.family === family);
  if (limit && Number.isFinite(Number(limit)) && Number(limit) > 0) rows = rows.slice(0, Number(limit));
  return rows;
}

export function apiInfo(id, lang = "en") {
  const rows = parseTsv(join(ROOT, "docs/registry/components.tsv"));
  const row = rows.find((r) => r.id === id);
  if (!row) return null;
  const docs = {
    en: `docs-site/src/content/api/${id}.en.md`,
    zh: `docs-site/src/content/api/${id}.zh.md`,
  };
  const docPath = docs[lang] ?? docs.en;
  const abs = join(ROOT, docPath);
  let body = "";
  let frontmatter = {};
  if (existsSync(abs)) {
    body = readFileSync(abs, "utf8");
    const fm = body.match(/^---\n([\s\S]*?)\n---/);
    if (fm) {
      for (const line of fm[1].split("\n")) {
        const i = line.indexOf(":");
        if (i > 0) frontmatter[line.slice(0, i).trim()] = line.slice(i + 1).trim();
      }
    }
  }
  const usage = [];
  const usageSection = body.match(/## Usage\n([\s\S]*?)(?:\n## |$)/);
  if (usageSection) {
    for (const m of usageSection[1].matchAll(/```tsx\n([\s\S]*?)```/g)) usage.push(m[1].trim());
  }
  return {
    id,
    name: row.name,
    nameZh: row.name_zh,
    exportName: row.export,
    category: row.category,
    chunk: row.chunk,
    bucket: row.bucket,
    status: row.status,
    audit: row.audit,
    docs,
    docPath,
    frontmatter,
    usage,
    body,
    exists: existsSync(abs),
  };
}

// ---------------------------------------------------------------------------
// Handoff / plan
// ---------------------------------------------------------------------------

function progressJson(extraArgs = []) {
  const out = execFileSync(process.execPath, [join(ROOT, "scripts/progress.mjs"), "--json", ...extraArgs], {
    cwd: ROOT,
    encoding: "utf8",
  });
  return JSON.parse(out);
}

function gitLine(args) {
  try {
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

export function buildHandoff() {
  const prog = progressJson(["--strict", "--next", "5"]);
  const status = readFileSync(join(ROOT, "STATUS.md"), "utf8");
  const snapshotMatch = status.match(/## 快照[^\n]*\n([\s\S]*?)\n## /);
  const snapshot = snapshotMatch ? snapshotMatch[1].trim() : "";
  return {
    repo: basename(ROOT),
    branch: gitLine(["rev-parse", "--abbrev-ref", "HEAD"]),
    commit: gitLine(["log", "-1", "--oneline"]),
    snapshot,
    stats: prog.stats,
    strict: prog.strict,
    violations: prog.violations,
    next: prog.next,
    commands: [
      "node scripts/progress.mjs",
      "node scripts/progress.mjs --next 5",
      "node scripts/tone.mjs audit",
      "node scripts/tone.mjs plan --next 5",
      "node scripts/run-tests.ts",
    ],
  };
}

export function handoffMarkdown(h) {
  const lines = [];
  lines.push(`# Handoff — ${h.repo}`);
  if (h.branch) lines.push(`- Branch: \`${h.branch}\`${h.commit ? ` @ ${h.commit}` : ""}`);
  lines.push(`- Progress: ${h.stats.done}/${h.stats.total} done (${h.stats.pct}%) · strict gate: ${h.strict ? "PASS" : "FAIL"} (${h.violations.length} violations)`);
  lines.push("");
  lines.push("## Snapshot");
  lines.push(h.snapshot || "(none)");
  lines.push("");
  lines.push("## Next 5");
  h.next.forEach((item, i) => lines.push(`${i + 1}. \`${item.id}\` [${item.phase}] ${item.name ?? ""}${item.status ? ` (${item.status})` : ""}`));
  lines.push("");
  lines.push("## Commands");
  h.commands.forEach((c) => lines.push(`- \`${c}\``));
  lines.push("");
  return lines.join("\n");
}


// ---------------------------------------------------------------------------
// init — write Tone theme/tailwind (and dependency) into an app's nsh.json
// ---------------------------------------------------------------------------

const TONE_PKG = join(ROOT, "packages/tone");
const TONE_THEME_FILE = join(TONE_PKG, "theme/tone.theme.json");
const TONE_TAILWIND_FILE = join(TONE_PKG, "theme/tailwind.json");

function posixRelative(fromDir, toPath) {
  let rel = relative(fromDir, toPath).split(sep).join("/");
  if (!rel.startsWith(".")) rel = `./${rel}`;
  return rel;
}

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function deepMerge(base, override) {
  if (isPlainObject(base) && isPlainObject(override)) {
    const out = { ...base };
    for (const [key, value] of Object.entries(override)) {
      out[key] = key in out ? deepMerge(out[key], value) : value;
    }
    return out;
  }
  return override === undefined ? base : override;
}

/**
 * Configure an app directory for nsh-tone: scaffold with `nsh init` when it
 * has no nsh.json, then write `theme` (pointing at packages/tone/theme/
 * tone.theme.json), merge the generated `tailwind` extension and add the
 * `nsh-tone` dependency (by path) unless present.
 */
export function initApp(options = {}) {
  const appDir = resolve(process.cwd(), options.dir ?? ".");
  const dryRun = !!options.dryRun;
  const force = !!options.force;
  const warnings = [];
  let createdApp = false;
  let manifestPath = join(appDir, "nsh.json");
  let manifest;
  let existed = existsSync(manifestPath);

  if (!existed) {
    if (options.noScaffold) {
      return { error: `no nsh.json in ${appDir} (remove --no-scaffold to run \`nsh init --template ts\`)` };
    }
    if (dryRun) {
      manifest = {
        name: options.name ?? basename(appDir),
        id: `com.example.${basename(appDir).toLowerCase().replace(/[^a-z0-9]/g, "") || "app"}`,
        version: "1.0.0",
        build: 1,
      };
      createdApp = true;
    } else {
      const args = ["init", appDir, "--template", "ts"];
      if (options.name) args.push("--name", String(options.name));
      const res = spawnSync("nsh", args, { encoding: "utf8" });
      if (res.error || res.status !== 0) {
        const detail = res.error ? res.error.message : `${res.stdout ?? ""}${res.stderr ?? ""}`.trim();
        return { error: `failed to scaffold ${appDir} with \`nsh init\`: ${detail || `exit ${res.status}`}` };
      }
      createdApp = true;
      existed = existsSync(manifestPath);
      if (!existed) return { error: `nsh init did not create ${manifestPath}` };
    }
  }

  if (!manifest) {
    const raw = readFileSync(manifestPath, "utf8");
    try {
      manifest = JSON.parse(raw);
    } catch (e) {
      return { error: `cannot parse ${manifestPath}: ${e.message}` };
    }
    if (!isPlainObject(manifest)) return { error: `${manifestPath} must contain a JSON object` };
  }

  const before = JSON.stringify(manifest);
  const themeAbs = TONE_THEME_FILE;
  const themeRel = posixRelative(appDir, themeAbs);
  let themeAction;
  if (manifest.theme === undefined || manifest.theme === null || manifest.theme === "") {
    manifest.theme = themeRel;
    themeAction = "set";
  } else if (resolve(appDir, String(manifest.theme)) === themeAbs) {
    themeAction = "unchanged";
  } else if (force) {
    manifest.theme = themeRel;
    themeAction = "replaced";
  } else {
    themeAction = "preserved";
    warnings.push(`existing theme "${manifest.theme}" kept; pass --force to point at ${themeRel}`);
  }

  const tailwindExt = JSON.parse(readFileSync(TONE_TAILWIND_FILE, "utf8"));
  const existingTailwind = isPlainObject(manifest.tailwind) ? manifest.tailwind : {};
  const mergedTailwind = force
    ? deepMerge(existingTailwind, tailwindExt)
    : deepMerge(tailwindExt, existingTailwind);
  manifest.tailwind = mergedTailwind;

  let dependency = { name: "nsh-tone", action: "skipped", spec: undefined };
  if (!options.noDependency) {
    const pkgDir = options.dependency ? resolve(process.cwd(), String(options.dependency)) : TONE_PKG;
    const spec = { path: posixRelative(appDir, pkgDir) };
    if (!isPlainObject(manifest.dependencies)) manifest.dependencies = {};
    const current = manifest.dependencies["nsh-tone"];
    if (current === undefined) {
      manifest.dependencies["nsh-tone"] = spec;
      dependency = { name: "nsh-tone", action: "added", spec };
    } else if (JSON.stringify(current) === JSON.stringify(spec)) {
      dependency = { name: "nsh-tone", action: "unchanged", spec: current };
    } else if (force) {
      manifest.dependencies["nsh-tone"] = spec;
      dependency = { name: "nsh-tone", action: "updated", spec };
    } else {
      dependency = { name: "nsh-tone", action: "preserved", spec: current };
      warnings.push("existing nsh-tone dependency kept; pass --force to point it at " + spec.path);
    }
  }

  const changed = createdApp || JSON.stringify(manifest) !== before;
  if (!dryRun && changed) {
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  }
  return {
    appDir,
    manifestPath: relative(process.cwd(), manifestPath) || "nsh.json",
    createdApp,
    scaffolded: createdApp,
    dryRun,
    changed,
    theme: { field: manifest.theme, library: relative(ROOT, themeAbs).split(sep).join("/"), action: themeAction },
    tailwind: {
      keys: Object.keys(mergedTailwind),
      added: Object.keys(tailwindExt).filter((k) => !(k in existingTailwind)),
    },
    dependency,
    warnings,
  };
}

function commandInit(args) {
  const { positional, flags } = parseArgs(args);
  const dir = positional[0] ?? ".";
  if (positional.length > 1) {
    console.error(`init takes at most one directory (got ${positional.length})`);
    return 1;
  }
  const result = initApp({
    dir,
    name: flags.name !== undefined && flags.name !== true ? String(flags.name) : undefined,
    force: !!flags.force,
    dryRun: !!flags["dry-run"],
    noScaffold: !!flags["no-scaffold"],
    noDependency: !!flags["no-dependency"],
    dependency: flags.dependency !== undefined && flags.dependency !== true ? String(flags.dependency) : undefined,
  });
  if (result.error) {
    console.error(result.error);
    return 1;
  }
  if (flags.json) {
    console.log(JSON.stringify(result, null, 2));
    return 0;
  }
  const lines = [];
  if (result.createdApp) lines.push(`${result.dryRun ? "would create" : "created"} app: ${relative(process.cwd(), result.appDir) || "."}`);
  lines.push(`nsh.json: ${result.manifestPath}${result.changed ? (result.dryRun ? " (would change)" : " (updated)") : " (unchanged)"}`);
  lines.push(`theme: ${result.theme.field} (${result.theme.action})`);
  lines.push(`tailwind: ${result.tailwind.keys.join(", ")}${result.tailwind.added.length ? ` (+${result.tailwind.added.length})` : ""}`);
  lines.push(`dependency nsh-tone: ${result.dependency.action}${result.dependency.spec ? ` ${JSON.stringify(result.dependency.spec)}` : ""}`);
  for (const w of result.warnings) lines.push(`warning: ${w}`);
  if (!result.dryRun && result.changed) {
    lines.push("");
    lines.push(`Next: cd ${relative(process.cwd(), result.appDir) || "."} && nsh check`);
  }
  console.log(lines.join("\n"));
  return 0;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const BOOLEAN_FLAGS = new Set([
  "json",
  "strict",
  "full",
  "quiet",
  "list",
  "list-rules",
  "all",
  "help",
  "version",
  "no-color",
  "force",
  "dry-run",
  "no-dependency",
  "no-scaffold",
]);

function parseArgs(args) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--") {
      positional.push(...args.slice(i + 1));
      break;
    }
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq > 0) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
        continue;
      }
      const key = a.slice(2);
      if (BOOLEAN_FLAGS.has(key)) {
        flags[key] = true;
        continue;
      }
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
      continue;
    }
    if (a.startsWith("-") && a.length > 1) {
      flags[a.slice(1)] = true;
      continue;
    }
    positional.push(a);
  }
  return { positional, flags };
}

const HELP = `NSH Tone CLI (tone.mjs) — offline audit, content and scaffolding

Usage:
  node scripts/tone.mjs <command> [args] [options]

Commands:
  audit [paths...]           Run 24 static rules (TONE-001..024) over TS/TSX
      --json                 Machine-readable report
      --strict               Fail on SHOULD violations too (default: MUST only)
      --rule <ids>           Only run these rules (comma-separated, e.g. TONE-001,TONE-015)
      --list-rules           List all rules with severity and fix (use with --json for data)
  principles [query]         Tone's 11 design principles (--json supported)
  tokens --slice <query>     Slice the 362 tokens with light/dark values
      --slice <q>            Substring, glob (tone-bg*) or /regex/
      --all                  List every token (same as --slice "")
      --limit <n>            Limit rows
      --json                 Machine-readable rows
  api <id>                   Component metadata + usage from registry/docs
      --lang en|zh           Docs language (default en)
      --full                 Print the full Markdown doc
      --list                 List known component ids
      --json                 Machine-readable info
  recipe [name]              Copy-in TSX recipes (--json)
  scaffold <kind>            Ready-to-run starter files: ${Object.keys(SCAFFOLDS).join(", ")}
      --out <file>           Write the file (default: print to stdout)
  init [DIR]                 Configure an app for nsh-tone: scaffolds with
                             "nsh init --template ts" when nsh.json is missing,
                             writes theme/tailwind + nsh-tone dependency
      --name <name>          App display name for a newly scaffolded app
      --force                Replace an existing theme/dependency, let Tone
                             tailwind keys win conflicts
      --dependency <dir>     Path to the nsh-tone package (default packages/tone)
      --no-dependency        Do not add/change the nsh-tone dependency
      --no-scaffold          Require an existing nsh.json (never run nsh init)
      --dry-run              Report without writing nsh.json
      --json                 Machine-readable summary
  plan [--next N]            Next actionable queue items (--json)
  handoff                    Compact handoff brief (--json)
      --out <file>           Write Markdown to a file
  help | --help | --version

Exit codes: 0 ok; 1 usage error or audit violations (MUST by default, all with --strict).
`;

function formatAuditText(report, quiet = false) {
  const lines = [];
  if (!quiet) {
    for (const v of report.violations) {
      lines.push(`${v.file}:${v.line}  ${v.rule} [${v.severity.toUpperCase()}] ${v.title}`);
      lines.push(`    ${v.message}`);
    }
    if (report.violations.length) lines.push("");
  }
  if (report.warnings?.length) {
    for (const w of report.warnings) lines.push(`warning: ${w}`);
  }
  lines.push(
    `audit: ${report.files} files · ${report.rules} rules · ${report.summary.must} MUST · ${report.summary.should} SHOULD · ${report.summary.total} total`
  );
  return lines.join("\n");
}

function commandAudit(args) {
  const { positional, flags } = parseArgs(args);
  if (flags["list-rules"]) {
    if (flags.json) {
      console.log(JSON.stringify(RULES, null, 2));
    } else {
      for (const r of RULES) {
        console.log(`${r.id} [${r.severity.toUpperCase()}] ${r.title} / ${r.titleZh}`);
        console.log(`  ${r.description}`);
        console.log(`  fix: ${r.fix}`);
      }
      console.log(`\n${RULES.length} rules`);
    }
    return 0;
  }
  const report = runAudit(positional, { rule: flags.rule });
  if (flags.json) {
    console.log(JSON.stringify({ ...report, rules: RULES.map((r) => ({ id: r.id, severity: r.severity, title: r.title })) }, null, 2));
  } else {
    console.log(formatAuditText(report, !!flags.quiet));
  }
  const failing = flags.strict ? report.summary.total > 0 : report.summary.must > 0;
  return failing ? 1 : 0;
}

function commandPrinciples(args) {
  const { positional, flags } = parseArgs(args);
  const q = positional.join(" ").toLowerCase();
  const rows = q
    ? PRINCIPLES.filter((p) => `${p.id} ${p.title} ${p.titleZh} ${p.summary} ${p.summaryZh}`.toLowerCase().includes(q))
    : PRINCIPLES;
  if (flags.json) {
    console.log(JSON.stringify(rows, null, 2));
    return 0;
  }
  for (const p of rows) {
    console.log(`${p.id} · ${p.title} / ${p.titleZh}`);
    console.log(`  ${p.summary}`);
    console.log(`  ${p.summaryZh}`);
  }
  console.log(`\n${rows.length}/${PRINCIPLES.length} principles`);
  return 0;
}

function commandTokens(args) {
  const { positional, flags } = parseArgs(args);
  const query = flags.slice !== undefined ? String(flags.slice) : flags.all ? "" : positional.join(" ");
  if (flags.slice === undefined && !flags.all && !positional.length) {
    const all = sliceTokens("");
    console.log(`${all.length} Tone tokens. Use --slice <query> (e.g. --slice bg, --slice "tone-bg*", --slice /accent/) or --all.`);
    return 0;
  }
  const rows = sliceTokens(query, { limit: flags.limit });
  if (flags.json) {
    console.log(JSON.stringify({ query: query ?? "", count: rows.length, tokens: rows }, null, 2));
    return 0;
  }
  if (!rows.length) {
    console.error(`no tokens match "${query}"`);
    return 1;
  }
  for (const r of rows) {
    const light = r.light ?? "—";
    const dark = r.dark ?? "—";
    console.log(`${r.cssVar.padEnd(36)} light=${String(light).padEnd(24)} dark=${dark}`);
  }
  console.log(`\n${rows.length} token${rows.length === 1 ? "" : "s"}`);
  return 0;
}

function commandApi(args) {
  const { positional, flags } = parseArgs(args);
  const rows = parseTsv(join(ROOT, "docs/registry/components.tsv"));
  if (flags.list || !positional.length) {
    if (flags.json) {
      console.log(JSON.stringify(rows.map((r) => ({ id: r.id, export: r.export, name: r.name, nameZh: r.name_zh, status: r.status })), null, 2));
      return 0;
    }
    console.log(rows.map((r) => `${r.id} (${r.export})`).join("\n"));
    console.log(`\n${rows.length} entries · usage: node scripts/tone.mjs api <id>`);
    return 0;
  }
  const id = positional[0];
  const lang = flags.lang === "zh" ? "zh" : "en";
  const info = apiInfo(id, lang);
  if (!info) {
    const suggestions = rows
      .map((r) => r.id)
      .filter((x) => x.includes(id) || id.includes(x))
      .slice(0, 5);
    console.error(`unknown component "${id}"${suggestions.length ? ` — did you mean: ${suggestions.join(", ")}?` : ""}`);
    return 1;
  }
  if (flags.json) {
    const { body, ...rest } = info;
    console.log(JSON.stringify(rest, null, 2));
    return 0;
  }
  if (flags.full) {
    console.log(info.body || `(missing doc: ${info.docPath})`);
    return info.exists ? 0 : 1;
  }
  console.log(`${info.exportName} · ${info.id} — ${info.name} / ${info.nameZh}`);
  console.log(`category: ${info.category} · chunk: ${info.chunk} · bucket: ${info.bucket} · status: ${info.status} · audit: ${info.audit}`);
  console.log(`docs: ${info.docPath}${info.exists ? "" : " (missing)"}`);
  if (info.frontmatter.title) console.log(`title: ${info.frontmatter.title} — ${info.frontmatter.description ?? ""}`);
  if (info.usage.length) {
    console.log("\nUsage:");
    for (const block of info.usage) {
      console.log("```tsx");
      console.log(block);
      console.log("```");
    }
  }
  return info.exists ? 0 : 1;
}

function commandRecipe(args) {
  const { positional, flags } = parseArgs(args);
  if (!positional.length) {
    if (flags.json) {
      console.log(JSON.stringify(Object.entries(RECIPES).map(([name, r]) => ({ name, title: r.title, description: r.description })), null, 2));
      return 0;
    }
    for (const [name, r] of Object.entries(RECIPES)) console.log(`${name.padEnd(10)} ${r.title} — ${r.description}`);
    console.log(`\n${Object.keys(RECIPES).length} recipes · usage: node scripts/tone.mjs recipe <name>`);
    return 0;
  }
  const name = positional[0];
  const recipe = RECIPES[name];
  if (!recipe) {
    console.error(`unknown recipe "${name}" — available: ${Object.keys(RECIPES).join(", ")}`);
    return 1;
  }
  if (flags.json) {
    console.log(JSON.stringify({ name, ...recipe }, null, 2));
    return 0;
  }
  console.log(`# ${recipe.title}\n# ${recipe.description}\n`);
  console.log(recipe.code);
  return 0;
}

function commandScaffold(args) {
  const { positional, flags } = parseArgs(args);
  if (!positional.length || flags.list) {
    if (flags.json) {
      console.log(JSON.stringify(Object.entries(SCAFFOLDS).map(([name, s]) => ({ name, title: s.title, description: s.description })), null, 2));
      return 0;
    }
    for (const [name, s] of Object.entries(SCAFFOLDS)) console.log(`${name.padEnd(10)} ${s.title} — ${s.description}`);
    console.log(`\n${Object.keys(SCAFFOLDS).length} scaffolds · usage: node scripts/tone.mjs scaffold <kind> [--out file.tsx]`);
    return 0;
  }
  const kind = positional[0];
  const scaffold = SCAFFOLDS[kind];
  if (!scaffold) {
    console.error(`unknown scaffold "${kind}" — available: ${Object.keys(SCAFFOLDS).join(", ")}`);
    return 1;
  }
  if (flags.out && flags.out !== true) {
    const out = isAbsolute(String(flags.out)) ? String(flags.out) : resolve(process.cwd(), String(flags.out));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, scaffold.code + "\n");
    console.log(`wrote ${relative(process.cwd(), out) || out}`);
    return 0;
  }
  process.stdout.write(scaffold.code + "\n");
  return 0;
}

function commandPlan(args) {
  const { flags } = parseArgs(args);
  const n = Number(flags.next ?? 5) || 5;
  const prog = progressJson(["--next", String(n)]);
  if (flags.json) {
    console.log(JSON.stringify({ stats: prog.stats, next: prog.next }, null, 2));
    return 0;
  }
  console.log(`Progress: ${prog.stats.done}/${prog.stats.total} (${prog.stats.pct}%) · next ${n}`);
  prog.next.forEach((item, i) => {
    console.log(`${i + 1}. ${item.id} [${item.phase}] ${item.status} — ${item.name ?? ""}`);
  });
  return 0;
}

function commandHandoff(args) {
  const { flags } = parseArgs(args);
  const h = buildHandoff();
  if (flags.json) {
    console.log(JSON.stringify(h, null, 2));
    return 0;
  }
  const md = handoffMarkdown(h);
  if (flags.out && flags.out !== true) {
    const out = isAbsolute(String(flags.out)) ? String(flags.out) : resolve(process.cwd(), String(flags.out));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
    console.log(`wrote ${relative(process.cwd(), out) || out}`);
    return 0;
  }
  process.stdout.write(md);
  return 0;
}

export function runCli(argv) {
  const cmd = argv[0];
  const rest = argv.slice(1);
  if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") {
    console.log(HELP);
    return 0;
  }
  if (cmd === "--version" || cmd === "version") {
    console.log("tone.mjs 1.0.0 (NSH Tone audit CLI)");
    return 0;
  }
  if (cmd === "audit") return commandAudit(rest);
  if (cmd === "principles") return commandPrinciples(rest);
  if (cmd === "tokens") return commandTokens(rest);
  if (cmd === "api") return commandApi(rest);
  if (cmd === "recipe") return commandRecipe(rest);
  if (cmd === "scaffold") return commandScaffold(rest);
  if (cmd === "plan") return commandPlan(rest);
  if (cmd === "handoff") return commandHandoff(rest);
  if (cmd === "init") return commandInit(rest);
  console.error(`unknown command "${cmd}"\n`);
  console.error(HELP);
  return 1;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(SELF)) {
  process.exitCode = runCli(process.argv.slice(2));
}
