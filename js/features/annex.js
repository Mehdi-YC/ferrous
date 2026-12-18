/* ============================================================
   Git + Linux 20% toolkit — a short question-and-answer list.
   Shows one tool at a time; each question reveals its command.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  F.createAnnex = function ({ root: scope, data, utils, sfx = () => {}, onClose = () => {} }) {
    const { qs, qsa, esc, inline } = utils;
    const refs = {
      backBtn: qs('#annexBackBtn', scope),
      list: qs('#annexList', scope),
      tabs: qsa('.annex-tab', scope)
    };

    const state = { tab: 'git', openId: null };

    function renderList() {
      const key = state.tab;
      const section = data[key];

      refs.list.innerHTML = section.questions.map((item, index) => {
        const open = state.openId === item.id;
        const buttonId = `annex-q-${key}-${item.id}`;
        const answerId = `annex-a-${key}-${item.id}`;
        const commands = Array.isArray(item.commands) ? item.commands : [item.commands];
        return `<article class="annex-q${open ? ' open' : ''}">
          <button class="annex-q-btn" type="button" id="${buttonId}" data-q-id="${esc(item.id)}" aria-expanded="${open}" aria-controls="${answerId}">
            <span class="annex-num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
            <span class="annex-question">${inline(item.q)}</span>
            <span class="annex-toggle" aria-hidden="true"></span>
          </button>
          <div class="annex-a" id="${answerId}" role="region" aria-labelledby="${buttonId}"${open ? '' : ' hidden'}>
            <pre><code>${esc(commands.join('\n'))}</code></pre>
            <p>${inline(item.a)}</p>
          </div>
        </article>`;
      }).join('');
    }

    function render() {
      refs.tabs.forEach(tab => {
        const key = tab.dataset.annexTab;
        const active = key === state.tab;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
        const count = tab.querySelector('.count');
        if (count && data[key]) count.textContent = data[key].questions.length;
      });
      refs.list.setAttribute('aria-labelledby', state.tab === 'git' ? 'annexTabGit' : 'annexTabLinux');
      renderList();
    }

    function switchTab(tabKey) {
      if (!data[tabKey] || state.tab === tabKey) return;
      state.tab = tabKey;
      state.openId = null;
      render();
      sfx('click');
    }

    function toggleQuestion(id) {
      state.openId = state.openId === id ? null : id;
      sfx('click');
      renderList();
      const button = refs.list.querySelector(`.annex-q-btn[data-q-id="${id}"]`);
      if (button) button.focus();
    }

    function prepare() {
      state.openId = null;
      render();
    }

    refs.backBtn.addEventListener('click', onClose);
    refs.list.addEventListener('click', event => {
      const button = event.target.closest('.annex-q-btn');
      if (button) toggleQuestion(button.dataset.qId);
    });
    refs.tabs.forEach(tab => {
      tab.addEventListener('click', () => switchTab(tab.dataset.annexTab));
      tab.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const i = refs.tabs.indexOf(tab);
        const next = refs.tabs[(i + (event.key === 'ArrowRight' ? 1 : refs.tabs.length - 1)) % refs.tabs.length];
        next.focus();
        switchTab(next.dataset.annexTab);
      });
    });

    return {
      prepare,
      render,
      snapshot() {
        const section = data[state.tab];
        const item = section.questions.find(q => q.id === state.openId);
        return {
          tab: state.tab,
          openId: state.openId,
          openQuestion: item ? item.q : null,
          rendered: refs.list.querySelectorAll('.annex-q').length,
          expanded: refs.list.querySelectorAll('.annex-q-btn[aria-expanded="true"]').length
        };
      }
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
