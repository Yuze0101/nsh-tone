/**
 * TonePagination — Tone UI's pagination bar.
 *
 * A wrapping navigation row (`role="navigation"`, named by
 * `accessibilityLabel`, default `"Pagination"`): a left info group with the
 * total row count and an optional per-page picker (`ToneSelect`), and a
 * right pager with an optional compact counter (`page / count`), First /
 * Previous / Next / Last pill buttons, and numbered page pills with smart
 * ellipses (`siblingCount` neighbours, first and last always shown).
 * `nsh/base` `Button` supplies key handling, disabled/selected state and the
 * focus ring; `nsh/base` `ToneSelect` supplies the page-size picker. Solid
 * pill look from `looks/pagination.ts`.
 *
 * `nsh/base` `Pagination` owns the page list, Previous/Next and the landmark,
 * but has no First/Last buttons, compact counter, total rows or per-page
 * picker, so Tone builds this anatomy directly on the base primitives while
 * keeping ARIA `current="page"` on the current page and the navigation
 * landmark.
 */
import { Text, View, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { paginationLook, read, type Live } from "../looks";
import { ToneSelect } from "./select";

export type TonePaginationVariant = "default" | "compact";

export interface TonePaginationProps {
  /** Current page, from 1; clamped to `1..pageCount`. Controlled: update in `onPageChange`. */
  page: number;
  /** Total pages, at least 1. */
  pageCount: number;
  /** A page, Previous/Next, First or Last was chosen (the current page is never reported). */
  onPageChange: (page: number) => void;
  /** Current page size; shown with `pageSizeOptions` + `onPageSizeChange`. */
  pageSize?: number;
  /** Page-size choices for the per-page picker (e.g. `[10, 25, 50]`). */
  pageSizeOptions?: ReadonlyArray<number>;
  /** Page size chosen in the per-page picker. */
  onPageSizeChange?: (size: number) => void;
  /** Total rows shown before the page-size picker, e.g. `238` → `"238 rows"`. */
  totalItems?: number;
  /** `"default"` numbered bar; `"compact"` counter plus First/Previous/Next/Last only. */
  variant?: TonePaginationVariant;
  /** Show numbered page pills in the default variant (default `true`). */
  showPageNumbers?: boolean;
  /** Neighbour pages shown on each side of the current page (default `1`). */
  siblingCount?: number;
  /** No item takes a press or the keyboard focus; dims the bar to 60%. */
  disabled?: boolean;
  /** Accessible name of the navigation landmark (default `"Pagination"`). */
  accessibilityLabel?: string | null;
  /** Root id; controls `${testID}-first`, `-previous`, `-next`, `-last`, `-page-${n}`, `-counter`, `-total`, `-size`, ellipses `${testID}-ellipsis-left` / `-ellipsis-right`. */
  testID?: string;
  /** Extra style over `paginationLook().navStyle`. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
}

type PageToken = number | "ellipsis-left" | "ellipsis-right";

/** Tone's range: first + last always, `siblings` pages each side of current. */
function buildPageRange(current: number, total: number, siblings: number): PageToken[] {
  const totalSlots = siblings * 2 + 5;
  if (total <= totalSlots) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const leftSibling = Math.max(current - siblings, 1);
  const rightSibling = Math.min(current + siblings, total);
  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < total - 1;
  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + 2 * siblings;
    const head = Array.from({ length: leftCount }, (_, idx) => idx + 1);
    return [...head, "ellipsis-right", total];
  }
  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + 2 * siblings;
    const tail = Array.from({ length: rightCount }, (_, idx) => total - rightCount + 1 + idx);
    return [1, "ellipsis-left", ...tail];
  }
  const middle = Array.from({ length: rightSibling - leftSibling + 1 }, (_, idx) => leftSibling + idx);
  return [1, "ellipsis-left", ...middle, "ellipsis-right", total];
}

/**
 * TonePagination: a Tone-styled pagination landmark with total rows,
 * page-size picker, numbered pills with ellipses and First/Previous/Next/Last.
 */
