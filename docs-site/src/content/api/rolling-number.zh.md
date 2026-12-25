---
title: 滚动数字
description: ToneRollingNumber —— Tone UI 的动画等宽数字（C 类：动画值）：用 Tone 的 `formatToneNumber` 管线格式化数字与数字字符串（BCP-47 区域、排版减号 `−` / `asciiMinus`、`decimals` 0–20、`signDisplay`、窄货币符号、百分比、本地化紧凑档 `万/亿/万亿` / `K/M/B/T` 含进位舍入与 `—` 回退），并拆分为符号、前缀、主体与后缀；主体每位数字位于裁切单行单元格中，数值变化时纵向滚动——440ms、`cubic-bezier(0.23, 1, 0.32, 1)`（向上 `9→0` / 向下 `0→9` 回绕使用旋转曲线 `cubic-bezier(0.22, 1, 0.36, 1)`），按右侧位值对齐，方向由 `trend`（`"auto"` 取数值差，或强制 `1` / `-1` / `0`）决定，中性 `0` 220ms ease-out 交叉淡入淡出，减弱/瞬时动效直接切换；非数字字符串（`v1.0.1`）与补零字符串（`007`）静态显示；根节点为单一无障碍元素，以完整格式化文本命名，`style` / `class` 的文字样式会继承到数字。
order: 111
group: core
---

# 滚动数字

`ToneRollingNumber` 是 Tone 的**动画数字读数**：接受数字或格式化数字字符串（`"$48,290"`、`"+14.2%"`），渲染等宽数字并在数值变化时逐位纵向滚动。它覆盖 Tone 的完整格式化能力——区域分组、紧凑档、货币、百分比、固定小数、符号显示与排版减号——外加 `prefix`/`suffix` 段、滚动方向控制、中性交叉淡入淡出以及减弱/瞬时动效下的即时切换。

Tone 使用 `@number-flow/react`（NumberFlow）实现，并用 `sr-only` 的格式化副本来供辅助技术读取。NSH 没有 NumberFlow：组件在 `looks/rolling-number.ts` 中复用相同的格式化/解析规则，把输出拆成符号 / 前缀 / 数字主体 / 后缀，并用 NSH `createAnimatedValue` 的 translateY（中性方向用 opacity）在裁切单行单元格内逐位动画。根节点上的无障碍名称取代了 `sr-only` 文本。

## 格式化

- **数字值**：
  - `decimals` 钳制到 `0–20`（截断）；未提供时使用 Intl 默认（普通最多 3 位小数、百分比最多 2 位、货币 2 位、紧凑档最多 2 位）。
  - 无符号主体使用映射后区域的 `Intl.NumberFormat` 格式化：
    - `currency`：`{ style: "currency", currency, currencyDisplay: "narrowSymbol" }`（如 `$`、`¥`），可选 `decimals` 最小/最大位数。
    - `percent`：`{ style: "percent" }`（`0.142` → `14.2%`），`decimals` 最小/最大位数。
    - `compact`：本地化档位并带进位舍入（见下表）；`currency` 会把窄符号前置到紧凑主体（`$12.3K`）。
    - 其余为小数分组，最多 3 位小数。
  - `signDisplay`：`"auto"`（默认，仅负数显示减号）、`"always"`（`+`）、`"exceptZero"`（正非零加 `+`）、`"never"`（不显示符号）。负数使用排版减号 `−`（`\u2212`），`asciiMinus` 为 `true` 时用 `-`。符号位于 `prefix` 之前（如 `−$1,248.5`）。
  - 非有限数字（`NaN`、`±Infinity`）渲染 `fallback`（默认 `—`）并带 `prefix`/`suffix`，作为静态文本。
