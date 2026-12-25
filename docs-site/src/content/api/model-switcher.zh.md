---
title: Model Switcher 模型切换器
description: ToneModelSwitcher — Tone UI 的可搜索分组模型选择器（bucket B：Menu/Select，基于 `nsh/base` Button/Input/Popover 与 ToneBadge/ToneIcon/ToneSlider/ToneSwitch/ToneSheet）：secondary 触发器（标签、neutral 徽章、旋转 chevron）；288pt 浮层或 <768pt 时 `mobileSheet` 底部面板；sm 搜索框与清空按钮；240pt 滚动列表（按 provider/分组、10pt 圆角选项行、描述、等宽上下文窗口、选中 check）；温度（0–2，默认 0.7）与深度思考开关；基于聚焦的 Down/Up/Home/End/Enter/Escape 键盘导航；中英文案、空列表/无匹配状态与深色 token。
order: 93
group: core
---

# Model Switcher 模型切换器

`ToneModelSwitcher` 是 Tone 的可搜索分组模型选择器，在 NSH 上由 **View +
`nsh/base` Button/Input/Popover + ToneBadge + ToneIcon + ToneSlider +
ToneSwitch + ToneSheet** 组成。紧凑的 secondary 触发器搭配浮层面板：可选
搜索框、最高 240pt 的滚动分组列表，以及可选的采样温度与深度思考参数区。开启
`mobileSheet` 且视口宽度 <768pt 时，面板改为底部 `ToneSheet`。

**触发器**：`nsh/base` `Button` 套用 `buttonLook("secondary")`，`sm`（28pt）
或 `md`（32pt，默认），宽度随内容并在 100% 内收缩。内部依次为 13/14pt/500
ink 标签（单行截断）、可选 neutral `ToneBadge`（22pt）与 13pt
`chevron-down`（faint 着色，禁用时用 disabled 色），打开时在 160ms 内旋转
180°。无障碍名称为 `accessibilityLabel ?? ariaLabel ?? "选择模型 / Select
model"`；expanded 与 has-popup 状态由基础 Popover 提供（抽屉模式直接设置在
触发器上）。禁用时整体 45% 透明、强制关闭面板且不渲染浮层或抽屉。

**表面**：桌面端为 Tone 浮层纸面——`tone-bg-popover`、1pt `tone-border`、
10pt continuous 圆角、`shadowPopover`、8pt 内边距与间距，宽度
`min(288, max(200, 窗口宽 - 16))`（桌面尺寸为 288pt），首选 `side`（默认
`bottom`）、`align="start"`、偏移 6pt、边距 8pt，进出场为透明度 +
`scale(0.96)`。`contentClassName` 应用于浮层（或抽屉面板）。

**搜索**（`searchable ?? models.length > 5`）：sm 凹陷 Tone 输入框（高 32pt、
`tone-bg-input`、10pt 圆角、control 边、输入槽阴影；聚焦为
`tone-control-accent` 边 + 3pt 输入光环），左侧 10pt 内缩的 12pt faint
`search` 图标，有查询内容时右侧出现清空按钮（24pt ghost，14pt faint `x`），
占位与无障碍标签为本地化的「搜索模型... / Search models...」。过滤对
label、value、group、provider 和 description 做大小写不敏感匹配；显式
`emptyMessage` 优先，否则空模型列表显示「暂无可用模型 / No models
available」，搜索无结果显示「无匹配模型 / No matching models」。

