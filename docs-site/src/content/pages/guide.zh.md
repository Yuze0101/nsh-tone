---
title: 指南
description: "NSH Tone 的安装、使用与子路径导出。"
order: 11
lang: zh
---

# 指南

NSH Tone（`nsh-tone`，MIT）是 Tone UI v1.3 设计系统的 Native Shell（NSH）原生重建。它把 Tone 的设计 token、响应式 look 对象与 NSH 原语组合成可跨平台使用的组件库。

## 安装

需要一个 NSH `>= 0.11` 的应用。可从 crates.io（存根 crate，不含 CJK 三个字体子路径）或 GitHub tag（完整包）安装 `nsh-tone`：

```sh
nsh add nsh-tone@^0.1.3          # crates.io（无内置 CJK 字体）
nsh add github:Yuze0101/nsh-tone@^0.1.3   # GitHub tag：完整包
```

然后把 `packages/tone/theme/tone.theme.json` 复制为应用内的 `theme.json`，在 `nsh.json` 里设置 `"theme": "theme.json"`，并把 `packages/tone/theme/tailwind.json` 合并进 `"tailwind"`。在仓库中检出后，`node scripts/tone.mjs init my-app` 会为新建或已有应用写好以上配置：

```sh
git clone https://github.com/Yuze0101/nsh-tone
cd nsh-tone
node scripts/tone.mjs init my-app --name "My App"
```

`nsh.json` 示例：

```json
{
  "theme": "theme.json",
  "dependencies": { "nsh-tone": { "github": "Yuze0101/nsh-tone", "version": "^0.1.3" } }
}
```

## 使用

```tsx
import { Text, View } from "nsh";
import { ToneApp, ToneButton, ToneCard } from "nsh-tone";

export function App() {
  return (
    <ToneApp>
      <View style={{ padding: 24, gap: 12 }}>
        <Text style={{ fontSize: 17, fontWeight: 600 }}>Welcome to Tone</Text>
        <ToneButton label="Get started" onPress={() => {}} />
      </View>
    </ToneApp>
  );
}
```

每个组件文档页都提供 Props 表、无障碍说明、Look 导出与纯函数以及验证说明。

## 子路径

| 导出 | 内容 |
|---|---|
| `nsh-tone` | 主题运行时（`ToneThemeController`、`ToneApp`、`ToneThemeScope`）、finishes / motion、looks、图标、字体元数据与全部 UI 组件 |
| `nsh-tone/icons` | `ToneIcon`、具名图标组件、Lucide 子集 |
| `nsh-tone/genui` | GenUI 引擎（详见 GenUI 页） |
| `nsh-tone/behaviors` | 无头行为工具（approval gate、grid focus、reorder、focus recovery） |
| `nsh-tone/fonts` | 字体家族栈与 `toneFontFamily` |
| `nsh-tone/fonts/{latin,misans,harmony,oppo,system}` | 拉丁与 CJK 字体 feature 子路径 |
| `nsh-tone/charts`、`nsh-tone/blocks` | 预留子路径（当前为空模块） |
