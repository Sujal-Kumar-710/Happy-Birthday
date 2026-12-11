/* =========================================================
   💗 AudioEngine — 100% procedural sound (Web Audio API)
   Every sound is synthesized in real time. No audio files.
   ========================================================= */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.noiseBuf = null;
    this.enabled = true;
    this.videoActive = false;
    this.drawNodes = null;
    this.songGain = null;
    this.songTimer = null;
    this.songPlaying = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();

    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled && !this.videoActive ? 0.85 : 0.0001;
    this.master.connect(this.ctx.destination);

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = 0.95;
    this.sfxBus.connect(this.master);

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 0.85;
    this.musicBus.connect(this.master);

    const len = Math.floor(this.ctx.sampleRate * 2);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;

    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  get t() { return this.ctx ? this.ctx.currentTime : 0; }

  setEnabled(on) {
    this.enabled = !!on;
    this._applyMasterLevel();
  }

  _applyMasterLevel() {
    if (!this.ctx || !this.master) return;
    // some mobile browsers suspend Web Audio while a video is playing
    if (!this.videoActive && this.enabled && this.ctx.state === "suspended") {
      const resumed = this.ctx.resume();
      if (resumed && typeof resumed.catch === "function") resumed.catch(() => {});
    }
    const now = this.ctx.currentTime;
    const level = this.enabled && !this.videoActive ? 0.85 : 0.0001;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(level, now, 0.05);
  }

  // while the gift movie is playing, every procedural sound (song + SFX) rests
  setVideoPlaybackActive(on) {
    this.videoActive = !!on;
    this._applyMasterLevel();
  }

  /* -----------------------------------------------------
     low-level helpers
     ----------------------------------------------------- */
  _tone(freq, dur, opts = {}) {
    if (!this.ctx) return;
    const {
      type = "sine", gain = 0.12, when = 0, slideTo = null,
      attack = 0.006, filterFreq = 0, bus = this.sfxBus
    } = opts;
    const t0 = this.t + when;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    let tail = g;
    if (filterFreq > 0) {
      const f = this.ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = filterFreq;
      g.connect(f);
      tail = f;
    }
    osc.connect(g);
    tail.connect(bus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.06);
  }

  _noise(dur, opts = {}) {
    if (!this.ctx) return null;
    const {
      gain = 0.18, when = 0, type = "highpass", freq = 1000,
      q = 0.8, sweepTo = null, bus = this.sfxBus
    } = opts;
    const t0 = this.t + when;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, t0);
    filter.Q.value = q;
    if (sweepTo) filter.frequency.exponentialRampToValueAtTime(Math.max(40, sweepTo), t0 + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + Math.min(0.014, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(bus);
    src.start(t0);
    src.stop(t0 + dur + 0.06);
    return { src, filter, gain: g };
  }

  /* -----------------------------------------------------
     UI sounds
     ----------------------------------------------------- */
  click() {
    if (!this.ctx) return;
    this._tone(660, 0.085, { type: "sine", gain: 0.09, slideTo: 940 });
    this._tone(1320, 0.05, { type: "triangle", gain: 0.03, when: 0.015 });
  }

  hoverTick() {
    if (!this.ctx) return;
    this._tone(1180, 0.045, { type: "sine", gain: 0.022, slideTo: 1460 });
  }

  sparkle() {
    if (!this.ctx) return;
    [1568, 2093, 2637].forEach((f, i) => {
      this._tone(f, 0.16, { type: "triangle", gain: 0.045, when: i * 0.055 });
    });
  }

  chime() {
    if (!this.ctx) return;
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => {
      this._tone(f, 0.5, { type: "triangle", gain: 0.05, when: i * 0.075, attack: 0.005 });
    });
  }

  whoosh(dur = 0.55, gain = 0.12) {
    if (!this.ctx) return;
    this._noise(dur, { type: "bandpass", freq: 380, sweepTo: 2400, q: 1.1, gain });
    this._noise(dur * 0.85, { type: "bandpass", freq: 2600, sweepTo: 450, q: 1.2, gain: gain * 0.8 });
  }

  paper() {
    if (!this.ctx) return;
    for (let i = 0; i < 6; i++) {
      this._noise(0.07 + Math.random() * 0.05, {
        type: "bandpass",
        freq: 1100 + Math.random() * 1900,
        q: 0.9,
        gain: 0.075,
        when: i * 0.065
      });
    }
  }

  /* -----------------------------------------------------
     cupid: bow draw / shoot / impact / heartbeat
     ----------------------------------------------------- */
  drawStart() {
    if (!this.ctx) return;
    this.drawStop(0.02);

    const t0 = this.t;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 170;
    bp.Q.value = 7;

    const lfo = this.ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 5.5;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 46;
    lfo.connect(lfoGain);
    lfoGain.connect(bp.frequency);

    const g = this.ctx.createGain();
    g.gain.value = 0.0001;
    g.gain.setTargetAtTime(0.02, t0, 0.06);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxBus);

    src.start(t0);
    lfo.start(t0);
    this.drawNodes = { src, bp, g, lfo };
  }

  drawUpdate(p) {
    if (!this.drawNodes) return;
    const t = this.t;
    const k = Math.max(0, Math.min(1, p));
    this.drawNodes.bp.frequency.setTargetAtTime(150 + k * 520, t, 0.035);
    this.drawNodes.bp.Q.setTargetAtTime(6 + k * 4, t, 0.05);
    this.drawNodes.g.gain.setTargetAtTime(0.015 + k * 0.1, t, 0.04);
    this.drawNodes.lfo.frequency.setTargetAtTime(5 + k * 10, t, 0.05);
  }

  drawStop(fade = 0.05) {
    const nodes = this.drawNodes;
    if (!nodes) return;
    this.drawNodes = null;
    const t = this.t;
    try {
      nodes.g.gain.cancelScheduledValues(t);
      nodes.g.gain.setTargetAtTime(0.0001, t, fade);
      nodes.src.stop(t + fade * 4 + 0.05);
      nodes.lfo.stop(t + fade * 4 + 0.05);
    } catch (e) { /* already stopped */ }
  }

  shoot() {
    if (!this.ctx) return;
    this.drawStop();
    // bowstring twang
    this._tone(330, 0.22, { type: "triangle", gain: 0.18, slideTo: 88 });
    this._tone(165, 0.18, { type: "sine", gain: 0.1, slideTo: 60 });
    // arrow whoosh
    this._noise(0.3, { type: "bandpass", freq: 3800, sweepTo: 420, q: 1.1, gain: 0.22 });
  }

  impact() {
    if (!this.ctx) return;
    this._tone(118, 0.3, { type: "sine", gain: 0.4, slideTo: 42 });
    this._noise(0.09, { type: "lowpass", freq: 620, gain: 0.22 });
    this._tone(880, 0.18, { type: "triangle", gain: 0.05, when: 0.04, slideTo: 590 });
    this.chimeSoft();
  }

  chimeSoft() {
    if (!this.ctx) return;
    [1046.5, 1568].forEach((f, i) => {
      this._tone(f, 0.34, { type: "sine", gain: 0.035, when: 0.09 + i * 0.07 });
    });
  }

  heartbeat() {
    if (!this.ctx) return;
    this._tone(66, 0.18, { type: "sine", gain: 0.32, slideTo: 42 });
    this._tone(60, 0.2, { type: "sine", gain: 0.26, slideTo: 38, when: 0.3 });
  }

  /* -----------------------------------------------------
     balloons
     ----------------------------------------------------- */
  pop() {
    if (!this.ctx) return;
    const detune = 0.85 + Math.random() * 0.4;
    this._noise(0.11, { type: "highpass", freq: 700 * detune, q: 0.7, gain: 0.4 });
    this._noise(0.05, { type: "bandpass", freq: 2200 * detune, q: 0.8, gain: 0.22 });
    this._tone(170 * detune, 0.1, { type: "sine", gain: 0.24, slideTo: 52 });
    this._tone(1400 * detune, 0.06, { type: "triangle", gain: 0.05, slideTo: 700 });
  }

  confetti() {
    if (!this.ctx) return;
    for (let i = 0; i < 8; i++) {
      this._noise(0.045, {
        type: "bandpass",
        freq: 1200 + Math.random() * 3200,
        gain: 0.07 + Math.random() * 0.05,
        when: 0.03 + i * 0.05
      });
    }
    this.chime();
  }

  // Diwali-style cracker burst sound (phuljhadi / chakri burst)
  cracker() {
    if (!this.ctx) return;
    // Initial sharp bang
    this._noise(0.035, { type: "highpass", freq: 1800, q: 0.6, gain: 0.5 });
    this._tone(110, 0.04, { type: "sine", gain: 0.3, slideTo: 35 });
    // Crackling trail - multiple quick pops
    for (let i = 0; i < 6; i++) {
      const detune = 0.7 + Math.random() * 0.6;
      this._noise(0.04 + Math.random() * 0.03, {
        type: "bandpass",
        freq: 2200 * detune,
        q: 0.8,
        gain: 0.15 + Math.random() * 0.1,
        when: 0.02 + i * 0.035
      });
      this._tone(180 * detune, 0.035, {
        type: "triangle",
        gain: 0.12,
        slideTo: 50,
        when: 0.02 + i * 0.035
      });
    }
    // Fizzling tail
    this._noise(0.35, { type: "highpass", freq: 3500, sweepTo: 600, q: 0.7, gain: 0.18 });
  }

  wish() {
    if (!this.ctx) return;
    [784, 987.8, 1174.7, 1568, 1975.5].forEach((f, i) => {
      this._tone(f, 0.4, { type: "triangle", gain: 0.045, when: i * 0.07 });
    });
    this._noise(0.7, { type: "bandpass", freq: 600, sweepTo: 3200, q: 1.3, gain: 0.055 });
    this._tone(60, 0.5, { type: "sine", gain: 0.06, when: 0.05, slideTo: 90 });
  }

  giftOpen() {
    if (!this.ctx) return;
    this.drawStop();
    this.whoosh(0.7, 0.15);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this._tone(f, 0.55, { type: "triangle", gain: 0.055, when: .08 + i * .07, attack: .005 });
    });
    this._noise(.6, { type: "bandpass", freq: 780, sweepTo: 3400, q: 1.2, gain: .065, when: .05 });
    this._tone(70, .5, { type: "sine", gain: .11, when: .03, slideTo: 112 });
  }

  /* -----------------------------------------------------
     🎵 Happy Birthday — music-box melody, loops during balloons
     ----------------------------------------------------- */
  startBirthdaySong() {
    if (!this.ctx || this.songPlaying) return;
    this.initIfNeeded();
    this.songPlaying = true;

    this.songGain = this.ctx.createGain();
    this.songGain.gain.value = 0.0001;
    this.songGain.connect(this.musicBus);
    this.songGain.gain.setTargetAtTime(0.75, this.t, 0.5);

    this._scheduleSongLoop(0.05);
  }

  initIfNeeded() {
    if (!this.ctx) this.init();
  }

  _scheduleSongLoop(startDelay = 0) {
    if (!this.songPlaying || !this.ctx) return;

    const beat = 0.33;
    const melody = [
      // Hap-py birth-day to you
      [392.0, 0.75], [392.0, 0.25], [440.0, 1], [392.0, 1], [523.25, 1], [493.88, 2],
      // Hap-py birth-day to you
      [392.0, 0.75], [392.0, 0.25], [440.0, 1], [392.0, 1], [587.33, 1], [523.25, 2],
      // Hap-py birth-day dear A-ni-sha
      [392.0, 0.75], [392.0, 0.25], [783.99, 1], [659.25, 1], [523.25, 1], [493.88, 1], [440.0, 2],
      // Hap-py birth-day to you
      [698.46, 0.75], [698.46, 0.25], [659.25, 1], [523.25, 1], [587.33, 1], [523.25, 2.5]
    ];

    let when = startDelay;
    for (const [freq, beats] of melody) {
      this._songNote(freq, beats * beat, when);
      when += beats * beat;
    }
    const loopLength = when + beat; // little breath before repeat

    this.songTimer = setTimeout(() => {
      if (this.songPlaying) this._scheduleSongLoop(0);
    }, Math.max(300, (loopLength - 0.18) * 1000));
  }

  _songNote(freq, dur, when) {
    if (!this.ctx || !this.songGain) return;
    const t0 = this.t + when;

    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;

    const overtone = this.ctx.createOscillator();
    overtone.type = "sine";
    overtone.frequency.value = freq * 2;

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2600;

    const g = this.ctx.createGain();
    const peak = 0.13;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.18, dur * 1.9));

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.0001, t0);
    g2.gain.exponentialRampToValueAtTime(0.028, t0 + 0.02);
    g2.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.15, dur * 1.2));

    osc.connect(g); g.connect(lp); lp.connect(this.songGain);
    overtone.connect(g2); g2.connect(this.songGain);

    osc.start(t0); osc.stop(t0 + dur * 2 + 0.4);
    overtone.start(t0); overtone.stop(t0 + dur * 2 + 0.4);
  }

  stopBirthdaySong(fade = 0.8) {
    this.songPlaying = false;
    if (this.songTimer) {
      clearTimeout(this.songTimer);
      this.songTimer = null;
    }
    if (this.songGain && this.ctx) {
      const old = this.songGain;
      this.songGain = null;
      try {
        old.gain.cancelScheduledValues(this.t);
        old.gain.setTargetAtTime(0.0001, this.t, fade * 0.35);
        setTimeout(() => { try { old.disconnect(); } catch (e) {} }, fade * 1200 + 300);
      } catch (e) { /* ignore */ }
    }
  }
}

window.AudioEngine = AudioEngine;
