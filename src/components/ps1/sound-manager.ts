"use client";

// PS1 NEXUS - Retro sound manager using Web Audio API
// Generates authentic-sounding PS1 menu beeps, confirmations, and ambient tones.

type SoundType = "move" | "select" | "confirm" | "cancel" | "error" | "boot" | "hover";

class PS1SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = true;
  private volume = 0.3;

  private ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AC();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(v: boolean) {
    this.enabled = v;
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain) this.masterGain.gain.value = this.volume;
  }

  private tone(freq: number, duration: number, type: OscillatorType = "square", delay = 0, gain = 0.4) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.enabled) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.005);
    env.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(env).connect(this.masterGain);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  private noise(duration: number, gain = 0.15, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.enabled) return;
    const t0 = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, t0);
    env.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    src.connect(env).connect(this.masterGain);
    src.start(t0);
    src.stop(t0 + duration);
  }

  play(type: SoundType) {
    switch (type) {
      case "move":
        this.tone(880, 0.05, "square", 0, 0.25);
        break;
      case "hover":
        this.tone(1200, 0.03, "sine", 0, 0.12);
        break;
      case "select":
        this.tone(660, 0.06, "square", 0, 0.3);
        this.tone(990, 0.08, "square", 0.04, 0.3);
        break;
      case "confirm":
        this.tone(523, 0.08, "square", 0, 0.35);
        this.tone(659, 0.08, "square", 0.06, 0.35);
        this.tone(784, 0.12, "square", 0.12, 0.35);
        break;
      case "cancel":
        this.tone(440, 0.06, "square", 0, 0.3);
        this.tone(330, 0.1, "square", 0.05, 0.3);
        break;
      case "error":
        this.tone(200, 0.15, "sawtooth", 0, 0.4);
        this.tone(150, 0.2, "sawtooth", 0.1, 0.4);
        break;
      case "boot":
        // Rising sweep like PS1 BIOS
        this.tone(220, 0.4, "sine", 0, 0.3);
        this.tone(440, 0.4, "sine", 0.1, 0.25);
        this.tone(880, 0.3, "sine", 0.2, 0.2);
        this.noise(0.6, 0.08, 0);
        break;
    }
  }

  unlock() {
    this.ensureContext();
  }
}

export const ps1Sound = new PS1SoundManager();
