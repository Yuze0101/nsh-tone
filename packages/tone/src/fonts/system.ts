/**
 * CJK feature: system fonts only (no bundled files). Importing this module
 * registers nothing; text uses the platform's CJK fallbacks (PingFang SC /
 * HarmonyOS Sans / Microsoft YaHei UI / Noto Sans CJK SC).
 */
export const TONE_CJK_FONT_FEATURE = "system" as const;
export const TONE_SYSTEM_FONT_FILES = [] as const;
export const TONE_SYSTEM_FONT_FAMILIES = [
  "PingFang SC",
  "Hiragino Sans GB",
  "Microsoft YaHei UI",
  "Noto Sans CJK SC",
] as const;
