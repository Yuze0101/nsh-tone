---
title: Guide
description: "Installing, using and the subpath exports of NSH Tone."
order: 11
lang: en
---

# Guide

NSH Tone (`nsh-tone`, MIT) is the native rebuild of the Tone UI v1.3 design system for Native Shell (NSH). It combines Tone's design tokens, reactive look objects and NSH primitives into a component library that runs on every NSH target.

## Install

Requires an NSH `>= 0.11` app. Install `nsh-tone` from crates.io (the carrier crate omits the three CJK font subpaths) or from the GitHub tag (full package):

```sh
nsh add nsh-tone@^0.1.3          # crates.io (no bundled CJK fonts)
nsh add github:Yuze0101/nsh-tone@^0.1.3   # GitHub tag: full package
```

Then copy `packages/tone/theme/tone.theme.json` into the app as `theme.json`, set `"theme": "theme.json"` in `nsh.json`, and merge `packages/tone/theme/tailwind.json` into `"tailwind"`. In a checkout of the repository, `node scripts/tone.mjs init my-app` writes all of this for a new or existing app:

```sh
git clone https://github.com/Yuze0101/nsh-tone
cd nsh-tone
node scripts/tone.mjs init my-app --name "My App"
```

Example `nsh.json`:

```json
{
  "theme": "theme.json",
  "dependencies": { "nsh-tone": { "github": "Yuze0101/nsh-tone", "version": "^0.1.3" } }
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
