---
title: Drawer 底部抽屉
description: ToneDrawer — Tone UI 底部抽屉，基于 nsh/base Sheet + looks/drawer.ts：顶部圆角纸面面板、默认 88% 高度上限、grabber 抓取条、可选 36pt 图标块头部 + 关闭按钮、可滚动正文、固定页脚、默认下滑关闭、detents 分段停靠与受控/非受控开关。
order: 44
group: core
---

# Drawer 底部抽屉

`ToneDrawer` 是 `ToneSheet` 之外的移动优先底部抽屉：直接包装 `nsh/base`
`Sheet`（`side="bottom"`），面板纸面/遮罩复用 `looks/overlay.ts` 的
`sheetPanelStyle("bottom")` / `sheetGrabberStyle` / `sheetGrabberHitStyle`，
抽屉专属布局来自 `looks/drawer.ts` 的 `drawerLook`。基座拥有模态层、焦点陷阱
与归还、Escape/Android 返回/遮罩取消、下滑手势与 detents 停靠；Tone 层提供：

- **底部面板**：`sheetPanelStyle("bottom")` 纸面（`tone-bg-popover` 底、1px
  `tone-border` 边、16pt `radii.lg` 顶部圆角、底边直角、16pt 内边距、
  `gap: 12`、`shadowPopover` 阴影），`drawerLook` 把顶部内边距收紧到 **8pt**
  给抓取条留位，并设置 **`maxHeight` 默认 `"88%"`**（可传数字 pt 或百分比），
  保证长抽屉下遮罩仍可见。`style`/`class` 追加到面板；`backdropStyle` 追加到
  `tone-scrim`。
- **抓取条**：默认显示（`showGrabber={false}` 隐藏），36×5 `tone-border-strong`
  圆角药丸居中于顶部，触控/可访问区域向上下 8pt、左右 32pt 扩展；读屏角色
  `adjustable`，名称默认 `"Drawer handle"`（`grabberLabel` 可改）。提供
  `detents` 时按压在停靠高度间前进；`closeOnSwipe` **默认 `true`**（与
  ToneSheet 默认 false 不同）——在抓取条/非滚动区域向下拖动超过 30% 高度或
  800pt/s 即关闭并上报 `reason: "swipe"`；短距离回弹。
- **头部**：可选 `icon` 在 36×36 中性图标块中（`tone-bg-subtle` 底 +
  `tone-border` 边 + 10pt 圆角，18pt 图标 `tone-ink-muted`；浅色
  `#fafafaff`/`#e8e8ebff`，深色 `#121213ff`/`#262629ff`），与标题/描述列
  间距 12pt。`title` 用 `dialogTitleStyle`（17pt/600 `tone-ink`、−0.015em），
  `description` 用 `dialogTextStyle`（13pt `tone-ink-secondary`）；右侧为幽灵
  `icon-sm` 关闭按钮（`x`，读屏名默认 `"Close"`，`showClose={false}` 隐藏）。
  无 title/description/icon 且不显示关闭按钮时头部整体不渲染。
- **可滚动正文**：`children` 默认包在 `Scroll`（`scrollbar={false}`）中，以
  `flexShrink: 1` + `minHeight: 0` 在面板高度上限内收缩，内容间距 12pt；
  长列表在抽屉内部滚动而头部与页脚保持固定。`scrollable={false}` 时改用普通
  `View`（`gap: 12`、`flexShrink: 1`）保持流式布局。`bodyStyle` 追加到滚动
  视口或普通正文容器。
- **固定页脚**：`footer` 渲染在面板底部、随内容滚动之外；行右对齐、可换行、
  `gap: 8`、不收缩（`flexShrink: 0`），`footerStyle` 可追加。按钮由应用选择
  `ToneButton` 变体/尺寸（实测桌面 `sm`/`md` 按钮高 32pt）。
