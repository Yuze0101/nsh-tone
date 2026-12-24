import { expect, open, test } from "nsh/test";

const LOADED_SIX = "ready:true:loaded:6:unavail:false:enabled:true:volume:1:readyCalls:1:show:true";

test("ToneSoundProvider preloads the six palette tones, clamps volume/rate, respects mute and disposes", async () => {
  const app = await open("./entries/sound.tsx", { colorScheme: "light", width: 800, height: 640 });
  await app.waitFor("text:Sound fixtures", { timeout: 3000 });
  await app.waitUntil(() => app.texts("id:s-status")[0] === LOADED_SIX, { timeout: 3000 });

  // Preload: six load calls, six distinct data-encoded WAV sources, no plays yet.
  let audio = app.audio();
  let loads = audio.filter((c) => c.command === "load");
  expect(audio.length).toBe(6);
  expect(loads.length).toBe(6);
  expect(new Set(loads.map((c) => c.src)).size).toBe(6);
  expect(audio.some((c) => c.command === "play")).toBe(false);
  expect(app.texts("id:s-error")[0]).toBe("none");
  expect(app.texts("id:s-result")[0]).toBe("none");
  expect(app.texts("id:s-last")[0]).toBe("none");
  expect(app.texts("id:s-plays")[0]).toBe("none");
  const loadedSrcs = loads.map((c) => c.src).sort();

  // Each palette button plays its own tone at default volume 1 and rate 1.
  const buttons: ReadonlyArray<readonly [string, string]> = [
    ["play-click", "click"],
    ["play-toggle", "toggle"],
    ["play-open", "open"],
    ["play-close", "close"],
    ["play-success", "success"],
    ["play-error", "error"],
  ];
  for (const [id, name] of buttons) {
    await app.press(`id:${id}`);
    await app.waitUntil(() => app.texts("id:s-last")[0] === name, { timeout: 2000 });
    expect(app.texts("id:s-result")[0]).toBe("true");
  }
  await app.waitUntil(() => app.texts("id:s-plays")[0] === buttons.map(([, n]) => `${n}:1:1`).join("|"));
  audio = app.audio();
  let plays = audio.filter((c) => c.command === "play");
  expect(plays.length).toBe(6);
  expect(plays.every((c) => c.volume === 1 && c.rate === 1)).toBe(true);
  expect(plays.map((c) => c.src).sort()).toEqual(loadedSrcs);
  const clickSrc = plays[0]!.src;

  // Per-call volume × rate, then clamping to [0,1] and [0.5,2].
  await app.press("id:play-mid");
  await app.waitUntil(() => (app.texts("id:s-plays")[0] ?? "").endsWith("|click:0.5:1.5"));
  expect(app.texts("id:s-result")[0]).toBe("true");
  audio = app.audio();
  plays = audio.filter((c) => c.command === "play");
  expect(plays[plays.length - 1]!.volume).toBe(0.5);
  expect(plays[plays.length - 1]!.rate).toBe(1.5);

  await app.press("id:play-clamp");
  await app.waitUntil(() => (app.texts("id:s-plays")[0] ?? "").endsWith("|click:1:2"));
  audio = app.audio();
  plays = audio.filter((c) => c.command === "play");
  expect(plays[plays.length - 1]!.volume).toBe(1);
  expect(plays[plays.length - 1]!.rate).toBe(2);

  await app.press("id:play-slow");
  await app.waitUntil(() => (app.texts("id:s-plays")[0] ?? "").endsWith("|click:0.25:0.5"));
  audio = app.audio();
  plays = audio.filter((c) => c.command === "play");
  expect(plays[plays.length - 1]!.volume).toBe(0.25);
  expect(plays[plays.length - 1]!.rate).toBe(0.5);

  // Per-call silent and unknown names skip playback with no audio calls.
  const beforeSilent = app.audio().length;
  await app.press("id:play-silent");
  await app.waitUntil(() => app.texts("id:s-result")[0] === "false");
  await app.press("id:play-unknown");
  await app.waitUntil(() => app.texts("id:s-plays")[0] === "click:1:1|toggle:1:1|open:1:1|close:1:1|success:1:1|error:1:1|click:0.5:1.5|click:1:2|click:0.25:0.5");
  expect(app.texts("id:s-result")[0]).toBe("false");
  expect(app.audio().length).toBe(beforeSilent);

  // Master volume is reactive and multiplies per-call volume; out-of-range clamps.
  await app.press("id:vol-half");
  await app.waitUntil(() => app.texts("id:s-status")[0] === "ready:true:loaded:6:unavail:false:enabled:true:volume:0.5:readyCalls:1:show:true");
  await app.press("id:play-click");
  await app.waitUntil(() => (app.texts("id:s-plays")[0] ?? "").endsWith("|click:0.5:1"));
  audio = app.audio();
  plays = audio.filter((c) => c.command === "play");
  expect(plays[plays.length - 1]!.volume).toBe(0.5);
  expect(plays[plays.length - 1]!.rate).toBe(1);

  await app.press("id:play-mid");
  await app.waitUntil(() => (app.texts("id:s-plays")[0] ?? "").endsWith("|click:0.25:1.5"));
  audio = app.audio();
  plays = audio.filter((c) => c.command === "play");
  expect(plays[plays.length - 1]!.volume).toBe(0.25);
  expect(plays[plays.length - 1]!.rate).toBe(1.5);

  await app.press("id:vol-over");
  await app.waitUntil(() => app.texts("id:s-status")[0] === LOADED_SIX);
  await app.press("id:vol-under");
  await app.waitUntil(() => app.texts("id:s-status")[0] === "ready:true:loaded:6:unavail:false:enabled:true:volume:0:readyCalls:1:show:true");
  const beforeZero = app.audio().length;
  await app.press("id:play-click");
  await app.waitUntil(() => app.texts("id:s-result")[0] === "false");
  expect(app.audio().length).toBe(beforeZero);
  expect(app.texts("id:s-plays")[0]).not.toContain("click:0:1");

  await app.press("id:vol-full");
  await app.waitUntil(() => app.texts("id:s-status")[0] === LOADED_SIX);
  await app.press("id:play-click");
  await app.waitUntil(() => (app.texts("id:s-plays")[0] ?? "").endsWith("|click:1:1"));
  expect(app.texts("id:s-result")[0]).toBe("true");

  // Muting stops every loaded sound and plays nothing; re-enabling restores playback.
  const beforeMute = app.audio().length;
  await app.press("id:toggle-enabled");
  await app.waitUntil(() => (app.texts("id:s-status")[0] ?? "").includes(":enabled:false:"));
  audio = app.audio();
  expect(audio.length).toBe(beforeMute + 6);
  const muteStops = audio.slice(beforeMute);
  expect(muteStops.every((c) => c.command === "stop")).toBe(true);
  expect(muteStops.map((c) => c.src).sort()).toEqual(loadedSrcs);

  const beforeMutedPlay = app.audio().length;
  await app.press("id:play-click");
  await app.waitUntil(() => app.texts("id:s-result")[0] === "false");
  expect(app.audio().length).toBe(beforeMutedPlay);

  await app.press("id:toggle-enabled");
  await app.waitUntil(() => app.texts("id:s-status")[0] === LOADED_SIX);
  await app.press("id:play-click");
  await app.waitUntil(() => app.texts("id:s-result")[0] === "true");
  audio = app.audio();
  plays = audio.filter((c) => c.command === "play");
  expect(plays[plays.length - 1]!.volume).toBe(1);
  expect(plays[plays.length - 1]!.rate).toBe(1);

  // stop(name) and stop() call Sound.stop on the decoded handles.
  const beforeStopClick = app.audio().length;
  await app.press("id:stop-click");
  audio = app.audio();
  expect(audio.length).toBe(beforeStopClick + 1);
  expect(audio[audio.length - 1]!.command).toBe("stop");
  expect(audio[audio.length - 1]!.src).toBe(clickSrc);

  const beforeStopAll = app.audio().length;
  await app.press("id:stop-all");
  audio = app.audio();
  expect(audio.length).toBe(beforeStopAll + 6);
  const stops = audio.slice(beforeStopAll);
  expect(stops.every((c) => c.command === "stop")).toBe(true);
  expect(stops.map((c) => c.src).sort()).toEqual(loadedSrcs);

  // Unmounting disposes all six decoded sounds and resets provider config.
  const beforeUnmount = app.audio().length;
  await app.press("id:unmount");
  await app.waitUntil(
    () => app.texts("id:s-status")[0] === "ready:false:loaded:0:unavail:false:enabled:true:volume:1:readyCalls:1:show:false",
    { timeout: 2000 }
  );
  audio = app.audio();
  expect(audio.length).toBe(beforeUnmount + 6);
  const unloads = audio.slice(beforeUnmount);
  expect(unloads.every((c) => c.command === "unload")).toBe(true);
  expect(unloads.map((c) => c.src).sort()).toEqual(loadedSrcs);
});

