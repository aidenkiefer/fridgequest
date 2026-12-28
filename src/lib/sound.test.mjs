import assert from "node:assert/strict";
import test from "node:test";
import { readSoundOn, soundStorageKey, writeSoundOn } from "./sound.ts";

test("sounds stay muted until a user turns them on", () => {
  const memory = new Map();
  const storage = {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
  };

  assert.equal(soundStorageKey("chef-1"), "fridgequest.sound.chef-1");
  assert.equal(readSoundOn("chef-1", storage), false);
  writeSoundOn("chef-1", true, storage);
  assert.equal(readSoundOn("chef-1", storage), true);
  assert.equal(readSoundOn("chef-2", storage), false);
});
