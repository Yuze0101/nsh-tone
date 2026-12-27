---
title: Guide
description: "Installing, using and the subpath exports of NSH Tone."
order: 11
lang: en
---

# Guide

NSH Tone is the native rebuild of the Tone UI v1.3 design system for Native Shell (placeholder package name `nsh-tone`, MIT). It combines Tone's design tokens, reactive look objects and NSH primitives into a component library that runs on every NSH target.

## Install

```sh
bunx nsh-tone init my-app
```

Or declare the theme, Tailwind extension and dependency in the app's `nsh.json` by hand:

```json
{
  "theme": "../packages/tone/theme/tone.theme.json",
  "dependencies": { "nsh-tone": { "path": "../packages/tone" } }
}
```

## Usage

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

Every component page lists its Props table, accessibility notes, Look exports and pure helpers, and verification notes.

## Subpaths

| Export | Contents |
|---|---|
| `nsh-tone` | Theme runtime (`ToneThemeController`, `ToneApp`, `ToneThemeScope`), finishes / motion, looks, icons, font metadata and all UI components |
| `nsh-tone/icons` | `ToneIcon`, named icon components, the Lucide subset |
| `nsh-tone/genui` | GenUI engine (see the GenUI page) |
| `nsh-tone/behaviors` | Headless behavior utilities (approval gate, grid focus, reorder, focus recovery) |
| `nsh-tone/fonts` | Font family stacks and `toneFontFamily` |
| `nsh-tone/fonts/{latin,misans,harmony,oppo,system}` | Latin and CJK font feature subpaths |
| `nsh-tone/charts`, `nsh-tone/blocks` | Reserved subpaths (currently empty modules) |
