/* ============================================================
   MERIDIAN//NET — NODE 7
   A fictional abandoned network. Vanilla JS, WebAudio, no deps.
   ============================================================ */
"use strict";

/* ---------------- Persistence ---------------- */
const SAVE_KEY = "meridian7-save-v1";
const state = Object.assign({
  sound: true,
  theme: "green",
  partA: false,      // LOCK I  — the word (decrypt fragment.enc)
  partB: false,      // LOCK II — the date (0314)
  partC: false,      // LOCK III — the song (sequence)
  endingSeen: false,
  mailRead: {},
  visitedVault: false,
}, JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"));
function save() { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }

/* ---------------- Audio engine (WebAudio) ---------------- */
const AudioFX = {
  ctx: null,
  hum: null,
  init() {
    if (this.ctx) return;
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no audio */ }
  },
  on() { return state.sound && this.ctx; },
  blip(freq, dur, type, gain) {
    if (!this.on()) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain || 0.03, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.04));
    o.connect(g).connect(this.ctx.destination);
    o.start(t); o.stop(t + (dur || 0.04));
  },
  key() { this.blip(1600 + Math.random() * 900, 0.025, "square", 0.02); },
  enter() { this.blip(700, 0.06, "square", 0.035); },
  beep(f) { this.blip(f || 1000, 0.09, "sine", 0.04); },
  padTone(i) { this.blip([440, 554, 659, 880][i], 0.28, "triangle", 0.06); },
  staticBurst(dur) {
    if (!this.on()) return;
    const t = this.ctx.currentTime, d = dur || 0.25;
    const len = Math.floor(this.ctx.sampleRate * d);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const g = this.ctx.createGain(); g.gain.value = 0.12;
    src.connect(g).connect(this.ctx.destination); src.start(t);
  },
  sea() {
    if (!this.on()) return;
    const t = this.ctx.currentTime, d = 6;
    const len = Math.floor(this.ctx.sampleRate * d);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { // brown-ish noise
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      ch[i] = last * 3.2;
    }
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 320;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25, t + d * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(f).connect(g).connect(this.ctx.destination); src.start(t);
  },
  startHum() {
    if (!this.ctx || this.hum) return;
    const o = this.ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = 50;
    const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 120;
    const g = this.ctx.createGain(); g.gain.value = 0.012;
    o.connect(f).connect(g).connect(this.ctx.destination); o.start();
    this.hum = { o, g };
  },
  stopHum() { if (this.hum) { try { this.hum.o.stop(); } catch (e) {} this.hum = null; } },
};

/* ---------------- DOM helpers ---------------- */
const $ = (id) => document.getElementById(id);
const termEl = $("terminal"), typedEl = $("typed"), promptEl = $("prompt"), hiddenInput = $("hidden-input");

/* ---------------- Glitch controller ---------------- */
function glitch(ms) {
  document.body.classList.add("glitching");
  AudioFX.staticBurst(Math.min(ms / 1000, 0.4));
  setTimeout(() => document.body.classList.remove("glitching"), ms || 220);
}
(function randomGlitch() {
  setTimeout(() => {
    if (Math.random() < 0.55 && !$("app").classList.contains("hidden")) glitch(120 + Math.random() * 260);
    randomGlitch();
  }, 9000 + Math.random() * 16000);
})();

/* ---------------- Terminal output ---------------- */
let typeQueue = Promise.resolve();
function print(text, cls) {
  const div = document.createElement("div");
  if (cls) div.className = cls;
  div.textContent = text;
  termEl.appendChild(div);
  scrollTerm();
}
function printHTML(html) {
  const div = document.createElement("div");
  div.innerHTML = html;
  termEl.appendChild(div);
  scrollTerm();
}
function typeLines(lines, cps) {
  cps = cps || 900;
  typeQueue = typeQueue.then(() => new Promise((res) => {
    let li = 0;
    const div = document.createElement("div");
    termEl.appendChild(div);
    function nextLine() {
      if (li >= lines.length) { res(); return; }
      const line = lines[li++];
      let ci = 0;
      const iv = setInterval(() => {
        div.textContent = line.slice(0, ++ci);
        scrollTerm();
        if (ci >= line.length) { clearInterval(iv); div.textContent = line; setTimeout(nextLine, 90); }
      }, Math.max(1, 1000 / cps));
    }
    nextLine();
  }));
  return typeQueue;
}
function scrollTerm() { $("terminal-wrap").scrollTop = $("terminal-wrap").scrollHeight; }

/* ---------------- Filesystem ---------------- */
