---
title: 指南
description: "NSH Tone 的安装、使用与子路径导出。"
order: 11
lang: zh
---

# 指南

NSH Tone 是 Tone UI v1.3 设计系统的 Native Shell 原生重建（占位包名 `nsh-tone`，MIT）。它把 Tone 的设计 token、响应式 look 对象与 NSH 原语组合成可跨平台使用的组件库。

## 安装

```sh
bunx nsh-tone init my-app
```

或手动在应用的 `nsh.json` 中声明主题、Tailwind 扩展与依赖：

```json
{
  "theme": "../packages/tone/theme/tone.theme.json",
  "dependencies": { "nsh-tone": { "path": "../packages/tone" } }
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
