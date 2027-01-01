import { loadStoredSettings } from '@/shared/lib/settings-storage';

export type TdSound =
  'place' | 'upgrade' | 'sell' | 'shot' | 'wave' | 'win' | 'lose' | 'error';

/** Notes (Hz) and length (s) per sound. Synthesized, so no audio assets ship. */
const TONES: Record<
  TdSound,
  { notes: number[]; length: number; type: OscillatorType }
> = {
  place: { notes: [330, 440], length: 0.09, type: 'triangle' },
  upgrade: { notes: [440, 587, 740], length: 0.08, type: 'triangle' },
  sell: { notes: [440, 294], length: 0.08, type: 'triangle' },
  shot: { notes: [880], length: 0.03, type: 'square' },
  wave: { notes: [262, 330, 392], length: 0.12, type: 'sawtooth' },
  win: { notes: [392, 494, 587, 784], length: 0.14, type: 'triangle' },
  lose: { notes: [294, 233, 175], length: 0.2, type: 'sawtooth' },
  error: { notes: [180, 150], length: 0.08, type: 'square' },
};

/** Master level kept low so effects never startle. */
const LEVEL = 0.06;

let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Plays a short synthesized effect when the player has sound enabled. */
export function playTdSound(sound: TdSound): void {
  if (!(loadStoredSettings().soundEnabled ?? false)) return;
  const audio = context();
  if (!audio) return;
  const { notes, length, type } = TONES[sound];
  const start = audio.currentTime;
  notes.forEach((freq, i) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const at = start + i * length;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(LEVEL, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + length);
  });
}
