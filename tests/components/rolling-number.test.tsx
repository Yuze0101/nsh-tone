import { expect, open, test } from "nsh/test";
import {
  formatToneNumber,
  isRollingNumberWrap,
  parseRollingNumberString,
  resolveRollingNumberCompactTiers,
  resolveRollingNumberCurrencySymbol,
  resolveRollingNumberDirection,
  resolveRollingNumberIntlLocale,
  resolveRollingNumberModel,
  rollingNumberDigitEasing,
  rollingNumberModelKey,
  rollingNumberTokens,
  ROLLING_NUMBER_DEFAULT_LOCALE,
  ROLLING_NUMBER_FALLBACK,
  ROLLING_NUMBER_OPACITY_EASING,
  ROLLING_NUMBER_OPACITY_MS,
  ROLLING_NUMBER_SPIN_EASING,
  ROLLING_NUMBER_SPIN_MS,
  ROLLING_NUMBER_TRANSFORM_EASING,
  ROLLING_NUMBER_TRANSFORM_MS,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/rolling-number.tsx", {
    colorScheme,
    width: 660,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("text:Rolling number fixtures", { timeout: 3000 });
  return app;
}

test("rolling-number constants and pure helpers format, parse and resolve numbers", () => {
  // Motion constants mirror NumberFlow timings from the Tone motion schema.
  expect(ROLLING_NUMBER_TRANSFORM_MS).toBe(440);
  expect(ROLLING_NUMBER_SPIN_MS).toBe(440);
  expect(ROLLING_NUMBER_OPACITY_MS).toBe(220);
  expect(ROLLING_NUMBER_TRANSFORM_EASING).toEqual([0.23, 1, 0.32, 1]);
  expect(ROLLING_NUMBER_SPIN_EASING).toEqual([0.22, 1, 0.36, 1]);
  expect(ROLLING_NUMBER_OPACITY_EASING).toBe("easeOut");
  expect(ROLLING_NUMBER_DEFAULT_LOCALE).toBe("zh");
  expect(ROLLING_NUMBER_FALLBACK).toBe("—");

  // Locale mapping and compact tiers.
  expect(resolveRollingNumberIntlLocale("zh")).toBe("zh-CN");
  expect(resolveRollingNumberIntlLocale("zh-CN")).toBe("zh-CN");
  expect(resolveRollingNumberIntlLocale("zh-Hant")).toBe("zh-TW");
  expect(resolveRollingNumberIntlLocale("zh-TW")).toBe("zh-TW");
  expect(resolveRollingNumberIntlLocale("en")).toBe("en-US");
  expect(resolveRollingNumberIntlLocale("ja")).toBe("ja-JP");
  expect(resolveRollingNumberIntlLocale("ko")).toBe("ko-KR");
  expect(resolveRollingNumberIntlLocale("fr")).toBe("fr-FR");
  expect(resolveRollingNumberIntlLocale("de")).toBe("de-DE");
  expect(resolveRollingNumberIntlLocale("es")).toBe("es-ES");
  expect(resolveRollingNumberIntlLocale("pt")).toBe("pt-BR");
  expect(resolveRollingNumberIntlLocale("ar")).toBe("ar-SA");
  expect(resolveRollingNumberIntlLocale("en-GB")).toBe("en-GB");
  expect(resolveRollingNumberIntlLocale("  ")).toBe("en-US");
  expect(resolveRollingNumberCompactTiers("zh").map((t) => t.suffix)).toEqual(["", "万", "亿", "万亿"]);
  expect(resolveRollingNumberCompactTiers("zh-TW").map((t) => t.suffix)).toEqual(["", "萬", "億", "兆"]);
  expect(resolveRollingNumberCompactTiers("ja").map((t) => t.suffix)).toEqual(["", "万", "億", "兆"]);
  expect(resolveRollingNumberCompactTiers("ko").map((t) => t.suffix)).toEqual(["", "만", "억", "조"]);
  expect(resolveRollingNumberCompactTiers("en").map((t) => t.threshold)).toEqual([1, 1e3, 1e6, 1e9, 1e12]);
  expect(resolveRollingNumberCurrencySymbol("en-US", "USD")).toBe("$");
  expect(resolveRollingNumberCurrencySymbol("zh-CN", "CNY")).toBe("¥");

  // formatToneNumber: sign, decimals, ascii minus, fallback, currency, percent, compact.
  expect(formatToneNumber(-1248.5, { locale: "en", decimals: 1 })).toBe("−1,248.5");
  expect(formatToneNumber(-1248.5, { locale: "en", decimals: 1, asciiMinus: true })).toBe("-1,248.5");
  expect(formatToneNumber(1234.5, { locale: "en" })).toBe("1,234.5");
  expect(formatToneNumber(3.1, { locale: "en", decimals: 2 })).toBe("3.10");
  expect(formatToneNumber(5, { locale: "en", signDisplay: "always" })).toBe("+5");
  expect(formatToneNumber(0, { locale: "en", signDisplay: "exceptZero" })).toBe("0");
  expect(formatToneNumber(5, { locale: "en", signDisplay: "exceptZero" })).toBe("+5");
  expect(formatToneNumber(-5, { locale: "en", signDisplay: "never" })).toBe("5");
  expect(formatToneNumber(Number.NaN)).toBe("—");
  expect(formatToneNumber(Number.POSITIVE_INFINITY, { fallback: "N/A" })).toBe("N/A");
  expect(formatToneNumber(null, { fallback: "n/a" })).toBe("n/a");
  expect(formatToneNumber(1234.5, { locale: "en", currency: "USD" })).toBe("$1,234.50");
  expect(formatToneNumber(1234.5, { locale: "zh", currency: "CNY" })).toBe("¥1,234.50");
  expect(formatToneNumber(1234.5, { locale: "en", currency: "USD", decimals: 0 })).toBe("$1,235");
  expect(formatToneNumber(0.142, { locale: "en", percent: true })).toBe("14.2%");
  expect(formatToneNumber(0.12, { locale: "en", percent: true, decimals: 1 })).toBe("12.0%");
  expect(formatToneNumber(12345, { locale: "en", compact: true })).toBe("12.3K");
  expect(formatToneNumber(1500000, { locale: "en", compact: true })).toBe("1.5M");
  expect(formatToneNumber(999.996, { locale: "en", compact: true })).toBe("1K");
  expect(formatToneNumber(12345, { locale: "zh", compact: true })).toBe("1.2万");
  expect(formatToneNumber(123456789, { locale: "zh", compact: true })).toBe("1.2亿");
  expect(formatToneNumber(9999.996, { locale: "zh", compact: true })).toBe("1万");
  expect(formatToneNumber(12345, { locale: "ja", compact: true })).toBe("1.2万");
  expect(formatToneNumber(12345, { locale: "ko", compact: true })).toBe("1.2만");
  expect(formatToneNumber(12345, { locale: "en", compact: true, currency: "USD" })).toBe("$12.3K");

  // Numeric string parsing.
  expect(parseRollingNumberString("$48,290")).toEqual({
    sign: "",
    prefix: "$",
    absValue: 48290,
    decimals: 0,
    useGrouping: true,
    suffix: "",
  });
  expect(parseRollingNumberString("+14.2%")).toEqual({
    sign: "+",
    prefix: "",
    absValue: 14.2,
    decimals: 1,
    useGrouping: false,
    suffix: "%",
  });
  expect(parseRollingNumberString("-1,200.5 kg")).toEqual({
    sign: "-",
    prefix: "",
    absValue: 1200.5,
    decimals: 1,
    useGrouping: true,
    suffix: " kg",
  });
  expect(parseRollingNumberString("$-5")).toMatchObject({ sign: "-", prefix: "$", absValue: 5 });
  expect(parseRollingNumberString("−7")).toMatchObject({ sign: "-", absValue: 7 });
  expect(parseRollingNumberString("0")).toMatchObject({ sign: "", absValue: 0, decimals: 0 });
  expect(parseRollingNumberString("9007199254740991")).toMatchObject({ absValue: 9007199254740991 });
  expect(parseRollingNumberString("9007199254740992")).toBeNull();
  expect(parseRollingNumberString("v1.0.1")).toBeNull();
  expect(parseRollingNumberString("007")).toBeNull();
  expect(parseRollingNumberString("04")).toBeNull();
  expect(parseRollingNumberString("1,23")).toBeNull();
  expect(parseRollingNumberString("12a34")).toBeNull();
  expect(parseRollingNumberString("+-5")).toBeNull();

  // Model resolution: sign / prefix / body / suffix split and text.
  const money = resolveRollingNumberModel(1234.5, { locale: "en", prefix: "$", suffix: " kg" });
  expect(money.text).toBe("$1,234.5 kg");
  expect(money.flow).toEqual({
    sign: "",
    prefix: "$",
    body: "1,234.5",
    suffix: " kg",
    trendValue: 1234.5,
  });
  const negative = resolveRollingNumberModel(-1248.5, { locale: "en", decimals: 1, prefix: "$" });
  expect(negative.text).toBe("−$1,248.5");
  expect(negative.flow).toEqual({
    sign: "−",
    prefix: "$",
    body: "1,248.5",
    suffix: "",
    trendValue: -1248.5,
  });
  const plus = resolveRollingNumberModel(12, { locale: "en", signDisplay: "always" });
  expect(plus.text).toBe("+12");
  expect(plus.flow).toMatchObject({ sign: "+", body: "12" });
  const never = resolveRollingNumberModel(-5, { locale: "en", signDisplay: "never" });
  expect(never.text).toBe("5");
  expect(never.flow).toMatchObject({ sign: "", body: "5" });
  const parsedCurrency = resolveRollingNumberModel("$48,290", { locale: "en" });
  expect(parsedCurrency.text).toBe("$48,290");
  expect(parsedCurrency.flow).toEqual({
    sign: "",
    prefix: "$",
    body: "48,290",
    suffix: "",
    trendValue: 48290,
  });
  const parsedPercent = resolveRollingNumberModel("+14.2%", { locale: "en" });
  expect(parsedPercent.text).toBe("+14.2%");
  expect(parsedPercent.flow).toEqual({
    sign: "+",
    prefix: "",
    body: "14.2",
    suffix: "%",
    trendValue: 14.2,
  });
  const staticVersion = resolveRollingNumberModel("v1.0.1", { locale: "en", prefix: "v" });
  expect(staticVersion).toEqual({ text: "vv1.0.1", flow: null });
  expect(resolveRollingNumberModel("007", { locale: "en" })).toEqual({ text: "007", flow: null });
  const stringDecimals = resolveRollingNumberModel("14.2", { locale: "en", decimals: 3 });
  expect(stringDecimals.text).toBe("14.200");
  expect(stringDecimals.flow).toMatchObject({ body: "14.200", trendValue: 14.2 });
  const asciiString = resolveRollingNumberModel("-5", { locale: "en", asciiMinus: true });
  expect(asciiString.text).toBe("-5");
  expect(asciiString.flow).toMatchObject({ sign: "-" });
  const zhMinusString = resolveRollingNumberModel("-5", { locale: "en" });
  expect(zhMinusString.flow).toMatchObject({ sign: "−" });
  const nanModel = resolveRollingNumberModel(Number.NaN, { fallback: "N/A", prefix: "≈" });
  expect(nanModel).toEqual({ text: "≈N/A", flow: null });

  // Tokens and model keys.
  expect(rollingNumberTokens("1,234.5")).toEqual([
    { char: "1", digit: true },
    { char: ",", digit: false },
    { char: "2", digit: true },
    { char: "3", digit: true },
    { char: "4", digit: true },
    { char: ".", digit: false },
    { char: "5", digit: true },
  ]);
  expect(rollingNumberModelKey(money)).toBe("f||$|1,234.5| kg");
  expect(rollingNumberModelKey(resolveRollingNumberModel(1, { locale: "en" }))).not.toBe(
    rollingNumberModelKey(resolveRollingNumberModel(2, { locale: "en" }))
  );
  expect(rollingNumberModelKey(staticVersion)).toBe("s|vv1.0.1");

  // Direction, wrap detection and easing.
  const m30 = resolveRollingNumberModel(30, { locale: "en" });
  const m20 = resolveRollingNumberModel(20, { locale: "en" });
  const m40 = resolveRollingNumberModel(40, { locale: "en" });
  expect(resolveRollingNumberDirection("auto", m30, m40)).toBe(1);
  expect(resolveRollingNumberDirection("auto", m30, m20)).toBe(-1);
  expect(resolveRollingNumberDirection("auto", m30, m30)).toBe(0);
  expect(resolveRollingNumberDirection("auto", null, m40)).toBe(0);
  expect(resolveRollingNumberDirection("auto", staticVersion, m40)).toBe(0);
  expect(resolveRollingNumberDirection(1, m30, m20)).toBe(1);
  expect(resolveRollingNumberDirection(-1, m30, m40)).toBe(-1);
  expect(resolveRollingNumberDirection(0, m30, m40)).toBe(0);
  expect(isRollingNumberWrap("9", "0", 1)).toBe(true);
  expect(isRollingNumberWrap("0", "9", -1)).toBe(true);
  expect(isRollingNumberWrap("9", "0", -1)).toBe(false);
  expect(isRollingNumberWrap("5", "6", 1)).toBe(false);
  expect(rollingNumberDigitEasing("9", "0", 1)).toEqual(ROLLING_NUMBER_SPIN_EASING);
  expect(rollingNumberDigitEasing("0", "9", -1)).toEqual(ROLLING_NUMBER_SPIN_EASING);
  expect(rollingNumberDigitEasing("5", "6", 1)).toEqual(ROLLING_NUMBER_TRANSFORM_EASING);
  expect(rollingNumberDigitEasing(undefined, "6", 1)).toEqual(ROLLING_NUMBER_TRANSFORM_EASING);
});

