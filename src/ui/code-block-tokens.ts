/**
 * Lightweight syntax tokenizer for ToneCodeBlock.
 *
 * NSH has no Shiki; this tokenizer approximates Tone's Shiki token classes
 * for the supported languages so the look's `tone-*-ink` colour mapping
 * matches Tone's CSS-variable theme. Every line's token contents
 * concatenate back to the exact source line.
 */
import type { ToneCodeTokenKind } from "../looks";

export type ToneCodeLanguage =
  | "tsx"
  | "ts"
  | "jsx"
  | "js"
  | "css"
  | "html"
  | "yaml"
  | "markdown"
  | "md"
  | "bash"
  | "sh"
  | "json"
  | "python"
  | "py"
  | "sql"
  | "go"
  | "rust"
  | "rs"
  | "swift"
  | "kotlin"
  | "kt"
  | "diff"
  | "text";

export interface ToneCodeToken {
  content: string;
  kind: ToneCodeTokenKind;
}

export interface ToneCodeTab {
  id: string;
  label: string;
  code: string;
  language?: ToneCodeLanguage;
  highlightLines?: ReadonlyArray<number>;
  /** 1-based line numbers highlighted as inline diff additions (`+`). */
  addedLines?: ReadonlyArray<number>;
  /** 1-based line numbers highlighted as inline diff removals (`−`). */
  removedLines?: ReadonlyArray<number>;
}

type Family = "js" | "css" | "html" | "json" | "python" | "bash" | "sql" | "go" | "rust" | "swift" | "kotlin" | "yaml" | "markdown" | "diff" | "text";

function familyOf(lang: ToneCodeLanguage): Family {
  switch (lang) {
    case "tsx":
    case "ts":
    case "jsx":
    case "js":
      return "js";
    case "css":
      return "css";
    case "html":
      return "html";
    case "json":
      return "json";
    case "python":
    case "py":
      return "python";
    case "bash":
    case "sh":
      return "bash";
    case "sql":
      return "sql";
    case "go":
      return "go";
    case "rust":
    case "rs":
      return "rust";
    case "swift":
      return "swift";
    case "kotlin":
    case "kt":
      return "kotlin";
    case "yaml":
      return "yaml";
    case "markdown":
    case "md":
      return "markdown";
    case "diff":
      return "diff";
    default:
      return "text";
  }
}

export function inferCodeLanguage(tab?: ToneCodeTab, fallback?: ToneCodeLanguage): ToneCodeLanguage {
  if (tab?.language) return tab.language;
  if (fallback) return fallback;
  const label = (tab?.label ?? "").toLowerCase();
  if (label.endsWith(".diff") || label.endsWith(".patch") || label.includes("diff")) return "diff";
  if (label.endsWith(".py") || label.includes("python")) return "python";
  if (label.endsWith(".sql") || label.includes("sql")) return "sql";
  if (label.endsWith(".go") || label.includes("golang")) return "go";
  if (label.endsWith(".rs") || label.includes("rust")) return "rust";
  if (label.endsWith(".swift") || label.includes("swift")) return "swift";
  if (label.endsWith(".kt") || label.endsWith(".kts") || label.includes("kotlin")) return "kotlin";
  if (label.endsWith(".css") || label.includes("css")) return "css";
  if (label.endsWith(".html") || label.endsWith(".htm")) return "html";
  if (label.endsWith(".yml") || label.endsWith(".yaml")) return "yaml";
  if (label.endsWith(".md") || label.endsWith(".mdx") || label.includes("markdown")) return "markdown";
  if (label.endsWith(".json") || label.includes("json")) return "json";
  if (
    label.endsWith(".sh") ||
    label.includes("bash") ||
    label.includes("cli") ||
    label.includes("pnpm") ||
    label.includes("npm") ||
    label.includes("yarn") ||
    label.includes("bun")
  ) {
    return "bash";
  }
  if (label.endsWith(".tsx")) return "tsx";
  if (label.endsWith(".ts")) return "ts";
  if (label.endsWith(".jsx")) return "jsx";
  if (label.endsWith(".js") || label.endsWith(".mjs") || label.endsWith(".cjs")) return "js";

  const sample = (tab?.code ?? "").trimStart();
  if (sample.startsWith("diff --git") || /^@@\s+-\d+/.test(sample)) return "diff";
  if (sample.startsWith("{") || sample.startsWith("[")) return "json";
  if (sample.startsWith("--") || sample.startsWith(":root") || sample.startsWith("@import")) return "css";
  if (/^(?:SELECT|INSERT|UPDATE|DELETE|CREATE|WITH)\b/i.test(sample)) return "sql";
  if (/^(?:def|class|from\s+\S+\s+import)\b/.test(sample)) return "python";
  if (/^package\s+\w+/.test(sample) && /\bfunc\b/.test(sample)) return "go";
  if (/^(?:pub\s+)?fn\s+\w+/.test(sample)) return "rust";
  if (/^import\s+SwiftUI\b/.test(sample)) return "swift";
  if (/^(?:@Composable|fun\s+\w+)/.test(sample)) return "kotlin";
  if (/^(?:npx|pnpm|npm|yarn|bun|curl|git)\b/.test(sample)) return "bash";
  if (/^(?:import\s|export\s|const\s|let\s|function\s|interface\s|type\s|<[A-Z])/.test(sample)) {
    return "tsx";
  }
  return "text";
}

