import { signal, Text, View, token } from "nsh";
import { ToneTextarea } from "nsh-tone";

/**
 * Gallery demo for `textarea` (ToneTextarea): counter states (muted / warning /
 * danger at maxLength), inline error, ghost surface, sm size and auto-grow
 * clamped by maxHeight.
 */
export function TextareaDemo() {
  const feedback = signal("多行输入支持自动增长与字数统计，达到上限时转为危险色……");
  const notes = signal("ny");
  return (
    <View style={{ gap: 10 }}>
      <ToneTextarea
        testID="demo-textarea-feedback"
        label="Feedback"
        description="Markdown supported · 支持 Markdown"
        placeholder="What should we improve?"
        maxLength={120}
        showCount
        value={feedback()}
        onChange={(e) => feedback.set(e.value)}
      />
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <ToneTextarea
          testID="demo-textarea-error"
          label="Notes"
          required
          error="Too short"
          value={notes()}
          onChange={(e) => notes.set(e.value)}
          wrapperStyle={{ flex: 1 }}
        />
        <ToneTextarea
          testID="demo-textarea-ghost"
          label="Inline notes"
          surface="ghost"
          placeholder="Write a quick note…"
          value=""
          wrapperStyle={{ flex: 1 }}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <ToneTextarea
          testID="demo-textarea-limit"
          label="At limit"
          maxLength={10}
          showCount
          size="sm"
          value="0123456789"
          wrapperStyle={{ flex: 1 }}
        />
        <ToneTextarea
          testID="demo-textarea-grow"
          label="Auto grow · max 110pt"
          maxHeight={110}
          value={"line 1\nline 2\nline 3"}
          wrapperStyle={{ flex: 1 }}
        />
      </View>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Live: ${[...feedback()].length} chars · notes: ${notes()}`}</Text>
    </View>
  );
}