**列表**：`role="listbox"`（名称 `ariaLabel ?? "模型列表 / Model list"`）
包裹最高 240pt 的 `Scroll`，内容间距 8。选项按 `group ?? provider ?? ""`
分组并保留首次出现顺序；具名分组显示 13pt/500 muted 标题（上下 4/2pt、
左右 8pt 内边距）并置于以组名为名称的 `role="group"` 中，无分组名时二者都
不渲染。每个选项为 `role="option"`（名称由标签、徽章、描述与上下文窗口
组合；带选中/禁用状态），内边距 8/6pt、10pt 圆角、间距 8、触屏最小高度
44pt 且垂直居中，禁用时 45% 透明。选中行为 `tone-bg-selected`；键盘当前行
为 `tone-bg-hover` + ink；悬停会移动当前行。左列为 14pt/500 ink 标签
（截断）加可选 neutral 徽章与可选 13pt/400 muted 单行描述（上边距 2）；右列
（上内边距 2，间距 6）为可选等宽 13pt/400 muted 等宽数字上下文文本与选中时
的 13pt ink `check`。

**参数区**（提供 `onParamsChange` 且 `showParams` 不为 `false` 时显示；
`showParams` 可显式开关）：在 1pt `tone-border-subtle` 上分隔线之后，上内边距
10、列间距 10：`ToneSlider` 标签「温度 / Temperature」（min 0、max 2、
step 0.1、值 `params.temperature ?? 0.7`，数值由滑块格式化），回调
`onParamsChange({ ...params, temperature })`，温度钳制到 0–2 并保留一位小数；
`ToneSwitch` 标签「深度思考 / Extended reasoning」，状态取
`Boolean(params.reasoning)`，回调 `onParamsChange({ ...params, reasoning })`。

**移动端抽屉**（`mobileSheet` 且窗口宽 <768pt）：同一触发器打开底部
`ToneSheet`，标题为 `ariaLabel ?? "选择模型 / Select model"`，内容与浮层
相同；选择或关闭通过 `onOpenChange` 关闭。

**键盘**：打开时聚焦搜索框（无搜索时聚焦所选启用项或首个启用项）。搜索框
聚焦时 Down/Up 将焦点移入列表，从所选选项（或首个启用项）继续并绕过禁用项；
搜索框内 Enter 通过 IME 安全的 `onSubmit` 选择当前项（或首个匹配的启用项）。
聚焦选项时支持 Down/Up（循环并跳过禁用）、Home/End（首个/末个启用项）、
原生 Enter/Space 选择，以及 Escape 关闭。打开状态、查询、取值或模型列表变化
时都会重置当前项：若所选模型仍在过滤结果中则保持所选，否则取首个启用匹配。

```tsx
import { signal } from "nsh";
import { ToneModelSwitcher, type ToneModelOption, type ToneModelParams } from "nsh-tone";

const MODELS: ToneModelOption[] = [
  { value: "claude-opus-5-6", label: "Claude Opus 5.6", provider: "Anthropic", description: "Deep reasoning", contextWindow: "200K", badge: "New" },
  { value: "gpt-5-mini", label: "GPT-5 mini", provider: "OpenAI", contextWindow: "64K", disabled: true },
  { value: "gemini-3-pro", label: "Gemini 3 Pro", group: "Google", contextWindow: "1M" },
];

function Picker() {
  const model = signal("claude-opus-5-6");
  const params = signal<ToneModelParams>({ temperature: 0.7, reasoning: true });
  return (
    <ToneModelSwitcher
      models={MODELS}
      value={model()}
      onValueChange={model.set}
      params={params()}
      onParamsChange={params.set}
    />
  );
}
```

## 类型

```ts
export type ToneModelSwitcherSize = "sm" | "md";

export interface ToneModelOption {
  value: string;
  label: string;
  group?: string;
  provider?: string;
  description?: string;
  contextWindow?: string;
  badge?: string;
  disabled?: boolean;
}

export interface ToneModelParams {
  temperature?: number;
  reasoning?: boolean;
}

export interface ToneModelGroup {
  name: string;
  items: ToneModelOption[];
}
```

`ToneModelOption` 与 `ToneModelParams` 同时是 `TonePromptComposer` 内联模型
选择器使用的共享类型。

## API — ToneModelSwitcher

