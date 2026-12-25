---
title: 头像
description: ToneAvatar / ToneAvatarGroup —— Tone UI 的身份与在线状态头像适配到 NSH：由名称（或显式 seed）经 FNV-1a 哈希选出 8 套 orb 调色板（Graphite Stone / Cobalt Studio / Glacier Pine / Indigo Ink / Vermilion Accent / Warm Ochre / Claret Dust / Slate Mist），回退层把低调表面与边框按 16% 混向 orb 色，首字母（CJK 取末字或后两字，拉丁取首尾词首 / 驼峰大写 / 前两字母并大写）以 42% orb 色混向 ink；无首字母或 `showInitials={false}` 时绘制两层 radial-gradient 光球 + 1pt 38/64 细环 + 4.4/64 高光点；五档尺寸 xs 24 / sm 28 / md 32（默认）/ lg 40 / xl 48pt，首字母 12 / 12 / 13 / 14 / 15pt（500 字重），圆角 circle 或 squircle（作用域半径轴 sm → md → md → lg → xl，1pt 边框）；照片用 NSH `Image` 覆盖，加载中与失败时回退始终可见；在线状态点 online success / busy danger / away warning / offline faint，直径 6 / 8 / 8 / 10 / 12pt，1.5pt surface 环，squircle 向外悬出 2pt，状态标签按 10 种语言本地化（en / zh / ja / zh-tw / ko / fr / de / es / pt / ar）并支持覆盖；根节点 `role="image"`、读屏名称含状态；`ToneAvatarGroup` 默认 sm、6pt 重叠、最多 4 人、2pt surface 环、圆角裁剪、悬停上移 2pt（减弱动效关闭）与 `+N` 等宽溢出药丸；全部颜色来自 token 与 look helper（零颜色字面量）。
order: 117
group: core
---

# 头像

`ToneAvatar` 是 Tone 的**身份与在线状态头像**：优先显示照片，否则显示由确定性种子生成的光球首字母回退层，并可叠加右下角在线状态点。`ToneAvatarGroup` 把多个头像按 6pt 重叠排成一组，超出 `max`（默认 4）的成员收敛为 `+N` 溢出药丸。

Tone 使用 `@base-ui/react/avatar`（`Avatar.Root` / `Image` / `Fallback`）和 SVG `radialGradient` 绘制无首字母时的光球，并以 Tailwind 工具类排版。NSH 没有 DOM `Avatar` 与 SVG，因此本实现以 `View` + `Text` + `Image` 组合（bucket B），用 `backgroundImage` 的 `radial-gradient(...)` 绘制光球，用 `Image` 的 `onLoad` / `onError` 维护照片状态，所有尺寸、颜色与圆角由 `looks/avatar.ts` 计算。

## 尺寸与布局几何

| 元素 | 取值 |
|---|---|
| 根（`role="image"`） | `relative`，边长 `box × box`，`flexShrink 0`、`alignSelf: flex-start`、居中、`userSelect: none`；额外 `style` 最后合并 |
| 尺寸 `box` | `xs` 24、`sm` 28、`md` 32（默认）、`lg` 40、`xl` 48pt；未知值回退 `md` |
| 首字母字号 | `xs` 12、`sm` 12、`md` 13、`lg` 14、`xl` 15pt（来自作用域 `text` 度量，下限 12） |
| 首字重 / 行高 | 500 字重（`fontWeight: 500`），行高等于字号，居中对齐；颜色 = `tone-ink` 与 orb hue 42% 混色 |
| 框体（`-box`） | `box × box`，`borderRadius`：circle 为 `box / 2`；squircle 取作用域半径 `sm` 6 / `md` 10 / `lg` 16 / `xl` 22（映射 `xs→sm, sm→md, md→md, lg→lg, xl→xl`）；`borderWidth 1`，边框 = `tone-border` 与 orb hue 16% 混色；背景 = `tone-bg-subtle` 与 orb hue 8%（有首字母）或 10%（无首字母）混色；`overflow: hidden` |
| 首字母（`-initials`） | 有首字母时渲染在框体中心；`showInitials={false}` 或提取结果为空时不渲染 |
| 光球层（`-ambient`） | 无首字母时铺满 `box × box`，`position: absolute` 四边贴合，`pointerEvents: none`；`backgroundImage` 为两层渐变：`radial-gradient(circle at cx1% cy1%, accent@42% 0%, hue@14% 62%, transparent 100%)` 与 `radial-gradient(circle at cx2% cy2%, hue@34% 0%, transparent 68%)` |
| 光球细环（`-ambient-ring`） | 边长 `box × 38/64`（xs 14.25 … xl 28.5pt）居中绝对定位，圆形，1pt 边框，hue@22% |
| 光球高光点（`-ambient-dot`） | 直径 `box × 4.4/64`，圆心位于 `(cx1% × 0.64, cy1% × 0.64)` 的框体坐标，圆形，hue@55% |
| 照片（`-image`） | `src` 存在且未失败时挂载 `Image`：铺满框体、`objectFit: cover`、1pt `tone-border` 边框、按形状裁剪；初始 `opacity 0`，`onLoad` 后过渡到 1（micro ≈ 110ms，遵循作用域动效）；`onError` 卸载照片并保留回退 |
| 状态点（`-status`） | 仅当 `status` 有效时挂载；直径 `xs` 6 / `sm` 8 / `md` 8 / `lg` 10 / `xl` 12pt，圆形，`position: absolute`；circle 贴 `end/bottom`（`xs/sm/md` 0、`lg` 1pt、`xl` 2pt），squircle 悬出 `-2pt`；`boxShadow: 0 0 0 1.5px surface` 作为环；颜色见状态表 |

