/* ============================================================
   Run controller — quiz state machine, scoring, boss timer,
   answer feedback and end screen. Navigation and persistence
   services are injected so the module stays testable/reusable.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  const GOOD_LINES = [
    ['Ferris approves.', 'No warnings. Suspicious.'],
    ['Clean compile.', 'The borrow checker nods, once.'],
    ['Correct.', 'That is one less runtime bug in the world.'],
    ['Well reasoned.', 'The machine respects you a little more.']
  ];
  const BAD_LINES = [
    ['The compiler sighs.', 'It has seen this mistake before. It will see it again.'],
    ['E0502 energy.', 'Read the span. The answer is in the note.'],
    ['A teachable moment.', 'The compiler is not angry. It is disappointed.'],
    ['Not quite.', 'Every Rustacean has compiled this error at least once.']
  ];
  const TIME_LINES = [
    ['Time is a borrow too.', 'The Borrow Checker does not wait for anyone.'],
    ['Too slow.', 'Thirty seconds is plenty — if you know the rule.'],
    ['The clock wins.', 'Speed comes from understanding, not guessing.']
  ];

  F.createGame = function ({
    root: scope = document,
    data,
    store,
    scoring,
    utils,
    sfx = () => {},
    toast = () => {},
    confetti = () => {},
    notes = { open: () => {} },
    onScreenChange = () => {},
    onHudChange = () => {},
    onStartChapter = null,
    onGoMap = () => {},
    onOpenAnnex = () => {}
  }) {
    const { qs, qsa, esc, inline, highlight, shuffle, pad2 } = utils;
    const { CHAPTERS, BOSS, WIN_TITLES, WIN_TEXTS } = data;
    const state = store.state;

    const ui = {
      playEyebrow: qs('#playEyebrow', scope),
      playTitle: qs('#playTitle', scope),
      qCounter: qs('#qCounter', scope),
      dots: qs('#dots', scope),
      kindBadge: qs('#kindBadge', scope),
      qTitle: qs('#qTitle', scope),
      qPrompt: qs('#qPrompt', scope),
      qCode: qs('#qCode', scope),
      options: qs('#options', scope),
      chapterTag: qs('#chapterTag', scope),
      keyHint: qs('#keyHint', scope),
      mascot: qs('#mascot', scope),
      mascotTitle: qs('#mascotTitle', scope),
      mascotText: qs('#mascotText', scope),
      bossBar: qs('#bossBar', scope),
      bossHpLabel: qs('#bossHpLabel', scope),
      bossHpFill: qs('#bossHpFill', scope),
      termOutput: qs('#termOutput', scope),
      explain: qs('#explain', scope),
      explainText: qs('#explainText', scope),
      timerWrap: qs('#timerWrap', scope),
      timerBar: qs('#timerBar', scope),
      timerNum: qs('#timerNum', scope),
      nextBtn: qs('#nextBtn', scope),
      endCard: qs('#endCard', scope),
      endIcon: qs('#endIcon', scope),
      endEyebrow: qs('#endEyebrow', scope),
      endTitle: qs('#endTitle', scope),
      endText: qs('#endText', scope),
      endStats: qs('#endStats', scope),
      endActions: qs('#endActions', scope),
      endNote: qs('#endNote', scope)
    };

    let run = null;

    function currentQ() {
      return run.chapter.questions[run.qIndex];
    }

    function requestStart(chapter) {
      if (onStartChapter) onStartChapter(chapter);
      else startChapter(chapter);
    }

    /* ---------- question rendering ---------- */
    function renderQuestion() {
      const chapter = run.chapter;
      const q = currentQ();
      const qType = q.type || 'mcq';
      run.qType = qType;
      run.answered = false;

      ui.playEyebrow.textContent = chapter.boss ? 'FINAL BOSS' : `DISTRICT ${pad2(chapter.n)}`;
      ui.playTitle.textContent = chapter.name;
      ui.chapterTag.textContent = chapter.tag;
      ui.qCounter.textContent = `${pad2(run.qIndex + 1)} / ${pad2(chapter.questions.length)}`;

      const typeLabel = qType === 'pick' ? ' · PICK THE LINE' : qType === 'order' ? ' · ORDER IT' : '';
      ui.kindBadge.className = `badge ${q.kind}`;
      ui.kindBadge.textContent = q.kind.toUpperCase() + typeLabel;
      ui.qTitle.textContent = q.title;
      ui.qPrompt.innerHTML = inline(q.prompt);

      if (q.code && qType === 'mcq') {
        ui.qCode.classList.remove('hidden');
        ui.qCode.firstElementChild.innerHTML = highlight(q.code.trim());
      } else {
        ui.qCode.classList.add('hidden');
        ui.qCode.firstElementChild.innerHTML = '';
      }

      ui.options.className = 'options' + (qType === 'pick' ? ' pick-lines' : qType === 'order' ? ' order-wrap' : '');

      if (qType === 'pick') {
        const lines = q.code.trim().split('\n');
        ui.options.innerHTML = lines.map((line, i) =>
          `<button class="pick-line" data-line="${i + 1}"><span class="ln">${i + 1}</span><code>${highlight(line)}</code><span class="mark" aria-hidden="true"></span></button>`
        ).join('') + `<div class="pick-hint">${esc(q.pickHint || 'Click the line that breaks the build.')}</div>`;
        ui.keyHint.innerHTML = 'press <kbd>1</kbd>–<kbd>9</kbd> to pick a line';
      } else if (qType === 'order') {
        run.orderTokens = shuffle(q.lines.map((text, orig) => ({ text, orig })));
        run.orderPick = [];
        renderOrder();
        ui.keyHint.innerHTML = 'click lines in order · <kbd>enter</kbd> to compile';
      } else {
        run.opts = shuffle(q.options.map(([text, ok]) => ({ text, ok })));
        ui.options.innerHTML = run.opts.map((opt, i) =>
          `<button class="option" data-i="${i}">
            <span class="key">${i + 1}</span>
            <span class="opt-text">${inline(opt.text)}</span>
            <span class="mark" aria-hidden="true"></span>
          </button>`
        ).join('');
        ui.keyHint.innerHTML = 'press <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd> to answer';
      }

      ui.explain.classList.add('hidden');
      ui.explainText.innerHTML = '';
      ui.nextBtn.classList.add('hidden');
      ui.mascot.className = 'mascot';
      ui.mascotTitle.textContent = 'Ferris is watching.';
      ui.mascotText.textContent = 'No answer yet. The compiler waits.';
      ui.termOutput.innerHTML = '<span class="t-prompt">$</span> cargo build\n<span class="t-dim">   Compiling ferrous v0.1.0 ...</span>';

      ui.bossBar.classList.toggle('hidden', !chapter.boss);
      updateBossBar();

      ui.timerWrap.classList.add('hidden');
      ui.timerBar.style.width = '100%';
      ui.timerBar.classList.remove('low');
      ui.timerNum.textContent = chapter.boss ? `${chapter.time}s` : '';

      renderDots();
      onHudChange();

      if (chapter.boss) startTimer();
    }

    function renderOrder() {
      const picked = new Set(run.orderPick);
      const bank = run.orderTokens.map((tok, i) => picked.has(i) ? '' :
        `<button class="order-token" data-act="add" data-i="${i}"><code>${highlight(tok.text)}</code></button>`).join('');
      const tray = run.orderPick.length
        ? run.orderPick.map((i, pos) =>
          `<button class="order-token placed" data-act="remove" data-i="${i}"><span class="num">${pos + 1}</span><code>${highlight(run.orderTokens[i].text)}</code></button>`
        ).join('')
        : '<span class="order-empty">Click lines below to place them in order, top to bottom.</span>';
      const full = run.orderPick.length === run.orderTokens.length;
      ui.options.innerHTML = `
        <div class="order-label">Your program</div>
        <div class="order-tray">${tray}</div>
        <div class="order-tools">
          <button class="btn sm ${full ? 'primary' : ''}" data-act="check" ${full ? '' : 'disabled'}>Compile &amp; check</button>
          <button class="btn sm ghost" data-act="clear" ${run.orderPick.length ? '' : 'disabled'}>Clear</button>
        </div>
        <div class="order-label">Line bank</div>
        <div class="order-bank">${bank || '<span class="order-empty">All lines placed.</span>'}</div>`;
    }

    function renderDots() {
      ui.dots.innerHTML = run.chapter.questions.map((_, i) => {
        let cls = '';
        if (i < run.results.length) cls = run.results[i] === 'ok' ? 'done' : 'bad';
        else if (i === run.qIndex) cls = 'now';
        return `<i class="${cls}"></i>`;
      }).join('');
    }

    /* ---------- timer ---------- */
    function startTimer(remainingMs = null) {
      stopTimer();
      const chapter = run.chapter;
      const total = chapter.time * 1000;
      const left = remainingMs === null ? total : Math.max(0, Math.min(total, remainingMs));
      run.deadline = Date.now() + left;
      ui.timerWrap.classList.remove('hidden');
      ui.timerBar.style.width = (left / total * 100) + '%';
      ui.timerBar.classList.toggle('low', left < 8000);
      ui.timerNum.textContent = `${Math.ceil(left / 1000)}s`;

      run.timer = setInterval(() => {
        if (!run || run.answered) return;
        const left = Math.max(0, run.deadline - Date.now());
        ui.timerBar.style.width = (left / total * 100) + '%';
        ui.timerNum.textContent = `${Math.ceil(left / 1000)}s`;
        ui.timerBar.classList.toggle('low', left < 8000);
        if (left <= 0) {
          stopTimer();
          timeoutQuestion();
        }
      }, 100);
    }

    function stopTimer() {
      if (run && run.timer) {
        clearInterval(run.timer);
        run.timer = null;
      }
    }

    /* ---------- feedback ---------- */
    function setMascot(kind) {
      const lines = kind === 'ok' ? GOOD_LINES : kind === 'timeout' ? TIME_LINES : BAD_LINES;
      const [title, text] = lines[Math.floor(Math.random() * lines.length)];
      ui.mascot.className = 'mascot ' + (kind === 'ok' ? 'happy' : kind === 'timeout' ? 'angry' : 'sad');
      ui.mascotTitle.textContent = title;
      ui.mascotText.textContent = text;
    }

    function setTerminal(ok, q, gain, timedOut) {
      const lines = [
        '<span class="t-prompt">$</span> cargo build',
        '<span class="t-dim">   Compiling ferrous v0.1.0</span>'
      ];
      if (ok) {
        lines.push('<span class="t-ok">    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.31s</span>');
        lines.push(`<span class="t-ok">✓ ${esc(q.success).replace(/`/g, '')}</span>`);
        lines.push(`<span class="t-warn">+${gain} XP</span>`);
      } else {
        if (timedOut) lines.push('<span class="t-err">error: timed out — the Borrow Checker does not wait.</span>');
        lines.push(`<span class="t-err">${esc(q.error || 'error: could not compile')}</span>`);
        lines.push('<span class="t-dim">error: could not compile `ferrous` (bin "ferrous") due to 1 previous error</span>');
      }
      ui.termOutput.innerHTML = lines.join('\n');
    }

    function updateBossBar() {
      if (!run || !run.chapter.boss) {
        ui.bossBar.classList.add('hidden');
        return;
      }
      ui.bossBar.classList.remove('hidden');
      ui.bossHpLabel.textContent = `${run.bossHp} / ${run.bossMax}`;
      ui.bossHpFill.style.width = (run.bossHp / run.bossMax * 100) + '%';
    }

    /* ---------- answers ---------- */
    function resolve(optionIndex, timedOut = false) {
      if (!run || run.answered) return;
      run.answered = true;
      stopTimer();

      const picked = optionIndex >= 0 ? run.opts[optionIndex] : null;
      const ok = !timedOut && !!picked && picked.ok;

      qsa('.option', ui.options).forEach((btn, i) => {
        btn.disabled = true;
        const opt = run.opts[i];
        if (opt.ok) {
          btn.classList.add('correct');
          btn.querySelector('.mark').textContent = '✓';
        } else if (i === optionIndex && !timedOut) {
          btn.classList.add('wrong');
          btn.querySelector('.mark').textContent = '✕';
        } else {
          btn.classList.add('dim');
        }
      });

      finishAnswer(ok, timedOut);
    }

    function resolvePick(lineNo, timedOut = false) {
      if (!run || run.answered) return;
      const q = currentQ();
      run.answered = true;
      stopTimer();
      const ok = !timedOut && lineNo === q.answer;

      qsa('.pick-line', ui.options).forEach(btn => {
        btn.disabled = true;
        const ln = Number(btn.dataset.line);
        const mark = btn.querySelector('.mark');
        if (ln === q.answer) {
          btn.classList.add('correct');
          mark.textContent = '✓';
        } else if (ln === lineNo && !timedOut) {
          btn.classList.add('wrong');
          mark.textContent = '✕';
        } else {
          btn.classList.add('dim');
        }
      });

      finishAnswer(ok, timedOut);
    }

    function checkOrder() {
      if (!run || run.answered || run.orderPick.length !== run.orderTokens.length) return;
      const q = currentQ();
      const correct = run.orderPick.every((tokIdx, pos) => run.orderTokens[tokIdx].orig === pos);
      run.answered = true;
      stopTimer();

      qsa('.order-token, .order-tools .btn', ui.options).forEach(btn => { btn.disabled = true; });
      qsa('.order-token.placed', ui.options).forEach((btn, pos) => {
        btn.disabled = true;
        const orig = run.orderTokens[run.orderPick[pos]].orig;
        btn.classList.add(orig === pos ? 'correct' : 'wrong');
      });
      qsa('.order-bank .order-token', ui.options).forEach(btn => { btn.disabled = true; btn.classList.add('dim'); });

      if (!correct) {
        const hint = document.createElement('div');
        hint.className = 'pick-hint';
        hint.innerHTML = 'Correct order:<br>' + q.lines.map(line => `<code>${esc(line)}</code>`).join('<br>');
        ui.options.appendChild(hint);
      }
      finishAnswer(correct, false);
    }

    function timeoutQuestion() {
      if (!run || run.answered) return;
      if (run.qType === 'pick') { resolvePick(-1, true); return; }
      if (run.qType !== 'order') { resolve(-1, true); return; }

      const q = currentQ();
      run.answered = true;
      stopTimer();
      qsa('.order-token, .order-tools .btn', ui.options).forEach(btn => {
        btn.disabled = true;
        if (btn.classList.contains('order-token')) btn.classList.add('dim');
      });
      const hint = document.createElement('div');
      hint.className = 'pick-hint';
      hint.innerHTML = 'Time is up. Correct order:<br>' + q.lines.map(line => `<code>${esc(line)}</code>`).join('<br>');
      ui.options.appendChild(hint);
      finishAnswer(false, true);
    }

    function finishAnswer(ok, timedOut) {
      const chapter = run.chapter;
      const q = currentQ();
      let gain = 0;

      if (ok) {
        gain = scoring.xpGain(run.streak, !!chapter.boss);
        const oldLevel = scoring.levelFor(state.xp);
        state.xp += gain;
        run.earned += gain;
        run.streak += 1;
        state.bestStreak = Math.max(state.bestStreak, run.streak);
        run.results.push('ok');
        if (chapter.boss) {
          run.bossHp = Math.max(0, run.bossHp - 1);
          updateBossBar();
        }
        store.save();
        sfx('ok');
        setMascot('ok');
        const newLevel = scoring.levelFor(state.xp);
        if (newLevel > oldLevel) setTimeout(() => toast(`LEVEL ${newLevel} — the machine notices you.`), 650);
      } else {
        run.hearts = Math.max(0, run.hearts - 1);
        run.streak = 0;
        run.results.push('bad');
        store.save();
        sfx('bad');
        setMascot(timedOut ? 'timeout' : 'bad');
      }

      setTerminal(ok, q, gain, timedOut);
      ui.explainText.innerHTML = inline(q.why);
      ui.explain.classList.remove('hidden');
      onHudChange();
      renderDots();
      updateNextButton();
    }

    function updateNextButton() {
      let label = 'Next riddle';
      if (run.hearts <= 0) label = run.chapter.boss ? 'The verdict' : 'Retreat';
      else if (run.chapter.boss && run.bossHp <= 0) label = 'Finish it';
      else if (run.qIndex + 1 >= run.chapter.questions.length) {
        label = run.chapter.boss ? 'Face the verdict' : 'Finish district';
      }
      ui.nextBtn.innerHTML = `${label} <span class="arrow">→</span>`;
      ui.nextBtn.classList.remove('hidden');
    }

    function nextQuestion() {
      if (!run) return;
      if (run.hearts <= 0) { endRun(false); return; }
      if (run.chapter.boss && run.bossHp <= 0) { endRun(true); return; }
      if (run.qIndex + 1 >= run.chapter.questions.length) {
        endRun(!run.chapter.boss);
        return;
      }
      run.qIndex += 1;
      renderQuestion();
    }

    /* ---------- end screen + flow ---------- */
    function statBox(n, label) {
      return `<div class="end-stat"><div class="n">${esc(n)}</div><div class="l">${esc(label)}</div></div>`;
    }

    function endRun(win) {
      const chapter = run.chapter;
      stopTimer();

      const total = run.results.length;
      const correct = run.results.filter(r => r === 'ok').length;
      const accuracy = total ? Math.round(correct / total * 100) : 0;

      if (win) {
        if (!state.cleared.includes(chapter.id)) {
          state.cleared.push(chapter.id);
          const bonus = chapter.boss ? 1000 : 250;
          state.xp += bonus;
          run.earned += bonus;
          store.save();
        }
        confetti(chapter.boss ? 170 : 75);
        sfx(chapter.boss ? 'win' : 'ok');
      } else {
        sfx('bad');
      }

      ui.endCard.style.setProperty('--endglow', win
        ? (chapter.boss ? 'rgba(255,200,87,.2)' : chapter.glow)
        : 'rgba(255,107,107,.13)');

      ui.endStats.innerHTML = '';
      ui.endActions.innerHTML = '';
      ui.endNote.textContent = '';

      if (win && chapter.boss) {
        ui.endIcon.textContent = '👑';
        ui.endEyebrow.textContent = 'THE MACHINE IS QUIET';
        ui.endTitle.textContent = 'You are borrow-checked.';
        ui.endText.innerHTML = inline('You moved values, lent references, folded iterators, traced algorithms by hand and in motion, survived async, mapped the ecosystem, and picked up the habits of an engineer — and the compiler let you pass. You did not memorize syntax. You learned to think in **ownership**, and you know the tools around the language. That is the part that transfers to every Rust program you will ever write.');
        ui.endStats.innerHTML = [
          statBox(state.xp, 'total xp'),
          statBox(state.bestStreak, 'best streak'),
          statBox(String(CHAPTERS.length), 'districts')
        ].join('');
        ui.endActions.innerHTML = `
          <button class="btn primary" id="endMapBtn">Back to the surface <span class="arrow">→</span></button>
          <button class="btn ghost" id="endReplayBtn">Replay the boss</button>
          <button class="btn ghost" id="endAnnexBtn">Git + Linux toolkit</button>`;
        ui.endNote.innerHTML = 'The compiler is still pedantic. <b>That is the point.</b>';
        qs('#endMapBtn', ui.endActions).addEventListener('click', onGoMap);
        qs('#endReplayBtn', ui.endActions).addEventListener('click', () => requestStart(BOSS));
        qs('#endAnnexBtn', ui.endActions).addEventListener('click', onOpenAnnex);
      } else if (win) {
        const index = CHAPTERS.indexOf(chapter);
        const next = CHAPTERS[index + 1];
        ui.endIcon.textContent = '🦀';
        ui.endEyebrow.textContent = 'DISTRICT CLEARED';
        ui.endTitle.textContent = WIN_TITLES[chapter.n] || 'District cleared.';
        ui.endText.innerHTML = inline(WIN_TEXTS[chapter.n] || 'The compiler lets you through — this time.');
        ui.endStats.innerHTML = [
          statBox(`+${run.earned}`, 'xp earned'),
          statBox(`${accuracy}%`, 'accuracy'),
          statBox(`${run.hearts} / 3`, 'hearts left')
        ].join('');

        if (next) {
          ui.endActions.innerHTML = `
            <button class="btn primary" id="endNextBtn">Enter district ${pad2(next.n)} <span class="arrow">→</span></button>
            <button class="btn ghost" id="endMapBtn">Back to map</button>`;
          qs('#endNextBtn', ui.endActions).addEventListener('click', () => requestStart(next));
          qs('#endMapBtn', ui.endActions).addEventListener('click', onGoMap);
          ui.endNote.innerHTML = `NEXT — <b>${esc(next.name)}</b>: ${esc(next.blurb)}`;
        } else {
          ui.endActions.innerHTML = `
            <button class="btn gold" id="endBossBtn">Face the Borrow Checker <span class="arrow">→</span></button>
            <button class="btn ghost" id="endMapBtn">Back to map</button>`;
          qs('#endBossBtn', ui.endActions).addEventListener('click', () => requestStart(BOSS));
          qs('#endMapBtn', ui.endActions).addEventListener('click', onGoMap);
          ui.endNote.innerHTML = 'The final district is behind you. <b>The Borrow Checker is awake.</b>';
        }
      } else {
        ui.endIcon.textContent = '💥';
        ui.endEyebrow.textContent = 'COMPILATION FAILED';
        ui.endTitle.textContent = chapter.boss ? 'The Borrow Checker survives.' : 'Out of hearts.';
        ui.endText.innerHTML = inline(chapter.boss
          ? 'Ten riddles, and the checker is still standing. It does not gloat. It simply shows you the span and waits for you to read it.'
          : 'The compiler stopped you before your program could. That is not a loss — it is the cheapest bug you will ever fix. Read the rule, then go again.');
        ui.endStats.innerHTML = [
          statBox(`+${run.earned}`, 'xp earned'),
          statBox(`${accuracy}%`, 'accuracy'),
          statBox(`${correct} / ${total}`, 'correct')
        ].join('');
        ui.endActions.innerHTML = `
          <button class="btn primary" id="endRetryBtn">Retry ${chapter.boss ? 'the boss' : 'district'} <span class="arrow">→</span></button>
          <button class="btn ghost" id="endMapBtn">Back to map</button>
          <button class="btn ghost" id="endNotesBtn">Field notes</button>`;
        qs('#endRetryBtn', ui.endActions).addEventListener('click', () => requestStart(chapter));
        qs('#endMapBtn', ui.endActions).addEventListener('click', onGoMap);
        qs('#endNotesBtn', ui.endActions).addEventListener('click', () => notes.open());
        ui.endNote.innerHTML = 'Every error is a note from the compiler. <b>Read it, then try again.</b>';
      }

      onScreenChange('end');
      onHudChange();
    }

    function startChapter(chapter) {
      stopTimer();
      run = {
        chapter,
        qIndex: 0,
        hearts: 3,
        streak: 0,
        answered: false,
        bossHp: chapter.boss ? chapter.hp : 0,
        bossMax: chapter.boss ? chapter.hp : 0,
        timer: null,
        deadline: 0,
        earned: 0,
        results: [],
        opts: [],
        qType: 'mcq',
        orderTokens: [],
        orderPick: []
      };
      onScreenChange('play');
      renderQuestion();
      if (chapter.boss) sfx('boss');
    }

    /* ---------- overlay timer hand-off + keyboard ---------- */
    function pauseTimer() {
      if (!run || run.answered || !run.chapter.boss) return null;
      const left = Math.max(0, run.deadline - Date.now());
      stopTimer();
      return left;
    }

    function resumeTimer(remainingMs) {
      if (remainingMs === null || remainingMs === undefined) return;
      if (run && run.chapter.boss && !run.answered) startTimer(remainingMs);
    }

    function stop() {
      stopTimer();
      run = null;
    }

    function handleKeydown(event) {
      if (!run) return;
      if (!run.answered) {
        const n = Number(event.key);
        if (Number.isInteger(n) && n >= 1 && n <= 9) {
          if (run.qType === 'mcq' && n <= run.opts.length) {
            event.preventDefault();
            resolve(n - 1);
          } else if (run.qType === 'pick') {
            const lineCount = currentQ().code.trim().split('\n').length;
            if (n <= lineCount) {
              event.preventDefault();
              resolvePick(n);
            }
          }
        } else if (event.key === 'Enter' && run.qType === 'order' && run.orderPick.length === run.orderTokens.length) {
          event.preventDefault();
          checkOrder();
        }
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        nextQuestion();
      }
    }

    /* ---------- events owned by the controller ---------- */
    ui.nextBtn.addEventListener('click', nextQuestion);

    ui.options.addEventListener('click', event => {
      if (!run || run.answered) return;
      const optBtn = event.target.closest('.option');
      if (optBtn && !optBtn.disabled) { resolve(Number(optBtn.dataset.i)); return; }
      const pickBtn = event.target.closest('.pick-line');
      if (pickBtn && !pickBtn.disabled) { resolvePick(Number(pickBtn.dataset.line)); return; }
      const orderBtn = event.target.closest('.order-token');
      if (orderBtn && !orderBtn.disabled && run.qType === 'order') {
        const i = Number(orderBtn.dataset.i);
        const at = run.orderPick.indexOf(i);
        if (at >= 0) run.orderPick.splice(at, 1);
        else run.orderPick.push(i);
        renderOrder();
        return;
      }
      const actBtn = event.target.closest('[data-act]');
      if (actBtn && !actBtn.disabled) {
        const act = actBtn.dataset.act;
        if (act === 'clear') { run.orderPick = []; renderOrder(); }
        else if (act === 'check') checkOrder();
      }
    });

    return {
      startChapter,
      stop,
      pauseTimer,
      resumeTimer,
      handleKeydown,
      getRun: () => run
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
