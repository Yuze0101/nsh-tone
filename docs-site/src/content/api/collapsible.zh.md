---
title: Collapsible 折叠容器
description: ToneCollapsible — Tone UI 单段折叠容器，基于 nsh/base Collapsible + Button + looks/collapsible.ts：整行 Tone 触发按钮（14pt/500 ink 标签、桌面 py 10 / 触屏 min-height 44、圆角 10、悬停/按下填充、焦点双环、禁用 45%）、可选 14pt 旋转箭头（起/止侧）、弹簧展开面板（4pt 上 / 10pt 下 / 同款水平内边距），支持 plain 与 bordered（1px 边框 + 16pt 圆角 + surface 纸面）、受控/非受控 open 与 disabled。
order: 50
group: core
---

# Collapsible 折叠容器

`ToneCollapsible` 是 Tone 的单段折叠容器：一个整行触发按钮（Tone 14pt/500
`tone-ink` 标签、可选 14pt `chevron-down` 箭头、悬停与按下填充、焦点双环、
禁用 45%）切换受控或内部的展开状态，面板在触发行下方展开并带 Tone 的内边距。
它包装 `nsh/base` `Collapsible`（原生弹簧高度揭示、内容跨展开保留）与基座
`Button`（角色、键盘激活、禁用/展开语义与按压反馈），外观来自
`looks/collapsible.ts` 的 `collapsibleLook` 与 `collapsibleChevronStyle`。

- **触发行**：整宽 `Button`（`role="button"`，`expanded` 跟随 `open`）：
  `width: "100%"`、水平 `gap: 8`、`justifyContent: "space-between"`、
  垂直内边距 `rowPy`（默认 10pt）、水平内边距 plain **10pt** / bordered
  **14pt**、`radii.md` **10pt** 圆角、透明底、背景色过渡（`micro` 动效）。
  悬停 `tone-bg-hover`、按下 `tone-bg-active`、键盘焦点 `focusRing()` 双环、
  禁用 `opacity: 0.45`（禁用时不显示 hover/active 填充）；触屏无指针时
  `minHeight: 44pt`。
- **标签与触发内容**：`trigger` 可为字符串（自动渲染为
  `collapsibleLook().labelStyle`：`tone-text-caption` 14pt、500、
  `tone-ink`）或任意 JSX 节点（自行设置文字样式；内容区 `flexGrow: 1`、
  `flexShrink: 1`、`minWidth: 0` 占据箭头之间剩余宽度）。
- **箭头**：默认显示（`showChevron` 默认 `true`），14×14pt 容器内放置
  `ToneIcon name="chevron-down"` 14pt，颜色 `tone-ink-muted`（禁用时
  `tone-ink-disabled`）；`chevronSide="start"` 放在标签之前，默认 `"end"`
  放在之后。展开时容器 `rotate(180deg)`、收起 `rotate(0deg)`，变换过渡
  200ms（遵守 reduced/instant 动效轴）。`showChevron={false}` 隐藏箭头。
- **面板**：内层包装 `collapsibleLook().contentStyle`：`paddingTop: 4`、
  `paddingBottom: 10`、水平内边距与触发行一致（plain 10 / bordered 14）。
  `nsh/base Collapsible` 的 `reveal` 默认开启：面板高度以原生临界阻尼弹簧
  （约 180ms 响应）从 0 弹到内容高度并在关闭时弹回，之后的内容随之移动；
  关闭期间内容保持挂载（内部输入框/滚动位置等状态跨开关保留），区域对
  读屏隐藏并禁用指针事件，收起动画结束后移出树；reduced motion 下立即
  开关。`reveal={false}` 改为即时出现/移除。
- **布局变体**：`variant="plain"`（默认，无外框）；`variant="bordered"`
  根容器为纸面卡片：`radii.lg` **16pt** 圆角、1px `tone-border` 边框、
  `tone-bg-surface` 背景（浅 `#ffffffff` / 深 `#171719ff`），触发行与
  内容各自内缩 14pt。`style` 追加到根样式，`class` 追加到根类名。