## 种子、调色板与光球几何

- 种子解析：`resolveAvatarSeed(seed, name) = (seed ?? name).trim().toLowerCase()`；空字符串在 `resolveToneAvatarOrb` 中回退为 `"tone"`。
- 哈希：32 位 FNV-1a（offset `2166136261`、prime `16777619`）。
- 光球索引：`hash % 8`；中心扰动：`mix = imul(h ^ (h >>> 16), 2246822507) >>> 0`：
  - `cx1 = 22 + (mix % 18)`，`cy1 = 20 + ((mix >>> 5) % 18)`
  - `cx2 = 68 + ((mix >>> 10) % 16)`，`cy2 = 66 + ((mix >>> 15) % 18)`
- 八套 orb 调色板（按索引）：

| 索引 | 名称 | hue token | accent token |
|---|---|---|---|
| 0 | Graphite Stone 中性石墨 | `tone-ink-secondary` | `tone-ink-faint` |
| 1 | Cobalt Studio 功能钴蓝 | `tone-info` | `tone-info-border` |
| 2 | Glacier Pine 青松石 | `tone-success` | `tone-success-border` |
| 3 | Indigo Ink 暮靛蓝 | `tone-ai` | `tone-ai-border` |
| 4 | Vermilion Accent 朱砂红 | `tone-accent` | `tone-accent-border` |
| 5 | Warm Ochre 暖砂珀 | `tone-warning-ink` | `tone-warning` |
| 6 | Claret Dust 绛灰粉 | `tone-danger` | `tone-danger-border` |
| 7 | Slate Mist 岩灰蓝 | `tone-chart-2` | `tone-chart-3` |

调色板 token、渐变中心与首字母提取共同保证同一名称（或同一显式 seed）在任何端上得到相同外观；显式 `seed` 优先于 `name`，忽略大小写与首尾空白。

## 首字母规则

`extractToneAvatarInitials(name, compact)`：

1. 去除首尾空白；空名称返回 `""`。
2. 若含 CJK 统一表意文字（`[\u4e00-\u9fff]`）：去掉内部空白；`compact` 取最后一个字符，否则长度 ≥ 3 时取最后两个字符，长度 1–2 时保留全部。
3. 拉丁名称按 `[\s._-]+` 分词：`compact` 取首词首字母并大写；多词取首词首字母 + 末词首字母并大写；单词时若含至少两个大写字母（驼峰）取前两个大写字母，否则取前两个字符并大写。
4. `compactInitials` 默认为 `true` 当且仅当尺寸为 `xs` 或 `sm`；可显式覆盖。

示例：`Alex Chen` → `AC`（compact `A`）；`沈清音` → `清音`（compact `音`）；`huacnlee` → `HU`；`ToneUI` → `TU`；`mary-jane_watson` → `MW`。

## 状态与本地化

| `status` | token | 默认标签（en） |
|---|---|---|
| `online` | `tone-success` | Online |
| `busy` | `tone-danger` | Busy |
| `away` | `tone-warning` | Away |
| `offline` | `tone-ink-faint` | Offline |

- 未知状态忽略（不渲染状态点，也不附加标签）。
- 标签解析：`statusLabel` 非空优先；否则按 `locale`（默认 NSH `locale()`，回退 `en`）规范化为小写并将 `_` 转 `-`，先精确匹配，再按 `-` 前缀匹配（如 `zh-CN` → `zh`、`zh_TW` → `zh-tw`），最后回退英文。
- 十种语言标签：

