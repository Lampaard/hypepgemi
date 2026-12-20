const SCALE = [0, 3, 5, 7, 10, 12, 15, 17];

export class Synth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private volume = 0.7;

  start(seed: number, volume: number) {
    this.stop();
    if (typeof window === "undefined") return;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    this.ctx ??= new Ctor();
    void this.ctx.resume();
    this.master = this.ctx.createGain();
    this.volume = volume;
    this.master.gain.value = volume * 0.35;
    this.master.connect(this.ctx.destination);

    const root = 110 * Math.pow(2, ((Math.round(seed) % 12) - 6) / 12);
    const tempo = 300 + (Math.round(seed) % 5) * 30;
    this.step = 0;
    this.timer = setInterval(() => {
      const ctx = this.ctx;
      const out = this.master;
      if (!ctx || !out) return;
      const i = this.step++;
      const degree = SCALE[(i * 3 + (i >> 2)) % SCALE.length];
      this.note(ctx, out, root * 2 * Math.pow(2, degree / 12), 0.5, "triangle", 0.5);
      if (i % 4 === 0) {
        const bass = SCALE[((i >> 2) * 2) % 5];
        this.note(ctx, out, root * Math.pow(2, bass / 12), 1.4, "sine", 0.9);
      }
      if (i % 8 === 4) {
        this.note(ctx, out, root * 4 * Math.pow(2, SCALE[(i >> 1) % 8] / 12), 0.9, "sine", 0.25);
      }
    }, tempo);
  }

  private note(
    ctx: AudioContext,
    out: GainNode,
    freq: number,
    length: number,
    type: OscillatorType,
    level: number,
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(level * 0.5, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + length + 0.05);
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (this.master) this.master.gain.value = volume * 0.35;
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.master) {
      this.master.disconnect();
      this.master = null;
    }
  }
}
