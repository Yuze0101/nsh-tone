---
title: Carousel 轮播画廊
description: ToneCarousel — Tone UI 轮播画廊，基于 nsh/base Carousel 全家族 + looks/carousel.ts：声明式 slides、subtle/surface/plain 幻灯片框、raised 圆形箭头（28/32pt）、点状分页与滑动墨色药丸指示器、水平/垂直、looping、受控 index、onChange/onIndexChange、原生滑动/滚轮/键盘、autoPlay（悬停/聚焦/拖动暂停）。
order: 34
group: core
---

# Carousel 轮播画廊

`ToneCarousel` 包装 `nsh/base` 的 `Carousel`、`CarouselContent`、`CarouselItem`、
`CarouselPrevious`、`CarouselNext`、`CarouselPagination` 与 `CarouselPaginationItem`，
外观来自 `looks/carousel.ts` 的 `carouselLook`：

- **声明式幻灯片**：`slides` 按顺序声明 `{ id?, label?, accessibilityLabel?, content, testID? }`；
  每张幻灯片渲染为带框的 Tone 卡片（默认 `subtle`：`tone-bg-subtle` + 1px `tone-border` +
  10pt 圆角 + 16pt 内边距），读屏组名为 `<n> of <count>: <label>`（可用
  `accessibilityLabel` 覆盖），分页项名取 `label` 或 `Slide <n>`。
- **原生行为**：滑动、触摸板/滚轮、逐页吸附、循环、方向键（水平 Left/Right、垂直 Up/Down）、
  Home/End、焦点在轮播内时的键盘导航、边界时箭头禁用与焦点移交全部由基座 `Carousel` 负责。
- **方向与循环**：`orientation="horizontal"`（默认）或 `"vertical"`；`looping` 默认 false，
  开启后首尾无缝环绕且箭头永不禁用。方向与 `looping` 在创建时固定（同基座）。
- **受控/非受控索引**：`index` / `defaultIndex`（默认 0）；用户滑动、按箭头、点分页点或按键
  时触发 `onChange({ index })` 与 Tone 风格 `onIndexChange(index)`（两者都调用）；受控时由
  父级更新 `index`。
- **箭头控件**：默认显示，`controls={false}` 隐藏。圆形 raised 按钮：`tone-bg-surface` +
  1px `tone-border-strong` + `shadowXs`、悬停 `tone-bg-hover` + `tone-border-hover`、按压
  `tone-bg-active` + scale 0.96、焦点外再加双环 `focusRing`、禁用 45%。尺寸为指针 28pt /
  触摸 32pt，图标 14 / 16pt（水平 `chevron-right`，上一张旋转 180°；垂直 `chevron-down`）。
  读屏名默认 "Previous slide" / "Next slide"（`previousLabel`/`nextLabel` 可改）。
- **分页点**：默认显示，`pagination={false}` 隐藏。每项 6pt 圆点（`tone-border-strong`），
  命中区指针 20pt / 触摸 28pt，悬停 `tone-bg-hover`、焦点 `focusRing`；选中项上覆盖 12×6pt
  `tone-ink` 药丸指示器，切换时由基座原生滑动。分页组读屏名默认 "Choose a slide"
  （`paginationLabel` 可改），每项 `selected` 跟随当前页。
- **自动播放**：`autoPlay` 默认 false；`autoPlayInterval` 默认 4000ms（最小 300ms），到点
  前进一页并在末尾回卷到 0；悬停、聚焦或拖动时暂停，离开后重新计时；卸载清理计时器。
  推荐配合 `looping` 使用。
- **尺寸与样式**：`height` 控制视口高度（默认 180pt，横向与纵向均适用）；`slideVariant`
  可选 `subtle` / `surface` / `plain`；`style` 追加根样式，`slideStyle` 合并到每张幻灯片框；
  `class` 追加根类名。

## 用法

