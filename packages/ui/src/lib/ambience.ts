/** Generated ambient sounds with the Web Audio API: no files, nothing to license. */
export type AmbienceMode = 'rain' | 'birds' | 'fire';

export class AmbienceEngine {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private nodes: AudioNode[] = [];
  private timers: number[] = [];
  mode: AmbienceMode | null = null;

  private ensure() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.35;
      this.out.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return { ctx: this.ctx, out: this.out! };
  }

  private noise(ctx: AudioContext, seconds = 2) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048;
      d[i] = (b0 + b1 + b2 + w * 0.05) * 0.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    return src;
  }

  setVolume(v: number) {
    if (this.out && this.ctx) this.out.gain.setTargetAtTime(Math.max(0, Math.min(1, v)), this.ctx.currentTime, 0.05);
  }

  stop() {
    this.timers.forEach((t) => window.clearInterval(t));
    this.nodes.forEach((n) => { try { (n as AudioScheduledSourceNode).stop?.(); n.disconnect(); } catch { /* already stopped */ } });
    this.timers = [];
    this.nodes = [];
    this.mode = null;
  }

  play(mode: AmbienceMode) {
    this.stop();
    const { ctx, out } = this.ensure();
    this.mode = mode;
    const chain = (...ns: AudioNode[]) => { ns.reduce((a, b) => (a.connect(b), b)); ns[ns.length - 1].connect(out); this.nodes.push(...ns); };

    if (mode === 'rain') {
      const src = this.noise(ctx);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
      const g = ctx.createGain(); g.gain.value = 0.9;
      chain(src, lp, g); src.start();
    }

    if (mode === 'fire') {
      const src = this.noise(ctx);
      const bp = ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 400;
      const g = ctx.createGain(); g.gain.value = 0.7;
      chain(src, bp, g); src.start();
      this.timers.push(window.setInterval(() => {
        const t = ctx.currentTime;
        const pop = this.noise(ctx, 0.1);
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500 + Math.random() * 2000;
        const pg = ctx.createGain(); pg.gain.setValueAtTime(0.25 * Math.random(), t); pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        pop.connect(hp).connect(pg).connect(out); pop.start(t); pop.stop(t + 0.08);
      }, 180));
    }

    if (mode === 'birds') {
      for (const f of [146.83, 220]) {
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const g = ctx.createGain(); g.gain.value = 0.035;
        chain(o, g); o.start();
      }
      this.timers.push(window.setInterval(() => {
        const t = ctx.currentTime;
        const o = ctx.createOscillator(); const g = ctx.createGain();
        const f = 2400 + Math.random() * 800;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f + (Math.random() * 600 - 300), t + 0.15);
        o.frequency.exponentialRampToValueAtTime(f - 400, t + 0.25);
        g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.04, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        o.connect(g).connect(out); o.start(t); o.stop(t + 0.3);
      }, 2400));
    }
  }
}
