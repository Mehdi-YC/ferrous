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
  1: 'You followed the moves, respected the drops, and made `clone` mean something. The first district is behind you.',
  2: 'Shared and mutable, kept apart. You now know the rule that makes Rust’s references safe without a runtime cost.',
  3: 'Structs, receivers, and permissions. You can change a value only when you have the right to.',
  4: 'Enums, matches, and exhaustive arms. You can model a choice and make the compiler prove you handled every case.',
  5: 'Lifetimes are not spells. They are arrows between owners and borrowers — and you can draw them.',
  6: 'No panics, no unwraps in the dark. You can carry failure in the type system and let `?` do the boring work.',
  7: 'Lazy, composable, and zero-cost. You can turn a collection into a pipeline without writing a single index.',
  8: 'Fold, flat_map, zip, take_while. You can see a pipeline as a state machine — and you know when a chain should stop.',
  9: 'You built your own iterator, fed `for` loops with `IntoIterator`, and learned which collections you may touch while one is borrowed. The adapters are yours.',
  10: 'Generics without mystery. You can write code that works for many types and still says exactly what it needs.',
  11: 'The heap, shared owners, and runtime-checked mutation. You know what each pointer costs and when to reach for it.',
  12: 'Closures that capture just enough, macros that respect syntax, and modules that keep secrets. You can build your own abstractions now.',
  13: 'Shared state without data races. The Thread Pit is quiet, which is the highest compliment concurrency gets.',
  14: 'Futures are lazy, `.await` yields, and the runtime is your choice. You can wait on thousands of things without blocking.',
  15: 'A manifest, a lockfile, features, profiles, and workspaces. Cargo is no longer a black box — it is your shipyard.',
  16: 'Unit, integration, and doc tests. Clippy, rustfmt, and `cargo check`. You can keep a codebase honest as it grows.',
  17: 'You know the five doors `unsafe` opens and the promises you make by walking through them. Respect the Underworld — and wrap it in a safe API.',
  18: 'You have mapped the crates and tools real Rust projects stand on. The machine is yours — now go build something on the open road.',
  19: 'You debug before guessing, measure before optimising, design APIs that are hard to misuse, and treat errors as part of the interface. These are the habits that make the Rust go further than syntax.',
  20: 'Sorted, searched, merged and swept with two pointers. You can trace a loop invariant by hand, pick the right complexity, and reach for the standard library instead of reinventing a sort.'
};
  return { WIN_TITLES, WIN_TEXTS };

});