```tsx
import { signal } from "nsh";
import { ToneCarousel, type ToneCarouselSlide } from "nsh-tone";

const current = signal(0);
const slides: ToneCarouselSlide[] = [
  { id: "design", label: "Design tokens", content: <Text>362 classified tokens</Text> },
  { id: "theme", label: "Theme pipeline", content: <Text>Light and dark canvases</Text> },
  { id: "gallery", label: "Gallery shell", content: <Text>Native NSH components</Text> },
];

<ToneCarousel
  accessibilityLabel="Tone features"
  slides={slides}
  index={current()}
  onChange={({ index }) => current.set(index)}
  looping
  height={180}
/>

<ToneCarousel
  slides={slides}
  orientation="vertical"
  height={150}
  pagination={false}
/>

<ToneCarousel slides={slides} autoPlay autoPlayInterval={4000} looping controls={false} />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `slides` | `ReadonlyArray<ToneCarouselSlide>` | 必填 | 按顺序的幻灯片 |
| `index` / `defaultIndex` | `number` | — / `0` | 受控当前页 / 非受控初始页（0 起） |
| `onChange` | `(event: { index: number }) => void` | — | 用户切换页面 |
| `onIndexChange` | `(index: number) => void` | — | Tone 风格回调，两者都调用 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 滚动方向与方向键轴（创建时固定） |
| `looping` | `boolean` | `false` | 首尾循环（创建时固定） |
| `height` | `number` | `180` | 视口高度（pt） |
| `slideVariant` | `Live<"subtle" \| "surface" \| "plain">` | `"subtle"` | 幻灯片框外观 |
| `controls` | `boolean` | `true` | 显示上一张/下一张箭头 |
| `pagination` | `boolean` | `true` | 显示分页点 |
| `autoPlay` | `boolean` | `false` | 自动前进（循环回卷） |
| `autoPlayInterval` | `number` | `4000` | 自动播放间隔 ms（≥300） |
| `accessibilityLabel` | `string \| null` | — | 轮播 region 读屏名 |
| `previousLabel` / `nextLabel` | `string` | `"Previous slide"` / `"Next slide"` | 箭头读屏名 |
| `paginationLabel` | `string` | `"Choose a slide"` | 分页组读屏名 |
| `testID` | `string` | — | 根标识；`-content`、`-prev`、`-next`、`-dots`、`-slide-<i>`、`-slide-<i>-frame`、`-dot-<id|i>`、`-dot-<id>-frame`（幻灯片框） |
| `style` / `slideStyle` / `class` | 样式 / 类名 | — | 根追加样式 / 幻灯片框追加样式 / 根类名 |
| `onDragStart` / `onDragEnd` / `onFocus` / `onBlur` | `() => void` | — | 透传基座轮播事件（自动播放据此暂停） |

`ToneCarouselSlide`: `id?`（分页项 testID 与调试用）、`label?`（短名）、
`accessibilityLabel?`（整页读屏名覆盖）、`content: JSX.Element`、`testID?`（整页 testID 覆盖）。

## 状态与 Token

| 项 | 规则 |
|---|---|
| 幻灯片框 `subtle` | `tone-bg-subtle` + 1px `tone-border`，圆角 10pt，内边距 16pt |
| 幻灯片框 `surface` | `tone-bg-surface` + 1px `tone-border`，圆角 10pt，内边距 16pt |
| 幻灯片框 `plain` | 透明、无边框、无内边距，圆角 10pt |
| 箭头 | 28/32pt 圆形（圆角 = 边长/2），`tone-bg-surface` + 1px `tone-border-strong` + `shadowXs`；悬停 `tone-bg-hover`/`tone-border-hover`；按压 `tone-bg-active` + scale 0.96；焦点叠加 `focusRing`；禁用 45% |
| 分页项 | 指针 20pt / 触摸 28pt 命中区；6pt 圆点 `tone-border-strong`；悬停 `tone-bg-hover`；焦点 `focusRing`；选中页上 12×6pt `tone-ink` 药丸（居中，圆角 3） |
| 轮播焦点 | 根获得键盘焦点时 `focusRing` 外环（圆角 10pt） |

- 浅色 token 实测：subtle 框 `#fafafaff` / 边 `#e8e8ebff`；surface 框 `#ffffffff` / 边
  `#e8e8ebff`；箭头底 `#ffffffff` / 边 `#d4d4d8ff`；禁用箭头 45%；分页项 28×28（触摸）或
  20×20（指针），圆角 14/10。
