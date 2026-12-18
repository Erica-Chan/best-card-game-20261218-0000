// Tiny WebAudio storybook sounds: card snaps, chain chimes that climb with
// the foxfire, soft thuds for clashes. No audio files, no network.
let ctx = null;
export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.12, type = "sine", gain = 0.08, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  play(muted) { if (!muted) { tone(520, 0.09, "triangle", 0.07, 760); tone(1040, 0.06, "sine", 0.04, null, 0.03); } },
  chain(muted, chain) {
    if (muted) return;
    const base = 523 * Math.pow(1.122, Math.min(6, chain));
    tone(base, 0.16, "sine", 0.09);
    tone(base * 1.5, 0.2, "sine", 0.07, null, 0.07);
    tone(base * 2, 0.24, "triangle", 0.05, null, 0.14);
  },
  hit(muted) { if (!muted) tone(150, 0.14, "square", 0.05, 70); },
  life(muted) { if (!muted) { tone(220, 0.2, "sawtooth", 0.05, 110); tone(440, 0.12, "triangle", 0.05, 330, 0.05); } },
  heal(muted) { if (!muted) { tone(659, 0.14, "sine", 0.06); tone(880, 0.18, "sine", 0.06, null, 0.09); } },
  draw(muted) { if (!muted) tone(880, 0.07, "triangle", 0.04, 1180); },
  win(muted) { if (!muted) [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, "triangle", 0.08, null, i * 0.13)); },
  loss(muted) { if (!muted) [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, "triangle", 0.07, null, i * 0.16)); },
  select(muted) { if (!muted) tone(740, 0.05, "sine", 0.03); },
  denied(muted) { if (!muted) tone(180, 0.12, "square", 0.04, 140); },
};
