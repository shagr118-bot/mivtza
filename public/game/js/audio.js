// Small synthesized sounds (no audio files) + an original gentle background tune
let ctx = null, master = null, musicGain = null, musicOn = false, musicTimer = 0;
export const sound = { on: true, music: true };
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); musicGain = ctx.createGain(); musicGain.gain.value = 0.08; musicGain.connect(master); } catch (e) { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(f, d, at = 0, type = 'triangle', vol = 0.25, slide = 0, dest) {
  const c = ac(); if (!c || !sound.on) return; const t = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f * slide), t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(dest || master); o.start(t); o.stop(t + d + 0.05);
}
function noise(d, at = 0, vol = 0.15, freq = 1200) {
  const c = ac(); if (!c || !sound.on) return; const t = c.currentTime + at;
  const b = c.createBuffer(1, Math.floor(c.sampleRate * d), c.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
  const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(master); s.start(t);
}
const vary = () => 0.94 + Math.random() * 0.12; // small pitch change so sounds never repeat exactly
export const sfx = {
  pop: () => tone(520 * vary(), 0.12, 0, 'sine', 0.3, 1.8),
  star: () => { const v = vary(); [880, 1175, 1568].forEach((f, i) => tone(f * v, 0.25, i * 0.07, 'triangle', 0.18)); },
  kiss: () => { tone(900 * vary(), 0.09, 0, 'sine', 0.2, 0.6); noise(0.06, 0.02, 0.08, 3000); },
  coin: () => { tone(1320 * vary(), 0.08, 0, 'square', 0.08); tone(1760 * vary(), 0.3, 0.07, 'triangle', 0.15); },
  water: () => { for (let i = 0; i < 5; i++) tone(500 + Math.random() * 600, 0.08, i * 0.05, 'sine', 0.08, 1.6); noise(0.3, 0, 0.05, 900); },
  whoosh: () => noise(0.25, 0, 0.12, 700),
  step: () => tone(160 * vary(), 0.05, 0, 'sine', 0.05, 0.7),
  boop: () => tone(300, 0.18, 0, 'sine', 0.2, 0.6),
  talk: () => { for (let i = 0; i < 4; i++) tone(380 + Math.random() * 260, 0.06, i * 0.07, 'sine', 0.06); },
  baby: () => { tone(700, 0.35, 0, 'sine', 0.12, 1.4); tone(900, 0.4, 0.35, 'sine', 0.1, 0.8); },
  fanfare: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? 0.6 : 0.18, i * 0.13, 'triangle', 0.2)); },
  tick: () => tone(1000, 0.04, 0, 'square', 0.05),
};
// gentle original tune (pentatonic), looped
const MEL = [0, 2, 4, 7, 4, 2, 4, 9, 7, 4, 2, 0, 2, 4, 2, -3];
const base = 392;
export function setMusic(on) {
  sound.music = on; clearInterval(musicTimer); musicTimer = 0;
  if (!on) return; const c = ac(); if (!c) return;
  let i = 0;
  musicTimer = setInterval(() => {
    if (!sound.on || !sound.music || document.hidden) return;
    const n = MEL[i % MEL.length]; tone(base * Math.pow(2, n / 12), 0.5, 0, 'sine', 0.5, 0, musicGain);
    if (i % 4 === 0) tone(base / 2 * Math.pow(2, [0, -3, -5, -7][(i / 4) % 4] / 12), 1.4, 0, 'triangle', 0.35, 0, musicGain);
    i++;
  }, 420);
}
// spoken words for players who don't read yet (uses the computer's Hebrew voice when it has one)
let heVoice = null;
function pickVoice() { const v = (window.speechSynthesis && speechSynthesis.getVoices()) || []; heVoice = v.find(x => /^he|iw/i.test(x.lang)) || null; }
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
export function speak(text, on) {
  if (!on || !window.speechSynthesis || !heVoice) return false;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = heVoice; u.lang = heVoice.lang; u.rate = 0.95; u.pitch = 1.15; speechSynthesis.speak(u); return true; } catch (e) { return false; }
}
export const hasVoice = () => !!heVoice;
