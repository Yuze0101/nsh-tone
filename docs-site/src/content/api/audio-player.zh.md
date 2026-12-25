---
title: Audio Player 音频波形播放器
description: ToneAudioPlayer — Tone UI 的音频波形播放器（bucket C：View/Text + NSH AudioPlayer + 本地 Canvas 字形 + PanResponder）：`.tone-card` 表面分 sm（紧凑 32pt 播放行 + 已播时间）与 md（标题/副标题/时间头栏 + 36pt 行）；圆形 primary/accent 播放钮（浮雕阴影、0.95 按压）、药丸条波形拖动条（已播 ink/accent、未播悬停 faint、播放中当前条脉冲）、按压/拖动与键盘（5s/10s、Home/End、空格）定位、倍速循环（1×/1.25×/1.5×/2×）、md 静音开关与 alert 错误行；`src` 经 NSH AudioPlayer 流式播放或走确定性 100ms 预览时钟，中英文案、RTL 镜像、深浅色 token。
order: 101
group: core
---

# Audio Player 音频波形播放器

`ToneAudioPlayer` 是 Tone 面向语音备忘、播客与 TTS 占位的音频波形播放器，
在 NSH 上由 **View/Text + 本地 Canvas 字形 + `ToneIcon`（pause）+ NSH
`AudioPlayer` + `PanResponder`** 组合（bucket C）。

**表面**：`.tone-card` 卡片 —— `tone-bg-card` 填充、1pt `tone-border`、16pt
连续圆角（`radius.lg`）与 `shadowCard`。`md`（默认）内边距 16pt、间距 12pt；
`sm` 左右 12pt、上下 10pt、无间距。根为全宽纵向列。

**头栏**（仅 `md`，且设置了 `title` 或 `subtitle` 时）：基线对齐的横排，起始侧
为标题/副标题栈，末端为等宽数字时间读数，间距 12pt。标题 14pt（`caption`）/
500 `tone-ink`、单行截断；副标题 13pt（`sm`）/ 400 `tone-text-muted`、单行
截断；时间 `mm:ss / mm:ss`，13pt muted 等宽数字、不收缩。字符串以样式化
`Text` 渲染；JSX 原样渲染在 `min-width: 0` 包装内。

**播放行**（12pt 间距、垂直居中）：

- **播放钮**：圆形药丸，36pt（`md`）或 32pt（`sm`）；primary 用
  `tone-primary` 填充 + `bevelPrimary`，accent 用 `tone-accent-solid` 填充 +
  `bevelSolid`；悬停 `tone-primary-hover` / `tone-accent-solid-hover`，按压
  0.95 并换 `bevelPressed`，双层焦点环。字形 15pt（`md`）/ 13pt（`sm`）、
  1.5pt 绝对线宽：播放为本地 Canvas 三角形（右移 0.5pt），暂停复用内置
  `pause`，着色 `tone-text-on-primary` / `tone-text-on-accent`。触屏平台以
  hit slop 扩到 44pt。无障碍标签在「开始播放」/「暂停播放」（或 "Play audio"
  / "Pause audio"）间切换。
- **波形轨道**：可伸缩横排，高 36pt（`md`）/ 28pt（`sm`），左右 4pt 内边距、
  6pt 圆角、条间距 3pt（`md`）/ 2pt（`sm`）。条按 `peaks`（默认 32 个振幅）
  等分，每条为药丸（最小宽 2pt / 1.5pt、高 100%），按 `scaleY(振幅)` 缩放
  （`transform-origin: center`），振幅夹取到 `[0.16, 1]`。已播条（条中心位于
  或早于进度）为 `tone-ink`（accent 色调为 `tone-accent`）；未播条为
  `tone-border-strong`，指针悬停轨道时转 `tone-text-faint`。播放头所在条在
  完整动效播放时振幅 +0.14（上限 1）；减弱/瞬时动效去掉增强。波形条对辅助
  技术隐藏。
- **紧凑时间**（仅 `sm`）：轨道后显示已播 `mm:ss`，12pt muted 等宽数字。
- **控制簇**（间距 4pt、不收缩）：
  - **播放倍速**（`playbackRates` 多于一项时）：高 28pt、最小宽 44pt、6pt
    圆角，显示 `<倍速>×`，12pt/500 `tone-text-secondary`（悬停转 `tone-ink`
    且底色 `tone-bg-hover`，按压缩放 0.98，焦点环）。每次按压循环到下一档并
    回绕。标签「切换播放倍速」/"Cycle playback speed"。
  - **静音**（仅 `md`，`showMute` 默认 true）：28×28pt、6pt 圆角，15pt 本地
    音量字形（喇叭锥体 + 两道声波，静音时为叉）着色 `tone-text-muted`，悬停
    转 `tone-ink` 且底色 `tone-bg-hover`（按压缩放 0.95，焦点环）。标签
    「静音」/"Unmute" 与「取消静音」/"Mute"。
