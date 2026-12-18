/* ============================================================
   Top-bar HUD (level, XP, streak, hearts, mute state).
   Pure renderer: reads store + current run/screen via callbacks.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  F.createHud = function ({ root: scope = document, store, scoring, getRun, getScreen }) {
    const state = store.state;
    const refs = {
      levelVal: scope.querySelector('#levelVal'),
      xpFill: scope.querySelector('#xpFill'),
      streakVal: scope.querySelector('#streakVal'),
      heartsPill: scope.querySelector('#heartsPill'),
      heartsHud: scope.querySelector('#heartsHud'),
      muteBtn: scope.querySelector('#muteBtn')
    };

    function render() {
      const run = getRun();
      const screen = getScreen();

      const level = scoring.levelFor(state.xp);
      refs.levelVal.textContent = level;
      refs.xpFill.style.width = (scoring.xpIntoLevel(state.xp) / scoring.XP_PER_LEVEL * 100) + '%';
      refs.levelVal.parentElement.title = `${state.xp} XP · ${scoring.XP_PER_LEVEL - scoring.xpIntoLevel(state.xp)} XP to level ${level + 1}`;

      const streak = run && screen === 'play' ? run.streak : state.bestStreak;
      refs.streakVal.textContent = streak;
      refs.streakVal.classList.toggle('streak-hot', streak >= 3);
      refs.streakVal.parentElement.title = run && screen === 'play' ? 'Current streak' : 'Best streak';

      const inPlay = !!(run && screen === 'play');
      refs.heartsPill.classList.toggle('hidden', !inPlay);
      if (inPlay) {
        refs.heartsHud.innerHTML = [0, 1, 2]
          .map(i => `<span class="${i < run.hearts ? '' : 'lost'}">♥</span>`)
          .join('');
      }

      refs.muteBtn.classList.toggle('off', state.muted);
      refs.muteBtn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
      refs.muteBtn.title = state.muted ? 'Unmute sound' : 'Mute sound';
      refs.muteBtn.setAttribute('aria-label', state.muted ? 'Unmute sound' : 'Mute sound');
    }

    return { render };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
