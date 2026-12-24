import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneInlineEdit } from "nsh-tone";

function InlineEditFixture() {
  const title = signal("Q3 Infrastructure Roadmap");
  const events = signal<string[]>([]);
  const log = (entry: string) => events.update((list) => [...list.slice(-15), entry]);
  const pending = signal<"idle" | "pending">("idle");
  let resolveSave: (() => void) | undefined;
  let rejectSave: ((e: Error) => void) | undefined;
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const bg = String(token("tone-bg"));
  const inkMuted = String(token("tone-ink-muted"));
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: bg }}>
      <Text>InlineEdit fixtures</Text>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ width: 460, gap: 10 }}>
          <ToneInlineEdit
            testID="ie-title"
            size="lg"
            value={title()}
            selectAllOnFocus
            placeholder="Enter document title..."
            validate={(next) => (next.length < 3 ? "Title needs at least 3 chars" : null)}
            onChange={(v) => log(`title:change:${v}`)}
            onSave={(v) => {
              title.set(v);
              log(`title:save:${v}`);
            }}
            onCancel={() => log("title:cancel")}
            onEditingChange={(e) => log(`title:editing:${e}`)}
          />
          <Text testID="ie-title-value">{`Title ${title()}`}</Text>
          <ToneButton testID="ie-set-title" label="Set external title" variant="secondary" size="sm" onPress={() => title.set("External title")} />
          <ToneInlineEdit
            testID="ie-default"
            defaultValue="Initial value"
            onChange={(v) => log(`default:change:${v}`)}
            onSave={(v) => log(`default:save:${v}`)}
            onEditingChange={(e) => log(`default:editing:${e}`)}
          />
          <ToneInlineEdit
            testID="ie-enter"
            defaultValue="enter me"
            selectAllOnFocus
            onSave={(v) => log(`enter:save:${v}`)}
          />
          <ToneInlineEdit
            testID="ie-notrim"
            defaultValue="keep"
            selectAllOnFocus
            trim={false}
            onSave={(v) => log(`notrim:save:${v}`)}
          />
          <ToneInlineEdit
            testID="ie-esc"
            defaultValue="stay"
            onChange={(v) => log(`esc:change:${v}`)}
            onSave={(v) => log(`esc:save:${v}`)}
            onCancel={() => log("esc:cancel")}
            onEditingChange={(e) => log(`esc:editing:${e}`)}
          />
          <ToneInlineEdit
            testID="ie-cancel"
            defaultValue="original"
            onSave={(v) => log(`cancel:save:${v}`)}
            onCancel={() => log("cancel:cancel")}
          />
          <ToneInlineEdit
            testID="ie-blur"
            defaultValue="blur me"
            showControls={false}
            onSave={(v) => log(`blur:save:${v}`)}
            onEditingChange={(e) => log(`blur:editing:${e}`)}
          />
          <ToneInlineEdit
            testID="ie-noblur"
            defaultValue="stay open"
            showControls={false}
            submitOnBlur={false}
            onSave={(v) => log(`noblur:save:${v}`)}
            onEditingChange={(e) => log(`noblur:editing:${e}`)}
          />
          <ToneInlineEdit
            testID="ie-empty"
            defaultValue=""
            placeholder="Required"
            allowEmpty={false}
            locale="en"
            onSave={(v) => log(`empty:save:${v}`)}
          />
          <ToneInlineEdit
            testID="ie-zh-empty"
            defaultValue=""
            placeholder="必填项"
            allowEmpty={false}
            locale="zh"
            onSave={(v) => log(`zh:save:${v}`)}
          />
          <ToneButton testID="ie-other" label="Focus elsewhere" variant="secondary" size="sm" onPress={() => log("other:press")} />
          <ToneButton testID="ie-scheme" label="Toggle scheme" variant="ghost" size="sm" onPress={scheme} />
          <Text testID="ie-scheme-label">{colorScheme()}</Text>
        </View>
        <View style={{ width: 460, gap: 10 }}>
          <ToneInlineEdit
            testID="ie-multi"
            multiline
            rows={2}
            defaultValue={"Line one\nLine two"}
            placeholder="Add summary..."
            onChange={(v) => log(`multi:change:${v}`)}
            onSave={(v) => log(`multi:save:${v}`)}
            onCancel={() => log("multi:cancel")}
          />
          <ToneInlineEdit
            testID="ie-multi-enter"
            multiline
            submitOnEnter
            defaultValue="Enter saves"
            onSave={(v) => log(`multienter:save:${v}`)}
          />
          <ToneInlineEdit
            testID="ie-multi-nocontrols"
            multiline
            showControls={false}
            showEditIcon={false}
            defaultValue="abc"
            validate={(next) => (next.length < 4 ? "Needs 4 chars" : null)}
            onSave={(v) => log(`multinocontrols:save:${v}`)}
          />
          <ToneInlineEdit
            testID="ie-async"
            defaultValue="retry"
            onChange={(v) => log(`async:change:${v}`)}
            onSave={(v) => {
              log(`async:start:${v}`);
              return new Promise<void>((resolve, reject) => {
                pending.set("pending");
                resolveSave = resolve;
                rejectSave = reject;
              }).then(() => {
                pending.set("idle");
                log(`async:save:${v}`);
              });
            }}
            onEditingChange={(e) => log(`async:editing:${e}`)}
          />
          {pending() === "pending" ? (
            <View testID="ie-async-pending" style={{ flexDirection: "row", gap: 8 }}>
              <ToneButton
                testID="ie-async-resolve"
                label="Resolve async"
                size="sm"
                onPress={() => {
                  resolveSave?.();
                  resolveSave = undefined;
                }}
              />
              <ToneButton
                testID="ie-async-reject"
                label="Reject async"
                variant="destructive"
                size="sm"
                onPress={() => {
                  rejectSave?.(new Error("Network down"));
                  rejectSave = undefined;
                }}
              />
            </View>
          ) : null}
          <ToneInlineEdit testID="ie-disabled" disabled defaultValue="Locked value" onSave={(v) => log(`disabled:save:${v}`)} />
          <ToneInlineEdit testID="ie-readonly" readOnly defaultValue="Read only" onSave={(v) => log(`readonly:save:${v}`)} />
          <ToneInlineEdit testID="ie-noicon" showEditIcon={false} defaultValue="No cue" />
          <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap", alignItems: "flex-start" }}>
            <ToneInlineEdit testID="ie-sm" size="sm" defaultValue="Small" />
            <ToneInlineEdit testID="ie-md" size="md" defaultValue="Medium" />
            <ToneInlineEdit testID="ie-lg" size="lg" defaultValue="Large" />
            <ToneInlineEdit testID="ie-display" size="display" defaultValue="Display" />
          </View>
          <ToneInlineEdit
            testID="ie-emptytxt"
            emptyText="Nothing here"
            defaultValue=""
          />
          <ToneInlineEdit
            testID="ie-aria"
            aria-label="Task name"
            aria-describedby="task-hint"
            defaultValue="Ship"
          />
          <ToneInlineEdit testID="ie-max" maxLength={5} defaultValue="abc" onSave={(v) => log(`max:save:${v}`)} />
          <ToneInlineEdit
            testID="ie-ime"
            defaultValue=""
            placeholder="Type pinyin"
            onSave={(v) => log(`ime:save:${v}`)}
          />
          <Text testID="ie-log" style={{ fontSize: 11, color: inkMuted }}>
            {events().join(" | ")}
          </Text>
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><InlineEditFixture /></Window>);