`ToneModelSwitcher`（默认导出；别名 `ModelSwitcher`、`ModelSwitcherProps`、
`ModelSwitcherOption`、`ModelSwitcherParams`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `models` | `ReadonlyArray<ToneModelOption>` | 必填 | 按展示顺序排列的模型 |
| `value` | `string` | 必填 | 当前模型值（受控） |
| `onValueChange` | `(value: string) => void` | 必填 | 选中启用模型后的回调 |
| `params` | `ToneModelParams` | — | 参数区的当前温度/深度思考值 |
| `onParamsChange` | `(next: ToneModelParams) => void` | — | 滑块/开关回调；默认显示参数区 |
| `showParams` | `boolean` | `Boolean(onParamsChange)` | 强制显示/隐藏参数区 |
| `searchable` | `boolean` | `models.length > 5` | 强制显示/隐藏搜索框 |
| `open` | `boolean` | — | 受控面板可见性；禁用时强制关闭 |
| `defaultOpen` | `boolean` | `false` | 非受控时初始打开 |
| `onOpenChange` | `(open: boolean) => void` | — | 面板打开或关闭 |
| `disabled` | `boolean` | `false` | 触发器 45% 透明、拒绝按压并强制关闭 |
| `mobileSheet` | `boolean` | `false` | <768pt 时改用底部 ToneSheet |
| `placeholder` | `string` | — | 无匹配模型时的触发标签（回退到 `value`） |
| `emptyMessage` | `string` | 本地化 | 覆盖空列表/无匹配文案 |
| `size` | `"sm" \| "md"` | `"md"` | 触发器按钮尺寸 |
| `side` | `"top" \| "bottom"` | `"bottom"` | 浮层首选方向（空间不足时翻转） |
| `ariaLabel` | `string` | 本地化 | 触发器、抽屉标题与列表的无障碍名称 |
| `accessibilityLabel` | `string \| null` | — | `ariaLabel` 的 NSH 别名 |
| `locale` | `string \| (() => string)` | NSH `locale()` | `zh*` 前缀 → 中文文案 |
| `className` / `class` | `string` | — | 触发器附加类 |
| `contentClassName` | `string` | — | 浮层或抽屉面板附加类 |
| `style` | `ViewStyle` | — | 合并到 secondary 按钮布局的触发器样式 |
| `testID` | `string` | — | 触发器/部件前缀；后缀见下 |

测试 id 后缀：`-trigger`（`-trigger-label`、`-trigger-badge`、
`-trigger-chevron`）、`-panel`、`-search`、`-clear`、`-listbox`
（`-listbox-scroll`）、`-group-${index}`（`-group-${index}-heading`）、
`-option-${safeValue}`（`-label`、`-check`；非 `[A-Za-z0-9_-]` 字符替换为
`-`）、`-empty`、`-params`（`-temperature`、`-reasoning`）、`-sheet`。

## Look 导出（`looks/model-switcher.ts`）

- 类型：`ToneModelSwitcherSize`、`ToneModelOption`、`ToneModelParams`、
  `ToneModelGroup`、`ModelSwitcherLookOptions { size?, open?, disabled?,
  hasQuery?, style? }`。
- 纯函数：`filterModelOptions(models, query)`（去空白、大小写不敏感匹配
  label/value/group/provider/description；空查询返回副本）；
  `groupModelOptions(models)`（`group ?? provider ?? ""`，首次出现顺序）；
  `flattenModelGroups(groups)`；`isModelSwitcherSearchable(models, searchable?)`；
  `shouldShowModelParams(showParams, onParamsChange)`；
  `resolveModelEmptyMessage(modelsCount, zh, emptyMessage?)`；
  `normalizeModelTemperature(value)`（钳制 0–2、一位小数、非有限值 → 0.7）；
  `withModelTemperature(params, value)` 与 `withModelReasoning(params, value)`。
