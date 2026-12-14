import { SoundscapeType } from '../types/nexo';

class SensoryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNode: AudioNode | null = null;
  private secondaryOsc: OscillatorNode | null = null;
  private currentType: SoundscapeType = 'none';
  private isPlaying = false;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(type: SoundscapeType, volumePct: number) {
    this.stop();
    if (type === 'none') return;

    const ctx = this.ensureContext();
    const gain = ctx.createGain();
    const normalized = Math.max(0.01, Math.min(0.45, (volumePct / 100) * 0.35));
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(normalized, ctx.currentTime + 0.5);
    gain.connect(ctx.destination);
    this.masterGain = gain;
    this.currentType = type;
    this.isPlaying = true;

    if (type === 'pink' || type === 'brown' || type === 'rain') {
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);

      if (type === 'pink') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
          b6 = white * 0.115926;
        }
      } else if (type === 'brown') {
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 0.28;
        }
      } else {
        // rain: gentle modulated filtered noise
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.06 * white) / 1.06;
          output[i] = lastOut * 0.22;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = type === 'brown' ? 420 : type === 'rain' ? 1400 : 1800;

      source.connect(filter);
      filter.connect(gain);
      source.start();
      this.activeNode = source;
    } else if (type === 'harmonic') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.value = 216;
      osc2.frequency.value = 324;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.18;

      osc1.connect(subGain);
      osc2.connect(subGain);
      subGain.connect(gain);
      osc1.start();
      osc2.start();
      this.activeNode = osc1;
      this.secondaryOsc = osc2;
    }
  }

  public updateVolume(volumePct: number) {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const normalized = Math.max(0.01, Math.min(0.45, (volumePct / 100) * 0.35));
    this.masterGain.gain.setTargetAtTime(normalized, this.ctx.currentTime, 0.08);
  }

  public stop() {
    this.isPlaying = false;
    this.currentType = 'none';
    if (this.activeNode) {
      try {
        if ('stop' in this.activeNode && typeof (this.activeNode as AudioBufferSourceNode).stop === 'function') {
          (this.activeNode as AudioBufferSourceNode).stop();
        }
        this.activeNode.disconnect();
      } catch {
        // ignore cleanup error
      }
      this.activeNode = null;
    }
    if (this.secondaryOsc) {
      try {
        this.secondaryOsc.stop();
        this.secondaryOsc.disconnect();
      } catch {
        // ignore
      }
      this.secondaryOsc = null;
    }
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // ignore
      }
      this.masterGain = null;
    }
  }

  public playGentleChime(frequency = 432) {
    try {
      const ctx = this.ensureContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // ignore if audio blocked
    }
  }

  public getStatus() {
    return {
      isPlaying: this.isPlaying,
      currentType: this.currentType,
    };
  }
}

export const audioEngine = new SensoryAudioEngine();
