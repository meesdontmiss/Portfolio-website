// SoundLab DSP toolkit. Every sound receives these helpers as `dsp`, bound to the context it
// is playing in, so the same code runs live (AudioContext) and when exporting (OfflineAudioContext).

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Ableton note naming: MIDI 60 = C3.
export const mtof = m => 440 * 2 ** ((m - 69) / 12);
export const ftom = f => 69 + 12 * Math.log2(f / 440);
export const noteName = m => {
  const n = Math.round(m);
  return NOTE_NAMES[((n % 12) + 12) % 12] + (Math.floor(n / 12) - 2);
};
export function parseNote(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const m = /^([A-Ga-g])([#b]?)(-?\d+)$/.exec(String(v ?? '').trim());
  if (!m) return null;
  let pc = NOTE_NAMES.indexOf(m[1].toUpperCase());
  if (m[2] === '#') pc += 1;
  if (m[2] === 'b') pc -= 1;
  return (Number(m[3]) + 2) * 12 + pc;
}
export const dbToGain = db => 10 ** (db / 20);
export const gainToDb = g => (g > 0 ? 20 * Math.log10(g) : -Infinity);
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export const SCALES = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  'harmonic minor': [0, 2, 3, 5, 7, 8, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  'pentatonic minor': [0, 3, 5, 7, 10],
  'pentatonic major': [0, 2, 4, 7, 9],
  blues: [0, 3, 5, 6, 7, 10],
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};

// Chord qualities as semitones above the root.
export const CHORDS = {
  maj: [0, 4, 7], m: [0, 3, 7], dim: [0, 3, 6], dim7: [0, 3, 6, 9], aug: [0, 4, 8], m7b5: [0, 3, 6, 10],
  5: [0, 7], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 4, 7, 14], 6: [0, 4, 7, 9], 69: [0, 4, 7, 9, 14],
  maj7: [0, 4, 7, 11], maj9: [0, 4, 7, 11, 14], 'maj7#11': [0, 4, 7, 11, 18], maj13: [0, 4, 7, 11, 14, 21],
  7: [0, 4, 7, 10], 9: [0, 4, 7, 10, 14], 11: [0, 7, 10, 14, 17], 13: [0, 4, 7, 10, 14, 21],
  '7sus4': [0, 5, 7, 10], '9sus4': [0, 5, 7, 10, 14], '13sus4': [0, 5, 10, 14, 21],
  '7b9': [0, 4, 7, 10, 13], '7#9': [0, 4, 7, 10, 15], '7#11': [0, 4, 7, 10, 18], '7b13': [0, 4, 7, 10, 20],
  '9#11': [0, 4, 7, 10, 14, 18], '13b9': [0, 4, 10, 13, 21], '7alt': [0, 4, 10, 15, 20],
  m6: [0, 3, 7, 9], m69: [0, 3, 7, 9, 14], madd9: [0, 3, 7, 14], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14],
  m11: [0, 3, 7, 10, 14, 17], m13: [0, 3, 7, 10, 14, 21], mmaj7: [0, 3, 7, 11], mmaj9: [0, 3, 7, 11, 14],
};

