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
// original background music, generated live: a different mood for every place
const N = (root, semis) => root * Math.pow(2, semis / 12);
const THEMES = {
  home: { bpm: 92, root: 392, lead: 'sine', vol: 0.5, prog: [0, -5, -3, -7], scale: [0, 2, 4, 7, 9, 12], mel: [0, 2, 4, null, 7, 4, 2, null, 4, 7, 9, 7, 4, 2, 0, null], pad: true },
  street: { bpm: 100, root: 440, lead: 'triangle', vol: 0.42, prog: [0, -3, -7, -5], scale: [0, 2, 4, 7, 9, 12], mel: [12, 9, 7, 9, 12, null, 9, 7, 4, 7, 9, null, 7, 4, 2, null], bells: true, tick: true },
  school: { bpm: 116, root: 349, lead: 'square', vol: 0.18, prog: [0, 5, -3, 7], scale: [0, 2, 4, 5, 7, 9, 12], mel: [0, 4, 7, 4, 5, 9, 7, null, 4, 7, 12, 7, 5, 4, 2, null], bounce: true },
  grocery: { bpm: 108, root: 330, lead: 'triangle', vol: 0.4, prog: [0, -5, -3, 2], scale: [0, 2, 4, 7, 9], mel: [7, null, 4, 7, 9, null, 7, 4, 2, 4, null, 0, 2, null, 4, null], swing: true, bounce: true, tick: true },
  library: { bpm: 66, root: 294, lead: 'sine', vol: 0.38, prog: [0, -2, -4, -7], scale: [0, 2, 3, 7, 9, 12], mel: [0, null, 3, null, 7, null, 9, 7, 3, null, 2, null, 0, null, null, null], pad: true, arp: true },
  game: { bpm: 132, root: 392, lead: 'square', vol: 0.16, prog: [0, -3, -5, -7], scale: [0, 2, 4, 7, 9, 12], mel: [0, 4, 7, 12, 7, 4, 9, 7, 4, 7, 12, 14, 12, 9, 7, 4], bounce: true, tick: true },
};
let theme = 'home', step = 0, nextT = 0, lookTimer = 0;
export function setTheme(name) {
  if (!THEMES[name] || name === theme) return; theme = name;
  const c = ac(); if (!c || !musicGain) return; const t = c.currentTime;
  musicGain.gain.cancelScheduledValues(t); musicGain.gain.setValueAtTime(musicGain.gain.value, t); musicGain.gain.linearRampToValueAtTime(0.0001, t + 0.5); musicGain.gain.linearRampToValueAtTime(0.09, t + 1.4);
  step = 0; nextT = t + 0.55;
}
function scheduleStep(T, at) {
  const th = THEMES[theme], bar = Math.floor(step / 16), beat = step % 16, chord = th.prog[bar % th.prog.length];
  const swing = th.swing && beat % 2 ? 0.06 : 0;
  // melody, with a little variation each time round
  let m = th.mel[beat]; if (m !== null && bar % 4 === 3 && Math.random() < 0.35) m = th.scale[Math.floor(Math.random() * th.scale.length)];
  if (m !== null) tone(N(th.root, m + (bar % 2 && th.bells ? 12 : 0)), th.bells ? 0.7 : 0.38, at + swing, th.lead, th.vol, 0, musicGain);
  if (th.bells && beat % 4 === 2) tone(N(th.root, 24 + th.scale[(beat + bar) % th.scale.length]), 0.5, at + 0.05, 'sine', 0.12, 0, musicGain);
  // bass
  if (beat % 4 === 0 || (th.bounce && beat % 4 === 2)) tone(N(th.root / 4, chord + (th.bounce && beat % 4 === 2 ? 7 : 0)), th.bounce ? 0.25 : 0.9, at, 'triangle', 0.5, 0, musicGain);
  // a soft chord pad at the start of each bar
  if (th.pad && beat === 0) for (const k of [0, 4, 7]) tone(N(th.root / 2, chord + k), 2.4, at, 'sine', 0.12, 0, musicGain);
  if (th.arp && beat % 2 === 1) tone(N(th.root, chord + [0, 7, 12, 7][(beat >> 1) % 4]), 0.6, at, 'sine', 0.1, 0, musicGain);
  if (th.tick && beat % 2 === 0) { const c = ac(); const t0 = c.currentTime + at; const b = c.createBuffer(1, 800, c.sampleRate), ch = b.getChannelData(0); for (let k = 0; k < ch.length; k++) ch[k] = (Math.random() * 2 - 1) * (1 - k / ch.length); const s2 = c.createBufferSource(); s2.buffer = b; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000; const g = c.createGain(); g.gain.value = beat % 4 === 0 ? 0.18 : 0.08; s2.connect(f).connect(g).connect(musicGain); s2.start(t0); }
  step++;
}
export function setMusic(on) {
  sound.music = on; clearInterval(lookTimer); lookTimer = 0;
  if (!on) { if (musicGain) musicGain.gain.value = 0.0001; return; }
  const c = ac(); if (!c) return; musicGain.gain.value = 0.09; nextT = c.currentTime + 0.1;
  lookTimer = setInterval(() => { // schedule a little ahead so the music never stutters
    if (!sound.on || !sound.music || document.hidden) { nextT = ctx.currentTime + 0.1; return; }
    const spb = 60 / THEMES[theme].bpm / 4;
    while (nextT < ctx.currentTime + 0.3) { scheduleStep(nextT, nextT - ctx.currentTime); nextT += spb; }
  }, 60);
}
// spoken words: picks the most natural Hebrew voice the computer has, a woman's voice for Ima,
// teachers and girls, a man's voice for Abba and the Rebbe (Microsoft Edge has natural voices: Hila, Avri)
let voices = [];
function pickVoices() { voices = ((window.speechSynthesis && speechSynthesis.getVoices()) || []).filter(v => /^(he|iw)/i.test(v.lang)); }
if (window.speechSynthesis) { pickVoices(); speechSynthesis.onvoiceschanged = pickVoices; }
const FEMALE = /hila|carmit|female|woman|zira|lihi|אישה/i, MALE = /avri|asaf|male|man\b|david|אבי/i, NATURAL = /natural|online|neural|google/i;
function voiceFor(kind) {
  if (!voices.length) return null; const fem = kind !== 'm' && kind !== 'cm';
  const rank = v => (NATURAL.test(v.name) ? 4 : 0) + ((fem ? FEMALE : MALE).test(v.name) ? 2 : 0) + ((fem ? MALE : FEMALE).test(v.name) ? -3 : 0);
  return voices.slice().sort((a, b) => rank(b) - rank(a))[0];
}
export const naturalVoice = () => voices.some(v => NATURAL.test(v.name));
export const femaleVoice = () => voices.some(v => FEMALE.test(v.name));
// kind: 'f' woman (default), 'm' man, 'cf' girl, 'cm' boy
// natural voices from the server (made once, then kept); the browser's own voice is the fallback
const tts = { key: '', on: false, cache: new Map(), el: null, seq: 0 };
export function setTTS(key) { tts.key = key; if (!key) return; fetch('/api/tts', { headers: { 'x-family-key': key } }).then(r => r.ok ? r.json() : null).then(j => { tts.on = !!(j && j.ready); }).catch(() => { }); }
export const ttsReady = () => tts.on;
async function serverSay(text, kind) {
  const id = ++tts.seq, k = kind + '|' + text;
  let url = tts.cache.get(k);
  if (!url) { const r = await fetch('/api/tts', { method: 'POST', headers: { 'content-type': 'application/json', 'x-family-key': tts.key }, body: JSON.stringify({ text, kind }) }); if (!r.ok) throw new Error('tts ' + r.status); url = URL.createObjectURL(await r.blob()); tts.cache.set(k, url); }
  if (id !== tts.seq) return; // a newer line came meanwhile
  if (tts.el) tts.el.pause(); const a = new Audio(url); a.volume = 1; tts.el = a; await a.play();
}
export function speak(text, on, kind = 'f') {
  if (on && tts.on && text) { if (window.speechSynthesis) speechSynthesis.cancel(); serverSay(String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim(), kind).catch(() => { tts.fails = (tts.fails || 0) + 1; if (tts.fails >= 3) tts.on = false; speakLocal(text, on, kind); }); return true; }
  return speakLocal(text, on, kind);
}
function speakLocal(text, on, kind = 'f') {
  if (!on || !window.speechSynthesis || !voices.length) return false;
  try {
    speechSynthesis.cancel(); const v = voiceFor(kind), u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang;
    const nat = NATURAL.test(v.name), wantF = kind === 'f' || kind === 'cf', isF = FEMALE.test(v.name);
    u.rate = nat ? 0.98 : 0.92;
    u.pitch = kind === 'cf' || kind === 'cm' ? (nat ? 1.25 : 1.35) : wantF && !isF ? 1.45 : kind === 'm' && isF ? 0.75 : 1.0; // a higher voice for children
    speechSynthesis.speak(u); return true;
  } catch (e) { return false; }
}
export const hasVoice = () => voices.length > 0;
// classroom noise: children chatting quietly, now and then a giggle
let ambT = 0, amb = null;
export function setAmbience(kind) {
  if (kind === amb) return; amb = kind; clearInterval(ambT); ambT = 0; if (!kind) return;
  ambT = setInterval(() => {
    if (!sound.on || document.hidden) return; const c = ac(); if (!c) return;
    for (let k = 0; k < 2; k++) { if (Math.random() < 0.35) continue; const t = c.currentTime + Math.random() * 0.25, d = 0.08 + Math.random() * 0.14;
      const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = 'sawtooth'; const p = 260 + Math.random() * 180; o.frequency.setValueAtTime(p, t); o.frequency.linearRampToValueAtTime(p * (0.85 + Math.random() * 0.4), t + d);
      f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 1800; f.Q.value = 3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.022, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
      o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + d + 0.05); }
    if (Math.random() < 0.04) for (let k = 0; k < 4; k++) tone(600 + k * 90 + Math.random() * 60, 0.09, k * 0.1, 'sine', 0.035, 1.15);
  }, 140);
}