| locale | online | busy | away | offline |
|---|---|---|---|---|
| en | Online | Busy | Away | Offline |
| zh | 在线 | 忙碌 | 离开 | 离线 |
| ja | オンライン | 取り込み中 | 離席中 | オフライン |
| zh-tw | 線上 | 忙碌 | 離開 | 離線 |
| ko | 온라인 | 바쁨 | 자리 비움 | 오프라인 |
| fr | En ligne | Occupé | Absent | Hors ligne |
| de | Online | Beschäftigt | Abwesend | Offline |
| es | En línea | Ocupado | Ausente | Desconectado |
| pt | Online | Ocupado | Ausente | Desconectado |
| ar | متصل | مشغول | غير متواجد | غير متصل |

## 照片与回退

- `src` 未提供：不挂载 `Image`，直接显示首字母回退或光球；照片状态初始为 `"error"`。
- `src` 提供：照片状态初始 `"loading"`，`Image` 以 `opacity 0` 覆盖在回退之上，首字母 / 光球保持可见；`onLoad` 置为 `"loaded"`，`opacity` 过渡到 1；`onError` 置为 `"error"`，卸载 `Image`，回退保持可见。
- `src` 变化时（按引用比较）重新进入 `"loading"` 或 `"error"`（`effect` + `untracked`）。
- 无头测试中 `Image` 不会触发 `onLoad`（与 NSH 测试文档一致），因此测试断言加载中透明覆盖与 `app.failImages` 失败后的回退；Web 截图中本地资源照片正常显示。

## 头像组

`ToneAvatarGroup`：

- 尺寸默认 `sm`（28pt），支持 `xs` / `sm` / `md` / `lg`（不含 `xl`，未知或缺失回退 `sm`）。
- 只渲染 `items` 前 `max` 个（`max` 默认 4；非有限或负值按 0 计，小数向下取整），剩余数量渲染 `+N` 溢出药丸。
- 组根节点 `flexDirection: row`、`alignItems: center`、`alignSelf: flex-start`。
- 每个头像外层包装（`-item-<i>`）：边长 `box × box`、`marginStart: index === 0 ? 0 : -6`（重叠 6pt）、圆角与整体形状一致、`boxShadow: 0 0 0 2px surface` 作为环、`transform` 过渡（micro ≈ 110ms）。
- 悬停（`hoverStyle`）：非减弱动效时 `zIndex: 10` 与 `transform: translateY(-2px)`；减弱/瞬时动效为空对象。
- 每个头像固定 `compactInitials`；`showInitials` 可由成员项覆盖，默认取组的 `showInitials`。
- 溢出药丸（`-overflow`）：与头像同尺寸、同样重叠 `-6pt`、同圆角、同 2pt surface 环、1pt `tone-border` 边框、`tone-bg-muted` 背景、居中；文本 500 字重、行高等于字号、`tone-ink-secondary` 颜色、`fontVariant: ["tabular-nums"]`，字号同尺寸首字母表（下限 12）。
- 组内头像不渲染在线状态点。

## 无障碍

- `ToneAvatar` 根节点 `accessible={true}`、`role="image"`；读屏名称优先级：`accessibilityLabel` / `ariaLabel` / `"aria-label"` 非空值 > 有状态时 `${name}, ${statusText}` > `name`。
- 内部框体、首字母、光球层、光球环/点、照片、状态点均为 `accessible={false}`，避免重复朗读。
- 本地化状态标签参与组合名称（如 `"沈清音, 在线"`）。
- `ToneAvatarGroup` 仅在提供 `accessibilityLabel` / `ariaLabel` / `"aria-label"` 时设置 `role="group"` + `accessible={true}` + 标签；未提供时不设置角色，子头像各自以 `role="image"` 独立可读。
- 头像本身不可聚焦、不响应按键或点击（无交互状态）。

## 动效

| 阶段 | 行为 |
|---|---|
| 照片淡入 | `Image` `opacity` 通过 `transitionStyle(axis, "opacity", { durationMs: TONE_DURATIONS.micro })` 从 0 过渡到 1；减弱/瞬时动效由作用域降级 |
| 照片淡出/卸载 | `onError` 直接卸载 `Image`，无额外动画 |
| 组内位移 | 包装层 `transform` 过渡（micro）；悬停上移 `translateY(-2px)` 仅在非减弱动效生效；减弱/瞬时动效静态 |