- **错误**：播放或加载失败时，在行下 6pt 处显示 `role="alert"` 行，13pt
  `tone-danger-ink`，文案「音频加载或播放失败，请稍后重试」/ "Audio playback
  failed. Please try again."

```tsx
import { signal } from "nsh";
import { ToneAudioPlayer } from "nsh-tone";

function MemoPlayer() {
  const playing = signal(false);
  return (
    <ToneAudioPlayer
      title="Voice memo"
      subtitle="Recorded yesterday"
      duration={94}
      onPlayChange={playing.set}
      onSeek={(seconds) => console.log("seek", seconds)}
    />
  );
}
```

## API — ToneAudioPlayer

`ToneAudioPlayer`（默认导出；别名 `AudioPlayer`，props 类型
`ToneAudioPlayerProps` / `AudioPlayerProps`；尺寸类型 `ToneAudioPlayerSize` /
`AudioPlayerSize`，色调类型 `ToneAudioPlayerTone` / `AudioPlayerTone`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `src` | `string \| (() => string \| undefined)` | — | 音频源 URL/路径；省略时运行确定性预览时钟 |
| `title` | `string \| JSX.Element` | — | `md` 模式的曲目标题 |
| `subtitle` | `string \| JSX.Element` | — | `md` 模式的次级元数据 |
| `duration` | `number` | `94` | 无 `src` 或元数据加载前的时长（秒） |
| `peaks` | `readonly number[]` | 32 条 | 归一化波形振幅 `[0.12, 1]` |
| `playbackRates` | `readonly number[]` | `[1, 1.25, 1.5, 2]` | 倍速按钮循环的档位；≤1 项隐藏按钮 |
| `size` | `"sm" \| "md"` | `"md"` | 紧凑内联行或完整卡片 |
| `tone` | `"primary" \| "accent"` | `"primary"` | 播放钮与已播波形条色调 |
| `showMute` | `boolean` | `true` | 在 `md` 显示静音开关 |
| `locale` | `string` | NSH `locale()` | 文案语言；任意 `zh*` 读中文 |
| `rtl` | `boolean` | `false` | 镜像播放行顺序、定位映射与键盘方向（NSH 新增） |
| `onPlayChange` | `(playing: boolean) => void` | — | 播放状态变化（按压、预览结束、流结束、错误） |
| `onSeek` | `(seconds: number) => void` | — | 按压、拖动或键盘请求定位 |
| `onAudioError` | `(error: unknown) => void` | — | 播放/加载/构造失败 |
| `accessibilityLabel` | `string \| null` | — | 根节点的无障碍名称（NSH 新增） |
| `class` / `className` | `string` | — | 根卡片附加类 |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到根卡片样式（NSH 新增） |
| `testID` | `string` | — | 根 testID；后缀见下 |

`duration`、`peaks`、`playbackRates`、`size`、`tone`、`showMute`、
`locale`、`rtl`、`src` 与 `style` 接受值或响应式 getter（`Live<T>`）。

testID 后缀：`-header`、`-title`、`-subtitle`、`-time`、`-row`、`-play`、
`-play-glyph`、`-track`、`-bar-${index}`、`-current-time`、`-controls`、
`-rate`、`-rate-label`、`-mute`、`-mute-glyph`、`-error`。

## Look 导出（`looks/audio-player.ts`）

- **类型**：`ToneAudioPlayerSize`（`"sm" \| "md"`）、`ToneAudioPlayerTone`
  （`"primary" \| "accent"`）、`AudioPlayerCopy`（播放/暂停/进度/倍速/静音/
  取消静音标签与错误文案）、`AudioPlayerLookOptions { size?, tone?, rtl?,
  style? }`、`AudioPlayerBarStyleState { played, hovered, scale }`。
