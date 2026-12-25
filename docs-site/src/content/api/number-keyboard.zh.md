---
title: Number Keyboard 数字键盘
description: ToneNumberKeyboard — Tone UI 的自定义移动端数字键盘（bucket B：NSH View + Button 网格 + Overlay）：48pt 按键网格，支持默认三列与 sidebar 四列模式（右侧删除 + 主色斜切确认按钮）、可选标题/关闭头栏、额外键（默认 "."）、收起键兜底、PIN 场景 Fisher–Yates 数字洗牌、420ms/75ms 长按退格连发、45% 禁用态、内联或底部停靠 Overlay 与安全区留白、中英文案和深浅色 token。
order: 98
group: core
---

# Number Keyboard 数字键盘

`ToneNumberKeyboard` 是 Tone 面向 PIN、金额与验证码场景的原生级自定义数字键盘，
在 NSH 上由 **View/Text + Canvas 字形 + `Overlay`** 组合（bucket B）。它渲染
一个 `role="group"` 面板：`tone-bg-subtle` 底色、1pt `tone-border` 细线（内联
模式为四边 1pt 边框与 22pt 连续圆角）、8pt/10pt 内边距，按模式显示：

- **默认模式（default）**：间距 6pt 的三列网格——前三行为 1–9 九个数字，第四行
  依次为额外键（当 `extraKey` 被隐藏且存在 `onClose` 时为收起键盘的向下箭头
  键，否则为不可见占位）、最后一个数字（基础顺序下为 `0`）与退格键。
- **边栏模式（sidebar）**：左侧仍是三列数字区（占 4 列网格的 3 列），右侧一列
  上方是 48pt 退格键、下方是主色 bevel 确认按钮并撑满剩余高度（210pt 网格中
  为 156pt）。未显示额外键时最后一个数字横跨左侧整行；显示额外键时它占两列、
  额外键占一列。

**按键**：高 48pt、圆角 10pt（内联模式使用同心圆角）、`tone-bg-surface` 底色、
xs 阴影、19pt/500 等宽数字、`tone-ink` 文字；按下缩放 0.98、底色变为
`tone-bg-active` 并带双层焦点环。默认模式的额外键、收起键与退格键为透明无阴影，
悬停底色 `tone-bg-hover`（收起箭头悬停变 ink）；sidebar 模式的退格键为
surface 按键；额外键在 sidebar 中也是普通 surface 键。数字键调用
`onInput(key)`，额外键调用 `onInput(extraKey)`。

**退格**：单击触发一次 `onDelete`。按住 420ms 后置位长按标记并立即触发一次
`onDelete`，随后每 75ms 重复一次，直到松开、指针离开或失焦；长按后紧跟的抬起
不会重复触发单击（下一次按下会重置标记，之后普通单击仍只删一次）。

**头栏**：当设置 `title` 或 `onClose` 时显示，左右 6pt、底部 4pt 内边距、下边距
6pt；包含 13pt/500 muted 标题（行高 19.5）以及 36×28 的关闭按钮（10pt 圆角、
16pt `chevron-down`，secondary 箭头悬停变 ink 且背景悬停填充），点击调用
`onClose`。分组无障碍名称优先 `accessibilityLabel`，其次 `title`，否则
"Number keyboard" / 「数字键盘」。

**洗牌**：`shuffle` 为真时，每次键盘打开或 `shuffle` 变化都会用 Fisher–Yates
重新排列十个数字；关闭后恢复 `1 2 3 4 5 6 7 8 9 0`。点击始终上报该键当前显示的
数字。

**布局**：`inline` 时面板在文档流内渲染，`open` 为 false 时不挂载任何内容。
非内联时面板停靠在底部全宽的 NSH `Overlay` 内并带 popover 阴影，仅在 `open`
为真时挂载。停靠模式使用安全区：左右 `max(8pt, safe-*)`、底部
`max(10pt, safe-bottom)`；内联模式四周 8pt。`disabled` 将面板淡化到 0.45
不透明度，同时禁用 View 并拦截所有按键、关闭与确认操作。

