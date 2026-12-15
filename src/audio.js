// Son entièrement synthétisé (aucun fichier audio) : musique d'ambiance lo-fi + bruitages.
let ctx = null, master = null, music = null, sfx = null, timer = null, muted = false;

export function initAudio(startMuted) {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { ctx = new AC(); } catch { return; }
  master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(master);
  music = ctx.createGain(); music.gain.value = 0; music.connect(lp);
  sfx = ctx.createGain(); sfx.gain.value = 0.35; sfx.connect(master);
  muted = !!startMuted;
  startMusic();
  setMuted(muted);
}

export function setMuted(m) {
  muted = m;
  if (!ctx) return;
  if (ctx.state === 'suspended' && !m) ctx.resume();
  const t = ctx.currentTime;
  music.gain.cancelScheduledValues(t);
  music.gain.setTargetAtTime(m ? 0 : 0.11, t, 0.6);
  sfx.gain.setTargetAtTime(m ? 0 : 0.35, t, 0.05);
}
export const isMuted = () => muted || !ctx;
let t0 = 0;
export function beatPhase() { return ctx ? (((ctx.currentTime - t0) / (BEAT * 2)) % 1 + 1) % 1 : 0; }

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
// Cmaj7 - Am7 - Fmaj7 - G6 (doux, façon lo-fi)
const CHORDS = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 52, 59]];
const ARP = [0, 2, 1, 3, 2, 1, 3, 2];
const BEAT = 60 / 76 / 2; // croches à 76 bpm

function note(freq, start, dur, type, vol, dest) {
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(vol, start + Math.min(0.08, dur * 0.3));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g); g.connect(dest); o.start(start); o.stop(start + dur + 0.05);
}

function startMusic() {
  let step = 0, next = ctx.currentTime + 0.1; t0 = next;
  const tick = () => {
    while (next < ctx.currentTime + 0.4) {
      const bar = Math.floor(step / 8) % CHORDS.length, ch = CHORDS[bar], s = step % 8;
      if (s === 0) {
        ch.forEach((n) => note(midi(n), next, BEAT * 8.2, 'sine', 0.09, music));
        note(midi(ch[0] - 12), next, BEAT * 7, 'triangle', 0.12, music);
      }
      const n = ch[ARP[s]] + 12;
      if (s !== 5) note(midi(n), next, BEAT * 1.6, 'triangle', 0.05, music);
      next += BEAT; step++;
    }
  };
  tick(); timer = setInterval(tick, 120);
}

export function blip() {
  if (isMuted()) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(1300, t + 0.06);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  o.connect(g); g.connect(sfx); o.start(t); o.stop(t + 0.1);
}
export function pop() {
  if (isMuted()) return;
  const t = ctx.currentTime;
  [[660, 0], [990, 0.07]].forEach(([f, d]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.35, t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.16);
    o.connect(g); g.connect(sfx); o.start(t + d); o.stop(t + d + 0.2);
  });
}
export function boing() {
  if (isMuted()) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.12); o.frequency.exponentialRampToValueAtTime(160, t + 0.35);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  o.connect(g); g.connect(sfx); o.start(t); o.stop(t + 0.45);
}
export function whoosh() {
  if (isMuted()) return;
  const t = ctx.currentTime, len = 0.5, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(1800, t + len); bp.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = 0.18;
  src.connect(bp); bp.connect(g); g.connect(sfx); src.start(t);
}
