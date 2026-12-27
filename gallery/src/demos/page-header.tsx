import { signal, Text, token, View } from "nsh";
import { ToneBadge, ToneBreadcrumb, ToneButton, TonePageHeader } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `page-header` (TonePageHeader): breadcrumb, title, status
 * badge, meta row and actions with a live last-action log plus a bordered
 * false variant; prefix `demo-pgh-`.
 */
export function PageHeaderDemo() {
  const last = signal("none");
  return (
    <View testID="demo-ph" style={{ gap: 14, width: "100%" }}>
      <TonePageHeader
        testID="demo-pgh-main"
        title="Release history"
        breadcrumb={<ToneBreadcrumb testID="demo-pgh-crumbs" items={[{ label: "Workspace", href: "/" }, { label: "Releases" }]} />}
        status={<ToneBadge tone="success" label="Live" />}
        meta="Today 09:14 · 128 events"
        actions={
          <>
            <ToneButton testID="demo-pgh-preview" size="sm" variant="secondary" label="Preview" onPress={() => last.set("preview")} />
            <ToneButton testID="demo-pgh-publish" size="sm" label="Publish revision" onPress={() => last.set("publish")} />
          </>
        }
      />
      <Text testID="demo-pgh-status" style={{ fontSize: 12, color: muted() }}>
        {`last: ${last()}`}
      </Text>
    </View>
  );
}
