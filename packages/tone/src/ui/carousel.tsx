/**
 * ToneCarousel — Tone UI's slide gallery on `nsh/base` `Carousel`,
 * `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext`,
 * `CarouselPagination` and `CarouselPaginationItem`, with the look in
 * `looks/carousel.ts`.
 *
 * Slides are declared in order (`slides`), each rendered as a framed Tone
 * slide with a `<n> of <count>: <label>` group name. The base owns native
 * swipe/wheel snapping, looping, arrow-key/Home/End navigation, previous/next
 * and pagination semantics and focus handoff at the ends. `ToneCarousel` adds
 * the framed slide surface, raised circular arrows, pagination dots with a
 * sliding ink pill, optional auto-advance (paused while hovered, focused or
 * dragged) and controlled/uncontrolled `index`.
 */
import { cleanup, effect, signal, View, type JSX, type ViewStyle } from "nsh";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
} from "nsh/base";
import { carouselLook, read, type Live, type ToneCarouselSlideVariant } from "../looks";
import { ToneIcon } from "../icons";

export type { ToneCarouselSlideVariant };
export type ToneCarouselOrientation = "horizontal" | "vertical";

export interface ToneCarouselSlide {
  /** Stable id for test ids. */
  id?: string;
  /** Short name used in the slide group label and pagination item name. */
  label?: string;
  /** Full reader name override for the slide (default `<n> of <count>: <label>`). */
  accessibilityLabel?: string;
  /** Slide content inside the Tone frame. */
  content: JSX.Element;
  /** Test id override for the slide (default `${testID}-slide-${i}`). */
  testID?: string;
}

export interface ToneCarouselProps {
  /** Slides in order. */
  slides: ReadonlyArray<ToneCarouselSlide>;
  /** Controlled current slide (0-based). */
  index?: number;
  /** Initial slide when uncontrolled (default 0). */
  defaultIndex?: number;
  /** The user moved to another slide: swipe, wheel, arrow, dot or key. */
  onChange?: (event: { index: number }) => void;
  /** Tone-style callback with the next index; both callbacks fire. */
  onIndexChange?: (index: number) => void;
  /** `horizontal` (default, Left/Right keys) or `vertical` (Up/Down keys); fixed when made. */
  orientation?: ToneCarouselOrientation;
  /** Wrap past the last slide to the first (default false); fixed when made. */
  looping?: boolean;
  /** Viewport height in points (default 180). */
  height?: number;
  /** Slide frame recipe: `subtle` (default), `surface` or `plain`. */
  slideVariant?: Live<ToneCarouselSlideVariant | undefined>;
  /** Show previous/next arrows (default true). */
  controls?: boolean;
  /** Show pagination dots (default true). */
  pagination?: boolean;
  /** Auto-advance every `autoPlayInterval` ms, wrapping at the end; paused while hovered, focused or dragged (default false). */
  autoPlay?: boolean;
  /** Auto-advance interval in ms (default 4000, minimum 300). */
  autoPlayInterval?: number;
  /** Reader name for the carousel region (e.g. "Featured slides"). */
  accessibilityLabel?: string | null;
  /** Previous arrow reader name (default "Previous slide"). */
  previousLabel?: string;
  /** Next arrow reader name (default "Next slide"). */
  nextLabel?: string;
  /** Pagination group reader name (default "Choose a slide"). */
  paginationLabel?: string;
  /** More root style. */
  style?: Live<ViewStyle | undefined>;
  /** Extra style merged over each slide frame. */
  slideStyle?: Live<ViewStyle | undefined>;
  /** Extra classes on the root. */
  class?: string;
  /** Root id; content `${testID}-content`, arrows `${testID}-prev`/`-next`, pagination `${testID}-dots`, dots `${testID}-dot-<i>`, slides `${testID}-slide-<i>`. */
  testID?: string;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export function ToneCarousel(props: ToneCarouselProps) {
  const n = props.slides.length;
  const internal = signal(props.defaultIndex ?? 0);
  const hovered = signal(false);
  const focused = signal(false);
  const dragging = signal(false);
  const current = () => (props.index !== undefined ? props.index : internal());
  const orientation = props.orientation ?? "horizontal";
  const horizontal = orientation === "horizontal";
  const look = carouselLook({
    height: props.height,
    slideVariant: props.slideVariant,
    style: props.style,
    slideStyle: props.slideStyle,
  });
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const paused = () => hovered() || focused() || dragging();
  const emit = (next: number) => {
    if (props.index === undefined) internal.set(next);
    props.onChange?.({ index: next });
    props.onIndexChange?.(next);
  };
  const firstSlide = (slide: ToneCarouselSlide, i: number) =>
    slide.accessibilityLabel ?? `${i + 1} of ${n}${slide.label ? `: ${slide.label}` : ""}`;
  const dotLabel = (slide: ToneCarouselSlide, i: number) => slide.label ?? `Slide ${i + 1}`;

  let timer: ReturnType<typeof setTimeout> | undefined;
  const arm = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    const enabled = props.autoPlay === true && n > 1 && !paused();
    if (!enabled) return;
    const raw = props.autoPlayInterval ?? 4000;
    const ms = Number.isFinite(raw) && raw > 0 ? Math.max(300, raw) : 4000;
    timer = setTimeout(() => {
      timer = undefined;
      emit((current() + 1) % n);
      arm();
    }, ms);
  };
  effect(() => {
    current();
    paused();
    arm();
  });
  cleanup(() => {
    if (timer !== undefined) clearTimeout(timer);
  });

