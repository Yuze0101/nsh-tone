/**
 * ToneArtifactCanvas — Tone UI's split/dockable AI artifact collaboration
 * canvas on NSH Views, `nsh/base` Button, `nsh` Scroll, ToneBadge, ToneSelect,
 * ToneSegmentedControl, ToneCopyButton, ToneTooltip, ToneButton, ToneSpinner,
 * ToneCodeBlock, ToneDiffViewer and `signal` (bucket B).
 *
 * A `.tone-card` paper (16pt corners, `shadowCard`, clipped) with a subtle
 * toolbar (title, optional type badge, optional streaming spinner + label,
 * optional summary, version picker, view-mode and viewport segmented
 * controls, copy/download/fullscreen/close utilities), an optional 2pt
 * streaming bar, and a recessed scrollable body that swaps between preview
 * (desktop card or 390pt mobile frame), code (ToneCodeBlock), diff
 * (ToneDiffViewer) and outline (indented selectable rows).
 *
 * NSH deviations are documented in `docs-site/src/content/api/artifact-canvas.*.md`:
 * view switches are instant (no AnimatePresence cross-fade), the streaming
 * bar is a static pulsing half-width segment instead of a translating sweep,
 * fullscreen is an absolute inset-16 overlay (no fixed modal portal, no
 * Escape handler), browser downloads only fire `onDownload` (no Blob/link
 * fallback), and `className` / `class` / `testID` / `style` are NSH additions.
 */
import {
  locale as nshLocale,
  Overlay,
  reduceMotion,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button } from "nsh/base";
import {
  artifactCanvasLook,
  artifactOutlineAriaLabel,
  artifactAvailableModes,
  resolveArtifactActiveVersion,
  resolveArtifactCanvasCopy,
  resolveArtifactCodeLanguage,
  resolveArtifactEffective,
  resolveArtifactInitialVersionId,
  resolveArtifactModeOptions,
  resolveArtifactVersionOptions,
  resolveArtifactViewMode,
  resolveArtifactViewportOptions,
  type ArtifactCanvasFallback,
  type ToneArtifactOutlineItem,
  type ToneArtifactVersion,
  type ToneArtifactViewMode,
  type ToneArtifactViewport,
} from "../looks";
import type { ToneDiffHunk } from "../looks";
import { ToneBadge } from "./badge";
import { ToneButton } from "./button";
import { ToneCodeBlock } from "./code-block";
import { ToneCopyButton } from "./copy-button";
import { ToneDiffViewer } from "./diff-viewer";
import { ToneSegmentedControl } from "./segmented-control";
import { ToneSelect } from "./select";
import { ToneSpinner } from "./spinner";
import { ToneTooltip } from "./tooltip";

