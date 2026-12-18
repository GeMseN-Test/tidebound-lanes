// audio.js — tiny WebAudio synth: no files, no network, all harbour noise
// made from oscillators. One job: sound for play, win, loss and UI.

let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() { return muted; }
// Sounds only ever start from a click or key, so autoplay rules never bite.

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  amp.gain.setValueAtTime(gain, ac.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.02);
}

function noiseBurst(start, dur, gain = 0.08) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(ac.currentTime + start);
}

export const sounds = {
  pick() { tone(660, 0, 0.08, 'triangle', 0.06); },
  play() { noiseBurst(0, 0.18, 0.1); tone(392, 0.02, 0.16, 'triangle', 0.1); tone(587, 0.09, 0.18, 'triangle', 0.08); },
  recall() { tone(523, 0, 0.1, 'triangle', 0.06); tone(349, 0.07, 0.12, 'triangle', 0.06); },
  denied() { tone(160, 0, 0.18, 'square', 0.05); },
  splash() { noiseBurst(0, 0.45, 0.16); tone(196, 0.05, 0.4, 'sine', 0.12); },
  hit() { noiseBurst(0, 0.25, 0.18); tone(98, 0, 0.35, 'sine', 0.2); },
  heal() { tone(523, 0, 0.2, 'sine', 0.08); tone(784, 0.12, 0.3, 'sine', 0.08); },
  turn() { tone(440, 0, 0.12, 'triangle', 0.07); tone(440, 0.16, 0.12, 'triangle', 0.07); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.5, 'triangle', 0.12)); noiseBurst(0.5, 0.6, 0.06); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.55, 'sine', 0.12)); noiseBurst(0.2, 0.8, 0.1); },
};
