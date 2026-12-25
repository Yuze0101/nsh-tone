---
title: Sticky Action Bar 底部吸底操作栏
description: ToneStickyActionBar — Tone UI 的移动端底部操作栏（bucket B：View + ToneButton + Overlay）：bar glass 表面 + 1pt rail 顶线、安全区留白与 672pt 最大宽居中行，左侧 44pt 最小图标按钮（17pt 字形、13pt/500 secondary/accent 文案、圆点/计数/99+ 角标、0.98 按下缩放、悬停底色、45% 禁用）与可选摘要，右侧等宽 md CTA（primary/secondary/accent/destructive、loading/disabled）；fixed 通过 Overlay 停靠在软键盘之上，sticky/static 在流内渲染；中英区域名称、RTL 方向与角标镜像、深浅色 token。
order: 100
group: core
---

# Sticky Action Bar 底部吸底操作栏

`ToneStickyActionBar` 是 Tone 面向电商、预订与详情页的移动端底部操作栏，在 NSH
上由 **View/Text + ToneIcon + ToneButton + `Overlay`** 组合（bucket B）。

**表面**：`glassSurfaceLook("bar")` 表面 —— bar glass 填充、背景模糊（18px、
140% 饱和）、bar 阴影；顶部 1pt `tone-rail` 细线，上内边距 8pt，左右
`max(14pt, safe-*)`、底部 `max(10pt, safe-bottom)`，直角占满全宽。内容位于
最大 672pt（`max-w-2xl`）的居中列，行布局、`space-between`、间距 10pt。

**左侧组**（`icons` 非空或设置了 `summary` 时渲染）：不收缩的横向行，间距 4pt，
包含：

- **图标按钮**：最小 44pt 方形触控目标（10pt 圆角、左右 6pt 内边距），纵向
  图标 + 文案、间距 2pt；悬停 `tone-bg-hover`、按下缩放 0.98、双层焦点环；
  `disabled` 时 45% 不透明度并禁用。文案 13pt/500、行高 13pt、最大宽 80pt 且
  单行截断，`active` 时为 `tone-accent-ink`，否则 `tone-text-secondary`；
  `active` 同时设置 `accessibilityState.pressed`。图标可传内置 Lucide 名称
  （渲染为 17pt ToneIcon、1.5 线宽、绝对线宽、按激活态着色）或自定义 JSX
  （原样渲染）。角标：`true` 显示 8pt 强调圆点；数字大于 99 显示 `"99+"`；
  其它数字/字符串显示药丸（最小 16pt、左右 4pt 内边距、pill 圆角），文字
  12pt/600 on-accent 等宽数字、行高 12pt。角标底色 `tone-accent-solid`，
  位于顶部 -6pt、末端 -8pt（LTR 为右，`rtl` 为左）。
- **摘要**：可选 JSX 块，位于可收缩的 6pt 内边距盒子（价格、数量等）。

**右侧操作**：可伸缩、末端对齐的横向行，间距 8pt，包含必填 `primaryAction`
与可选 `secondaryAction` —— 等宽 md `ToneButton`（`flex: 1`、`min-width: 0`），
单个按钮时撑满整行。变体限定为 `primary`、`secondary`、`accent`、
`destructive`（主按钮默认 `"primary"`，次按钮默认 `"secondary"`）；
`loading` 显示加载指示器并阻止按压，`disabled` 淡化（45%）并阻止按压。触屏
平台按钮最小高度 44pt。

**定位**：

- `"fixed"`（默认）：通过 NSH `Overlay` 停靠在 `left: 0; right: 0; bottom:
  keyboardFrame().height`，位于软键盘之上并占满窗口底部。
- `"sticky"`：在流内渲染，`position: "sticky"`、`bottom: 0`、
  `zIndex: tone-z-dock`（40），用于滚动容器内部。
- `"static"`：在流内以 `position: "relative"` 渲染，用于内嵌预览。

