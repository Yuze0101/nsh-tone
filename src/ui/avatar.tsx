/**
 * ToneAvatar / ToneAvatarGroup — Tone UI's identity and presence avatars on
 * NSH (bucket B composite: View, Text and Image; no DOM Avatar element).
 *
 * `ToneAvatar` shows a photo over a deterministic orb fallback: the orb is
 * chosen from the seed (default: lowercased name), paints two tinted radial
 * gradients with a 1pt hairline ring and a highlight dot when `showInitials`
 * is off or no initials exist, or renders compact/full initials (CJK takes
 * the last character/two; Latin takes first+last word/camel caps/first two,
 * uppercase) mixed toward the orb hue over ink. Five sizes (xs 24, sm 28,
 * md 32 default, lg 40, xl 48), circle or squircle corners, a presence
 * status dot (online/busy/away/offline, localized across ten locales) ringed
 * 1.5pt in the surface token, and `Image` load/error state so the fallback
 * stays visible until the photo loads and remains when it fails.
 *
 * `ToneAvatarGroup` overlaps up to `max` (default 4) avatars by 6pt, each
 * ringed 2pt in the surface token with compact initials and a hover lift when
 * motion allows, plus a `+N` tabular overflow pill.
 */
import {
  effect,
  Image,
  locale as nshLocale,
  signal,
  Text,
  untracked,
  View,
  type ImageAsset,
  type JSX,
  type ViewStyle,
} from "nsh";
import {
  avatarGroupLook,
  avatarLook,
  read,
  resolveAvatarGroupOverflow,
  type Live,
  type ToneAvatarGroupSize,
  type ToneAvatarShape,
  type ToneAvatarSize,
  type ToneAvatarStatus,
} from "../looks";

export type { ToneAvatarGroupSize, ToneAvatarShape, ToneAvatarSize, ToneAvatarStatus };

export interface ToneAvatarProps {
  /** Person's name: initials fallback, seed default and screen-reader name. */
  name: string;
  /** Photo source (URL, asset URI or imported image); the fallback shows until it loads. */
  src?: string | ImageAsset;
  /** Explicit deterministic orb seed (default: lowercased `name`). */
  seed?: string;
  /** `xs` 24 / `sm` 28 / `md` 32 (default) / `lg` 40 / `xl` 48pt. */
  size?: ToneAvatarSize;
  /** `circle` (default) or `squircle` (scoped corner radius). */
  shape?: ToneAvatarShape;
  /** Presence dot: `online` (success), `busy` (danger), `away` (warning), `offline` (faint ink). */
  status?: ToneAvatarStatus;
  /** Reader text for the presence dot (default: localized status). */
  statusLabel?: string;
  /** Copy locale for default presence labels (defaults to the NSH locale). */
  locale?: string;
  /** Show initials in the fallback (default true); `false` paints the orbit disc. */
  showInitials?: boolean;
  /** Compact initials (first letter; CJK last character); defaults to true for `xs`/`sm`. */
  compactInitials?: boolean;
  className?: string;
  /** Alias of `className`. */
  class?: string;
  /** Extra root styles. */
  style?: Live<ViewStyle | undefined>;
  /** Reader name override (default: `name`, plus the localized status when present). */
  accessibilityLabel?: string | null;
  /** NSH alias of `accessibilityLabel`. */
  ariaLabel?: string | null;
  /** Tailwind-style alias of `accessibilityLabel`. */
  "aria-label"?: string;
  /** Root id; suffixes `-box`, `-initials`, `-ambient`, `-ambient-ring`, `-ambient-dot`, `-image`, `-status`. */
  testID?: string;
}

