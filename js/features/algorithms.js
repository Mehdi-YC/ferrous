/* ============================================================
   Algorithm trace builders — pure logic, no DOM.
   Loaded as a classic script in the browser (Ferrous.algorithms)
   or required directly from Node (`require('./js/features/algorithms')`).
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.Ferrous = root.Ferrous || {};
    root.Ferrous.algorithms = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const ALGO_SORT_BASE = [42, 17, 68, 33, 91, 24, 55, 8, 76, 61];
  const ALGO_BS_VALUES = [3, 7, 11, 16, 22, 29, 35, 41, 48, 56];
  const ALGO_BS_TARGETS = [3, 7, 11, 16, 22, 29, 30, 35, 41, 48, 56];
  const ALGO_TP_VALUES = [2, 5, 8, 12, 16, 21, 27, 35];
  const ALGO_TP_TARGETS = [13, 20, 29, 35, 43, 48, 50, 60];
  const ALGO_BS_CODE = `fn find(xs: &[i32], target: i32) -> Option<usize> {
      let (mut lo, mut hi) = (0, xs.len());
      while lo < hi {
          let mid = lo + (hi - lo) / 2;
          if xs[mid] == target { return Some(mid); }
          if xs[mid] < target { lo = mid + 1; } else { hi = mid; }
      }
      None
  }`;
  const ALGO_TP_CODE = `fn pair_sum(xs: &[i32], target: i32) -> Option<(i32, i32)> {
      let (mut l, mut r) = (0, xs.len().saturating_sub(1));
      while l < r {
          let sum = xs[l] + xs[r];
          if sum == target { return Some((xs[l], xs[r])); }
          if sum < target { l += 1; } else { r -= 1; }
      }
      None
  }`;

  const SORT_ALGOS = {
    bubble: {
      name: 'Bubble sort', bigO: 'O(n²)', writeLabel: 'swaps',
      idea: 'Compare adjacent pairs and swap when out of order. Each pass bubbles the largest remaining value to the end; a pass with no swaps proves the slice is sorted.',
      facts: [['Best', 'O(n) early exit'], ['Average', 'O(n²)'], ['Worst', 'O(n²)'], ['Space', 'O(1)'], ['Stable', 'Yes'], ['In place', 'Yes']],
      code: `fn bubble_sort(xs: &mut [i32]) {
      for end in (1..xs.len()).rev() {
          let mut swapped = false;
          for j in 0..end {
              if xs[j] > xs[j + 1] {
                  xs.swap(j, j + 1);
                  swapped = true;
              }
          }
          if !swapped { break; }
      }
  }`
    },
    selection: {
      name: 'Selection sort', bigO: 'O(n²)', writeLabel: 'swaps',
      idea: 'Scan the unsorted suffix for the smallest value and swap it into the next slot. Always about n²/2 comparisons, at most n−1 swaps — and those long jumps break stability.',
      facts: [['Best', 'O(n²)'], ['Average', 'O(n²)'], ['Worst', 'O(n²)'], ['Space', 'O(1)'], ['Stable', 'No'], ['In place', 'Yes']],
      code: `fn selection_sort(xs: &mut [i32]) {
      for i in 0..xs.len() {
          let mut min = i;
          for j in i + 1..xs.len() {
              if xs[j] < xs[min] { min = j; }
          }
          if min != i { xs.swap(i, min); }
      }
  }`
    },
    insertion: {
      name: 'Insertion sort', bigO: 'O(n²)', writeLabel: 'swaps',
      idea: 'Grow a sorted prefix. Each new value swaps left while its neighbour is larger; sorted input costs one comparison per element, and equal values never cross.',
      facts: [['Best', 'O(n)'], ['Average', 'O(n²)'], ['Worst', 'O(n²)'], ['Space', 'O(1)'], ['Stable', 'Yes'], ['In place', 'Yes']],
      code: `fn insertion_sort(xs: &mut [i32]) {
      for i in 1..xs.len() {
          let mut j = i;
          while j > 0 && xs[j - 1] > xs[j] {
              xs.swap(j - 1, j);
              j -= 1;
          }
      }
  }`
    },
    merge: {
      name: 'Merge sort', bigO: 'O(n log n)', writeLabel: 'writes',
      idea: 'Split the slice in half, sort each half, then merge the sorted runs by always taking the smaller front value. Ties take from the left half, which keeps equal keys in order.',
      facts: [['Best', 'O(n log n)'], ['Average', 'O(n log n)'], ['Worst', 'O(n log n)'], ['Space', 'O(n)'], ['Stable', 'Yes'], ['In place', 'No']],
      code: `fn merge_sort(xs: &mut [i32]) {
      if xs.len() <= 1 { return; }
      let mid = xs.len() / 2;
      merge_sort(&mut xs[..mid]);
      merge_sort(&mut xs[mid..]);
      let (left, right) = xs.split_at(mid);
      let mut merged = Vec::with_capacity(xs.len());
      let (mut i, mut j) = (0, 0);
      while i < left.len() && j < right.len() {
          if left[i] <= right[j] {
              merged.push(left[i]);
              i += 1;
          } else {
              merged.push(right[j]);
              j += 1;
          }
      }
      merged.extend_from_slice(&left[i..]);
      merged.extend_from_slice(&right[j..]);
      xs.copy_from_slice(&merged);
  }`
    },
    quick: {
      name: 'Quick sort', bigO: 'O(n²) worst', writeLabel: 'swaps',
      idea: 'Partition around the last element (Lomuto). Smaller values swap to the left of the pivot, then the pivot drops into its final slot and both sides recurse. Sorted input with a last-element pivot is the trap.',
      facts: [['Best', 'O(n log n)'], ['Average', 'O(n log n)'], ['Worst', 'O(n²)'], ['Space', 'O(log n) stack'], ['Stable', 'No'], ['In place', 'Yes']],
      code: `fn quick_sort(xs: &mut [i32]) {
      if xs.len() <= 1 { return; }
      let (pivot, rest) = xs.split_last_mut().unwrap();
      let pivot = *pivot;
      let mut i = 0;
      for j in 0..rest.len() {
          if rest[j] <= pivot {
              rest.swap(i, j);
              i += 1;
          }
      }
      xs.swap(i, xs.len() - 1);
      quick_sort(&mut xs[..i]);
      quick_sort(&mut xs[i + 1..]);
  }`
    }
  };

  function buildSortFrames(key, base) {
    const arr = base.slice();
    const n = arr.length;
    const frames = [];
    const sorted = new Set();
    let comps = 0;
    let writes = 0;
    const snap = (patch = {}) => {
      frames.push({
        arr: arr.slice(), compare: [], swap: [], pivot: null, write: [],
        sorted: [...sorted], comps, writes, msg: '', ...patch
      });
    };

    if (key === 'bubble') {
      snap({ msg: 'Bubble sort: compare neighbours and swap when out of order.' });
      for (let pass = 0; pass < n - 1; pass++) {
        let swapped = false;
        for (let j = 0; j < n - 1 - pass; j++) {
          comps++;
          const left = arr[j];
          const right = arr[j + 1];
          if (left > right) {
            snap({ compare: [j, j + 1], msg: `compare ${left} and ${right}: out of order → swap.` });
            [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
            writes++;
            snap({ swap: [j, j + 1], msg: `swap ${left} and ${right} — ${left} bubbles right.` });
            swapped = true;
          } else {
            snap({ compare: [j, j + 1], msg: `compare ${left} and ${right}: in order → keep going.` });
          }
        }
        sorted.add(n - 1 - pass);
        snap({ msg: `pass ${pass + 1} done: index ${n - 1 - pass} now holds its final value.` });
        if (!swapped) {
          for (let k = 0; k < n; k++) sorted.add(k);
          snap({ msg: 'no swaps on that pass → the slice is sorted. Early exit!' });
          break;
        }
      }
      for (let k = 0; k < n; k++) sorted.add(k);
      snap({ msg: `sorted in ${comps} comparisons and ${writes} swaps.` });
    } else if (key === 'selection') {
      snap({ msg: 'Selection sort: find the minimum of the unsorted suffix and swap it forward.' });
      for (let i = 0; i < n - 1; i++) {
        let min = i;
        for (let j = i + 1; j < n; j++) {
          comps++;
          const candidate = arr[j];
          const current = arr[min];
          const oldMin = min;
          if (candidate < current) min = j;
          snap({ compare: [j, oldMin], msg: candidate < current
            ? `compare ${candidate} with ${current}: new minimum at index ${min}.`
            : `compare ${candidate} with ${current}: keep minimum ${current}.` });
        }
        if (min !== i) {
          const a = arr[i];
          const b = arr[min];
          snap({ compare: [i, min], msg: `minimum ${b} lives at index ${min} → swap it into index ${i}.` });
          [arr[i], arr[min]] = [arr[min], arr[i]];
          writes++;
          snap({ swap: [i, min], msg: `swap ${a} and ${b}: index ${i} is now correct.` });
        } else {
          snap({ msg: `index ${i} already holds the minimum ${arr[i]}.` });
        }
        sorted.add(i);
        snap({ msg: `prefix 0..${i} is sorted and locked.` });
      }
      sorted.add(n - 1);
      snap({ msg: `sorted in ${comps} comparisons and ${writes} swaps.` });
    } else if (key === 'insertion') {
      snap({ msg: 'Insertion sort: grow a sorted prefix by swapping each new value left into place.' });
      for (let i = 1; i < n; i++) {
        let j = i;
        while (j > 0) {
          comps++;
          const left = arr[j - 1];
          const cur = arr[j];
          if (left > cur) {
            snap({ compare: [j - 1, j], msg: `compare ${left} and ${cur}: out of order → move ${cur} left.` });
            [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
            writes++;
            snap({ swap: [j - 1, j], msg: `swap ${left} and ${cur}.` });
            j--;
          } else {
            snap({ compare: [j - 1, j], msg: `compare ${left} and ${cur}: in order → stop; ${cur} stays here.` });
            break;
          }
        }
        for (let k = 0; k <= i; k++) sorted.add(k);
        snap({ msg: `prefix 0..${i} is sorted after inserting index ${i}.` });
      }
      for (let k = 0; k < n; k++) sorted.add(k);
      snap({ msg: `sorted in ${comps} comparisons and ${writes} swaps.` });
    } else if (key === 'merge') {
      snap({ msg: 'Merge sort: split to single elements, then merge sorted runs.' });
      const merge = (lo, hi) => {
        if (lo >= hi) return;
        const mid = (lo + hi) >> 1;
        merge(lo, mid);
        merge(mid + 1, hi);
        const left = arr.slice(lo, mid + 1);
        const right = arr.slice(mid + 1, hi + 1);
        let i = 0;
        let j = 0;
        let k = lo;
        while (i < left.length && j < right.length) {
          comps++;
          const lv = left[i];
          const rv = right[j];
          const takeLeft = lv <= rv;
          const v = takeLeft ? lv : rv;
          arr[k] = v;
          writes++;
          snap({ write: [k], msg: takeLeft
            ? `merge [${lo}..${hi}]: ${lv} ≤ ${rv} → take left ${v} into index ${k}.`
            : `merge [${lo}..${hi}]: ${rv} < ${lv} → take right ${v} into index ${k}.` });
          if (takeLeft) i++; else j++;
          k++;
        }
        while (i < left.length) {
          const v = left[i];
          arr[k] = v;
          writes++;
          snap({ write: [k], msg: `merge [${lo}..${hi}]: copy remaining left value ${v} into index ${k}.` });
          i++;
          k++;
        }
        while (j < right.length) {
          const v = right[j];
          arr[k] = v;
          writes++;
          snap({ write: [k], msg: `merge [${lo}..${hi}]: copy remaining right value ${v} into index ${k}.` });
          j++;
          k++;
        }
        for (let t = lo; t <= hi; t++) sorted.add(t);
        snap({ msg: `positions ${lo}..${hi} are now one sorted run.` });
      };
      merge(0, n - 1);
      snap({ msg: `sorted in ${comps} comparisons and ${writes} writes — left wins ties, so it is stable.` });
    } else if (key === 'quick') {
      snap({ msg: 'Quick sort (Lomuto): partition around the last element, then recurse on both sides.' });
      const sort = (lo, hi) => {
        if (lo > hi) return;
        if (lo === hi) {
          sorted.add(lo);
          snap({ msg: `single element at index ${lo} is already in place.` });
          return;
        }
        const pivotVal = arr[hi];
        const p = hi;
        let i = lo;
        snap({ pivot: p, msg: `partition [${lo}..${hi}] with pivot ${pivotVal} at index ${hi}.` });
        for (let j = lo; j < hi; j++) {
          comps++;
          const v = arr[j];
          if (v <= pivotVal) {
            if (i !== j) {
              snap({ pivot: p, compare: [j, p], msg: `compare ${v} with pivot ${pivotVal}: ${v} ≤ pivot → swap into index ${i}.` });
              [arr[i], arr[j]] = [arr[j], arr[i]];
              writes++;
              snap({ pivot: p, swap: [i, j], msg: `swap ${v} into the ≤ region at index ${i}.` });
            } else {
              snap({ pivot: p, compare: [j, p], msg: `compare ${v} with pivot ${pivotVal}: ${v} ≤ pivot → already at boundary index ${i}.` });
            }
            i++;
          } else {
            snap({ pivot: p, compare: [j, p], msg: `compare ${v} with pivot ${pivotVal}: ${v} > pivot → leave it on the right.` });
          }
        }
        if (i !== hi) {
          const old = arr[i];
          arr[i] = arr[hi];
          arr[hi] = old;
          writes++;
          snap({ pivot: hi, swap: [i, hi], msg: `place pivot ${pivotVal} at its final index ${i} (swapped with ${old}).` });
        } else {
          snap({ pivot: hi, msg: `pivot ${pivotVal} is already at index ${i}.` });
        }
        sorted.add(i);
        snap({ msg: `pivot ${pivotVal} is home at index ${i}; recurse on [${lo}..${i - 1}] and [${i + 1}..${hi}].` });
        sort(lo, i - 1);
        sort(i + 1, hi);
      };
      sort(0, n - 1);
      snap({ msg: `sorted in ${comps} comparisons and ${writes} swaps. Sorted input with a last pivot would be the O(n²) trap.` });
    }
    return frames;
  }

  function buildBinaryFrames(target, values = ALGO_BS_VALUES) {
    const arr = values;
    const frames = [];
    let lo = 0;
    let hi = arr.length;
    let comps = 0;
    frames.push({
      lo, hi, mid: null, found: false, insert: null, done: false, comps,
      msg: `Target ${target} in a sorted slice of ${arr.length}. Each probe checks the middle of the live range [lo, hi).`
    });
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      comps++;
      const val = arr[mid];
      if (val === target) {
        frames.push({
          lo, hi, mid, found: true, insert: null, done: true, comps,
          msg: `mid = ${mid} holds ${val} == ${target} → found at index ${mid} in ${comps} comparison${comps === 1 ? '' : 's'}.`
        });
        return frames;
      }
      if (val < target) {
        const nextLo = mid + 1;
        frames.push({
          lo, hi, mid, found: false, insert: null, done: false, comps,
          msg: `mid = ${mid} holds ${val} < ${target} → discard everything below ${nextLo}: lo = ${nextLo}.`
        });
        lo = nextLo;
      } else {
        const nextHi = mid;
        frames.push({
          lo, hi, mid, found: false, insert: null, done: false, comps,
          msg: `mid = ${mid} holds ${val} > ${target} → discard index ${mid} and above: hi = ${nextHi}.`
        });
        hi = nextHi;
      }
    }
    frames.push({
      lo, hi, mid: null, found: false, insert: lo, done: true, comps,
      msg: `lo == hi == ${lo} → the range is empty. ${target} is not in the slice; insertion point is index ${lo} after ${comps} comparisons.`
    });
    return frames;
  }

  function buildPointerFrames(target, values = ALGO_TP_VALUES) {
    const arr = values;
    const frames = [];
    let l = 0;
    let r = arr.length - 1;
    let comps = 0;
    frames.push({
      l, r, sum: null, found: null, done: false, comps,
      msg: `Target ${target}: start with the smallest value on the left and the largest on the right.`
    });
    while (l < r) {
      const sum = arr[l] + arr[r];
      comps++;
      if (sum === target) {
        frames.push({
          l, r, sum, found: [l, r], done: true, comps,
          msg: `${arr[l]} + ${arr[r]} = ${sum} == ${target} → return indices (${l}, ${r}) in ${comps} step${comps === 1 ? '' : 's'}.`
        });
        return frames;
      }
      if (sum < target) {
        const nextL = l + 1;
        frames.push({
          l, r, sum, found: null, done: false, comps,
          msg: `${arr[l]} + ${arr[r]} = ${sum} < ${target} → even the largest partner is too small for ${arr[l]}: l = ${nextL}.`
        });
        l = nextL;
      } else {
        const nextR = r - 1;
        frames.push({
          l, r, sum, found: null, done: false, comps,
          msg: `${arr[l]} + ${arr[r]} = ${sum} > ${target} → even the smallest partner is too large for ${arr[r]}: r = ${nextR}.`
        });
        r = nextR;
      }
    }
    frames.push({
      l, r, sum: null, found: null, done: true, comps,
      msg: `left and right meet at index ${l} → no pair sums to ${target} (${comps} sums checked).`
    });
    return frames;
  }
  return {
    ALGO_SORT_BASE,
    ALGO_BS_VALUES,
    ALGO_BS_TARGETS,
    ALGO_TP_VALUES,
    ALGO_TP_TARGETS,
    ALGO_BS_CODE,
    ALGO_TP_CODE,
    SORT_ALGOS,
    buildSortFrames,
    buildBinaryFrames,
    buildPointerFrames
  };
});
