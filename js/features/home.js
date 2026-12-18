/* ============================================================
   Start screen + district map. Reads the store and delegates
   chapter launches through callbacks so navigation stays in app.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  F.createHome = function ({
    root: scope = document,
    data,
    store,
    utils,
    toast,
    sfx = () => {},
    onSelectChapter = () => {},
    onEnter = () => {}
  }) {
    const { qs, esc } = utils;
    const { CHAPTERS, BOSS } = data;
    const refs = {
      startBtn: qs('#startBtn', scope),
      metaRiddles: qs('#metaRiddles', scope),
      metaDistricts: qs('#metaDistricts', scope),
      chapterGrid: qs('#chapterGrid', scope),
      mapProgressNum: qs('#mapProgressNum', scope),
      mapFill: qs('#mapFill', scope)
    };

    const bossUnlocked = () => CHAPTERS.every(ch => store.state.cleared.includes(ch.id));

    function totalRiddles() {
      return CHAPTERS.reduce((sum, ch) => sum + ch.questions.length, 0) + BOSS.questions.length;
    }

    function renderStart() {
      const started = store.state.xp > 0 || store.state.cleared.length > 0;
      refs.startBtn.innerHTML = started
        ? 'Continue descent <span class="arrow">→</span>'
        : 'Enter the dungeon <span class="arrow">→</span>';
      refs.metaRiddles.textContent = totalRiddles();
      refs.metaDistricts.textContent = CHAPTERS.length;
    }

    function chapterCard(ch, opts) {
      const { cleared, locked, current } = opts;
      const isBoss = !!ch.boss;
      const classes = ['chapter-card'];
      if (isBoss) classes.push('boss');
      if (cleared) classes.push('cleared');
      if (locked) classes.push('locked');
      if (current) classes.push('current');
      const status = cleared ? (isBoss ? 'SLAIN ✓' : 'CLEARED ✓') : locked ? 'LOCKED' : isBoss ? 'AWAKE' : 'DESCEND';
      const cta = cleared ? (isBoss ? 'Replay the hunt' : 'Replay') : locked ? (isBoss ? 'Sealed' : 'Locked') : (isBoss ? 'Face it' : 'Descend');
      const meta = isBoss
        ? `<span>${ch.questions.length} riddles</span><span>${ch.time}s timer</span><span>${ch.hp} hits to kill</span>`
        : `<span>${ch.questions.length} riddles</span><span class="kind-how">HOW</span><span class="kind-why">WHY</span>`;
      const iconCls = ch.icon.length > 3 ? ' long' : '';

      return `<article class="${classes.join(' ')}" data-id="${ch.id}" role="button" tabindex="${locked ? -1 : 0}" aria-disabled="${locked}" style="--accent:${ch.accent};--glow:${ch.glow}">
        ${isBoss ? `<div class="chapter-icon">${esc(ch.icon)}</div>
        <div class="cc-main">
          <span class="cc-tag">${esc(ch.tag)}</span>
          <h3>${esc(ch.name)}</h3>
          <p class="cc-blurb">${esc(ch.blurb)}</p>
          <div class="cc-meta">${meta}</div>
        </div>
        <div class="cc-cta"><span class="btn ${locked ? '' : 'primary'} sm">${cta} →</span></div>` : `
        <div class="cc-top"><div class="chapter-icon${iconCls}">${esc(ch.icon)}</div><span class="cc-status ${cleared ? 'cleared' : current ? 'current' : ''}">${status}</span></div>
        <span class="cc-tag">${esc(ch.tag)}</span>
        <h3>${esc(ch.name)}</h3>
        <p class="cc-blurb">${esc(ch.blurb)}</p>
        <div class="cc-meta">${meta}</div>`}
      </article>`;
    }

    function renderMap() {
      const clearedCount = CHAPTERS.filter(ch => store.state.cleared.includes(ch.id)).length;
      refs.mapProgressNum.textContent = `${clearedCount} / ${CHAPTERS.length} cleared`;
      refs.mapFill.style.width = (clearedCount / CHAPTERS.length * 100) + '%';

      let firstOpenFound = false;
      const cards = CHAPTERS.map((ch, index) => {
        const cleared = store.state.cleared.includes(ch.id);
        const unlocked = index === 0 || store.state.cleared.includes(CHAPTERS[index - 1].id);
        const current = unlocked && !cleared && !firstOpenFound;
        if (current) firstOpenFound = true;
        return chapterCard(ch, { cleared, locked: !unlocked, current });
      });

      const bossCleared = store.state.cleared.includes(BOSS.id);
      const unlockedBoss = bossUnlocked();
      cards.push(chapterCard(BOSS, {
        cleared: bossCleared,
        locked: !unlockedBoss,
        current: unlockedBoss && !bossCleared,
        boss: true
      }));

      refs.chapterGrid.innerHTML = cards.join('');
    }

    function activateCard(card) {
      const id = card.dataset.id;
      const chapter = id === BOSS.id ? BOSS : CHAPTERS.find(ch => ch.id === id);
      if (!chapter) return;
      if (id === BOSS.id && !bossUnlocked()) {
        toast(`Clear all ${CHAPTERS.length} districts to wake the Borrow Checker.`);
        sfx('bad');
        return;
      }
      if (card.classList.contains('locked')) {
        toast('Clear the previous district first.');
        sfx('bad');
        return;
      }
      sfx('click');
      onSelectChapter(chapter);
    }

    refs.startBtn.addEventListener('click', onEnter);
    refs.chapterGrid.addEventListener('click', event => {
      const card = event.target.closest('.chapter-card');
      if (card) activateCard(card);
    });
    refs.chapterGrid.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const card = event.target.closest('.chapter-card');
      if (!card) return;
      event.preventDefault();
      activateCard(card);
    });

    return { renderStart, renderMap, totalRiddles };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