- **开关与回调**：`open` 受控或内部状态（`defaultOpen` 初始打开）；`closeOnEscape`
  默认 `true`、`closeOnBackdropPress` 默认 `true`、`closeOnSwipe` 默认 `true`。
  头部关闭按钮调用 `onOpenChange({ open: false, reason: "cancel" })` 并在非受控
  时关闭；Escape/返回/遮罩/下滑由基座先调用 `onCancel()`（无论是否允许关闭），
  允许时再经 `onOpenChange({ open, reason })` 转发（`cancel` / `backdropPress` /
  `swipe`）。页脚按钮由应用在自身 `onPress` 中关闭 `open` 并记录结果（与
  ToneSheet/ToneDialog 一致）。`detents`、`detent`、`defaultDetent`、
  `onDetentChange`、`onOpen`/`onClose` 透传基座。
- **可访问名**：`accessibilityLabel ?? title ?? "Drawer"`，无标题的纯操作抽屉
  仍有可读名称 `Drawer`；读屏角色 `dialog`，子项包含 `adjustable` 抓取条、
  关闭按钮、正文输入与页脚按钮。

## 用法

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDrawer, ToneInput } from "nsh-tone";

const open = signal(false);
<ToneButton label="Filter notes" icon="sliders-horizontal" onPress={() => open.set(true)} />
<ToneDrawer
  open={open()}
  title="Filter notes"
  description="Refine the list · bottom drawer"
  icon="sliders-horizontal"
  onCancel={() => console.log("cancelled")}
  onOpenChange={(e) => open.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => open.set(false)} />
      <ToneButton label="Apply" onPress={() => open.set(false)} />
    </>
  }
>
  <ToneInput label="Search" placeholder="Search notes…" leadingIcon="search" />
</ToneDrawer>;

// 分段停靠：中/高两档，可按抓取条或拖动切换；下滑关闭默认开启
<ToneDrawer
  open={snap()}
  title="Activity"
  description="Drag or press the handle"
  detents={["medium", "large"]}
  defaultDetent="medium"
  grabberLabel="Resize drawer"
  onDetentChange={(e) => detent.set(e.detent)}
  onOpenChange={(e) => snap.set(e.open)}
>
  <ToneScrollArea style={{ maxHeight: 260 }}>{rows}</ToneScrollArea>
</ToneDrawer>;

// 无标题纯操作抽屉，固定 420pt 高度上限
<ToneDrawer
  open={bare()}
  showClose={false}
  showGrabber={false}
  maxHeight={420}
  onOpenChange={(e) => bare.set(e.open)}
>
  <Text>Quick actions</Text>