const JS_KEYWORDS = new Set([
  "import", "export", "from", "default", "const", "let", "var", "function", "return",
  "if", "else", "for", "while", "do", "switch", "case", "break", "continue", "new",
  "class", "extends", "implements", "interface", "type", "enum", "async", "await",
  "yield", "try", "catch", "finally", "throw", "typeof", "instanceof", "in", "of",
  "as", "void", "delete", "this", "super", "static", "public", "private", "protected",
  "readonly", "get", "set", "declare", "namespace", "keyof", "infer", "satisfies",
]);
const JS_CONSTANTS = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);
const PY_KEYWORDS = new Set([
  "def", "class", "return", "if", "elif", "else", "for", "while", "in", "not", "and",
  "or", "import", "from", "as", "with", "try", "except", "finally", "raise", "lambda",
  "pass", "break", "continue", "yield", "async", "await", "global", "nonlocal", "assert",
  "del", "is", "match", "case",
]);
const PY_CONSTANTS = new Set(["None", "True", "False"]);
const BASH_KEYWORDS = new Set([
  "if", "then", "else", "elif", "fi", "for", "in", "do", "done", "case", "esac",
  "while", "until", "function", "return", "export", "local", "readonly", "select", "time", "unset",
]);
const SQL_KEYWORDS = new Set([
  "select", "from", "where", "group", "by", "order", "having", "limit", "offset", "join",
  "left", "right", "inner", "outer", "full", "cross", "on", "as", "and", "or", "not",
  "in", "is", "null", "like", "between", "insert", "into", "values", "update", "set",
  "delete", "create", "table", "index", "view", "drop", "alter", "add", "column",
  "primary", "key", "foreign", "references", "distinct", "union", "all", "case", "when",
  "then", "else", "end", "asc", "desc", "with", "returning", "conflict", "do", "nothing",
]);
const GO_KEYWORDS = new Set([
  "break", "default", "func", "interface", "select", "case", "defer", "go", "map",
  "struct", "chan", "else", "goto", "package", "switch", "const", "fallthrough", "if",
  "range", "type", "continue", "for", "import", "return", "var",
]);
const GO_CONSTANTS = new Set(["true", "false", "nil", "iota"]);
const RUST_KEYWORDS = new Set([
  "as", "break", "const", "continue", "crate", "else", "enum", "extern", "fn", "for",
  "if", "impl", "in", "let", "loop", "match", "mod", "move", "mut", "pub", "ref",
  "return", "self", "Self", "static", "struct", "super", "trait", "type", "unsafe",
  "use", "where", "while", "async", "await", "dyn", "box", "macro_rules",
]);
const RUST_CONSTANTS = new Set(["true", "false", "None", "Some", "Ok", "Err"]);
const SWIFT_KEYWORDS = new Set([
  "func", "let", "var", "class", "struct", "enum", "protocol", "extension", "import",
  "return", "if", "else", "for", "in", "while", "switch", "case", "default", "break",
  "continue", "guard", "defer", "do", "catch", "throw", "throws", "try", "async", "await",
  "public", "private", "internal", "fileprivate", "open", "static", "final", "override",
  "init", "deinit", "self", "Self", "as", "is", "where", "some", "any", "mutating", "typealias",
]);
const SWIFT_CONSTANTS = new Set(["nil", "true", "false"]);
const KOTLIN_KEYWORDS = new Set([
  "fun", "val", "var", "class", "object", "interface", "data", "sealed", "enum", "package",
  "import", "return", "if", "else", "when", "for", "in", "while", "do", "break", "continue",
  "try", "catch", "finally", "throw", "is", "as", "this", "super", "override", "open",
  "private", "public", "protected", "internal", "companion", "suspend", "inline", "lateinit",
  "by", "constructor", "init",
]);
const KOTLIN_CONSTANTS = new Set(["null", "true", "false"]);
const YAML_CONSTANTS = new Set(["true", "false", "null", "yes", "no", "~"]);