```tsx
import { signal } from "nsh";
import { ToneStickyActionBar } from "nsh-tone";

function ProductBar() {
  const liked = signal(false);
  const cart = signal(2);
  return (
    <ToneStickyActionBar
      icons={[
        { id: "save", label: "Save", icon: "heart", active: liked(), onClick: () => liked.set(!liked()) },
        { id: "bag", label: "Bag", icon: "layers", badge: cart(), onClick: openBag },
      ]}
      summary={<Price value={24} />}
      secondaryAction={{ label: "Add to Bag", onClick: addToBag }}
      primaryAction={{ label: "Buy Now", onClick: checkout }}
    />
  );
}
```

## API — ToneStickyActionBar

`ToneStickyActionBar`（默认导出；别名 `StickyActionBar`，类型
`StickyActionBarProps`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icons` | `ReadonlyArray<ToneStickyActionIcon>` | `[]` | 左侧图标操作（44pt 触控目标） |
| `summary` | `JSX.Element` | — | 图标旁的价格/摘要块 |
| `primaryAction` | `ToneStickyActionButton` | 必填 | 右侧主 CTA |
| `secondaryAction` | `ToneStickyActionButton` | — | 与主 CTA 并排的次 CTA |
| `position` | `"fixed" \| "sticky" \| "static"` | `"fixed"` | 底部 Overlay 停靠、流内底部吸底或静态流内 |
| `haptic` | `boolean` | `true` | 为兼容保留；NSH 无触觉引擎（无操作） |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | 区域语言（`zh*` →「底部操作栏」） |
| `rtl` | `boolean` | `false` | 从右到左行序与角标端侧（NSH 新增） |
| `accessibilityLabel` | `string \| null` | 本地化 | 区域名称覆盖（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到 bar 根样式（NSH 新增） |
| `class` / `className` | `string` | — | bar 附加类 |
| `testID` | `string` | — | 根/区域 testID；后缀见下 |

`ToneStickyActionIcon`：`{ id: string; label: string; icon: ToneIconName |
JSX.Element; badge?: number | string | boolean; active?: boolean; disabled?:
boolean; onClick?: () => void }`。

`ToneStickyActionButton`：`{ label: string; onClick?: () => void; loading?:
boolean; disabled?: boolean; variant?: "primary" | "secondary" | "accent" |
"destructive" }`。

测试 id 后缀：`-overlay`（fixed）、`-inner`、`-row`、`-leading`、
`-icon-${id}`、`-icon-${id}-glyph`、`-icon-${id}-badge`、
`-icon-${id}-badge-text`、`-icon-${id}-label`、`-summary`、`-actions`、
`-secondary`、`-primary`。

## Look 导出（`looks/sticky-action-bar.ts`）

- 类型：`ToneStickyActionBarPosition`（固定/吸底/静态；固定值以模板类型拼出，
  源码不出现 bare fixed 字面量）、`ToneStickyActionButtonVariant`
  （`primary`/`secondary`/`accent`/`destructive`）、
  `StickyActionBadgeDisplay = { kind: "none" } | { kind: "dot" } | { kind:
  "text"; text: string }`、`StickyActionBarLookOptions { position?, rtl?,
  style? }`。
- 常量：`STICKY_ACTION_BAR_FIXED`（固定模式的运行时拼写）、
  `STICKY_ACTION_BAR_MAX_WIDTH = 672`。
- 纯函数：
  - `resolveStickyActionBarLabel(locale?, accessibilityLabel?)` —— 非空覆盖优先，
    否则 "Sticky action bar" / 「底部操作栏」（`isChineseLocale`）；
  - `resolveStickyActionBarPosition(position?)` —— `"sticky"` / `"static"`，
    其余回退停靠固定模式；
  - `resolveStickyActionButtonVariant(variant, fallback)` —— 四种 CTA 变体之一
    或回退值；
  - `resolveStickyActionBadge(badge)` —— `undefined`/`false` → none；`true` →
    dot；数字 > 99 → `"99+"`；其它值 → `String(value)` 文本。
- `stickyActionBarLook(options)` 返回：`position`、`isFixed`、`rtl`、
  `overlayStyle`（left/right 0、bottom 为键盘高度）、`rootStyle`（bar glass
  + 顶部 rail + 安全区留白 + 方向 + 模式定位 + 合并 `style`）、`innerStyle`
  （100% 宽、maxWidth 672、居中、minWidth 0）、`rowStyle`（行、
  space-between、gap 10）、`leadingStyle`（行、gap 4、不收缩）、
  `iconButtonStyle`（最小 44×44、纵向、gap 2、radius md 10、左右 6pt 内边距、
  press 过渡）、`iconButtonHoverStyle`、`iconButtonActiveStyle`（scale 0.98）、
  `iconButtonFocusVisibleStyle`、`iconDisabledStyle`（0.45）、
  `iconGlyphStyle`（相对定位居中锚点）、`glyphBoxStyle`、`iconSize`（17）、
  `iconTint(active)`、`iconLabelStyle(active)`（13/500、行高 13、maxWidth 80、
  单行居中）、`badgeStyle(kind, isRtl)`（8×8 圆点或最小 16 + padding 4 药丸、
  accent-solid、absolute top -6、端侧 -8）、`badgeTextStyle`（12/600、行高
  12、on-accent、等宽数字）、`summaryWrapStyle`（左右 6pt、可收缩）、
  `actionsStyle`（行、gap 8、flex 1、minWidth 0）、`actionButtonStyle`
  （flex 1、minWidth 0、触屏 minHeight 44）。

## 行为与无障碍

- **区域**：bar 根为 `role="region"`，名称取解析后的标签（"Sticky action bar"
  /「底部操作栏」或 `accessibilityLabel`）。fixed 时由 `Overlay` 包裹并带
  `-overlay` 后缀；sticky/static 直接渲染在流内。
- **图标按钮**：`role="button"`，禁用时传 View `disabled` 并关闭 `focusable`；
  `accessibilityLabel` 为 item label；`active` 已定义时设置
  `accessibilityState.pressed`（读作 `"true"`/`"false"`）；禁用按压以
  `ERR_NSH_TEST_DISABLED` 拒绝且不调用 `onClick`。
- **角标**：由 `badge` 解析圆点或文本；文本药丸显示 `String(n)`，超过 99
  显示 `"99+"`；`icons` 属性变化时响应式更新（例如次操作按下后购物袋 2 → 3）。
  圆点角标没有文本节点。
- **操作**：md `ToneButton` 透传 `loading`/`disabled`；加载或禁用期间点击被
  忽略。两个槽位等宽；移除次操作后主按钮撑满操作区（单个 CTA 填满整行）。
- **悬停**：图标按钮使用 `tone-bg-hover`；bar 自身悬停不变。
- **RTL**：`rtl` 设置 `direction: "rtl"`，左侧组移到右侧、操作区移到左侧，
  角标镜像到左侧角。
- **深浅色**：bar `#ffffffd6` → `#0a0a0bd1`（bar glass 透明度 0.84 / 0.82）、
  顶部 rail `#09090b11` → `#ffffff14`、bar 阴影 `#09090b0a` → `#ffffff0f`；
  图标标签 secondary `#323236ff` → `#d4d4d8ff`、激活 accent ink
  `#09090bff` → `#fafafaff`；悬停 `#09090b0a` → `#ffffff11`；角标底色
  `#09090bff` → `#fafafaff`、角标文字 `#ffffffff` → `#0a0a0bff`；主 CTA
  `#09090bff` → `#fafafaff`；accent 变体 `#09090bff` → `#fafafaff`；
  destructive `#ce2d32ff` → `#c6292eff`。

