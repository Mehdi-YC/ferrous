/* ============================================================
   Field notes modal — renders the rules cheat sheet and handles
   its own open/close controls.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  F.createNotes = function ({ root: scope = document, rules, utils }) {
    const { qs, esc, inline } = utils;
    const refs = {
      modal: qs('#notesModal', scope),
      list: qs('#rulesList', scope),
      close: qs('#notesClose', scope),
      triggers: [qs('#notesBtn', scope), qs('#notesBtn2', scope)].filter(Boolean)
    };

    function render() {
      refs.list.innerHTML = rules.map(([key, value]) =>
        `<div class="rule"><div class="rk">${esc(key)}</div><p>${inline(value)}</p></div>`
      ).join('');
    }

    function open() {
      refs.modal.classList.remove('hidden');
      refs.close.focus();
    }

    function close() {
      refs.modal.classList.add('hidden');
    }

    function isOpen() {
      return !refs.modal.classList.contains('hidden');
    }

    refs.triggers.forEach(btn => btn.addEventListener('click', open));
    refs.close.addEventListener('click', close);
    refs.modal.addEventListener('click', event => {
      if (event.target === refs.modal) close();
    });

    return { render, open, close, isOpen };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