- **常量**：`AUDIO_PLAYER_DEFAULT_PEAKS`（32 条，0.28…0.32）、
  `AUDIO_PLAYER_DEFAULT_DURATION = 94`、
  `AUDIO_PLAYER_DEFAULT_PLAYBACK_RATES = [1, 1.25, 1.5, 2]`、
  `AUDIO_PLAYER_TICK_MS = 100`、`AUDIO_PLAYER_AMP_MIN = 0.16`、
  `AUDIO_PLAYER_AMP_MAX = 1`、`AUDIO_PLAYER_PULSE_BOOST = 0.14`、
  `AUDIO_PLAYER_TIME_STEP_SECONDS = 5`、
  `AUDIO_PLAYER_TIME_STEP_LARGE_SECONDS = 10`、
  `AUDIO_PLAYER_MIN_RATE = 0.5`、`AUDIO_PLAYER_MAX_RATE = 2`、
  `AUDIO_PLAYER_PLAY_SIZE { sm: 32, md: 36 }`、
  `AUDIO_PLAYER_GLYPH_SIZE { sm: 13, md: 15 }`、
  `AUDIO_PLAYER_TRACK_HEIGHT { sm: 28, md: 36 }`、
  `AUDIO_PLAYER_TRACK_GAP { sm: 2, md: 3 }`、
  `AUDIO_PLAYER_BAR_MIN_WIDTH { sm: 1.5, md: 2 }`、
  `AUDIO_PLAYER_BUTTON_SIZE = 28`、`AUDIO_PLAYER_RATE_MIN_WIDTH = 44`、
  `AUDIO_PLAYER_MUTE_GLYPH_SIZE = 15`。
- **纯函数**：
  - `formatAudioTime(seconds)` —— `mm:ss` 向下取整；非正或非有限值 → `00:00`。
  - `resolveAudioPlayerCopy(locale?)` —— 中英文案与错误消息（任意 `zh*` 读中文）。
  - `resolveAudioPlayerSize(size?)` —— `"sm"` 或回退 `"md"`。
  - `resolveAudioPlayerTone(tone?)` —— `"accent"` 或回退 `"primary"`。
  - `resolveAudioPlayerDuration(duration?)` —— 有限正值或 `94`。
  - `resolveAudioPlayerPeaks(peaks?)` —— 非空数组或默认波形。
  - `resolveAudioPlayerRates(rates?)` —— 原样返回数组（可空以隐藏倍速钮）或默认档位。
  - `resolveAudioPlayerRate(rates, index)` —— 取模回绕（支持负数），空/非法项回退 `1`。
  - `resolveAudioPlayerProgress(currentTime, duration)` —— 夹取 `[0, 1]`。
  - `clampAudioPlayerPeak(amplitude)` —— 夹取 `[0.16, 1]`。
  - `audioPlayerBarScale(amplitude, isCurrent, playing, reducedMotion)` ——
    夹取振幅；仅当前条在完整动效播放时 +0.14（上限 1）。
  - `clampAudioPlayerRate(rate)` —— 夹取 `[0.5, 2]`，非有限 → 1。
  - `resolveAudioPlayerSeekFraction(positionX, trackWidth, rtl?)` —— `[0, 1]`
    分数（RTL 镜像），宽度非正或非有限 → `null`。
- **`audioPlayerLook(options)`** 暴露 getter/方法：`size`、`tone`、
  `isRtl`、`reducedMotion`、`rootStyle`、`headerStyle`、`headerMainStyle`、
  `titleStyle`、`titleWrapStyle`、`subtitleStyle`、`subtitleWrapStyle`、
  `headerTimeStyle`、`rowStyle`、`playButtonStyle`、
  `playButtonHoverStyle`、`playButtonActiveStyle`、
  `playButtonFocusVisibleStyle`、`playGlyphSize`、`playGlyphTint`、
  `playHitSlop`、`trackStyle`、`trackFocusVisibleStyle`、
  `barStyle(state)`、`smTimeStyle`、`controlsStyle`、`rateButtonStyle`、
  `rateButtonHoverStyle`、`rateButtonActiveStyle`、
  `rateButtonFocusVisibleStyle`、`rateLabelStyle(hovered)`、`rateHitSlop`、
  `muteButtonStyle`、`muteButtonHoverStyle`、`muteButtonActiveStyle`、
  `muteButtonFocusVisibleStyle`、`muteGlyphSize`、`muteGlyphTint(hovered)`、
  `muteHitSlop` 与 `errorStyle`。

## 行为与无障碍

- **播放钮**：`role="button"`，无障碍名称「开始播放」/「暂停播放」（本地化）。
  按压切换播放并调用 `onPlayChange`。