const IDENT_START = /[A-Za-z_$]/;
const IDENT_PART = /[A-Za-z0-9_$]/;
const DIGIT = /[0-9]/;
const WS = /\s/;
const PUNCT = "(){}[];,.:";
const OPERATORS = "=+-*/%<>!&|?^~@";

interface TokenizeState {
  blockComment: boolean;
  htmlComment: boolean;
  inTag: boolean;
  pendingTag: boolean;
}

function push(tokens: ToneCodeToken[], content: string, kind: ToneCodeTokenKind): void {
  if (!content) return;
  const last = tokens[tokens.length - 1];
  if (last && last.kind === kind && kind === "plain") {
    last.content += content;
    return;
  }
  tokens.push({ content, kind });
}

function readString(line: string, start: number, quote: string): number {
  let i = start + quote.length;
  while (i < line.length) {
    if (line[i] === "\\") {
      i += 2;
      continue;
    }
    if (line.startsWith(quote, i)) return i + quote.length;
    i++;
  }
  return line.length;
}

function readNumber(line: string, start: number): number {
  const rest = line.slice(start);
  const m = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(rest);
  return m ? start + m[0].length : start + 1;
}

function readIdentifier(line: string, start: number, extra?: RegExp): number {
  let i = start + 1;
  while (i < line.length) {
    const ch = line[i]!;
    if (IDENT_PART.test(ch) || ch === "-" && extra?.test("-")) i++;
    else break;
  }
  return i;
}

function nextNonSpace(line: string, i: number): number {
  let j = i;
  while (j < line.length && WS.test(line[j]!)) j++;
  return j;
}

