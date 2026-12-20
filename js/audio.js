/* REDARY site — synthesized sound (no audio files, like the game). Off until the visitor turns it on. */
(function () {
  const R = (window.R = window.R || {});
  let ctx = null, master = null, padBus = null, droneGain = null, droneFilter = null, pads = [], pourOsc = null, pourGain = null;
  const A = (R.audio = { on: false });

  // chords per world: bright meadow → warm dunes → icy → eerie swamp → infernal → omega
  const CHORDS = [[261.6, 329.6, 392, 523.3], [220, 277.2, 329.6, 440], [246.9, 293.7, 370, 493.9], [196, 233.1, 293.7, 349.2], [146.8, 174.6, 207.7, 293.7], [110, 130.8, 155.6, 207.7]];

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.0001; master.connect(ctx.destination);
    padBus = ctx.createBiquadFilter(); padBus.type = 'lowpass'; padBus.frequency.value = 900; padBus.connect(master);
    // black-hole drone
    droneFilter = ctx.createBiquadFilter(); droneFilter.type = 'lowpass'; droneFilter.frequency.value = 120;
    droneGain = ctx.createGain(); droneGain.gain.value = 0; droneFilter.connect(droneGain); droneGain.connect(master);
    [55, 55.6, 27.5].forEach((f, i) => { const o = ctx.createOscillator(); o.type = i === 2 ? 'sine' : 'sawtooth'; o.frequency.value = f; o.connect(droneFilter); o.start(); });
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.4; lg.gain.value = 40; lfo.connect(lg); lg.connect(droneFilter.frequency); lfo.start();
    // wind noise
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    A.noise = buf;
    const ns = ctx.createBufferSource(); ns.buffer = buf; ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 500; nf.Q.value = 0.6;
    const ng = ctx.createGain(); ng.gain.value = 0.05; ns.connect(nf); nf.connect(ng); ng.connect(master); ns.start();
    const wl = ctx.createOscillator(), wg = ctx.createGain(); wl.frequency.value = 0.12; wg.gain.value = 300; wl.connect(wg); wg.connect(nf.frequency); wl.start();
  }

  A.setOn = function (on) {
    A.on = on;
    if (on) { init(); ctx.resume(); master.gain.setTargetAtTime(0.5, ctx.currentTime, 0.4); if (!pads.length) A.world(A._world || 0); }
    else if (ctx) master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
  };

  A.world = function (i) {
    A._world = i;
    if (!ctx || !A.on) return;
    const now = ctx.currentTime;
    pads.forEach((p) => { p.g.gain.setTargetAtTime(0, now, 0.8); p.o.forEach((o) => o.stop(now + 4)); });
    pads = [];
    CHORDS[i].forEach((f, k) => {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(padBus);
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = 'triangle'; o2.type = 'sine'; o1.frequency.value = f / 2; o2.frequency.value = f / 2 * 1.004;
      o1.connect(g); o2.connect(g); o1.start(); o2.start();
      g.gain.setTargetAtTime(0.035 / (k * 0.4 + 1), now + k * 0.3, 1.2);
      pads.push({ g, o: [o1, o2] });
    });
    padBus.frequency.setTargetAtTime(i >= 4 ? 600 : 1200, now, 1);
  };

  A.drone = function (v) {
    if (!ctx || !A.on) return;
    droneGain.gain.setTargetAtTime(v * 0.35, ctx.currentTime, 0.1);
    droneFilter.frequency.setTargetAtTime(90 + v * 700, ctx.currentTime, 0.1);
  };

  function tone(type, f0, f1, dur, vol, delay = 0) {
    if (!ctx || !A.on) return;
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(dur, vol, freq, delay = 0) {
    if (!ctx || !A.on) return;
    const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = A.noise; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }

  A.ping = () => { tone('sine', 880, 1760, 0.18, 0.18); tone('sine', 1320, 2640, 0.22, 0.08, 0.05); };
  A.hit = () => { burst(0.12, 0.35, 3000); tone('square', 220, 60, 0.1, 0.08); };
  A.hurt = () => { tone('sawtooth', 300, 80, 0.3, 0.15); burst(0.2, 0.2, 1200); };
  A.boom = () => { burst(0.7, 0.6, 1800); tone('sine', 120, 30, 0.6, 0.4); };
  A.laser = () => tone('sawtooth', 1400, 200, 0.5, 0.06);
  A.free = () => { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.5, 0.12, i * 0.08)); burst(0.5, 0.15, 6000); };
  A.whoosh = () => burst(1.2, 0.35, 900);
  A.victory = () => [392, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone('square', f, f, 0.22, 0.06, i * 0.13));
  A.giggle = (pitch = 1) => { for (let i = 0; i < 5; i++) tone('square', (420 + i * 30) * pitch, (300 + i * 20) * pitch, 0.08, 0.05, i * 0.09); };
  A.skill = () => { tone('sine', 300, 1200, 0.35, 0.15); burst(0.3, 0.1, 4000); };

  A.pour = function (on, k = 0) {
    if (!ctx || !A.on) return;
    if (on && !pourOsc) {
      pourOsc = ctx.createOscillator(); pourGain = ctx.createGain(); pourOsc.type = 'triangle';
      pourGain.gain.value = 0.0001; pourOsc.connect(pourGain); pourGain.connect(master); pourOsc.start();
      pourGain.gain.setTargetAtTime(0.08, ctx.currentTime, 0.05);
    }
    if (pourOsc) {
      if (on) pourOsc.frequency.setTargetAtTime(200 + k * 900, ctx.currentTime, 0.05);
      else { pourGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); pourOsc.stop(ctx.currentTime + 0.3); pourOsc = null; }
    }
  };
})();