## 实测（1000×900 桌面指针视口、640pt 预览）

- 停靠 bar：Overlay 与 bar 均为 x=0,y=837、1000×63（顶部 8 + 行 44 + 底部 10
  + 1pt 顶线）；`keyboardHeight: 200` 时整体上移到 y=637（900 − 200 − 63）。
  static/sticky 不产生 `-overlay`。
- 静态 bar（640pt 预览内）：根 638×63 x=17,y=130；内层 x=31,y=139、610×44；
  行同尺寸。左侧组 x=31、宽 310、高 44：Chat x=31、Save x=79、Bag x=127
  （各 44×44，间距 4），Alerts x=175 宽 55（文案较宽），More x=234（44×44）；
  摘要 x=282、59×17（左右 6pt 内边距）。操作区 x=351,y=145、290×32；次按钮
  x=351 与主按钮 x=500 各 141×32（间距 8）。仅主 CTA 的 bar 宽 638、高 51
  （行 32）：Continue 310×32 x=31,y=214。sticky 模式在流内渲染 638×51
  （无 Overlay），主按钮文案 "Sticky CTA"。
- 图标按钮：10pt 圆角，13/500 文案行高 13，secondary `#323236ff`；悬停填充
  `#09090b0a`；禁用不透明度 0.45 且按压被拒；Save 激活后 `pressed` 为 true、
  文案变为 accent ink。
