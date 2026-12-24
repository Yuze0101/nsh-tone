---
title: Sound Provider 微声效反馈
description: ToneSoundProvider — Tone UI 微声效反馈层，基于 NSH Sound：内存合成六种语义音效（click/toggle/open/close/success/error）WAV，零二进制资源；统一 toneSound 控制器负责预加载、惰性加载排队、静音、主音量/单次音量与速率钳制、失败隔离与卸载释放。
order: 35
group: core
---

# Sound Provider 微声效反馈

`ToneSoundProvider` 是基于 NSH `Sound` 的**无界面**根提供者：它不增加任何布局节点
（用透明 context provider 透传 `children`），负责配置共享控制器 `toneSound`。六个语义音效在
运行时合成为极小的 **22.05 kHz / 16-bit / 单声道 WAV** 字节，经 `Sound.load` 解码进内存，
因此无需随库打包任何二进制音频资源，也不使用颜色字面量或新增 look。

- **六种语义音效**（`TONE_SOUND_NAMES`）：`click`（48ms 高频短促轻点）、`toggle`（58ms 上行
  两音，切换反馈）、`open`（92ms 上行滑音）、`close`（92ms 下行滑音）、`success`（290ms 三音
  上行 C5–E5–G5）、`error`（249ms 低频双脉冲，中间 24ms 静音）。每段带 3ms 起音与指数衰减，
  峰值增益 0.18–0.24，听感克制；全部远低于 NSH `Sound` 的 5 秒 / 8MB（编码）/ 16MB（解码）/
  64 个音效配额。
- **统一的 `toneSound` 控制器**：`play(name, { volume?, rate? })`、`stop(name?)`、
  `preload()`、`setEnabled`/`enabled()`、`setVolume`/`volume()`、`ready()`、`unavailable()`、
  `loadedCount()`、`error()`、`dispose()`。其中读取方法（`enabled`/`volume`/`ready`/
  `unavailable`/`loadedCount`/`error`）都是响应式信号访问器，可直接在 TSX 中读取，主题/状态
  变化会实时刷新。
- **预加载与惰性加载**：`preload` 默认 true，挂载后调用 `Sound.available()` 再并行加载全部六种；
  若 `preload={false}`，首次 `play(name)` 会启动解码并在完成后自动按当时选项播放一次（同步返回
  false 表示“已排队”，`true` 表示“已解码并立即播放”）。
- **音量与速率**：主音量默认 1，`setVolume` / `volume` prop 钳制到 0–1（非有限值忽略）；单次
  `play` 的 `volume` 默认 1、钳制到 0–1 并与主音量相乘（保留 3 位小数），`rate` 默认 1、钳制到
  0.5–2。主音量或单次有效音量为 0 时不调用 `Sound.play`。`onPlay` 收到的是**生效后**的
  `{ name, volume, rate }`。
- **失败与平台降级**：`Sound.available()` 返回 false 时标记 `unavailable()`，不加载、不播放、
  `ready()` 仍置 true 并使 `onReady` 触发一次；某个来源加载/解码失败（如无效字节 `code:
  "decode"`、网络或权限错误）时记录到 `error()` 并调用 `onError`，该音效记入失败集，本次
  provider 生命周期内不再重试或重复报错，其余音效照常可用。所有错误都不会抛进 UI 事件处理。
  `Sound.play` 的越界输入已在调用前钳制，不会触发 `RangeError`。
- **释放**：provider 卸载时对每个已解码音效调用 `Sound.dispose()`（NSH 记录 `unload`），重置
  加载/错误/就绪状态并把 `enabled` 恢复 true、`volume` 恢复 1。`toneSound.dispose()` 提供同样的
  音效释放（保留当前开关与音量配置，可随后重新 `preload()` 重试此前失败的音效）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneButton, ToneSoundProvider, toneSound } from "nsh-tone";

const enabled = signal(true);
const volume = signal(0.7);

// 应用根部挂载一次（不占布局）
<ToneSoundProvider
  enabled={enabled()}
  volume={volume()}
  onPlay={(e) => console.log(e.name, e.volume, e.rate)}
  onError={(e) => console.warn(e.name, e.code)}
  onReady={() => console.log("six tones loaded")}
/>

<ToneButton label="Save" onPress={() => toneSound.play("click")} />
<ToneButton label="Save changes" onPress={() => toneSound.play("success", { rate: 1.1 })} />
<ToneButton label="Mute" onPress={() => enabled.set(false)} />
```

自定义音频来源（资源路径、`file:`/`data:`/`https:` URL 或编码字节；远程 URL 在受限应用还需
`network` 授权）：

```tsx
<ToneSoundProvider
  preload={false}
  sounds={{ success: "assets/custom-success.wav", click: new Uint8Array([...]) }}
