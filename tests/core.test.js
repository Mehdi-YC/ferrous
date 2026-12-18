'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

require('../js/core/dom.js');
require('../js/core/store.js');
require('../js/core/scoring.js');
require('../js/core/playback.js');
const F = globalThis.Ferrous;

test('dom helpers escape, inline-format, highlight and shuffle', () => {
  assert.equal(F.dom.esc(`<a href="x">&'</a>`), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
  assert.equal(F.dom.inline('Use **bold** and `code`'), 'Use <strong>bold</strong> and <code>code</code>');
  const html = F.dom.highlight('let x: i32 = 42; // note\n"str"');
  assert.ok(html.includes('tok-kw'));
  assert.ok(html.includes('tok-typ'));
  assert.ok(html.includes('tok-num'));
  assert.ok(html.includes('tok-com'));
  assert.ok(html.includes('tok-str'));
  assert.ok(html.includes('&quot;str&quot;'));

  const source = [1, 2, 3, 4, 5];
  const snapshot = source.slice();
  const shuffled = F.dom.shuffle(source);
  assert.deepEqual(source, snapshot, 'shuffle does not mutate input');
  assert.deepEqual(shuffled.slice().sort((a, b) => a - b), snapshot);
  assert.equal(F.dom.pad2(3), '03');
  assert.equal(F.dom.pad2(12), '12');
});

test('createStore reads, normalizes, saves and resets with injectable storage', () => {
  const memory = new Map();
  const storage = {
    getItem: key => memory.has(key) ? memory.get(key) : null,
    setItem: (key, value) => memory.set(key, String(value))
  };
  const defaults = () => ({ xp: 0, cleared: [], bestStreak: 0, muted: false });
  const normalize = raw => ({
    xp: Number.isFinite(raw.xp) ? Math.max(0, raw.xp) : 0,
    cleared: Array.isArray(raw.cleared) ? raw.cleared.filter(id => typeof id === 'string') : [],
    bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, raw.bestStreak) : 0,
    muted: !!raw.muted
  });

  memory.set('game', '{bad json');
  const store = F.createStore({ key: 'game', defaults, normalize, storage });
  assert.deepEqual(store.state, defaults(), 'corrupt payload falls back to defaults');

  store.state.xp = 350;
  store.state.cleared = ['ownership', 42, 'borrowing'];
  store.save();
  assert.ok(memory.get('game').includes('350'));

  const reloaded = F.createStore({ key: 'game', defaults, normalize, storage });
  assert.equal(reloaded.state.xp, 350);
  assert.deepEqual(reloaded.state.cleared, ['ownership', 'borrowing']);

  store.reset();
  assert.deepEqual(store.state, defaults());
  assert.deepEqual(JSON.parse(memory.get('game')), defaults());
});

test('progression scoring is deterministic', () => {
  const { levelFor, xpGain, xpIntoLevel, XP_PER_LEVEL } = F.scoring;
  assert.equal(XP_PER_LEVEL, 600);
  assert.equal(levelFor(0), 1);
  assert.equal(levelFor(599), 1);
  assert.equal(levelFor(600), 2);
  assert.equal(levelFor(1250), 3);
  assert.equal(xpIntoLevel(1250), 50);
  assert.equal(xpGain(0, false), 100);
  assert.equal(xpGain(3, false), 175);
  assert.equal(xpGain(9, false), 225, 'streak bonus caps at +5');
  assert.equal(xpGain(9, true), 450, 'boss doubles gain');
});

test('frame playback steps, plays, finishes, replays and stops on cue', t => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const renders = [];
  const states = [];
  let active = true;
  const player = F.createPlayback({
    delay: () => 100,
    shouldContinue: () => active,
    onFrame: (frame, index, length) => renders.push([frame, index, length]),
    onPlayingChange: playing => states.push(playing)
  });

  player.load(['a', 'b', 'c']);
  assert.equal(player.frame, 0);
  assert.equal(player.length, 3);
  assert.equal(player.atEnd, false);
  assert.equal(player.playing, false);

  player.step();
  assert.equal(player.frame, 1);
  player.play();
  assert.equal(player.playing, true);
  t.mock.timers.tick(100);
  assert.equal(player.frame, 2);
  assert.equal(player.atEnd, true);
  assert.equal(player.playing, false, 'reaching last frame stops playback');

  t.mock.timers.tick(100);
  assert.equal(player.frame, 2, 'does not advance past the last frame');

  player.play();
  assert.equal(player.frame, 0, 'play at the end replays from the start');
  assert.equal(player.playing, true);
  player.stop();
  assert.equal(player.playing, false);
  assert.equal(player.frame, 0);

  player.goTo(2);
  assert.equal(player.frame, 2);
  player.goTo(0);

  player.play();
  active = false;
  t.mock.timers.tick(100);
  assert.equal(player.playing, false, 'stops when shouldContinue turns false');

  player.load(['x']);
  assert.deepEqual(renders[renders.length - 1], ['x', 0, 1]);
  player.play();
  t.mock.timers.tick(100);
  assert.equal(player.playing, false, 'single-frame playback finishes immediately');
});
