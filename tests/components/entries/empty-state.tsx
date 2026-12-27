import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneEmptyState } from "nsh-tone";

function EmptyStateFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const muted = () => String(token("tone-ink-muted"));
  const actionLog = signal("none");
  return (
    <View
      testID="root"
      style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}
    >
      <Text testID="root-title">Empty state fixtures</Text>
      <View
        testID="es-scheme"
        role="button"
        focusable
        onPress={scheme}
        style={{ padding: 6, alignSelf: "flex-start" }}
      >
        <Text>toggle scheme</Text>
      </View>

      <Text testID="es-action-log" style={{ fontSize: 12, color: muted() }}>
        {`action ${actionLog()}`}
      </Text>

      <View style={{ gap: 10, width: 560 }}>
        <ToneEmptyState
          testID="es-default"
          illustration="empty"
          title="No documents yet"
          description="Create a document or import one to get started."
          action={
            <ToneButton
              testID="es-action"
              size="sm"
              variant="secondary"
              label="New document"
              onPress={() => actionLog.set("default action")}
            />
          }
          secondaryAction={
            <ToneButton
              testID="es-secondary"
              size="sm"
              variant="ghost"
              label="Import"
              onPress={() => actionLog.set("default secondary")}
            />
          }
        />
        <ToneEmptyState testID="es-compact" compact title="No documents yet" />
        <ToneEmptyState
          testID="es-icon"
          icon="inbox"
          title="Inbox clear"
          description="Messages you receive will appear here."
        />
        <ToneEmptyState
          testID="es-search"
          illustration="search"
          title="No matching records"
          description="Try a different search term."
        />
        <ToneEmptyState testID="es-inbox" illustration="inbox" title="All caught up" />
        <ToneEmptyState
          testID="es-error"
          illustration="error"
          title="Could not load"
          description="Something went wrong on our side."
        />
        <ToneEmptyState testID="es-not-found" illustration="not-found" title="Not found" />
        <ToneEmptyState testID="es-offline" illustration="offline" title="You are offline" />
        <ToneEmptyState testID="es-forbidden" illustration="forbidden" title="Access restricted" />
        <ToneEmptyState testID="es-rate-limited" illustration="rate-limited" title="Too many requests" />
        <ToneEmptyState
          testID="es-zh"
          illustration="search"
          headingAs="h2"
          title="暂无匹配记录"
          description="当前工作区与时间范围内没有匹配的记录。"
          action={
            <ToneButton
              testID="es-zh-action"
              size="sm"
              variant="secondary"
              label="清空筛选"
              onPress={() => actionLog.set("zh action")}
            />
          }
        />
        <ToneEmptyState
          testID="es-alert"
          role="alert"
          illustration="error"
          title="Upload failed"
          description="Retry in a moment."
        />
        <ToneEmptyState testID="es-region" role="region" title="Recent items" />
        <ToneEmptyState testID="es-none" role="none" title="Quiet empty state" />
        <ToneEmptyState testID="es-jsx-icon" icon="search" title="Custom glyph" />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <EmptyStateFixture />
  </Window>
));