## API —— ToneAvatar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` | `string` | 必填 | 名称：首字母回退、默认种子与读屏名称基础 |
| `src` | `string \| ImageAsset` | — | 照片来源；加载中与失败时保留回退 |
| `seed` | `string` | `name` | 显式确定性种子（优先于名称） |
| `size` | `ToneAvatarSize`（`xs \| sm \| md \| lg \| xl`） | `"md"` | 五档尺寸（24 / 28 / 32 / 40 / 48pt） |
| `shape` | `ToneAvatarShape`（`circle \| squircle`） | `"circle"` | 圆形或超椭圆圆角（作用域半径轴） |
| `status` | `ToneAvatarStatus`（`online \| busy \| away \| offline`） | — | 在线状态点与读屏标签 |
| `statusLabel` | `string` | 本地化标签 | 覆盖状态读屏文本 |
| `locale` | `string` | NSH `locale()` | 状态标签语言 |
| `showInitials` | `boolean` | `true` | `false` 时强制绘制光球 |
| `compactInitials` | `boolean` | `xs`/`sm` 为 `true` | 首字母单字 / 末字模式 |
| `className` / `class` | `string` | — | 根节点额外 class（两者都给时 `className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 额外根样式，最后合并 |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string \| null` | — | 读屏名称覆盖（非空值优先） |
| `testID` | `string` | — | 根节点 testID；派生后缀见下表 |

