// Two-operator FM keys with a shared reverb bus. Ratio 1 = electric piano, 3.5 = bell.
export default {
  name: 'FM Bell Keys',
  description: 'Glassy FM keys. Ratio 1–2 for electric piano, 3.5+ for bells. Space is a shared reverb.',
  tags: ['keys', 'bell', 'fm', 'rnb'],
  type: 'synth',
  root: 'C3',
  hold: 1.2,
  tail: p => Math.min(p.decay, 4) + 2.5 * p.space,
  params: {
    ratio: { options: [0.5, 1, 2, 3, 3.5, 4, 5, 7], default: 3.5 },
    index: { min: 0, max: 10, default: 3.5, unit: 'x', label: 'Brightness' },
    strike: { min: 0.03, max: 3, default: 0.5, curve: 'exp', unit: 's', hint: 'How fast the brightness fades' },
    decay: { min: 0.3, max: 8, default: 2.8, curve: 'exp', unit: 's' },
    detune: { min: 0, max: 20, default: 5, unit: 'ct' },
    tone: { min: 1000, max: 16000, default: 9000, curve: 'exp', unit: 'Hz' },
    space: { min: 0, max: 1, default: 0.3, unit: '%' },
  },
  bus({ dsp, out, p }) {
    const rv = dsp.reverb(2.6, { damp: 0.55, pre: 0.02, mix: p.space });
    rv.output.connect(out);
    return rv.input;
  },
  play({ t, note, vel, p, dsp, out }) {
    const f = dsp.mtof(note);
    const amp = dsp.gain(0);
    const sources = [];
    for (const [cents, pan] of [[-p.detune / 2, -0.35], [p.detune / 2, 0.35]]) {
      const fm = dsp.fm(f * 2 ** (cents / 1200), t, { ratio: p.ratio, index: 0 });
      fm.index.gain.setValueAtTime(f * p.index * (0.4 + 0.6 * vel), t);
      fm.index.gain.setTargetAtTime(f * p.index * 0.08, t + 0.002, p.strike / 3);
      dsp.chain(fm, dsp.pan(pan), amp);
      sources.push(fm);
    }
    dsp.chain(amp, dsp.filter('lowpass', p.tone, 0.5), out);
    return dsp.voice(t, { amp, sources, a: 0.002, d: p.decay, s: 0, r: 0.35, peak: 0.45 * vel });
  },
};