  return (
    <Carousel
      testID={props.testID}
      index={current()}
      axis={orientation}
      looping={!!props.looping}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      style={look.style}
      focusVisibleStyle={look.focusStyle}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onChange={(e) => emit(e.index)}
      onDragStart={() => {
        dragging.set(true);
        props.onDragStart?.();
      }}
      onDragEnd={() => {
        dragging.set(false);
        props.onDragEnd?.();
      }}
      onFocus={() => {
        focused.set(true);
        props.onFocus?.();
      }}
      onBlur={() => {
        focused.set(false);
        props.onBlur?.();
      }}
    >
      <CarouselContent testID={id("content")} style={look.contentStyle}>
        {props.slides.map((slide, i) => (
          <CarouselItem
            testID={slide.testID ?? id(`slide-${i}`)}
            accessibilityLabel={firstSlide(slide, i)}
            style={look.itemStyle}
          >
            <View testID={slide.testID ? `${slide.testID}-frame` : id(`slide-${i}-frame`)} style={look.slideStyle}>{slide.content}</View>
          </CarouselItem>
        ))}
      </CarouselContent>
      {props.controls === false && props.pagination === false ? null : (
        <View style={look.controlsStyle}>
          {props.controls === false ? null : (
            <CarouselPrevious
              testID={id("prev")}
              accessibilityLabel={props.previousLabel ?? "Previous slide"}
              style={look.arrowStyle}
              hoverStyle={look.arrowHoverStyle}
              activeStyle={look.arrowActiveStyle}
              focusVisibleStyle={look.arrowFocusStyle}
              disabledStyle={look.arrowDisabledStyle}
            >
              <ToneIcon
                name={horizontal ? "chevron-right" : "chevron-down"}
                size={look.iconSize}
                tint={look.iconTint}
                style={look.prevIconStyle}
              />
            </CarouselPrevious>
          )}
          {props.pagination === false || n === 0 ? null : (
            <CarouselPagination
              testID={id("dots")}
              accessibilityLabel={props.paginationLabel ?? "Choose a slide"}
              style={look.paginationStyle}
              indicatorStyle={look.indicatorStyle}
            >
              {props.slides.map((slide, i) => (
                <CarouselPaginationItem
                  testID={slide.id ? id(`dot-${slide.id}`) : id(`dot-${i}`)}
                  index={i}
                  accessibilityLabel={dotLabel(slide, i)}
                  style={look.dotItemStyle}
                  hoverStyle={look.dotItemHoverStyle}
                  focusVisibleStyle={look.dotItemFocusStyle}
                >
                  <View style={look.dotStyle} />
                </CarouselPaginationItem>
              ))}
            </CarouselPagination>
          )}
          {props.controls === false ? null : (
            <CarouselNext
              testID={id("next")}
              accessibilityLabel={props.nextLabel ?? "Next slide"}
              style={look.arrowStyle}
              hoverStyle={look.arrowHoverStyle}
              activeStyle={look.arrowActiveStyle}
              focusVisibleStyle={look.arrowFocusStyle}
              disabledStyle={look.arrowDisabledStyle}
            >
              <ToneIcon name={horizontal ? "chevron-right" : "chevron-down"} size={look.iconSize} tint={look.iconTint} />
            </CarouselNext>
          )}
        </View>
      )}
    </Carousel>
  );
}

export default ToneCarousel;
