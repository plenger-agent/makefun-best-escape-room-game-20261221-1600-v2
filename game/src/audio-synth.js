// audio-synth.js — every sound is synthesized with WebAudio. No files, no network.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, type = 'sine', gain = 0.12, slideTo = null) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime + t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + t0 + dur);
  g.gain.setValueAtTime(0, a.currentTime + t0);
  g.gain.linearRampToValueAtTime(gain, a.currentTime + t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
}

function noise(t0, dur, gain = 0.06, freq = 1200) {
  const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(a.currentTime + t0);
}

const SOUNDS = {
  click:  () => tone(660, 0, 0.07, 'triangle', 0.08),
  dial:   () => { tone(1180, 0, 0.05, 'square', 0.05); noise(0, 0.04, 0.03, 3000); },
  key:    () => tone(880, 0, 0.09, 'square', 0.06),
  buzz:   () => { tone(140, 0, 0.28, 'sawtooth', 0.10); tone(147, 0, 0.28, 'sawtooth', 0.08); },
  pickup: () => { tone(740, 0, 0.10, 'triangle', 0.10); tone(1108, 0.08, 0.14, 'triangle', 0.10); },
  chime:  () => { tone(784, 0, 0.16, 'sine', 0.10); tone(1175, 0.09, 0.22, 'sine', 0.09); },
  unlock: () => { noise(0, 0.12, 0.10, 500); tone(392, 0.05, 0.18, 'triangle', 0.12); tone(784, 0.16, 0.30, 'triangle', 0.12); },
  season: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.07, 0.24, 'triangle', 0.09)); noise(0, 0.35, 0.025, 900); },
  water:  () => { noise(0, 0.5, 0.09, 700); tone(500, 0, 0.4, 'sine', 0.05, 240); },
  bloom:  () => { [659, 880, 1108, 1318].forEach((f, i) => tone(f, i * 0.09, 0.32, 'sine', 0.10)); },
  win:    () => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, i * 0.12, 0.5, 'triangle', 0.12)); noise(0.5, 0.6, 0.04, 2000); },
};

export function playSound(name) {
  if (muted) return;
  const fn = SOUNDS[name];
  if (fn) { try { fn(); } catch { /* audio is decoration, never fatal */ } }
}
