import * as Tone from 'tone';

class SoundManager {
  private synth: Tone.Synth | null = null;
  private initialized = false;

  async init() {
    if (this.initialized) return;
    
    try {
      await Tone.start();
      this.synth = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: {
          attack: 0.005,
          decay: 0.1,
          sustain: 0.3,
          release: 0.4,
        },
      }).toDestination();
      
      this.synth.volume.value = -10;
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  }

  playHover() {
    if (!this.synth) return;
    this.synth.triggerAttackRelease('C5', '0.1');
  }

  playClick() {
    if (!this.synth) return;
    this.synth.triggerAttackRelease('E5', '0.15');
  }

  playActivate() {
    if (!this.synth) return;
    this.synth.triggerAttackRelease('G5', '0.2');
  }

  playModeSound(modeIndex: number) {
    if (!this.synth) return;
    const notes = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6'];
    this.synth.triggerAttackRelease(notes[modeIndex] || 'C5', '0.3');
  }

  playSuccess() {
    if (!this.synth) return;
    this.synth.triggerAttackRelease('A5', '0.3');
  }

  playHit() {
    if (!this.synth) return;
    this.synth.triggerAttackRelease('E5', '0.2');
  }

  playMiss() {
    if (!this.synth) return;
    this.synth.triggerAttackRelease('C4', '0.25');
  }
}

export const soundManager = new SoundManager();