- **状态与事件**：受控 `open` 优先；未提供时使用 `defaultOpen`（默认
  `false`）驱动的内部 `signal`。按压触发按钮（或键盘 Space/Return）翻转
  状态：禁用时不触发；受控模式只调用 `onOpenChange(next)`（由父组件更新
  `open`），非受控模式先更新内部状态再调用 `onOpenChange(next)`，回调为
  `(open: boolean) => void`（不带事件对象）。`disabled` 使触发按钮禁用、
  读作 disabled 并拒绝按压（返回 `ERR_NSH_TEST_DISABLED`），已展开的内容
  原样显示。
- **与 Tone 的差异**：触发按钮直接使用基座 `Button`（Tone 用 Base UI
  Trigger）；未实现 `onOpenChange` 之外的 data-state 属性；展开动效使用
  NSH 原生弹簧 reveal（Tone 为 CSS `grid-template-rows` 220ms / 退出 120ms
  过渡）；箭头旋转为 200ms 过渡而非 snappy 弹簧；未暴露 `className`（使用
  `class`）与 `ref`；额外提供 `reveal`、`accessibilityLabel`、`testID`、
  `style`、`class`（Tone 的 `trigger`/`children` 为 ReactNode，这里字符串
  或 `JSX.Element`）。无障碍与键盘行为由基座 `Button` 与 `Collapsible`
  提供（见下）。

## 用法

```tsx
import { signal, Text } from "nsh";
import { ToneButton, ToneCollapsible } from "nsh-tone";

const open = signal(true);

// 非受控：字符串 trigger 自动套用 14pt/500 ink 标签样式
<ToneCollapsible
  testID="sync-log"
  defaultOpen
  trigger="Sync output (3 lines)"
  onOpenChange={(next) => console.log("sync", next)}
>
  <Text>✓ handbook-v3 index (46 docs)</Text>
</ToneCollapsible>;

// 受控 + 外部按钮切换；关闭动画结束后内容移出树，内部状态保留
<ToneCollapsible
  testID="controlled"
  open={open()}
  trigger={<Text style={{ fontSize: 14, fontWeight: 500 }}>Advanced sync options</Text>}
  onOpenChange={(next) => open.set(next)}
>
  <Text>Incremental checks upload only changed chunks.</Text>
</ToneCollapsible>;
<ToneButton size="xs" variant="secondary" label={open() ? "Collapse" : "Expand"} onPress={() => open.set(!open())} />;

// 图标在前的箭头、隐藏箭头、禁用与纸面卡片
<ToneCollapsible trigger="Start chevron" chevronSide="start">Body</ToneCollapsible>;
<ToneCollapsible trigger="No chevron" showChevron={false}>Body</ToneCollapsible>;
<ToneCollapsible trigger="Disabled" disabled defaultOpen>Body</ToneCollapsible>;
<ToneCollapsible variant="bordered" defaultOpen trigger="Bordered section">Body</ToneCollapsible>;
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | — | 受控展开状态；省略时使用 `defaultOpen` 的内部状态。 |
| `defaultOpen` | `boolean` | `false` | 初始展开（`open` 未设置时）。 |
| `onOpenChange` | `(open: boolean) => void` | — | 触发按钮请求切换后的状态（禁用时不调用）。 |
| `disabled` | `boolean` | `false` | 禁用触发按钮（45% 不透明度、读屏禁用、拒绝按压）；内容若已展开仍显示。 |
| `variant` | `"plain" \| "bordered"` | `"plain"` | `plain` 无框；`bordered` 为 1px 边框 + 16pt 圆角 + `tone-bg-surface` 纸面。 |
| `showChevron` | `boolean` | `true` | 是否显示 14pt 旋转箭头。 |
| `chevronSide` | `"start" \| "end"` | `"end"` | 箭头位于触发内容之前或之后。 |
| `trigger` | `JSX.Element \| string` | — | 触发内容；字符串自动套用 Tone 14pt/500 ink 标签，节点自行设样式。 |
| `children` | `JSX.Element` | — | 展开时显示的面板内容；关闭期间保持挂载。 |
| `reveal` | `boolean` | `true` | 使用基座弹簧高度揭示；`false` 时立即出现/移除。 |
| `accessibilityLabel` | `string \| null` | — | 触发按钮内容不足时的可访问名。 |
| `testID` | `string` | — | 根标识；触发 `${testID}-trigger`、内容 `${testID}-content`、箭头 `${testID}-chevron`。 |
| `style` | `Live<ViewStyle>` | — | 追加到根样式（`collapsibleLook().rootStyle` 之上）。 |
| `class` | `string` | — | 根类名。 |

导出：`ToneCollapsible`（默认导出同名）、`ToneCollapsibleProps`、
`CollapsibleVariant`、`CollapsibleChevronSide`。look：
`looks/collapsible.ts` 的 `collapsibleLook({ disabled, variant, style })`
返回 `rootStyle`、`triggerStyle`、`triggerHoverStyle`、`triggerActiveStyle`、
`triggerFocusVisibleStyle`、`triggerDisabledStyle`、`labelStyle`、
`triggerBodyStyle`、`contentStyle`；`collapsibleChevronStyle(open)` 返回
14×14pt 容器与 180° 旋转变换，全部已从 `nsh-tone` 导出。

## 状态与 Token（实测）

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 触发标签 | `tone-ink` `#09090bff`，14pt/500 | `#fafafaff` |
| 触发悬停 / 按下 | `tone-bg-hover` / `tone-bg-active` | 同 token 深色值 |
| 触发焦点 | `focusRing()` 双环 | 同 |
| 触发禁用 | `opacity: 0.45` | 同 |
| 箭头 | `tone-ink-muted`（禁用 `tone-ink-disabled`） | 同 token 深色值 |
| bordered 根卡片 | `tone-bg-surface` `#ffffffff`、1px `tone-border` `#e8e8ebff`、圆角 16pt | `#171719ff` / `#262629ff` |
| 面板文字 | 用户内容样式（示例 `tone-ink-secondary`） | 同 token 深色值 |