test("ToneRollingNumber renders formatted values, segments, static fallbacks and accessibility names", async () => {
  const app = await boot();

  // Main numeric line: full text, layout, cell height and accessible label.
  expect(app.texts("id:rn-main")).toEqual(["1,234"]);
  expect(app.accessibility("id:rn-main")!.label).toBe("1,234");
  expect(app.layout("id:rn-main")).toMatchObject({ width: 55, height: 28 });
  expect(app.layout("id:rn-main-digit-0")).toMatchObject({ width: 11, height: 28 });
  expect(app.layout("id:rn-main-sep-1")!.height).toBe(28);
  expect(app.shows("id:rn-main-sign")).toBe(false);
  expect(app.shows("id:rn-main-prefix")).toBe(false);
  expect(app.shows("id:rn-main-suffix")).toBe(false);

  // Inherited typography from root style reaches every digit.
  expect(app.layout("id:rn-typed")).toMatchObject({ width: 80, height: 36 });
  expect(app.layout("id:rn-typed-digit-0")!.height).toBe(36);
  const typed = app.spanStyle("id:rn-typed >> text:1 >> nth=0")!;
  expect(typed.fontSize).toBe(28);
  expect(typed.fontWeight).toBe(600);
  expect(typed.lineHeight).toBe(36);
  expect(typed.color).toBe("#09090bff");

  // Prefix/suffix/sign segments and negative decimals.
  expect(app.texts("id:rn-decimals")).toEqual(["−$1,248.5"]);
  expect(app.texts("id:rn-decimals-sign")[0]).toBe("−");
  expect(app.texts("id:rn-decimals-prefix")[0]).toBe("$");
  expect(app.accessibility("id:rn-decimals")!.label).toBe("−$1,248.5");
  expect(app.texts("id:rn-affix")).toEqual(["≈ 42 ms"]);
  expect(app.texts("id:rn-affix-prefix")[0]).toBe("≈ ");
  expect(app.texts("id:rn-affix-suffix")[0]).toBe(" ms");
  expect(app.accessibility("id:rn-affix")!.label).toBe("≈ 42 ms");
  expect(app.texts("id:rn-plus")).toEqual(["+12"]);
  expect(app.texts("id:rn-plus-sign")[0]).toBe("+");
  expect(app.texts("id:rn-except-zero")).toEqual(["0"]);
  expect(app.shows("id:rn-except-zero-sign")).toBe(false);
  expect(app.texts("id:rn-except-pos")).toEqual(["+5"]);
  expect(app.texts("id:rn-except-pos-sign")[0]).toBe("+");
  expect(app.texts("id:rn-never")).toEqual(["5"]);
  expect(app.shows("id:rn-never-sign")).toBe(false);
  expect(app.texts("id:rn-ascii")).toEqual(["-5"]);
  expect(app.texts("id:rn-ascii-sign")[0]).toBe("-");

  // Currency, percent, compact and their carry-over.
  expect(app.texts("id:rn-currency")).toEqual(["$1,234.50"]);
  expect(app.accessibility("id:rn-currency")!.label).toBe("$1,234.50");
  expect(app.texts("id:rn-currency-zh")).toEqual(["¥1,234.50"]);
  expect(app.texts("id:rn-percent")).toEqual(["14.2%"]);
  expect(app.texts("id:rn-percent-fixed")).toEqual(["12.0%"]);
  expect(app.texts("id:rn-compact-en")).toEqual(["12.3K"]);
  expect(app.texts("id:rn-compact-zh")).toEqual(["1.2万"]);
  expect(app.texts("id:rn-compact-carry")).toEqual(["1K"]);
  expect(app.texts("id:rn-compact-zh-carry")).toEqual(["1万"]);

  // Numeric strings split into segments; non-numeric and zero-padded strings stay static.
  expect(app.texts("id:rn-str-currency")).toEqual(["$48,290"]);
  expect(app.texts("id:rn-str-currency-prefix")[0]).toBe("$");
  expect(app.accessibility("id:rn-str-currency")!.label).toBe("$48,290");
  expect(app.texts("id:rn-str-percent")).toEqual(["+14.2%"]);
  expect(app.texts("id:rn-str-percent-sign")[0]).toBe("+");
  expect(app.texts("id:rn-str-percent-suffix")[0]).toBe("%");
  expect(app.texts("id:rn-str-static")).toEqual(["v1.0.1"]);
  expect(app.texts("id:rn-str-static-text")[0]).toBe("v1.0.1");
  expect(app.shows("id:rn-str-static-digit-0")).toBe(false);
  expect(app.accessibility("id:rn-str-static")!.label).toBe("v1.0.1");
  expect(app.texts("id:rn-str-zero")).toEqual(["007"]);
  expect(app.texts("id:rn-str-zero-text")[0]).toBe("007");
  expect(app.texts("id:rn-str-decimals")).toEqual(["14.200"]);
  expect(app.accessibility("id:rn-str-decimals")!.label).toBe("14.200");
  expect(app.texts("id:rn-fallback")).toEqual(["N/A"]);
  expect(app.texts("id:rn-fallback-text")[0]).toBe("N/A");
  expect(app.texts("id:rn-inf")).toEqual(["—"]);
  expect(app.texts("id:rn-zh")).toEqual(["1,234.5"]);

  // Accessible name overrides.
  expect(app.accessibility("id:rn-override")!.label).toBe("Temperature");
  expect(app.accessibility("id:rn-aria")!.label).toBe("Fifty five");
  expect(app.texts("id:rn-override")).toEqual(["123"]);
});

