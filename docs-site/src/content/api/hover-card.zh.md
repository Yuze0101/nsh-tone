---
title: Hover Card 悬浮资料卡
description: ToneHoverCard — Tone UI 悬浮预览卡，基于 nsh/base HoverCard + looks/hover-card.ts：默认 256pt 纸面卡片（16pt 圆角、hairline 边、matte 阴影）、160ms 悬停延迟 / 140ms 离开延迟、默认底部 start 对齐 + 6pt 间距、360pt 高度上限的可滚动正文、受控/非受控开合与触屏按压切换。
order: 45
group: core
---

# Hover Card 悬浮资料卡

`ToneHoverCard` 是 Tone 的悬浮预览卡：包装 `nsh/base` `HoverCard`，由基座
负责定位、指针停留与离开计时、Escape/外部按压关闭及触屏按压切换；Tone 层
通过 `looks/hover-card.ts` 的 `hoverCardLook` 给出卡片外观与正文滚动上限：
更宽的悬浮纸面（默认 **256pt**，对应 Tone 的 `w-64`）、**16pt** `radii.lg`
圆角、1px `tone-border` 边、`tone-bg-popover` 底、`shadowPopover` 阴影、
16pt 内边距和 8pt 间距。与 Tone 一致，卡片本身不内置固定资料布局——
`children` 是应用组合的内容（头像块、标题/职位、简介、元信息、统计与操作按钮
均可用 ToneButton / ToneIcon / token 排版，见下方画例）。

- **打开与关闭**：桌面端指针在 `trigger` 上停留 `openDelay`（默认 **160ms**）
  后打开；指针在触发器或卡片上时保持打开，离开两者 `closeDelay`（默认
  **140ms**）后关闭；Escape 与外部按压立即关闭（`reason: "cancel"` /
  `"pressOutside"`，外部按压仍传给被按控件）。键盘焦点不会主动打开卡片，
  卡片自身不取得焦点、不困住焦点；卡片可接收指针与按压，内部按钮、链接可用。
  触屏/无指针平台按压 `trigger` 切换开合（`reason: "triggerPress"`），按压
  外部关闭；`trigger` 保留自己的角色、按压与样式。
- **定位**：默认 `placement="bottom"`、`align="start"`、`offset={6}`、
  `margin={8}`（距安全区边缘）；空间不足时基座自动翻到另一侧；`onPosition`
  回报最终侧边、边界与可用空间。宽度默认 256pt（`width` 可改），高度由内容
  决定。
- **高度上限与滚动**：`children` 默认包在 `Scroll`（`scrollbar={false}`）中，
  以 `flexShrink: 1` + `minHeight: 0` 配合 `maxHeight`（默认 **360pt**，对应
  Tone 的 `max-h-[min(360px,…)]`）在卡片内滚动；`scrollable={false}` 改为
  普通 `View`（保留同样的高度上限与内边距，不包滚动区）。`bodyStyle` 可追加
  到正文容器。
- **开合控制**：`open` 受控或内部状态（`defaultOpen` 初始打开）；任何开关请求
  都调用 `onOpenChange({ open, reason })`（`hover` / `triggerPress` /
  `pressOutside` / `cancel`），受控时由应用在回调里同步 `open`；提供 `onOpen`
  （出现完成）与 `onClose`（退出后移除）。
- **动效**：弹层以 160ms `cubic-bezier(0.23, 1, 0.32, 1)` 淡入并 `scale(0.96)`
  到 1；退出同样淡出缩小；`onClose` 在退场完成后触发。卡片在主题切换时
  实时读取 token 重着色。

## 用法