function tokenizeGenericLine(
  line: string,
  family: Family,
  state: TokenizeState,
  tokens: ToneCodeToken[],
): void {
  let i = 0;
  const lineComment =
    family === "python" ? "#" :
    family === "bash" ? "#" :
    family === "yaml" ? "#" :
    family === "sql" ? "--" :
    family === "js" || family === "go" || family === "rust" || family === "swift" || family === "kotlin" ? "//" :
    undefined;
  const supportsBlock = family === "js" || family === "css" || family === "rust" || family === "swift" || family === "kotlin" || family === "go";
  const supportsHtmlComment = family === "html";
  const keywords =
    family === "js" ? JS_KEYWORDS :
    family === "python" ? PY_KEYWORDS :
    family === "bash" ? BASH_KEYWORDS :
    family === "sql" ? SQL_KEYWORDS :
    family === "go" ? GO_KEYWORDS :
    family === "rust" ? RUST_KEYWORDS :
    family === "swift" ? SWIFT_KEYWORDS :
    family === "kotlin" ? KOTLIN_KEYWORDS :
    new Set<string>();
  const constants =
    family === "js" ? JS_CONSTANTS :
    family === "python" ? PY_CONSTANTS :
    family === "go" ? GO_CONSTANTS :
    family === "rust" ? RUST_CONSTANTS :
    family === "swift" ? SWIFT_CONSTANTS :
    family === "kotlin" ? KOTLIN_CONSTANTS :
    family === "yaml" ? YAML_CONSTANTS :
    family === "sql" ? new Set(["null", "true", "false"]) :
    new Set<string>();
  const caseInsensitiveKeywords = family === "sql";
  let expectFunctionName = false;
  let expectTypeName = false;
  let expectPropertyValue = false;

  while (i < line.length) {
    if (state.htmlComment) {
      const end = line.indexOf("-->", i);
      if (end < 0) {
        push(tokens, line.slice(i), "comment");
        return;
      }
      push(tokens, line.slice(i, end + 3), "comment");
      state.htmlComment = false;
      i = end + 3;
      continue;
    }
    if (state.blockComment) {
      const end = line.indexOf("*/", i);
      if (end < 0) {
        push(tokens, line.slice(i), "comment");
        return;
      }
      push(tokens, line.slice(i, end + 2), "comment");
      state.blockComment = false;
      i = end + 2;
      continue;
    }
    const ch = line[i]!;
    // Whitespace
    if (WS.test(ch)) {
      let j = i;
      while (j < line.length && WS.test(line[j]!)) j++;
      push(tokens, line.slice(i, j), "plain");
      i = j;
      continue;
    }
    // Comments
    if (supportsBlock && line.startsWith("/*", i)) {
      const end = line.indexOf("*/", i + 2);
      if (end < 0) {
        push(tokens, line.slice(i), "comment");
        state.blockComment = true;
        return;
      }
      push(tokens, line.slice(i, end + 2), "comment");
      i = end + 2;
      continue;
    }
    if (supportsHtmlComment && line.startsWith("<!--", i)) {
      const end = line.indexOf("-->", i + 4);
      if (end < 0) {
        push(tokens, line.slice(i), "comment");
        state.htmlComment = true;
        return;
      }
      push(tokens, line.slice(i, end + 3), "comment");
      i = end + 3;
      continue;
    }
    if (lineComment && line.startsWith(lineComment, i)) {
      // In JS/TS, `//` inside a URL is rare on source lines; accept.
      push(tokens, line.slice(i), "comment");
      return;
    }
    // String literals
    if (ch === '"' || ch === "'" || (ch === "`" && (family === "js" || family === "go"))) {
      let quote = ch;
      if (family === "python" && (line.startsWith('"""', i) || line.startsWith("'''", i))) {
        quote = line.slice(i, i + 3);
      }
      const end = readString(line, i, quote);
      const content = line.slice(i, end);
      if (family === "json" || family === "yaml" || family === "css") {
        const j = nextNonSpace(line, end);
        if ((family === "json" || family === "yaml") && line[j] === ":" && quote === '"' || (family === "json" && line[j] === ":" && quote === '"')) {
          push(tokens, content, "property");
        } else {
          push(tokens, content, "string");
        }
      } else {
        push(tokens, content, "string");
      }
      i = end;
      expectPropertyValue = false;
      continue;
    }
    // Numbers
    if (DIGIT.test(ch) || (ch === "." && DIGIT.test(line[i + 1] ?? ""))) {
      const end = readNumber(line, i);
      push(tokens, line.slice(i, end), "number");
      i = end;
      continue;
    }
    // HTML/JSX markup
    if (family === "html" || family === "js") {
      if (ch === "<" && (IDENT_START.test(line[i + 1] ?? "") || line[i + 1] === "/" || line[i + 1] === "!")) {
        // Only treat `<` as markup in js when it looks like a tag (letter or /) — not `a < b`.
        if (line[i + 1] === "/" || IDENT_START.test(line[i + 1] ?? "")) {
          push(tokens, ch, "punctuation");
          i++;
          if (line[i] === "/") {
            push(tokens, "/", "punctuation");
            i++;
          }
          state.inTag = true;
          state.pendingTag = true;
          continue;
        }
      }
      if (ch === ">" && state.inTag) {
        // Could be arrow `=>` inside JSX expression; only close when previous char isn't '='.
        if (line[i - 1] !== "=") {
          push(tokens, ">", "punctuation");
          i++;
          state.inTag = false;
          state.pendingTag = false;
          continue;
        }
      }
      if (ch === "/" && line[i + 1] === ">" && state.inTag) {
        push(tokens, "/>", "punctuation");
        i += 2;
        state.inTag = false;
        state.pendingTag = false;
        continue;
      }
    }
    // CSS hex color
    if (family === "css" && ch === "#" && /[0-9a-fA-F]/.test(line[i + 1] ?? "")) {
      let j = i + 1;
      while (j < line.length && /[0-9a-fA-F]/.test(line[j]!)) j++;
      push(tokens, line.slice(i, j), "constant");
      i = j;
      continue;
    }
    // Identifiers / keywords
    if (IDENT_START.test(ch) || (family === "css" && ch === "-")) {
      const cssProp = family === "css";
      const hyphenWords = cssProp || family === "html" || family === "bash" || family === "yaml" || family === "markdown";
      const end = readIdentifier(line, i, hyphenWords ? /-/ : undefined);
      const word = line.slice(i, end);
      const lower = caseInsensitiveKeywords ? word.toLowerCase() : word;
      if (family === "html" && !state.inTag) {
        push(tokens, word, "plain");
      } else if (state.inTag) {
        if (state.pendingTag) {
          push(tokens, word, "tag");
          state.pendingTag = false;
        } else {
          const j = nextNonSpace(line, end);
          push(tokens, word, line[j] === "=" ? "attribute" : "plain");
        }
      } else if (state.blockComment) {
        // unreachable
      } else if (expectFunctionName) {
        push(tokens, word, "function");
        expectFunctionName = false;
      } else if (expectTypeName) {
        push(tokens, word, "type");
        expectTypeName = false;
      } else if (keywords.has(lower)) {
        push(tokens, word, "keyword");
        if (lower === "function" || lower === "func" || lower === "fn" || lower === "def" || lower === "fun") {
          expectFunctionName = true;
        } else if (lower === "class" || lower === "interface" || lower === "struct" || lower === "enum" || lower === "trait" || lower === "type" || lower === "protocol") {
          expectTypeName = true;
        }
      } else if (constants.has(lower)) {
        push(tokens, word, "constant");
      } else if (cssProp) {
        const j = nextNonSpace(line, end);
        if (line[j] === ":") push(tokens, word, "property");
        else push(tokens, word, "tag");
      } else if (family === "yaml") {
        const j = nextNonSpace(line, end);
        if (line[j] === ":") push(tokens, word, "property");
        else push(tokens, word, "plain");
      } else if (family === "js") {
        // Calls: identifier followed by `(`
        const j = nextNonSpace(line, end);
        if (line[j] === "(" && !keywords.has(word)) {
          push(tokens, word, "function");
        } else if (/^[A-Z]/.test(word) && word.length > 1) {
          push(tokens, word, "type");
        } else if (line[i - 1] === ".") {
          push(tokens, word, "property");
        } else {
          push(tokens, word, "plain");
        }
      } else if (family === "bash" && ch === "$") {
        push(tokens, word, "constant");
      } else if (family === "json") {
        push(tokens, word, "plain");
      } else {
        const j = nextNonSpace(line, end);
        if (line[j] === "(" && family !== "sql") {
          push(tokens, word, "function");
        } else if (/^[A-Z]/.test(word) && word.length > 1) {
          push(tokens, word, "type");
        } else {
          push(tokens, word, "plain");
        }
      }
      i = end;
      // Bash `$VAR` — allow `$` inside identifiers at start
      if (family === "bash" && line[i] === "{" ) {
        // leave to punctuation
      }
      continue;
    }
    if (family === "bash" && ch === "$") {
      let j = i + 1;
      if (line[j] === "{") {
        const close = line.indexOf("}", j);
        j = close >= 0 ? close + 1 : line.length;
      } else {
        while (j < line.length && /[A-Za-z0-9_$]/.test(line[j]!)) j++;
      }
      push(tokens, line.slice(i, j), "constant");
      i = j;
      continue;
    }
    if (family === "yaml" && (ch === "-" || ch === ":") && (i === 0 || WS.test(line[i - 1] ?? ""))) {
      push(tokens, ch, "punctuation");
      i++;
      continue;
    }
    if (PUNCT.includes(ch)) {
      push(tokens, ch, "punctuation");
      i++;
      continue;
    }
    if (OPERATORS.includes(ch)) {
      push(tokens, ch, "operator");
      i++;
      continue;
    }
    // Fallback single character as plain
    push(tokens, ch, "plain");
    i++;
  }
}