- 深色 token 实测：subtle 框 `#121213ff` / 边 `#262629ff`；surface 框 `#171719ff` / 边
  `#262629ff`；箭头底 `#171719ff` / 边 `#3f3f44ff`；禁用 45%。

## 无障碍与键盘

- 根为 `region` 角色，名称取 `accessibilityLabel`；每张幻灯片为 `group`，默认名
  `<n> of <count>: <label>`；箭头与分页项均为 `button`，读屏状态含 `disabled` 与
  `selected`（当前页分页项 `selected: true`）；分页组为具名 `group`。
- 焦点进入轮播（根、箭头、分页项或幻灯片内可聚焦元素）后可用方向键切换：水平 Left/Right、
  垂直 Up/Down；Home/End 跳首尾；页面为非循环时在两端停住且对应箭头禁用并交还焦点。
- 触摸屏可左右/上下滑动，桌面可用触摸板/滚轮；每次滑动/滚动停止后通过 `onChange` 报告当前页。
- `autoPlay` 在悬停、聚焦或拖动期间暂停，避免用户操作时页面自行跳转。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（新 `looks/carousel.ts` 只用 token
  与 finishes）。
- 组件测试：`tests/components/carousel.test.tsx`（3 个 NSH 测试）：
  - 浅色触摸：根 `region` / "Featured slides"、子项顺序 4 个 `group:1 of 4: Design` … `4 of 4:
    Tokens` + `button:Previous slide` + `group:Choose a slide` + `button:Next slide`；320×150 视口、
    幻灯片与框填满，subtle 框 `#fafafaff`/`#e8e8ebff`/边 1/圆角 10，标题 x=框+17（1 边框 +
    16 内边距）；触摸箭头 32×32、`prev.x=content.x`、`next` 右对齐、`#ffffffff`/`#d4d4d8ff`/
    圆角 16/有阴影、上一张初始 disabled 且 45%；分页组名、四项 `Design:true` 等、点命中区
    28×28；Next 切到第 2 页触发 `basic:1` 与 `basic` 状态、dot-theme selected、Prev 启用、
    slide1 停在 content.x；Prev 返回 0 且事件 `basic:1|basic:0`、Prev 再禁用；点 Gallery
    → 2、点 Tokens → 3、Next 禁用且 45%、按 Next 抛 `ERR_NSH_TEST_DISABLED`；滑动回 2 再滑到
    3；looping 2→0→2 且箭头始终可用；垂直 260×150 视口、slide1.y=content.y+150、
    slide2 clipped，Next 后 vertical:1 且 slide1 移到 content.y；minimal 隐藏箭头与分页、
    plain 框无背景/边框、滑动仍得 minimal:1；受控 c-ctl 用户 Next 更新父值与 `ctlIndex:1`、
    外部信号 Go 2 后 `ctl:2` 且 dot-c selected、Next 禁用、surface 框 `#ffffffff`；
  - 深色 linux：指针箭头 28×28 圆角 14、分页点 20×20；subtle `#121213ff`/`#262629ff`、
    surface `#171719ff`/`#262629ff`、箭头 `#171719ff`/`#3f3f44ff`/阴影、禁用 45%；Tab 两次
    进入轮播后 Right→1、End→3、Home→0，Left 在首页保持 0；
  - 自动播放（手动时钟、linux）：初始 auto:2，3900ms 不动，4000ms 回卷到 auto:0 并记录事件，
    再 4100ms 到 auto:1；悬停轮播内容 9000ms 保持 auto:1，移到外部后 4100ms 到 auto:2。
- 截图：`docs/screenshots/carousel/light.png`、`dark.png`（760×350；默认第 2 页 Theme
  pipeline，四个分页点中第二项为墨色药丸，左右 raised 箭头）。
- 演示：`gallery/src/demos/carousel.tsx`（独立 Carousel 卡片；4 张 Tone 特性幻灯片、循环、
  状态行）；gallery 测试断言 region / "Tone features"、初始 `Slide 1 / 4 · Design tokens`、
  Next 后 `Slide 2 / 4 · Theme pipeline`、点 Gallery 得 `Slide 4 / 4 · Gallery shell`、
  再 Next 循环回 `Slide 1 / 4 · Design tokens`；gallery 截图高度调整为 1100×3970
  （headless App 测试布局 4340 以完整显示所有卡片）。
