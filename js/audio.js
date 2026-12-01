class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;

    // Estado del secuenciador musical
    this.musicPlaying = false;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.dangerRatio = 0; // 0 = seguro, 1 = lava pegada a los pies

    // Patrón de 32 semicorcheas en Re menor (estilo mazmorra/castillo retro)
    this.melodySeq = [
      293.66, 0, 349.23, 0, 440.0, 0, 349.23, 392.0, 440.0, 0, 523.25, 0,
      493.88, 0, 440.0, 0, 392.0, 0, 440.0, 0, 349.23, 0, 329.63, 0, 293.66, 0,
      261.63, 293.66, 329.63, 0, 220.0, 0,
    ];

    this.bassSeq = [
      146.83, 0, 146.83, 0, 146.83, 0, 174.61, 0, 220.0, 0, 220.0, 0, 196.0, 0,
      174.61, 0, 196.0, 0, 196.0, 0, 174.61, 0, 164.81, 0, 146.83, 0, 130.81, 0,
      110.0, 0, 130.81, 0,
    ];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  setDangerLevel(ratio) {
    this.dangerRatio = Math.max(0, Math.min(1, ratio));
  }

  startMusic() {
    this.init();
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    this.stepIndex = 0;
    this.scheduleNextStep();
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  scheduleNextStep() {
    if (!this.musicPlaying) return;

    if (!this.muted && this.ctx && this.ctx.state === "running") {
      const melFreq = this.melodySeq[this.stepIndex];
      const bassFreq = this.bassSeq[this.stepIndex];

      // Volumen bajo para no tapar nunca los saltos ni avisos de peligro
      if (melFreq > 0) {
        const melVol = 0.032 + this.dangerRatio * 0.015;
        this.playTone("square", melFreq, melFreq, 0.11, melVol);
      }
      if (bassFreq > 0) {
        const bassVol = 0.055 + this.dangerRatio * 0.02;
        this.playTone("triangle", bassFreq, bassFreq * 0.98, 0.14, bassVol);
      }
    }

    this.stepIndex = (this.stepIndex + 1) % this.melodySeq.length;

    // Tempo dinámico: 125 BPM en calma -> hasta 178 BPM cuando la lava está cerca
    const currentBPM = 125 + this.dangerRatio * 53;
    const stepDurationMs = (60 / currentBPM / 2) * 1000;

    this.musicTimer = setTimeout(() => this.scheduleNextStep(), stepDurationMs);
  }

  playTone(type, startFreq, endFreq, duration, volume = 0.12) {
    if (this.muted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(endFreq, 20),
      now + duration,
    );

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  jump() {
    this.playTone("square", 180, 480, 0.14, 0.08);
  }

  doubleJump() {
    this.playTone("square", 320, 760, 0.16, 0.09);
  }

  comboHit(comboCount) {
    const semitone = Math.min(comboCount, 18);
    const freq = 260 * Math.pow(1.06, semitone);
    this.playTone("triangle", freq, freq * 1.25, 0.11, 0.11);
  }

  comboBreak() {
    this.playTone("sawtooth", 150, 65, 0.16, 0.08);
  }

  crack() {
    this.playTone("triangle", 140, 70, 0.08, 0.12);
  }

  breakPlatform() {
    this.playTone("sawtooth", 130, 35, 0.22, 0.14);
  }

  hazard() {
    this.playTone("sawtooth", 420, 90, 0.18, 0.08);
  }

  hurt() {
    this.playTone("sawtooth", 320, 95, 0.25, 0.15);
  }

  heal() {
    if (this.muted || !this.ctx) return;
    const notes = [440, 587.33, 880];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone("triangle", freq, freq * 1.05, 0.14, 0.12);
      }, i * 65);
    });
  }

  death() {
    this.playTone("sawtooth", 260, 40, 0.45, 0.18);
  }

  newRecord() {
    if (this.muted || !this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone("square", freq, freq, 0.12, 0.08);
      }, i * 75);
    });
  }
}

export const audio = new SoundFX();