```tsx
import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneHoverCard } from "nsh-tone";

const open = signal(false);
<ToneHoverCard
  width={272}
  openDelay={120}
  closeDelay={120}
  open={open()}
  onOpenChange={(e) => open.set(e.open)}
  trigger={
    <View role="link" testID="mention-mira">
      <Text style={{ color: String(token("tone-info-ink")) }}>@mira</Text>
    </View>
  }
>
  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
    <View
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: String(token("tone-bg-subtle")),
        borderWidth: 1,
        borderColor: String(token("tone-border")),
      }}
    >
      <Text style={{ fontWeight: 600, color: String(token("tone-ink")) }}>MC</Text>
    </View>
    <View style={{ gap: 2 }}>
      <Text style={{ fontSize: 15, fontWeight: 600, color: String(token("tone-ink")) }}>Mira Chen</Text>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Design lead · Platform</Text>
    </View>
  </View>
  <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>
    Shapes the components teams build on.
  </Text>
  <ToneButton size="sm" label="Follow" />
</ToneHoverCard>;

// 顶部居中对齐、固定宽 240pt、正文上限 180pt；应用可完全受控地钉住卡片
<ToneHoverCard
  open={pinned()}
  onOpenChange={(e) => pinned.set(e.open)}
  placement="top"
  align="center"
  offset={10}
  width={240}
  maxHeight={180}
  scrollable
  onPosition={(e) => console.log(e.placement)}
>
  {rows}
</ToneHoverCard>;

// 无滚动包装的静态预览
<ToneHoverCard scrollable={false} openDelay={0} closeDelay={0} trigger={chip}>
  <Text>Quick preview</Text>
</ToneHoverCard>;
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `trigger` | `JSX.Element` | — | 被预览的触发元素：指针停留其上打开卡片（触屏按压切换），卡片据此定位；保留自身角色与按压。 |
| `children` | `JSX.Element` | — | 卡片内容（每次打开时创建），默认位于高度受限的滚动区内。 |
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（初始 `defaultOpen`）。 |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开。 |
| `openDelay` | `number` | `160` | 指针停留多久后打开（毫秒；`Infinity` 只能由应用或触屏按压打开）。 |
| `closeDelay` | `number` | `140` | 指针离开触发器与卡片后多久关闭（毫秒；`Infinity` 仅 Escape/外部按压/应用可关）。 |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 卡片相对触发器的侧边；空间不足自动翻转。 |
| `align` | `"start" \| "center" \| "end"` | `"start"` | 沿侧边的对齐方式。 |
| `offset` | `number` | `6` | 卡片与触发器间距（pt）。 |
| `margin` | `number` | `8` | 与安全区边缘保持的距离（pt）。 |
| `width` | `number` | `256` | 卡片宽度（pt）。 |
| `maxHeight` | `number` | `360` | 正文容器高度上限（pt）。 |
| `scrollable` | `boolean` | `true` | 正文包在滚动视口内；`false` 改用普通 View。 |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 打开/关闭请求与原因（`hover`、`triggerPress`、`pressOutside`、`cancel`）。 |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 退场移除之后。 |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | 弹层放置完成：最终侧边、根视图边界与可用空间。 |
| `testID` | `string` | — | 卡片标识；正文为 `${testID}-body`。 |
| `accessibilityLabel` | `string` | — | 卡片的可访问标签。 |
| `style` | `Live<ViewStyle>` | — | 追加到卡片的样式（`hoverCardLook` 之上）。 |
| `bodyStyle` | `ViewStyle` | — | 追加到正文容器（滚动视口或普通 View）。 |
| `class` | `string` | — | 卡片类名。 |

导出：`ToneHoverCard`（默认导出同名）、`ToneHoverCardProps`、
`ToneHoverCardPlacement`、`ToneHoverCardAlign`。look：`looks/hover-card.ts`
的 `hoverCardLook({ width, maxHeight, style })`，返回 `cardStyle`、
`bodyStyle`（`flexShrink: 1`、`minHeight: 0`、`maxHeight`）与
`bodyContentStyle`（`gap: 8`），已从 `nsh-tone` 导出。

## 状态与 Token（实测）

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 卡片表面 | `tone-bg-popover` → `#ffffffff`、1px `tone-border` → `#e8e8ebff`、16pt 圆角、`shadowPopover` | `#1d1d20ff` / `#262629ff` |
| 示例头像块（应用组合） | 40×40、圆形、`tone-bg-subtle` `#fafafaff` + `tone-border` `#e8e8ebff` | `#121213ff` / `#262629ff` |
| 示例标题/正文（应用组合） | `tone-ink` `#09090bff`，标题 15pt/600 | `#fafafaff` |
| 示例辅助文案（应用组合） | `tone-ink-muted` `#505056ff`，12pt | `#b4b4baff` |
| 示例链接触发 | `tone-info-ink` `#1d5796ff` | `#70b8ffff` |

实测（900×700 桌面 Linux）：默认卡片宽 **256pt**、圆角 `[16, 16, 16, 16]`、
1px 四边、阴影存在；`placement="bottom" align="start" offset={6}` 时卡片
左缘与触发器左缘对齐、卡片顶边 = 触发器底边 + 6pt；`placement="top"
align="end" offset={10}`、`width={220}` 时卡片右缘与触发器右缘对齐、触发器
顶边与卡片底边间距 **10pt**。`maxHeight={160}` 的 20 行长正文正文视口高度
**≤160pt**（卡片高度 ≤196pt），滚轮 `y=120` 使首行上移；默认正文上限 360pt。
160ms/140ms 默认延迟由 280ms/180ms 夹具验证：停留 100ms 尚未出现、离开 80ms
仍在，随后消失；`scrollable={false}` 时 `-body` 为普通 View。