- **轨道**：`role="adjustable"`、可聚焦，名称「音频进度」（或 "Audio
  progress"），`accessibilityValue` 为 `{ min: 0, max: round(时长), now:
  round(当前时间), text: "mm:ss / mm:ss" }`。
- **键盘**（聚焦轨道时）：Right/Left 定位 ±5s，Shift+Right/Left ±10s，Home
  → 0，End → 时长，空格切换播放。RTL 下 Left/Right 互换。键盘来源的激活
  （`clickCount === 0`）不会通过轨道按压处理器定位；IME 组合输入忽略。
- **指针**：按压定位到所按比例（RTL 镜像）。拖动水平移动 4pt 后激活 pan
  （垂直移动 16pt 失败以放行滚动），在 grant/move 时连续定位，释放或终止时
  结束；拖动期间 `progress` 事件不会覆盖位置。
- **预览时钟**（无 `src`）：播放中每 100ms 让 `currentTime` 前进 `0.1 × 倍速`；
  到达时长后停止、`currentTime` 归 0 并调用 `onPlayChange(false)`。暂停、
  卸载、倍速/源/时长变化时清理定时器。
- **流式播放**（有 `src`）：为源创建 NSH `AudioPlayer`，带上当前倍速（夹取
  0.5–2）与音量（静音时 0）；创建时记录 `open` 命令。按压播放调用 `play()`，
  resolve 后 `resume` 播放并切换为「暂停播放」。倍速变化设置 `rate`（`set`
  命令），静音切换 `volume` 0/1（`set` 命令），仅在值不同时发送。暂停调用
  `pause()`；定位调用 `seek(秒)`；`load`/`progress` 更新时长/时间；`end`
  停止播放并调用 `onPlayChange(false)`；`error` 或被拒的 `play()` 停止、
  调用 `onPlayChange(false)` 与 `onAudioError(error)`（每次尝试一次）并显示
  错误行。`src` 变化会释放旧播放器（`close`）。卸载时释放播放器并清理定时器。
- **错误**：`role="alert"` 文本；构造 NSH 播放器同步抛错（例如应用
  capabilities 未授予 audio 时的 `ERR_ACCESS_DENIED`）也会触发。再按播放会
  重试构造并再次上报。
- **拖动**：指针与 pan 处理器，`userSelect: none`、`cursor: pointer`；悬停
  样式通过鼠标进入/离开状态实现（NSH 无 CSS group hover）。
- **RTL**：`rtl` 设置 `direction: "rtl"`；播放钮移到右侧、控制簇移到左侧；
  按压、拖动与 Left/Right 键盘镜像。
- **减弱动效**：去掉播放中波形条的脉冲增强。
- **深浅色 token**：卡片 `#ffffffff` → `#171719ff`；边框 `#e8e8ebff` →
  `#262629ff`；标题 `#09090bff` → `#fafafaff`；副标题/时间 `#505056ff` →
  `#b4b4baff`；播放钮 `#09090bff` → `#fafafaff`；倍速文字 `#323236ff` →
  `#d4d4d8ff`；未播条 `#d4d4d8ff` → `#3f3f44ff`；悬停条 `#64646bff`；
  悬停底色 `rgba(9,9,11,0.04)`；错误 `tone-danger-ink`（`#bf2328` →
  `#ff9592`）。

## 实测（1000×900 桌面指针视口，夹具列宽 420 / 360 / 320）

- **md 卡片**（420×126，x20 y61）：头栏 386×44（标题 281×22 于 y78、副标题
  y100、时间 93×21 于 x330 y79）；行 386×36 于 y134；播放钮 36×36、15pt
  字形 x48 y144；轨道 250×36 于 x85 y134，32 条（5×36，首条 x89、末条
  x326）；控制簇 76×28 于 x347 y138（倍速 44×28、标签 14×19、静音 28×28、
  15pt 字形 x402 y144）。浅色：卡片 `#ffffffff`、圆角 16、1pt
  `#e8e8ebff`、两层阴影（`#09090b09`、`#09090b06`）；标题 14/500 行高
  22.68 `#09090bff`；副标题 13/400 行高 21.06 `#505056ff`；播放钮
  `#09090bff`、药丸、浮雕 `#09090b17`；波形条 `#d4d4d8ff` 药丸；轨道圆角
  6；倍速标签 12/500 行高 19.44 `#323236ff`。
- **sm 行**（320×54，x460 y61，无头栏/静音）：行 294×32 于 y72；播放钮
  32×32、13pt 字形；轨道 149×28、条 34×28；已播时间 33×20 于 x678；倍速
  44×28 于 x723。**单倍速纯卡片**（360×104）：无倍速、无静音，空控制簇
  省略。**自定义 JSX 插槽**：标题/副标题包装宽 221pt；单条填满轨道 182pt
  内宽。
- **RTL**（360 卡片）：播放钮 x767，轨道 190×36 于 x565，控制簇 76pt 于
  x477。
