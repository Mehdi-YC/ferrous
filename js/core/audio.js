/* ============================================================
   Optional Web Audio synth. No files, no dependencies.
   isMuted is a callback so the synth stays decoupled from state.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  F.createSynth = function ({ isMuted = () => false } = {}) {
    let audioCtx = null;

    function play(kind) {
      if (isMuted()) return;
      try {
        audioCtx = audioCtx || new (root.AudioContext || root.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        const voice = (freq, start, duration, type = 'sine', volume = 0.045, endFreq = null) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now + start);
          if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + start + duration);
          gain.gain.setValueAtTime(0.0001, now + start);
          gain.gain.exponentialRampToValueAtTime(volume, now + start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);
          osc.connect(gain).connect(audioCtx.destination);
          osc.start(now + start);
          osc.stop(now + start + duration + 0.02);
        };

        if (kind === 'ok') {
          voice(523.25, 0, 0.12, 'triangle', 0.05);
          voice(783.99, 0.09, 0.16, 'triangle', 0.045);
        } else if (kind === 'bad') {
          voice(150, 0, 0.22, 'sawtooth', 0.035, 90);
          voice(110, 0.06, 0.2, 'square', 0.02, 70);
        } else if (kind === 'win') {
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => voice(f, i * 0.1, 0.3, 'triangle', 0.045));
        } else if (kind === 'boss') {
          voice(110, 0, 0.5, 'sawtooth', 0.04, 55);
          voice(82.4, 0.12, 0.6, 'triangle', 0.03, 41);
        } else {
          voice(420, 0, 0.045, 'square', 0.018);
        }
      } catch (err) { /* audio is optional */ }
    }

    return { play };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
