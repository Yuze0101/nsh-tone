---
title: Motion Root 动效根容器
description: ToneMotionRoot — Tone UI 三态动效边界，基于 NSH ToneThemeScope 上下文与动效运行时：结合系统减弱动效解析 full / reduced / instant 档位、无布局包裹、可实时切换的 motion 属性、嵌套覆盖、继承最近 ToneThemeScope、220ms 标准 / 120ms ease-out 减弱 / 0ms linear 瞬时过渡样式，适用于所有读取 useLookAxis().motion 的 look。
order: 63
group: core
---

# Motion Root 动效根容器

`ToneMotionRoot` 是 Tone 的动效边界：为子树统一配置三态动效降级
（`normal` / `reduced` / `instant`），让所有带动效的后代同步降级。Tone
使用 Framer Motion 的 `MotionConfig` 实现（`reducedMotion="always"` 配
0ms 瞬时过渡或 120ms ease-out 减弱过渡，标准档用 `reducedMotion="user"`）。
NSH 没有 Framer Motion；动效已经通过 NSH 响应式 `reduceMotion()` 与
`ToneThemeScope` 的 motion 轴解析。NSH 的 `ToneMotionRoot` 因此用
`resolveMotion()` 把请求档位与系统偏好合并解析，再通过
`ToneThemeScope` 把生效档位重新提供给子树，**不渲染任何视图**——纯上下文
边界，不改变布局。所有读取 `useLookAxis().motion` 的 look（按压过渡、
悬停时长、弹簧淡入）以及所有使用 `useToneMotion()`、
`resolveTransition()`、`toneTransitionStyle()` 的消费方同步降级。

```tsx
import { signal } from "nsh";
import { ToneMotionRoot, type ToneMotionMode } from "nsh-tone";

function AppShell(props: { children: JSX.Element }) {
  const mode = signal<ToneMotionMode>("full");
  return (
    <ToneMotionRoot motion={mode()}>
      {props.children}
    </ToneMotionRoot>
  );
}
```

## API

`ToneMotionRoot`（别名 `MotionRoot`、`ToneMotionRootProps` /
`MotionRootProps`；同时是默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | — | 受解析后动效档位约束的子树；单个或多个子项直接透传（Provider 不增加布局盒） |
| `motion` | `Live<"full" \| "reduced" \| "instant" \| undefined>` | 继承 | NSH 扩展：为该边界请求动效档位；传响应式 getter（如 `motion={mode()}`）可实时更新子树。省略时继承最近 `ToneThemeScope` 的 motion 轴（或全局 `toneThemeConfig().motion`） |

相关动效导出（来自根入口 `nsh-tone`）：

- `ToneMotionMode` — `"full" | "reduced" | "instant"`；`TONE_MOTION_MODES`。
- `resolveMotion(mode)` → `{ mode, requested, reduced, instant, systemReduce }`：
  `full` 在 NSH `reduceMotion()` 为真时收窄为 `reduced`；`reduced` 保持
  减弱；`instant` 保持瞬时（即使系统开启减弱动效）。
- `resolveTransition(mode, spec)` / `toneTransitionStyle(property, mode, spec)`：
  `instant` → `durationMs: 0`、`linear`；`reduced` → `durationMs: 120`、
  `cubic-bezier(0.23, 1, 0.32, 1)`（`out`）；`full` → 采用请求的
  `durationMs`（默认控件 160ms）与缓动或弹簧预设。
- `useToneMotion()` → `{ mode, state, transition, style }`，绑定最近作用
  域；`useLookAxis().motion` 是 look 使用的同一解析器。

## 行为与实测

- **透明边界**：在 `gap: 10` 的行内，三个文本 `Before`（宽 47pt）、
  `Inside`（47pt）、`After`（39pt）的布局为 `x = 20`、`77`
  （`20 + 47 + 10`）、`134`（`77 + 47 + 10`），且 `y = 51` 相同；Provider
  不增加任何宽高。一个根下的多个子项（`plain child`、`second child`）
  按顺序渲染。