- `modelSwitcherLook(options)` 返回：`touch`、`triggerStyle`、
  `triggerInnerStyle`、`triggerContentStyle`、`triggerLabelStyle(size)`、
  `triggerBadgeStyle`、`chevronStyle(open)`、`popupStyle`、`panelStyle`、
  `searchWrapStyle`、`searchIconWrapStyle`、`searchClearWrapStyle`、
  `searchInputStyle`/`searchHoverStyle`/`searchFocusStyle`/
  `searchDisabledStyle`（来自 `inputLook`：sm、起始内边距 30，有查询时结束
  内边距 36）、`listboxStyle`、`listScrollStyle(maxHeight = 240)`、
  `listContentStyle`、`groupStyle`、`groupHeadingStyle`、
  `optionStyle(state)`、`optionHoverStyle(selected, disabled)`、
  `optionFocusVisibleStyle`、`optionContentStyle`、`optionLabelRowStyle`、
  `optionLabelStyle`、`optionBadgeStyle`、`optionDescriptionStyle`、
  `optionTrailingStyle`、`optionContextStyle`、`emptyStyle`、
  `emptyTextStyle`、`paramsStyle`。

## 行为与无障碍

- **受控/非受控**：`value` 为受控；给出 `open` 时面板受控（否则从
  `defaultOpen` 起步）。通过触发器、Escape、外部按压、选择或抽屉关闭时清空
  查询并解绑搜索键盘导航；`disabled` 时不渲染浮层与抽屉。
- **过滤与分组**：面板根据 `models` 与查询响应式重算分组；选项测试 id 取自
  清洗后的 value，过滤不会改变 id。
- **当前项**：`effect` 在打开状态、查询、取值或模型列表变化时重置当前项：
  所选模型仍在过滤结果中则取所选，否则取首个启用匹配；键盘焦点、悬停与高亮
  都跟随该值。
- **搜索框**：使用原始 `nsh/base` `Input` 以持有 `InputRef` 实现程序化聚焦，
  并在聚焦时通过 `keymap` 绑定 Up/Down（`forFocus: true`、IME 组合中忽略）；
  Enter 走 `onSubmit`，组合输入中的回车不会选择。
- **参数区**：滑块与开关由 `params` 受控；每次回调都展开当前 `params` 对象，
  由父组件决定何时应用新值。
- **主题**：触发器、徽章、chevron、浮层/搜索/列表/面板、选中与悬停行、分组
  标题、上下文文本、check、滑块与开关均响应式读取主题 token 并跟随深浅色。

## 实测（900pt 桌面、linux、浅色，列宽 420pt）

- 触发器（md）：420×32 x=20,y=20；标签 14pt/500、行高 21、`#09090bff`；
  neutral 徽章 38×22 x=157,y=25（底 `#09090b0b`、胶囊 9999）；chevron 13×13
  x=412,y=30。sm 触发器高 28。
- 打开浮层（7 个模型）：面板 270×381 x=29,y=67（位于 288pt 浮层内）；搜索框
  270×32 x=29,y=67（聚焦：底 `#ffffffff`、10pt 圆角、边 `#09090bff`、双层
  阴影含 3pt 光环 `#09090b29`）；列表 270×240 x=29,y=107；参数区 270×93
  x=29,y=355，1pt 上边 `#09090b0e`。首组 270×196 x=29,y=107；标题 13pt/500、
  行高 19.5、`#505056ff`。首个选项 270×55 x=29,y=135（底 `#09090b0f`、10pt
  圆角）；标签 14pt/500、行高 21、`#09090bff`；描述 13pt/400、行高 19.5、
  `#505056ff`；上下文等宽 13pt/400、行高 19.5、`#505056ff`；选中 check
  13pt ink；悬停行底 `#09090b0a`。分组名：`Anthropic`、`OpenAI`、`Google`、
  `Open source`。
- 小列表（2 个模型、无搜索）：面板 270×111 x=29,y=111。`showParams={false}`
  且 7 个模型：面板 270×280。