```tsx
import { signal, Text, View } from "nsh";
import { ToneNumberKeyboard } from "nsh-tone";

function PinPad() {
  const pin = signal("");
  return (
    <View style={{ gap: 8 }}>
      <Text>{`PIN: ${"•".repeat(pin().length)}`}</Text>
      <ToneNumberKeyboard
        inline
        title="Payment PIN"
        mode="sidebar"
        locale="en"
        confirmDisabled={pin().length < 4}
        onInput={(key) => pin.set(pin() + key)}
        onDelete={() => pin.set(pin().slice(0, -1))}
        onConfirm={() => submit(pin())}
        onClose={() => pin.set("")}
      />
    </View>
  );
}
```

## API — ToneNumberKeyboard

`ToneNumberKeyboard`（默认导出；别名 `NumberKeyboard`、`NumberKeyboardProps`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | `true` | 面板可见性（停靠 Overlay 或内联） |
| `onClose` | `() => void` | — | 关闭回调；显示头栏收起箭头，且默认模式无额外键时显示左下角收起键 |
| `onInput` | `(key: string) => void` | 必填 | 数字键与额外键按下时调用 |
| `onDelete` | `() => void` | — | 退格单击或长按连发时调用 |
| `onConfirm` | `() => void` | — | sidebar 确认按钮调用（未禁用时） |
| `mode` | `"default" \| "sidebar"` | `"default"` | 三列键盘，或带右侧删除 + 确认列的键盘 |
| `extraKey` | `string \| null` | `"."` | 额外键：默认模式左下角 / sidebar 末尾；`null` 或 `""` 隐藏；sidebar 额外键为普通 surface 键，默认模式额外键为透明键 |
| `shuffle` | `boolean` | `false` | 打开 / 变化时随机排列十个数字 |
| `title` | `string` | — | 头栏标题与默认分组名称 |
| `confirmLabel` | `string` | 本地化 | 确认按钮文案（默认 "Done" / 「完成」） |
| `confirmDisabled` | `boolean` | `false` | 禁用并 45% 淡化 sidebar 确认按钮 |
| `inline` | `boolean` | `false` | 在文档流内渲染，而不是底部 Overlay |
| `disabled` | `boolean` | `false` | 整板 45% 淡化并拦截所有输入 |
| `haptic` | `boolean` | `true` | 为兼容保留；NSH 无触觉引擎（无操作） |
| `sound` | `boolean` | `false` | 为兼容保留；NSH 无音效引擎（无操作） |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | 文案语言（`zh*` 为中文） |
| `class` / `className` | `string` | — | 根附加类 |
| `accessibilityLabel` | `string \| null` | 标题 / 本地化 | 分组无障碍名称覆盖（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到面板根样式（NSH 新增） |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

测试 id 后缀：`-overlay`、`-header`、`-title`、`-close`、`-grid`、
`-row-1`…`-row-4`、`-sidebar-left`、`-sidebar-right`、`-key-${digit}`、
`-key-${digit}-text`、`-key-extra`、`-key-extra-text`、`-key-close`、
`-key-spacer`、`-key-delete`、`-key-delete-glyph`、`-key-confirm`、
`-key-confirm-text`。

## Look 导出（`looks/number-keyboard.ts`）

- 类型：`ToneNumberKeyboardMode = "default" | "sidebar"`、
  `NumberKeyboardBottomLeft = "extra" | "close" | "spacer"`、
  `NumberKeyboardLookOptions { mode?, inline?, disabled?, confirmDisabled?,
  style? }`。
- 常量：`NUMBER_KEYBOARD_BASE_DIGITS`（`1`…`9`,`0`）、
  `NUMBER_KEYBOARD_HOLD_MS = 420`、`NUMBER_KEYBOARD_REPEAT_MS = 75`、
  `NUMBER_KEYBOARD_KEY_HEIGHT = 48`、`NUMBER_KEYBOARD_GAP = 6`。
- 纯函数：
  - `shuffleNumberKeyboardDigits(random?)` —— 十个数字的 Fisher–Yates 洗牌
    （传入随机源可复现；非有限随机值按 0 处理）；
  - `resolveNumberKeyboardDigits(shuffle, random?)` —— 洗牌副本或基础顺序副本；
  - `resolveNumberKeyboardCloseLabel(locale?)` —— "Hide keyboard" / 「收起键盘」；
  - `resolveNumberKeyboardDeleteLabel(locale?)` —— "Delete" / 「删除」；
  - `resolveNumberKeyboardGroupLabel(locale?, title?)` —— 优先 `title`（空串也
    保留），否则 "Number keyboard" / 「数字键盘」；
  - `resolveNumberKeyboardConfirmLabel(locale?, confirmLabel?)` —— 优先
    `confirmLabel`（空串也保留），否则 "Done" / 「完成」；
  - `shouldShowNumberKeyboardHeader(title, hasClose)` —— 标题为真或有关闭回调；
  - `resolveNumberKeyboardBottomLeft(extraKey, hasClose)` —— 额外键为真返回
    `"extra"`，否则有关闭回调返回 `"close"`，否则 `"spacer"`；
  - `resolveNumberKeyboardSidebarWidths(contentWidth)` —— 4 列 3 个 6pt 间距的
    网格宽度：`{ left: 3 列 + 2 间距, right: 1 列 }`；非正/非有限输入返回
    `{ left: 0, right: 0 }`。