- **预览**：键盘 Right 从 0 → 定位 5s（"00:05 / 01:00"），Shift+Right → 15s，
  Left → 10s，Shift+Left → 0；End → 60s，Home → 0；空格切换
  `md:true` / `md:false` 且不定位。按轨道中心 → 30s，0–15 条已播
  （`#09090bff`）、第 16 条未播。拖动 +60pt 连续定位到 44.4s。悬停轨道
  未播条转 `#64646bff`；倍速标签转 ink；静音钮底色 `rgba(9,9,11,0.04)`。
  倍速循环 1× → 1.25× → 1.5× → 2× → 1×；静音切换「静音/取消静音」。
  手动时钟：从约 0.24s 前进 1.5s 读 "00:01 / 01:00" 且第 0 条已播；sm 2×
  1.5s 后读 "00:03"，到达 30s 后归 "00:00" 并记录 `sm:false`；RTL 按压
  x=10/190 → 40s 中 37.9s（"00:37 / 00:40"）。
- **流式播放**（`https://example.com/memo.mp3`）：`app.audio()` 记录创建时
  `open`（volume 1、rate 1）、播放 `resume`、倍速 1.25× 后 `set`（volume 1、
  rate 1.25）、静音后 `set`（volume 0、rate 1.25）、`pause`、按中心一次
  `seek` position 30、再次 `resume`，随后 `end` 使标签回到 "Play audio"、
  记录 `src:false` 并显示 "01:00 / 01:00"。
- **能力拒绝**（`tests/audio-error-check`，`capabilities: {}`）：构造播放器
  抛 `ERR_ACCESS_DENIED`；`onAudioError` 收到它、`onPlayChange(false)` 触发、
  告警行显示 "Audio playback failed. Please try again."，再按播放重试（记录
  第二次错误，仍无播放器在播）。
- **深色**：卡片 `#171719ff`、边框 `#262629ff`、单层阴影 `#00000052`；标题
  `#fafafaff`；副标题/时间 `#b4b4baff`；播放钮 `#fafafaff`、浮雕
  `#00000057`；波形条 `#3f3f44ff`；sm 卡片与播放钮一致；倍速标签
  `#d4d4d8ff`。

## 与 Tone 的差异

- **无 HTMLAudioElement / React ref**：Tone 持有 `<audio>` 元素并转发 DOM
  ref；NSH 使用 `nsh` 的 `AudioPlayer`（按 `src` 创建），不暴露 ref、DOM
  rest 属性或 `data-tone-*` 属性。平台倍速受 NSH 0.5–2 限制，超出范围的档位
  会显示但播放时夹取。headless 假后端对任何源都播放 60 秒；audio 能力被拒时
  在构造阶段即失败，而不是稍后抛元素错误。
- **本地字形**：内置图标没有 play/volume，故播放（三角形右移 0.5pt）与
  音量/静音（锥体 + 声波/叉）由本地 Canvas 组件以 1.5pt 绝对线宽绘制；暂停
  复用内置 `pause`。Lucide 精确路径可能有零点几 pt 的差异。
- **错误**：同步构造失败在挂载时被捕获，经 `onPlayChange(false)` +
  `onAudioError(error)` 上报；再按播放会重试构造。元素 `onError` 对应 NSH
  `error` 事件与被拒的 `play()` promise，每次尝试去重。
- **Props / 导出**：保留 Tone 的 props，新增 `rtl`、`accessibilityLabel`、
  `class`、`style`、`testID` 以及源、时长、波形、倍速、尺寸、色调、静音、
  语言、RTL 与样式的响应式（`Live`）值。别名导出 `AudioPlayer`、
  `AudioPlayerProps`、`AudioPlayerSize`、`AudioPlayerTone`。
- **Locale**：Tone 只判断 `zh`/`zh-tw`；NSH 将任意 `zh*` 视为中文
  （`isChineseLocale`）。
- **样式**：Tone 依赖 Tailwind 类、group hover、CSS 过渡与
  `translate-x-[0.5px]`；NSH 在 `audioPlayerLook` 中解析 token 样式，用
  `onMouseEnter`/`onMouseLeave` 跟踪悬停，并在减弱/瞬时动效下去掉播放中
  波形条的脉冲增强。轨道上键盘来源的按压（`clickCount === 0`）被忽略，确保
  空格只切换播放而不定位。`progress` 事件也会采纳正数 `duration`（便于
  加载前定位）；预览时钟到达末尾时 `currentTime` 归 0。`src` 播放器立即创建
  （记录 `open`），让能力/URL 失败在挂载时即暴露，而不是首次播放时。
