import { TrackItem } from '../types';

class AirAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscNodes: OscillatorNode[] = [];
  private lfoNode: OscillatorNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private isPlaying = false;
  private currentVolume = 0.75;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.currentVolume * 0.18;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(normalized: number): void {
    this.currentVolume = Math.max(0, Math.min(1, normalized));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.currentVolume * 0.18, this.ctx.currentTime, 0.04);
    }
    if (this.audioEl) {
      this.audioEl.volume = this.currentVolume;
    }
  }

  public startTrack(track: TrackItem): void {
    this.stop();
    const ctx = this.ensureContext();
    this.isPlaying = true;

    if (track.audioUrl) {
      const el = new Audio(track.audioUrl);
      el.crossOrigin = 'anonymous';
      el.loop = true;
      el.volume = this.currentVolume;
      this.audioEl = el;
      try {
        this.mediaSource = ctx.createMediaElementSource(el);
        this.mediaSource.connect(ctx.destination);
      } catch {
        // Fallback to direct element playback
      }
      void el.play().catch(() => {
        // Browser autoplay policy may require interaction
      });
      return;
    }

    if (!this.masterGain) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;
    filter.connect(this.masterGain);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.25;
    lfoGain.gain.value = 320;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    this.lfoNode = lfo;

    track.baseFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      oscGain.gain.value = 0.22 / (idx + 1);
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      this.oscNodes.push(osc);
    });
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  public resume(track: TrackItem): void {
    if (this.isPlaying) return;
    if (this.audioEl) {
      this.isPlaying = true;
      void this.audioEl.play().catch(() => {});
      return;
    }
    if (this.oscNodes.length > 0 && this.masterGain && this.ctx) {
      this.isPlaying = true;
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.masterGain.gain.setTargetAtTime(this.currentVolume * 0.18, this.ctx.currentTime, 0.05);
      return;
    }
    this.startTrack(track);
  }

  public stop(): void {
    this.isPlaying = false;
    for (const osc of this.oscNodes) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped
      }
    }
    this.oscNodes = [];

    if (this.lfoNode) {
      try {
        this.lfoNode.stop();
        this.lfoNode.disconnect();
      } catch {
        // Ignore
      }
      this.lfoNode = null;
    }

    if (this.mediaSource) {
      try {
        this.mediaSource.disconnect();
      } catch {
        // Ignore
      }
      this.mediaSource = null;
    }

    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
  }
}

export const airAudioEngine = new AirAudioEngine();
