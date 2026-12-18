/* ============================================================
   Frame playback controller for visualisations / step-throughs.
   Owns frame index, play/pause, stepping, looping timer and
   end-state. It knows nothing about sorting, search or the DOM:
   the caller supplies frames + render/state callbacks.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  F.createPlayback = function ({
    delay = () => 500,
    shouldContinue = () => true,
    onFrame,
    onPlayingChange
  } = {}) {
    let frames = [];
    let frame = 0;
    let playing = false;
    let timer = null;

    const readDelay = () => Math.max(20, Number(delay()) || 500);
    const atEnd = () => frames.length > 0 && frame >= frames.length - 1;
    const emitFrame = () => { if (onFrame) onFrame(frames[frame], frame, frames.length); };
    const emitPlaying = () => { if (onPlayingChange) onPlayingChange(playing); };

    function clearTimer() {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    }

    function stop() {
      const wasPlaying = playing;
      clearTimer();
      playing = false;
      if (wasPlaying) emitPlaying();
    }

    function finish() {
      clearTimer();
      playing = false;
      emitPlaying();
      emitFrame();
    }

    function tick() {
      if (!shouldContinue()) { stop(); return; }
      if (frame >= frames.length - 1) { finish(); return; }
      frame += 1;
      if (frame >= frames.length - 1) finish();
      else emitFrame();
    }

    function play() {
      if (playing || !frames.length) return;
      if (frame >= frames.length - 1) frame = 0;
      playing = true;
      emitPlaying();
      emitFrame();
      timer = setInterval(tick, readDelay());
    }

    function toggle() {
      if (playing) stop();
      else play();
    }

    function step() {
      const wasPlaying = playing;
      stop();
      if (frame < frames.length - 1) {
        frame += 1;
        emitFrame();
      } else if (wasPlaying) {
        emitFrame();
      }
    }

    function load(nextFrames) {
      clearTimer();
      playing = false;
      frames = Array.isArray(nextFrames) ? nextFrames.slice() : [];
      frame = 0;
      emitPlaying();
      emitFrame();
    }

    function reset() {
      const wasPlaying = playing;
      clearTimer();
      playing = false;
      frame = 0;
      if (wasPlaying) emitPlaying();
      emitFrame();
    }

    function restartTimer() {
      if (!playing) return;
      clearTimer();
      timer = setInterval(tick, readDelay());
    }

    function goTo(index) {
      stop();
      if (!frames.length) return;
      frame = Math.max(0, Math.min(frames.length - 1, Number(index) || 0));
      emitFrame();
    }

    return {
      play,
      stop,
      toggle,
      step,
      load,
      reset,
      restartTimer,
      goTo,
      get frame() { return frame; },
      get frames() { return frames; },
      get playing() { return playing; },
      get length() { return frames.length; },
      get atEnd() { return atEnd(); }
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