</ToneDrawer>;
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（初始关闭，除非 `defaultOpen`）。 |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开。 |
| `title` | `string` | — | 头部标题，同时作为读屏名称（未设 `accessibilityLabel` 时）。 |
| `description` | `string` | — | 标题下说明文案。 |
| `icon` | `ToneIconName` | — | 头部 36pt 中性图标块中的 Lucide 图标。 |
| `children` | `JSX.Element` | — | 正文内容（默认在滚动视口内）。 |
| `footer` | `JSX.Element` | — | 固定页脚内容（右对齐行、`gap: 8`、可换行）。 |
| `showClose` | `boolean` | `true` | 显示头部关闭按钮。 |
| `closeLabel` | `string` | `"Close"` | 关闭按钮读屏名称。 |
| `showGrabber` | `boolean` | `true` | 显示顶部抓取条。 |
| `grabberLabel` | `string` | `"Drawer handle"` | 抓取条读屏名称。 |
| `closeOnEscape` | `boolean` | `true` | Escape / Android 返回是否关闭（仍触发 `onCancel`）。 |
| `closeOnBackdropPress` | `boolean` | `true` | 点击遮罩是否关闭（仍触发 `onCancel`）。 |
| `closeOnSwipe` | `boolean` | `true` | 下滑关闭（抽屉默认开启；超过 30% 高度或 800pt/s）。 |
| `autoFocus` | `boolean` | `true` | 打开时焦点进入首个控件。 |
| `detents` | `SheetDetent[]` | — | 停靠高度（`"medium"`/`"large"`/`{ height }`/`{ fraction }`）。 |
| `detent` / `defaultDetent` | `SheetDetent` | — | 受控停靠高度 / 初始停靠高度（默认最小）。 |
| `onDetentChange` | `(e: { detent: SheetDetent }) => void` | — | 用户拖动或按压抓取条切换停靠高度。 |
| `maxHeight` | `number \| \`${number}%\`` | `"88%"` | 面板最大高度（pt 或窗口百分比）。 |
| `scrollable` | `boolean` | `true` | 正文是否包在垂直滚动视口内。 |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 移除之后。 |
| `onCancel` | `() => void` | — | 用户尝试关闭（Escape、返回、遮罩、下滑），无论是否关闭。 |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 关闭请求或关闭按钮；受控时需同步 `open`。 |
| `accessibilityLabel` | `string \| null` | `title` → `"Drawer"` | 读屏 dialog 名称。 |
| `testID` | `string` | — | Sheet 根标识；内容 `${testID}-content`，头部 `-header`、图标 `-icon`、文案列 `-copy`、标题 `-title`、描述 `-description`、正文 `-body`、页脚 `-footer`、关闭按钮 `-close`。 |
| `style` / `class` | `Live<ViewStyle>` / `string` | — | 追加到面板样式（`sheetPanelStyle("bottom")` + `drawerLook` 之上）/ 面板类名。 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim` 遮罩。 |
| `footerStyle` / `grabberStyle` / `bodyStyle` | `ViewStyle` | — | 追加到页脚 / 抓取条触控区 / 正文容器（滚动视口或普通 View）。 |

导出：`ToneDrawer`（默认导出同名）、`ToneDrawerProps`、`ToneDrawerMaxHeight`、
`ToneDrawerDetent`、`OpenChangeReason`。look：`looks/drawer.ts` 的
`drawerLook`（`panelStyle`、`contentStyle`、`headerStyle`、`iconTileStyle`、
`iconTint`、`copyStyle`、`bodyStyle`、`bodyScrollStyle`、`bodyContentStyle`、
`footerStyle`），已从 `nsh-tone` 导出。

## 状态与 Token（实测）

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 面板 | `tone-bg-popover` 底、1px `tone-border`、顶部 16pt 圆角、`shadowPopover` | 同 token 深色值（`#1d1d20` / `#262629`） |
| 遮罩 | `tone-scrim` | 同 token 深色值 |
| 标题 | `#09090bff` 17pt / 600 | `#fafafaff` 17pt / 600 |
| 描述 | `#323236ff` 13pt / 行高 21.06 | `#d4d4d8ff` 13pt |
| 图标块 | 底 `#fafafaff` / 边 `#e8e8ebff` / 圆角 10 / 36×36 | 底 `#121213ff` / 边 `#262629ff` |
| 主按钮（Apply/Send） | `#09090bff` | `#fafafaff` |
| 抓取条 | `tone-border-strong` 36×5 药丸，16/32pt 触控扩展 | 同 token 深色值 |

实测布局（900×900、Linux 桌面）：默认抽屉内容 x=17、宽 866（面板 1px 边 +
16pt 左右内边距）；内容区 y=765 高 74（标题 20pt y=765、描述 21pt y=789），
关闭按钮 28×28 位于 x=855 y=765；页脚 y=851 高 32、宽 866，Got it 77×32
右缘与页脚右缘对齐。带 36×36 图标块的分享抽屉内容 y=740 高 99、正文滚动视口
y=799 高 40、页脚 y=851；`maxHeight={300}` 的长内容抽屉内容 y=642 高 197、
正文视口 y=699 高 140（16 条列表内容被裁剪并可滚动，滚轮 y=120 后首行上移）、
页脚 y=851 高 32 完整可见；`scrollable={false}` 静态正文 View y=822 高 17。
触摸平台按钮高 32pt；截图 760×440 中过滤抽屉正文 y=296 高 83、页脚 y=391
高 32、面板底缘贴合窗口底部。

## 无障碍与键盘

- 基座 `Sheet` 把抽屉呈现为模态 `dialog`，名称取 `accessibilityLabel` →
  `title` → `"Drawer"`；默认打开时焦点进入面板、关闭后归还触发元素，Tab 在面板
  内循环。读屏树包含 `adjustable` 抓取条（名 `grabberLabel` 默认
  `Drawer handle`）、`button` 关闭（默认 `Close`）、正文控件与页脚动作按钮。
- 抓取条的 `adjustable` 操作/按压在有 `detents` 时切换停靠高度（实测按压
  `Resize drawer` 后镜像从 `detent:none` → `detent:large`）；无 `detents` 时仍
  作为可调节角色存在，按压不产生停靠变化。