/** ToneAvatar: photo over a deterministic orb/initials fallback with presence. */
export function ToneAvatar(props: ToneAvatarProps) {
  const look = avatarLook({
    name: () => props.name,
    seed: () => props.seed,
    size: () => props.size,
    shape: () => props.shape,
    status: () => props.status,
    statusLabel: () => props.statusLabel,
    locale: () => props.locale ?? String(nshLocale() ?? "en"),
    showInitials: () => props.showInitials,
    compactInitials: () => props.compactInitials,
    style: () => read(props.style),
  });

  const id = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;
  const classes = () =>
    [props.className, props.class].filter(Boolean).join(" ") || undefined;

  let trackedSrc: unknown = props.src;
  const photoStatus = signal<"loading" | "loaded" | "error">(
    trackedSrc !== undefined ? "loading" : "error"
  );
  effect(() => {
    const next = props.src;
    if (next === trackedSrc) return;
    trackedSrc = next;
    untracked(() => photoStatus.set(next !== undefined ? "loading" : "error"));
  });

  const showPhoto = () => props.src !== undefined && photoStatus() !== "error";
  const explicitLabel = () =>
    props.accessibilityLabel ?? props.ariaLabel ?? props["aria-label"];
  const label = () => {
    const explicit = explicitLabel();
    if (explicit != null && explicit.length > 0) return explicit;
    return look.status() ? `${props.name}, ${look.statusText()}` : props.name;
  };

  return (
    <View
      testID={props.testID}
      class={classes()}
      style={look.rootStyle}
      accessible={true}
      role="image"
      accessibilityLabel={label()}
    >
      <View testID={id("box")} accessible={false} style={look.boxStyle}>
        {look.initials().length > 0 ? (
          <Text testID={id("initials")} accessible={false} style={look.initialsStyle}>
            {look.initials()}
          </Text>
        ) : (
          <View testID={id("ambient")} accessible={false} style={look.ambientStyle}>
            <View
              testID={id("ambient-ring")}
              accessible={false}
              style={look.ambientRingStyle}
            />
            <View
              testID={id("ambient-dot")}
              accessible={false}
              style={look.ambientDotStyle}
            />
          </View>
        )}
        <If when={showPhoto()}>
          {() => (
            <Image
              testID={id("image")}
              src={props.src}
              accessible={false}
              fadeDuration={0}
              onLoad={() => photoStatus.set("loaded")}
              onError={() => photoStatus.set("error")}
              style={{
                ...look.photoStyle,
                opacity: photoStatus() === "loaded" ? 1 : 0,
              }}
            />
          )}
        </If>
      </View>
      {look.status() ? (
        <View testID={id("status")} accessible={false} style={look.statusDotStyle} />
      ) : null}
    </View>
  );
}

export interface ToneAvatarGroupItem {
  name: string;
  src?: string | ImageAsset;
  seed?: string;
  showInitials?: boolean;
}

export interface ToneAvatarGroupProps {
  /** People shown in the stack; only the first `max` render and the rest become `+N`. */
  items: readonly ToneAvatarGroupItem[];
  /** Maximum avatars shown before the overflow pill (default 4). */
  max?: number;
  /** `xs` 24 / `sm` 28 (default) / `md` 32 / `lg` 40pt. */
  size?: ToneAvatarGroupSize;
  /** `circle` (default) or `squircle`. */
  shape?: ToneAvatarShape;
  /** Show initials for every avatar unless an item overrides it (default true). */
  showInitials?: boolean;
  /** Copy locale for initials (no status dots in a group). */
  locale?: string;
  className?: string;
  /** Alias of `className`. */
  class?: string;
  /** Extra root styles. */
  style?: Live<ViewStyle | undefined>;
  /** Optional group reader label (role `group`); omit to expose each avatar's name. */
  accessibilityLabel?: string | null;
  /** NSH alias of `accessibilityLabel`. */
  ariaLabel?: string | null;
  /** Tailwind-style alias of `accessibilityLabel`. */
  "aria-label"?: string;
  /** Root id; suffixes `-item-<i>`, `-avatar-<i>`, `-overflow`. */
  testID?: string;
}

/** ToneAvatarGroup: overlapping avatar stack with compact initials and `+N` overflow. */
export function ToneAvatarGroup(props: ToneAvatarGroupProps) {
  const group = avatarGroupLook({
    size: () => props.size,
    shape: () => props.shape,
    style: () => read(props.style),
  });
  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;
  const classes = () =>
    [props.className, props.class].filter(Boolean).join(" ") || undefined;
  const overflow = () => resolveAvatarGroupOverflow(props.items.length, props.max);
  const shown = () => {
    const count = overflow().shown;
    const out: ToneAvatarGroupItem[] = [];
    for (let i = 0; i < count; i += 1) {
      const item = props.items[i];
      if (item) out.push(item);
    }
    return out;
  };
  const extra = () => overflow().extra;
  const groupLabel = () =>
    props.accessibilityLabel ?? props.ariaLabel ?? props["aria-label"];

  return (
    <View
      testID={props.testID}
      class={classes()}
      style={group.rootStyle}
      role={groupLabel() != null ? "group" : undefined}
      accessible={groupLabel() != null ? true : undefined}
      accessibilityLabel={groupLabel() ?? undefined}
    >
      <Each of={shown()} key={(item, index) => `${item.name}:${index}`}>
        {(item, index) => (
          <View
            testID={base(`item-${index()}`)}
            accessible={false}
            style={group.itemStyle(index())}
            hoverStyle={group.itemHoverStyle}
          >
            <ToneAvatar
              testID={base(`avatar-${index()}`)}
              name={item().name}
              src={item().src}
              seed={item().seed}
              size={group.size()}
              shape={props.shape}
              showInitials={item().showInitials ?? props.showInitials}
              compactInitials={true}
              locale={props.locale}
            />
          </View>
        )}
      </Each>
      {extra() > 0 ? (
        <View testID={base("overflow")} style={group.overflowStyle}>
          <Text style={group.overflowTextStyle}>{`+${extra()}`}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default ToneAvatar;
