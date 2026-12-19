// 程序合成音频：Web Audio API，无外部素材
import { loadSettings } from './save.js';
// Kenney CC0 界面音效
import clickUrl from '../assets/kenney/sfx/click_001.ogg';
import click2Url from '../assets/kenney/sfx/click_002.ogg';
import selectUrl from '../assets/kenney/sfx/select_001.ogg';
import backUrl from '../assets/kenney/sfx/back_001.ogg';
import confirmUrl from '../assets/kenney/sfx/confirmation_001.ogg';
import errorUrl from '../assets/kenney/sfx/error_001.ogg';
import openUrl from '../assets/kenney/sfx/open_001.ogg';
import toggleUrl from '../assets/kenney/sfx/toggle_001.ogg';

const UI_SOUNDS = {
  click: clickUrl,
  click2: click2Url,
  select: selectUrl,
  back: backUrl,
  confirm: confirmUrl,
  error: errorUrl,
  open: openUrl,
  toggle: toggleUrl,
};

class Synth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.bgmTimer = null;
    this.bgmNodes = [];
    this.bgmType = null;
  }

  init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 1;
      this.master.connect(this.ctx.destination);
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.35;
      this.bgmGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.6;
      this.sfxGain.connect(this.master);
    } catch (e) {
      this.ctx = null;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  setBgmVolume(v) { if (this.bgmGain) this.bgmGain.gain.value = v * 0.6; }
  setSfxVolume(v) { if (this.sfxGain) this.sfxGain.gain.value = v * 0.8; }

  _tone(freq, dur, type = 'sine', vol = 0.2, attack = 0.005, release = 0.08, freqEnd = null, dest = null) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(1, freq), t);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + release);
    osc.connect(g);
    g.connect(dest || this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + release + 0.05);
  }

  _noise(dur, vol = 0.2, freq = 1200, q = 1, attack = 0.005, release = 0.1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * (dur + release + 0.05)));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + release);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
  }

  // ---- 音效 ----
  shoot() { this._tone(900, 0.06, 'square', 0.1, 0.003, 0.04, 480); }
  shootAlt() { this._tone(320, 0.09, 'sawtooth', 0.12, 0.004, 0.06, 130); }
  hit() { this._noise(0.09, 0.16, 2200, 1.2); this._tone(1300, 0.04, 'square', 0.06, 0.003, 0.03); }
  hurt() { this._tone(200, 0.28, 'sine', 0.26, 0.008, 0.16, 70); }
  enemyDie() { this._noise(0.22, 0.14, 1400, 0.8, 0.004, 0.16); }
  bossDie() { this._noise(0.9, 0.26, 260, 0.6, 0.02, 0.6); [110, 86, 62].forEach((f, i) => setTimeout(() => this._tone(f, 0.5, 'sawtooth', 0.22, 0.02, 0.35), i * 120)); }
  phaseChange() { [220, 277, 196].forEach((f, i) => setTimeout(() => this._tone(f, 0.4, 'sawtooth', 0.18, 0.02, 0.28), i * 90)); }
  chargeWarn() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 70;
    lfo.frequency.value = 9;
    lg.gain.value = 22;
    lfo.connect(lg); lg.connect(osc.frequency);
    g.gain.value = 0.12;
    osc.connect(g); g.connect(this.sfxGain);
    osc.start(t); lfo.start(t);
    osc.stop(t + 0.7); lfo.stop(t + 0.7);
  }
  readerNoise() { this._noise(0.45, 0.2, 380, 2.2, 0.05, 0.2); }
  grab() { this._tone(140, 0.35, 'square', 0.22, 0.01, 0.25, 70); }
  quizCorrect() { [523, 659, 784].forEach((f, i) => setTimeout(() => this._tone(f, 0.14, 'square', 0.14, 0.01, 0.1), i * 80)); }
  quizWrong() { this._tone(210, 0.4, 'sawtooth', 0.22, 0.01, 0.3, 100); }
  victory() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this._tone(f, 0.3, 'square', 0.16, 0.02, 0.2), i * 130)); }
  defeat() { [400, 340, 290, 200].forEach((f, i) => setTimeout(() => this._tone(f, 0.4, 'sawtooth', 0.16, 0.02, 0.28), i * 160)); }
  button() { this._tone(620, 0.05, 'square', 0.1, 0.004, 0.03); }
  pickup() { [660, 990].forEach((f, i) => setTimeout(() => this._tone(f, 0.1, 'sine', 0.14, 0.01, 0.08), i * 60)); }
  gold() { this._tone(1200, 0.05, 'sine', 0.1, 0.004, 0.04); this._tone(1600, 0.06, 'sine', 0.08, 0.004, 0.04); }
  skillActivate() { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => this._tone(f, 0.12, 'sine', 0.14, 0.01, 0.1), i * 55)); }
  explosion() { this._noise(0.5, 0.3, 180, 0.5, 0.004, 0.4); this._tone(90, 0.4, 'sine', 0.25, 0.005, 0.3, 40); }
  tick() { this._tone(1400, 0.04, 'square', 0.08, 0.002, 0.03); }
  blink() { this._tone(1200, 0.02, 'square', 0.04, 0.002, 0.015); }

  // ---- BGM ----
  startBgm(type) {
    if (!this.ctx) return;
    if (this.bgmType === type) return;
    this.stopBgm();
    this.bgmType = type;
    const patterns = {
      menu: { notes: [110, 146, 110, 164], type: 'sawtooth', tempo: 520 },
      battle: { notes: [146, 174, 196, 174], type: 'square', tempo: 320 },
      miniboss: { notes: [196, 233, 261, 233], type: 'sawtooth', tempo: 220 },
      boss: { notes: [98, 116, 130, 116], type: 'sawtooth', tempo: 260 },
      bossP2: { notes: [87, 116, 146, 116], type: 'sawtooth', tempo: 180 },
      victory: { notes: [261, 329, 392, 523], type: 'sine', tempo: 420 },
      defeat: { notes: [196, 174, 146, 110], type: 'sine', tempo: 460 },
      ending: { notes: [130.8, 164.8, 196, 164.8, 146.8, 174.6, 220, 174.6], type: 'sine', tempo: 760 },
    };
    const p = patterns[type] || patterns.menu;
    let i = 0;
    const step = () => {
      if (!this.ctx) return;
      const f = p.notes[i % p.notes.length];
      this._tone(f, p.tempo / 1000, p.type, 0.1, 0.02, 0.05, null, this.bgmGain);
      // 低音
      this._tone(f / 2, p.tempo / 1000, 'sine', 0.08, 0.02, 0.05, null, this.bgmGain);
      i++;
    };
    step();
    this.bgmTimer = setInterval(step, p.tempo);
  }

  stopBgm() {
    if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
    this.bgmType = null;
  }
}

