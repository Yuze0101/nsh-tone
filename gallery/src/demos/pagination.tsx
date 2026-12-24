import { signal, Text, View, token } from "nsh";
import { TonePagination, popoverDescriptionStyle, popoverLook, popoverTitleStyle } from "nsh-tone";

/**
 * Gallery demo for `pagination` (TonePagination): a numbered pager with
 * ellipses, total rows and a per-page picker, plus a compact counter bar.
 */
export function PaginationDemo(props: { initialPage?: number; initialSize?: number } = {}) {
  const page = signal(props.initialPage ?? 1);
  const size = signal(props.initialSize ?? 10);
  const compact = signal(6);
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Pagination 分页</Text>
          <Text
            testID="demo-pagination-status"
            style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}
          >
            {`Page ${page()} of 12 · ${size()} rows/page`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          A Tone pagination bar: total rows, per-page picker, numbered pills with ellipses and first/previous/next/last arrows.
        </Text>
        <TonePagination
          testID="demo-pagination"
          accessibilityLabel="Results pages"
          page={page()}
          pageCount={12}
          totalItems={238}
          pageSize={size()}
          pageSizeOptions={[10, 25, 50]}
          onPageChange={(next) => page.set(next)}
          onPageSizeChange={(next) => {
            size.set(next);
            page.set(1);
          }}
        />
        <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
        <TonePagination
          testID="demo-pagination-compact"
          accessibilityLabel="Compact pages"
          variant="compact"
          page={compact()}
          pageCount={12}
          onPageChange={(next) => compact.set(next)}
        />
        <Text testID="demo-pagination-compact-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
          {`Compact · page ${compact()} of 12`}
        </Text>
      </View>
    </View>
  );
}
