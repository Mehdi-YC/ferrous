'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

const CHAPTERS = require('../js/data/chapters.js');
const BOSS = require('../js/data/boss.js');
const RULES = require('../js/data/rules.js');
const { GIT_QUESTIONS, LINUX_QUESTIONS, ANNEX } = require('../js/data/annex.js');
const { WIN_TITLES, WIN_TEXTS } = require('../js/data/story.js');

const strip = text => text.replace(/[`*]/g, '');

function balanced(text, label) {
  assert.equal((text.match(/`/g) || []).length % 2, 0, `${label}: unbalanced backticks`);
  assert.equal((text.match(/\*\*/g) || []).length % 2, 0, `${label}: unbalanced bold markers`);
}

test('content shape matches the game curriculum', () => {
  assert.equal(CHAPTERS.length, 20);
  assert.equal(BOSS.n, CHAPTERS.length + 1);
  assert.equal(RULES.length, 21);
  assert.equal(RULES[RULES.length - 1][0], 'THE COMPILER');
  assert.ok(RULES.some(([key]) => key === 'ALGORITHMS'));
  assert.equal(GIT_QUESTIONS.length, 8);
  assert.equal(LINUX_QUESTIONS.length, 8);
  assert.equal(ANNEX.git.questions, GIT_QUESTIONS);
  assert.equal(ANNEX.linux.questions, LINUX_QUESTIONS);
  CHAPTERS.forEach((ch, index) => {
    assert.equal(ch.n, index + 1, `district order at ${index}`);
    assert.ok(WIN_TITLES[ch.n], `missing win title for ${ch.n}`);
    assert.ok(WIN_TEXTS[ch.n], `missing win text for ${ch.n}`);
  });
});

test('annex toolkit stays small: 8 questions per tool with complete answers', () => {
  assert.equal(ANNEX.git.label, 'Git');
  assert.equal(ANNEX.linux.label, 'Linux');
  for (const [key, section] of Object.entries(ANNEX)) {
    const ids = new Set();
    assert.equal(section.questions.length, 8, `${key} question count`);
    section.questions.forEach((item, index) => {
      const label = `${key}/${item.id || index}`;
      assert.ok(item.id && /^[a-z-]+$/.test(item.id), `${label}: id`);
      assert.ok(!ids.has(item.id), `${label}: duplicate id`);
      ids.add(item.id);
      assert.ok(item.q && item.q.trim().endsWith('?'), `${label}: question`);
      assert.ok(item.a && item.a.length >= 40, `${label}: answer explanation`);
      balanced(item.q, `${label}.q`);
      balanced(item.a, `${label}.a`);
      assert.ok(Array.isArray(item.commands) && item.commands.length >= 1, `${label}: commands`);
      item.commands.forEach((cmd, ci) => {
        assert.equal(typeof cmd, 'string', `${label}: command ${ci}`);
        assert.ok(cmd.trim().length > 0, `${label}: empty command ${ci}`);
      });
    });
  }
});

test('all 158 riddles are well-formed and ids are unique', () => {
  const ids = new Set();
  const types = { mcq: 0, pick: 0, order: 0 };
  let total = 0;

  for (const chapter of [...CHAPTERS, BOSS]) {
    assert.ok(!ids.has(chapter.id), `duplicate chapter id ${chapter.id}`);
    ids.add(chapter.id);
    assert.ok(chapter.questions.length > 0, `no questions in ${chapter.id}`);

    chapter.questions.forEach((q, qi) => {
      const label = `${chapter.id}/${q.id || qi}`;
      assert.ok(q.id && !ids.has(q.id), `duplicate/missing question id ${label}`);
      ids.add(q.id);
      assert.ok(q.kind === 'how' || q.kind === 'why', `${label}: bad kind`);
      assert.ok(q.title && q.prompt && q.why, `${label}: missing fields`);
      balanced(q.why, label + '.why');
      assert.ok(q.why.length >= 40, `${label}: explanation too short`);

      const type = q.type || 'mcq';
      types[type] += 1;
      total += 1;

      if (type === 'mcq') {
        assert.equal(q.options.length, 4, `${label}: options`);
        assert.equal(q.options.filter(o => o[1] === true).length, 1, `${label}: correct options`);
        q.options.forEach(([text, ok], i) => {
          assert.equal(typeof text, 'string', `${label}: option ${i} text`);
          assert.ok(text.length > 0, `${label}: empty option ${i}`);
          assert.equal(typeof ok, 'boolean', `${label}: option ${i} flag`);
          balanced(text, `${label}.opt${i}`);
        });
        assert.equal(new Set(q.options.map(o => o[0])).size, q.options.length, `${label}: duplicate options`);
      } else if (type === 'pick') {
        assert.ok(typeof q.code === 'string' && q.code.trim().length > 0, `${label}: pick code`);
        const lines = q.code.trim().split('\n').length;
        assert.ok(Number.isInteger(q.answer) && q.answer >= 1 && q.answer <= lines, `${label}: pick answer`);
        assert.ok(q.error && q.success, `${label}: pick feedback`);
        balanced(q.error, `${label}.error`);
      } else if (type === 'order') {
        assert.ok(Array.isArray(q.lines) && q.lines.length >= 4, `${label}: order lines`);
        assert.equal(new Set(q.lines).size, q.lines.length, `${label}: duplicate order lines`);
        assert.ok(q.error && q.success, `${label}: order feedback`);
        balanced(q.error, `${label}.error`);
      } else {
        assert.fail(`${label}: unknown type ${type}`);
      }
    });
  }

  assert.equal(total, 158);
  assert.deepEqual(types, { mcq: 139, pick: 11, order: 8 });
});

test('algorithm district is district 20 with its 10 planned riddle types', () => {
  const algo = CHAPTERS.find(ch => ch.id === 'algorithms');
  assert.ok(algo);
  assert.equal(algo.n, 20);
  assert.equal(algo.questions.length, 10);
  assert.deepEqual(algo.questions.map(q => q.type || 'mcq'), [
    'mcq', 'pick', 'mcq', 'mcq', 'mcq', 'mcq', 'mcq', 'order', 'mcq', 'mcq'
  ]);
  const pick = algo.questions.find(q => q.type === 'pick');
  assert.equal(pick.answer, 2);
  assert.ok(pick.pickHint);
  assert.ok(strip(pick.why).length > 0);
});