- **档位解析**：
  - `motion="reduced"` → `mode=reduced state=reduced reduced=true
    instant=false`；`motion.transition({ durationMs: 200, easing: "out" })`
    被收窄为 `durationMs: 120`、`ease=cubic-bezier(0.23, 1, 0.32, 1)`；
    `motion.style("opacity")` 报告 `transitionDuration: 120`。
  - `motion="full"`（系统未减弱）→ `mode=full state=full reduced=false
    instant=false`；保留请求的 200ms，`motion.style("opacity")` 返回默认
    控件时长 `160`。
  - `motion="instant"` → `mode=instant state=instant reduced=true
    instant=true`；过渡 `durationMs: 0`、`ease=linear`；style 时长 `0`。
- **实时切换**：按下档位按钮会改写边界的 `motion` getter；探针依次 full →
  reduced → instant → full（`requested=...` 读数跟随，时长为 200 → 120 →
  0 → 200，style 为 160 → 120 → 0 → 160）。
- **嵌套**：外层 `motion="reduced"` 边界内的 `motion="full"` 根恢复
  `mode=full`（200ms）；内层 `motion="instant"` 根强制 0ms linear；不传
  `motion` 的根位于 `<ToneThemeScope motion="instant">` 内时继承
  `mode=instant`。
- **系统减弱动效**：NSH `reducedMotion: true` 下，`full` 与继承根解析为
  `mode=reduced state=reduced reduced=true sys=true dur=120 style=120`；
  显式 `motion="instant"` 根仍为 `mode=instant ... sys=true dur=0
  ease=linear style=0`，刻意设置的瞬时切换不受系统偏好覆盖。

## 与 Tone 的差异

- **无 Framer Motion `MotionConfig`**：Tone 切换 `MotionConfig` 过渡
  （`TONE_INSTANT_TRANSITION` 0ms / `TONE_REDUCED_TRANSITION` 120ms
  ease-out）与 `reducedMotion="always" | "user"`。NSH 通过
  `ToneThemeScope` 重新提供解析后的档位；look 通过
  `useLookAxis().motion` 与 `resolveTransition()` / `toneTransitionStyle()`
  消费，而不是 Framer 过渡对象。
- **档位命名**：Tone 的 `normal` 在 NSH Tone 中叫 `full`
  （`ToneMotionMode = "full" | "reduced" | "instant"`），与主题控制器及
  动效 schema 一致。
- **标准档 + 系统减弱**：Tone 的 `normal` 路径保留组件正常时长，由 Framer
  的 `reducedMotion="user"` 抑制位移/布局动效。NSH 在 `reduceMotion()`
  为真时把 `full` 收窄为 `reduced` 档（`mode=reduced`、120ms ease-out），
  所有 `resolveTransition()` 消费方都拿到平静档位；`instant` 始终以 0ms
  胜出。
- **可选本地 `motion` 属性**：Tone 只读全局动效模式（`data-tone-motion` +
  系统偏好），`ToneMotionRoot` 只接收 `children`。NSH 组件额外接受
  Live `motion` 属性，让边界可以设置本地档位；省略时保持 Tone 的继承
  行为（最近 `ToneThemeScope` / 全局配置）。
- **无 DOM 节点**：Tone 只渲染（非 DOM 的）`MotionConfig` Provider；NSH
  同样不渲染视图、不设置 `data-tone-motion` 属性——档位存放于 TSX 上下
  文，嵌套 `ToneThemeScope` 值对后代直接可见。
- **原生关键帧动画**：NSH 的 `animate-spin`、`animate-ping`、
  `animate-pulse` 等类自身遵守 `reduceMotion()`（通过 `reduceMotion()`
  检查或 `motion-reduce:*`）；该边界管理 Tone 动效运行时（`axis.motion`、
  `useToneMotion`、`resolveTransition`），不改写原生关键帧类。
