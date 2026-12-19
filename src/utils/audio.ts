// Mobile-safe Web Audio API note preview (handles iOS Safari resume + silent switch)

let audioCtx: AudioContext | null = null;
let iosAudioUnlocked = false;

// Tiny 44-byte silent WAV to unlock iOS Safari media audio channel on first tap
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function unlockMobileAudio(): void {
  if (typeof window === 'undefined' || iosAudioUnlocked) return;
  iosAudioUnlocked = true;

  // iOS 17+ AudioSession API: play sound even when hardware Silent switch is on
  try {
    const nav = navigator as unknown as { audioSession?: { type: string } };
    if (nav.audioSession) {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // ignore if unsupported
  }

  // Fallback silent HTMLAudioElement unlock for older iOS Safari
  try {
    const audio = new Audio(SILENT_WAV_DATA_URI);
    audio.setAttribute('playsinline', 'true');
    void audio.play().catch(() => {});
  } catch {
    // ignore
  }
}

async function getAudioContext(): Promise<AudioContext | null> {
  if (typeof window === 'undefined') return null;
  unlockMobileAudio();

  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }

  if (audioCtx.state === 'suspended') {
    try {
      await audioCtx.resume();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

/**
 * Play a warm plucked string / harmonium-like tone for a semitone offset from base shruti (default C4 = 261.63 Hz).
 */
export async function playSwaraTone(
  semitoneOffset: number,
  tonicMidi = 60,
  durationSec = 0.55
): Promise<void> {
  const ctx = await getAudioContext();
  if (!ctx) return;

  const midi = tonicMidi + semitoneOffset;
  const freq = 440 * Math.pow(2, (midi - 69) / 12);
  const now = ctx.currentTime;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);

  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);

  const osc2Gain = ctx.createGain();
  osc2Gain.gain.setValueAtTime(0.18, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(2600, freq * 5), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.8), now + durationSec);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.24, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + durationSec + 0.02);
  osc2.stop(now + durationSec + 0.02);
}

/**
 * Preview a sequence of swara scale tokens (arohanam / avarohanam) cleanly.
 */
export function playScalePreview(
  tokens: string[],
  swaraSemitoneMap: Record<string, number>,
  tonicMidi = 60,
  stepMs = 260,
  onNoteIndex?: (index: number | null) => void
): () => void {
  let cancelled = false;
  const timers: number[] = [];

  // Prime/unlock AudioContext synchronously on user tap
  void getAudioContext().then((ctx) => {
    if (!ctx || cancelled) return;

    tokens.forEach((tok, idx) => {
      const t = window.setTimeout(() => {
        if (cancelled) return;
        const base = tok.replace(/['.]/g, '');
        let semi = swaraSemitoneMap[base] ?? 0;
        if (tok.endsWith("'")) semi += 12;
        if (tok.endsWith('.')) semi -= 12;
        void playSwaraTone(semi, tonicMidi, 0.42);
        onNoteIndex?.(idx);
      }, idx * stepMs);
      timers.push(t);
    });

    const endTimer = window.setTimeout(() => {
      if (!cancelled) onNoteIndex?.(null);
    }, tokens.length * stepMs + 250);
    timers.push(endTimer);
  });

  return () => {
    cancelled = true;
    timers.forEach((id) => window.clearTimeout(id));
    onNoteIndex?.(null);
  };
}
