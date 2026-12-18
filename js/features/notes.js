/* ============================================================
   Field notes modal — renders the rules cheat sheet and handles
   its own open/close controls, focus return and focus trap.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  F.createNotes = function ({
    root: scope = document,
    rules,
    utils,
    onOpen = () => {},
    onClose = () => {}
  }) {
    const { qs, esc, inline } = utils;
    const refs = {
      modal: qs('#notesModal', scope),
      list: qs('#rulesList', scope),
      close: qs('#notesClose', scope),
      triggers: [qs('#notesBtn', scope), qs('#notesBtn2', scope)].filter(Boolean)
    };
    let lastFocus = null;

    function render() {
      refs.list.innerHTML = rules.map(([key, value]) =>
        `<div class="rule"><div class="rk">${esc(key)}</div><p>${inline(value)}</p></div>`
      ).join('');
    }

    function focusable() {
      return [...refs.modal.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter(el => !el.disabled && el.offsetParent !== null);
    }

    function open() {
      if (isOpen()) return;
      lastFocus = scopedActiveElement();
      refs.modal.classList.remove('hidden');
      refs.close.focus();
      onOpen();
    }

    function scopedActiveElement() {
      return typeof document !== 'undefined' ? document.activeElement : null;
    }

    function close() {
      if (!isOpen()) return;
      refs.modal.classList.add('hidden');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
      lastFocus = null;
      onClose();
    }

    function isOpen() {
      return !refs.modal.classList.contains('hidden');
    }

    refs.triggers.forEach(btn => btn.addEventListener('click', open));
    refs.close.addEventListener('click', close);
    refs.modal.addEventListener('click', event => {
      if (event.target === refs.modal) close();
    });
    refs.modal.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && scopedActiveElement() === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && scopedActiveElement() === last) {
        event.preventDefault();
        first.focus();
      }
    });

    return { render, open, close, isOpen };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
