(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else {
    root.Ferrous = root.Ferrous || {};
    root.Ferrous.data = root.Ferrous.data || {};
    root.Ferrous.data.rules = data;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
const RULES = [
  ['OWNERSHIP', 'Each value has one owner. Assigning a non-`Copy` value moves it; the old binding is invalid. Use `.clone()` for an explicit deep copy.'],
  ['BORROWING', 'Many shared references (`&T`) or exactly one mutable reference (`&mut T`) — never both at once. Borrows end at their last use (NLL).'],
  ['MUTABILITY', '`let mut` and `&mut self` grant permission. Mutability lives on the binding, not the type. Methods choose `&self`, `&mut self`, or `self`.'],
  ['LIFETIMES', '`\'a` describes a relationship, not a duration. A reference may never outlive its owner. Elision fills in the simple cases; annotate when the relationship is ambiguous.'],
  ['GENERICS & TRAITS', 'Bounds (`T: Display`) are promises the body may rely on and callers must satisfy. Generics specialise at compile time (static dispatch); `dyn Trait` uses one function plus a vtable and allows mixed types in a collection.'],
  ['SMART POINTERS', '`Box<T>` = one heap owner (sized). `Rc<T>` = shared owner via count (single-threaded); clone the handle with `Rc::clone`. `RefCell<T>` moves borrow checks to runtime, can panic, and is `!Sync`. `Arc<Mutex<T>>` is the thread-safe combo.'],
  ['CLOSURES & MACROS', 'Closures capture by `&`, `&mut`, or move/consume (`Fn` / `FnMut` / `FnOnce`); `move` forces by-value capture. `macro_rules!` matches syntax, is textually scoped, and textually substitutes. Modules are private by default (`pub`, `pub(crate)`).'],
  ['ITERATORS', 'Adapters (`map`, `filter`) are lazy and do nothing until a consumer (`collect`, `sum`, `for`) pulls them; chains fuse into zero-cost loops. `iter()` = `&T`, `iter_mut()` = `&mut T`, `into_iter()` = owned `T`. String slicing indexes UTF-8 bytes and panics off char boundaries.'],
  ['ITERATORS II', 'Adapters compose: `flat_map` maps then flattens one level; `filter_map` keeps `Some` and drops `None`; `zip` stops at the shorter iterator; `take_while` stops at the first failure (safe on infinite ranges); `fold(init, |acc, x| ...)` carries explicit state; `collect::<Result<Vec<_>, _>>()` short-circuits on the first `Err`. `collect` is generic over `FromIterator`, so the target type chooses the container.'],
  ['ITERATORS III', '`Iterator` needs only `next` and `type Item`; every adapter comes free. `for x in c` desugars to `IntoIterator::into_iter`. `retain` filters in place, `drain` removes and yields a range, and `by_ref()` borrows an iterator instead of consuming it. A collection cannot be mutated through another path while an iterator borrows it (`for x in &v { v.push(..) }` = E0502). A returned iterator that borrows a local cannot outlive it: tie it to an input lifetime or collect into an owned value.'],
  ['ASYNC', '`async fn` returns a lazy future that runs on `.await` inside an async context. Rust has no built-in runtime — usually Tokio (`#[tokio::main]`). Spawned tasks must be `Send + \'static`: never hold `Rc`/`RefCell` across `.await`. Async for waiting; threads/rayon for CPU.'],
  ['CARGO', 'Manifest `Cargo.toml`, lockfile `Cargo.lock` (reproducible until `cargo update`), profiles (release optimises, disables debug assertions/overflow checks), workspaces share one lockfile and `target/`. `cargo check` type-checks fast; `cargo test` runs unit + `tests/` + doc tests.'],
  ['TESTING & TOOLING', 'Unit tests live in `#[cfg(test)] mod tests` with `use super::*;`. Integration tests in `tests/` are separate crates seeing only the public API. Doc examples in `///` are compiled and run. Clippy lints, rustfmt formats.'],
  ['UNSAFE & FFI', '`unsafe` unlocks five things: raw-pointer deref, calls to unsafe fns, mutable static access, `unsafe impl` of unsafe traits, union fields. It does not disable the borrow checker. Soundness = safe callers cannot cause UB. Wrap unsafe in a small safe API.'],
  ['ECOSYSTEM', 'serde + serde_json (data), tokio + axum (async web), clap (CLI), thiserror for library errors / anyhow for apps, tracing (structured spans), rayon (CPU parallelism), wasm-bindgen + wasm-pack (WebAssembly), reqwest (HTTP client), cargo-audit/deny (supply chain).'],
  ['ENUMS & MATCH', '`match` must be exhaustive; `if let` handles one case; `_` is a catch-all. `Option<T>` replaces null; `Result<T, E>` carries failure values. `?` unwraps `Ok`/`Some` or returns early, converting via `From`.'],
  ['THREADS', '`Send` moves ownership across threads; `Sync` shares by reference. Use `Arc<Mutex<T>>` for shared mutable state; the lock guard unlocks on drop and poisons on panic. `mpsc` channels transfer ownership of messages. Data races are compile errors.'],
  ['RUST CRAFT', 'Make illegal states unrepresentable with enums, newtypes and private fields. Borrow in parameters (`&str`), avoid `&String`, and don’t clone just to quiet the borrow checker. `dbg!` prints to stderr and returns its value. Measure in release with Criterion/`black_box` before optimising. Clippy + rustfmt + tests in CI. Libraries return typed errors; apps add context with `anyhow`.'],
  ['GIT & LINUX', 'Git saves committed work, not your working tree: commit small, read `git status -sb`, use `revert` on shared history and `--force-with-lease` only on your own branch. In the shell, quote `"$vars"`, start scripts with `set -euo pipefail`, preview destructive commands, and read the man page. The Git + Linux 20% toolkit is in the Annex.'],
  ['ALGORITHMS', 'Binary search halves a sorted range each step (O(log n)): use `mid = lo + (hi - lo) / 2` and half-open bounds. Bubble, selection and insertion sort are O(n²); merge sort guarantees O(n log n) with O(n) space; quicksort is average O(n log n) but worst-case O(n²) on sorted input with a last-element pivot. Stable sorts keep equal keys in order (`sort_by_key` yes, `sort_unstable_by_key` no). Two pointers and sliding windows turn nested O(n²) scans into O(n) sweeps.'],
  ['THE COMPILER', 'Read the error, the span, and the note. The note usually contains the fix. The borrow checker is a pedantic friend, not an executioner.']
];
  return RULES;

});
