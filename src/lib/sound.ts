/** Each note is its pitch, when it starts, how long it lasts and how loud it is. */
const sounds = {
  bloop: [[660, 0, 0.06, 0.04]],
  chime: [[523, 0, 0.09, 0.05], [784, 0.08, 0.14, 0.045]],
  knock: [[120, 0, 0.07, 0.06], [84, 0.05, 0.09, 0.05]],
  // One step higher for each rarity the light climbs through.
  common: [[330, 0, 0.12, 0.035]],
  uncommon: [[415, 0, 0.12, 0.035]],
  rare: [[523, 0, 0.14, 0.04]],
  legendary: [[659, 0, 0.1, 0.04], [831, 0.08, 0.2, 0.04]],
  shiny: [[784, 0, 0.08, 0.045], [988, 0.08, 0.08, 0.045], [1319, 0.16, 0.08, 0.045], [1568, 0.24, 0.12, 0.045], [1976, 0.34, 0.3, 0.035]],
  fanfare: [[523, 0, 0.1, 0.05], [659, 0.1, 0.1, 0.05], [784, 0.2, 0.1, 0.05], [1047, 0.3, 0.32, 0.05]],
} satisfies Record<string, [number, number, number, number][]>;
export type SoundKind = keyof typeof sounds;

const guestKey = "fridgequest.sound.guest";

export function soundStorageKey(userId: string | null) {
  return userId ? `fridgequest.sound.${userId}` : guestKey;
}

export function readSoundOn(userId: string | null, storage?: Pick<Storage, "getItem">) {
  const store = storage ?? (typeof localStorage === "undefined" ? null : localStorage);
  if (!store) return false;
  return store.getItem(soundStorageKey(userId)) === "on";
}

export function writeSoundOn(
  userId: string | null,
  on: boolean,
  storage?: Pick<Storage, "setItem">,
) {
  const store = storage ?? (typeof localStorage === "undefined" ? null : localStorage);
  store?.setItem(soundStorageKey(userId), on ? "on" : "off");
}

let enabled = false;
let context: AudioContext | null = null;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

export function soundEnabled() {
  return enabled;
}

function audio() {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context ??= new Ctor();
  return context;
}

function tone(ctx: AudioContext, frequency: number, start: number, duration: number, gain: number) {
  const oscillator = ctx.createOscillator();
  const amp = ctx.createGain();
  oscillator.type = "square";
  oscillator.frequency.value = frequency;
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.001, start + duration);
  oscillator.connect(amp);
  amp.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

export function playSound(kind: SoundKind) {
  if (!enabled) return;
  const ctx = audio();
  if (!ctx) return;
  void ctx.resume();
  const now = ctx.currentTime;
  for (const [pitch, start, length, gain] of sounds[kind]) tone(ctx, pitch, now + start, length, gain);
}