export {
  ARTIFACT_BODY_MIN_HEIGHT,
  ARTIFACT_BODY_PAD,
  ARTIFACT_EMPTY_PAD_Y,
  ARTIFACT_FULLSCREEN_INSET,
  ARTIFACT_FULLSCREEN_Z_INDEX,
  ARTIFACT_MOBILE_HEADER_PAD_X,
  ARTIFACT_MOBILE_HEADER_PAD_Y,
  ARTIFACT_MOBILE_MAX_WIDTH,
  ARTIFACT_MOBILE_PILL_HEIGHT,
  ARTIFACT_MOBILE_PILL_WIDTH,
  ARTIFACT_OUTLINE_BASE_PAD_START,
  ARTIFACT_OUTLINE_GAP,
  ARTIFACT_OUTLINE_INDENT_STEP,
  ARTIFACT_OUTLINE_PAD,
  ARTIFACT_OUTLINE_RADIUS,
  ARTIFACT_OUTLINE_ROW_GAP,
  ARTIFACT_OUTLINE_ROW_PAD_X,
  ARTIFACT_OUTLINE_ROW_PAD_Y,
  ARTIFACT_OUTLINE_TOUCH_MIN_HEIGHT,
  ARTIFACT_PREVIEW_PAD,
  ARTIFACT_STREAM_BAR_HEIGHT,
  ARTIFACT_STREAM_GAP,
  ARTIFACT_STREAM_ICON_SIZE,
  ARTIFACT_STREAM_SEGMENT_RATIO,
  ARTIFACT_SUBTITLE_GAP,
  ARTIFACT_TITLE_GAP,
  ARTIFACT_TOOLBAR_GAP,
  ARTIFACT_TOOLBAR_PAD_X,
  ARTIFACT_TOOLBAR_PAD_Y,
  ARTIFACT_UTILITY_BUTTON_SIZE,
  ARTIFACT_UTILITY_GAP,
  ARTIFACT_UTILITY_GROUP_PAD_START,
  ARTIFACT_UTILITY_ICON_SIZE,
  ARTIFACT_UTILITY_RADIUS,
  ARTIFACT_UTILITY_TOUCH_SIZE,
  artifactAvailableModes,
  artifactCanvasLook,
  artifactOutlineAriaLabel,
  artifactOutlineIndent,
  resolveArtifactActiveVersion,
  resolveArtifactCanvasCopy,
  resolveArtifactCodeLanguage,
  resolveArtifactEffective,
  resolveArtifactInitialVersionId,
  resolveArtifactModeOptions,
  resolveArtifactVersionOptions,
  resolveArtifactViewMode,
  resolveArtifactViewportOptions,
} from "../looks";
export type {
  ArtifactCanvasEffective,
  ArtifactCanvasFallback,
  ArtifactCanvasLookOptions,
  ToneArtifactCanvasCopy,
  ToneArtifactCodeLanguage,
  ToneArtifactModeOption,
  ToneArtifactOutlineItem,
  ToneArtifactVersion,
  ToneArtifactVersionOption,
  ToneArtifactViewMode,
  ToneArtifactViewport,
  ToneArtifactViewportOption,
} from "../looks";

export interface ToneArtifactCanvasProps {
  /** Header title; also the default filename stem (`${title}.txt`). */
  title: string;
  /** Optional neutral type badge beside the title (e.g. `React TSX`). */
  typeLabel?: string;
  /** Optional summary line when the active version has no summary. */
  subtitle?: string;
  /** Artifact versions; the last one is active by default. */
  versions?: ReadonlyArray<ToneArtifactVersion>;
  /** Controlled active version id. */
  activeVersionId?: string;
  /** Initial active version id when uncontrolled (defaults to the last version). */
  defaultVersionId?: string;
  onVersionChange?: (versionId: string) => void;
  /** Controlled view mode. */
  viewMode?: ToneArtifactViewMode;
  /** Initial view mode when uncontrolled (default `preview`). */
  defaultViewMode?: ToneArtifactViewMode;
  onViewModeChange?: (mode: ToneArtifactViewMode) => void;
  /** Controlled preview viewport. */
  viewport?: ToneArtifactViewport;
  /** Initial preview viewport when uncontrolled (default `desktop`). */
  defaultViewport?: ToneArtifactViewport;
  onViewportChange?: (viewport: ToneArtifactViewport) => void;
  /** Preview content fallback when the active version has none. */
  preview?: JSX.Element;
  /** Code fallback when the active version has none. */
  code?: string;
  /** Code language fallback (normalized to the Tone code-block set). */
  language?: string;
  /** Filename fallback (defaults to `${title}.txt`). */
  filename?: string;
  /** Diff hunks fallback. */
  hunks?: ReadonlyArray<ToneDiffHunk>;
  /** Outline fallback. */
  outline?: ReadonlyArray<ToneArtifactOutlineItem>;
  /** Called when an outline row is pressed. */
  onSelectOutline?: (item: ToneArtifactOutlineItem) => void;
  /** Shows the streaming indicator and 2pt bar. */
  streaming?: boolean;
  /** Controlled fullscreen overlay state. */
  fullscreen?: boolean;
  onFullscreenChange?: (fullscreen: boolean) => void;
  /** Download action; receives the effective code and filename. */
  onDownload?: (content: string, filename: string) => void;
  /** When set, renders the close button and fires on press. */
  onClose?: () => void;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Extra classes for the root card. */
  className?: string;
  /** Extra classes for the root card (alias of `className`). */
  class?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style merged last. */
  style?: ViewStyle;
}

