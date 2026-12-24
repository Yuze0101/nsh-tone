/**
 * NSH Tone font metadata and family stacks (no font files imported here).
 *
 * Ships by default: Latin three families — Instrument Sans (display),
 * Inter Variable (sans), IBM Plex Mono (mono). Opt-in CJK features are
 * separate subpath modules that register their bundled WOFF2 files:
 *
 *   import "nsh-tone/fonts/misans";  // MiSans VF (default CJK choice)
 *   import "nsh-tone/fonts/harmony"; // HarmonyOS Sans SC (400/500/600/700)
 *   import "nsh-tone/fonts/oppo";    // OPPO Sans 4.0 (variable 100..700)
 *   import "nsh-tone/fonts/system";  // no files; system CJK fallbacks only
 *
 * With nothing imported the system CJK fonts render; importing one feature
 * adds that family to the fallback list without pulling any other CJK font.
 * `toneFontFamily(preset, role)` builds a CSS family list putting the chosen
 * CJK family after the Latin family so Latin stays in Inter/Instrument/Plex.
 */

export type ToneCjkFontPreset = "misans" | "harmony" | "oppo" | "system";
export type ToneFontRole = "sans" | "display" | "mono" | "kbd";

export const TONE_LATIN_FAMILIES = {
  display: "Instrument Sans",
  sans: "Inter Variable",
  mono: "IBM Plex Mono",
} as const;

export const TONE_SYSTEM_CJK_FALLBACKS = [
  "PingFang SC",
  "Hiragino Sans GB",
  "Microsoft YaHei UI",
  "Noto Sans CJK SC",
  "Noto Sans SC",
] as const;

export interface ToneCjkPresetSpec {
  id: ToneCjkFontPreset;
  labelZh: string;
  labelEn: string;
  /** Family names to place in fallback lists (first is the bundled family). */
  families: readonly string[];
  /** Subpath export that registers the files (empty for `system`). */
  module: string;
  files: readonly string[];
  license: string;
  bytes: number;
}

export const TONE_CJK_FONT_PRESETS: Record<ToneCjkFontPreset, ToneCjkPresetSpec> = {
  misans: {
    id: "misans",
    labelZh: "MiSans VF",
    labelEn: "MiSans VF (Xiaomi)",
    families: ["MiSans VF", "MiSans"],
    module: "nsh-tone/fonts/misans",
    files: ["fonts/cjk/misans/MiSansVF.woff2"],
    license: "MiSans Free Commercial License (LICENSE-MiSans.txt/.pdf)",
    bytes: 11915032,
  },
  harmony: {
    id: "harmony",
    labelZh: "鸿蒙黑体",
    labelEn: "HarmonyOS Sans SC (Huawei)",
    families: ["HarmonyOS Sans SC", "HarmonyOS Sans"],
    module: "nsh-tone/fonts/harmony",
    files: [
      "fonts/cjk/harmony/harmonyos-sans-sc-regular.woff2",
      "fonts/cjk/harmony/harmonyos-sans-sc-medium.woff2",
      "fonts/cjk/harmony/harmonyos-sans-sc-semibold.woff2",
      "fonts/cjk/harmony/harmonyos-sans-sc-bold.woff2",
    ],
    license: "HarmonyOS Sans Free Commercial License (LICENSE-HarmonyOS-Sans.txt)",
    bytes: 4451804 + 4408176 + 4427464 + 4327016,
  },
  oppo: {
    id: "oppo",
    labelZh: "OPPO Sans 4.0",
    labelEn: "OPPO Sans 4.0 (OPPO)",
    families: ["OPPO Sans 4.0"],
    module: "nsh-tone/fonts/oppo",
    files: ["fonts/cjk/oppo/OPPO-Sans-4.0.woff2"],
    license: "OPPO Sans Free Commercial License (LICENSE-OPPO-Sans.txt)",
    bytes: 13644820,
  },
  system: {
    id: "system",
    labelZh: "系统字体",
    labelEn: "System CJK",
    families: [],
    module: "nsh-tone/fonts/system",
    files: [],
    license: "System fonts",
    bytes: 0,
  },
};

/** Quotes a family name for CSS/Tailwind `fontFamily` lists when it has spaces. */
function quoted(family: string): string {
  return /\s/.test(family) && !/^['"]/.test(family) ? `"${family}"` : family;
}

function latinChain(role: ToneFontRole): string[] {
  if (role === "display") return [TONE_LATIN_FAMILIES.display, TONE_LATIN_FAMILIES.sans];
  if (role === "mono") return [TONE_LATIN_FAMILIES.mono];
  return [TONE_LATIN_FAMILIES.sans, "InterVariable", "Inter"];
}

function genericTail(role: ToneFontRole): string[] {
  if (role === "mono") return ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"];
  if (role === "kbd") return ["ui-monospace", "SFMono-Regular", "monospace"];
  return ["sans-serif"];
}

/**
 * A CSS font-family list for a CJK preset and role: Latin family first so
 * Latin text uses Inter/Instrument/Plex, then the chosen CJK families, then
 * system CJK fallbacks and the generic family.
 */
export function toneFontFamily(
  cjk: ToneCjkFontPreset = "misans",
  role: ToneFontRole = "sans"
): string {
  const spec = TONE_CJK_FONT_PRESETS[cjk] ?? TONE_CJK_FONT_PRESETS.misans;
  const cjkFamilies = spec.families.length > 0 ? [...spec.families] : [...TONE_SYSTEM_CJK_FALLBACKS];
  const system = spec.families.length > 0 ? [...TONE_SYSTEM_CJK_FALLBACKS] : [];
  const families = [...latinChain(role), ...cjkFamilies, ...system, ...genericTail(role)];
  return [...new Set(families)].map(quoted).join(", ");
}

/** Precomputed stacks: `TONE_FONT_STACKS[preset][role]`. */
export const TONE_FONT_STACKS: Record<ToneCjkFontPreset, Record<ToneFontRole, string>> = {
  misans: {
    sans: toneFontFamily("misans", "sans"),
    display: toneFontFamily("misans", "display"),
    mono: toneFontFamily("misans", "mono"),
    kbd: toneFontFamily("misans", "kbd"),
  },
  harmony: {
    sans: toneFontFamily("harmony", "sans"),
    display: toneFontFamily("harmony", "display"),
    mono: toneFontFamily("harmony", "mono"),
    kbd: toneFontFamily("harmony", "kbd"),
  },
  oppo: {
    sans: toneFontFamily("oppo", "sans"),
    display: toneFontFamily("oppo", "display"),
    mono: toneFontFamily("oppo", "mono"),
    kbd: toneFontFamily("oppo", "kbd"),
  },
  system: {
    sans: toneFontFamily("system", "sans"),
    display: toneFontFamily("system", "display"),
    mono: toneFontFamily("system", "mono"),
    kbd: toneFontFamily("system", "kbd"),
  },
};

/** Line heights (multiples of font size) from Tone's font-size ladder, default 15pt. */
export const TONE_FONT_LEADING = { body: 1.62, normal: 1.65 } as const;