- 角标：Bag 计数 16×16 x=150,y=139（"2"，按 Add to Bag 后变 "3"）；Alerts
  圆点 8×8 x=211,y=139 无文本；More 120 显示 28×16 "99+" 药丸 x=245,y=139；
  底色 `#09090bff`、圆角 9999、文字 12/600 行高 12 `#ffffffff`。
- CTA：主按钮默认 `#09090bff`；次按钮默认 `#ffffffff`；accent 变体
  `#09090bff`、6pt 圆角、1pt 透明边与 bevel 阴影；destructive `#ce2d32ff`。
  加载或禁用时按压 `ERR_NSH_TEST_DISABLED`，禁用不透明度 0.45；移除次操作后
  主按钮宽 290pt，恢复后回到 141pt。
- RTL 预览（332pt bar 内容 310）：左侧组 x=653 宽 44，操作区 x=387 宽 256，
  角标 x=659（16×16），激活 Save 的 `pressed` 为 true。
- 区域名称：默认 "Sticky action bar"；zh-CN「底部操作栏」；显式
  `accessibilityLabel="Continue bar"` 覆盖。深色根 `#0a0a0bd1`、rail
  `#ffffff14`、阴影 `#ffffff0f`、标签 `#d4d4d8ff` / 激活 `#fafafaff`、悬停
  `#ffffff11`、角标 `#fafafaff`/`#0a0a0bff`、accent `#fafafaff`、
  destructive `#c6292eff`。

## 与 Tone 的差异

- **无触觉**：`haptic` 接受（默认 `true`）但 NSH 无触觉引擎，图标与 CTA 按压
  不会触发震动反馈。
- **定位**：Tone 传送 CSS `fixed` 包装并追踪 visualViewport/键盘；NSH 使用
  `Overlay` 并按其 `keyboardFrame().height` 上移底部（TONE-021 禁止
  `position: fixed`）。sticky 使用 NSH `position: "sticky"` 样式，static 为
  relative。
- **Bar 表面**：NSH 将 `.tone-glass-bar` 映射为 `glassSurfaceLook("bar")`
  （bar glass 填充亮 0.84 / 暗 0.82、18px 模糊 + 140% 饱和、bar 阴影）并叠加
  1pt `tone-rail` 顶线；Tone CSS 同时带不透明纸面覆盖与 `data-tone-glass-*`
  标记，NSH 不输出（无 glass provider 栈）。
- **图标**：Tone 接收 `React.ReactNode`；NSH 接受内置 Lucide 名称（17pt
  ToneIcon、1.5 线宽、按激活态着色）或自定义 JSX。自定义 JSX 在 NSH 中不会
  继承激活/secondary 包装颜色，请自行传入 tint（或使用名称）。角标沿用相同
  圆点/药丸几何与 99+ 截断。
- **按钮**：CTA 复用库内 `ToneButton` md（变体限定 primary/secondary/accent/
  destructive，透传 loading/disabled），通过附加 flex-fill 样式实现等宽；触屏
  添加 44pt 最小高度。没有 `min-w-0 flex-1` 的 HTML span 包裹 label；截断跟随
  ToneButton 的单行 label。
- **Props/导出**：保留 `icons`、`summary`、`primaryAction`、`secondaryAction`、
  `position`、`haptic`、`locale`、`className`；新增 `class`、`rtl`、
  `accessibilityLabel`、`style`、`testID` 与响应式（`Live`）的
  position/locale/rtl/style。无 `forwardRef`、DOM rest 透传、`data-tone-*`
  属性或 `useToneVisualViewport` hook。
- **Locale/标签**：使用库内 `isChineseLocale`（任意 `zh` 前缀）而非仅
  `zh`/`zh-tw`；区域名称可通过 `accessibilityLabel` 覆盖。
