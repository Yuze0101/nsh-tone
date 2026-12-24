/**
 * CJK feature: HarmonyOS Sans SC (Huawei, free commercial license).
 * Import for its side effects: `import "nsh-tone/fonts/harmony";`.
 */
import { TONE_HARMONY_FONT_DATA } from "../generated/fonts/cjk-harmony";
import { registerEmbeddedFonts } from "./register";

export const TONE_CJK_FONT_FEATURE = "harmony" as const;
export const TONE_HARMONY_FAMILY = "HarmonyOS Sans SC" as const;
export const TONE_HARMONY_FILES = [
  "cjk/harmony-regular",
  "cjk/harmony-medium",
  "cjk/harmony-semibold",
  "cjk/harmony-bold",
] as const;
export const TONE_HARMONY_LICENSES = ["fonts/licenses/LICENSE-HarmonyOS-Sans.txt"] as const;
export const TONE_HARMONY_FONT_READY: Promise<string[]> = registerEmbeddedFonts(TONE_HARMONY_FONT_DATA);