## API —— ToneAvatarGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `readonly ToneAvatarGroupItem[]` | 必填 | 成员列表；`ToneAvatarGroupItem = { name, src?, seed?, showInitials? }` |
| `max` | `number` | `4` | 最多显示头像数；其余计入 `+N`（非有限/负值按 0，向下取整） |
| `size` | `ToneAvatarGroupSize`（`xs \| sm \| md \| lg`） | `"sm"` | 组尺寸 |
| `shape` | `ToneAvatarShape` | `"circle"` | 圆 / 超椭圆圆角 |
| `showInitials` | `boolean` | `true` | 对所有成员的头像首字母设置，可被成员项覆盖 |
| `locale` | `string` | NSH `locale()` | 透传给成员头像 |
| `className` / `class` | `string` | — | 根节点额外 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 额外根样式 |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string \| null` | — | 提供时根节点作为 `role="group"` 暴露 |
| `testID` | `string` | — | 根节点 testID；派生后缀见下表 |

## testID

| 组件 | 后缀（前缀为所属组件的 `testID`） | 元素 |
|---|---|---|
| `ToneAvatar` | （`testID` 本身） | 根视图（`role="image"`） |
| | `-box` | 圆角框体 |
| | `-initials` | 首字母 `Text`（有首字母时） |
| | `-ambient` | 光球层（无首字母时） |
| | `-ambient-ring` | 光球细环 |
| | `-ambient-dot` | 光球高光点 |
| | `-image` | 照片 `Image`（`src` 存在且未失败时） |
| | `-status` | 状态点（`status` 有效时） |
| `ToneAvatarGroup` | （`testID` 本身） | 组根视图 |
| | `-item-<i>` | 第 `i` 个成员的包装（`hoverStyle` 与 2pt 环） |
| | `-avatar-<i>` | 第 `i` 个成员头像的 `testID` 前缀（其内部再派生 `-box` 等） |
| | `-overflow` | `+N` 溢出药丸（`extra > 0` 时） |

## look 导出与纯函数

`packages/tone/src/looks/avatar.ts` 经 `looks/index.ts` 导出，同时由 `nsh-tone` 根入口再导出：

- 类型：`ToneAvatarSize`、`ToneAvatarGroupSize`、`ToneAvatarShape`、`ToneAvatarStatus`、`ToneAvatarOrbToken`、`ToneAvatarSizeSpec`、`ToneAvatarOrbResolution`、`AvatarLookOptions`、`AvatarGroupLookOptions`。
- 常量：`TONE_AVATAR_ORBS`（8 项）、`TONE_AVATAR_METRICS`（五档尺寸规范）、`TONE_AVATAR_GROUP_OVERLAP = 6`、`TONE_AVATAR_GROUP_RING = 2`、`TONE_AVATAR_STATUS_RING = 1.5`、`TONE_AVATAR_ORBIT_RING_RATIO = 38 / 64`、`TONE_AVATAR_ORBIT_DOT_RATIO = 4.4 / 64`、`TONE_AVATAR_ORBIT_DOT_SCALE = 0.64`、`TONE_AVATAR_STATUS_TOKENS`、`TONE_AVATAR_STATUSES`。
- 纯函数：`resolveAvatarSize`、`avatarSizeSpec`、`resolveAvatarGroupSize`、`resolveAvatarShape`、`resolveAvatarStatus`、`resolveAvatarSeed`、`hashToneAvatarSeed`、`resolveToneAvatarOrb`、`extractToneAvatarInitials`、`resolveAvatarStatusLabel`、`resolveAvatarGroupOverflow`、`mixToneColor`。
- `avatarLook(options)` 返回 `size`、`spec`、`shape`、`status`、`seedText`、`orb`、`hue`、`accent`、`compact`、`initials`、`radius`、`statusText`、`statusColor` 及样式 getter：`rootStyle`、`boxStyle`、`initialsStyle`、`ambientStyle`、`ambientRingStyle`、`ambientDotStyle`、`photoStyle`、`statusDotStyle`。
- `avatarGroupLook(options?)` 返回 `size`、`spec`、`shape`、`radius`、`rootStyle`、`itemStyle(index)`、`itemHoverStyle`、`overflowStyle`、`overflowTextStyle`。

## 测量与验证

- `tests/components/avatar.test.tsx` **4/4** 通过：纯函数（尺寸/规范/圆角/状态/种子归一化与 FNV-1a、8 套 orb 字段与中心范围、CJK/拉丁/驼峰/单字/空白首字母、十语言标签与覆盖、分组溢出边界含 NaN/负数/小数、混色透明度与非法输入透传）；渲染（五档 24/28/32/40/48pt、首字母 12/12/13/14/15pt 500、圆与 squircle 圆角、8 套 orb token 在活动主题下全部解析、显式种子覆盖名称、光球层/环/点与颜色、`role="image"` 与覆盖标签）；状态与组（状态点尺寸 6/8/8/10/12 与四色、组合读屏名称与本地化、照片加载中透明覆盖 + `failImages` 失败回退、6pt 重叠坐标、2pt surface 环、+N 溢出、默认 `sm` 组尺寸、标注组 `role="group"`、squircle 组圆角）；响应式与主题（切换姓名/状态/尺寸、切换 `showInitials`、亮暗切换重算框体/首字母/状态点/组环）。
- 截图：`docs/screenshots/avatar/{light,dark}.png`（760×548，web 目标，偏差禁用 GPU 渲染）展示尺寸与首字母、照片、八套光球调色板、在线状态点、两组重叠头像与溢出；画廊新增 Avatar 卡片（`gallery/src/demos/avatar.tsx`）并重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×21930）；`gallery/App.test.tsx` 新增 Avatar 演示交互测试（切换人物/状态/形状/首字母、增员与溢出、重置）。
- 审计与门禁：`node scripts/tone.mjs audit` 510 文件 0 MUST / 0 SHOULD；`tests/look-guard.test.ts` 3/3；`node scripts/progress.mjs --check --strict` 通过（130/222）；全量 `node scripts/run-tests.ts` 通过（21/21）。

## 与 Tone 的差异

- **基座**：Tone 用 `@base-ui/react/avatar` 的 `Avatar.Root` / `Image` / `Fallback`；NSH 用 `View` + `Text` + `Image` 组合，照片加载状态由 `onLoad` / `onError` 与本地 signal 管理；无 DOM `data-*` 属性与 `ref` 转发。
- **光球绘制**：Tone 用内联 SVG `radialGradient`；NSH 在 `View` 上用 CSS `backgroundImage` 的 `radial-gradient(...)`（NSH 原生绘制 CSS 渐变，不使用 SVG `Path2D`）；渐变中心、颜色与透明度比例保持一致。
- **无障碍**：Tone 分开设置 `Fallback role="img"` 与 `sr-only` 状态文本；NSH 将头像合并为单个 `role="image"` 根节点，状态标签并入组合读屏名称，内部节点全部对辅助技术隐藏。
- **悬停位移**：Tone 通过 `motion-safe:hover:-translate-y-0.5` 实现；NSH 由 `useLookAxis().motion.state().reduced` 决定 `hoverStyle`，减弱/瞬时动效下不位移。
- **首字母字体**：Tone 内联 `fontFamily: var(--tone-font-sans)`；NSH 继承容器字体与作用域字号度量（默认字号表与 Tone 对齐，最小 12pt），字重固定 500。
- **默认值**：`ToneAvatarGroup` 默认 `size="sm"` 与上游一致；不支持 `xl` 组成员；`max` 对非有限/负值做了防御性收敛。
- **兼容属性**：仅暴露 `className` / `class` / `style` / `testID` 与 NSH 无障碍别名，不透传任意 HTML 属性。