const NUMERALS = { i: 0, ii: 2, iii: 4, iv: 5, v: 7, vi: 9, vii: 11 };
const NUMERAL_RE = /^([b#]?)(vii|iii|ii|iv|vi|v|i|VII|III|II|IV|VI|V|I)(.*)$/;

function chordQuality(upper, q) {
  if (/^(°|o|dim)/.test(q)) return q.replace(/^(°|o|dim)/, '') === '7' ? 'dim7' : 'dim';
  if (/^(ø|m7b5)/.test(q)) return 'm7b5';
  if (/^(\+|aug)/.test(q)) return 'aug';
  if (q.startsWith('sus') || q === '5') return q;
  if (upper) return q === '' ? 'maj' : q;
  return q === '' ? 'm' : `m${q}`;
}

// Parse a Roman-numeral chord ("ii9", "bVImaj7", "#i°7", "IV/V") against a key root (0–11).
// Numerals use major-scale degrees from the key root, so minor keys write i bIII bVI bVII.
export function parseNumeral(sym, keyRoot = 0) {
  const [main, slash] = String(sym).split('/');
  const m = NUMERAL_RE.exec(main);
  if (!m) throw new Error(`Can't read chord "${sym}"`);
  const [, acc, num, rest] = m;
  const upper = num === num.toUpperCase();
  const pc = (keyRoot + NUMERALS[num.toLowerCase()] + (acc === 'b' ? -1 : acc === '#' ? 1 : 0) + 24) % 12;
  const quality = chordQuality(upper, rest);
  const intervals = CHORDS[quality];
  if (!intervals) throw new Error(`Unknown chord quality "${rest}" in "${sym}" (known: ${Object.keys(CHORDS).join(' ')})`);
  let bassPc = pc;
  if (slash) {
    const s = NUMERAL_RE.exec(slash);
    if (!s) throw new Error(`Can't read slash bass in "${sym}"`);
    bassPc = (keyRoot + NUMERALS[s[2].toLowerCase()] + (s[1] === 'b' ? -1 : s[1] === '#' ? 1 : 0) + 24) % 12;
  }
  return { symbol: sym, pc, quality, intervals, bassPc };
}

// Choose an inversion/octave for a set of pitch classes that moves least from `prev`.
function voiceNotes(pcs, prev, { center = 64, low = center - 6, high = center + 20 } = {}) {
  const candidates = [];
  for (const first of pcs) {
    const order = [...pcs].sort((a, b) => ((a - first + 12) % 12) - ((b - first + 12) % 12));
    for (let start = low; start < low + 12; start++) {
      if ((((start - order[0]) % 12) + 12) % 12 !== 0) continue;
      const notes = [start];
      for (const pc of order.slice(1)) {
        let n = notes[notes.length - 1] + 1;
        while ((((n - pc) % 12) + 12) % 12 !== 0) n++;
        notes.push(n);
      }
      if (notes[notes.length - 1] <= high) candidates.push(notes);
    }
  }
  if (!candidates.length) return pcs.map(pc => center - 6 + ((((pc - center + 6) % 12) + 12) % 12)).sort((a, b) => a - b);
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  // Half steps sound muddy low in the voicing; fine near the top.
  const mud = c => c.reduce((s, n, i) => s + (i > 0 && n - c[i - 1] === 1 && c[i - 1] < center + 3 ? 4 : 0), 0);
  const cost = c => {
    if (!prev?.length) return Math.abs(mean(c) - (center + 5)) + mud(c);
    let move = 0;
    for (const n of c) move += Math.min(...prev.map(p => Math.abs(p - n)));
    return move + Math.abs(c[c.length - 1] - prev[prev.length - 1]) * 0.6 + Math.abs(mean(c) - (center + 5)) * 0.15 + mud(c);
  };
  return candidates.reduce((best, c) => (cost(c) < cost(best) ? c : best));
}

// Project key. degree(i, octave) uses Ableton octaves, so degree(0, 1) in F minor is F1 (MIDI 41).
export function makeKey(root = 0, scale = 'minor') {
  const intervals = SCALES[scale] || SCALES.minor;
  const pcOf = m => (((m - root) % 12) + 12) % 12;
  const key = {
    root,
    scale,
    intervals,
    name: `${NOTE_NAMES[root]} ${scale}`,
    degree(i, octave = 3) {
      const n = intervals.length;
      const o = Math.floor(i / n);
      const d = ((i % n) + n) % n;
      return (octave + 2 + o) * 12 + root + intervals[d];
    },
    inKey: m => intervals.includes(pcOf(m)),
    isRoot: m => pcOf(m) === 0,
    snap(m) {
      for (let k = 0; k < 12; k++) {
        if (key.inKey(m - k)) return m - k;
        if (key.inKey(m + k)) return m + k;
      }
      return m;
    },
    chord(i, octave = 3, size = 3) {
      return Array.from({ length: size }, (_, k) => key.degree(i + k * 2, octave));
    },
    // One chord from a numeral, root position: { notes, bass, root, pc, quality, intervals }.
    chordOf(sym, octave = 3) {
      const c = parseNumeral(sym, root);
      const rootMidi = (octave + 2) * 12 + c.pc;
      return { ...c, root: rootMidi, notes: c.intervals.map(i => rootMidi + i), bass: (octave + 1) * 12 + c.bassPc };
    },
    // A whole progression, voice-led: "ii9 V13 Imaj9 vi9" or ["i9", "IV9"]. Append :beats to set
    // a chord's relative length ("v7:2 I7:2"); "|" is ignored. Returns chords with
    // { symbol, notes (voiced, ascending), bass (octave below), beats, start (0–1), length (0–1) }.
    // Options: octave (3 = voicings around C3–C5), voicing 'close' | 'rootless' | 'drop2', lead (true).
    progression(input, { octave = 3, voicing = 'close', lead = true } = {}) {
      const tokens = (Array.isArray(input) ? input : String(input).split(/[\s|]+/)).filter(Boolean);
      const center = (octave + 2) * 12 + 4;
      let prev = null;
      const chords = tokens.map(tok => {
        const [sym, beats] = tok.split(':');
        const c = parseNumeral(sym, root);
        let pcs = [...new Set(c.intervals.map(i => (c.pc + i) % 12))];
        if (voicing === 'rootless' && pcs.length > 3) pcs = pcs.filter(pc => pc !== c.pc);
        let notes = voiceNotes(pcs, lead ? prev : null, { center });
        if (voicing === 'drop2' && notes.length >= 4) {
          const i = notes.length - 2;
          notes = [notes[i] - 12, ...notes.slice(0, i), notes[notes.length - 1]];
        }
        prev = notes;
        const bass = (octave + 1) * 12 + c.bassPc;
        return { ...c, notes, bass: bass > notes[0] - 5 ? bass - 12 : bass, beats: Number(beats) || 4 };
      });
      const total = chords.reduce((s, c) => s + c.beats, 0);
      let pos = 0;
      for (const c of chords) {
        c.start = pos / total;
        c.length = c.beats / total;
        pos += c.beats;
      }
      return chords;
    },
  };
  return key;
}

// Seeded random. Same seed, same sound — that is what makes variations reproducible.
export function makeRand(seed = 1) {
  let a = (seed >>> 0) || 1;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * r());
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.chance = p => r() < p;
  r.bi = () => r() * 2 - 1;
  return r;
}

const perContext = new WeakMap();
export function createDSP(ctx) {
  let d = perContext.get(ctx);
  if (!d) {
    d = buildDSP(ctx);
    perContext.set(ctx, d);
  }
  return d;
}

const inNode = n => n.input || n;
const outNode = n => n.output || n;

function buildDSP(ctx) {
  const sr = ctx.sampleRate;
  const cache = new Map();
  const cached = (key, make) => {
    if (!cache.has(key)) cache.set(key, make());
    return cache.get(key);
  };

  const d = { ctx, sr, mtof, ftom, noteName, parseNote, dbToGain, gainToDb, clamp };

  // ---- basic nodes ----
  d.gain = (v = 1) => {
    const g = ctx.createGain();
    g.gain.value = v;
    return g;
  };

  d.osc = (type = 'sine', freq = 440, t = ctx.currentTime, stop) => {
    const o = ctx.createOscillator();
    if (typeof type === 'string') o.type = type;
    else o.setPeriodicWave(type);
    o.frequency.value = freq;
    o.start(t);
    if (stop != null) o.stop(stop);
    return o;
  };

  // Harmonic amplitudes -> PeriodicWave (use with d.osc).
  d.wave = (harmonics, phases) => {
    const key = `w:${harmonics.join(',')}`;
    return cached(key, () => {
      const real = new Float32Array(harmonics.length + 1);
      const imag = new Float32Array(harmonics.length + 1);
      harmonics.forEach((a, i) => {
        const ph = phases?.[i] ?? 0;
        real[i + 1] = a * Math.sin(ph);
        imag[i + 1] = a * Math.cos(ph);
      });
      return ctx.createPeriodicWave(real, imag);
    });
  };

  d.noiseBuffer = (color = 'white', seconds = 3) =>
    cached(`n:${color}:${seconds}`, () => {
      const len = Math.floor(sr * seconds);
      const b = ctx.createBuffer(2, len, sr);
      for (let c = 0; c < 2; c++) {
        const x = b.getChannelData(c);
        const rnd = makeRand(9001 + c * 7919);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
        for (let i = 0; i < len; i++) {
          const w = rnd() * 2 - 1;
          if (color === 'pink') {
            b0 = 0.99886 * b0 + w * 0.0555179;
            b1 = 0.99332 * b1 + w * 0.0750759;
            b2 = 0.969 * b2 + w * 0.153852;
            b3 = 0.8665 * b3 + w * 0.3104856;
            b4 = 0.55 * b4 + w * 0.5329522;
            b5 = -0.7616 * b5 - w * 0.016898;
            x[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
            b6 = w * 0.115926;
          } else if (color === 'brown') {
            last = (last + 0.02 * w) / 1.02;
            x[i] = last * 3.5;
          } else {
            x[i] = w;
          }
        }
      }
      return b;
    });

  // Looping noise source. `offset` (seconds) decorrelates stacked noise layers.
  d.noise = (color = 'white', t = ctx.currentTime, stop, offset = 0) => {
    const s = ctx.createBufferSource();
    s.buffer = d.noiseBuffer(color);
    s.loop = true;
    s.start(t, offset % 2.9);
    if (stop != null) s.stop(stop);
    return s;
  };

  d.buffer = (channels, rate = sr) => {
    const b = ctx.createBuffer(channels.length, channels[0].length, rate);
    channels.forEach((c, i) => b.copyToChannel(c, i));
    return b;
  };

  d.sample = (buffer, t = ctx.currentTime, { rate = 1, loop = false, offset = 0, stop } = {}) => {
    const s = ctx.createBufferSource();
    s.buffer = buffer;
    s.playbackRate.value = rate;
    s.loop = loop;
    s.start(t, offset);
    if (stop != null) s.stop(stop);
    return s;
  };

  d.filter = (type = 'lowpass', freq = 1000, Q = 0.707, gain = 0) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = clamp(freq, 10, sr / 2 - 100);
    f.Q.value = Q;
    f.gain.value = gain;
    return f;
  };

  d.pan = (v = 0) => {
    const p = ctx.createStereoPanner();
    p.pan.value = clamp(v, -1, 1);
    return p;
  };

  d.comp = ({ threshold = -18, ratio = 4, attack = 0.005, release = 0.12, knee = 6 } = {}) => {
    const c = ctx.createDynamicsCompressor();
    c.threshold.value = threshold;
    c.ratio.value = ratio;
    c.attack.value = attack;
    c.release.value = release;
    c.knee.value = knee;
    return c;
  };

  // Connect nodes (or {input, output} objects) in series; returns the last one.
  d.chain = (...nodes) => {
    const list = nodes.flat().filter(Boolean);
    for (let i = 0; i < list.length - 1; i++) outNode(list[i]).connect(inNode(list[i + 1]));
    return list[list.length - 1];
  };

  // ---- envelopes ----
  // Attack to peak, then decay toward sustain level (s is a fraction of peak).
  d.adsr = (param, t, { a = 0.005, d: dec = 0.2, s = 0.7, peak = 1, from = 0 } = {}) => {
    param.cancelScheduledValues(t);
    param.setValueAtTime(from, t);
    param.linearRampToValueAtTime(peak, t + Math.max(a, 0.0005));
    param.setTargetAtTime(peak * s, t + Math.max(a, 0.0005), Math.max(dec, 0.001) / 4);
  };

  // Release from whatever value the param has at time t.
  d.release = (param, t, r = 0.2) => {
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t);
    else param.cancelScheduledValues(t);
    param.setTargetAtTime(0, t, Math.max(r, 0.001) / 5);
  };

  // Percussive envelope: instant-ish attack then exponential (or linear) fall to silence.
  d.perc = (param, t, { a = 0.001, d: dec = 0.3, peak = 1, curve = 'exp' } = {}) => {
    param.cancelScheduledValues(t);
    param.setValueAtTime(0, t);
    param.linearRampToValueAtTime(peak, t + Math.max(a, 0.0002));
    if (curve === 'exp') param.exponentialRampToValueAtTime(Math.max(Math.abs(peak) * 1e-4, 1e-6), t + a + Math.max(dec, 0.001));
    else param.linearRampToValueAtTime(0, t + a + Math.max(dec, 0.001));
  };

  // Move a param from `from` to `to` over `time` seconds (exp curve needs positive values).
  d.sweep = (param, t, from, to, time, curve = 'exp') => {
    param.setValueAtTime(from, t);
    if (curve === 'exp' && from > 0 && to > 0) param.exponentialRampToValueAtTime(to, t + Math.max(time, 0.0005));
    else param.linearRampToValueAtTime(to, t + Math.max(time, 0.0005));
  };

  // Free-form automation: points are [time, value, 'lin'|'exp'|'set'].
  d.env = (param, points) => {
    for (const [time, value, kind = 'lin'] of points) {
      if (kind === 'set') param.setValueAtTime(value, time);
      else if (kind === 'exp' && value > 0) param.exponentialRampToValueAtTime(value, time);
      else param.linearRampToValueAtTime(value, time);
    }
  };

  d.lfo = (param, rate = 1, depth = 1, t = ctx.currentTime, type = 'sine', stop) => {
    const o = d.osc(type, rate, t, stop);
    const g = d.gain(depth);
    o.connect(g).connect(param);
    o.depth = g;
    return o;
  };

  // ---- distortion ----
  d.curve = (kind = 'tanh', amount = 0.5, n = 4096) => {
    const amt = Math.round(clamp(amount, 0, 1) * 100) / 100;
    return cached(`c:${kind}:${amt}`, () => {
      const c = new Float32Array(n);
      const k = 1 + amt * 30;
      const norm = Math.tanh(k);
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * 2 - 1;
        let y;
        switch (kind) {
          case 'hard': y = clamp(x * (1 + amt * 15), -1, 1); break;
          case 'fold': y = Math.sin(x * (1 + amt * 6) * Math.PI * 0.5); break;
          case 'asym': y = x >= 0 ? Math.tanh(k * x) / norm : (Math.tanh(k * 0.6 * x) / Math.tanh(k * 0.6)) * 0.8; break;
          case 'tube': y = (x >= 0 ? 1 - Math.exp(-k * x * 0.5) : -1 + Math.exp(k * x * 0.5)) / (1 - Math.exp(-k * 0.5)); break;
          default: y = Math.tanh(k * x) / norm;
        }
        c[i] = y;
      }
      return c;
    });
  };

  d.drive = (amount = 0.5, kind = 'tanh') => {
    const ws = ctx.createWaveShaper();
    ws.curve = d.curve(kind, amount);
    ws.oversample = '4x';
    return ws;
  };

  // Bitcrusher (AudioWorklet). bits 1–24, downsample = hold every N samples.
  d.crush = (bits = 8, downsample = 1, { persistent = false } = {}) =>
    new AudioWorkletNode(ctx, 'sl-crush', {
      parameterData: { bits, downsample },
      processorOptions: { persistent },
    });

  // ---- space ----
  d.impulse = (seconds = 2, { damp = 0.5, pre = 0 } = {}) => {
    const key = `ir:${seconds.toFixed(2)}:${damp.toFixed(2)}:${pre.toFixed(3)}`;
    return cached(key, () => {
      const preN = Math.floor(pre * sr);
      const len = Math.max(2, preN + Math.floor(sr * seconds));
      const b = ctx.createBuffer(2, len, sr);
      for (let c = 0; c < 2; c++) {
        const x = b.getChannelData(c);
        const rnd = makeRand(77 + c * 101);
        let lp = 0;
        for (let i = preN; i < len; i++) {
          const tt = (i - preN) / sr;
          const env = Math.exp((-6.9 * tt) / seconds);
          const coef = Math.min(0.96, damp * (0.15 + (0.85 * tt) / seconds));
          lp = lp * coef + (rnd() * 2 - 1) * (1 - coef);
          x[i] = lp * env;
        }
      }
      return b;
    });
  };

  // Algorithmic-ish convolution reverb. Returns {input, output, wet, dry}.
  d.reverb = (seconds = 2, { damp = 0.5, pre = 0.01, mix = 0.3 } = {}) => {
    const input = d.gain(), output = d.gain();
    const dry = d.gain(1 - mix * 0.5), wet = d.gain(mix);
    const conv = ctx.createConvolver();
    conv.buffer = d.impulse(seconds, { damp, pre });
    input.connect(dry).connect(output);
    input.connect(conv).connect(wet).connect(output);
    return { input, output, wet, dry, convolver: conv };
  };

  // Feedback delay with damping. Returns {input, output, wet, feedback}.
  d.delay = (time = 0.25, { feedback = 0.35, mix = 0.3, damp = 5000 } = {}) => {
    const input = d.gain(), output = d.gain(), wet = d.gain(mix);
    const dl = ctx.createDelay(6);
    dl.delayTime.value = time;
    const fb = d.gain(clamp(feedback, 0, 0.95));
    const lp = d.filter('lowpass', damp, 0.5);
    input.connect(output);
    input.connect(dl);
    dl.connect(lp).connect(fb).connect(dl);
    lp.connect(wet).connect(output);
    return { input, output, wet, feedback: fb, node: dl };
  };

  // Stereo ping-pong delay.
  d.pingpong = (time = 0.25, { feedback = 0.4, mix = 0.3, damp = 5000 } = {}) => {
    const input = d.gain(), output = d.gain(), wet = d.gain(mix);
    const l = ctx.createDelay(6), r = ctx.createDelay(6);
    l.delayTime.value = time;
    r.delayTime.value = time;
    const fbL = d.gain(clamp(feedback, 0, 0.95)), fbR = d.gain(clamp(feedback, 0, 0.95));
    const lp = d.filter('lowpass', damp, 0.5);
    const merge = ctx.createChannelMerger(2);
    input.connect(output);
    input.connect(lp).connect(l);
    l.connect(fbL).connect(r);
    r.connect(fbR).connect(l);
    l.connect(merge, 0, 0);
    r.connect(merge, 0, 1);
    merge.connect(wet).connect(output);
    return { input, output, wet };
  };

  // Stereo chorus. Call .stop(t) when used inside a voice so the LFOs end.
  d.chorus = ({ rate = 0.6, depth = 0.003, mix = 0.5, base = 0.012 } = {}, t = ctx.currentTime) => {
    const input = d.gain(), output = d.gain(), wet = d.gain(mix);
    input.connect(d.gain(1 - mix * 0.5)).connect(output);
    const lfos = [];
    [-1, 1].forEach((side, i) => {
      const dl = ctx.createDelay(0.1);
      dl.delayTime.value = base * (1 + i * 0.3);
      lfos.push(d.lfo(dl.delayTime, rate * (1 + i * 0.17), depth, t));
      input.connect(dl).connect(d.pan(side * 0.85)).connect(wet);
    });
    wet.connect(output);
    return { input, output, wet, stop: tt => lfos.forEach(o => o.stop(tt)) };
  };

  // ---- generators ----
  // Detuned oscillator stack. detune 0–1 maps to ±50 cents across the voices.
  d.supersaw = (freq, t = ctx.currentTime, { voices = 7, detune = 0.3, spread = 0.8, type = 'sawtooth' } = {}) => {
    const output = d.gain(1 / Math.sqrt(voices));
    const oscs = [];
    for (let i = 0; i < voices; i++) {
      const x = voices === 1 ? 0 : (i / (voices - 1)) * 2 - 1;
      const o = d.osc(type, freq, t + i * 0.00037);
      o.detune.value = x * detune * 50;
      o.connect(d.pan(x * spread)).connect(output);
      oscs.push(o);
    }
    return {
      output,
      oscs,
      glideTo(f, tt, time = 0.05) {
        for (const o of oscs) {
          if (o.frequency.cancelAndHoldAtTime) o.frequency.cancelAndHoldAtTime(tt);
          o.frequency.setTargetAtTime(f, tt, Math.max(time, 0.001) / 3);
        }
      },
      stop: tt => oscs.forEach(o => o.stop(tt)),
    };
  };

  // Two-operator FM. index is modulation depth relative to the carrier frequency.
  d.fm = (freq, t = ctx.currentTime, { ratio = 2, index = 2, type = 'sine', modType = 'sine' } = {}) => {
    const carrier = d.osc(type, freq, t);
    const mod = d.osc(modType, freq * ratio, t);
    const depth = d.gain(freq * index);
    mod.connect(depth).connect(carrier.frequency);
    return { output: carrier, carrier, mod, index: depth, stop: tt => { carrier.stop(tt); mod.stop(tt); } };
  };

  // Karplus-Strong plucked string (AudioWorklet, mono). Ends itself after `decay`.
  d.pluck = (freq, t = ctx.currentTime, { decay = 2, bright = 0.5, pick = 0.3, seed = 1 } = {}) =>
    new AudioWorkletNode(ctx, 'sl-pluck', {
      numberOfInputs: 0,
      outputChannelCount: [1],
      processorOptions: { freq, start: t, decay, bright, pick, seed },
    });

  // ---- voices ----
  // Standard sustaining voice: runs an ADSR on amp.gain and returns {release(t)}.
  // `sources` are anything with stop(t) (oscillators, supersaw stacks, chorus…).
  d.voice = (t, { amp, sources = [], a = 0.005, d: dec = 0.2, s = 0.8, r = 0.3, peak = 1 } = {}) => {
    d.adsr(amp.gain, t, { a, d: dec, s, peak });
    let released = false;
    return {
      release(tt) {
        if (released) return;
        released = true;
        tt = Math.max(tt, t);
        d.release(amp.gain, tt, r);
        const end = tt + r * 1.5 + 0.05;
        for (const src of sources) {
          try { src.stop(end); } catch { /* already stopped */ }
        }
      },
    };
  };

  return d;
}
