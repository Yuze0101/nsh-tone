import { expect, open, test } from "nsh/test";

test("ToneAudioPlayer reports ERR_ACCESS_DENIED as a role=alert error line and onAudioError", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 600, height: 500, platform: "linux" });
  await app.waitFor("text:Audio capability denied", { timeout: 3000 });
  // The declared capabilities deny audio, so constructing the NSH AudioPlayer throws ERR_ACCESS_DENIED.
  expect(app.texts("id:denied-errors")[0]).toBe("ERR_ACCESS_DENIED");
  expect(app.texts("id:denied-plays")[0]).toBe("false");
  expect(app.accessibility("role:alert")!.name).toBe("Audio playback failed. Please try again.");
  expect(app.texts("id:denied-error")[0]).toBe("Audio playback failed. Please try again.");
  expect(app.texts("id:denied-title")[0]).toBe("Denied source");
  expect(app.accessibility("id:denied-play")!.label).toBe("Play audio");
  expect(app.texts("id:denied-error").join("")).not.toBe("");

  // Pressing play retries construction, fails the same way, and reports once more without hanging.
  await app.press("id:denied-play");
  await app.wait(50);
  expect(app.texts("id:denied-errors")[0]).toBe("ERR_ACCESS_DENIED|ERR_ACCESS_DENIED");
  expect(app.texts("id:denied-plays")[0]).toBe("false|false");
  expect(app.accessibility("id:denied-play")!.label).toBe("Play audio");
  expect(app.audio().length).toBe(0);
});
