import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, TonePagination } from "nsh-tone";

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

function PaginationFixture() {
  const page = signal(1);
  const size = signal(10);
  const log = signal("none");
  const sizeLog = signal("none");
  const compact = signal(6);
  const big = signal(6);
  const small = signal(3);
  const edge = signal(99);
  const off = signal(4);
  const add = (sig: any, line: string) => sig.set(append(sig(), line));
  const muted = { fontSize: 13, color: String(token("tone-ink-muted")) };

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title" style={{ fontSize: 18, fontWeight: 600, color: String(token("tone-ink")) }}>
        Pagination fixtures
      </Text>

      <TonePagination
        testID="pg-main"
        accessibilityLabel="Results pages"
        page={page()}
        pageCount={12}
        onPageChange={(p) => {
          add(log, `page:${p}`);
          page.set(p);
        }}
        totalItems={238}
        pageSize={size()}
        pageSizeOptions={[10, 25, 50]}
        onPageSizeChange={(s) => {
          add(sizeLog, `size:${s}`);
          size.set(s);
        }}
      />
      <Text testID="pg-main-state">{`page:${page()} size:${size()}`}</Text>
      <Text testID="pg-log">{`log:${log()}`}</Text>
      <Text testID="pg-size-log">{`sizeLog:${sizeLog()}`}</Text>

      <TonePagination
        testID="pg-compact"
        accessibilityLabel="Compact pages"
        variant="compact"
        page={compact()}
        pageCount={12}
        onPageChange={(p) => compact.set(p)}
      />
      <Text testID="pg-compact-state">{`compact:${compact()}`}</Text>

      <TonePagination
        testID="pg-big"
        accessibilityLabel="Big pages"
        page={big()}
        pageCount={100}
        siblingCount={0}
        onPageChange={(p) => big.set(p)}
      />
      <Text testID="pg-big-state">{`big:${big()}`}</Text>

      <TonePagination
        testID="pg-small"
        accessibilityLabel="Small pages"
        page={small()}
        pageCount={4}
        showPageNumbers={false}
        onPageChange={(p) => small.set(p)}
      />
      <Text testID="pg-small-state">{`small:${small()}`}</Text>

      <TonePagination
        testID="pg-edge"
        accessibilityLabel="Edge pages"
        page={edge()}
        pageCount={5}
        onPageChange={(p) => edge.set(p)}
      />
      <Text testID="pg-edge-state">{`edge:${edge()}`}</Text>

      <TonePagination
        testID="pg-off"
        accessibilityLabel="Offline pages"
        disabled
        page={off()}
        pageCount={8}
        totalItems={80}
        pageSize={10}
        pageSizeOptions={[10, 20]}
        onPageSizeChange={() => add(sizeLog, "off-size")}
        onPageChange={(p) => {
          add(log, `off:${p}`);
          off.set(p);
        }}
      />

      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <ToneButton
          testID="pg-scheme"
          size="sm"
          variant="ghost"
          label="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
        <ToneButton
          testID="pg-jump"
          size="sm"
          variant="secondary"
          label="Jump to 6"
          onPress={() => page.set(6)}
        />
      </View>
      <Text style={muted}>Pagination fixture</Text>
    </View>
  );
}

mount(() => <Window id="main"><PaginationFixture /></Window>);
