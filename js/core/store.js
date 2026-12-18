/* ============================================================
   Tiny localStorage-backed store. Swap `storage` for tests or
   for a different persistence backend.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  F.createStore = function ({ key, defaults, normalize, storage } = {}) {
    if (!key || typeof defaults !== 'function') throw new Error('createStore needs a key and defaults()');
    const backing = storage !== undefined ? storage : (typeof localStorage !== 'undefined' ? localStorage : null);

    function read() {
      try {
        if (!backing) return defaults();
        const raw = backing.getItem(key);
        if (!raw) return defaults();
        const parsed = JSON.parse(raw);
        if (normalize) return normalize(parsed, defaults());
        return Object.assign(defaults(), parsed && typeof parsed === 'object' ? parsed : {});
      } catch (err) {
        return defaults();
      }
    }

    function save() {
      try {
        if (backing) backing.setItem(key, JSON.stringify(state));
      } catch (err) { /* private mode or quota — the session still works */ }
    }

    const state = read();

    function reset() {
      Object.assign(state, defaults());
      save();
      return state;
    }

    return { state, save, reset };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
