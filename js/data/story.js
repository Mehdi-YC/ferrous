(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else {
    root.Ferrous = root.Ferrous || {};
    root.Ferrous.data = root.Ferrous.data || {};
    root.Ferrous.data.story = data;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
const WIN_TITLES = {
  1: 'The Stack Cell holds.',
  2: 'The tavern lets you leave.',
  3: 'The forge cools.',
  4: 'The matchmaker nods.',
  5: 'You can see in the dark.',
  6: 'The mine yields.',
  7: 'The loom weaves clean.',
  8: 'The deep weave holds.',
  9: 'The loom’s edge is sharp.',
  10: 'The mirrors agree.',
  11: 'The Box Room unlocks.',
  12: 'The foundry stamps its mark.',
  13: 'The threads hold.',
  14: 'The sea stays calm.',
  15: 'The docks clear your manifest.',
  16: 'The trials pass.',
  17: 'You came back from the Underworld.',
  18: 'The road opens.',
  19: 'The bench is yours.',
  20: 'The loops fall into place.'
};
const WIN_TEXTS = {
  1: 'You followed the moves and the drops. `clone` is no longer a mystery.',
  2: 'Shared or mutable — never both. That rule keeps references safe with no runtime cost.',
  3: 'Structs, receivers, and permissions. You can change a value only when you have the right.',
  4: 'Enums and `match`. The compiler proves you handled every case.',
  5: 'Lifetimes are arrows between owners and borrowers. You can draw them.',
  6: 'No panics in the dark. You can carry failure in the type system and let `?` do the rest.',
  7: 'Lazy, composable, zero-cost. You can turn a collection into a pipeline without an index.',
  8: 'Fold, `flat_map`, zip, `take_while`. You can read a pipeline as a state machine.',
  9: 'You built your own iterator and learned when a borrow blocks a loop. The adapters are yours.',
  10: 'Generics without mystery. Your code works for many types and still says what it needs.',
  11: 'The heap, shared owners, and runtime-checked mutation. You know what each pointer costs.',
  12: 'Closures, macros, and modules. You can build your own abstractions.',
  13: 'Shared state without data races. The Thread Pit is quiet.',
  14: 'Futures are lazy and `.await` yields. Thousands of tasks, no blocking.',
  15: 'Manifest, lockfile, features, profiles, workspaces. Cargo is your shipyard now.',
  16: 'Unit, integration, and doc tests. You can keep a codebase honest as it grows.',
  17: 'You know what `unsafe` unlocks and what you promise in return. Wrap it in a safe API.',
  18: 'You have mapped the crates and tools real Rust projects use. The machine is yours.',
  19: 'Debug before guessing, measure before optimising, design APIs that are hard to misuse.',
  20: 'Sorted, searched, and swept with two pointers. You can trace an invariant and pick the right complexity.'
};
  return { WIN_TITLES, WIN_TEXTS };

});
