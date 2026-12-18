/* ============================================================
   Algorithm Atelier — DOM controller for the three visual benches.
   Depends only on injected helpers, so it can be mounted on any
   page that provides the matching markup.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  const TAB_PANELS = {
    sort: 'algoPanelSort',
    binary: 'algoPanelBinary',
    pointers: 'algoPanelPointers'
  };

  F.createAlgoLab = function ({
    root: scope,
    utils,
    data,
    createPlayback,
    sfx = () => {},
    onClose = () => {}
  }) {
    const { qs, qsa, esc, highlight, shuffle } = utils;
    const refs = {
      backBtn: qs('#algoBackBtn', scope),
      tabs: qsa('.algo-tab', scope),
      panels: qsa('.algo-panel', scope),
      sortAlgoTabs: qs('#sortAlgoTabs', scope),
      sortBars: qs('#sortBars', scope),
      sortMsg: qs('#sortMsg', scope),
      sortPlayBtn: qs('#sortPlayBtn', scope),
      sortPrevBtn: qs('#sortPrevBtn', scope),
      sortStepBtn: qs('#sortStepBtn', scope),
      sortShuffleBtn: qs('#sortShuffleBtn', scope),
      sortResetBtn: qs('#sortResetBtn', scope),
      sortSpeed: qs('#sortSpeed', scope),
      sortLegendWrite: qs('#sortLegendWrite', scope),
      sortComps: qs('#sortComps', scope),
      sortWrites: qs('#sortWrites', scope),
      sortWriteLabel: qs('#sortWriteLabel', scope),
      sortProgress: qs('#sortProgress', scope),
      sortTitle: qs('#sortTitle', scope),
      sortIdea: qs('#sortIdea', scope),
      sortBigO: qs('#sortBigO', scope),
      sortFacts: qs('#sortFacts', scope),
      sortCode: qs('#sortCode', scope),
      bsTarget: qs('#bsTarget', scope),
      bsBars: qs('#bsBars', scope),
      bsMsg: qs('#bsMsg', scope),
      bsPlayBtn: qs('#bsPlayBtn', scope),
      bsPrevBtn: qs('#bsPrevBtn', scope),
      bsStepBtn: qs('#bsStepBtn', scope),
      bsResetBtn: qs('#bsResetBtn', scope),
      bsComps: qs('#bsComps', scope),
      bsRange: qs('#bsRange', scope),
      bsProgress: qs('#bsProgress', scope),
      bsCode: qs('#bsCode', scope),
      tpTarget: qs('#tpTarget', scope),
      tpBars: qs('#tpBars', scope),
      tpMsg: qs('#tpMsg', scope),
      tpPlayBtn: qs('#tpPlayBtn', scope),
      tpPrevBtn: qs('#tpPrevBtn', scope),
      tpStepBtn: qs('#tpStepBtn', scope),
      tpResetBtn: qs('#tpResetBtn', scope),
      tpComps: qs('#tpComps', scope),
      tpSum: qs('#tpSum', scope),
      tpProgress: qs('#tpProgress', scope),
      tpCode: qs('#tpCode', scope)
    };

    const state = {
      tab: 'sort',
      sort: { algo: 'bubble', base: data.ALGO_SORT_BASE.slice() },
      binary: { target: 41 },
      pointers: { target: 35 }
    };

    let sortPlayback = null;
    let binaryPlayback = null;
    let pointerPlayback = null;

    const transportLabel = player => player.playing ? '⏸ Pause' : player.atEnd ? '↻ Replay' : '▶ Play';
    const syncSortTransport = () => { refs.sortPlayBtn.textContent = transportLabel(sortPlayback); };
    const syncBinaryTransport = () => { refs.bsPlayBtn.textContent = transportLabel(binaryPlayback); };
    const syncPointerTransport = () => { refs.tpPlayBtn.textContent = transportLabel(pointerPlayback); };

    /* ---------- sorting bench ---------- */
    function sortBarClasses(frame, i) {
      const cls = [];
      if (frame.sorted.includes(i)) cls.push('sorted');
      if (frame.compare.includes(i)) cls.push('compare');
      if (frame.swap.includes(i) || frame.write.includes(i)) cls.push('swap');
      if (frame.pivot === i) cls.push('pivot');
      return cls.join(' ');
    }

    function renderSortMeta() {
      const meta = data.SORT_ALGOS[state.sort.algo];
      refs.sortTitle.textContent = meta.name;
      refs.sortIdea.textContent = meta.idea;
      refs.sortBigO.textContent = meta.bigO;
      refs.sortFacts.innerHTML = meta.facts.map(([label, value]) =>
        `<div class="algo-fact"><span class="l">${esc(label)}</span><span class="v">${esc(value)}</span></div>`
      ).join('');
      refs.sortCode.innerHTML = highlight(meta.code.trim());
      refs.sortWriteLabel.textContent = meta.writeLabel;
      if (refs.sortLegendWrite) refs.sortLegendWrite.textContent = meta.writeLabel;
      qsa('[data-sort-algo]', refs.sortAlgoTabs).forEach(btn =>
        btn.classList.toggle('active', btn.dataset.sortAlgo === state.sort.algo)
      );
    }

    function renderSortFrame(frame, index, length) {
      if (!frame) return;
      const meta = data.SORT_ALGOS[state.sort.algo];
      const maxVal = Math.max(...state.sort.base, 1);
      refs.sortBars.innerHTML = frame.arr.map((v, i) => {
        const pct = Math.round(14 + (v / maxVal) * 84);
        return `<div class="sort-bar ${sortBarClasses(frame, i)}" style="height:${pct}%"><span>${v}</span></div>`;
      }).join('');
      refs.sortBars.setAttribute('aria-label', `Array: ${frame.arr.join(', ')}`);
      refs.sortMsg.textContent = frame.msg;
      refs.sortComps.textContent = frame.comps;
      refs.sortWrites.textContent = frame.writes;
      refs.sortWriteLabel.textContent = meta.writeLabel;
      refs.sortProgress.textContent = `${index + 1} / ${length}`;
      syncSortTransport();
    }

    function loadSort() {
      sortPlayback.load(data.buildSortFrames(state.sort.algo, state.sort.base));
    }

    function setSortAlgo(key) {
      if (!data.SORT_ALGOS[key]) return;
      sortPlayback.stop();
      state.sort.algo = key;
      renderSortMeta();
      loadSort();
    }

    function regenerateSort() {
      sortPlayback.stop();
      loadSort();
    }

    function shuffleSort() {
      sortPlayback.stop();
      state.sort.base = shuffle(data.ALGO_SORT_BASE.slice());
      loadSort();
    }

    /* ---------- binary search bench ---------- */
    function renderBinaryFrame(frame, index, length) {
      if (!frame) return;
      const values = data.ALGO_BS_VALUES;
      const maxVal = values[values.length - 1];
      refs.bsTarget.value = String(state.binary.target);
      refs.bsBars.innerHTML = values.map((v, i) => {
        const cls = [];
        let mark = '';
        if (frame.done) {
          if (frame.found && i === frame.mid) {
            cls.push('found');
            mark = '<span class="viz-chip found">found</span>';
          } else if (!frame.found && frame.insert === i) {
            cls.push('insert');
            mark = '<span class="viz-chip insert">insert</span>';
          } else {
            cls.push('dim');
          }
        } else {
          const last = frame.hi - 1;
          cls.push(i >= frame.lo && i < frame.hi ? 'in-range' : 'dim');
          if (frame.mid === i) {
            cls.push('at-mid');
            mark = '<span class="viz-chip mid">mid</span>';
          } else if (i === frame.lo) {
            cls.push('at-lo');
            mark = '<span class="viz-chip lo">lo</span>';
          } else if (i === last) {
            cls.push('at-hi');
            mark = '<span class="viz-chip hi">hi-1</span>';
          }
        }
        const pct = Math.round(16 + (v / maxVal) * 78);
        return `<div class="viz-col ${cls.join(' ')}"><div class="viz-track"><div class="viz-bar" style="height:${pct}%">${v}</div></div><div class="viz-ptr">${mark}</div></div>`;
      }).join('');
      refs.bsBars.setAttribute('aria-label', `Sorted array ${values.join(', ')}. Target ${state.binary.target}.`);
      refs.bsMsg.textContent = frame.msg;
      refs.bsComps.textContent = frame.comps;
      refs.bsRange.textContent = `${frame.lo}..${frame.hi}`;
      refs.bsProgress.textContent = `${index + 1} / ${length}`;
      syncBinaryTransport();
    }

    function loadBinary() {
      binaryPlayback.load(data.buildBinaryFrames(state.binary.target));
    }

    function setBinaryTarget(value) {
      const target = Number(value);
      if (!Number.isFinite(target)) return;
      binaryPlayback.stop();
      state.binary.target = target;
      loadBinary();
    }

    /* ---------- two pointers bench ---------- */
    function renderPointerFrame(frame, index, length) {
      if (!frame) return;
      const values = data.ALGO_TP_VALUES;
      const maxVal = values[values.length - 1];
      refs.tpTarget.value = String(state.pointers.target);
      refs.tpBars.innerHTML = values.map((v, i) => {
        const cls = [];
        let mark = '';
        if (frame.done) {
          if (frame.found && (i === frame.found[0] || i === frame.found[1])) {
            cls.push('found');
            mark = i === frame.found[0]
              ? '<span class="viz-chip found">L</span>'
              : '<span class="viz-chip found">R</span>';
          } else if (!frame.found && frame.l === frame.r && i === frame.l) {
            cls.push('insert');
            mark = '<span class="viz-chip insert">L·R</span>';
          } else {
            cls.push('dim');
          }
        } else {
          cls.push(i >= frame.l && i <= frame.r ? 'in-range' : 'dim');
          if (i === frame.l) {
            cls.push('at-lo');
            mark = '<span class="viz-chip lo">L</span>';
          } else if (i === frame.r) {
            cls.push('at-hi');
            mark = '<span class="viz-chip hi">R</span>';
          }
        }
        const pct = Math.round(16 + (v / maxVal) * 78);
        return `<div class="viz-col ${cls.join(' ')}"><div class="viz-track"><div class="viz-bar" style="height:${pct}%">${v}</div></div><div class="viz-ptr">${mark}</div></div>`;
      }).join('');
      refs.tpBars.setAttribute('aria-label', `Sorted array ${values.join(', ')}. Target sum ${state.pointers.target}. Left pointer ${frame.l}, right pointer ${frame.r}.`);
      refs.tpMsg.textContent = frame.msg;
      refs.tpComps.textContent = frame.comps;
      refs.tpSum.textContent = frame.sum === null ? '—' : String(frame.sum);
      refs.tpProgress.textContent = `${index + 1} / ${length}`;
      syncPointerTransport();
    }

    function loadPointers() {
      pointerPlayback.load(data.buildPointerFrames(state.pointers.target));
    }

    function setPointerTarget(value) {
      const target = Number(value);
      if (!Number.isFinite(target)) return;
      pointerPlayback.stop();
      state.pointers.target = target;
      loadPointers();
    }

    /* ---------- frame players ---------- */
    const isActive = () => scope.classList.contains('active');
    const searchDelay = () => 950;

    sortPlayback = createPlayback({
      delay: () => ({ 1: 420, 2: 210, 3: 80 }[Number(refs.sortSpeed.value)] || 210),
      shouldContinue: isActive,
      onFrame: renderSortFrame,
      onPlayingChange: syncSortTransport
    });
    binaryPlayback = createPlayback({
      delay: searchDelay,
      shouldContinue: isActive,
      onFrame: renderBinaryFrame,
      onPlayingChange: syncBinaryTransport
    });
    pointerPlayback = createPlayback({
      delay: searchDelay,
      shouldContinue: isActive,
      onFrame: renderPointerFrame,
      onPlayingChange: syncPointerTransport
    });

    /* ---------- tabs ---------- */
    function renderTabs() {
      const panelId = TAB_PANELS[state.tab];
      refs.tabs.forEach(tab => {
        const active = tab.dataset.algoTab === state.tab;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
      });
      refs.panels.forEach(panel => panel.classList.toggle('active', panel.id === panelId));
    }

    function stopAll() {
      sortPlayback.stop();
      binaryPlayback.stop();
      pointerPlayback.stop();
    }

    function switchTab(tabKey) {
      if (!TAB_PANELS[tabKey] || state.tab === tabKey) return;
      stopAll();
      state.tab = tabKey;
      renderTabs();
      sfx('click');
    }

    function togglePlayback() {
      if (state.tab === 'sort') sortPlayback.toggle();
      else if (state.tab === 'binary') binaryPlayback.toggle();
      else pointerPlayback.toggle();
    }

    function goTo(tabKey, index) {
      if (tabKey === 'sort') sortPlayback.goTo(index);
      else if (tabKey === 'binary') binaryPlayback.goTo(index);
      else if (tabKey === 'pointers') pointerPlayback.goTo(index);
    }

    function activePlayer() {
      if (state.tab === 'sort') return sortPlayback;
      if (state.tab === 'binary') return binaryPlayback;
      return pointerPlayback;
    }

    function stepNext() { activePlayer().step(); }
    function stepPrev() {
      const player = activePlayer();
      player.goTo(player.frame - 1);
    }

    /* ---------- events (owned by the component) ---------- */
    refs.backBtn.addEventListener('click', onClose);

    refs.tabs.forEach(tab => {
      tab.addEventListener('click', () => switchTab(tab.dataset.algoTab));
      tab.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const i = refs.tabs.indexOf(tab);
        const next = refs.tabs[(i + (event.key === 'ArrowRight' ? 1 : refs.tabs.length - 1)) % refs.tabs.length];
        next.focus();
        switchTab(next.dataset.algoTab);
      });
    });

    refs.sortAlgoTabs.addEventListener('click', event => {
      const btn = event.target.closest('[data-sort-algo]');
      if (btn && btn.dataset.sortAlgo !== state.sort.algo) setSortAlgo(btn.dataset.sortAlgo);
    });
    refs.sortPlayBtn.addEventListener('click', () => sortPlayback.toggle());
    refs.sortPrevBtn.addEventListener('click', () => sortPlayback.goTo(sortPlayback.frame - 1));
    refs.sortStepBtn.addEventListener('click', () => sortPlayback.step());
    refs.sortShuffleBtn.addEventListener('click', shuffleSort);
    refs.sortResetBtn.addEventListener('click', regenerateSort);
    refs.sortSpeed.addEventListener('input', () => {
      if (sortPlayback.playing) sortPlayback.restartTimer();
    });

    refs.bsTarget.addEventListener('change', () => setBinaryTarget(refs.bsTarget.value));
    refs.bsPlayBtn.addEventListener('click', () => binaryPlayback.toggle());
    refs.bsPrevBtn.addEventListener('click', () => binaryPlayback.goTo(binaryPlayback.frame - 1));
    refs.bsStepBtn.addEventListener('click', () => binaryPlayback.step());
    refs.bsResetBtn.addEventListener('click', () => {
      binaryPlayback.stop();
      loadBinary();
    });

    refs.tpTarget.addEventListener('change', () => setPointerTarget(refs.tpTarget.value));
    refs.tpPlayBtn.addEventListener('click', () => pointerPlayback.toggle());
    refs.tpPrevBtn.addEventListener('click', () => pointerPlayback.goTo(pointerPlayback.frame - 1));
    refs.tpStepBtn.addEventListener('click', () => pointerPlayback.step());
    refs.tpResetBtn.addEventListener('click', () => {
      pointerPlayback.stop();
      loadPointers();
    });

    /* ---------- public API ---------- */
    function init() {
      refs.bsTarget.innerHTML = data.ALGO_BS_TARGETS.map(t =>
        `<option value="${t}">${t}${data.ALGO_BS_VALUES.includes(t) ? '' : ' — absent'}</option>`
      ).join('');
      refs.tpTarget.innerHTML = data.ALGO_TP_TARGETS.map(t => `<option value="${t}">${t}</option>`).join('');
      refs.bsTarget.value = String(state.binary.target);
      refs.tpTarget.value = String(state.pointers.target);
      refs.bsCode.innerHTML = highlight(data.ALGO_BS_CODE.trim());
      refs.tpCode.innerHTML = highlight(data.ALGO_TP_CODE.trim());
      renderSortMeta();
      loadSort();
      loadBinary();
      loadPointers();
      renderTabs();
    }

    function snapshot() {
      return {
        tab: state.tab,
        sort: {
          algo: state.sort.algo, base: state.sort.base.slice(),
          frame: sortPlayback.frame, total: sortPlayback.length,
          playing: sortPlayback.playing, atEnd: sortPlayback.atEnd
        },
        binary: {
          target: state.binary.target,
          frame: binaryPlayback.frame, total: binaryPlayback.length,
          playing: binaryPlayback.playing, atEnd: binaryPlayback.atEnd
        },
        pointers: {
          target: state.pointers.target,
          frame: pointerPlayback.frame, total: pointerPlayback.length,
          playing: pointerPlayback.playing, atEnd: pointerPlayback.atEnd
        }
      };
    }

    return {
      init,
      stop: stopAll,
      switchTab,
      togglePlayback,
      stepPrev,
      stepNext,
      goTo,
      snapshot,
      get tab() { return state.tab; }
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
