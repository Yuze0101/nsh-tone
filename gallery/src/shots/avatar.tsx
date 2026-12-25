import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneAvatar,
  ToneAvatarGroup,
  toneFontFamily,
  type ToneAvatarGroupItem,
} from "nsh-tone";
import thumb from "../assets/file-thumb.png";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const bg = () => String(token("tone-bg"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const rail = () => String(token("tone-border-subtle"));

const PALETTE_SAMPLES = [
  { name: "Omar Haddad", label: "Graphite" },
  { name: "Tone UI", label: "Cobalt" },
  { name: "Maya Lin", label: "Glacier" },
  { name: "Grace Hopper", label: "Indigo" },
  { name: "Daniel Zhou", label: "Vermilion" },
  { name: "Chloe Xu", label: "Ochre" },
  { name: "Ada Lovelace", label: "Claret" },
  { name: "Alex Chen", label: "Slate" },
] as const;

const GROUP_SIX: ToneAvatarGroupItem[] = [
  { name: "Alex Chen" },
  { name: "Maya Lin" },
  { name: "沈清音" },
  { name: "Daniel Zhou" },
  { name: "Chloe Xu" },
  { name: "Tone UI" },
];

const GROUP_FIVE: ToneAvatarGroupItem[] = [
  { name: "Ada Lovelace" },
  { name: "Grace Hopper" },
  { name: "Omar Haddad" },
  { name: "周明远" },
  { name: "Nora Park" },
];

function SectionTitle(props: { children: string; note?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
      <Text style={{ fontSize: 13, fontWeight: 600, color: ink() }}>{props.children}</Text>
      {props.note ? <Text style={{ fontSize: 12, color: muted() }}>{props.note}</Text> : null}
    </View>
  );
}

function Caption(props: { children: string; width?: number }) {
  return (
    <Text style={{ fontSize: 12, color: muted(), textAlign: "center", width: props.width ?? 56 }}>
      {props.children}
    </Text>
  );
}

function AvatarShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: bg() }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: ink(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneAvatar
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI identity &amp; presence · orb palettes · CJK/Latin initials · status dots · overlapping groups
        </Text>
      </View>
      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          padding: 16,
          gap: 14,
        }}
      >
        <View style={{ gap: 8 }}>
          <SectionTitle note="xs 24 · sm 28 · md 32 · lg 40 · xl 48 · circle / squircle">Sizes &amp; initials</SectionTitle>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 12 }}>
              <View style={{ alignItems: "center", gap: 5 }}>
                <ToneAvatar testID="shot-av-xs" name="Alex Chen" size="xs" />
                <Caption width={24}>xs</Caption>
              </View>
              <View style={{ alignItems: "center", gap: 5 }}>
                <ToneAvatar testID="shot-av-sm" name="Alex Chen" size="sm" />
                <Caption width={28}>sm</Caption>
              </View>
              <View style={{ alignItems: "center", gap: 5 }}>
                <ToneAvatar testID="shot-av-md" name="Alex Chen" size="md" />
                <Caption width={32}>md</Caption>
              </View>
              <View style={{ alignItems: "center", gap: 5 }}>
                <ToneAvatar testID="shot-av-lg" name="Alex Chen" size="lg" />
                <Caption width={40}>lg</Caption>
              </View>
              <View style={{ alignItems: "center", gap: 5 }}>
                <ToneAvatar testID="shot-av-xl" name="Alex Chen" size="xl" />
                <Caption width={48}>xl</Caption>
              </View>
            </View>
            <View style={{ width: 1, height: 54, backgroundColor: rail() }} />
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 12 }}>
              <View style={{ alignItems: "center", gap: 5 }}>
                <ToneAvatar testID="shot-av-cjk" name="沈清音" size="lg" />
                <Caption width={64}>CJK 清音</Caption>
              </View>
              <View style={{ alignItems: "center", gap: 5 }}>
                <ToneAvatar testID="shot-av-compact" name="Alex Chen" size="md" compactInitials />
                <Caption width={64}>compact</Caption>
              </View>
              <View style={{ alignItems: "center", gap: 5 }}>
                <ToneAvatar testID="shot-av-squircle" name="Maya Lin" size="lg" shape="squircle" />
                <Caption width={64}>squircle</Caption>
              </View>
              <View style={{ alignItems: "center", gap: 5 }}>
                <ToneAvatar testID="shot-av-photo" name="Tone Studio" src={thumb} size="lg" status="online" />
                <Caption width={64}>photo</Caption>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 1, backgroundColor: rail() }} />

        <View style={{ gap: 8 }}>
          <SectionTitle note="showInitials={false} · deterministic FNV-1a seed · two tinted radial gradients">Orbit palettes</SectionTitle>
          <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 6 }}>
            {PALETTE_SAMPLES.map((sample) => (
              <View style={{ alignItems: "center", gap: 5 }}>
                <ToneAvatar
                  testID={`shot-av-orb-${sample.label.toLowerCase()}`}
                  name={sample.name}
                  size="lg"
                  showInitials={false}
                />
                <Caption width={64}>{sample.label}</Caption>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 1, backgroundColor: rail() }} />

        <View style={{ gap: 8 }}>
          <SectionTitle note="online success · busy danger · away warning · offline faint · 1.5pt surface ring">
            Presence &amp; labels
          </SectionTitle>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <ToneAvatar testID="shot-av-online" name="Alex Chen" size="lg" status="online" />
            <ToneAvatar testID="shot-av-busy" name="Maya Lin" size="lg" status="busy" />
            <ToneAvatar testID="shot-av-away" name="沈清音" size="lg" status="away" locale="zh" />
            <ToneAvatar testID="shot-av-offline" name="Ada Lovelace" size="lg" status="offline" />
            <ToneAvatar testID="shot-av-squircle-status" name="Daniel Zhou" size="lg" shape="squircle" status="busy" />
            <View style={{ flex: 1, alignItems: "flex-end" }}>
              <Text style={{ fontSize: 12, color: secondary(), textAlign: "right" }}>
                online / busy / away / offline
                {"\n"}status label localized across 10 locales
              </Text>
            </View>
          </View>
        </View>

        <View style={{ height: 1, backgroundColor: rail() }} />

        <View style={{ gap: 8 }}>
          <SectionTitle note="6pt overlap · 2pt surface ring · +N overflow · hover lift">Groups</SectionTitle>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 28 }}>
            <View style={{ gap: 6 }}>
              <ToneAvatarGroup testID="shot-av-group-md" items={GROUP_SIX} max={4} size="md" />
              <Caption width={140}>6 people · max 4 · +2</Caption>
            </View>
            <View style={{ gap: 6 }}>
              <ToneAvatarGroup testID="shot-av-group-lg" items={GROUP_FIVE} max={3} size="lg" shape="squircle" />
              <Caption width={160}>5 people · max 3 · squircle</Caption>
            </View>
            <View style={{ flex: 1 }} />
            <Text style={{ fontSize: 12, color: muted() }}>group role · compact initials</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AvatarShot />
  </Window>
));
