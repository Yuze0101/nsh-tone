import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneLightbox, type ToneLightboxItem } from "nsh-tone";
import thumb from "../assets/file-thumb.png";

const PHOTOS: ToneLightboxItem[] = [
  { src: thumb, thumbnail: thumb, title: "Mountain lake", caption: "Dawn over the ridge", alt: "Mountain lake at dawn" },
  { src: thumb, thumbnail: thumb, title: "Forest path", caption: "Light through the pines", alt: "Forest path" },
  { src: thumb, thumbnail: thumb, title: "Desert dunes", caption: "Wind-carved ridges", alt: "Desert dunes" },
  { src: thumb, thumbnail: thumb, title: "Ocean cliffs", caption: "Waves below the headland", alt: "Ocean cliffs" },
];

const SINGLE: ToneLightboxItem[] = [
  {
    src: thumb,
    title: "Solo",
    caption: "One image",
    alt: "Solo alt",
    downloadUrl: "https://example.com/solo.png",
    downloadName: "solo.png",
  },
];

const BROKEN: ToneLightboxItem[] = [
  { src: "https://example.com/missing.png", title: "Missing", caption: "Never loads" },
];

function GalleryButton(props: { id: string; label: string; onPress: () => void }) {
  return (
    <View
      testID={props.id}
      role="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
      style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: String(token("tone-bg-subtle")) }}
    >
      <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>{props.label}</Text>
    </View>
  );
}

function LightboxFixture() {
  const galleryOpen = signal(false);
  const singleOpen = signal(false);
  const errorOpen = signal(false);
  const nochromeOpen = signal(false);
  const zhOpen = signal(false);
  const galleryIndex = signal(0);
  const changes = signal(0);
  const downloads = signal("none");
  const closed = signal("none");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View
      testID="root"
      style={{
        flex: 1,
        padding: 20,
        gap: 10,
        backgroundColor: String(token("tone-bg")),
        alignItems: "flex-start",
      }}
    >
      <View testID="toggle-scheme" role="button" accessibilityLabel="Toggle scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
      <GalleryButton id="open-gallery" label="Open gallery" onPress={() => galleryOpen.set(true)} />
      <GalleryButton id="open-single" label="Open single" onPress={() => singleOpen.set(true)} />
      <GalleryButton id="open-error" label="Open broken" onPress={() => errorOpen.set(true)} />
      <GalleryButton id="open-nochrome" label="Open no chrome" onPress={() => nochromeOpen.set(true)} />
      <GalleryButton id="open-zh" label="Open zh" onPress={() => zhOpen.set(true)} />
      <Text testID="gallery-mirror">
        {`Index ${galleryIndex()} · changes ${changes()} · downloads ${downloads()} · closed ${closed()}`}
      </Text>
      <Text testID="single-mirror">{`Single closed ${closed()}`}</Text>
      <Text testID="error-mirror">{`Error closed ${closed()}`}</Text>
      <Text testID="nochrome-mirror">{`NoChrome closed ${closed()}`}</Text>
      <Text testID="zh-mirror">{`Zh closed ${closed()}`}</Text>

      <ToneLightbox
        testID="lb-gallery"
        open={galleryOpen()}
        onClose={() => {
          galleryOpen.set(false);
          closed.set("gallery");
        }}
        items={PHOTOS}
        index={galleryIndex()}
        onIndexChange={(next) => {
          galleryIndex.set(next);
          changes.update((n) => n + 1);
        }}
        onDownload={(item, index) => downloads.set(`${item.title}:${index}`)}
      />
      <ToneLightbox
        testID="lb-single"
        open={singleOpen()}
        onClose={() => {
          singleOpen.set(false);
          closed.set("single");
        }}
        items={SINGLE}
      />
      <ToneLightbox
        testID="lb-error"
        open={errorOpen()}
        onClose={() => {
          errorOpen.set(false);
          closed.set("error");
        }}
        items={BROKEN}
      />
      <ToneLightbox
        testID="lb-nochrome"
        open={nochromeOpen()}
        onClose={() => {
          nochromeOpen.set(false);
          closed.set("nochrome");
        }}
        items={PHOTOS.slice(0, 3)}
        loop={false}
        showThumbnails={false}
        allowDownload={false}
        closeOnBackdropClick={false}
      />
      <ToneLightbox
        testID="lb-zh"
        open={zhOpen()}
        onClose={() => {
          zhOpen.set(false);
          closed.set("zh");
        }}
        items={[
          { src: thumb, thumbnail: thumb, title: "雪山湖泊", caption: "清晨的山脊" },
          { src: thumb, thumbnail: thumb, title: "森林小径", caption: "松林透光" },
        ]}
        locale="zh-CN"
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <LightboxFixture />
  </Window>
));
