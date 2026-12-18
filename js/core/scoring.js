/* ============================================================
   Progression rules. Pure functions so they are easy to test
   and easy to reuse in another quiz/learning game.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  const XP_PER_LEVEL = 600;

  function levelFor(xp) {
    return Math.floor(xp / XP_PER_LEVEL) + 1;
  }

  function xpGain(streak, isBoss) {
    return (100 + Math.min(streak, 5) * 25) * (isBoss ? 2 : 1);
  }

  function xpIntoLevel(xp) {
    return xp % XP_PER_LEVEL;
  }

  F.scoring = { XP_PER_LEVEL, levelFor, xpGain, xpIntoLevel };
})(typeof globalThis !== 'undefined' ? globalThis : this);