- **字符串值**：
  - 由 `NUMERIC_STRING_RE = /^\s*([+\-\u2212])?([^\d+\-\u2212]*?)([+\-\u2212])?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?([^\d]*)\s*$/` 解析。
  - 字符串可带外层符号，或前缀加可选内层符号（`"$-5"`）、分组或普通整数、可选小数与后缀（`"%"`、`" kg"`）；允许首尾空白。
  - 补零多位整数（`"04"`、`"007"`）、非数字字符串（`"v1.0.1"`）与超过 `Number.MAX_SAFE_INTEGER` 的整数保持静态文本。
  - 解析后的数字以 `{ useGrouping, minimumFractionDigits: frac, maximumFractionDigits: frac }` 格式化绝对值，`frac = decimals ?? 原小数位数`；`prefix`/`suffix` 属性包在解析出的前后缀外侧，`signDisplay` 同样生效。
  - `"$48,290"` → 前缀 `$`、主体 `48,290`；`"+14.2%"` → 符号 `+`、主体 `14.2`、后缀 `%`；`"-1,200.5 kg"` → 符号 `−`、主体 `1,200.5`、后缀 ` kg`。
- **区域**：默认取 NSH `locale()`；`"zh"`/`"zh-CN"`/`"zh-Hans"` → `zh-CN`，`"zh-TW"`/`"zh-Hant"`/`"zh-HK"` → `zh-TW`，`"en"` → `en-US`，`ja` → `ja-JP`，`ko` → `ko-KR`，`fr` → `fr-FR`，`de` → `de-DE`，`es` → `es-ES`，`pt` → `pt-BR`，`ar` → `ar-SA`；其他标签原样透传（空串 → `en-US`）。
- **紧凑档**：

| 区域 | 10⁴ | 10⁸ | 10¹² |
|---|---|---|---|
| `zh`、`zh-CN`、`zh-Hans` | `万` | `亿` | `万亿` |
| `zh-TW`、`zh-Hant`、`zh-HK` | `萬` | `億` | `兆` |
| `ja` | `万` | `億` | `兆` |
| `ko` | `만` | `억` | `조` |
| 默认（`en` 等） | `K`（10³） | `M`（10⁶） | `B`（10⁹）、`T`（10¹²） |

  缩放后四舍五入达到下一档阈值时会进位（如 `999.996` → `1K`、`9999.996` → `1万`）。

## 模型与布局

`resolveRollingNumberModel(value, options)` 返回 `{ text, flow }`：

- `flow` 对静态文本为 `null`；否则为 `{ sign, prefix, body, suffix, trendValue }`，其中 `trendValue` 为带符号数值（数字值或解析后的字符串值），供 `trend="auto"` 使用。
- `text` 为完整显示文本（`sign + prefix + body + suffix`），用作无障碍名称。对带 `decimals` 覆盖或内层符号的字符串，`text` 跟随可见主体（Tone 的 `sr-only` 副本保留原始字符串）。

| 元素 | 取值 |
|---|---|
| 根 | 内联基线行（`flexDirection: row`、`alignItems: baseline`、`flexShrink: 0`、`alignSelf: flex-start`、`position: relative`），`fontVariant: ["tabular-nums"]`；`style` 最后合并（文字样式传给数字），`className` 优先于 `class` |
| 可视行 | 基线行（`flexShrink: 0`），对辅助技术隐藏（`accessibilityElementsHidden`、`no-hide-descendants`），继承根的文本样式 |
| 各段 | `sign`、`prefix`（带 `prefixClassName`）、`suffix`（带 `suffixClassName`）为继承样式的 `Text`，`flexShrink: 0` |
| 数字单元格 | `overflow: hidden` 裁切，`height` 固定为测得的数字行高（来自各数字 `Text` 的 `onTextLayout`，共享同一信号），宽度自然（等宽数字等宽），`flexShrink: 0` |
| 滚动列 | `position: relative`，纵向列容纳旧/新两个数字 `Text`；`translate: [0, offset]` 绑定到 `AnimatedValue`（pt） |
| 中性淡入淡出 | 列内新数字在文档流中（`opacity: newOpacity`），旧数字绝对定位 `top: 0, left: 0`（`opacity: oldOpacity`） |
| 静态文本 | `flow === null` 时为单个 `Text`（`-text`）（回退、非数字字符串、补零字符串） |

