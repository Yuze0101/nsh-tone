import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { ArtifactCanvasDemo } from "../demos/artifact-canvas";

function ArtifactCanvasShot() {
  return (
    <View
      style={{
        flex: 1,
        paddingLeft: 38,
        paddingRight: 38,
        paddingTop: 20,
        paddingBottom: 20,
        gap: 12,
        backgroundColor: String(token("tone-bg")),
      }}
    >
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneArtifactCanvas
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI split artifact canvas · versions · preview / code / diff / outline · mobile frame · fullscreen
        </Text>
      </View>
      <ArtifactCanvasDemo />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ArtifactCanvasShot />
  </Window>
));