实测（800×800 桌面 Linux，宽 360pt 容器）：关闭的 plain 根/触发按钮位于
`(20, 51)`、360×**37pt**（标签 14pt/500，行高约 17 + 上下 `rowPy` 10），
触发圆角 `[10,10,10,10]`、透明底、无边框；标签左缘为容器 x+10，箭头
`(356, 62)`、14×14pt（右内缩 10）。展开的日志面板包装位于 `(20, 138)`、
360×**72pt**（上 4 + 内容 58 + 下 10）；内容块 `(30, 142)`、340×58pt
（水平内缩 10）。bordered 根位于 `(20, 224)`、360×**70pt**、圆角
`[16,16,16,16]`、边框 `[1,1,1,1]` `#e8e8ebff`、背景 `#ffffffff`；触发按钮
`(21, 225)`、358×37pt，内容包装 `(21, 262)`、358×**31pt**（水平内缩 14 由
边框 1 + padding 14 组成，内容左缘 root x+15）。`chevronSide="start"` 时
箭头 `(30, 533)`、标签 `(52, 532)`（30+14+8）；默认 end 侧标签在左、箭头
在右。深色切换后标签 `#fafafaff`、bordered 根背景 `#171719ff`、边框
`#262629ff`，切回浅色恢复。

## 无障碍与键盘

- 触发控件为 `role="button"`，可访问名由触发内容文本提供（字符串触发实测
  `role:button[Build logs (3)]`，自定义节点取节点内文本；可用
  `accessibilityLabel` 覆盖）；`expanded` 随状态上报（浅/深测试中
  `expanded=false/true` 切换；bordered 默认展开为 `true`），禁用时
  `disabled=true` 并拒绝按压（`ERR_NSH_TEST_DISABLED`），内容保持可见。
