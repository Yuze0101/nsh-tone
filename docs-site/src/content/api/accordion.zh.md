---
title: Accordion 手风琴
description: ToneAccordion — Tone UI 手风琴在 nsh/base Accordion/AccordionItem/AccordionHeader/AccordionTrigger/AccordionPanel 上的实现：旋转箭头、弹簧面板、声明式 items、单开/多开、受控/非受控值、禁用行、可折叠开关与无障碍语义。
order: 16
group: core
---

# Accordion 手风琴

`ToneAccordion` 把 `nsh/base` `Accordion` / `AccordionItem` / `AccordionHeader` /
`AccordionTrigger` / `AccordionPanel`（触发器带 `aria-expanded`、面板为 `role="region"` 且在收起时
对读屏隐藏、Roving 焦点与键盘激活）包装为声明式手风琴栈：

- **触发器行**：`disclosureTriggerLook` —— 指针环境最小 36pt / 触摸 44pt、左右内边距 8pt、圆角
  `radii.sm` 6pt、悬停 `tone-bg-hover`、按压 `tone-bg-active`、焦点可见环、禁用 45% 透明、展开
  时底色透明。标题使用 `disclosureLabelStyle`（`text.sm`、500、`tone-ink`、`flexGrow: 1`）；可选
  16pt 前置 `ToneIcon` 与 12pt `tone-ink-muted` 尾部 `hint`。
- **箭头**：`disclosureChevronStyle` 16pt 容器，展开时 `rotate(180deg)`（200ms transform 过渡，
  `chevron-down` 16pt 图标，`tone-ink-muted`，禁用时 `tone-ink-disabled`）。
- **面板**：由 `AccordionPanel` 渲染，支持 `reveal`（原生弹簧高度动画，reduced-motion 即时，默认
  开启）与 `disclosurePanelStyle`（左右 8pt、上 4pt、下 12pt、`gap: 6`）。
- **值模型**：默认单开（打开一项会关闭另一项）；`multiple` 允许同时展开多项；`collapsible`
  （默认 true）允许再次按压收起当前项，`collapsible={false}` 在单开模式下至少保留一项展开。

## 用法

```tsx
import { Text } from "nsh";
import { ToneAccordion } from "nsh-tone";

<ToneAccordion
  defaultValue={["tokens"]}
  accessibilityLabel="Accordion sections"
  items={[
    {
      id: "tokens",
      title: "Design tokens",
      content: <Text>362 tokens classified in theme/schema.</Text>,
    },
    {
      id: "motion",
      title: "Motion physics",
      content: <Text>Snappy · tactile · fluid · gentle springs.</Text>,
    },
    { id: "locked", title: "Locked section", disabled: true, content: <Text>hidden</Text> },
  ]}
/>

<ToneAccordion
  multiple
  defaultValue={["one", "two"]}
  items={[
    { id: "one", title: "First layer", content: <Text>One body</Text> },
    { id: "two", title: "Second layer", content: <Text>Two body</Text> },
  ]}
/>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneAccordionItem>` | 必填 | `{ id, title, content, hint?, icon?, disabled? }` |
| `value` | `string[]` | — | 受控展开项 id |
| `defaultValue` | `string[]` | `[]` | 非受控初始展开项 id |
| `multiple` | `boolean` | `false` | 允许同时展开多项 |
| `disabled` | `boolean` | `false` | 禁用所有行（变暗且拒绝按压） |
| `collapsible` | `boolean` | `true` | 单开模式下允许再次按压收起当前项 |
| `reveal` | `boolean` | `true` | 面板弹簧高度动画 |
| `keepMounted` | `boolean` | `false` | 收起时保留面板内容挂载但隐藏 |
| `onChange` | `(e: { value: string[] }) => void` | — | NSH 风格变化事件（下一组 id） |
| `onValueChange` | `(value: string[]) => void` | — | 便捷回调（下一组 id） |
| `accessibilityLabel` | `string` | — | 手风琴分组读屏名称 |
| `testID` | `string` | — | 根标识；条目 `${testID}-item-${id}`、触发器 `${testID}-trigger-${id}`、箭头 `${testID}-chevron-${id}`、面板 `${testID}-panel-${id}` |
| `style` / `class` | 样式 / 类名 | — | 追加到根栈样式 / 类名 |
| `itemStyle` | `ViewStyle` | — | 每个 `AccordionItem` 追加样式 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 根栈 | 纵向；`style` 在 JSX 内求值，主题切换即时生效 |
| 触发器 | `minHeight` 指针 36pt / 触摸 44pt、`paddingHorizontal: 8`、`radii.sm` 6、默认透明底 |
| 触发器状态 | 悬停 `tone-bg-hover`、按压 `tone-bg-active`、焦点可见环、禁用 `opacity 0.45` |
| 标题 / hint / 图标 | 标题 `text.sm` 500 `tone-ink`；hint 12pt `tone-ink-muted`；图标 16pt `tone-ink-muted`（禁用 `tone-ink-disabled`） |
| 箭头 | 16×16、`tone-ink-muted`（禁用 `tone-ink-disabled`）、展开旋转 180°（200ms） |
| 面板内容 | `paddingHorizontal: 8`、`paddingTop: 4`、`paddingBottom: 12`、`gap: 6` |

- 条目列表、箭头旋转与 `open` 判定均在响应式 children 闭包内求值，展开/收起与主题切换即时刷新。

## 无障碍

- 每个触发器为 button 并报告 `expanded`；禁用行报告 `disabled` 且拒绝按压（测试抛
  `ERR_NSH_TEST_DISABLED`）。
- 面板为 `region`，读屏名称取条目标题；收起时由基座 Accordion 对读屏隐藏。
- 方向键在触发器间移动焦点，Space/Return 切换当前项（基座行为）；根 `disabled` 阻断全部条目。
- reduced-motion 下面板揭示与箭头过渡瞬时完成。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/accordion.test.tsx`（3 个 NSH 测试，桌面 `platform: "linux"`）：
  - 单开：tokens 默认展开且正文可见、motion 收起、Locked 禁用；触发器圆角 `[6,6,6,6]`、高度
    ≥ 36pt、标题 `#09090bff` 500；点击 motion 后打开其正文、关闭 tokens 正文、`expanded` 翻转并
    记录 `Log: motion` / `Changed: motion`；再次点击 motion 收起并记录空；点击禁用行抛
    `ERR_NSH_TEST_DISABLED`；
  - 多开 + 不可折叠：依次打开两项后均保持 `expanded`；`collapsible={false}` 的条目按压后仍展开；
  - 受控 + 根禁用 + 主题切换：点击 Controlled B 切换面板并记录 `Log: ctrl second`；根禁用触发器
    报告 disabled、透明度 45%、拒绝按压；标题颜色切换 `#09090bff` → `#fafafaff`。
- 截图：`docs/screenshots/accordion/light.png`、`dark.png`（760×500；单开与多开栈、展开与禁用行）。
- 演示：`gallery/src/demos/accordion.tsx`（Disclosure 区段）。