## 动效与方向

- 响应式 `display` 模型在数值或格式化属性变化后更新（`effect` 追踪解析模型与动效状态），记录上一模型用于数字对齐、方向以及 `animate = !reduced`（减弱与瞬时都跳过动画）。
- **位值对齐**：当前与上一 token 数组从右侧对齐（`offset = 当前长度 − 上一长度`），长度变化时数字保持位值；新出现的高位数字滚入，消失的高位数字立即卸载，非数字分隔符（分组逗号、小数点、货币符号、主体内的紧凑后缀）以静态 `Text` 渲染。
- **方向**：`trend`——`"auto"` 比较带符号 `trendValue`（增大 → `1`，减小 → `-1`，相等/不可用 → `0`）；`1` 强制向上、`-1` 向下、`0` 中性。

| 阶段 | 行为 |
|---|---|
| 数字变化，`dir > 0`（向上） | 列 `[旧, 新]`；offset 从 `0 → −行高`，旧数字向上移出、新数字从下方进入 |
| 数字变化，`dir < 0`（向下） | 列 `[新, 旧]`；offset 从 `−行高 → 0`，新数字从上方进入、旧数字向下移出 |
| 新进入的数字 | 单个数字从 `+行高`（向上）或 `−行高`（向下）动画到 `0` |
| 中性（`dir === 0`） | 不平移；新数字 `0 → 1` 淡入、旧数字 `1 → 0` 淡出，`ROLLING_NUMBER_OPACITY_MS = 220ms`（`easeOut`） |
| 时长 / 曲线 | `ROLLING_NUMBER_TRANSFORM_MS = 440ms`，`ROLLING_NUMBER_TRANSFORM_EASING = [0.23, 1, 0.32, 1]`；回绕 `9→0` 向上或 `0→9` 向下使用 `ROLLING_NUMBER_SPIN_EASING = [0.22, 1, 0.36, 1]` 与 `ROLLING_NUMBER_SPIN_MS = 440ms` |
| 落定 | timing Promise 以 `finished` 完成后，数字分支切回静态新 `Text`，旧/移出文本离开树；变化/卸载时 `cleanup` 停止动画 |
| 减弱 / 瞬时 | `animate = false`：无滚动或淡入淡出，直接渲染新数字 |
| 其他格式化 | 前后缀、符号、分隔符以及移除/新增的首位数字立即切换 |

数字由 `createAnimatedValue` 的 translateY/opacity 驱动，NSH 在 UI 线程播放，无 JS 帧循环。无头测试中 timing 立即解析；web 上按上述时长真实播放。

## 无障碍

- 根节点：`accessible={true}`，`accessibilityLabel` 取 `accessibilityLabel` / `ariaLabel` / `"aria-label"` 或完整格式化 `model().text`；`accessibilityElementsHidden` / `importantForAccessibility` 透传；`accessibilityDescription` 提供描述。
- 可视行与所有数字/分段文本都对辅助技术隐藏（`accessibilityElementsHidden`、`no-hide-descendants`），读屏只播报一个值（如 `1,234`、`−$1,248.5`、`1.2万`），而非零散数字。
- `texts()` 仍按顺序读取可视数字与分隔符；滚动落定后每个单元格只保留新数字。

