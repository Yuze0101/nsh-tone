import { signal, Text, token, View } from "nsh";
import {
  ToneAvatar,
  ToneAvatarGroup,
  ToneButton,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type ToneAvatarGroupItem,
  type ToneAvatarShape,
  type ToneAvatarSize,
  type ToneAvatarStatus,
} from "nsh-tone";
import thumb from "../assets/file-thumb.png";

const muted = () => String(token("tone-ink-muted"));
const rail = () => String(token("tone-border-subtle"));

const NAMES = ["Alex Chen", "沈清音", "Ada Lovelace", "Maya Lin", "Daniel Zhou", "Chloe Xu", "Tone UI"] as const;
const STATUSES: readonly ToneAvatarStatus[] = ["online", "busy", "away", "offline"];
const SIZES: readonly ToneAvatarSize[] = ["xs", "sm", "md", "lg", "xl"];

/**
 * Gallery demo for `avatar` (ToneAvatar + ToneAvatarGroup): size and shape
 * samples driven by the current person/status signals, a photo avatar, a
 * live group with overflow and buttons that cycle person, shape, initials
 * and member count.
 */
export function AvatarDemo() {
  const index = signal(0);
  const statusIndex = signal(0);
  const shape = signal<ToneAvatarShape>("circle");
  const showInitials = signal(true);
  const count = signal(4);

  const name = () => NAMES[index() % NAMES.length]!;
  const status = () => STATUSES[statusIndex() % STATUSES.length]!;
  const groupItems = (): ToneAvatarGroupItem[] =>
    NAMES.slice(0, Math.min(count(), NAMES.length)).map((item) => ({ name: item }));

  const next = () => {
    index.set(index() + 1);
    statusIndex.set(statusIndex() + 1);
  };

  return (
    <View testID="demo-av-wrap" style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Avatar 头像</Text>
          <Text
            testID="demo-av-status"
            style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}
          >
            {`${name()} · ${status()} · ${shape()} · ${showInitials() ? "initials" : "orb"}`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          FNV-1a orb palettes, tinted radial discs, CJK/Latin initials, presence dots and overlapping groups.
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          {SIZES.map((size) => (
            <ToneAvatar
              testID={`demo-av-size-${size}`}
              name={name()}
              size={size}
              status={status()}
              shape={shape()}
              showInitials={showInitials()}
            />
          ))}
          <ToneAvatar testID="demo-av-photo" name="Tone Studio" src={thumb} size="lg" status="online" />
          <View style={{ flex: 1, alignItems: "flex-end" }}>
            <ToneAvatar testID="demo-av-orb" name={name()} size="xl" shape={shape()} showInitials={false} />
          </View>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          <ToneButton testID="demo-av-next" size="xs" variant="secondary" label="Next person" onPress={next} />
          <ToneButton
            testID="demo-av-shape"
            size="xs"
            variant="ghost"
            label="Toggle shape"
            onPress={() => shape.set(shape() === "circle" ? "squircle" : "circle")}
          />
          <ToneButton
            testID="demo-av-initials"
            size="xs"
            variant="ghost"
            label="Toggle initials"
            onPress={() => showInitials.set(!showInitials())}
          />
          <Text style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}>
            FNV-1a seed · 8 palettes · 10 locales
          </Text>
        </View>
        <View style={{ height: 1, backgroundColor: rail() }} />
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <ToneAvatarGroup
            testID="demo-av-group"
            items={groupItems()}
            max={4}
            size="md"
            shape={shape()}
            showInitials={showInitials()}
          />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <ToneButton
              testID="demo-av-add"
              size="xs"
              variant="secondary"
              label="Add"
              onPress={() => count.set(Math.min(NAMES.length, count() + 1))}
            />
            <ToneButton
              testID="demo-av-reset"
              size="xs"
              variant="ghost"
              label="Reset"
              onPress={() => {
                count.set(4);
                index.set(0);
                statusIndex.set(0);
                shape.set("circle");
                showInitials.set(true);
              }}
            />
            <Text testID="demo-av-count" style={{ fontSize: 12, color: muted() }}>
              {`${count()} · +${Math.max(0, count() - 4)}`}
            </Text>
          </View>
        </View>
      </View>
      <Text style={{ fontSize: 12, color: muted() }}>
        xs 24 · sm 28 · md 32 · lg 40 · xl 48 · circle / squircle · online / busy / away / offline
      </Text>
    </View>
  );
}