export class AudioSystem {
  constructor() {
    this.synth = new Synth();
    this._last = {};
    this._uiEls = {};
    this._uiVolume = 0.8;
  }

  init() {
    this.synth.init();
    const s = loadSettings();
    this.synth.setBgmVolume(s.bgmVolume);
    this.synth.setSfxVolume(s.sfxVolume);
    this._uiVolume = s.sfxVolume;
  }

  resume() { this.synth.resume(); }

  applySettings() {
    const s = loadSettings();
    this.synth.setBgmVolume(s.bgmVolume);
    this.synth.setSfxVolume(s.sfxVolume);
    this._uiVolume = s.sfxVolume;
  }

  // 播放 Kenney 界面音效（HTMLAudio，独立于 Web Audio 合成器）
  playUi(name) {
    const url = UI_SOUNDS[name];
    if (!url) return;
    try {
      let el = this._uiEls[name];
      if (!el) {
        el = new Audio(url);
        el.preload = 'auto';
        this._uiEls[name] = el;
      }
      el.volume = Math.max(0, Math.min(1, this._uiVolume));
      el.currentTime = 0;
      const p = el.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }

  startBgm(type) { this.synth.startBgm(type); }
  stopBgm() { this.synth.stopBgm(); }
  // 暂停时 BGM 音量降低 50%
  duckBgm(on) {
    const s = loadSettings();
    this.synth.setBgmVolume((s.bgmVolume ?? 0.6) * (on ? 0.5 : 1));
  }

  _play(name, fn, throttle = 30) {
    const now = performance.now();
    if (now - (this._last[name] || 0) < throttle) return;
    this._last[name] = now;
    fn.call(this.synth);
  }

  shoot() { this._play('shoot', this.synth.shoot, 55); }
  shootAlt() { this._play('shootAlt', this.synth.shootAlt, 55); }
  hit() { this._play('hit', this.synth.hit, 30); }
  hurt() { this._play('hurt', this.synth.hurt, 120); }
  enemyDie() { this._play('enemyDie', this.synth.enemyDie, 40); }
  bossDie() { this._play('bossDie', this.synth.bossDie, 200); }
  phaseChange() { this._play('phaseChange', this.synth.phaseChange, 200); }
  chargeWarn() { this._play('chargeWarn', this.synth.chargeWarn, 300); }
  readerNoise() { this._play('readerNoise', this.synth.readerNoise, 200); }
  grab() { this._play('grab', this.synth.grab, 200); }
  quizCorrect() { this.playUi('confirm'); }
  quizWrong() { this.playUi('error'); }
  victory() { this._play('victory', this.synth.victory, 200); }
  defeat() { this._play('defeat', this.synth.defeat, 200); }
  button() { this.playUi('click'); }
  pickup() { this.playUi('select'); }
  gold() { this._play('gold', this.synth.gold, 45); }
  skillActivate() { this._play('skillActivate', this.synth.skillActivate, 100); }
  explosion() { this._play('explosion', this.synth.explosion, 80); }
  tick() { this._play('tick', this.synth.tick, 200); }
  blip() { this._play('blip', this.synth.blink, 40); }
}