## API —— ToneRollingNumber

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `number \| string` | — | 要显示/动画的数字或格式化数字字符串 |
| `prefix` | `string` | `""` | 数字前的文本（不参与滚动） |
| `suffix` | `string` | `""` | 数字后的文本（不参与滚动） |
| `prefixClassName` | `string` | — | 前缀 `Text` 额外 class |
| `suffixClassName` | `string` | — | 后缀 `Text` 额外 class |
| `decimals` | `number` | — | 固定小数位数（`0–20`，截断）；覆盖解析字符串的小数位 |
| `asciiMinus` | `boolean` | `false` | 使用 ASCII `-` 而非排版减号 `−`（`\u2212`） |
| `locale` | `string` | NSH `locale()` | Intl 格式化与紧凑档区域 |
| `compact` | `boolean` | `false` | 本地化紧凑档并带进位 |
| `currency` | `string` | — | ISO 货币代码（窄符号） |
| `percent` | `boolean` | `false` | 百分比格式（`0.142` → `14.2%`） |
| `signDisplay` | `"auto" \| "always" \| "exceptZero" \| "never"` | `"auto"` | 符号显示 |
| `trend` | `"auto" \| 1 \| -1 \| 0` | `"auto"` | 滚动方向（`0` = 中性交叉淡入淡出） |
| `stagger` | `boolean` | — | 已弃用；兼容接受并忽略 |
| `fallback` | `string` | `"—"` | 非有限数字的回退文本 |
| `className` / `class` | `string` | — | 根 class（两者都给时 `className` 优先） |
| `style` | `Live<TextStyle \| undefined>` | — | 根样式，最后合并；文字样式继承到数字 |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string` | 格式化文本 | 无障碍名称覆盖 |
| `accessibilityDescription` | `string \| null` | — | 无障碍描述补充 |
| `accessibilityElementsHidden` | `boolean` | — | 对辅助技术隐藏 |
| `importantForAccessibility` | `"auto" \| "yes" \| "no" \| "no-hide-descendants"` | — | 无障碍可见性透传 |
| `testID` | `string` | — | 根 testID；派生后缀见下表 |

别名：`ToneRollingNumber`（同时为默认导出）、`RollingNumber`、`ToneRollingNumberProps` / `RollingNumberProps`、`RollingNumberSignDisplay`、`RollingNumberTrend`。

## testID

| 后缀（前缀为 `testID`） | 元素 |
|---|---|
| （`testID` 本身） | 根视图（以格式化值为名称的无障碍元素） |
| `-text` | 模型无 flow 时的静态 `Text`（回退 / 非数字 / 补零字符串） |
| `-sign` | 非空时的符号 `Text` |
| `-prefix` | 非空时的前缀 `Text` |
| `-suffix` | 非空时的后缀 `Text` |
| `-digit-${index}` | 主体下标 `index` 处数字的裁切滚动单元格 |
| `-sep-${index}` | 主体下标处的静态分隔符 `Text`（分组、小数、货币符号、紧凑后缀） |

## look 导出与纯函数

`packages/tone/src/looks/rolling-number.ts`：

- 常量：`ROLLING_NUMBER_TRANSFORM_MS 440`、`ROLLING_NUMBER_SPIN_MS 440`、`ROLLING_NUMBER_OPACITY_MS 220`、`ROLLING_NUMBER_TRANSFORM_EASING [0.23, 1, 0.32, 1]`、`ROLLING_NUMBER_SPIN_EASING [0.22, 1, 0.36, 1]`、`ROLLING_NUMBER_OPACITY_EASING "easeOut"`、`ROLLING_NUMBER_DEFAULT_LOCALE "zh"`、`ROLLING_NUMBER_FALLBACK "—"`。
- 纯函数：`resolveRollingNumberIntlLocale`、`resolveRollingNumberCompactTiers`、`resolveRollingNumberCurrencySymbol`、`formatToneNumber`、`parseRollingNumberString`、`resolveRollingNumberModel`、`rollingNumberTokens`、`rollingNumberModelKey`、`resolveRollingNumberDirection`、`isRollingNumberWrap`、`rollingNumberDigitEasing`。
- `rollingNumberLook(options?)` 返回 `axis`、`rootStyle`、`rowStyle`、`cellStyle(height)`、`columnStyle`、`segmentStyle`、`fadeOldStyle`。

## 测量

- `tests/components/rolling-number.test.tsx` 3/3 通过：纯函数/常量（时长、区域映射、紧凑档与进位、货币符号、`formatToneNumber` 的符号/小数/asciiMinus/回退/货币/百分比/紧凑档跨 en/zh/ja/ko、字符串解析边界、数字与字符串模型拆分、token、模型键、自动/强制方向、回绕检测与曲线）；渲染（格式化值、各段、静态回退、无障碍名称与覆盖、20pt/28pt 行高驱动的数字单元格、继承排版、货币/百分比/紧凑档/进位、字符串解析与静态 `007`/`v1.0.1`、NaN/Infinity 回退、区域分组）；响应式（加减与长度增减、trend auto/up/down/zero 与带符号差、减弱/瞬时更新、深色墨色）。
- 亮色断言：数字墨色 `#09090bff`，继承 28pt/600/36pt 行高，20pt/28pt 时数字单元格 11×28pt，根高 36/28；暗色 `#fafafaff`。
- 截图：`docs/screenshots/rolling-number/{light,dark}.png`（760×471，web 目标）展示大号 `1,842.5 km` 读数、九个格式样例（负货币、百分比、en/zh 紧凑档、解析 `$48,290`、强制符号、ASCII 减号、小数、回退 `N/A`、静态 `v1.0.1`）与三张动效说明卡。画廊新增 Rolling Number 卡片，包含大读数、货币/百分比/紧凑伴随读数、`-100` / `+100` / 趋势循环 / 重置按钮与状态行。
- 画廊高度更新：无头 20836 → 21191（footer y 20789 → 21144）；web 19956 → 20302（footer y 19914 → 20260）；画廊 light/dark 1100×20302 已重拍并裁剪底部检查；`gallery/App.test.tsx` 新增 Rolling Number 演示测试（值、货币、百分比、紧凑标签、趋势循环、重置）。look-guard 3/3，audit 442 文件 0 违规。

