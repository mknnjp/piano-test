// 効果音の再生。AudioContext は最初の再生時まで作らない。
let enabled = true;
let actx: AudioContext | null = null;

export const setSoundEnabled = (on: boolean): void => {
  enabled = on;
};

export const isSoundEnabled = (): boolean => enabled;

export const tone = (frequency: number, delay = 0): void => {
  if (!enabled) return;
  try {
    actx =
      actx ||
      new (
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      )();
    if (actx.state === 'suspended') actx.resume();
    const startTime = actx.currentTime + delay + 0.01;
    const outputGain = actx.createGain();
    outputGain.gain.setValueAtTime(0.0001, startTime);
    outputGain.gain.exponentialRampToValueAtTime(0.3, startTime + 0.008);
    outputGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.5);
    const lowpassFilter = actx.createBiquadFilter();
    lowpassFilter.type = 'lowpass';
    lowpassFilter.frequency.setValueAtTime(Math.max(frequency * 7, 1200), startTime);
    lowpassFilter.frequency.exponentialRampToValueAtTime(Math.max(frequency * 1.6, 500), startTime + 0.9);
    for (const [multiple, waveType, gainValue] of [
      [1, 'triangle', 1],
      [2, 'sine', 0.32],
      [3, 'sine', 0.12],
      [4, 'sine', 0.05],
    ] as const) {
      const oscillator = actx.createOscillator(),
        gainNode = actx.createGain();
      oscillator.type = waveType;
      oscillator.frequency.value = frequency * multiple;
      gainNode.gain.value = gainValue;
      oscillator.connect(gainNode).connect(lowpassFilter);
      oscillator.start(startTime);
      oscillator.stop(startTime + 1.6);
    }
    lowpassFilter.connect(outputGain).connect(actx.destination);
  } catch {
    /* ignore */
  }
};