- 键盘：触发按钮由基座 `Button` 提供 Tab 焦点停靠、Space/Return 激活与
  焦点视觉（`focusRing()`）；关闭的面板区域由基座 `Collapsible` 以
  `accessibilityElementsHidden` 隐藏并对指针禁用，展开后可被读屏访问。
  与 Tone 一致，没有额外的方向键导航（单段 disclosure 只保留触发按钮一个
  焦点停靠点）。
- 指针/触屏：按压触发按钮切换（鼠标与触屏同路径）；触屏轴下触发行
  `minHeight: 44pt`；画廊手机尺寸测试覆盖展开/收起与外部按钮切换。
- 状态保持：基座 `Collapsible` 只创建一次内容并跨关闭保留，因此面板里的
  输入与滚动状态在再次展开时保留；`reveal` 收起的弹簧结束前内容仍在树中
  （读屏与指针已隐藏），之后移出。

## 审计与验证

- 组件测试：`tests/components/collapsible.test.tsx` **3/3**（入口
  `tests/components/entries/collapsible.tsx`，浅/深 800×800 桌面 Linux）：
  1. 默认关闭：内容不在树中，`role:button[Build logs (3)]` 角色/展开状态，
     触发圆角 10、宽 360、高 ≥36，标签 14pt/500 `#09090bff`，箭头 14×14
     且默认在标签右侧；按压打开（`Log: default true`、内容两行出现、
     `expanded=true`），关闭后内容移除（`Log: default false`、
     `expanded=false`）。
  2. `defaultOpen` 内容与内边距：面板可见、`expanded=true`，包装 `(20,138)`
     宽 360、内容块 `(30,142)` 内缩 10，根无边框；按压关闭并记录
     `sync false`；bordered 根圆角 `[16,16,16,16]`、边框
     `[1,1,1,1]` `#e8e8ebff`、背景 `#ffffffff`，触发/内容 x 为 21；
     `showChevron=false` 隐藏箭头；`chevronSide="start"` 箭头在标签左侧
     而默认 end 侧标签在箭头左侧。
  3. 受控 `open` 初始展开、按压关闭（`ctrl false`、`expanded=false`）再打开；
     禁用触发 `disabled=true`、`expanded=true`、45% 不透明度、按压拒绝且
     内容仍在；深色切换标签 `#fafafaff`、bordered 背景 `#171719ff`、边框
     `#262629ff`，切回浅色恢复。
- 画廊：`gallery/src/demos/collapsible.tsx` 位于 **Disclosure 披露卡片**
  （AccordionDemo 与分隔线之后）：预览卡状态行
  `demo-collapsible-status`（`Sync: open · Advanced: closed`）、外部切换按钮
  `demo-collapsible-toggle`（Collapse/Expand log）、受控日志段
  `demo-collapsible-log`、非受控高级段 `demo-collapsible-advanced` 与
  bordered 段 `demo-collapsible-bordered`；`gallery/App.test.tsx` **3/3**
  通过（触屏：初始状态与日志内容 → 外部按钮收起（内容消失、状态
  `Sync: closed · Advanced: closed`）→ 按压高级段触发（状态
  `Sync: closed · Advanced: open` 且内容出现））。画廊 headless 高度
  6720→**7100**，Web 截图 1100×6440→**1100×6780**（页脚完整可见）。
- 截图：`docs/screenshots/collapsible/{light,dark}.png`（760×560）：受控日志
  段展开（subtle 日志块三行）、高级段展开（受控颜色已在深色重拍修正为
  `tone-ink-muted`）、bordered 纸面段展开，箭头均朝上、状态行显示
  `Sync: open · Advanced: open`；深浅色均已目视复查（修正了 demo 顶层读取
  token 导致深色文字过暗的问题），`docs/screenshots/gallery/{light,dark}.png`
  重拍并检查页脚。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **199 文件 0 违规**
  （0 MUST · 0 SHOULD）；look/UI/demo/shot 无颜色字面量。全量 harness
  `node scripts/run-tests.ts` **ALL PASS 17/17**。