function tokenizeCssLine(line: string, state: TokenizeState): ToneCodeToken[] {
  const tokens: ToneCodeToken[] = [];
  let i = 0;
  while (i < line.length) {
    if (state.blockComment) {
      const end = line.indexOf("*/", i);
      if (end < 0) {
        push(tokens, line.slice(i), "comment");
        return tokens;
      }
      push(tokens, line.slice(i, end + 2), "comment");
      state.blockComment = false;
      i = end + 2;
      continue;
    }
    const ch = line[i]!;
    if (WS.test(ch)) {
      let j = i;
      while (j < line.length && WS.test(line[j]!)) j++;
      push(tokens, line.slice(i, j), "plain");
      i = j;
      continue;
    }
    if (line.startsWith("/*", i)) {
      const end = line.indexOf("*/", i + 2);
      if (end < 0) {
        push(tokens, line.slice(i), "comment");
        state.blockComment = true;
        return tokens;
      }
      push(tokens, line.slice(i, end + 2), "comment");
      i = end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const end = readString(line, i, ch);
      push(tokens, line.slice(i, end), "string");
      i = end;
      continue;
    }
    if (ch === "#" && /[0-9a-fA-F]/.test(line[i + 1] ?? "")) {
      let j = i + 1;
      while (j < line.length && /[0-9a-fA-F]/.test(line[j]!)) j++;
      push(tokens, line.slice(i, j), "constant");
      i = j;
      continue;
    }
    if (ch === "@" && IDENT_START.test(line[i + 1] ?? "")) {
      const end = readIdentifier(line, i + 1);
      push(tokens, line.slice(i, end), "keyword");
      i = end;
      continue;
    }
    if (DIGIT.test(ch) || (ch === "." && DIGIT.test(line[i + 1] ?? ""))) {
      let j = readNumber(line, i);
      while (j < line.length && /[a-zA-Z%]/.test(line[j]!)) j++;
      push(tokens, line.slice(i, j), "number");
      i = j;
      continue;
    }
    if (IDENT_START.test(ch) || ch === "-") {
      const end = readIdentifier(line, i, /-/);
      const word = line.slice(i, end);
      const j = nextNonSpace(line, end);
      if (line[j] === ":") push(tokens, word, "property");
      else if (line[j] === "(") push(tokens, word, "function");
      else push(tokens, word, "tag");
      i = end;
      continue;
    }
    if (PUNCT.includes(ch) || ch === "&" || ch === ">" || ch === "*" || ch === "[" || ch === "]") {
      push(tokens, ch, "punctuation");
      i++;
      continue;
    }
    if (OPERATORS.includes(ch)) {
      push(tokens, ch, "operator");
      i++;
      continue;
    }
    push(tokens, ch, "plain");
    i++;
  }
  return tokens;
}