- `numberKeyboardLook(options)` 返回：`mode`、`inline`、`rootStyle`（subtle
  底色、顶部细线或四边边框 + 22pt 圆角、安全区留白、禁用 45% 且无指针事件、
  合并 `style`）、`overlayStyle`（底部贴边全宽 + popover 阴影）、`headerStyle`、
  `titleStyle`、`closeButtonStyle` / `closeButtonHoverStyle` /
  `closeButtonFocusVisibleStyle` / `closeIconTint(hovered)`、`gridStyle`
  （默认列 / sidebar 行）、`rowStyle`、`columnStyle`、
  `sidebarLeftStyle(width)` / `sidebarRightStyle(width)`、`keyStyle`、
  `keySpanStyle(span, width)`（测得 sidebar 宽度时按精确网格跨列）、
  `extraKeyStyle`、`deleteKeyStyle`、`sidebarDeleteKeyStyle`、
  `flatKeyHoverStyle`、`keyActiveStyle`、`keyFocusVisibleStyle`、
  `flatKeyFocusVisibleStyle`、`spacerStyle`、`keyTextStyle`、
  `deleteIconTint`、`confirmKeyStyle`、`confirmHoverStyle`、
  `confirmActiveStyle`、`confirmFocusVisibleStyle`、`confirmTextStyle`。

## 行为与无障碍

- **状态**：数字初始为基础顺序；`effect` 在 `open` 为真且 `open`/`shuffle`
  变化时重新生成。`open` 为 false 时卸载内联面板或停靠 `Overlay`；卸载时清理
  全部定时器。
- **退格**：`onPressDown` 启动 420ms 定时器并重置 `longPressFired`；超时后先触发
  一次并启动 75ms interval（`onPressUp`、鼠标离开或失焦都会清除定时器）；
  `onPress` 在长按后忽略该次点击，否则只调用一次 `onDelete`。禁用或缺少
  `onDelete` 时所有路径直接返回。
- **确认 / 关闭**：确认按钮在 `confirmDisabled` 或根禁用时不调用 `onConfirm`；
  关闭按钮与收起键在禁用时不调用 `onClose`。sidebar 即使未传 `onConfirm` 也
  会渲染确认按钮（点击无操作）。
- **无障碍**：根为 `role="group"`，名称取上述标题/标签，带
  `accessibilityState.disabled` 与 View `disabled`；各键为 `role="button"`，
  数字键名称取自身文本；退格与收起控件标签为「删除」/ "Delete" 与
  「收起键盘」/ "Hide keyboard"；确认按钮为 `role="button"`，带禁用状态且名称
  取按钮文案。洗牌后数字键 testID 仍跟随数字本身。
- **深浅色**：面板 `#fafafaff` → `#121213ff`，边框 `#e8e8ebff` →
  `#262629ff`，按键 `#ffffffff` → `#171719ff`；数字文字 `#09090bff` →
  `#fafafaff`，muted 标题 `#505056ff` → `#b4b4baff`；主色确认按钮
  `#09090bff` → `#fafafaff`，其上文字 `#ffffffff` → `#0a0a0bff`。

## 实测（1000×900 视口、linux 指针平台）

- 内联默认键盘（320pt 列宽、标题 "PIN"、额外键 `.`）：根 320×266（1pt 边框
  + 8pt 内边距、32pt 头栏 + 6pt 下边距、210pt 网格），头栏高 32，关闭按钮
  36×28；302pt 内容宽度下三列键为 97×48、间距 6pt，数字 19pt/500
  `#09090bff`；额外键与退格透明且无阴影；标题 13pt/500 `#505056ff`；分组
  名称 "PIN"，退格标签 "Delete"，关闭标签 "Hide keyboard"。