- 默认 `closeOnSwipe` 为 true：实测在 `label:Drawer handle` 上下拖 220pt
  关闭抽屉并上报 `swipe:cancel|open:false:swipe`（`onCancel` 先于
  `onOpenChange`）。`closeOnEscape={false}` 时 Escape 仅触发
  `guarded:cancel` 且抽屉保持打开，头部关闭按钮仍可关闭并上报
  `open:false:cancel`；`showClose={false}`、`showGrabber={false}` 的无标题抽屉
  仍以 `Drawer` 名称呈现，且仅有页脚按钮可访问。
- 正文滚动视口保持基座手势仲裁：拖动正文内滚动区域滚动内容，抓取条/非滚动
  区域下滑关闭；关闭按钮与页脚按钮为普通 `ToneButton`（Enter/Space 激活）。

## 审计与验证

- 组件测试：`tests/components/drawer.test.tsx` **6/6**（入口
  `tests/components/entries/drawer.tsx`，浅/深 900×900 桌面 Linux；8 个
  fixture）：
  1. 非受控底部抽屉：角色/名称/子项顺序（`adjustable:Drawer handle`、
     `button:Close`、`button:Got it`）、内容/标题/描述/关闭按钮/页脚坐标、
     标题 17/600 `#09090bff` 与描述 13pt `#323236ff`、页脚 Got it `#09090bff`
     右对齐；关闭按钮关闭并记录 `default:open:false:cancel`。
  2. 受控图标头部 + 滚动正文 + 页脚：36×36 中性图标块（`#fafafaff`/
     `#e8e8ebff`/圆角 10）、正文视口 x17 宽 866 高 40、页脚 y851、
     Send `#09090bff`；Escape → `share:cancel|open:false:cancel`；Cancel 与
     Share 关闭并记录 `cancelled` / `sent`。
  3. 长正文高度上限与滚动：`maxHeight={300}` 内容 y642 高 197、正文视口
     y699 高 140、页脚 y851 高 32 不超出 900；滚轮 y=120 后首行 y 减小；
     `scrollable={false}` 正文 View y822 高 17 且内容高 74。
  4. 停靠/守护/无标题：按压 `Resize drawer` 切换 `detent:large`；Escape 被拒
     仅记录 `guarded:cancel` 保持打开、关闭按钮关闭；无标题无抓取无关闭的
     抽屉读屏名 `Drawer`、仅 Done 按钮。
  5. 默认下滑关闭：拖动抓取条 220pt 关闭并记录
     `swipe:cancel|open:false:swipe`。
  6. 深色与实时换肤：深色标题 `#fafafaff`/描述 `#d4d4d8ff`、图标块
     `#121213ff`/`#262629ff`、主按钮 `#fafafaff`；切回浅色后图标
     `#fafafaff`/`#e8e8ebff`、标题 `#09090bff`、描述 `#323236ff`、主按钮
     `#09090bff`。
- 画廊：`gallery/src/demos/drawer.tsx` 位于 **Overlays & Menus 卡片**
  （SheetDemo 与 PopoverDemo 之间）：预览卡状态行 `demo-drawer-status` +
  Filter notes（`icon="sliders-horizontal"`、搜索输入、Cancel/Apply）与
  Share note（`icon="send"`）触发按钮；`gallery/App.test.tsx` **3/3** 通过
  （Filter notes 打开检查 adjustable 抓取条 → Apply → `Filters applied`；
  Share note → Cancel → `Share cancelled`）。画廊 headless 高度
  5720→**5900**，Web 截图 1100×5420→**1100×5600**；light/dark 重拍并目视确认
  页脚完整。
- 截图：`docs/screenshots/drawer/{light,dark}.png`（760×440）：过滤抽屉打开在
  预览卡之上（scrim 后可见标题区、两个按钮与状态行）：顶部圆角面板、居中
  grabber、中性图标块、Filter notes 标题/描述、关闭按钮、Search 输入框、
  说明文案与右对齐 Cancel/Apply；深浅色均目视复查。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **175 文件 0 违规**
  （0 MUST · 0 SHOULD）；look/UI/demo/shot 无颜色字面量。全量 harness
  `node scripts/run-tests.ts` **ALL PASS 17/17**。
