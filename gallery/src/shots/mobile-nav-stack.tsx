import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { MobileNavStackDemo } from "../demos/mobile-nav-stack";

function MobileNavStackShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneMobileNavStack</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI mobile navigation stack · push · pop · back key · elevated page · bounded preview
        </Text>
      </View>
      <MobileNavStackDemo />
    </View>
  );
}

mount(() => <Window id="main"><MobileNavStackShot /></Window>);
