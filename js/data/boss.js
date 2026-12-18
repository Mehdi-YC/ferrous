(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else {
    root.Ferrous = root.Ferrous || {};
    root.Ferrous.data = root.Ferrous.data || {};
    root.Ferrous.data.boss = data;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
const BOSS = {
  id: 'boss', n: 21, icon: '⚠', name: 'The Borrow Checker', tag: 'FINAL BOSS',
  accent: '#ff6b6b', glow: 'rgba(255,80,80,.18)', boss: true, hp: 8, time: 30,
  blurb: 'Ten riddles. Eight hits. Thirty seconds each. Everything you have learned, all at once.',
  questions: [
    {
      id: 'boss1', kind: 'how', title: 'The late reader',
      prompt: 'The Borrow Checker demands a verdict.',
      code: `
let mut s = String::from("hi");
let r = &s;
s.push('!');
println!("{r}");`,
      options: [
        ['Rejected: `r` is used after the mutation.', true],
        ['Compiles: `push` only appends.', false],
        ['Rejected: `String` cannot be mutated.', false],
        ['Compiles, then panics.', false]
      ],
      why: 'The shared borrow `r` is still alive at the final `println!`, so mutating `s` in between is exactly the aliasing-plus-mutation the rule forbids. Move the `println!` before `s.push(\'!\')` and it compiles.',
      error: `error[E0502]: cannot borrow \`s\` as mutable because it is also borrowed as immutable
  --> src/main.rs:3:1
   |
 2 | let r = &s;
   |         -- immutable borrow occurs here
 3 | s.push('!');
   | ^^^^^^^^^^^ mutable borrow occurs here
 4 | println!("{r}");
   |            - immutable borrow later used here`,
      success: 'Shared borrow still live at line 4. Mutation rejected.'
    },
    {
      id: 'boss2', kind: 'how', title: 'The copy escape',
      prompt: 'Does this compile?',
      code: `
let x = 5;
let r = &x;
let y = x;
println!("{r} {y}");`,
      options: [
        ['Yes — `i32` is `Copy`, so `let y = x` copies instead of moving.', true],
        ['No — `x` is borrowed by `r`.', false],
        ['No — `r` must be mutable.', false],
        ['Yes, but only because `r` is unused.', false]
      ],
      why: '`i32` implements `Copy`, so assigning `x` to `y` duplicates the value; `x` remains valid and `r` still points at a live `x`. This is the key difference from `String`: Copy types are duplicated implicitly, non-Copy types are moved.',
      error: 'error: this one actually compiles — `i32` is `Copy`',
      success: 'Copy types duplicate. The borrow stays valid.'
    },
    {
      id: 'boss3', kind: 'why', title: 'The dangling builder',
      prompt: 'A function builds a `String` locally and tries to return a `&str` pointing into it. What does Rust say?',
      options: [
        ['No — the local `String` is dropped, so the reference would dangle.', true],
        ['Yes — `&str` is always `\'static`.', false],
        ['Yes, if you add `mut`.', false],
        ['No — `&str` cannot point into a `String`.', false]
      ],
      why: 'The returned reference would outlive its owner. The fix is to return the owned `String` (the caller can borrow it) or to return a `&\'static str` only when the data truly lives for the whole program. Lifetimes cannot extend a local’s life.',
      error: 'error[E0515]: cannot return reference to local variable',
      success: 'Owner dies at return; the borrow cannot escape.'
    },
    {
      id: 'boss4', kind: 'how', title: 'The iterator trap',
      prompt: 'Why does the compiler reject the `push`?',
      code: `
let mut v = vec![1, 2, 3];
for x in &v {
    if *x == 2 { v.push(4); }
}`,
      options: [
        ['The `for` loop holds a shared borrow of `v`; pushing needs a mutable borrow.', true],
        ['`v` is not declared mutable.', false],
        ['`x` is a reference, so it cannot be compared.', false],
        ['`Vec` cannot grow inside a loop.', false]
      ],
      why: '`for x in &v` borrows `v` immutably for the whole loop. `v.push(4)` needs `&mut v`. If it were allowed, the push could reallocate the buffer and leave the iterator pointing at freed memory. This is iterator invalidation caught at compile time.',
      error: `error[E0502]: cannot borrow \`v\` as mutable because it is also borrowed as immutable
  --> src/main.rs:3:22
   |
 2 | for x in &v {
   |          -- immutable borrow occurs here
 3 |     if *x == 2 { v.push(4); }
   |                  ^^^^^^^^^ mutable borrow occurs here`,
      success: 'The loop’s shared borrow forbids mutation. Collect first, then mutate.'
    },
    {
      id: 'boss5', kind: 'why', title: 'The deadlock guard',
      prompt: 'What is the problem here?',
      code: `
let m = Arc::new(Mutex::new(vec![1]));
let mut a = m.lock().unwrap();
let mut b = m.lock().unwrap();
a.push(2);`,
      options: [
        ['The first lock guard is still alive, so the second lock deadlocks.', true],
        ['`Arc` cannot contain a `Mutex`.', false],
        ['The vector must be cloned before locking.', false],
        ['Nothing — `Mutex` allows multiple guards.', false]
      ],
      why: '`lock()` returns a guard that releases the mutex when dropped. `a` is still in scope when `b` tries to lock, so the thread waits forever on itself. Drop the first guard (or wrap each lock in its own scope) before locking again. Rust prevents data races, but it cannot prevent deadlocks — that is still a design responsibility.',
      error: 'error: deadlock — the guard `a` is still holding the lock',
      success: 'One lock at a time. Drop the guard before re-locking.'
    },
    {
      id: 'boss6', kind: 'why', title: 'Clone vs Copy',
      prompt: 'What is the real difference between `Clone` and `Copy`?',
      options: [
        ['`Copy` is implicit bitwise duplication; `Clone` is an explicit method that may allocate.', true],
        ['`Clone` is for heap data; `Copy` is for stack data only.', false],
        ['`Copy` is faster because it runs a destructor.', false],
        ['They are the same trait with different names.', false]
      ],
      why: '`Copy` is a marker: assignment and passing by value duplicate the bits, and the original stays usable. It cannot be implemented for types with a `Drop` impl or owned heap data. `Clone` is an ordinary method (`.clone()`) that can do arbitrary work, including deep copies. `Copy` requires `Clone`.',
      error: 'error: `Copy` is implicit; `Clone` is explicit',
      success: 'Copy = implicit bits. Clone = explicit, possibly deep.'
    },
    {
      id: 'boss7', kind: 'why', title: 'The meaning of static',
      prompt: 'What does the `\'static` lifetime actually mean?',
      options: [
        ['The reference is valid for the entire program — not that the value is immortal or leaked.', true],
        ['The value is stored in a global variable.', false],
        ['The value is never dropped.', false],
        ['The reference is unsafe.', false]
      ],
      why: '`\'static` is the longest possible borrow: the referent lives for the whole program (string literals, for example). It says nothing about ownership or leaks. A `Box::leak` can produce a `&\'static mut T`, but the value still exists until the process ends. Prefer ordinary lifetimes unless you truly need program-long data.',
      error: 'error: `\'static` describes the borrow, not immortality',
      success: 'Program-long borrow. Owners still own.'
    },
    {
      id: 'boss8', kind: 'how', title: 'The match on Result',
      prompt: 'What does this program print?',
      code: `
fn parse(s: &str) -> Result<i32, String> {
    s.parse().map_err(|_| String::from("nope"))
}
match parse("42") {
    Ok(n) => println!("{}", n + 1),
    Err(e) => println!("{e}"),
}`,
      options: [
        ['`43`', true],
        ['`42`', false],
        ['`nope`', false],
        ['It fails to compile: `map_err` is not a method on `Result`.', false]
      ],
      why: '`"42".parse()` is `Ok(42)`. `map_err` leaves `Ok` untouched and only transforms the error, so `parse("42")` is `Ok(42)`. The `match` takes the `Ok(n)` arm with `n = 42`, prints `n + 1`, and the `Err` arm never runs. Had the input been `"x"`, `parse` would be `Err("nope")` and the second arm would print `nope`.',
      error: 'error: `map_err` only touches `Err` — `Ok(42)` stays `Ok(42)`',
      success: '`Ok(42)` → `Ok(n)` arm → `43`.'
    },
    {
      id: 'boss9', kind: 'why', title: 'The zero-cost claim',
      prompt: 'What does “zero-cost abstraction” actually mean in Rust?',
      options: [
        ['High-level constructs compile to code as efficient as what you would write by hand: you pay no runtime penalty for using them.', true],
        ['Abstractions add no compile time and never increase binary size.', false],
        ['All abstractions are guaranteed to be inlined by LLVM in every build.', false],
        ['There are no runtime checks anywhere in safe Rust.', false]
      ],
      why: 'The claim is about runtime overhead, not compile time or simplicity. Iterators, `Option`, generics, traits, and `for` loops compile down to the same machine code you would write with indices and branches. It is not a guarantee: `Box<dyn Trait>` and `Rc` have real costs; those costs are explicit in the type you chose. Closures and generics only have a compile-time/binary-size cost from monomorphisation.',
      error: 'error: zero-cost is about runtime — not compile time or a guarantee for every abstraction',
      success: 'You pay for what you use, and you can see the cost in the types.'
    },
    {
      id: 'boss10', kind: 'how', title: 'The borrow across the push',
      prompt: 'Does this program compile — and what does it print?',
      code: `
fn main() {
    let mut names = vec![String::from("hi")];
    let first = &names[0];
    names.push(String::from("pet"));
    println!("{first}");
}`,
      options: [
        ['No — `first` is still used later, so `push` cannot borrow `names` mutably.', true],
        ['Yes — it prints `hi`.', false],
        ['Yes — it prints `hi`, then `push` fails at runtime.', false],
        ['No — `names[0]` cannot be borrowed because `String` is not `Copy`.', false]
      ],
      why: '`first` is a shared borrow of `names` kept alive by the final `println!`. `names.push(..)` needs a mutable borrow of the same vector, so E0502. The fix is to end the shared borrow before pushing (use `println!` before `push`) or push first and take the reference after. If the vector held `Copy` values and you copied one out with `let first = names[0];`, there would be no borrow and it would compile.',
      error: 'error[E0502]: cannot borrow `names` as mutable because it is also borrowed as immutable',
      success: 'A live `&` blocks `&mut`. End the borrow before pushing.'
    }
  ]
};
  return BOSS;

});