test("ToneSoundProvider preload={false} loads lazily and queues the first play with its options", async () => {
  const app = await open("./entries/sound-lazy.tsx", { colorScheme: "light", width: 800, height: 520 });
  await app.waitFor("text:Lazy sound fixtures", { timeout: 3000 });
  await app.waitUntil(() => app.texts("id:l-status")[0] === "ready:false:loaded:0:readyCalls:0:show:true");
  expect(app.audio().length).toBe(0);

  // First play returns false while the tone decodes, then plays once loaded.
  await app.press("id:lazy-success");
  await app.waitUntil(() => app.texts("id:l-result")[0] === "false");
  await app.waitUntil(() => app.texts("id:l-plays")[0] === "success:1:1", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:l-last")[0] === "success");
  expect(app.texts("id:l-status")[0]).toBe("ready:false:loaded:1:readyCalls:0:show:true");
  expect(app.texts("id:l-result")[0]).toBe("false");
  let audio = app.audio();
  expect(audio.map((c) => c.command)).toEqual(["load", "play"]);
  expect(audio[1]!.volume).toBe(1);
  expect(audio[1]!.rate).toBe(1);
  expect(audio[1]!.src).toBe(audio[0]!.src);
  const successSrc = audio[0]!.src;

  // Second play is synchronous now, no extra load.
  await app.press("id:lazy-success");
  await app.waitUntil(() => app.texts("id:l-result")[0] === "true");
  await app.waitUntil(() => app.texts("id:l-plays")[0] === "success:1:1|success:1:1");
  audio = app.audio();
  expect(audio.length).toBe(3);
  expect(audio[2]!.command).toBe("play");
  expect(audio[2]!.volume).toBe(1);
  expect(audio[2]!.rate).toBe(1);

  // Options on a lazy play are applied after decode (volume 0.4, rate 1.25).
  await app.press("id:lazy-toggle");
  await app.waitUntil(() => app.texts("id:l-result")[0] === "false");
  await app.waitUntil(() => app.texts("id:l-plays")[0] === "success:1:1|success:1:1|toggle:0.4:1.25", { timeout: 2000 });
  expect(app.texts("id:l-last")[0]).toBe("toggle");
  expect(app.texts("id:l-status")[0]).toBe("ready:false:loaded:2:readyCalls:0:show:true");
  audio = app.audio();
  expect(audio.length).toBe(5);
  expect(audio[3]!.command).toBe("load");
  expect(audio[4]!.command).toBe("play");
  expect(audio[4]!.volume).toBe(0.4);
  expect(audio[4]!.rate).toBe(1.25);
  expect(audio[4]!.src).toBe(audio[3]!.src);
  const toggleSrc = audio[3]!.src;
  expect(toggleSrc).not.toBe(successSrc);

  await app.press("id:lazy-toggle");
  await app.waitUntil(() => app.texts("id:l-result")[0] === "true");
  await app.waitUntil(
    () => app.texts("id:l-plays")[0] === "success:1:1|success:1:1|toggle:0.4:1.25|toggle:0.4:1.25"
  );
  audio = app.audio();
  expect(audio.length).toBe(6);
  expect(audio[5]!.command).toBe("play");
  expect(audio[5]!.volume).toBe(0.4);
  expect(audio[5]!.rate).toBe(1.25);

  await app.press("id:lazy-click");
  await app.waitUntil(() => app.texts("id:l-result")[0] === "false");
  await app.waitUntil(() => (app.texts("id:l-plays")[0] ?? "").endsWith("|click:1:1"), { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:l-status")[0] === "ready:false:loaded:3:readyCalls:0:show:true");
  audio = app.audio();
  expect(audio.length).toBe(8);
  expect(audio[6]!.command).toBe("load");
  expect(audio[7]!.command).toBe("play");
  expect(audio[7]!.volume).toBe(1);
  expect(audio[7]!.rate).toBe(1);
  const loadedSrcs = [audio[0]!.src, audio[3]!.src, audio[6]!.src].sort();

  // Unmount frees the three lazy-decoded sounds; onReady never fired.
  const beforeUnmount = app.audio().length;
  await app.press("id:lazy-unmount");
  await app.waitUntil(() => app.texts("id:l-status")[0] === "ready:false:loaded:0:readyCalls:0:show:false", { timeout: 2000 });
  audio = app.audio();
  expect(audio.length).toBe(beforeUnmount + 3);
  const unloads = audio.slice(beforeUnmount);
  expect(unloads.every((c) => c.command === "unload")).toBe(true);
  expect(unloads.map((c) => c.src).sort()).toEqual(loadedSrcs);
  expect(app.texts("id:l-error")[0]).toBe("none");
});

test("ToneSoundProvider isolates a decode failure, keeps the other tones and never throws", async () => {
  const app = await open("./entries/sound-error.tsx", { colorScheme: "light", width: 800, height: 480 });
  await app.waitFor("text:Error sound fixtures", { timeout: 3000 });
  await app.waitUntil(() => app.texts("id:e-status")[0] === "ready:true:loaded:5:readyCalls:1:unavailable:false", {
    timeout: 3000,
  });

  // The invalid click override fails to decode; onError and error() report it.
  expect(app.texts("id:e-error")[0]).toBe("click:decode");
  expect(app.texts("id:e-errors")[0]).toBe("click:decode");
  expect(app.texts("id:e-message")[0]).not.toBe("none");
  expect(app.texts("id:e-message")[0]!.length).toBeGreaterThan(0);
  expect(app.texts("id:e-plays")[0]).toBe("none");
  expect(app.texts("id:e-result")[0]).toBe("none");
  let audio = app.audio();
  expect(audio.some((c) => c.command === "play")).toBe(false);
  const loadCalls = audio.filter((c) => c.command === "load");
  expect(loadCalls.length).toBeGreaterThanOrEqual(5);

  // Playing the failed tone returns false without retrying or emitting audio/errors.
  const beforeBad = app.audio().length;
  await app.press("id:bad-click");
  await app.waitUntil(() => app.texts("id:e-result")[0] === "false");
  expect(app.audio().length).toBe(beforeBad);
  expect(app.texts("id:e-errors")[0]).toBe("click:decode");
  expect(app.texts("id:e-plays")[0]).toBe("none");

  // The remaining five tones still play normally.
  await app.press("id:good-success");
  await app.waitUntil(() => app.texts("id:e-result")[0] === "true");
  await app.waitUntil(() => app.texts("id:e-plays")[0] === "success:1:1");
  audio = app.audio();
  const plays = audio.filter((c) => c.command === "play");
  expect(plays.length).toBe(1);
  expect(plays[0]!.volume).toBe(1);
  expect(plays[0]!.rate).toBe(1);
  expect(audio.some((c) => c.command === "load" && c.src === plays[0]!.src)).toBe(true);
  expect(app.texts("id:e-error")[0]).toBe("click:decode");
  expect(app.texts("id:e-errors")[0]).toBe("click:decode");
});
