/* ============================================================
   Git + Linux A–Z annex — searchable/lettered field manual.
   Mounts on any container with the annex markup.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  F.createAnnex = function ({ root: scope, data, utils, sfx = () => {}, onClose = () => {} }) {
    const { qs, qsa, esc, inline } = utils;
    const refs = {
      backBtn: qs('#annexBackBtn', scope),
      search: qs('#annexSearch', scope),
      letters: qs('#annexLetters', scope),
      status: qs('#annexStatus', scope),
      grid: qs('#annexGrid', scope),
      tabs: qsa('.annex-tab', scope)
    };

    const state = { tab: 'git', search: '', activeLetter: null };

    function searchText(entry) {
      return [entry.letter, entry.title, entry.tag, ...entry.items.flat(), entry.tip || ''].join(' ').toLowerCase();
    }

    function renderGrid() {
      const key = state.tab;
      const section = data[key];
      const query = state.search.trim();
      const q = query.toLowerCase();
      const entries = section.entries;
      const matches = q ? entries.filter(entry => searchText(entry).includes(q)) : entries;
      const available = new Set(entries.map(entry => entry.letter));

      refs.letters.innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(letter =>
        `<button class="annex-letter${state.activeLetter === letter ? ' active' : ''}" data-letter="${letter}" ${available.has(letter) ? '' : 'disabled'} aria-label="Jump to ${letter}">${letter}</button>`
      ).join('');

      refs.status.innerHTML = q
        ? `<b>${matches.length}</b> of ${entries.length} entries match “${esc(query)}”`
        : `Browse <b>${entries.length}</b> entries — ${esc(section.title)}`;

      if (!matches.length) {
        refs.grid.innerHTML = `<div class="annex-empty"><b>Nothing matches “${esc(query)}” in ${esc(section.label)}.</b><br>Try a shorter term — <code>rebase</code>, <code>port</code>, <code>find</code>, <code>permission</code> — or switch tab.</div>`;
        return;
      }

      const primer = q ? '' : `
        <div class="annex-primer">
          <span class="ap-tag">Before A–Z · read this first</span>
          <h3>${esc(section.primer.title)}</h3>
          <ul>${section.primer.lines.map(line => `<li>${inline(line)}</li>`).join('')}</ul>
        </div>`;

      const cards = matches.map(entry => `
        <article class="annex-card" id="annex-${key}-${entry.letter}">
          <div class="annex-card-head">
            <span class="annex-big" aria-hidden="true">${esc(entry.letter)}</span>
            <div>
              <h3>${esc(entry.title)}</h3>
              <p class="annex-tag">${esc(entry.tag)}</p>
            </div>
          </div>
          <ul class="annex-items">
            ${entry.items.map(([cmd, desc]) => `<li><code>${esc(cmd)}</code><span class="desc">${inline(desc)}</span></li>`).join('')}
          </ul>
          <p class="annex-tip"><b>Pro move</b>${inline(entry.tip)}</p>
        </article>`).join('');

      refs.grid.innerHTML = primer + cards;
    }

    function render() {
      refs.tabs.forEach(tab => {
        const active = tab.dataset.annexTab === state.tab;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
      });
      refs.grid.setAttribute('aria-labelledby', state.tab === 'git' ? 'annexTabGit' : 'annexTabLinux');
      renderGrid();
    }

    function switchTab(tabKey) {
      if (!data[tabKey] || state.tab === tabKey) return;
      state.tab = tabKey;
      state.search = '';
      state.activeLetter = null;
      refs.search.value = '';
      render();
      sfx('click');
    }

    function jumpToLetter(letter) {
      if (!data[state.tab].entries.some(entry => entry.letter === letter)) return;
      if (state.search) {
        state.search = '';
        refs.search.value = '';
      }
      state.activeLetter = letter;
      renderGrid();
      const target = document.getElementById(`annex-${state.tab}-${letter}`);
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      sfx('click');
    }

    function prepare() {
      state.search = '';
      state.activeLetter = null;
      refs.search.value = '';
      render();
    }

    function focusSearch() {
      refs.search.focus();
      refs.search.select();
    }

    refs.backBtn.addEventListener('click', onClose);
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
    refs.search.addEventListener('input', () => {
      state.search = refs.search.value;
      state.activeLetter = null;
      renderGrid();
    });
    refs.letters.addEventListener('click', event => {
      const btn = event.target.closest('.annex-letter');
      if (btn && !btn.disabled) jumpToLetter(btn.dataset.letter);
    });

    return {
      prepare,
      render,
      focusSearch,
      snapshot() {
        return {
          tab: state.tab,
          search: state.search,
          activeLetter: state.activeLetter,
          rendered: refs.grid.querySelectorAll('.annex-card').length
        };
      }
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