/**
 * ToneArtifactCanvas: versioned artifact viewer with preview / code / diff /
 * outline views, desktop & mobile preview frames, streaming bar and
 * fullscreen overlay.
 */
export function ToneArtifactCanvas(props: ToneArtifactCanvasProps): JSX.Element {
  const internalVersionId = signal(resolveArtifactInitialVersionId(props.versions, props.defaultVersionId));
  const internalViewMode = signal<ToneArtifactViewMode>(props.defaultViewMode ?? "preview");
  const internalViewport = signal<ToneArtifactViewport>(props.defaultViewport ?? "desktop");
  const internalFullscreen = signal(false);
  const hoveredOutline = signal<string | null>(null);

  const look = artifactCanvasLook({ style: () => props.style });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const copy = () => resolveArtifactCanvasCopy(resolvedLocale());

  const activeVersion = (): ToneArtifactVersion | null =>
    resolveArtifactActiveVersion(props.versions, props.activeVersionId ?? internalVersionId());
  const fallback = (): ArtifactCanvasFallback => ({
    preview: props.preview,
    code: props.code,
    language: props.language,
    filename: props.filename,
    hunks: props.hunks,
    outline: props.outline,
  });
  const effective = () => resolveArtifactEffective(activeVersion(), fallback(), props.title);
  const available = () => artifactAvailableModes(effective());
  const currentViewMode = (): ToneArtifactViewMode => props.viewMode ?? internalViewMode();
  const activeViewMode = (): ToneArtifactViewMode =>
    resolveArtifactViewMode(currentViewMode(), available());
  const activeViewport = (): ToneArtifactViewport => props.viewport ?? internalViewport();
  const isFullscreen = (): boolean => props.fullscreen ?? internalFullscreen();

  const setVersionId = (next: string) => {
    if (props.activeVersionId === undefined) internalVersionId.set(next);
    props.onVersionChange?.(next);
  };
  const setViewMode = (next: ToneArtifactViewMode) => {
    if (props.viewMode === undefined) internalViewMode.set(next);
    props.onViewModeChange?.(next);
  };
  const setViewport = (next: ToneArtifactViewport) => {
    if (props.viewport === undefined) internalViewport.set(next);
    props.onViewportChange?.(next);
  };
  const toggleFullscreen = () => {
    const next = !isFullscreen();
    if (props.fullscreen === undefined) internalFullscreen.set(next);
    props.onFullscreenChange?.(next);
  };
  const handleDownload = () => {
    props.onDownload?.(effective().code ?? "", effective().filename);
  };

  const renderPreviewContent = (): JSX.Element => {
    const preview = effective().preview;
    if (preview !== undefined) return preview;
    return (
      <Text testID={base("preview-empty")} style={look.previewEmptyStyle}>
        {copy().noPreview}
      </Text>
    );
  };

  const renderPreview = (): JSX.Element => {
    const viewport = activeViewport();
    if (viewport === "mobile") {
      return (
        <View testID={base("preview")} style={look.previewWrapStyle("mobile")}>
          <View testID={base("preview-mobile")} style={look.previewCardStyle("mobile")}>
            <View testID={base("preview-mobile-header")} style={look.mobileHeaderStyle}>
              <Text testID={base("preview-mobile-width")} style={look.mobileMonoStyle}>
                390px
              </Text>
              <View
                testID={base("preview-mobile-pill")}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={look.mobilePillStyle}
              />
              <Text testID={base("preview-mobile-os")} style={look.mobileMonoStyle}>
                iOS
              </Text>
            </View>
            <View testID={base("preview-mobile-body")} style={look.mobileBodyStyle}>
              {renderPreviewContent()}
            </View>
          </View>
        </View>
      );
    }
    return (
      <View testID={base("preview")} style={look.previewWrapStyle("desktop")}>
        <View testID={base("preview-desktop")} style={look.previewCardStyle("desktop")}>
          {renderPreviewContent()}
        </View>
      </View>
    );
  };

  const renderOutline = (): JSX.Element => {
    const items = effective().outline ?? [];
    return (
      <View testID={base("outline")} style={look.outlinePanelStyle}>
        <View testID={base("outline-list")} style={look.outlineListStyle}>
          {items.map((item) => {
            const hovered = hoveredOutline() === item.id;
            return (
              <Button
                testID={base(`outline-${item.id}`)}
                accessibilityLabel={artifactOutlineAriaLabel(item)}
                style={look.outlineRowStyle(hovered, item.level)}
                focusVisibleStyle={look.outlineRowFocusVisibleStyle}
                onMouseEnter={() => hoveredOutline.set(item.id)}
                onMouseLeave={() => {
                  if (hoveredOutline() === item.id) hoveredOutline.set(null);
                }}
                onPress={() => props.onSelectOutline?.(item)}
              >
                <Text testID={base(`outline-${item.id}-label`)} style={look.outlineLabelStyle(item.level)}>
                  {item.label}
                </Text>
                {item.meta ? (
                  <Text testID={base(`outline-${item.id}-meta`)} style={look.outlineMetaStyle}>
                    {item.meta}
                  </Text>
                ) : null}
              </Button>
            );
          })}
        </View>
      </View>
    );
  };

  const renderBody = (): JSX.Element => {
    const mode = activeViewMode();
    if (mode === "code") {
      return (
        <ToneCodeBlock
          testID={base("code")}
          title={effective().filename}
          code={effective().code ?? ""}
          language={resolveArtifactCodeLanguage(effective().language)}
          showLineNumbers
          locale={resolvedLocale()}
        />
      );
    }
    if (mode === "diff") {
      return (
        <ToneDiffViewer
          testID={base("diff")}
          filename={effective().filename}
          language={effective().language}
          hunks={effective().hunks ?? []}
          locale={resolvedLocale()}
        />
      );
    }
    if (mode === "outline") return renderOutline();
    return renderPreview();
  };

  const versionOptions = () => resolveArtifactVersionOptions(props.versions);

  const renderCard = (): JSX.Element => (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle(isFullscreen())}
    >
      <View testID={base("toolbar-outer")} style={look.toolbarOuterStyle}>
        <View testID={base("toolbar")} style={look.toolbarStyle}>
          <View testID={base("toolbar-left")} style={look.toolbarLeftStyle}>
            <View testID={base("toolbar-left-inner")} style={look.toolbarLeftInnerStyle}>
              <View testID={base("title-row")} style={look.titleRowStyle}>
                <Text testID={base("title")} style={look.titleStyle}>
                  {props.title}
                </Text>
                {props.typeLabel ? (
                  <ToneBadge testID={base("type")} tone="neutral" label={props.typeLabel} />
                ) : null}
                {props.streaming ? (
                  <View testID={base("streaming")} style={look.streamingWrapStyle}>
                    <View
                      testID={base("streaming-spinner")}
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                    >
                      <ToneSpinner size={12} tone="muted" />
                    </View>
                    <Text testID={base("streaming-label")} style={look.streamingLabelStyle}>
                      {copy().streaming}
                    </Text>
                  </View>
                ) : null}
              </View>
              {(activeVersion()?.summary ?? props.subtitle) ? (
                <Text testID={base("subtitle")} style={look.subtitleStyle}>
                  {activeVersion()?.summary ?? props.subtitle}
                </Text>
              ) : null}
            </View>
          </View>

          <View testID={base("toolbar-right")} style={look.toolbarRightStyle}>
            {versionOptions().length > 0 && activeVersion() ? (
              <ToneSelect
                testID={base("version")}
                size="sm"
                value={activeVersion()?.id ?? ""}
                options={versionOptions()}
                accessibilityLabel={copy().selectVersion}
                style={look.versionSelectStyle}
                onValueChange={(value) => {
                  if (value !== null) setVersionId(String(value));
                }}
              />
            ) : null}

            <ToneSegmentedControl<ToneArtifactViewMode>
              testID={base("view")}
              size="sm"
              ariaLabel={copy().viewModeAria}
              locale={resolvedLocale()}
              value={activeViewMode()}
              onChange={(value) => setViewMode(value)}
              options={resolveArtifactModeOptions(available(), resolvedLocale())}
            />

            {activeViewMode() === "preview" ? (
              <ToneSegmentedControl<ToneArtifactViewport>
                testID={base("viewport")}
                size="sm"
                ariaLabel={copy().viewportAria}
                locale={resolvedLocale()}
                value={activeViewport()}
                onChange={(value) => setViewport(value)}
                options={resolveArtifactViewportOptions(resolvedLocale())}
              />
            ) : null}

            <View testID={base("utility")} style={look.utilityGroupStyle}>
              {effective().code ? (
                <ToneCopyButton
                  testID={base("copy")}
                  text={effective().code ?? ""}
                  label={copy().copy}
                  copiedLabel={copy().copied}
                  variant="ghost"
                  size="sm"
                />
              ) : null}

              {effective().code || props.onDownload ? (
                <ToneTooltip
                  testID={base("download-tip")}
                  label={copy().download}
                  wrapperStyle={{ alignSelf: "center" }}
                >
                  <ToneButton
                    testID={base("download")}
                    variant="ghost"
                    size="icon-sm"
                    icon="download"
                    accessibilityLabel={copy().downloadAria}
                    onPress={handleDownload}
                  />
                </ToneTooltip>
              ) : null}

              <ToneTooltip
                testID={base("fullscreen-tip")}
                label={isFullscreen() ? copy().exitFullscreen : copy().fullscreen}
                wrapperStyle={{ alignSelf: "center" }}
              >
                <ToneButton
                  testID={base("fullscreen")}
                  variant="ghost"
                  size="icon-sm"
                  icon={isFullscreen() ? "minimize-2" : "maximize-2"}
                  accessibilityLabel={
                    isFullscreen() ? copy().exitFullscreenAria : copy().enterFullscreenAria
                  }
                  onPress={toggleFullscreen}
                />
              </ToneTooltip>

              {props.onClose ? (
                <ToneTooltip
                  testID={base("close-tip")}
                  label={copy().close}
                  wrapperStyle={{ alignSelf: "center" }}
                >
                  <ToneButton
                    testID={base("close")}
                    variant="ghost"
                    size="icon-sm"
                    icon="x"
                    accessibilityLabel={copy().closeAria}
                    onPress={() => props.onClose?.()}
                  />
                </ToneTooltip>
              ) : null}
            </View>
          </View>
        </View>
      </View>

      {props.streaming ? (
        <View
          testID={base("stream-bar")}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.streamBarStyle}
        >
          <View
            testID={base("stream-bar-fill")}
            class={reduceMotion() ? undefined : "animate-pulse"}
            style={look.streamBarFillStyle}
          />
        </View>
      ) : null}

      <Scroll testID={base("body")} style={look.bodyScrollStyle}>
        <View testID={base("content")} style={look.bodyContentStyle}>
          {renderBody()}
        </View>
      </Scroll>
    </View>
  );

  return (
    <>
      {isFullscreen() ? (
        <Overlay testID={base("fullscreen-layer")} style={look.fullscreenOverlayStyle}>
          {renderCard()}
        </Overlay>
      ) : (
        renderCard()
      )}
    </>
  );
}

export const ArtifactCanvas = ToneArtifactCanvas;
export type ArtifactCanvasProps = ToneArtifactCanvasProps;
export default ToneArtifactCanvas;
