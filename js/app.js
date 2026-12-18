/* ============================================================
   FERROUS — composition root.
   Wires the reusable pieces together, owns screen navigation,
   overlay return/pause bookkeeping and global input.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};
  const { qs } = F.dom;

  const STORE_KEY = 'ferrous.save.v1';

  /* ---------- services ---------- */
  const store = F.createStore({
    key: STORE_KEY,
    defaults: () => ({ xp: 0, cleared: [], bestStreak: 0, muted: false }),
    normalize: parsed => {
      const raw = parsed && typeof parsed === 'object' ? parsed : {};
      return {
        xp: Number.isFinite(raw.xp) ? Math.max(0, raw.xp) : 0,
        cleared: Array.isArray(raw.cleared) ? raw.cleared.filter(id => typeof id === 'string') : [],
        bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, raw.bestStreak) : 0,
        muted: !!raw.muted
      };
    }
  });
  const state = store.state;

  const synth = F.createSynth({ isMuted: () => store.state.muted });
  const sfx = synth.play;
  const toast = F.createToast(qs('#toast'));
  const confetti = F.createConfetti(qs('#confetti'));

  /* ---------- content ---------- */
  const { chapters: CHAPTERS, boss: BOSS, rules: RULES, story: STORY, annex: ANNEX_DATA } = F.data;
  const WIN_TITLES = STORY.WIN_TITLES;
  const WIN_TEXTS = STORY.WIN_TEXTS;

  /* ---------- screens + overlay routing state ---------- */
  const screens = {
    start: qs('#screen-start'),
    map: qs('#screen-map'),
    play: qs('#screen-play'),
    end: qs('#screen-end'),
    annex: qs('#screen-annex'),
    algo: qs('#screen-algo')
  };
  let screen = 'start';
  const overlay = {
    annex: { returnTo: null, paused: null },
    algo: { returnTo: null, paused: null }
  };

  let resetArmed = false;
  let resetArmTimer = null;
  let notesPaused = null;

  /* ---------- components (callbacks are resolved at event time) ---------- */
  const notes = F.createNotes({
    root: document,
    rules: RULES,
    utils: F.dom,
    onOpen: () => {
      notesPaused = screen === 'play' ? game.pauseTimer() : null;
    },
    onClose: () => {
      if (screen === 'play' && game.getRun() && notesPaused !== null) game.resumeTimer(notesPaused);
      notesPaused = null;
    }
  });

  const annex = F.createAnnex({
    root: screens.annex,
    data: ANNEX_DATA.ANNEX,
    utils: F.dom,
    sfx,
    onClose: () => closeAnnex()
  });

  const home = F.createHome({
    root: document,
    data: { CHAPTERS, BOSS },
    store,
    utils: F.dom,
    toast,
    sfx,
    onSelectChapter: chapter => launchChapter(chapter),
    onEnter: () => { home.renderMap(); showScreen('map'); }
  });

  const game = F.createGame({
    root: document,
    data: { CHAPTERS, BOSS, WIN_TITLES, WIN_TEXTS },
    store,
    scoring: F.scoring,
    utils: F.dom,
    sfx,
    toast,
    confetti,
    notes,
    onScreenChange: showScreen,
    onHudChange: () => hud.render(),
    onStartChapter: chapter => launchChapter(chapter),
    onGoMap: goMap,
    onOpenAnnex: openAnnex
  });

  const hud = F.createHud({
    root: document,
    store,
    scoring: F.scoring,
    getRun: () => game.getRun(),
    getScreen: () => screen
  });

  const algoLab = F.createAlgoLab({
    root: screens.algo,
    utils: F.dom,
    data: F.algorithms,
    createPlayback: F.createPlayback,
    sfx,
    onClose: () => closeAlgo()
  });

  /* ---------- navigation + game lifecycle ---------- */
  function showScreen(name) {
    screen = name;
    Object.entries(screens).forEach(([key, node]) => node.classList.toggle('active', key === name));
    const algoBtn = qs('#algoBtn');
    if (algoBtn) algoBtn.setAttribute('aria-pressed', name === 'algo' ? 'true' : 'false');
    const annexBtn = qs('#annexBtn');
    if (annexBtn) annexBtn.setAttribute('aria-pressed', name === 'annex' ? 'true' : 'false');
    hud.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetOverlays() {
    notesPaused = null;
    algoLab.stop();
    overlay.algo.returnTo = null;
    overlay.algo.paused = null;
    overlay.annex.returnTo = null;
    overlay.annex.paused = null;
  }

  function launchChapter(chapter) {
    resetOverlays();
    game.startChapter(chapter);
  }

  function goMap() {
    resetOverlays();
    game.stop();
    home.renderMap();
    showScreen('map');
  }

  function goHome() {
    resetOverlays();
    game.stop();
    home.renderStart();
    showScreen('start');
  }

  /* ---------- annex overlay ---------- */
  function openAnnex() {
    if (screen === 'annex') return;
    if (screen === 'algo') algoLab.stop();
    overlay.annex.returnTo = screen;
    overlay.annex.paused = screen === 'play' ? game.pauseTimer() : null;
    annex.prepare();
    showScreen('annex');
  }

  function closeAnnex() {
    if (screen !== 'annex') return;
    if (overlay.annex.returnTo === 'algo') algoLab.stop();
    const dest = overlay.annex.returnTo || 'start';
    const pause = overlay.annex.paused;
    overlay.annex.returnTo = null;
    overlay.annex.paused = null;

    if (dest === 'play' && game.getRun()) {
      showScreen('play');
      if (pause !== null) game.resumeTimer(pause);
      return;
    }
    if (dest === 'map') { home.renderMap(); showScreen('map'); return; }
    if (dest === 'end') { showScreen('end'); return; }
    if (dest === 'algo') { showScreen('algo'); return; }
    home.renderStart();
    showScreen('start');
  }

  /* ---------- algorithm atelier overlay ---------- */
  function openAlgo() {
    if (screen === 'algo') return;
    overlay.algo.returnTo = screen;
    overlay.algo.paused = screen === 'play' ? game.pauseTimer() : null;
    showScreen('algo');
  }

  function closeAlgo() {
    if (screen !== 'algo') return;
    algoLab.stop();
    const dest = overlay.algo.returnTo || 'start';
    const pause = overlay.algo.paused;
    overlay.algo.returnTo = null;
    overlay.algo.paused = null;

    if (dest === 'play' && game.getRun()) {
      showScreen('play');
      if (pause !== null) game.resumeTimer(pause);
      return;
    }
    if (dest === 'map') { home.renderMap(); showScreen('map'); return; }
    if (dest === 'end') { showScreen('end'); return; }
    if (dest === 'annex') { annex.render(); showScreen('annex'); return; }
    home.renderStart();
    showScreen('start');
  }

  /* ---------- global controls ---------- */
  function bindEvents() {
    qs('#brandBtn').addEventListener('click', goHome);
    qs('#backBtn').addEventListener('click', goMap);

    qs('#annexBtn').addEventListener('click', () => {
      if (screen === 'annex') closeAnnex();
      else openAnnex();
    });
    qs('#annexBtn2').addEventListener('click', openAnnex);

    qs('#algoBtn').addEventListener('click', () => {
      if (screen === 'algo') closeAlgo();
      else openAlgo();
    });
    qs('#algoHeroBtn').addEventListener('click', openAlgo);
    qs('#mapAlgoBtn').addEventListener('click', openAlgo);
    qs('#mapAnnexBtn').addEventListener('click', openAnnex);

    const muteBtn = qs('#muteBtn');
    muteBtn.addEventListener('click', () => {
      state.muted = !state.muted;
      store.save();
      hud.render();
      if (!state.muted) sfx('click');
    });

    const resetBtn = qs('#resetBtn');
    resetBtn.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = 'Click again to reset';
        resetBtn.classList.add('gold');
        clearTimeout(resetArmTimer);
        resetArmTimer = setTimeout(() => {
          resetArmed = false;
          resetBtn.textContent = 'Reset progress';
          resetBtn.classList.remove('gold');
        }, 4000);
        return;
      }
      clearTimeout(resetArmTimer);
      resetArmed = false;
      state.xp = 0;
      state.cleared = [];
      state.bestStreak = 0;
      store.save();
      resetOverlays();
      game.stop();
      resetBtn.textContent = 'Reset progress';
      resetBtn.classList.remove('gold');
      notes.close();
      home.renderStart();
      home.renderMap();
      hud.render();
      showScreen('start');
      toast('Progress reset. The dungeon is waiting.');
    });
  }

  function bindGlobalInput() {
    document.addEventListener('keydown', event => {
      if (notes.isOpen()) {
        if (event.key === 'Escape') notes.close();
        return;
      }
      if (screen === 'annex') {
        if (event.key === 'Escape') closeAnnex();
        return;
      }
      if (screen === 'algo') {
        if (event.key === 'Escape') { closeAlgo(); return; }
        const active = document.activeElement;
        const onControl = active && active !== document.body && active.closest &&
          active.closest('button, input, select, textarea, a, [role="button"], [role="tab"]');
        const onField = active && active !== document.body && active.closest &&
          active.closest('input, select, textarea, [contenteditable="true"]');
        if (event.key === ' ' && !onControl) {
          event.preventDefault();
          algoLab.togglePlayback();
        } else if (event.key === 'ArrowRight' && !onField) {
          event.preventDefault();
          algoLab.stepNext();
        } else if (event.key === 'ArrowLeft' && !onField) {
          event.preventDefault();
          algoLab.stepPrev();
        }
        return;
      }
      if (screen !== 'play') return;
      game.handleKeydown(event);
    });

    document.addEventListener('click', event => {
      const btn = event.target.closest('button');
      if (btn && !btn.classList.contains('option')) sfx('click');
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    bindEvents();
    bindGlobalInput();
    notes.render();
    algoLab.init();
    home.renderStart();
    hud.render();
    home.renderMap();
  }

  boot();

  F.app = {
    store,
    state,
    screens,
    game,
    home,
    hud,
    annex,
    notes,
    lab: algoLab,
    synth,
    toast,
    confetti,
    showScreen,
    launchChapter,
    goMap,
    goHome,
    openAnnex,
    closeAnnex,
    openAlgo,
    closeAlgo,
    data: { CHAPTERS, BOSS, RULES, WIN_TITLES, WIN_TEXTS },
    get screen() { return screen; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