function tokenizeLine(line: string, family: Family, state: TokenizeState): ToneCodeToken[] {
  if (family === "text") return line.length > 0 ? [{ content: line, kind: "plain" }] : [];
  if (family === "diff") {
    if (line.startsWith("+++") || line.startsWith("---") || line.startsWith("diff ") || line.startsWith("index ") || line.startsWith("@@")) {
      return [{ content: line, kind: "meta" }];
    }
    if (line.startsWith("+")) {
      const tokens: ToneCodeToken[] = [{ content: "+", kind: "add" }];
      push(tokens, line.slice(1), "plain");
      return tokens;
    }
    if (line.startsWith("-")) {
      const tokens: ToneCodeToken[] = [{ content: "-", kind: "remove" }];
      push(tokens, line.slice(1), "plain");
      return tokens;
    }
    return line.length > 0 ? [{ content: line, kind: "plain" }] : [];
  }
  if (family === "markdown") {
    if (/^\s*#{1,6}\s/.test(line)) {
      const m = /^(\s*#{1,6}\s)(.*)$/.exec(line)!;
      return [{ content: m[1]!, kind: "keyword" }, { content: m[2]!, kind: "type" }];
    }
    const tokens: ToneCodeToken[] = [];
    let i = 0;
    while (i < line.length) {
      if (line[i] === "`") {
        const end = line.indexOf("`", i + 1);
        const stop = end < 0 ? line.length : end + 1;
        push(tokens, line.slice(i, stop), "string");
        i = stop;
        continue;
      }
      if (line.startsWith("**", i)) {
        const end = line.indexOf("**", i + 2);
        const stop = end < 0 ? line.length : end + 2;
        push(tokens, line.slice(i, stop), "function");
        i = stop;
        continue;
      }
      const m = /^\[[^\]]*\]\([^)]*\)/.exec(line.slice(i));
      if (m) {
        push(tokens, m[0], "link");
        i += m[0].length;
        continue;
      }
      let j = i;
      while (j < line.length && line[j] !== "`" && !line.startsWith("**", j) && line[j] !== "[") j++;
      if (j === i) j++;
      push(tokens, line.slice(i, j), "plain");
      i = j;
    }
    return tokens;
  }
  if (family === "css") return tokenizeCssLine(line, state);
  if (family === "html") {
    const tokens: ToneCodeToken[] = [];
    tokenizeGenericLine(line, family, state, tokens);
    return tokens;
  }
  const tokens: ToneCodeToken[] = [];
  tokenizeGenericLine(line, family, state, tokens);
  return tokens;
}

export function tokenizeCodeLines(code: string, language: ToneCodeLanguage): ToneCodeToken[][] {
  const lines = code.split("\n");
  const family = familyOf(language);
  const state: TokenizeState = { blockComment: false, htmlComment: false, inTag: false, pendingTag: false };
  const out: ToneCodeToken[][] = [];
  for (const line of lines) {
    const tokens = tokenizeLine(line, family, state);
    // Guarantee exact reconstruction: append any lost characters as plain.
    const joined = tokens.map((t) => t.content).join("");
    if (joined !== line) {
      const fixed: ToneCodeToken[] = [];
      // Fallback that still preserves the line exactly (tokenizer should never hit this, but safe).
      for (const t of tokens) {
        if (!line.includes(t.content)) continue;
        fixed.push(t);
      }
      out.push(line.length > 0 ? [{ content: line, kind: "plain" }] : []);
    } else {
      out.push(tokens);
    }
  }
  return out;
}