- `extraKey={null}` 且无 `onClose`：不显示头栏，左下角为 97×48 不可见占位，
  默认分组名称 "Number keyboard"；带 `onClose` 时显示头栏（空标题 + 关闭按钮），
  左下角为名称为 "Hide keyboard" 的收起键。
- 内联 sidebar（360pt 列宽、中文、标题「金额」）：内容网格 342pt → 左列
  255pt、右列 81pt（间距 6pt）；键 81×48；最后一个数字横跨 168×48，旁边是
  81×48 的普通 surface 额外键（带表面填充与 xs 阴影）；退格 81×48 surface 键；
  确认按钮 81×156，位于右列退格下方（退格顶 + 48 + 6），主色 `#09090bff`，
  文案「完成」14pt/500 `#ffffffff`，退格标签「删除」，关闭标签「收起键盘」。
- 停靠 Overlay：占满窗口宽度、底边贴视口底部，Overlay 带 popover 阴影；面板
  边框宽 `[1, 0, 0, 0]`（仅顶部细线），含头栏高 267 / 无头栏高 229（顶部 8pt
  + 底部 10pt 内边距 + 1pt 顶边框 + 网格 210 + 头栏 38）。
- 根禁用：不透明度 0.45，`app.enabled` 为 false，按键不产生任何日志；确认键
  禁用：不透明度 0.45，点击以 `ERR_NSH_TEST_DISABLED` 拒绝。
- 长按：`app.longPress`（手动时钟上按住 500ms）在 420ms 与 495ms 各触发一次
  （共两次），松开后再等 300ms 不再触发；之后的普通点击仍只触发一次。洗牌后
  十个数字仍为排列，关闭洗牌后恢复基础顺序；隐藏额外键后左下角变为收起键，
  点击可关闭停靠键盘。
- 深色：根 `#121213ff`、边框 `#262629ff`、按键 `#171719ff`、数字
  `#fafafaff`、标题 `#b4b4baff`、确认按钮 `#fafafaff` 且文字 `#0a0a0bff`；
  阴影保留。

## 与 Tone 的差异

- **无触觉/音效**：Tone 在按键选择与确认时调用 `triggerToneHaptic`/
  `triggerToneSound`；NSH 没有对应引擎，因此 `haptic` 与 `sound` 仅为兼容
  保留（无操作），默认值保持不变。
- **无动效**：停靠包装层不运行 Tone 的上滑/透明度进出场动画
  （`AnimatePresence`），内联面板无 `ToneCollapse` 过渡，洗牌后的数字键也不做
  Motion `layout` 弹簧位移动画，而是立即重排；look 的 `activeStyle` 仍保留按下
  缩放与颜色过渡。
- **退格字形**：Tone 使用 Lucide `Delete`；内置 Lucide 子集不含
  `delete`/`backspace`，因此在本地用 Canvas 以相同 24 网格几何与 1.5 线宽绘制
  19pt 退格字形；头栏/收起箭头使用内置 `chevron-down`。
- **Overlay 与安全区**：Tone 用 `fixed` 底部包装层与模态栈 z-index 传送门；NSH
  使用锚定 left/right/bottom 0 的 `Overlay` 层并带 popover 阴影，通过
  `safeArea()` 计算左右/底部留白。不转发 `forwardRef`、不展开 DOM 其余属性，
  也不输出 `data-tone-*` 属性；NSH 新增 `style`、`accessibilityLabel`、`testID`
  与响应式（`Live`）props。
- **Locale**：使用库的 `isChineseLocale`（任意 `zh` 前缀）而非 Tone 的窄判定，
  并回退到 NSH `locale()`；文案覆盖用 `??` 合并，空字符串覆盖保留。
- **根禁用**：Tone 只加 `pointer-events-none` 与 45% 不透明度；NSH 还设置
  View `disabled` 与 `accessibilityState.disabled`，各事件处理器也围绕禁用 /
  确认禁用状态做守卫。
- **响应式扩展**：`mode`、`extraKey`、`shuffle`、`title`、`inline`、`open`、
  `disabled`、`confirmDisabled` 与 `locale` 接受响应式值；sidebar 列宽使用实测
  网格宽度，使按键落在与 Tone CSS grid 相同的 4 列 / 6pt 间距轨道上（含跨两列的
  最后一个数字）。