- 交互：搜索 `gem` 仅保留 `Google` 组与 `gemini-3-pro`；输入 `sonnet` 后
  Enter 选中 Sonnet 模型；从所选 Sonnet 连按三次 Down 跳过禁用的
  `GPT-5 mini` 抵达 Gemini；参数开关切至 `0.7/false`，滑块向右拖 60pt 得到
  `1.1/false`；Escape 关闭。
- 中文（`locale="zh-CN"`）：搜索标签「搜索模型...」、无匹配文案「无匹配模型」、
  参数标签「温度 / 深度思考」；英文 locale 的空列表显示 `No models available`。
- 移动端抽屉（390×800、`mobileSheet`、4 个模型）：触发器 358×32 x=16,y=16；
  抽屉面板 356×341 x=17,y=442；无搜索（≤5 个模型）；点击 `GPT-5.6` 日志为
  `mobile gpt-5-6 · temp 0.7 · reasoning false`；重新打开切换开关后日志为
  `reasoning true`；Escape 关闭抽屉。
- 深色：选中行底 `#ffffff1a`；分组标题与上下文文本 `#b4b4baff`；搜索底
  `#121213ff`、聚焦边 `#fafafaff`、3pt 光环 `#fafafa38`；触发标签
  `#fafafaff`。

## 与 Tone 的差异

- **表面与触发器**：浮层使用 Tone 纸面 popover（1pt `tone-border`、10pt
  圆角、`shadowPopover`、8pt 内边距/间距、288pt 且上限为窗口宽 -16pt），
  而非玻璃浮层 16pt 圆角 + `p-2`；触发器用 `nsh/base` `Button` +
  `buttonLook("secondary")`，以便基础 Popover/抽屉触发器暴露 `expanded` 与
  `hasPopup` 状态（Tone 直接写在 `ToneButton` 上）。
- **搜索框**：由 `nsh/base` `Input` 配合 `inputLook`、12pt 前置图标与 24pt
  清空按钮构成，而非 `ToneInput`，因为需要可聚焦 ref 与聚焦时的 keymap 绑定。
  它是带标签的 textbox——NSH `Input` 自持角色且不暴露 `aria-expanded`、
  `aria-controls`、`aria-activedescendant`——因此搜索框不是带虚拟
  active-descendant 的 combobox。
- **键盘导航**：基于真实可聚焦选项的焦点移动，而非容器上的虚拟
  `activeIndex`；搜索框聚焦时通过 `keymap` 绑定 Down/Up 进出列表，搜索框
  Enter 经 `onSubmit` 选择当前/首个匹配项（IME 安全），选项原生处理
  Down/Up/Home/End，Escape 由浮层/选项处理器关闭。搜索框聚焦时 Home/End
  仍归文本光标（Tone 的面板处理器会拦截它们）。
- **图标与动效**：`chevron-down`（13pt）、`search`（12pt）、`check`（13pt）
  与 `x`（14pt）来自内置子集；chevron 用 160ms transform 过渡旋转而非
  Motion 弹簧，触发标签切换无交叉淡入，浮层进出场为透明度 + `scale(0.96)`。
- **抽屉判定**：`mobileSheet` 在所有平台按 `windowSize().width < 768`（与
  Tone media query 相同的 `md` 断点）切换为底部 `ToneSheet`；未新增
  `forceMobileSheet`。
- **属性与导出**：保留 Tone 既有 props；NSH 新增 `accessibilityLabel`、
  `class`、`className`、`contentClassName`、`style`、`testID`；不透传 HTML
  `data-*`，无 `key` 属性。导出别名 `ModelSwitcher`、`ModelSwitcherProps`、
  `ModelSwitcherOption`、`ModelSwitcherParams`。`ToneModelOption` 与
  `ToneModelParams` 现与 `TonePromptComposer` 共享。