## 与 Tone 的差异

- **动画引擎**：Tone 使用 `@number-flow/react`；NSH 没有 NumberFlow，因此每位数字是裁切单元格内由 `createAnimatedValue` 驱动的 translateY 滚动列（440ms transform 曲线；`9→0` / `0→9` 回绕使用 spin 曲线）。中性 `trend: 0` 改用 220ms ease-out 透明度交叉淡入淡出，而非 NumberFlow 的原地旋转；timing 完成后单元格切回静态新数字。
- **无宽度/布局形变**：NumberFlow 会动画数字槽宽度与分组移动；NSH 数字从右对齐并原地滚动，位数变化时立即重排，移除的高位数字直接卸载无退场动画。分隔符（`,`、`.`、主体内货币/紧凑符号）静态切换而非滑动。
- **逐位错峰**：NumberFlow 内部为各位设置 stagger；NSH 同时滚动变化的数字（`stagger` 兼容接受并忽略，与 Tone 一致）。
- **默认区域**：Tone 的 `useToneLocale` 回退到 Provider 默认 `"zh"`；NSH 默认取 `nshLocale()`（通常 `en-US`），显式 `locale` 行为一致。`formatToneNumber` 本身默认仍为 `"zh"`。
- **无障碍**：Tone 用隐藏 `sr-only` span + `aria-hidden` 的 NumberFlow；NSH 让根节点成为单一无障碍元素并设置 `accessibilityLabel`，可视行通过 `accessibilityElementsHidden` 隐藏。`accessibilityLabel` / `ariaLabel` / `"aria-label"` 可覆盖名称。
- **字符串 `decimals` / 内层符号文本**：Tone 的 `sr-only` 副本对解析字符串保留原始文本；NSH 的可访问 `text` 跟随格式化 token（如 `14.2` 配 `decimals={3}` 读作 `14.200`），与可见内容一致。
- **样式**：Tone 通过外层 `span` 继承 CSS；NSH 把 `style`/`class` 传给根 `View`，依赖 NSH 文字样式向数字继承。`prefixClassName` / `suffixClassName` 把 Tailwind class 应用在前缀/后缀 `Text` 上。
- **新增**：NSH 别名（`accessibilityLabel`、`ariaLabel`、`accessibilityDescription`、`accessibilityElementsHidden`、`importantForAccessibility`、`class`、`testID`）、导出的格式化/解析/模型辅助函数，以及 `-text` / `-sign` / `-prefix` / `-suffix` / `-digit-*` / `-sep-*` testID。