test("ToneRollingNumber reacts to value, trend, motion mode and color-scheme changes", async () => {
  const app = await boot();

  // Reactive numeric updates, including length growth/shrink and clamping paths.
  await app.press("id:rn-bump");
  await app.waitFor("text:main:1334", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-main")[0] === "1,334", { timeout: 2000 });
  expect(app.accessibility("id:rn-main")!.label).toBe("1,334");
  await app.press("id:rn-set-9");
  await app.waitFor("text:main:9", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-main")[0] === "9", { timeout: 2000 });
  expect(app.shows("id:rn-main-digit-0")).toBe(true);
  expect(app.shows("id:rn-main-digit-1")).toBe(false);
  expect(app.shows("id:rn-main-sep-1")).toBe(false);
  await app.press("id:rn-set-1000");
  await app.waitFor("text:main:1000", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-main")[0] === "1,000", { timeout: 2000 });
  expect(app.texts("id:rn-main-sep-1")[0]).toBe(",");
  await app.press("id:rn-drop");
  await app.waitFor("text:main:0", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-main")[0] === "0", { timeout: 2000 });
  await app.press("id:rn-bump");
  await app.waitFor("text:main:100", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-main")[0] === "100", { timeout: 2000 });
  expect(app.accessibility("id:rn-main")!.label).toBe("100");
  expect(app.layout("id:rn-main")!.height).toBe(28);

  // Trend modes and signed auto direction.
  expect(app.texts("id:rn-trend")).toEqual(["32"]);
  await app.press("id:rn-trend-bump");
  await app.waitFor("text:trend:42:auto", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-trend")[0] === "42", { timeout: 2000 });
  await app.press("id:rn-trend-up");
  await app.waitFor("text:trend:42:1", { timeout: 2000 });
  await app.press("id:rn-trend-drop");
  await app.waitFor("text:trend:32:1", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-trend")[0] === "32", { timeout: 2000 });
  await app.press("id:rn-trend-down");
  await app.waitFor("text:trend:32:-1", { timeout: 2000 });
  await app.press("id:rn-trend-zero");
  await app.waitFor("text:trend:32:0", { timeout: 2000 });
  await app.press("id:rn-trend-bump");
  await app.waitFor("text:trend:42:0", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-trend")[0] === "42", { timeout: 2000 });
  await app.press("id:rn-trend-auto");
  await app.waitFor("text:trend:42:auto", { timeout: 2000 });
  await app.press("id:rn-trend-drop");
  await app.waitFor("text:trend:32:auto", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-trend")[0] === "32", { timeout: 2000 });

  // Reduced and instant scopes still update content (snapped).
  await app.press("id:rn-reduced-bump");
  await app.waitFor("text:reduced:10", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-reduced")[0] === "10", { timeout: 2000 });
  expect(app.accessibility("id:rn-reduced")!.label).toBe("10");
  await app.press("id:rn-instant-bump");
  await app.waitFor("text:instant:2", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-instant")[0] === "2", { timeout: 2000 });
  expect(app.accessibility("id:rn-instant")!.label).toBe("2");
  await app.press("id:rn-instant-bump");
  await app.waitFor("text:instant:3", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:rn-instant")[0] === "3", { timeout: 2000 });

  // Dark scheme updates digit ink.
  expect(app.spanStyle("id:rn-typed >> text:1 >> nth=0")!.color).toBe("#09090bff");
  await app.press("id:rn-toggle-scheme");
  await app.wait(150);
  expect(app.spanStyle("id:rn-typed >> text:1 >> nth=0")!.color).toBe("#fafafaff");
  await app.press("id:rn-toggle-scheme");
  await app.wait(150);
  expect(app.spanStyle("id:rn-typed >> text:1 >> nth=0")!.color).toBe("#09090bff");
});
