import { AudioPresetId } from "@/types/spec";

interface PresetConfig {
  bpm: number;
  chords: number[][];
  filterFreq: number;
  wave: OscillatorType;
}

const PRESETS: Record<AudioPresetId, PresetConfig> = {
  cruise: {
    bpm: 88,
    chords: [
      [130.81, 196.0, 246.94, 293.66],
      [110.0, 164.81, 196.0, 246.94],
      [146.83, 220.0, 261.63, 329.63],
      [98.0, 146.83, 196.0, 246.94],
    ],
    filterFreq: 720,
    wave: "triangle",
  },
  lofi: {
    bpm: 76,
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 196.0, 246.94, 329.63],
    ],
    filterFreq: 540,
    wave: "sine",
  },
  sprint: {
    bpm: 118,
    chords: [
      [110.0, 164.81, 220.0, 261.63],
      [123.47, 185.0, 246.94, 293.66],
      [130.81, 196.0, 261.63, 329.63],
      [146.83, 220.0, 293.63, 349.23],
    ],
    filterFreq: 1100,
    wave: "sawtooth",
  },
};

class SpecAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;
  private preset: AudioPresetId = "cruise";
  private sfxEnabled = true;

  private ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.16;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public setVolume(value: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(0.4, value)), this.ctx.currentTime, 0.05);
    }
  }

  public setPreset(preset: AudioPresetId) {
    this.preset = preset;
    if (this.playing) {
      this.stop();
      this.start(preset);
    }
  }

  public start(preset?: AudioPresetId) {
    if (preset) this.preset = preset;
    const ctx = this.ensureContext();
    if (!ctx || this.playing) return;
    this.playing = true;
    const cfg = PRESETS[this.preset];
    const stepMs = (60 / cfg.bpm / 2) * 1000;

    const tick = () => {
      if (!this.playing || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const chordIndex = Math.floor(this.step / 8) % cfg.chords.length;
      const chord = cfg.chords[chordIndex];

      if (this.step % 8 === 0) {
        chord.forEach((freq) => {
          if (!this.ctx || !this.masterGain) return;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc.type = cfg.wave;
          osc.frequency.setValueAtTime(freq, now);
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(cfg.filterFreq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.08, now + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + (stepMs * 7.5) / 1000);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + (stepMs * 8) / 1000);
        });
      }

      if (this.step % 4 === 0) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = "sine";
        kick.frequency.setValueAtTime(110, now);
        kick.frequency.exponentialRampToValueAtTime(38, now + 0.14);
        kGain.gain.setValueAtTime(0.32, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        kick.connect(kGain);
        kGain.connect(this.masterGain);
        kick.start(now);
        kick.stop(now + 0.19);
      }

      if (this.step % 2 === 1) {
        const hat = this.ctx.createOscillator();
        const hGain = this.ctx.createGain();
        hat.type = "square";
        hat.frequency.setValueAtTime(6400, now);
        hGain.gain.setValueAtTime(0.015, now);
        hGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
        hat.connect(hGain);
        hGain.connect(this.masterGain);
        hat.start(now);
        hat.stop(now + 0.045);
      }

      this.step += 1;
    };

    tick();
    this.timer = window.setInterval(tick, stepMs);
  }

  public stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  public getAmplitude(): number {
    if (!this.analyser || !this.playing) return 0;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    const sum = data.reduce((acc, v) => acc + v, 0);
    return sum / (data.length * 255);
  }

  public playSfx(type: "click" | "success" | "error" | "alert") {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === "click") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
      return;
    }

    if (type === "success") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.07);
      osc.frequency.setValueAtTime(783.99, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.29);
      return;
    }

    if (type === "error") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.18);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.23);
      return;
    }

    osc.type = "square";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(660, now + 0.09);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }
}

export const audioEngine = new SpecAudioEngine();