export function TonePagination(props: TonePaginationProps) {
  const variant = () => props.variant ?? "default";
  const disabled = () => !!props.disabled;
  const safeCount = () => (Number.isFinite(props.pageCount) ? Math.max(1, Math.floor(props.pageCount)) : 1);
  const safePage = () =>
    Number.isFinite(props.page) ? Math.min(Math.max(1, Math.floor(props.page)), safeCount()) : 1;
  const renderNumbers = () => variant() !== "compact" && (props.showPageNumbers ?? true);
  const siblings = () => Math.max(0, Math.floor(props.siblingCount ?? 1));
  const tokens = () => buildPageRange(safePage(), safeCount(), siblings());
  const look = paginationLook({ disabled, style: props.style });
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const arrows = look.arrowLook();
  const atStart = () => safePage() <= 1;
  const atEnd = () => safePage() >= safeCount();
  const hasSizePicker = () =>
    props.pageSize !== undefined && props.pageSizeOptions !== undefined && props.onPageSizeChange !== undefined;
  const sizeValue = () => (props.pageSize !== undefined ? String(props.pageSize) : "");
  const sizeOptions = () => (props.pageSizeOptions ?? []).map((n) => ({ value: String(n), label: String(n) }));

  const go = (next: number) => {
    const page = safePage();
    if (disabled() || next === page) return;
    props.onPageChange(Math.min(Math.max(1, Math.floor(next)), safeCount()));
  };

  return (
    <View
      testID={props.testID}
      role="navigation"
      accessibilityLabel={props.accessibilityLabel ?? "Pagination"}
      class={props.class}
      style={look.navStyle}
    >
      <View style={look.infoStyle}>
        {props.totalItems !== undefined ? (
          <Text testID={id("total")} style={look.infoTextStyle}>{`${props.totalItems} rows`}</Text>
        ) : null}
        {hasSizePicker() ? (
          <View style={look.pageSizeRowStyle}>
            <Text style={look.infoTextStyle}>Rows</Text>
            <View style={look.pageSizeWrapStyle}>
              <ToneSelect
                testID={id("size")}
                size="sm"
                disabled={disabled()}
                accessibilityLabel="Rows per page"
                value={sizeValue()}
                options={sizeOptions()}
                onValueChange={(v) => {
                  if (v != null && !disabled()) props.onPageSizeChange?.(Number(v));
                }}
              />
            </View>
          </View>
        ) : null}
      </View>

      <View style={look.pagerStyle}>
        {!renderNumbers() ? (
          <Text testID={id("counter")} accessibilityLabel={`${safePage()} / ${safeCount()}`} style={look.counterStyle}>
            {`${safePage()} / ${safeCount()}`}
          </Text>
        ) : null}

        <Button
          testID={id("first")}
          disabled={disabled() || atStart()}
          accessibilityLabel="First page"
          style={arrows.style}
          hoverStyle={arrows.hoverStyle}
          activeStyle={arrows.activeStyle}
          focusVisibleStyle={arrows.focusVisibleStyle}
          disabledStyle={arrows.disabledStyle}
          onPress={() => go(1)}
        >
          <Text style={arrows.glyphStyle}>«</Text>
        </Button>
        <Button
          testID={id("previous")}
          disabled={disabled() || atStart()}
          accessibilityLabel="Previous page"
          style={arrows.style}
          hoverStyle={arrows.hoverStyle}
          activeStyle={arrows.activeStyle}
          focusVisibleStyle={arrows.focusVisibleStyle}
          disabledStyle={arrows.disabledStyle}
          onPress={() => go(safePage() - 1)}
        >
          <Text style={arrows.glyphStyle}>‹</Text>
        </Button>

        {renderNumbers() ? (
          <View style={look.pagesStyle}>
            {tokens().map((token) => {
              if (typeof token !== "number") {
                return (
                  <View
                    testID={id(token)}
                    accessibilityElementsHidden
                    style={look.ellipsisStyle}
                  >
                    <Text style={look.ellipsisTextStyle}>…</Text>
                  </View>
                );
              }
              const current = token === safePage();
              const item = look.pageLook({ current });
              return (
                <Button
                  testID={id(`page-${token}`)}
                  disabled={disabled()}
                  accessibilityLabel={`Page ${token}`}
                  accessibilityState={current ? { current: "page" } : undefined}
                  style={item.style}
                  hoverStyle={item.hoverStyle}
                  activeStyle={item.activeStyle}
                  focusVisibleStyle={item.focusVisibleStyle}
                  disabledStyle={item.disabledStyle}
                  onPress={() => go(token)}
                >
                  <Text style={item.labelStyle}>{String(token)}</Text>
                </Button>
              );
            })}
          </View>
        ) : null}

        <Button
          testID={id("next")}
          disabled={disabled() || atEnd()}
          accessibilityLabel="Next page"
          style={arrows.style}
          hoverStyle={arrows.hoverStyle}
          activeStyle={arrows.activeStyle}
          focusVisibleStyle={arrows.focusVisibleStyle}
          disabledStyle={arrows.disabledStyle}
          onPress={() => go(safePage() + 1)}
        >
          <Text style={arrows.glyphStyle}>›</Text>
        </Button>
        <Button
          testID={id("last")}
          disabled={disabled() || atEnd()}
          accessibilityLabel="Last page"
          style={arrows.style}
          hoverStyle={arrows.hoverStyle}
          activeStyle={arrows.activeStyle}
          focusVisibleStyle={arrows.focusVisibleStyle}
          disabledStyle={arrows.disabledStyle}
          onPress={() => go(safeCount())}
        >
          <Text style={arrows.glyphStyle}>»</Text>
        </Button>
      </View>
    </View>
  );
}

export default TonePagination;