## 无障碍与键盘

- 触发器保留自己的角色（如链接/按钮）与按压：桌面端按压仍上报触发器的
  `onPress`，并可由指针悬停打开卡片；触屏按压切换卡片开合
  （`triggerPress`）。卡片不接受焦点、不困住焦点，键盘焦点不会打开卡片；
  卡片内容里的按钮/链接可正常聚焦与激活（实测卡片内 Follow 更新为
  Following 并计数，Message 触发动作，指针停留在卡片内时不会因离开触发器
  而关闭）。
- Escape 与外部按压立即关闭（`cancel` / `pressOutside`）；外部按压照常传给
  被按控件（实测按压主题切换按钮时卡片关闭且按钮动作生效）。受控模式下
  悬停请求经 `onOpenChange` 由应用决定，卡片可被应用钉住（指针移开仍显示）
  并由应用主动关闭；`onOpenChange` 仅在基座请求时触发，应用自身关闭不再
  回传原因。
- `accessibilityLabel` 写在卡片容器上；读屏读取卡片内的文本与按钮角色。
  正文滚动区保持 `scrollbar={false}` 的整洁外观，滚轮/触控滚动由
  `Scroll` 处理。

## 审计与验证

- 组件测试：`tests/components/hover-card.test.tsx` **4/4**（入口
  `tests/components/entries/hover-card.tsx`，浅/深 900×700 桌面 Linux）：
  1. 资料卡悬停：默认延迟后出现（`profile:true:hover`），256pt 宽、16pt
     圆角、纸面 `#ffffffff`/边 `#e8e8ebff`/1px/阴影、默认底部 start 对齐
     与 6pt 间距、40×40 圆形头像 `#fafafaff`/`#e8e8ebff`、名称 15pt/600
     `#09090bff`、职位 12pt `#505056ff`、正文 13pt、正文容器 ≤360pt；
     指针移入卡片 180ms 后仍显示，按 Follow 计数 `follows:1` 与
     `1205 Followers`、按钮变 Following，Message 记录；离开后关闭并记录
     `profile:false:hover`。
  2. 延迟与定位：280ms 打开延迟（100ms 时未出现）、180ms 关闭延迟
     （离开 80ms 仍在）；Escape 关闭记录 `false:cancel`；按外部按钮关闭
     记录 `false:pressOutside` 且按钮动作生效；顶部 end 对齐 220pt 卡片
     右缘对齐触发器右缘、上方间距 10pt。
  3. 长正文与受控：`maxHeight={160}` 正文视口 ≤160pt、卡片 ≤196pt，滚轮
     y=120 让首行上移，离开关闭；受控钉住时按压外部开关打开、指针离开
     160ms 仍显示，按卡片内 Close preview 由应用关闭并记录 `app-close`；
     悬停受控触发器经 `onOpenChange` 打开（`true:hover`），Escape 请求
     `false:cancel` 关闭。
  4. 触发按压与换肤：按压角色链接上报 `press` 并可被悬停打开；切深色后
     卡片 `#1d1d20ff`/边 `#262629ff`、名称 `#fafafaff`、职位 `#b4b4baff`、
     头像块 `#121213ff`/`#262629ff`；切回浅色恢复 `#ffffffff`/
     `#09090bff`/`#fafafaff`。
- 画廊：`gallery/src/demos/hover-card.tsx` 位于 **Overlays & Menus 卡片**
  （PopoverDemo 与 DropdownDemo 之间）：预览卡含状态行 `demo-hover-status`
  与提及触发器 `@mira`（`role="link"`），悬浮/按压显示 Mira Chen 资料卡
  （头像块、姓名/职位、简介、地点与关注者、Follow/Message）；触屏按压切换
  分类由 `gallery/App.test.tsx` **3/3** 覆盖（按压触发器打开 → 按 Follow →
  `Following Mira Chen` → 再按触发器关闭 → `Preview closed`）。画廊 headless
  高度 5900→**6000**，Web 截图 1100×5600→**1100×5750**（页脚完整可见）。
- 截图：`docs/screenshots/hover-card/{light,dark}.png`（760×440）：@mira
  资料卡悬浮在预览卡下方（左缘对齐触发器、6pt 间距、272pt 宽），纸面边框、
  16pt 圆角、头像块、标题/职位、两行简介、地点与 1,204 Followers、实心
  Follow 与次按钮 Message；深浅色均目视复查；`docs/screenshots/gallery/
  {light,dark}.png` 重拍并检查页脚。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **179 文件 0 违规**
  （0 MUST · 0 SHOULD）；look/UI/demo/shot 无颜色字面量。全量 harness
  `node scripts/run-tests.ts` **ALL PASS 17/17**。
