import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { PaginationDemo } from "../demos/pagination";

function PaginationShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>TonePagination</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI pagination · numbered pills · ellipses · rows & page size · compact counter
        </Text>
      </View>
      <PaginationDemo initialPage={6} />
    </View>
  );
}

mount(() => <Window id="main"><PaginationShot /></Window>);