/>
```

> 关闭 `enabled` 会停止所有已解码音效；一个应用/运行时挂载一个根 `ToneSoundProvider`
> （多实例会共享同一控制器，内层覆盖来源与回调）。NSH 应用在 `nsh.json`
> 声明了 `capabilities` 时需要 `"audio": true`；没有 `capabilities` 的独立应用不受限。播放
> 仍受系统静音/音量控制，设备静音时 `Sound.play` 是静默而非错误。

## Props（ToneSoundProvider）

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | — | 应用内容；provider 自身不渲染布局 |
| `enabled` | `Live<boolean \| undefined>` | — | 响应式总开关；提供时随变化调用 `setEnabled`（省略则交给 `toneSound.setEnabled`） |
| `volume` | `Live<number \| undefined>` | — | 响应式主音量 0–1；提供时随变化调用 `setVolume`（省略则交给 `toneSound.setVolume`） |
| `sounds` | `Partial<Record<ToneSoundName, string \| Uint8Array>>` | — | 按名称覆盖内置合成音效 |
| `preload` | `boolean` | `true` | 挂载时预加载全部六种；`false` 时首次播放惰性加载 |
| `onPlay` | `(event: ToneSoundPlayEvent) => void` | — | 音效成功开始播放；事件为 `{ name, volume, rate }`（生效值） |
| `onError` | `(error: ToneSoundError) => void` | — | 加载或播放失败；同时写入 `toneSound.error()` |
| `onReady` | `() => void` | — | 本轮预加载完成（含部分/全部失败或平台不可用），每代 provider 最多一次 |

## API（toneSound / useToneSound）

`useToneSound()` 返回同一 `toneSound` 控制器，便于在组件中读取响应式状态。

| 成员 | 类型 | 说明 |
|---|---|---|
| `play(name, options?)` | `(name: ToneSoundName, options?: ToneSoundPlayOptions) => boolean` | 已解码时立即播放并返回 true；未加载时启动加载，完成后若仍开启则按当时选项自动播放一次并返回 false；禁用、不可用、失败、非法名称或有效音量为 0 返回 false |
| `stop(name?)` | `(name?: ToneSoundName) => void` | 停止指定音效或全部已解码音效（调用 `Sound.stop`） |
| `preload()` | `() => Promise<void>` | 检查可用性并加载尚未加载/未失败的音效；`ready()` 置 true 后触发 `onReady` |
| `setEnabled(v)` / `enabled()` | `(v: boolean) => void` / `() => boolean` | 总开关；关闭时停止全部已加载音效并清空播放 |
| `setVolume(v)` / `volume()` | `(v: number) => void` / `() => number` | 主音量 0–1（钳制；非有限值忽略） |
| `ready()` | `() => boolean` | 最近一次 `preload()` 是否完成（含失败/不可用） |
| `unavailable()` | `() => boolean` | 平台是否报告无法播放声音 |
| `loadedCount()` | `() => number` | 当前内存中已解码的内置音效数量（0–6） |
| `error()` | `() => ToneSoundError \| null` | 最近一次加载/播放错误；成功清理/释放后为 null |
| `dispose()` | `() => void` | 停止并释放全部已解码音效，清空加载/失败/错误状态与 `ready`（保留开关/音量/来源配置） |

`ToneSoundPlayOptions`: `volume?: number`（默认 1，钳制 0–1）、`rate?: number`（默认 1，钳制
0.5–2）。`ToneSoundError`: `name?`（失败音效名）、`code`（NSH 错误码，如 `ERR_ACCESS_DENIED`、
`ERR_NSH_QUOTA_EXCEEDED`、`ERR_FEATURE_UNAVAILABLE_ON_PLATFORM`、`"decode"`、`"network"`、
`"not-supported"`，未知为 `"unknown"`）、`message`。`ToneSoundSource = string | Uint8Array`。

## 状态、合成与资源

| 项 | 规则 |
|---|---|
| 合成格式 | 22.05 kHz、单声道、PCM 16-bit WAV，44 字节头 + 采样；4KB 以内 / 个 |
| `click` | 48ms，1175→1046 Hz，增益 0.22，衰减 32 |
| `toggle` | 58ms，698→932 Hz，增益 0.20，衰减 26 |
| `open` | 92ms，523→784 Hz，增益 0.18，衰减 14 |
| `close` | 92ms，784→523 Hz，增益 0.18，衰减 16 |
| `success` | 3 段共 290ms：523/659/784 Hz（70/70/150ms），增益 0.20/0.20/0.22 |
| `error` | 95ms 233→220 Hz + 24ms 静音 + 130ms 196→175 Hz，增益 0.24 |
| 解码来源 | 默认内置字节 `Uint8Array`（NSH 记为不同的 `data:audio/wav;nsh-key=…` 源）；`string` 资源路径/URL 原样交给 `Sound.load` |
| 颜色/样式 | 组件无界面、无样式、无颜色字面量；gallery 演示只使用现有 Tone 组件与 token |
| 资源配额 | 六种合计约 18KB，远低于 NSH 单源 8MB / 5 秒与全局 64 音效 / 16MB 解码配额 |

## 无障碍与音频策略

- Provider 不产生无障碍节点；`onPlay`/`onError` 回调不阻塞交互。请保留所有视觉与读屏反馈，
  声音只作增强，绝不作为唯一状态提示。
- 默认开启并有独立总开关：应用应把 `enabled` 接到用户偏好（或提供静音入口），并可在页面隐藏
  或用户要求减少干扰时关闭；`ToneSoundProvider` 的 `enabled`/`volume` 接受响应式信号实时生效。
- 音量默认克制且可调到 0（0 时不触发 `Sound.play`），不会绕过系统静音；`Sound.available()`
  为 false 的终端不会报错或阻塞 UI。
- 自定义远程来源在受限 NSH 应用中需要 `network` 授权；音频能力总体需要 `"capabilities":
  {"audio": true}`（未声明 `capabilities` 的应用默认全量权限）。

## 审计与验证

- 组件测试：`tests/components/sound.test.tsx`（3 个 NSH 测试，通过 `app.audio()` 检查真实
  `Sound` 调用）：
  - 预加载与主流程（light，800×640）：挂载后状态 `ready:true:loaded:6:...`、`onReady` 一次；
    6 次 `load` 调用的 `data:audio/wav` 源互不相同，无 `play`、无错误；依次点击 `click`/
    `toggle`/`open`/`close`/`success`/`error` 产生 6 次 `play` 且 `volume=1`、`rate=1`，播放源
    与已加载源集合一致，`onPlay` 事件逐项记录；单次 `{ volume: 0.5, rate: 1.5 }` → 0.5/1.5；
    `{ volume: 4, rate: 9 }` → 1/2；`{ volume: 0.25, rate: 0.1 }` → 0.25/0.5；`{ volume: -1 }`
    与非法名称返回 false 且不产生音频调用；主音量 0.5 时 click → 0.5/1、mid → 0.25/1.5；
    provider `volume=2` 响应式钳制到 1、`-1` 钳制到 0（主音量 0 时 play 返回 false 且无
    音频调用）；关闭开关停止全部 6 个已解码音效（6 次 `stop`）、播放返回 false 无音频，重新
    开启恢复；`stop("click")` 精确停止 click 源，`stop()` 停止全部 6 个源；卸载 provider 触发
    6 次 `unload`，状态复位为 `ready:false:loaded:0:...enabled:true:volume:1`。
  - 惰性加载（`entries/sound-lazy.tsx`，`preload={false}`）：挂载后无任何音频调用；首次播放
    `success` 同步返回 false，随后 1 次 `load` + 1 次 `play`（1/1），第二次返回 true 仅新增
    `play`；未加载时携带 `{ volume: 0.4, rate: 1.25 }` 的 `toggle` 返回 false，解码完成后按
    0.4/1.25 播放一次，再次播放返回 true 并复用；`click` 同样惰性加载后播放；`onReady` 始终
    未触发；卸载时对 3 个已解码音效发出 3 次 `unload`。
  - 失败隔离（`entries/sound-error.tsx`，`sounds={{ click: 无效字节 }}`）：预加载完成仍置
    `ready:true`、`loaded:5`、`onReady` 一次、`unavailable:false`，`error()` 与 `onError` 均为
    `click:decode` 且含非空消息；无 `play` 调用；播放失败的 click 返回 false，不重试、不新增
    音频调用或重复错误；其余 `success` 仍以 1/1 正常播放，错误保持为 `click:decode`。
- 守卫：组件无颜色字面量与 look 文件，`node --test tests/look-guard.test.ts` 通过；
  `node scripts/tone.mjs audit` 对新增文件 0 违规（gallery demo 使用 ≥12pt 字号与 token）。
- 截图：`docs/screenshots/sound/light.png`、`dark.png`（760×240；`ToneSoundProvider` 标题、
  六个带图标的音效按钮、`Sound feedback` 开关、`Master volume` 滑杆、`Loaded 6 / 6 · Master
  70% · On` 与 `Ready` 状态行）。
- 演示：`gallery/src/demos/sound.tsx`（独立 `Sound 微声效` 卡片，与 Carousel 同排）；gallery
  测试断言区块标题、`Loaded 6 / 6 · Master 70% · On`、按 Click → `Played: click`、按 Success
  → `Played: success`、关闭开关 → `Muted` 再开启恢复 `On`；gallery 截图仍为 1100×3970
  （headless App 布局 4340），演示卡片与 Carousel 并排不增加总高度。
