'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const algo = require('../js/features/algorithms.js');

const SORTED_BASE = algo.ALGO_SORT_BASE.slice().sort((a, b) => a - b);

test('sorting trace builders produce sorted frames with known step counts', () => {
  const expected = {
    bubble: { frames: 75, comps: 44, writes: 20 },
    selection: { frames: 71, comps: 45, writes: 6 },
    insertion: { frames: 58, comps: 27, writes: 20 },
    merge: { frames: 45, comps: 23, writes: 34 },
    quick: { frames: 51, comps: 23, writes: 8 }
  };
  const baseBefore = algo.ALGO_SORT_BASE.slice();

  for (const [key, want] of Object.entries(expected)) {
    const frames = algo.buildSortFrames(key, algo.ALGO_SORT_BASE);
    const last = frames[frames.length - 1];
    assert.equal(frames.length, want.frames, `${key} frame count`);
    assert.equal(last.comps, want.comps, `${key} comparisons`);
    assert.equal(last.writes, want.writes, `${key} writes`);
    assert.deepEqual(last.arr, SORTED_BASE, `${key} result`);
    assert.ok(last.msg.length > 0, `${key} final message`);
    assert.ok(frames.every(f => f.arr.length === algo.ALGO_SORT_BASE.length), `${key} preserves length`);
    assert.deepEqual(frames[0].arr, algo.ALGO_SORT_BASE, `${key} starts from base`);
  }

  assert.deepEqual(algo.ALGO_SORT_BASE, baseBefore, 'base array must not be mutated');
  assert.deepEqual(Object.keys(algo.SORT_ALGOS), ['bubble', 'selection', 'insertion', 'merge', 'quick']);
  for (const meta of Object.values(algo.SORT_ALGOS)) {
    assert.ok(meta.name && meta.bigO && meta.writeLabel && meta.idea);
    assert.equal(meta.facts.length, 6);
    assert.ok(meta.code.includes('fn '));
  }
});

test('sorting builders also work on custom slices', () => {
  const custom = [3, 1, 2, 1, 4, 0];
  const sorted = custom.slice().sort((a, b) => a - b);
  for (const key of Object.keys(algo.SORT_ALGOS)) {
    const frames = algo.buildSortFrames(key, custom);
    assert.deepEqual(frames[frames.length - 1].arr, sorted, `${key} custom`);
  }
});

test('binary search traces match every included and absent target', () => {
  const values = algo.ALGO_BS_VALUES;
  const expectedResult = { 30: { found: false, insert: 6, comps: 4 } };

  for (const target of algo.ALGO_BS_TARGETS) {
    const frames = algo.buildBinaryFrames(target);
    const last = frames[frames.length - 1];
    const index = values.indexOf(target);
    assert.equal(last.done, true, `${target}: done`);
    if (index >= 0) {
      assert.equal(last.found, true, `${target}: found`);
      assert.equal(last.mid, index, `${target}: index`);
      assert.equal(last.insert, null, `${target}: insert`);
    } else {
      assert.equal(last.found, false, `${target}: absent found flag`);
      assert.equal(last.insert, index >= 0 ? index : expectedResult[target].insert, `${target}: insertion point`);
      assert.equal(last.comps, expectedResult[target].comps, `${target}: comparisons`);
    }
  }
});

test('binary search builder accepts any sorted slice', () => {
  const values = [1, 2, 4, 8, 16];
  const found = algo.buildBinaryFrames(8, values);
  assert.equal(found[found.length - 1].found, true);
  assert.equal(found[found.length - 1].mid, 3);

  const absent = algo.buildBinaryFrames(3, values);
  assert.equal(absent[absent.length - 1].found, false);
  assert.equal(absent[absent.length - 1].insert, 2);
});

test('two-pointer traces match brute force for every target', () => {
  const values = algo.ALGO_TP_VALUES;
  const expectedPairs = {
    13: [1, 2], 20: [2, 3], 29: [0, 6], 35: [2, 6],
    43: [2, 7], 48: [5, 6], 50: null, 60: null
  };

  for (const target of algo.ALGO_TP_TARGETS) {
    const frames = algo.buildPointerFrames(target);
    const last = frames[frames.length - 1];
    assert.equal(last.done, true, `${target}: done`);
    const expected = expectedPairs[target];

    if (expected === null) {
      assert.equal(last.found, null, `${target}: should be absent`);
      assert.equal(last.l, last.r, `${target}: pointers meet`);
    } else {
      assert.ok(last.found, `${target}: found pair`);
      assert.deepEqual(last.found, expected, `${target}: indices`);
      assert.equal(values[last.found[0]] + values[last.found[1]], target, `${target}: sum`);
      // Cross-check against brute force for this target.
      const brute = [];
      for (let i = 0; i < values.length; i++) {
        for (let j = i + 1; j < values.length; j++) {
          if (values[i] + values[j] === target) brute.push([i, j]);
        }
      }
      assert.ok(brute.some(([i, j]) => i === expected[0] && j === expected[1]), `${target}: brute force`);
    }
    const lastFrameSum = last.sum;
    if (lastFrameSum !== null) assert.equal(lastFrameSum, target);
  }
});

test('two-pointer builder also works on custom slices', () => {
  const values = [1, 3, 4, 7, 11];
  const hit = algo.buildPointerFrames(10, values);
  assert.deepEqual(hit[hit.length - 1].found, [1, 3]);
  const miss = algo.buildPointerFrames(99, values);
  assert.equal(miss[miss.length - 1].found, null);
  assert.equal(miss[miss.length - 1].l, miss[miss.length - 1].r);
});
