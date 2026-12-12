const Sound = (() => {
  let ac = null;
  let master = null;
  let on = false;
  let bgmTimer = 0;
  let nextNote = 0;
  let step = 0;

  const BPM = 144;
  const STEP = 60 / BPM / 2;
  const LEAD = [
    72, 0, 76, 0, 79, 0, 76, 79, 81, 0, 79, 0, 76, 0, 74, 0,
    72, 0, 76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 81, 0, 0, 0,
    77, 0, 81, 0, 84, 0, 81, 84, 86, 0, 84, 0, 81, 0, 79, 0,
    76, 0, 79, 0, 77, 0, 74, 0, 72, 0, 0, 0, 72, 0, 0, 0
  ];
  const BASS = [48, 48, 55, 55, 57, 57, 55, 55, 53, 53, 60, 60, 55, 55, 48, 48];

  const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function ensure() {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0.18;
    master.connect(ac.destination);
    return ac;
  }

  function tone(type, f0, f1, t0, dur, vol) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function noise(t0, dur, vol) {
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource();
    const g = ac.createGain();
    s.buffer = buf;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(g);
    g.connect(master);
    s.start(t0);
  }

  function noiseBuf(dur) {
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function band(t0, dur, vol, type, f0, f1, q, attack) {
    const s = ac.createBufferSource();
    const f = ac.createBiquadFilter();
    const g = ac.createGain();
    s.buffer = noiseBuf(dur);
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + (attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start(t0);
  }

  function whistle(t0, dur, vol, f) {
    const o = ac.createOscillator();
    const lfo = ac.createOscillator();
    const depth = ac.createGain();
    const g = ac.createGain();
    o.type = "sine";
    o.frequency.value = f || 2700;
    lfo.frequency.value = 28;
    depth.gain.value = 160;
    lfo.connect(depth);
    depth.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.setValueAtTime(vol, t0 + dur - 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(master);
    o.start(t0);
    lfo.start(t0);
    o.stop(t0 + dur + 0.02);
    lfo.stop(t0 + dur + 0.02);
  }

  function bell(t0, f, dur, vol) {
    tone("sine", f, 0, t0, dur, vol);
    tone("triangle", f * 2, 0, t0, dur * 0.5, vol * 0.3);
  }

  function firework(t0) {
    tone("sine", 500, 1700, t0, 0.45, 0.08);
    band(t0 + 0.45, 0.5, 0.9, "lowpass", 1800, 200, 0.7);
    for (let i = 0; i < 14; i++) band(t0 + 0.6 + Math.random() * 0.6, 0.03, 0.35, "highpass", 3000, 0, 0.7);
  }

  function cheer(t0, dur) {
    [650, 900, 1250, 1700].forEach((f, i) => band(t0 + i * 0.04, dur, 0.22, "bandpass", f, f * 0.85, 3, dur * 0.35));
    for (let i = 0; i < 6; i++) {
      const v = t0 + Math.random() * dur * 0.6;
      tone("sawtooth", 500 + Math.random() * 300, 380 + Math.random() * 200, v, 0.35, 0.025);
    }
  }

  function syllable(t0, f, dur, vol) {
    const o = ac.createOscillator();
    const fl = ac.createBiquadFilter();
    const g = ac.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(f, t0);
    o.frequency.exponentialRampToValueAtTime(f * (0.85 + Math.random() * 0.35), t0 + dur);
    fl.type = "bandpass";
    fl.Q.value = 4;
    fl.frequency.value = [700, 1100, 1500, 2200, 900][Math.floor(Math.random() * 5)];
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(fl);
    fl.connect(g);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function voice(text, pitch) {
    const t0 = ac.currentTime + 0.02;
    const chars = [...String(text).replace(/[\s!?.,~]/g, "")].slice(0, 12);
    let t = t0;
    chars.forEach((_, i) => {
      const f = pitch * Math.pow(2, (Math.random() * 6 - 2) / 12) * (i === chars.length - 1 ? 1.15 : 1);
      const d = 0.055 + Math.random() * 0.03;
      syllable(t, f, d, 0.9);
      t += d + 0.015;
    });
  }

  function schedule() {
    while (nextNote < ac.currentTime + 0.15) {
      const lead = LEAD[step % LEAD.length];
      if (lead) tone("square", freq(lead), 0, nextNote, STEP * 0.9, 0.22);
      if (step % 2 === 0) {
        const bass = BASS[(step / 2) % BASS.length];
        tone("triangle", freq(bass), 0, nextNote, STEP * 1.8, 0.45);
      }
      if (step % 4 === 2) noise(nextNote, 0.03, 0.12);
      nextNote += STEP;
      step++;
    }
  }

  function startBgm() {
    if (bgmTimer) return;
    nextNote = ac.currentTime + 0.05;
    step = 0;
    bgmTimer = setInterval(schedule, 50);
  }

  function stopBgm() {
    clearInterval(bgmTimer);
    bgmTimer = 0;
  }

  const SFX = {
    jump: (t) => tone("square", 330, 660, t, 0.12, 0.25),
    jump2: (t) => tone("square", 520, 1040, t, 0.12, 0.25),
    good: (t) => {
      tone("square", 988, 0, t, 0.06, 0.25);
      tone("square", 1319, 0, t + 0.06, 0.1, 0.25);
    },
    bad: (t) => tone("sawtooth", 220, 110, t, 0.22, 0.25),
    hit: (t) => {
      noise(t, 0.2, 0.5);
      tone("square", 196, 82, t, 0.35, 0.3);
    },
    stage: (t) => [523, 659, 784, 1047].forEach((f, i) => tone("square", f, 0, t + i * 0.07, 0.1, 0.22)),
    pass: (t) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone("square", f, 0, t + i * 0.1, 0.16, 0.25)),
    fail: (t) => [392, 349, 311, 262].forEach((f, i) => tone("square", f, 0, t + i * 0.16, 0.2, 0.22)),
    count: (t) => tone("square", 880, 0, t, 0.08, 0.22),
    go: (t) => {
      whistle(t, 0.28, 0.35);
      tone("square", 1760, 0, t, 0.1, 0.18);
    },
    crackdown: (t) => {
      whistle(t, 0.22, 0.35);
      whistle(t + 0.3, 0.22, 0.35);
      [0, 0.25, 0.5].forEach((d) => tone("sawtooth", 660, 880, t + d, 0.22, 0.12));
    },
    bonus: (t) => {
      [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone("triangle", f, 0, t + i * 0.05, 0.25, 0.3));
      for (let i = 0; i < 6; i++) tone("sine", 2500 + Math.random() * 1500, 0, t + 0.2 + i * 0.05, 0.08, 0.12);
    },
    caught: (t) => {
      noise(t, 0.2, 0.5);
      tone("square", 196, 82, t, 0.35, 0.3);
      whistle(t + 0.05, 0.45, 0.4);
    },
    bellGate: (t) => [659, 523, 587, 392].forEach((f, i) => bell(t + i * 0.3, f, 0.9, 0.35)),
    dress: (t) => {
      band(t, 0.12, 0.4, "bandpass", 1500, 4000, 1.5);
      tone("triangle", 784, 1175, t + 0.04, 0.1, 0.4);
    },
    party: (t) => {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone("square", f, 0, t + i * 0.1, 0.16, 0.22));
      firework(t + 0.1);
      firework(t + 0.5);
      firework(t + 0.9);
      cheer(t + 0.55, 1.9);
    },
    busted: (t) => {
      whistle(t, 0.7, 0.4);
      tone("sawtooth", 150, 140, t + 0.75, 0.5, 0.3);
      tone("square", 152, 141, t + 0.75, 0.5, 0.2);
      [392, 349, 311, 262].forEach((f, i) => tone("square", f, 0, t + 1.3 + i * 0.16, 0.2, 0.18));
    },
    timeup: (t) => {
      for (let i = 0; i < 12; i++) tone("square", i % 2 ? 1046 : 1318, 0, t + i * 0.06, 0.055, 0.2);
      [392, 349, 311, 262].forEach((f, i) => tone("square", f, 0, t + 0.8 + i * 0.16, 0.2, 0.18));
    },
    heartsout: (t) => {
      tone("triangle", 600, 150, t, 0.7, 0.4);
      [392, 349, 311, 262].forEach((f, i) => tone("square", f, 0, t + 0.6 + i * 0.16, 0.2, 0.18));
    },
    alarm: (t) => {
      for (let i = 0; i < 22; i++) {
        tone("square", 1568, 0, t + i * 0.05, 0.04, 0.16);
        tone("square", 2093, 0, t + i * 0.05 + 0.025, 0.02, 0.1);
      }
    },
    surprise: (t) => {
      tone("square", 300, 1100, t, 0.16, 0.3);
      tone("triangle", 1100, 700, t + 0.16, 0.2, 0.3);
      noise(t, 0.08, 0.3);
    },
    notify: (t) => {
      tone("sine", 1568, 0, t, 0.18, 0.45);
      tone("sine", 2093, 0, t + 0.14, 0.3, 0.45);
      tone("sine", 1568, 0, t + 0.6, 0.18, 0.35);
      tone("sine", 2093, 0, t + 0.74, 0.3, 0.35);
    },
    wind: (t) => {
      band(t, 1.6, 0.8, "bandpass", 300, 1800, 1.2, 0.4);
      band(t + 0.4, 1.2, 0.5, "bandpass", 600, 2600, 2, 0.3);
    },
    boop: (t) => {
      tone("sine", 500, 900, t, 0.08, 0.4);
      tone("sine", 900, 700, t + 0.08, 0.08, 0.3);
    }
  };

  return {
    get on() {
      return on;
    },
    toggle() {
      if (!ensure()) return false;
      on = !on;
      if (on) {
        ac.resume();
        startBgm();
      } else {
        stopBgm();
      }
      return on;
    },
    play(name) {
      if (!on || !ac || !SFX[name]) return;
      SFX[name](ac.currentTime + 0.01);
    },
    suspend() {
      if (ac && ac.state === "running") ac.suspend();
    },
    resume() {
      if (ac && on && ac.state === "suspended") ac.resume();
    },
    say(text, pitch) {
      if (!on || !ac) return;
      voice(text, pitch);
    }
  };
})();
