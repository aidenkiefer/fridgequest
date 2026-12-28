export type SoundKind = "bloop" | "chime";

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
  if (kind === "chime") {
    tone(ctx, 523, now, 0.09, 0.05);
    tone(ctx, 784, now + 0.08, 0.14, 0.045);
    return;
  }
  tone(ctx, 660, now, 0.06, 0.04);
}
