(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else {
    root.Ferrous = root.Ferrous || {};
    root.Ferrous.data = root.Ferrous.data || {};
    root.Ferrous.data.chapters = data;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
const Q = (id, kind, title, prompt, options, why, extra = {}) => ({ id, kind, title, prompt, options, why, ...extra });

return [
  {
    id: 'ownership', n: 1, icon: '=', name: 'The Stack Cell', tag: 'OWNERSHIP',
    accent: '#ff8f6b', glow: 'rgba(226,84,44,.16)',
    blurb: 'Every value has exactly one owner. Learn to follow the moves, the drops, and the copies.',
    questions: [
      {
        id: 'own1', kind: 'how', title: 'The moved string',
        prompt: 'This snippet refuses to compile. Which line does the compiler blame?',
        code: `
let s = String::from("ferris");
let t = s;
println!("{s}");`,
        options: [
          ['`let t = s;` — the assignment itself', false],
          ['`println!("{s}");` — use after move', true],
          ['`String::from("ferris")` — the allocation', false],
          ['It compiles — `String` is `Copy`', false]
        ],
        why: 'Assigning `s` to `t` **moves** the `String`: the heap buffer now belongs to `t`, and `s` is left invalid. The compiler rejects any later use of `s`. If you need both, ask for an explicit `s.clone()`.',
        error: `error[E0382]: borrow of moved value: \`s\`
  --> src/main.rs:3:12
   |
 2 | let t = s;
   |         - value moved here
 3 | println!("{s}");
   |            ^ value borrowed here after move`,
        success: '`s` moved into `t`; line 3 uses a value that no longer exists.'
      },
      {
        id: 'own2', kind: 'how', title: 'The missing clone',
        prompt: 'Fill the blank so both strings can be printed.',
        code: `
let s = String::from("crab");
let t = s.____();
println!("{s} and {t}");`,
        options: [
          ['`clone`', true],
          ['`copy`', false],
          ['`borrow`', false],
          ['`move`', false]
        ],
        why: '`clone()` performs an explicit deep copy of the heap data, so `s` and `t` own separate buffers. `String` does not implement `Copy` — implicit duplication of heap data would be too easy to do by accident.',
        error: 'error[E0599]: no method named `copy` found for struct `String`',
        success: '`s.clone()` duplicates the heap buffer. Two owners, two buffers, no double free.'
      },
      {
        id: 'own3', kind: 'how', title: 'Copy or not',
        prompt: 'Which type is `Copy` — meaning assignment duplicates it implicitly instead of moving it?',
        options: [
          ['`String`', false],
          ['`Vec<u8>`', false],
          ['`(i32, bool)`', true],
          ['`Box<str>`', false]
        ],
        why: 'A type can be `Copy` when all of its fields are `Copy`. Integers and `bool` are, so the tuple is. `String`, `Vec` and `Box` own heap memory, so they move instead. Copy types are cheap, fixed-size values.',
        error: 'error[E0204]: the trait `Copy` cannot be implemented for this type',
        success: 'Integers and bools are `Copy`. The tuple inherits it.'
      },
      {
        id: 'own4', kind: 'why', title: 'Why move at all?',
        prompt: 'Why does Rust move a `String` on assignment instead of quietly copying it?',
        options: [
          ['A deep copy would be slow, and two owners of one buffer could free it twice.', true],
          ['Strings are immutable, so copying them is pointless.', false],
          ['The garbage collector needs a single root.', false],
          ['Rust does not allow heap data to be copied.', false]
        ],
        why: 'A move is cheap: it copies the pointer, length and capacity, then invalidates the source. Rust refuses to hide a potentially expensive allocation behind an innocent-looking `=`, and it makes double frees impossible. Need a real copy? Say `clone()`.',
        error: 'error: hidden heap copy rejected — use an explicit `.clone()`',
        success: 'Moves are cheap and safe. Copies are explicit.'
      },
      {
        id: 'own5', kind: 'why', title: 'The one-owner rule',
        prompt: 'What does “every value has exactly one owner” actually buy you?',
        options: [
          ['Deterministic cleanup: when the owner dies, the value is freed — no GC, no double free.', true],
          ['Values can never be shared between functions.', false],
          ['Programs are forced to be single-threaded.', false],
          ['You never need to write destructors.', false]
        ],
        why: 'Ownership gives the compiler a precise answer to “when do we free this?”. At the end of the owner’s scope, `drop` runs. Sharing is still allowed — through references, which the compiler checks. That is memory safety without a runtime garbage collector.',
        error: 'error: ownership is not a restriction; it is a schedule for `drop`',
        success: 'One owner → one drop → no GC, no leaks from aliasing.'
      },
      Q('own6', 'how', 'Out of scope', 'This snippet fails to compile. Which line does rustc point to?', [], 'The braces create a scope. `s` is owned by that inner scope and is dropped when the block ends, so line 6 refers to a value that no longer exists. The compiler error is E0425: cannot find value `s` in this scope — ownership ended with the scope.', {
        type: 'pick', answer: 6,
        code: `fn main() {
    {
        let s = String::from("inner");
        println!("{s}");
    }
    println!("{s}");
}`,
        error: 'error[E0425]: cannot find value `s` in this scope\n  --> src/main.rs:6:15\n   |\n 6 |     println!("{s}");\n   |               ^ not found in this scope',
        success: 'Scope ended at line 5; `s` was dropped there.'
      }),
      Q('own7', 'why', 'Why isn’t String Copy?', 'Why can `i32` be `Copy` while `String` cannot?', [
        ['`Copy` duplicates bits implicitly and cannot own heap memory; `String` owns a buffer that would be freed twice, so its deep copy is explicit via `clone()`.', true],
        ['`String` is too large to fit in a register.', false],
        ['Rust only implements `Copy` for numbers.', false],
        ['`String` is mutable, and mutable types are never `Copy`.', false]
      ], 'A `Copy` assignment is just a bitwise duplicate with no destructor run on the source. If `String` were `Copy`, two owners would point at one allocation and both would free it. `Clone` is explicit precisely because copying a heap buffer is a real operation. Types made only of `Copy` fields — like `(i32, bool)` or `&T` — can be `Copy` too.', {
        error: 'error[E0204]: the trait `Copy` cannot be implemented for this type',
        success: 'Copy = implicit bits, no heap. Clone = explicit, may allocate.'
      })
    ]
  },
  {
    id: 'borrowing', n: 2, icon: '&', name: 'The Reference Tavern', tag: 'BORROWING',
    accent: '#7cc4ff', glow: 'rgba(124,196,255,.13)',
    blurb: 'Many readers, or one writer. Never both. The tavern’s only rule is older than the crab.',
    questions: [
      {
        id: 'bor1', kind: 'how', title: 'Many readers or one writer',
        prompt: 'What does the compiler do with this?',
        code: `
let mut v = vec![1, 2, 3];
let a = &v;
let b = &mut v;
println!("{a} {b}");`,
        options: [
          ['Rejects `&mut v` while `a` is still alive.', true],
          ['Compiles — `a` is only read.', false],
          ['Rejects `let a = &v;` because `v` is mutable.', false],
          ['Compiles, then panics at runtime.', false]
        ],
        why: 'The shared borrow `a` is still used at the `println!`, so it is alive when `b` asks for mutable access. Rust’s rule: any number of shared references (`&T`) **or** exactly one mutable reference (`&mut T`) — never both at once. This is what prevents data races and iterator invalidation before they happen.',
        error: `error[E0502]: cannot borrow \`v\` as mutable because it is also borrowed as immutable
  --> src/main.rs:4:13
   |
 3 | let a = &v;
   |         -- immutable borrow occurs here
 4 | let b = &mut v;
   |             ^^^^^^ mutable borrow occurs here
 5 | println!("{a} {b}");
   |            - immutable borrow later used here`,
        success: 'Shared borrow `a` is still alive. `&mut v` must wait.'
      },
      {
        id: 'bor2', kind: 'how', title: 'The borrow ends early',
        prompt: 'Does this compile?',
        code: `
let mut v = vec![1];
let a = &v;
println!("{a}");
let b = &mut v;
b.push(2);`,
        options: [
          ['Yes — `a`’s last use is before `b`, so the borrow ends.', true],
          ['No — you can never take `&mut` after `&`.', false],
          ['No — `v` must be immutable to be borrowed.', false],
          ['Yes, but it panics when `b.push` runs.', false]
        ],
        why: 'Borrows end at their **last use**, not at the end of the enclosing block. This is non-lexical lifetimes (NLL). Since `a` is never used after line 3, the shared borrow is over and `&mut v` is free to take over.',
        error: 'error[E0502]: cannot borrow `v` as mutable because it is also borrowed as immutable',
        success: 'NLL: the borrow ended at its last use. Mutation is legal now.'
      },
      {
        id: 'bor3', kind: 'how', title: 'Accept both strings',
        prompt: 'Which parameter type lets callers pass both `&String` and `&str`?',
        code: `
fn shout(s: ____) {
    println!("{}!", s.to_uppercase());
}`,
        options: [
          ['`&str`', true],
          ['`String`', false],
          ['`&String`', false],
          ['`str`', false]
        ],
        why: '`&str` is the borrowed string slice. A `&String` coerces to `&str` via deref coercion, and a string literal is already `&str`. Taking `&str` is the idiomatic, flexible choice — it borrows instead of consuming.',
        error: 'error[E0277]: the trait bound `str: Sized` is not satisfied',
        success: '`&str` accepts `&String`, `&str` and literals. Borrow, don’t consume.'
      },
      {
        id: 'bor4', kind: 'why', title: 'Why forbid aliasing + mutation?',
        prompt: 'Why does Rust forbid a mutable reference while shared references exist?',
        options: [
          ['Aliasing plus mutation causes data races and iterator invalidation; Rust makes that a compile error.', true],
          ['Mutable references are slower, so Rust limits them.', false],
          ['The compiler cannot represent two pointers to one value.', false],
          ['Because `Vec` is not thread-safe.', false]
        ],
        why: 'If two places can see a value while one changes it, assumptions break: a `Vec` can reallocate under an iterator, a counter can lose updates, threads can race. The “many readers or one writer” rule turns an entire class of runtime bugs into a compile-time error — for free, with no runtime check.',
        error: 'error[E0502]: aliasing and mutation cannot coexist',
        success: 'No aliasing + mutation → no data races, no dangling iterators.'
      },
      {
        id: 'bor5', kind: 'why', title: 'What is a reference?',
        prompt: 'In Rust, what is `&T` really?',
        options: [
          ['A non-owning pointer that the compiler proves is valid for its lifetime.', true],
          ['A copy of the value.', false],
          ['A garbage-collected handle.', false],
          ['An alias that takes ownership of the value.', false]
        ],
        why: 'A reference borrows; it never owns. It is a pointer plus a compile-time promise: “this points at a live value, and no one mutates it while I use it.” Because the promise is checked statically, there is no runtime borrow counter and no GC.',
        error: 'error: a reference borrows; it does not own',
        success: 'A reference is a checked, non-owning pointer.'
      },
      Q('bor6', 'how', 'The flexible parameter', 'Which parameter type lets `total` accept a `Vec<i32>`, an array, and a slice?', [
        ['`fn total(xs: &[i32]) -> i32`', true],
        ['`fn total(xs: &Vec<i32>) -> i32`', false],
        ['`fn total(xs: Vec<i32>) -> i32`', false],
        ['`fn total(xs: [i32]) -> i32`', false]
      ], '`&[i32]` is a slice: a borrowed view of a contiguous run of `i32`. A `&Vec<i32>` coerces to `&[i32]`, an array `[i32; N]` coerces too, and a slice passes directly. `&Vec<i32>` ties you to one container, and `Vec<i32>` would consume ownership. Prefer the narrowest borrow that does the job — the same reason `&str` beats `&String` in parameters.', {
        error: 'error[E0308]: mismatched types — expected `&Vec<i32>`, found `&[i32; 3]`',
        success: 'Borrow a slice `&[T]`: it accepts Vec, arrays and slices.'
      }),
      Q('bor7', 'why', 'Why does &String become &str?', 'Why can you pass a `&String` to a function that expects `&str`?', [
        ['Deref coercion: `String` implements `Deref<Target = str>`, so `&String` can be coerced to `&str` automatically.', true],
        ['`String` and `&str` are two names for the same type.', false],
        ['The compiler silently clones the string contents.', false],
        ['It only works inside `unsafe` code.', false]
      ], '`String` is a growable, owned buffer; `str` is the unsized text it points to. `String: Deref<Target = str>` lets method calls and coercions walk from `&String` to `&str` (and `&Vec<T>` to `&[T]`). That is why APIs take `&str` and `&[T]`: callers can pass owned containers or plain slices without cloning.', {
        error: 'error[E0308]: expected `&str`, found `&String` — deref coercion should have applied',
        success: 'Deref coercion: `&String` → `&str`, `&Vec<T>` → `&[T]`.'
      })
    ]
  },
  {
    id: 'mutability', n: 3, icon: 'mut', name: 'The Forge', tag: 'MUTABILITY & STRUCTS',
    accent: '#ffc857', glow: 'rgba(255,200,87,.12)',
    blurb: '`mut` is a promise, not a suggestion. Forge structs that change only when you mean it.',
    questions: [
      {
        id: 'mut1', kind: 'how', title: 'The immutable crab',
        prompt: 'Why won’t this compile?',
        code: `
struct Crab { name: String, claws: u8 }

let c = Crab { name: "Ferris".into(), claws: 2 };
c.claws = 3;`,
        options: [
          ['`c` must be declared with `let mut c`.', true],
          ['`claws` must be declared `mut` inside the struct.', false],
          ['You need `#[derive(Mut)]` on the struct.', false],
          ['`claws` must be a `String`.', false]
        ],
        why: 'Mutability in Rust is a property of the **binding**, not the field. `let c` promises not to mutate the value; `let mut c` grants permission. There is no per-field `mut` keyword in a struct definition.',
        error: `error[E0596]: cannot borrow \`c\` as mutable, as it is not declared as mutable
  --> src/main.rs:4:1
   |
 3 | let c = Crab { name: "Ferris".into(), claws: 2 };
   |     - help: consider changing this to be mutable: \`mut c\`
 4 | c.claws = 3;
   | ^^^^^^^ cannot borrow as mutable`,
        success: '`let mut c` unlocks mutation of the whole value.'
      },
      {
        id: 'mut2', kind: 'how', title: 'The right receiver',
        prompt: 'Which method signature lets `crab.grow()` mutate the crab?',
        options: [
          ['`fn grow(&mut self)`', true],
          ['`fn grow(&self)`', false],
          ['`fn grow(self)`', false],
          ['`fn grow(mut self)`', false]
        ],
        why: '`&mut self` borrows the value mutably for the call, so fields can change and the caller keeps ownership. `&self` is read-only. `self` (or `mut self`) takes ownership — the crab is moved into the method and dropped at the end.',
        error: 'error[E0596]: cannot borrow `*self` as mutable, as it is behind a `&` reference',
        success: '`&mut self` = temporary exclusive access; the caller keeps the crab.'
      },
      {
        id: 'mut3', kind: 'how', title: 'Derive the clone',
        prompt: 'Which derive makes `.clone()` available?',
        code: `
#[derive(____)]
struct Point { x: i32, y: i32 }

let p = Point { x: 1, y: 2 };
let q = p.clone();`,
        options: [
          ['`Clone`', true],
          ['`Copy`', false],
          ['`Debug`', false],
          ['`Default`', false]
        ],
        why: '`Clone` generates the `clone()` method. `Copy` is a marker for implicit bitwise duplication and does not provide `clone()` by itself (though `Copy` requires `Clone`). `Debug` only enables `{:?}` printing.',
        error: 'error[E0599]: no method named `clone` found for struct `Point`',
        success: '`#[derive(Clone)]` writes the `clone()` impl for you.'
      },
      {
        id: 'mut4', kind: 'why', title: 'Why `let mut`?',
        prompt: 'Why does Rust mark mutability on the binding (`let mut x`) rather than on the type (`mut i32`)?',
        options: [
          ['The same type can be owned immutably in one place and mutably in another; `&mut T` is the type-level borrow.', true],
          ['It saves memory by storing mutability in one bit.', false],
          ['It lets immutable values change when needed.', false],
          ['Because Rust types are always immutable.', false]
        ],
        why: 'Ownership and access are separate ideas. A `String` is the same type whether you own it immutably (`let s`), own it mutably (`let mut s`), or lend exclusive access (`&mut String`). Putting `mut` on the binding keeps types simple and makes the permission local and visible.',
        error: 'error: mutability is a permission, not a type',
        success: '`mut` is local permission; `&mut T` is a type-level exclusive borrow.'
      },
      {
        id: 'mut5', kind: 'why', title: 'Why does `self` consume?',
        prompt: 'A method taking `self` by value consumes the struct. Why is that useful?',
        options: [
          ['It enables builder chains and conversions that transform the value into something new.', true],
          ['It makes every method faster.', false],
          ['It prevents the struct from being cloned.', false],
          ['It is required for all methods.', false]
        ],
        why: 'Taking `self` says “I own this now.” The method can mutate it, return it transformed, or drop it — the caller cannot use the old value afterwards. That is exactly right for builders (`fn with_x(mut self, x: i32) -> Self`) and conversions (`into_*`). Use `&self` or `&mut self` when the caller should keep the value.',
        error: 'error: use of moved value — and that is the point',
        success: '`self` = ownership transfer; great for builders and `into_*`.'
      },
      Q('mut6', 'how', 'Two writers, no deal', 'What does the compiler say about this snippet?', [
        ['Rejected: `x` cannot be borrowed as mutable more than once at the same time.', true],
        ['Compiles, and `x` ends up as 3.', false],
        ['Compiles, then panics at `*b += 1`.', false],
        ['Rejected: `x` is not declared mutable.', false]
      ], '`a` and `b` are both live when they are used, so the second `&mut x` overlaps the first. Error E0499: only one mutable borrow at a time. Finish with `a` first, or put the first borrow in its own scope, and the second becomes legal. This is the same aliasing rule as the shared-vs-mutable rule, just with two writers.', {
        code: `let mut x = 1;
let a = &mut x;
let b = &mut x;
*a += 1;
*b += 1;`,
        error: 'error[E0499]: cannot borrow `x` as mutable more than once at a time\n  --> src/main.rs:3:13\n   |\n 2 | let a = &mut x;\n   |         - first mutable borrow occurs here\n 3 | let b = &mut x;\n   |             ^ second mutable borrow occurs here\n 4 | *a += 1;\n   | ------ first borrow later used here',
        success: 'One writer at a time — reuse `a` or end its borrow first.'
      })
    ]
  },
  {
    id: 'enums', n: 4, icon: '=>', name: 'The Matchmaker’s Hall', tag: 'ENUMS & PATTERN MATCHING',
    accent: '#ff8fb3', glow: 'rgba(255,143,179,.12)',
    blurb: 'A value is one of several shapes. Pattern matching takes it apart — and the compiler checks you handled every case.',
    questions: [
      Q('enums1', 'how', 'The non-exhaustive match', 'rustc reports E0004: non-exhaustive patterns. Which line does the error point to?', [], 'A `match` must cover every variant of the enum. This one handles `Red` and `Green` but forgets `Yellow`, and there is no `_` catch-all. The compiler underlines the `match light` expression and names the missing variant. Add `Light::Yellow => "wait"` — or `_ => "unknown"` if you deliberately want a fallback.', {
        type: 'pick', answer: 4,
        code: `enum Light { Red, Yellow, Green }

fn action(light: Light) -> &'static str {
    match light {
        Light::Red => "stop",
        Light::Green => "go",
    }
}`,
        error: 'error[E0004]: non-exhaustive patterns: `Light::Yellow` not covered\n  --> src/main.rs:4:11\n   |\n 4 |     match light {\n   |           ^^^^^ pattern `Light::Yellow` not covered',
        success: 'The match on line 4 missed `Light::Yellow`.'
      }),
      Q('enums2', 'how', 'The Option match', 'What does this program print?', [
        ['`nothing`', true],
        ['`value 0`', false],
        ['It fails to compile: `None` has no `n`.', false],
        ['Nothing — the match is skipped.', false]
      ], '`Option<T>` is an enum with two variants: `Some(T)` and `None`. `maybe` is `None`, so only the `None` arm runs. Each arm may bind different data — `n` exists only inside the `Some` arm. That is how Rust makes “maybe absent” explicit in the type instead of a hidden null pointer.', {
        code: `let maybe: Option<i32> = None;
match maybe {
    Some(n) => println!("value {n}"),
    None => println!("nothing"),
}`,
        error: 'error: the `Some` arm does not run — `maybe` is `None`',
        success: '`None` selects the `None` arm. Absence is a value, not a crash.'
      }),
      Q('enums3', 'how', 'Ranges and wildcards', 'What is the value of `label`?', [
        ['`"many"`', true],
        ['`"few"`', false],
        ['`"one"`', false],
        ['Compile error: `7` is not covered.', false]
      ], 'Match arms are tried top to bottom. `2..=5` is an inclusive range pattern, so 7 skips it and lands on `_`, the wildcard that matches anything. Because `_` is present, the match is exhaustive. Remove `_` and rustc reports E0004 until every `i32` is covered — which is why wildcards are common on integers.', {
        code: `let n = 7;
let label = match n {
    1 => "one",
    2..=5 => "few",
    _ => "many",
};`,
        error: 'error: `7` falls through to the wildcard arm',
        success: 'Top to bottom; `2..=5` is inclusive; `_` catches the rest.'
      }),
      Q('enums4', 'how', 'Build the match', 'Click the lines in order so the program compiles and prints 42.', [], 'First bind `Some(41)` to `value`, then evaluate a `match` expression: `Some(n)` binds 41 and produces `n + 1 = 42`, while `None` would produce 0. Close the match with `};`, then print `answer`. A match is an expression, so its arms must all have the same type — here `i32`.', {
        type: 'order',
        lines: [
          'let value: Option<i32> = Some(41);',
          'let answer = match value {',
          '    Some(n) => n + 1,',
          '    None => 0,',
          '};',
          'println!("{answer}");'
        ],
        error: 'error: the lines are out of order — a value must be bound before it is matched',
        success: '`match` is an expression; both arms produce `i32`.'
      }),
      Q('enums5', 'how', 'Struct-like variants', 'What does this program print?', [
        ['`6`', true],
        ['`2 3`', false],
        ['Compile error: `if let` cannot destructure a struct variant.', false],
        ['Nothing — the pattern never matches.', false]
      ], '`Shape::Rect { w, h }` is a struct-like enum variant. `if let` runs its body only when the pattern matches, binding `w` and `h` by value (they are `f64`, which is `Copy`). Unlike `match`, `if let` may be non-exhaustive — it is the tool for “I only care about this one case.” For two or more cases, use `match`.', {
        code: `enum Shape {
    Circle(f64),
    Rect { w: f64, h: f64 },
}
let s = Shape::Rect { w: 2.0, h: 3.0 };
if let Shape::Rect { w, h } = s {
    println!("{}", w * h);
}`,
        error: 'error: `Shape::Rect` matches — the body runs with w = 2.0, h = 3.0',
        success: '`if let` destructures one matching case; struct variants use field names.'
      }),
      Q('enums6', 'why', 'Why no null?', 'Why does Rust use `Option<T>` instead of a nullable reference?', [
        ['The type system tracks absence: an `Option<T>` must be handled before the inner value can be used.', true],
        ['Rust has no null because it uses a garbage collector instead.', false],
        ['Null is possible in Rust, but only in `unsafe` code.', false],
        ['`Option<T>` is slower because it boxes every value.', false]
      ], 'Tony Hoare called null his billion-dollar mistake: a null pointer silently satisfies every reference type, and dereferencing it crashes or corrupts. Rust has no nullable references. Absence is an enum — `Option<T> = Some(T) | None` — so `match`, `if let`, `?`, or combinators must handle it. For references and `NonZero*`, the compiler even packs the `None` case into the unused zero niche, so `Option<&T>` costs exactly as much as `&T`.', {
        error: 'error: null is not a member of this type — wrap it in `Option<T>`',
        success: 'No null. Absence is an enum the compiler forces you to handle.'
      }),
      Q('enums7', 'why', 'Why exhaustive?', 'What practical advantage does an exhaustive `match` give you?', [
        ['When a new enum variant is added, every `match` that forgot it becomes a compile error.', true],
        ['It makes `match` run in constant time.', false],
        ['It removes the need for `if` statements.', false],
        ['It prevents the enum from being copied.', false]
      ], 'Exhaustiveness turns “did we handle every case?” into a compile-time checklist. Add a `Payment::Refund` variant and every match across the codebase that lacks an arm refuses to build — no silently skipped branch in production. This is also why wildcard `_` should be used carefully on enums you do not own: it silences the warning today and hides the missing case when the enum grows tomorrow.', {
        error: 'error[E0004]: non-exhaustive patterns — a new variant was added',
        success: 'Exhaustive matching makes enum evolution a compiler-checked checklist.'
      })
    ]
  },
  {
    id: 'lifetimes', n: 5, icon: "'a", name: 'The Lifetime Caverns', tag: 'LIFETIMES',
    accent: '#c79bff', glow: 'rgba(199,155,255,.12)',
    blurb: 'A reference may never outlive its data. The caverns only look dark until you draw the arrows.',
    questions: [
      {
        id: 'life1', kind: 'how', title: 'The missing lifetime',
        prompt: 'The compiler cannot tell which input the returned reference comes from. Which signature fixes it?',
        code: `
fn longest(x: &str, y: &str) -> &str {
    if x.len() > y.len() { x } else { y }
}`,
        options: [
          ["`fn longest<'a>(x: &'a str, y: &'a str) -> &'a str`", true],
          ["`fn longest(x: &str, y: &str) -> &'static str`", false],
          ['`fn longest(x: &str, y: &str) -> String`', false],
          ["`fn longest(x: &'a str, y: &'a str) -> &'a str`", false]
        ],
        why: 'The returned reference could come from `x` or `y`, so the compiler needs a name for “the shorter of the two input lifetimes.” `<\'a>` declares it; `&\'a str` on both inputs and the output ties them together. The `\'static` version compiles but rejects any non-static caller — too strict.',
        error: `error[E0106]: missing lifetime specifier
  --> src/main.rs:1:34
   |
 1 | fn longest(x: &str, y: &str) -> &str {
   |                                  ^ expected named lifetime parameter`,
        success: "`<'a>` names the relationship: output lives as long as the shorter input."
      },
      {
        id: 'life2', kind: 'how', title: 'The dangling return',
        prompt: 'What happens?',
        code: `
fn make() -> &String {
    let s = String::from("crab");
    &s
}`,
        options: [
          ['It fails: `s` is dropped at the end of the function, so the reference would dangle.', true],
          ['It compiles and returns an empty string.', false],
          ['It compiles but leaks the string.', false],
          ['It fails because `String` cannot be borrowed.', false]
        ],
        why: '`s` is a local owner; it is dropped when `make` returns. Returning `&s` would hand out a pointer to freed memory. Rust rejects this. Return an owned `String`, or a `&\'static str` if the data truly lives forever.',
        error: `error[E0515]: cannot return reference to local variable \`s\`
  --> src/main.rs:3:5
   |
 3 |     &s
   |     ^^ returns a reference to data owned by the current function`,
        success: 'No reference may outlive its owner. Return `String` instead.'
      },
      {
        id: 'life3', kind: 'how', title: 'The borrowed struct',
        prompt: 'What must be added for this struct to hold a borrowed `&str`?',
        code: `
struct Excerpt {
    text: &str,
}`,
        options: [
          ["A lifetime parameter: `struct Excerpt<'a> { text: &'a str }`", true],
          ['Nothing — references are always `\'static` in structs.', false],
          ['`#[derive(Copy)]` on the struct.', false],
          ['Change `&str` to `str`.', false]
        ],
        why: 'A struct that borrows must declare how long the borrow lives, because the struct itself can outlive the data. The lifetime parameter `<\'a>` is the struct’s way of saying “I am valid only while `text` is.” The caller then supplies a real lifetime at the use site.',
        error: `error[E0106]: missing lifetime specifier
  --> src/main.rs:2:12
   |
 2 |     text: &str,
   |            ^ expected named lifetime parameter`,
        success: "Borrowing structs declare their lifetime: `Excerpt<'a>`."
      },
      {
        id: 'life4', kind: 'why', title: 'Lifetimes don’t extend life',
        prompt: 'Do lifetime annotations change how long a value lives?',
        options: [
          ['No — they only describe relationships; the owner still controls when the value is dropped.', true],
          ['Yes — a longer lifetime keeps the value alive longer.', false],
          ['Yes — they free values earlier to save memory.', false],
          ['They only matter for multithreaded code.', false]
        ],
        why: 'Lifetimes are compile-time contracts, not runtime instructions. `\'a` does not allocate, extend, or free anything. The owner’s scope decides when `drop` runs. Annotations simply let the compiler verify that no reference is used after the owner is gone. They erase completely at runtime.',
        error: 'error: lifetimes are checked at compile time and cost nothing at runtime',
        success: 'Lifetimes describe; owners decide. Zero runtime cost.'
      },
      {
        id: 'life5', kind: 'why', title: 'Elision',
        prompt: 'Why does `fn first(s: &str) -> &str` compile without a named lifetime?',
        options: [
          ['With exactly one input reference, the output is assumed to have that same lifetime.', true],
          ['The compiler silently uses `\'static`.', false],
          ['It copies the string before returning.', false],
          ['It creates a global lifetime for every function.', false]
        ],
        why: 'Lifetime elision is a set of shorthand rules. Rule one: each elided input lifetime becomes its own parameter. Rule two: if there is exactly one input lifetime, it is assigned to all elided outputs. So `first` really means `fn first<\'a>(s: &\'a str) -> &\'a str`. Elision is convenience, not magic.',
        error: 'error: elision needs exactly one input lifetime to infer the output',
        success: 'One input reference → output inherits its lifetime. That’s elision.'
      },
      Q('life6', 'how', 'The elided first word', 'Does this function compile, and why?', [
        ['Yes — one input reference means the output is elided to the same lifetime as `s`.', true],
        ['No — the output reference needs an explicit lifetime.', false],
        ['No — the `""` literal lives for `\'static`, which conflicts with `s`.', false],
        ['Yes, but only if `s` is `&\'static str`.', false]
      ], 'Elision rule: each elided input lifetime becomes its own parameter, and if there is exactly one input lifetime it is assigned to all elided outputs. So the signature is really `fn first_word<\'a>(s: &\'a str) -> &\'a str`. `next()` returns a reference into `s`, and `""` (which is `\'static`) coerces to `\'a`. The function is tied to its input, not to the program length.', {
        code: `fn first_word(s: &str) -> &str {
    s.split_whitespace().next().unwrap_or("")
}`,
        error: 'error[E0106]: missing lifetime specifier — elision should apply here',
        success: 'One input lifetime → output inherits it. Elision fills in `\'a`.'
      })
    ]
  },
  {
    id: 'errors', n: 6, icon: '?', name: 'The Result Mines', tag: 'OPTION, RESULT & ?',
    accent: '#ff7b72', glow: 'rgba(255,123,114,.13)',
    blurb: 'Failure is a value, not a surprise. Mine `Result` and `Option` for truth — and let `?` carry the boring part.',
    questions: [
      Q('err1', 'how', 'The question mark', 'What does the `?` after `s.parse()` do when `s` is not a number?', [
        ['Returns `Err(ParseIntError)` from `double` early.', true],
        ['Panics and aborts the program.', false],
        ['Returns `0` and keeps going.', false],
        ['Retries the parse until it succeeds.', false]
      ], '`?` is the try operator. On `Ok(v)` it evaluates to `v`; on `Err(e)` it returns from the enclosing function with that error, converting it with `From` if needed. It only works in functions returning `Result` (or `Option`, for `Option` values). This is how fallible steps chain without nested `match` pyramids.', {
        code: `fn double(s: &str) -> Result<i32, std::num::ParseIntError> {
    let n: i32 = s.parse()?;
    Ok(n * 2)
}`,
        error: 'error: `?` returns early — it does not panic or invent a value',
        success: '`?` = unwrap `Ok`, or `return Err(..)` after `From` conversion.'
      }),
      Q('err2', 'how', 'The unwrap promise', 'The function compiles. What happens when this code runs?', [
        ['It panics: called `Option::unwrap()` on a `None` value.', true],
        ['`x` becomes `0`.', false],
        ['It fails to compile because `half` returns `Option`.', false],
        ['It prints `None`.', false]
      ], '`unwrap()` says “I promise this is `Some`/`Ok`; panic otherwise.” It is fine for prototypes and tests, or when a previous check proves it — not for input from users, files, or the network. Here `3 % 2 != 0`, so `half(3)` is `None` and the unwrap panics. Prefer `unwrap_or`, `unwrap_or_else`, `?`, `if let`, or `match`.', {
        code: `fn half(n: i32) -> Option<i32> {
    if n % 2 == 0 { Some(n / 2) } else { None }
}
let x = half(3).unwrap();`,
        error: 'thread \'main\' panicked at src/main.rs:4:21:\ncalled `Option::unwrap()` on a `None` value',
        success: '`unwrap()` is a promise. `None` breaks it at runtime.'
      }),
      Q('err3', 'how', 'Map over Option', 'Which method fills the blank so `first_plus_one` returns `None` for an empty slice and `Some(first + 1)` otherwise?', [
        ['`map`', true],
        ['`and_then`', false],
        ['`unwrap_or`', false],
        ['`ok_or`', false]
      ], '`v.first()` returns `Option<&i32>`. `map` applies the closure only to `Some` and passes `None` straight through. `and_then` is for closures that themselves return an `Option` (it avoids `Some(Some(x))`). `unwrap_or` collapses the `Option` to a plain value. Once you internalise `map`, `and_then`, `unwrap_or`, and `?`, most Option plumbing becomes one-liners.', {
        code: `fn first_plus_one(v: &[i32]) -> Option<i32> {
    v.first().____(|x| x + 1)
}`,
        error: 'error: `and_then` expects a closure returning `Option`, not `i32`',
        success: '`map` transforms `Some`; `None` stays `None`.'
      }),
      Q('err4', 'how', 'The failed conversion', 'This fails to compile. On which line does rustc place the `?` conversion error?', [], '`?` converts the error with `From`. `ParseIntError` does not implement `Into<String>`, so it cannot become the function’s `String` error type. Two common fixes: return `Result<(), Box<dyn std::error::Error>>` (which has a blanket `From<E>`), or define a custom error enum and implement `From<ParseIntError>` — often via `thiserror`’s `#[from]`.', {
        type: 'pick', answer: 2,
        code: `fn run() -> Result<(), String> {
    let n: i32 = "42".parse()?;
    println!("{n}");
    Ok(())
}`,
        error: 'error[E0277]: `?` couldn\'t convert the error to `String`\n  --> src/main.rs:2:24\n   |\n 2 |     let n: i32 = "42".parse()?;\n   |                        ^^^^^^^ the trait `From<ParseIntError>` is not implemented for `String`',
        success: '`?` needs `From<ParseIntError>` for the return error type.'
      }),
      Q('err5', 'how', 'The ? pipeline', 'Click the lines in order so the function compiles and adds two parsed numbers.', [], 'Return type first, then parse `a`, parse `b`, and return `Ok(x + y)`. Each `?` propagates a parse error early; if both succeed, the `Ok` arm produces the sum. Note that each `?` returns `Err(ParseIntError)` directly because the function’s error type is exactly `ParseIntError`.', {
        type: 'order',
        lines: [
          'fn sum_two(a: &str, b: &str) -> Result<i32, std::num::ParseIntError> {',
          '    let x: i32 = a.parse()?;',
          '    let y: i32 = b.parse()?;',
          '    Ok(x + y)',
          '}'
        ],
        error: 'error: lines out of order — `x` and `y` must be parsed before they are added',
        success: 'Both parses succeed → `Ok(x + y)`; either fails → early `Err`.'
      }),
      Q('err6', 'why', 'Why Result over exceptions?', 'What is the main advantage of `Result<T, E>` over exceptions?', [
        ['Failure is part of the return type: callers can see it, must handle it, and propagation is explicit via `?`.', true],
        ['Exceptions are always slower at runtime.', false],
        ['`Result` makes programs shorter in every case.', false],
        ['Rust programs can never panic.', false]
      ], 'In a language with exceptions, any function call can secretly throw; the type signature does not say so. Rust puts the error type in the signature. Callers know it can fail, match or `?` it, and the compiler checks handling. There is no hidden unwinding path and no cost when nothing fails. Panics still exist for bugs and unrecoverable states — `Result` is for failures a caller can reasonably handle.', {
        error: 'error: a hidden failure path is not in this function’s type',
        success: 'Errors in the type system: visible, composable, zero-cost on success.'
      }),
      Q('err7', 'why', 'Option or Result?', 'When should a function return `Option<T>` rather than `Result<T, E>`?', [
        ['`Option` when a value may simply be absent (lookup, find); `Result` when an operation can fail and the caller needs to know why.', true],
        ['`Option` for recoverable errors; `Result` for nullable values.', false],
        ['`Result` can hold only one error type in the whole program, so use `Option` otherwise.', false],
        ['They are the same enum with different names.', false]
      ], '`Option<T>` is `Some(T) | None` — there is nothing to explain about the absence. `Result<T, E>` is `Ok(T) | Err(E)` — it carries a value describing what went wrong. A `HashMap::get` returns `Option` because a missing key is not an error. `File::open` returns `Result` because the caller may want to distinguish “not found” from “permission denied”. Both compose with `?` and combinators.', {
        error: 'error: absence and failure are different questions',
        success: 'Option = maybe missing. Result = may fail, with an error value.'
      })
    ]
  },
  {
    id: 'iterators', n: 7, icon: '»', name: 'The Iterator Loom', tag: 'COLLECTIONS & ITERATORS',
    accent: '#5fd7e5', glow: 'rgba(95,215,229,.11)',
    blurb: 'Strings, vectors, maps, and lazy chains. Learn to weave data into pipelines the compiler turns into tight loops.',
    questions: [
      Q('iter1', 'how', 'The lazy pipeline', 'What does this program print?', [
        ['`[2, 4, 6]`', true],
        ['`[1, 2, 3]`', false],
        ['`[1, 2, 3, 2, 4, 6]`', false],
        ['Compile error: `map` needs an owned Vec.', false]
      ], '`iter()` borrows each element as `&i32`; `map` is lazy and only describes the transformation. `collect()` drives the iterator and builds the `Vec<i32>` asked for by the type annotation. Arithmetic on `&i32` works because the standard library implements the operators for references. Without `collect` or another consumer, `map` would do nothing at all.', {
        code: `let v = vec![1, 2, 3];
let doubled: Vec<i32> = v.iter().map(|x| x * 2).collect();
println!("{doubled:?}");`,
        error: 'error: the type is `Vec<i32>` — collect materialises doubled values',
        success: '`iter` borrows → `map` transforms lazily → `collect` builds the Vec.'
      }),
      Q('iter2', 'how', 'Borrowed sum', 'Does this compile, and what does it print?', [
        ['Yes — it prints `6 [1, 2, 3]`; `iter()` borrows, so `v` stays usable.', true],
        ['No — `sum()` consumes the vector.', false],
        ['No — you must call `collect()` before `sum()`.', false],
        ['Yes — it prints `6` and then panics on `v`.', false]
      ], '`iter()` lends each element as `&i32`, and `Sum<&i32>` for `i32` adds the referenced values without taking ownership. The borrow ends after `sum()` (NLL) so `v` can be printed next. `into_iter()` would consume `v` — fine when you are done with it, and necessary when the elements are not `Copy` and you want owned values.', {
        code: `let v = vec![1, 2, 3];
let sum: i32 = v.iter().sum();
println!("{sum} {v:?}");`,
        error: 'error: `iter()` only borrows — the vector is still owned by `v`',
        success: '`iter()` lends elements; the collection stays alive.'
      }),
      Q('iter3', 'how', 'Filter then map', 'What does this program print?', [
        ['`[20, 40]`', true],
        ['`[2, 4]`', false],
        ['`[10, 20, 30, 40, 50]`', false],
        ['Compile error: `filter` receives `i32`, not `&i32`.', false]
      ], '`into_iter()` yields owned `i32` values. `filter` passes each element by reference (`&i32`) to the predicate, so `*x` reads the number; only even values survive. `map` then receives owned `i32` and multiplies by 10. Nothing runs until `collect()` asks for the result. Swap `filter` and `map` and the predicate types change — a useful thing to predict before compiling.', {
        code: `let v = vec![1, 2, 3, 4, 5];
let out: Vec<i32> = v.into_iter()
    .filter(|x| *x % 2 == 0)
    .map(|x| x * 10)
    .collect();
println!("{out:?}");`,
        error: 'error: `filter` preserves order — evens 2, 4 become 20, 40',
        success: 'into_iter → filter (even) → map (×10) → collect.'
      }),
      Q('iter4', 'how', 'The UTF-8 slice', 'This compiles but crashes at runtime. Which line panics?', [], 'Rust strings are UTF-8. `"héllo"` is bytes `h` (1), `é` (2 bytes: 1..3), `l`, `l`, `o` — `s.len()` is 6, while `s.chars().count()` is 5. Slicing `&s[0..2]` uses byte indices and lands inside `é`, so the runtime check panics. Use `s.chars()`, `char_indices()`, or slice on known boundaries like `&s[0..1]`.', {
        type: 'pick', answer: 2,
        code: `let s = String::from("héllo");
let head = &s[0..2];
println!("{head}");`,
        error: "thread 'main' panicked at src/main.rs:2:16:\nbyte index 2 is not a char boundary; it is inside 'é' (bytes 1..3) of `héllo`",
        success: 'String slicing is by bytes; byte 2 is inside the two-byte `é`.'
      }),
      Q('iter5', 'how', 'The entry API', 'What does this program print?', [
        ['`2`', true],
        ['`1`', false],
        ['`3`', false],
        ['Compile error: `counts["a"]` cannot be indexed.', false]
      ], '`HashMap::entry(word)` looks the key up once and returns an `Entry`. `or_insert(0)` inserts 0 if the key is absent and returns a mutable reference to the stored value in either case. Incrementing through that reference avoids two lookups and the classic get-then-insert borrow problem. `HashMap` has randomised iteration order and wants a `Hash + Eq` key.', {
        code: `use std::collections::HashMap;

let mut counts = HashMap::new();
for word in ["a", "b", "a"] {
    *counts.entry(word).or_insert(0) += 1;
}
println!("{}", counts["a"]);`,
        error: 'error: "a" appears twice — the entry API counts 2',
        success: 'entry + or_insert: one lookup, mutable reference, increment.'
      }),
      Q('iter6', 'why', 'Why lazy?', 'Why are Rust iterator adapters like `map` and `filter` lazy?', [
        ['They do no work until a consumer runs, and the whole chain compiles to one tight loop with no intermediate collections.', true],
        ['Lazy iterators are slower but safer.', false],
        ['So `map` can run on several threads automatically.', false],
        ['Because Rust has no `for` loops.', false]
      ], 'Adapters build a pipeline value; only a consumer (`collect`, `sum`, `for`, `next`) pulls elements through. That means `v.iter().map(f).filter(g)` neither allocates a second Vec nor walks the data twice — the optimizer inlines the whole chain into a loop like you would write by hand. It is the flagship example of a zero-cost abstraction. Because of that, infinite or huge streams work too: `(1..).map(..).take(5)` only computes five items.', {
        error: 'error: lazy adapters do nothing until a consumer pulls them',
        success: 'Lazy adapters + consumer = one fused loop, zero intermediate allocations.'
      }),
      Q('iter7', 'why', 'iter or into_iter?', 'What is the practical difference between `iter()` and `into_iter()`?', [
        ['`iter()` lends each element (`&T`); `into_iter()` takes ownership (`T`); `iter_mut()` lends `&mut T`.', true],
        ['`iter()` copies every element into a new Vec.', false],
        ['`into_iter()` only works on references.', false],
        ['There is no difference; they are aliases.', false]
      ], 'A `for x in collection` loop desugars to `into_iter()`, consuming the collection. Use `.iter()` when you want to keep the collection and read elements by reference, `.iter_mut()` to mutate them in place, and `.into_iter()` when you are done with the collection or want owned values (needed for non-`Copy` types like `String`). The compiler error when you get this wrong is a helpful “use of moved value” or a type mismatch `&T` vs `T`.', {
        error: 'error: expected `&T`, found `T` — check which iterator you called',
        success: 'iter = &T, iter_mut = &mut T, into_iter = T (consumes).'
      })
    ]
  },
  {
    id: 'iterators2', n: 8, icon: 'fold', name: 'The Deep Weave', tag: 'ITERATORS II · COMBINATORS',
    accent: '#58d6e6', glow: 'rgba(88,214,230,.11)',
    blurb: 'Fold it, flatten it, zip it, stop it early. The adapters that turn a loop into a single declarative line.',
    questions: [
      Q('deep1', 'how', 'The fold sum', 'What does this program print?', [
        ['`100`', true],
        ['`10`', false],
        ['`40`', false],
        ['It fails to compile: `fold` needs a `mut` accumulator.', false]
      ], '`fold(0, |acc, x| acc + x * 10)` starts with `acc = 0` and threads it through every item: 0+10, 10+20, 30+30, 60+40 → 100. `fold` is the general reducer behind `sum` and `product`; for a plain sum `(1..=4).sum()` is clearer, while `fold` can build any state — and `try_fold` is the variant that can short-circuit.', {
        code: `let total = (1..=4).fold(0, |acc, x| acc + x * 10);
println!("{total}");`,
        error: 'error: `fold` runs the closure once per item, carrying the accumulator forward',
        success: 'fold = explicit state machine. Here: 10 + 20 + 30 + 40 = 100.'
      }),
      Q('deep2', 'how', 'The flat map', 'What does this program print?', [
        ['`[1, 1, 2, 2, 3, 3]`', true],
        ['`[[1, 1], [2, 2], [3, 3]]`', false],
        ['`[1, 2, 3]`', false],
        ['It fails to compile: `flat_map` cannot return arrays.', false]
      ], '`flat_map` maps each item to anything implementing `IntoIterator`, then flattens one level. Each `x` becomes `[x, x]`, and the arrays are spliced into one stream: 1, 1, 2, 2, 3, 3. Use `map` when you want nested arrays; use `flat_map` for chains, option-like results (`filter_map` is map + flatten for `Option`), or combining several outputs per input.', {
        code: `let pairs: Vec<i32> = (1..=3).flat_map(|x| [x, x]).collect();
println!("{pairs:?}");`,
        error: 'error: `flat_map` flattens the inner iterators — no nested arrays survive',
        success: 'flat_map = map + flatten one level. `[x, x]` → two items.'
      }),
      Q('deep3', 'how', 'The filter map', 'What does this program print?', [
        ['`[1, 3]`', true],
        ['`[1, 0, 3]`', false],
        ['`[1, 2, 3]`', false],
        ['It fails to compile: `parse` returns `Result`, not an item.', false]
      ], '`parse()` returns `Result<i32, _>`; `.ok()` turns it into `Option<i32>` — `Some` for a valid number, `None` for a failure. `filter_map` keeps only the `Some` values (unwrapping them) and drops every `None`, so `"x"` silently disappears and the result is `[1, 3]`. It is the idiomatic “parse and ignore bad rows” adapter.', {
        code: `let good: Vec<i32> = ["1", "x", "3"].iter().filter_map(|s| s.parse().ok()).collect();
println!("{good:?}");`,
        error: 'error: `filter_map` keeps only `Some` values — "x" parses to `None` and is dropped',
        success: 'filter_map: closure returns `Option<T>`; `Some` kept, `None` skipped.'
      }),
      Q('deep4', 'how', 'Collecting Results', 'What does `sum_all(&["1", "2", "x"])` return?', [
        ['`Err(ParseIntError)` — collection stops at the first failed parse.', true],
        ['`Ok(3)` — the bad entry is skipped.', false],
        ['It panics on `"x"`.', false],
        ['It fails to compile: you cannot collect into a `Result`.', false]
      ], 'An iterator of `Result<i32, E>` can be collected straight into `Result<Vec<i32>, E>`. `collect` walks the items, returns `Err` immediately on the first failure, and wraps all values in `Ok` only if every item succeeded. Combined with `?`, this turns a whole batch of fallible parses into one line — no manual loop, no partial result.', {
        code: `fn sum_all(xs: &[&str]) -> Result<i32, std::num::ParseIntError> {
    let nums: Vec<i32> = xs.iter().map(|s| s.parse()).collect::<Result<_, _>>()?;
    Ok(nums.into_iter().sum())
}`,
        error: 'error: collect into Result short-circuits on the first `Err`',
        success: '`collect::<Result<Vec<_>, _>>()`: all Ok, or the first Err.'
      }),
      Q('deep5', 'how', 'The zip shortest', 'What does this program print?', [
        ['`[(1, "a"), (2, "b")]`', true],
        ['`[(1, "a"), (2, "b"), (3, "")]`', false],
        ['It panics because the iterators have different lengths.', false],
        ['It fails to compile: arrays have different lengths.', false]
      ], '`zip` pairs items from two iterators position by position and stops as soon as the shorter one runs out, so the third number is simply never yielded — no panic, no padding. That makes it safe for walking parallel data where one side may be shorter. `zip` produces tuples; `unzip` splits a collection of pairs back into two collections.', {
        code: `let z: Vec<_> = [1, 2, 3].iter().zip(["a", "b"]).collect();
println!("{z:?}");`,
        error: 'error: zip stops at the shorter side — the extra `3` is dropped',
        success: 'zip truncates to the shorter iterator; no panic.'
      }),
      Q('deep6', 'how', 'The take while', 'What does this program print?', [
        ['`[1, 2, 3, 4, 5]`', true],
        ['`[1, 2, 3, 4, 5, 6]`', false],
        ['`[1, 2, 3, 4]`', false],
        ['It never finishes: `(1..)` is infinite.', false]
      ], '`(1..)` is an infinite range, but `take_while` yields items while the predicate holds and stops at the first failure — it consumes the 6 (where 36 ≥ 30) and ends the chain, so `collect` finishes. `take_while(|x| x * x < 30)` keeps 1–5. Compare `filter`, which would skip 6 and keep testing forever on an infinite stream.', {
        code: `let v: Vec<i32> = (1..).take_while(|x| x * x < 30).collect();
println!("{v:?}");`,
        error: 'error: take_while stops at the first false: 6² = 36, so the output is 1..=5',
        success: 'take_while = stop at first failure; works on infinite iterators.'
      }),
      Q('deep7', 'how', 'The loud names', 'Put the pipeline in order so `loud_names(&["ferris", "crab", "ace"])` returns uppercase names longer than 3 characters.', [], 'Read the data flow top to bottom: call `names.iter()`, keep only names with more than three characters (`filter`), transform each survivor to uppercase (`map`), and `collect()` into the declared `Vec<String>`. Type inference flows backwards from the return type through `collect`, so no turbofish is needed. `filter` passes a reference to each item (a `&&&str` here), but method calls auto-deref, so `n.len()` and `n.to_uppercase()` just work.', {
        type: 'order',
        lines: [
          'fn loud_names(names: &[&str]) -> Vec<String> {',
          '    names',
          '        .iter()',
          '        .filter(|n| n.len() > 3)',
          '        .map(|n| n.to_uppercase())',
          '        .collect()',
          '}'
        ],
        error: 'error: the pipeline order is off — you must produce the adapter chain before collecting it',
        success: 'iter → filter → map → collect. Data flows top to bottom.'
      }),
      Q('deep8', 'how', 'The peekable parser', 'What does this program print?', [
        ['`ab`', true],
        ['`a1b2`', false],
        ['`12`', false],
        ['It loops forever.', false]
      ], '`peek()` lets you look at the next character without consuming it; `next()` advances. For each letter we push it and advance; for each digit we just advance, so there is no infinite loop. `Peekable` is the brush for “consume while the next thing looks like X” — parsing number bodies, operators, or lookahead-sensitive grammars — when you do not want to collect everything first.', {
        code: `let mut chars = "a1b2".chars().peekable();
let mut letters = String::new();
while let Some(&c) = chars.peek() {
    if c.is_alphabetic() {
        letters.push(c);
        chars.next();
    } else {
        chars.next();
    }
}
println!("{letters}");`,
        error: 'error: peek() looks without consuming — remember to call next() on every path',
        success: 'peek looks, next advances. Letters survive → "ab".'
      }),
      Q('deep9', 'why', 'Why is collect generic?', 'How can the same `collect()` call produce a `Vec<i32>`, a `String`, a `HashMap`, or a `Result<Vec<_>, _>`?', [
        ['`collect` is generic over `B: FromIterator<Self::Item>`; the target type chooses which implementation builds the result.', true],
        ['`collect` checks the iterator at runtime and guesses the container.', false],
        ['`String` and `Vec` are the same type underneath, so it reuses one impl.', false],
        ['It only works for `Vec`; the other types come from `From` conversions.', false]
      ], '`Iterator::collect<B: FromIterator<Self::Item>>(self) -> B` knows nothing about the container. Each collection implements `FromIterator`: `Vec`, `String` (from `char`s or `&str`s), `HashMap` (from tuples), `BTreeSet`, `VecDeque` — and `Result<Vec<T>, E>` has a short-circuiting impl that stops on `Err`. That is why type annotations (`let x: Vec<_> = ...collect()`, turbofish `.collect::<String>()`) are the control knob for what `collect` builds.', {
        error: 'error: type annotations cannot choose collect behavior at runtime',
        success: 'collect = generic `FromIterator`: the target type picks the impl.'
      }),
      Q('deep10', 'how', 'The reversed characters', 'What does this program print?', [
        ['`cba`', true],
        ['`abc`', false],
        ['`ab`', false],
        ['It fails to compile: `.rev()` needs a `Vec` first.', false]
      ], '`.rev()` is available because `Chars` implements `DoubleEndedIterator` — it can take items from both ends. The reversed iterator is collected straight into a `String` (which implements `FromIterator<char>`). Not every iterator is double-ended (`std::iter::from_fn`, for example, is not), so `.rev()` on those requires collecting into a `Vec` or using a different adapter first.', {
        code: `let rev: String = "abc".chars().rev().collect();
println!("{rev}");`,
        error: 'error: rev() requires DoubleEndedIterator; Chars implements it',
        success: 'Chars is double-ended; `.rev()` walks it backwards → "cba".'
      })
    ]
  },
  {
    id: 'iterators3', n: 9, icon: '↻', name: 'The Loom’s Edge', tag: 'ITERATORS III · CUSTOM & BORROWS',
    accent: '#4fb8d6', glow: 'rgba(79,184,214,.11)',
    blurb: 'Build your own iterators, feed `for` loops with `IntoIterator`, and learn which collections you may touch while one is still borrowed.',
    questions: [
      Q('edge1', 'how', 'The countdown iterator', 'What does this program print?', [
        ['`[3, 2, 1]`', true],
        ['`[1, 2, 3]`', false],
        ['`[3, 2, 1, 0]`', false],
        ['It fails to compile: `Iterator` needs a `len` method.', false]
      ], 'Implementing `Iterator` requires only one method — `next(&mut self) -> Option<Self::Item>` — plus the associated `type Item`. Here `next` returns `Some(v)` and decrements until the counter hits 0, then returns `None`, so `collect` stops after 3, 2, 1. Everything else on `Iterator` (`map`, `filter`, `take`, `collect`, `for` loops) comes for free from the default methods.', {
        code: `struct Countdown(u32);

impl Iterator for Countdown {
    type Item = u32;
    fn next(&mut self) -> Option<u32> {
        if self.0 == 0 { return None; }
        let v = self.0;
        self.0 -= 1;
        Some(v)
    }
}
let v: Vec<u32> = Countdown(3).collect();
println!("{v:?}");`,
        error: 'error: next() returns Some(v) then decrements, so the sequence is 3, 2, 1',
        success: 'One method (`next`) + `type Item` = every iterator adapter for free.'
      }),
      Q('edge2', 'how', 'Push while iterating', 'This fails to compile. Which line does rustc point to?', [], '`for x in &v` holds a shared borrow of `v` for the whole loop, because `x` points into the vector. `v.push(4)` needs a mutable borrow of the same vector, so the two overlap: E0502. Fix it by iterating over indices (`for i in 0..v.len()`), collecting additions into a second vector and `extend`ing afterwards, or using an in-place method like `retain` when you are filtering.', {
        type: 'pick', answer: 4,
        code: `let mut v = vec![1, 2, 3];
for x in &v {
    if *x == 2 {
        v.push(4);
    }
}`,
        error: 'error[E0502]: cannot borrow `v` as mutable because it is also borrowed as immutable\n  --> src/main.rs:4:9\n   |\n 2 | for x in &v {\n   |          --\n   |          |\n   |          immutable borrow occurs here\n   |          immutable borrow later used here\n 3 |     if *x == 2 {\n 4 |         v.push(4);\n   |         ^^^^^^^^^ mutable borrow occurs here\n 5 |     }\n 6 | }\n   | |_____- this for loop borrows `v` immutably, preventing mutation within its body\n   |\n   = help: consider using an index-based loop instead, or collecting modifications into a separate collection',
        success: '`for x in &v` keeps `v` borrowed; `push` needs `&mut v` → line 4.'
      }),
      Q('edge3', 'how', 'Retain evens', 'What does this program print?', [
        ['`[2, 4, 6]`', true],
        ['`[1, 3, 5]`', false],
        ['It fails to compile: you cannot mutate a vector while iterating it.', false],
        ['`[]`', false]
      ], '`Vec::retain` keeps exactly the elements for which the closure returns `true` (here the even numbers) and removes the rest in place — no new vector, no borrow conflict. The closure receives `&i32`, so `x % 2 == 0` works directly. For conditional mutation while filtering, `retain_mut` passes `&mut T`. Reaching for `retain`, `drain`, or `retain_mut` usually beats building a second vector by hand.', {
        code: `let mut v = vec![1, 2, 3, 4, 5, 6];
v.retain(|x| x % 2 == 0);
println!("{v:?}");`,
        error: 'error: retain keeps items where the closure returns true — evens survive',
        success: 'retain filters in place, with no borrow conflict and no reallocation.'
      }),
      Q('edge4', 'how', 'The drain', 'What does this program print?', [
        ['`[1, 4] [2, 3]`', true],
        ['`[2, 3] [1, 4]`', false],
        ['`[1, 2, 3, 4] [2, 3]`', false],
        ['`[] [1, 2, 3, 4]`', false]
      ], '`drain(1..3)` removes the elements at indices 1 and 2 from the vector and returns an iterator that yields them. Collecting that iterator empties the drained range from `v`, leaving `[1, 4]`, and puts `[2, 3]` into `tail`. The vector’s allocation is reused and the borrow ends when the drain iterator is consumed, which is why you can print `v` afterwards.', {
        code: `let mut v = vec![1, 2, 3, 4];
let tail: Vec<i32> = v.drain(1..3).collect();
println!("{v:?} {tail:?}");`,
        error: 'error: drain removes its range from the vector and yields those items',
        success: 'drain = remove range + iterate it, without reallocating.'
      }),
      Q('edge5', 'how', 'Iter mut in place', 'What does this program print?', [
        ['`[2, 4, 6]`', true],
        ['`[1, 2, 3]`', false],
        ['It fails to compile: `*x *= 2` needs `Copy`.', false],
        ['`[1, 4, 9]`', false]
      ], '`v.iter_mut()` yields `&mut i32` handles into the vector, so `*x *= 2` writes a new value in place with no allocation and no second borrow. The mutable borrow ends when the loop ends (NLL), so `println!("{v:?}")` is allowed again. Use `iter_mut()` when you want to mutate each element during a loop; use `for v in &mut vec` or `v.iter_mut().map(..)` for the same thing in chain form.', {
        code: `let mut v = vec![1, 2, 3];
for x in v.iter_mut() {
    *x *= 2;
}
println!("{v:?}");`,
        error: 'error: iter_mut() lends `&mut i32` handles — dereference to change the values',
        success: 'iter_mut: mutate in place, borrow ends with the loop → [2, 4, 6].'
      }),
      Q('edge6', 'how', 'Returning a borrowed iterator', 'This function fails to compile. Which line does rustc point to?', [], 'The returned iterator borrows `local`. A `vec!` created inside `evens` is dropped at the closing brace, so the borrow would outlive its owner — E0597. The compiler also notes the opaque `impl Iterator` type borrows `local` for `’static` here because no input lifetime exists to tie it to. Fixes: take the slice as a parameter and return `impl Iterator<Item = i32> + ’_`, or collect into an owned `Vec<i32>` and return that.', {
        type: 'pick', answer: 3,
        code: `fn evens() -> impl Iterator<Item = i32> {
    let local = vec![1, 2, 3, 4];
    local.iter().copied().filter(|x| x % 2 == 0)
}`,
        error: 'error[E0597]: `local` does not live long enough\n  --> src/main.rs:3:5\n   |\n 2 |     let local = vec![1, 2, 3, 4];\n   |         ----- binding `local` declared here\n 3 |     local.iter().copied().filter(|x| x % 2 == 0)\n   |     ^^^^^---------------------------------------\n   |     |\n   |     borrowed value does not live long enough\n   |     opaque type requires that `local` is borrowed for `\'static`\n 4 | }\n   | - `local` dropped here while still borrowed',
        success: 'The iterator borrows `local`, which dies at line 4 → line 3 is blamed.'
      }),
      Q('edge7', 'why', 'Why is Option an iterator?', 'What does `Option<T>`’s `IntoIterator` implementation let you do?', [
        ['Treat an optional value as a stream of zero or one item, so it composes with `for` loops, `.into_iter()`, `chain`, `flatten` and other adapters.', true],
        ['Index into a missing value safely without checking.', false],
        ['Convert `None` into `0` automatically.', false],
        ['Make `Option` implement `Copy` for every `T`.', false]
      ], '`Option<T>` implements `IntoIterator<Item = T>`: `Some(x)` yields one item, `None` yields nothing. That means `for x in opt` is legal, `[Some(1), None, Some(3)].into_iter().flatten()` produces `1, 3`, and `opt.into_iter().chain(rest)` adds an optional head to a stream. The same idea covers `Result<T, E>` (yields `Ok` value or nothing), and `&Option<T>` iterates over `&T`.', {
        error: 'error: Option is a collection of 0 or 1 items — flatten and chain make it useful',
        success: '`Option<T>: IntoIterator` → Some yields once, None yields nothing.'
      }),
      Q('edge8', 'how', 'The windows', 'What does this program print?', [
        ['`[3, 5, 7]`', true],
        ['`[3, 7]`', false],
        ['`[1, 2, 3, 4]`', false],
        ['It panics: `windows(2)` needs a vector, not an array.', false]
      ], '`slice::windows(n)` yields every overlapping sub-slice of length `n`: `[1,2]`, `[2,3]`, `[3,4]`. Summing each pair gives `[3, 5, 7]`. It works on arrays and slices because of the `[T]` impl, not on arbitrary iterators. `chunks(2)` gives non-overlapping pieces `[1,2]`, `[3,4]` instead, and `windows(0)` panics.', {
        code: `let w = [1, 2, 3, 4];
let sums: Vec<i32> = w.windows(2).map(|w| w[0] + w[1]).collect();
println!("{sums:?}");`,
        error: 'error: windows(2) yields overlapping pairs → 3, 5, 7',
        success: 'windows(n) = overlapping slices; chunks(n) = non-overlapping.'
      }),
      Q('edge9', 'how', 'Borrow the iterator', 'What does this program print?', [
        ['`[2, 4] Some(6)`', true],
        ['`[2, 4] Some(2)`', false],
        ['`[2, 4, 6, 8] None`', false],
        ['It fails to compile: `take(2)` moves `it`.', false]
      ], '`take(2)` consumes its receiver — calling `it.take(2)` directly would move `it` and make the later `it.next()` invalid. `by_ref()` borrows the iterator as `&mut I` (and `&mut I` implements `Iterator` whenever `I` does), so `take` consumes only the borrow. Two items are pulled and collected, the iterator itself is still alive, and the next call yields `Some(6)`. This is how you read part of a stream and keep going.', {
        code: `let mut it = (1..).map(|x| x * 2);
let first_two: Vec<i32> = it.by_ref().take(2).collect();
let third = it.next();
println!("{first_two:?} {third:?}");`,
        error: 'error: take consumes its receiver — by_ref() lets you keep using `it`',
        success: 'by_ref borrows instead of moving: take(2) then next() → Some(6).'
      }),
      Q('edge10', 'how', 'IntoIterator for your type', 'With this impl in place, what can callers now write?', [
        ['`for card in deck { … }` and `deck.into_iter()` — a `for` loop desugars to `IntoIterator::into_iter`.', true],
        ['`deck.iter()` with no further code.', false],
        ['`deck[0]` to index the deck.', false],
        ['`deck.len()` even though no `len` method was defined.', false]
      ], '`for x in expr` is sugar for calling `IntoIterator::into_iter(expr)` and looping on the resulting iterator. Implementing `IntoIterator` (with its `Item` and `IntoIter` associated types) makes your type work in every place that expects an iterable. This impl consumes the deck; if you also want `for card in &deck` to yield `&String`, add `impl<\'a> IntoIterator for &\'a Deck` as well — the standard collections do exactly that.', {
        code: `struct Deck(Vec<String>);
impl IntoIterator for Deck {
    type Item = String;
    type IntoIter = std::vec::IntoIter<String>;
    fn into_iter(self) -> Self::IntoIter { self.0.into_iter() }
}`,
        error: 'error: IntoIterator does not give you iter(), indexing or len for free',
        success: '`for` = IntoIterator::into_iter. Implement it for &Deck too for non-consuming loops.'
      })
    ]
  },
  {
    id: 'traits', n: 10, icon: 'T', name: 'The Hall of Mirrors', tag: 'GENERICS & TRAITS',
    accent: '#8bd5ca', glow: 'rgba(139,213,202,.11)',
    blurb: 'Write code once for many types. Traits are the contracts; generics are the mirrors that specialise at compile time.',
    questions: [
      Q('traits1', 'how', 'The comparison bound', 'Which trait bound fills the blank so `largest` compiles?', [
        ['`PartialOrd`', true],
        ['`Clone`', false],
        ['`Copy`', false],
        ['`Display`', false]
      ], '`item > max` compares two `&T` values, which needs `T: PartialOrd` (the trait for `<`, `>`, `<=`, `>=`). Adding a bound is a promise: “any type passed here must support this.” The body may only use what the bounds guarantee. `Ord` would also work for `>` but is stricter (total order); choose the weakest bound that does the job.', {
        code: `fn largest<T: ____>(list: &[T]) -> &T {
    let mut max = &list[0];
    for item in list {
        if item > max { max = item; }
    }
    max
}`,
        error: 'error[E0369]: binary operation `>` cannot be applied to type `&T`\nhelp: consider restricting type parameter `T` with trait `PartialOrd`',
        success: '`T: PartialOrd` gives `>` to every instantiation.'
      }),
      Q('traits2', 'how', 'The Display bound', 'Which bound lets `println!("{value}")` compile inside a generic function?', [
        ['`std::fmt::Display`', true],
        ['`std::fmt::Debug`', false],
        ['`Clone`', false],
        ['`Default`', false]
      ], '`{}` formats with `Display`; `{:?}` formats with `Debug`. `#[derive(Debug)]` gives you debug output cheaply, but it is not user-facing formatting. Implement `Display` by hand for your types when they appear in user output. The bound goes on the generic parameter because the function body must type-check for every possible `T`.', {
        code: `fn show<T: ____>(value: T) {
    println!("{value}");
}`,
        error: 'error[E0277]: `T` doesn\'t implement `std::fmt::Display`',
        success: '`{}` needs Display; `{:?}` needs Debug.'
      }),
      Q('traits3', 'how', 'impl Trait in argument position', 'What does `speaker: &impl Speak` mean in this function signature?', [
        ['It is generic over any type implementing `Speak`, specialised (monomorphised) for each concrete type.', true],
        ['It is a trait object using dynamic dispatch through a vtable.', false],
        ['It accepts only the literal type named `Speak`.', false],
        ['It additionally requires the type to be `Send`.', false]
      ], '`fn announce(speaker: &impl Speak)` is sugar for `fn announce<S: Speak>(speaker: &S)`. Each concrete caller type gets its own compiled copy with static dispatch — no vtable. `fn announce(speaker: &dyn Speak)` is the dynamic-dispatch version: one compiled function, a vtable at runtime, and the ability to mix types in one `Vec<Box<dyn Speak>>`.', {
        code: `fn announce(speaker: &impl Speak) {
    println!("{}", speaker.speak());
}`,
        error: 'error: `impl Trait` here is a generic parameter, not a vtable',
        success: 'Argument-position `impl Trait` = generic parameter + bound.'
      }),
      Q('traits4', 'how', 'The default method', 'Which statement about this trait is true?', [
        ['Implementors must provide `name`; `hello` has a default body and may be overridden.', true],
        ['Implementors must write both `name` and `hello`.', false],
        ['Implementors may omit both methods.', false],
        ['A default method cannot call a required method like `self.name()`.', false]
      ], 'A trait can provide default method bodies. Required methods have no body, so every implementor must supply them; default methods can call both required and other default methods. Override a default when a type can do better (e.g. `Iterator::count` has a default that loops, but some iterators provide a faster one). Trait methods can also return `Self` or take `self` by value, which affects object safety.', {
        code: `trait Greet {
    fn name(&self) -> &str;
    fn hello(&self) -> String {
        format!("hi {}", self.name())
    }
}`,
        error: 'error: `hello` has a default — only `name` is required',
        success: 'Required methods = no body; default methods = free implementation.'
      }),
      Q('traits5', 'how', 'Manual Display', 'What does this `impl` enable for `Point`?', [
        ['`println!("{p}")` — `{}` uses `Display`.', true],
        ['`println!("{p:?}")` — `{:?}` uses `Display`.', false],
        ['Pattern matching on `Point` fields.', false],
        ['Comparing two `Point` values with `==`.', false]
      ], '`Display` is the trait behind `{}`; `Debug` is behind `{:?}`. They are separate on purpose: `Debug` is for developers and can be derived, `Display` is user-facing and usually hand-written. `write!` returns `fmt::Result` (`Result<(), fmt::Error>`). And because of the orphan rule, you may implement `Display` for your own `Point`, but not for `Vec<T>` — at least one of trait or type must be local.', {
        code: `use std::fmt;

impl fmt::Display for Point {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "({}, {})", self.x, self.y)
    }
}`,
        error: 'error: `{}` uses Display, not Debug',
        success: '`Display` = user-facing `{}`; `Debug` = `{:?}`.'
      }),
      Q('traits6', 'how', 'Trait, then impl', 'Click the lines in order: define the trait first, then implement it for `Circle`.', [], 'A trait declares a capability (`area`); an `impl Trait for Type` block supplies it. Note `&self`: the method borrows the circle, so calling `c.area()` does not consume `c`. Inside the impl the method is written `fn area(&self) -> f64` exactly as declared, and `self.r` reads the field. With the trait in scope, `c.area()` resolves to this implementation.', {
        type: 'order',
        lines: [
          'trait Area { fn area(&self) -> f64; }',
          'impl Area for Circle {',
          '    fn area(&self) -> f64 {',
          '        3.14 * self.r * self.r',
          '    }',
          '}'
        ],
        error: 'error: the impl block must follow the trait definition here',
        success: 'Trait declares the contract; `impl Trait for Type` fulfils it.'
      }),
      Q('traits7', 'why', 'Why bounds?', 'Why must a generic function declare bounds like `T: Clone` instead of just calling `.clone()`?', [
        ['The compiler checks the generic body without knowing the concrete type, so every capability must be promised by a bound and checked at each call site.', true],
        ['Bounds make monomorphised code run faster.', false],
        ['All generic types implement `Clone` by default.', false],
        ['Bounds are only needed for primitive types.', false]
      ], 'When rustc type-checks `fn dup<T>(x: T) { x.clone() }`, it has no idea what `T` will be. Without a bound, `.clone()` is not known to exist. `T: Clone` is a contract: the body may use `clone()`, and every caller must pass a type that implements it. The check happens once at the definition and again at each instantiation. Bounds are how generics stay type-safe without dynamic checks.', {
        error: 'error[E0599]: no method named `clone` found for type parameter `T`\nhelp: consider restricting type parameter `T` with trait `Clone`',
        success: 'Bounds are a contract: body may use only what is promised.'
      }),
      Q('traits8', 'why', 'Static vs dynamic dispatch', 'What is the trade-off between generics (`impl Trait`) and trait objects (`dyn Trait`)?', [
        ['Generics monomorphise into specialised static-dispatch code; `dyn Trait` uses one compiled function plus a vtable, allowing mixed concrete types in one collection.', true],
        ['`dyn Trait` is always faster because it avoids code duplication.', false],
        ['Generics use a vtable at runtime; `dyn Trait` is resolved at compile time.', false],
        ['They generate identical binaries in every case.', false]
      ], 'With `fn run<S: Speak>(s: S)`, each concrete `S` gets its own version of `run` — inlinable, no indirection, but more code size. With `fn run(s: &dyn Speak)`, there is one `run`; the call goes through a vtable stored alongside the data pointer, and a `Vec<Box<dyn Speak>>` can hold crabs, robots, and anything else that implements the trait. Reach for `dyn` when you need heterogeneity or smaller binaries; reach for generics for libraries and hot paths.', {
        error: 'error: static dispatch is resolved at compile time; dynamic dispatch uses a vtable',
        success: 'Generics = one copy per type. `dyn` = one function + vtable.'
      })
    ]
  },
  {
    id: 'smart', n: 11, icon: 'Rc', name: 'The Box Room', tag: 'SMART POINTERS',
    accent: '#e0aaff', glow: 'rgba(224,170,255,.12)',
    blurb: 'The heap, shared ownership, and mutation behind a shared reference. Power tools — with the safety notes still attached.',
    questions: [
      Q('smart1', 'how', 'The recursive enum', 'Why does this enum fail to compile, and what is the minimal fix?', [
        ['Wrap the recursive field: `Cons(i32, Box<List>)`.', true],
        ['Add `#[derive(Clone)]` to `List`.', false],
        ['Change the field order: `Cons(List, i32)`.', false],
        ['Mark `List` as `mut`.', false]
      ], 'Error E0072: recursive type `List` has infinite size. To know how much space a `List` needs, the compiler would need to know how much space its `List` field needs, forever. `Box<List>` is a fixed-size pointer; the next node lives on the heap. `Vec<List>` also works and has a fixed-size header, which is basically what a cons list built from Vec would be — but `Box` is the classic minimal indirection. Use `Box` for one owned heap value and recursive types.', {
        code: `enum List {
    Cons(i32, List),
    Nil,
}`,
        error: 'error[E0072]: recursive type `List` has infinite size\n  --> src/main.rs:1:1\n   |\n 1 | enum List {\n   | ^^^^^^^^^^ recursive type has infinite size\nhelp: insert some indirection (e.g., a `Box`, `Rc`, or `&`) to break the cycle',
        success: '`Box<List>` is a sized pointer to the next node on the heap.'
      }),
      Q('smart2', 'how', 'Counting owners', 'What does this program print?', [
        ['`2`', true],
        ['`1`', false],
        ['`3`', false],
        ['It fails: `Rc` can only have one owner.', false]
      ], '`Rc<T>` is single-threaded reference-counted shared ownership. `Rc::clone(&a)` (or `a.clone()`) bumps the strong count and returns another handle to the same `String` — it does not clone the `String`. When each handle is dropped the count decreases, and at zero the value is dropped. `Rc::strong_count` peeks at the count. Prefer `Rc::clone(&a)` over `a.clone()` for clarity: it signals “clone the pointer, not the data.”', {
        code: `use std::rc::Rc;
let a = Rc::new(String::from("crab"));
let b = Rc::clone(&a);
println!("{}", Rc::strong_count(&a));`,
        error: 'error: strong count starts at 1, then Rc::clone bumps it to 2',
        success: '`Rc::clone` shares ownership and increments the count.'
      }),
      Q('smart3', 'how', 'Interior mutability', 'What does this program print?', [
        ['`[1, 2]`', true],
        ['`[1]`', false],
        ['Compile error: cannot mutate through an `Rc`.', false],
        ['It panics: already borrowed.', false]
      ], '`Rc<RefCell<T>>` combines shared ownership (`Rc`) with runtime-checked mutation (`RefCell`). `d` is another handle to the same `RefCell`, so `d.borrow_mut().push(2)` mutates the shared vector. `borrow()` then lends a shared guard for printing. The compile-time `&`/`&mut` rule becomes a runtime rule inside `RefCell`: many shared guards or one mutable guard; breaking it panics (or returns `Err` with `try_borrow_mut`). This is single-threaded only.', {
        code: `use std::cell::RefCell;
use std::rc::Rc;
let c = Rc::new(RefCell::new(vec![1]));
let d = Rc::clone(&c);
d.borrow_mut().push(2);
println!("{:?}", c.borrow());`,
        error: 'error: Rc shares ownership; RefCell allows mutation through the shared handle',
        success: '`Rc<RefCell<T>>`: shared handle, runtime borrow checks, mutation allowed.'
      }),
      Q('smart4', 'how', 'The runtime borrow conflict', 'This compiles but panics when run. Which line panics?', [], '`RefCell` enforces the same rule as `&`/`&mut`, but at runtime. `a` is a live shared guard and is still used on line 5, so `borrow_mut()` on line 4 finds an existing shared borrow and panics. Fix it by dropping `a` first — `drop(a);`, or scope it in `{ ... }` — or use `try_borrow_mut()` and handle the `Err`. Keeping guards short and separate is the habit that avoids these panics.', {
        type: 'pick', answer: 4,
        code: `use std::cell::RefCell;
let cell = RefCell::new(1);
let a = cell.borrow();
let b = cell.borrow_mut();
println!("{a} {b}");`,
        error: "thread 'main' panicked at src/main.rs:4:20:\nalready borrowed: cannot borrow `RefCell<i32>` as mutable",
        success: 'Shared guard `a` is still alive at line 4.'
      }),
      Q('smart5', 'how', 'Boxed trait objects', 'Why does the vector need `Box<dyn Speak>` instead of just `dyn Speak`?', [
        ['`dyn Speak` is unsized; `Box` stores the value on the heap with a vtable pointer, so different concrete types fit in one `Vec`.', true],
        ['`Box` makes every `speak()` call statically dispatched and inlined.', false],
        ['`Box` implements `Speak` automatically for any type.', false],
        ['`Vec` cannot store trait objects in any form.', false]
      ], 'A `dyn Speak` value is unsized: at compile time we know only that it is some type implementing `Speak`, not how many bytes it occupies. A `Box<dyn Speak>` is a fat pointer: one pointer to the heap-allocated concrete value and one to the vtable for that type’s `Speak` methods. That is why one `Vec` can hold a `Crab` and a `Robot`: every element is the same sized `Box`. The call is dynamic dispatch, not inlined. `&dyn Speak` works the same way when borrowing instead of owning.', {
        code: `trait Speak { fn speak(&self) -> &'static str; }
let voices: Vec<Box<dyn Speak>> = vec![
    Box::new(Crab),
    Box::new(Robot),
];
for v in &voices { println!("{}", v.speak()); }`,
        error: 'error[E0277]: the size for values of type `dyn Speak` cannot be known at compilation time',
        success: '`Box<dyn Trait>` = heap value + vtable pointer, one uniform size.'
      }),
      Q('smart6', 'why', 'Why RefCell?', 'When is `RefCell<T>` the right tool — and what does it cost?', [
        ['When you must mutate through a shared reference and the aliasing pattern is only known at runtime. The check moves to runtime and can panic; it is single-threaded.', true],
        ['When you want faster mutation than `&mut T`; it is always safe and never panics.', false],
        ['When you need to share mutable data across threads; `RefCell` is thread-safe.', false],
        ['When you want to drop the value early to save memory.', false]
      ], 'Sometimes the borrow checker cannot see what you know — a graph node, a tree with parent links, a callback registry shared through `Rc`. `Rc<RefCell<T>>` lets several owners mutate the same value by checking borrows at runtime and counting guards. The costs: guards are a runtime overhead, a conflicting borrow panics, and `RefCell` is not `Sync`, so it cannot cross threads. Use it as a deliberate boundary, not a default way to dodge the borrow checker; for threads the analogue is `Arc<Mutex<T>>` or `Arc<RwLock<T>>`.', {
        error: 'error: `RefCell` trades a compile-time check for a runtime check — and is not Sync',
        success: '`Rc<RefCell<T>>`: runtime borrow checks, single-threaded, may panic.'
      })
    ]
  },
  {
    id: 'macros', n: 12, icon: '!', name: 'The Macro Foundry', tag: 'CLOSURES, MACROS & MODULES',
    accent: '#a0e57a', glow: 'rgba(160,229,122,.1)',
    blurb: 'Closures that capture, macros that write code, and modules that draw the lines. The tools for building your own abstractions.',
    questions: [
      Q('macro1', 'how', 'The mutable closure', 'What does this program print?', [
        ['`2`', true],
        ['`0`', false],
        ['`1`', false],
        ['Compile error: `bump` must be immutable.', false]
      ], 'The closure captures `count` by mutable borrow, so it implements `FnMut` and the binding `bump` must be `mut` to be called. Each call increments `count`; the borrow ends at the last call, so `println!` can read `count`. Closure traits: `Fn` borrows captured values immutably, `FnMut` mutably, `FnOnce` consumes them. The compiler picks the least powerful trait your body needs.', {
        code: `let mut count = 0;
let mut bump = || { count += 1; };
bump();
bump();
println!("{count}");`,
        error: 'error[E0596]: cannot borrow `bump` as mutable, as it is not declared as mutable',
        success: 'Two calls → count is 2. `FnMut` closures need a `mut` binding.'
      }),
      Q('macro2', 'how', 'The move closure', 'What is true about this code?', [
        ['It compiles and prints `hi ferris`; the closure takes ownership of `name`.', true],
        ['It fails: `name` cannot be used in a closure.', false],
        ['It fails: the closure must be declared `mut`.', false],
        ['It prints nothing because moving `name` empties the string.', false]
      ], '`move` forces the closure to capture `name` by value, transferring ownership into the closure. The closure only reads it, so it is `Fn` and can be called multiple times. After the `move`, the outer `name` is gone. This is the same keyword you need when sending a closure to another thread or returning it from a function — the closure cannot borrow locals that will not live long enough.', {
        code: `let name = String::from("ferris");
let greet = move || println!("hi {name}");
greet();`,
        error: 'error: `move` transfers `name` into the closure — the original binding is moved',
        success: '`move` captures by value; a reading closure is still `Fn`.'
      }),
      Q('macro3', 'how', 'Wrong closure trait', 'This fails to compile. On which line does rustc report the closure trait error?', [], '`inc` mutates a captured variable, so it implements `FnMut`, not `Fn`. `apply` promises to accept any `F: Fn`, and rustc checks that at the call on line 4: this closure does not satisfy the bound. If `apply` instead took `F: FnMut()` with `mut f`, calling it twice would move `inc` the first time; passing `&mut inc` works because `&mut F` implements `FnMut` when `F: FnMut`.', {
        type: 'pick', answer: 4,
        code: `fn apply<F: Fn()>(f: F) { f(); }
let mut n = 0;
let mut inc = || n += 1;
apply(inc);
apply(inc);`,
        error: 'error[E0277]: expected a closure that implements the `Fn` trait, but this closure only implements `FnMut`\n  --> src/main.rs:4:11\n   |\n 3 | let mut inc = || n += 1;\n   |               -------- this closure only implements `FnMut`\n 4 | apply(inc);\n   |       ^^^ the required trait `Fn` is not implemented',
        success: '`Fn` is stricter than `FnMut`; the bound fails at the call on line 4.'
      }),
      Q('macro4', 'how', 'Macro by example', 'What does this program print?', [
        ['`7`', true],
        ['`16`', false],
        ['`12`', false],
        ['Compile error: `3 + 1` is not an expression.', false]
      ], '`macro_rules!` works on syntax, not values. The invocation expands textually to `3 + 1 * 3 + 1`, and multiplication binds tighter, so it is `3 + 3 + 1 = 7`. This is the classic macro hygiene/capture pitfall. To fix it, evaluate each argument once in a block — `{ let v = $x; v * v }` — or parenthesise the expansion carefully. It is also a reminder that macros are textual and should be designed with explicit parentheses and single evaluation in mind.', {
        code: `macro_rules! square {
    ($x:expr) => { $x * $x };
}
let n = square!(3 + 1);
println!("{n}");`,
        error: 'error: wrong arithmetic — macros expand syntax, so `3 + 1 * 3 + 1` is 7',
        success: 'Macros substitute tokens: `3 + 1 * 3 + 1` = 7, not 16.'
      }),
      Q('macro5', 'how', 'Define before use', 'Click the lines in order so the macro is defined before it is used and the program prints 42.', [], 'Unlike ordinary items, a `macro_rules!` macro is textually scoped: it is visible only after its definition in source order. So the definition block comes first, then the invocation `twice!(21)` expands to `21 + 21`, and the result is printed. `$expr:expr` matches an expression fragment; the macro body must produce an expression, and the closing brace ends the definition.', {
        type: 'order',
        lines: [
          'macro_rules! twice {',
          '    ($expr:expr) => { $expr + $expr };',
          '}',
          'let n = twice!(21);',
          'println!("{n}");'
        ],
        error: 'error: cannot find macro `twice` in this scope — macro_rules! is textually scoped',
        success: '`macro_rules!` must appear before its use. Expansion: `21 + 21` = 42.'
      }),
      Q('macro6', 'how', 'Private by default', 'What happens with this module code?', [
        ['Error: `secret` is private; mark it `pub fn secret` to call it from the parent.', true],
        ['It compiles and prints `42`.', false],
        ['Error: modules cannot contain functions.', false],
        ['Error: `main` must itself be declared inside a module.', false]
      ], 'Items in Rust are private by default. `secret` is visible inside `mod garden` and its children, but the parent module cannot reach it. `pub fn secret` exposes it to the parent; `pub(crate)` exposes it to the whole crate but not external users; `pub(super)` exposes it only to the parent module. This is how modules enforce encapsulation — the same idea as private fields, enforced at compile time.', {
        code: `mod garden {
    fn secret() -> i32 { 42 }
}
fn main() {
    println!("{}", garden::secret());
}`,
        error: 'error[E0603]: function `secret` is private\n  --> src/main.rs:5:26\n   |\n 5 |     println!("{}", garden::secret());\n   |                          ^^^^^^ private function',
        success: 'Private by default: add `pub`, `pub(crate)` or `pub(super)`.'
      }),
      Q('macro7', 'why', 'Macros or functions?', 'When should you reach for a `macro_rules!` macro instead of a function?', [
        ['When you need to accept syntax rather than values: variadic arguments, literals checked at compile time, or a small DSL like `vec!` or `format!`.', true],
        ['Whenever you want faster runtime performance; macros are always faster than functions.', false],
        ['Whenever you want generics; functions cannot be generic.', false],
        ['Whenever you need code to run at program startup.', false]
      ], 'Functions are the default: typed, debuggable, one compiled body, no textual surprises. Macros shine when the call site’s syntax must change — `vec![1, 2, 3]`, `println!("{x}")` format strings checked at compile time, `derive` attributes, `matches!`, `assert_eq!` capturing both sides. The cost is that macros are harder to read, test, and document. Declarative `macro_rules!` works on token trees; procedural macros are separate crates that transform token streams at compile time.', {
        error: 'error: functions take values; macros take syntax',
        success: 'Functions first. Macros when you need syntax, repetition or a DSL.'
      })
    ]
  },
  {
    id: 'concurrency', n: 13, icon: '⇄', name: 'The Thread Pit', tag: 'FEARLESS CONCURRENCY',
    accent: '#6ee7a0', glow: 'rgba(110,231,160,.11)',
    blurb: 'Threads, shared state, and the strange calm of code that cannot data-race.',
    questions: [
      {
        id: 'conc1', kind: 'how', title: 'Send the string',
        prompt: 'The closure may outlive the current function. What is the minimal fix?',
        code: `
let s = String::from("crab");
std::thread::spawn(|| println!("{s}"));`,
        options: [
          ['Make it `move || println!("{s}")` so the thread owns `s`.', true],
          ['Add `&` before the closure.', false],
          ['Make the closure `async`.', false],
          ['Wrap the closure in `Box::new`.', false]
        ],
        why: 'A spawned thread can run after the enclosing function returns, so it cannot borrow a local by reference. `move` forces the closure to take ownership of `s`, transferring it into the new thread. This is exactly the kind of lifetime bug the compiler catches before it becomes a use-after-free.',
        error: `error[E0373]: closure may outlive the current function, but it borrows \`s\`, which is owned by the current function
help: to force the closure to take ownership of \`s\`, use the \`move\` keyword`,
        success: '`move` transfers ownership into the thread. No dangling reference.'
      },
      {
        id: 'conc2', kind: 'how', title: 'Share the counter',
        prompt: 'You need several threads to increment one shared counter. Which type fits?',
        options: [
          ['`Arc<Mutex<i32>>`', true],
          ['`Rc<RefCell<i32>>`', false],
          ['`&mut i32`', false],
          ['`Mutex<i32>` alone', false]
        ],
        why: '`Arc` gives shared ownership across threads with atomic reference counting. `Mutex` gives exclusive access to the inner value. Together: every thread clones the `Arc`, locks the mutex, mutates, unlocks. `Rc` is not thread-safe, `&mut` cannot be shared, and a bare `Mutex` has no shared owner to clone.',
        error: 'error[E0277]: `Rc<RefCell<i32>>` cannot be sent between threads safely',
        success: '`Arc` for shared ownership + `Mutex` for exclusive access.'
      },
      {
        id: 'conc3', kind: 'how', title: 'The thread traits',
        prompt: 'Which trait means a type can be moved to another thread?',
        options: [
          ['`Send`', true],
          ['`Sync`', false],
          ['`Copy`', false],
          ['`Clone`', false]
        ],
        why: '`Send` = ownership can cross a thread boundary. `Sync` = `&T` can be shared across threads (so `T` is safe to reference from several threads). `Copy` and `Clone` are about duplication, not threading. Most types are `Send`; the exceptions are things like `Rc` and raw pointers.',
        error: 'error[E0277]: the trait bound `Rc<T>: Send` is not satisfied',
        success: '`Send`: move across threads. `Sync`: share by reference.'
      },
      {
        id: 'conc4', kind: 'why', title: 'Why not Rc?',
        prompt: 'Why can’t `Rc<T>` be sent to another thread?',
        options: [
          ['Its reference count is non-atomic; concurrent clones could corrupt the count.', true],
          ['It is immutable, so threads could not use it.', false],
          ['It cannot be cloned.', false],
          ['It requires a named lifetime.', false]
        ],
        why: '`Rc` updates its count with ordinary non-atomic operations. Two threads cloning or dropping the same `Rc` could race and corrupt the count — leading to a premature free or a leak. `Arc` uses atomic operations and is the thread-safe alternative. Rust rejects `Rc` at compile time instead of letting the race happen.',
        error: 'error[E0277]: `Rc<T>` cannot be sent between threads safely',
        success: 'Non-atomic refcount → data race. Use `Arc` for threads.'
      },
      {
        id: 'conc5', kind: 'why', title: 'Fearless concurrency',
        prompt: 'What does Rust’s “fearless concurrency” actually mean?',
        options: [
          ['Data races become compile errors, so you can refactor concurrent code with confidence.', true],
          ['Rust automatically parallelizes all your loops.', false],
          ['Threads in Rust can never panic.', false],
          ['Rust removes the need for locks.', false]
        ],
        why: '`Send` and `Sync` plus the borrowing rules encode thread-safety in the type system. If a shared value is not safe to access concurrently, the program does not compile. You still design the concurrency and choose the locks — but the compiler refuses to let you ship a data race.',
        error: 'error: a data race is a type error, not a runtime surprise',
        success: 'Fearless = the compiler has your back on sharing and mutation.'
      },
      Q('conc6', 'how', 'The channel', 'What does this program print?', [
        ['`done` — the sender moves the string across threads through the channel.', true],
        ['It fails: `tx` cannot be sent into a thread.', false],
        ['It fails: `rx.recv()` needs `&mut rx`.', false],
        ['It deadlocks and prints nothing.', false]
      ], '`mpsc` is multi-producer, single-consumer. `tx` is moved into the thread, which sends `"done"`; `rx.recv()` blocks until a message arrives and returns `Ok("done")`. The channel transfers ownership of the message, so there is no shared mutable state and no lock to forget. A closure that captures `tx` needs `move` because the thread may outlive the current stack frame.', {
        code: `use std::sync::mpsc;
let (tx, rx) = mpsc::channel();
std::thread::spawn(move || tx.send("done").unwrap());
println!("{}", rx.recv().unwrap());`,
        error: 'error[E0382]: borrow of moved value: `tx` — use `move` to send ownership',
        success: 'Channel = ownership transfer of a message between threads.'
      }),
      Q('conc7', 'why', 'Why a lock guard?', 'Why does `Mutex::lock()` return a guard type instead of the value itself?', [
        ['The guard unlocks the mutex when it is dropped — RAII ties the lock to a scope, even on early return or panic.', true],
        ['Because the protected value is copied out of the mutex.', false],
        ['Because locking must be asynchronous.', false],
        ['Because `Mutex` is only available in `unsafe` code.', false]
      ], '`lock()` returns `LockResult<MutexGuard<T>>`. The guard implements `Deref`/`DerefMut` to reach the data and unlocks in `Drop`. You cannot forget to unlock, and the borrow checker stops you from holding the data beyond the guard. If a thread panics while holding the lock, the mutex is marked poisoned and later `lock()` calls return an error. A deadlock is still possible — but leaked locks from a forgotten unlock are not the usual case.', {
        error: 'error: the guard must be dropped before the mutex can be locked again',
        success: 'RAII: guard drops → unlock, on every exit path.'
      })
    ]
  },
  {
    id: 'async', n: 14, icon: 'async', name: 'The Waiting Sea', tag: 'ASYNC RUST',

    accent: '#6fb8ff', glow: 'rgba(111,184,255,.11)',
    blurb: 'Thousands of tasks waiting on I/O without thousands of threads. Futures are lazy, runtimes are chosen, and `.await` is where a task yields.',
    questions: [
      Q('async1', 'how', 'The lazy future', 'What happens at `let fut = fetch();`?', [
        ['Nothing runs yet — calling an `async fn` returns a future that must be awaited or polled.', true],
        ['It blocks the current thread until `"data"` is produced.', false],
        ['It spawns an operating-system thread to run the body.', false],
        ['It returns a `String` directly.', false]
      ], 'An `async fn fetch() -> String` desugars roughly to `fn fetch() -> impl Future<Output = String>`. The body does not run at the call; the returned future runs only when polled by `.await` or a runtime. That laziness is what lets you build futures, combine them with `join!` or `select!`, and only then drive them. Forget to await and you get a warning about an unused future that does nothing — the compiler is protecting you from yourself.', {
        code: `async fn fetch() -> String {
    String::from("data")
}

let fut = fetch();`,
        error: 'warning: unused implementer of `Future` that must be used — futures do nothing unless you `.await` or poll them',
        success: 'Calling an async fn builds a lazy future; `.await`/poll runs it.'
      }),
      Q('async2', 'how', 'Await needs async', 'What does the compiler say about this program?', [
        ['Error: `.await` is only allowed inside async code — use an async runtime entry like `#[tokio::main]` or `block_on`.', true],
        ['It compiles and prints `42`.', false],
        ['Error: `answer` must return `Result`.', false],
        ['It compiles with a warning about blocking.', false]
      ], '`.await` is syntax for “suspend this async task until the future is ready.” Plain `fn main` is not an async context, so there is nothing to suspend. Fixes: mark `async fn main` and annotate it with a runtime attribute such as `#[tokio::main]`, or call `futures::executor::block_on(answer())`. Rust ships the `Future` trait and `.await`, but deliberately does not ship a runtime — you choose one.', {
        code: `async fn answer() -> i32 { 42 }

fn main() {
    println!("{}", answer().await);
}`,
        error: 'error[E0728]: `await` is only allowed inside `async` functions and blocks\n  --> src/main.rs:4:29\n   |\n 3 | fn main() {\n   |    ---- this is not `async`\n 4 |     println!("{}", answer().await);\n   |                             ^^^^^ only allowed inside `async` functions and blocks',
        success: '`.await` needs async context — a runtime entry point supplies it.'
      }),
      Q('async3', 'how', 'Concurrent join', 'What does this program print?', [
        ['`42`', true],
        ['`0`', false],
        ['`22`', false],
        ['Compile error: `join!` requires `spawn`.', false]
      ], 'Each `async { ... }` block is a lazy future evaluating to 20 and 22. `tokio::join!` polls both concurrently on the current task and returns a tuple of their outputs once both complete. `#[tokio::main]` generates a synchronous `main` that builds a runtime and blocks on the async body. join! is for concurrent waiting, not parallelism: for CPU-heavy work use `spawn_blocking` or an OS thread.', {
        code: `#[tokio::main]
async fn main() {
    let a = async { 20 };
    let b = async { 22 };
    let (x, y) = tokio::join!(a, b);
    println!("{}", x + y);
}`,
        error: 'error: join! returns the outputs in order — 20 + 22 = 42',
        success: '`join!` polls both futures concurrently and returns `(20, 22)`.'
      }),
      Q('async4', 'how', 'The await pipeline', 'Click the lines in order so the async function compiles. (`fetch` returns `Result<String, String>`.)', [], 'Inside an async function, `fetch()` returns a future whose output is a `Result`. `.await` suspends until that output is ready, and `?` then unwraps `Ok` or returns `Err` early — exactly like synchronous code. The order matters: `.await?` is “wait for the result, then propagate the error.” The outer `Ok(...)` wraps the formatted string to match the declared `Result` return type.', {
        type: 'order',
        lines: [
          'async fn get_user() -> Result<String, String> {',
          '    let raw = fetch().await?;',
          '    Ok(format!("user:{raw}"))',
          '}'
        ],
        error: 'error: `fetch()` is a future — it must be `.await`ed before `?` can inspect the Result',
        success: '`fetch().await?`: run the future, then propagate its error.'
      }),
      Q('async5', 'how', 'Held across an await', 'What does the compiler say about this task?', [
        ['Fails: the future is not `Send` because `Rc` is held across the `.await`.', true],
        ['Compiles: `Rc` is fine inside async functions.', false],
        ['Fails: an async function cannot await other async functions.', false],
        ['Compiles, but panics at the `.await`.', false]
      ], '`tokio::spawn` needs a future that is `Send + \'static` because it may run on another worker thread. Values held across an `.await` become part of the generated future’s state. `rc` is created before the await and used after it, so the future stores an `Rc` — which is not `Send` — and the spawn is rejected. Fix: use `Arc`, or drop `rc` before the await (scope it, or move it into a helper that finishes first). This is a classic async borrow error.', {
        code: `async fn task() {
    let rc = std::rc::Rc::new(1);
    do_io().await;
    println!("{rc}");
}
tokio::spawn(task());`,
        error: 'error: E0277: `Rc<i32>` cannot be sent between threads safely\nnote: future is not `Send` as this value is used across an await\nhelp: consider using `Arc` instead, or drop `rc` before `.await`',
        success: 'Spawned futures must be `Send`; holding `Rc` across `.await` breaks it.'
      }),
      Q('async6', 'why', 'Why async instead of threads?', 'What is the real trade-off between async tasks and OS threads?', [
        ['Async multiplexes many I/O-bound waits on a few threads cheaply; OS threads suit CPU-bound work and blocking calls. Async is cooperative: blocking inside a task stalls its executor thread.', true],
        ['Async is always faster than threads for every workload.', false],
        ['Async Rust needs a garbage collector to suspend tasks; threads do not.', false],
        ['Async functions are scheduled by the OS; threads are scheduled by Cargo.', false]
      ], 'A thread costs a sizable stack plus kernel scheduling; a future is a small state machine. For a server holding thousands of idle connections, async wins decisively. But async is not magic parallelism: a CPU-bound loop inside an async task blocks the executor thread and starves other tasks — offload it with `spawn_blocking` or `rayon`. Blocking APIs (std::fs, std::net) in async code need async equivalents. And every async program picks a runtime: usually Tokio, sometimes smol or async-std. Credo: async for waiting, threads for computing.', {
        error: 'error: async is cooperative — a blocking call stalls every task on that executor thread',
        success: 'Async = cheap waiting. Threads = parallel CPU work. Do not block an executor.'
      })
    ]
  },
  {
    id: 'cargo', n: 15, icon: 'cargo', name: 'The Cargo Docks', tag: 'CARGO & CRATES',
    accent: '#ffc857', glow: 'rgba(255,200,87,.1)',
    blurb: 'The shipyard of the Rust world: packages, dependencies, profiles, workspaces, and reproducible builds.',
    questions: [
      Q('cargo1', 'how', 'New project', 'Which command creates a new binary crate named `ferrous`?', [
        ['`cargo new ferrous`', true],
        ['`cargo init ferrous --lib`', false],
        ['`cargo run ferrous`', false],
        ['`rustc new ferrous`', false]
      ], '`cargo new ferrous` creates `ferrous/Cargo.toml` and `ferrous/src/main.rs` — a binary package. Add `--lib` for `src/lib.rs` (a library). `cargo init` does the same inside an existing directory instead of creating one. `cargo run` builds and runs a binary; `rustc` compiles a single file and knows nothing about packages or dependencies. A package can contain one library plus several binaries (src/bin/*.rs).', {
        error: 'error: `cargo init --lib` makes a library, and `rustc` has no `new` command',
        success: '`cargo new ferrous` → binary package with Cargo.toml + src/main.rs.'
      }),
      Q('cargo2', 'how', 'Dependency with features', 'Which `Cargo.toml` entry adds `serde` with its `derive` feature enabled?', [
        ['`serde = { version = "1", features = ["derive"] }`', true],
        ['`serde: 1.0 [derive]`', false],
        ['`serde = "1" { features = "derive" }`', false],
        ['`use serde = 1.0 --features derive`', false]
      ], 'Dependencies live under `[dependencies]` in TOML. A version string is a semver requirement: `"1"` means `>=1.0.0, <2.0.0`. Features opt into extra code: serde’s `derive` feature pulls in `serde_derive` and the `#[derive(Serialize, Deserialize)]` macros. The CLI equivalent is `cargo add serde --features derive`. Cargo resolves versions from crates.io (or git/path sources) and records the exact picks in Cargo.lock.', {
        error: 'error: invalid Cargo.toml — dependencies are TOML tables: `name = { version = "...", features = [...] }`',
        success: 'TOML table + semver requirement + opt-in feature flag.'
      }),
      Q('cargo3', 'how', 'Release profile', 'What does `cargo build --release` change compared with a normal build?', [
        ['It enables optimisations, turns off debug assertions and overflow checks by default, and writes to `target/release`.', true],
        ['It only strips debug symbols and leaves code generation identical.', false],
        ['It runs the test suite before building.', false],
        ['It downloads precompiled binaries from crates.io instead of compiling.', false]
      ], 'Cargo has build profiles. The dev profile compiles quickly, keeps debug assertions, and enables integer overflow checks. The release profile defaults to `opt-level = 3`, `debug-assertions = false`, `overflow-checks = false`, and no debug info — much faster at runtime, sometimes after a longer compile. You can tune both in Cargo.toml under `[profile.release]`. Never rely on overflow wrapping in release just because it wrapped in debug; use `wrapping_*` if you mean it.', {
        error: 'error: profiles change codegen — release enables optimisations and disables dev assertions',
        success: 'Release = optimised, no debug assertions/overflow checks, target/release.'
      }),
      Q('cargo4', 'how', 'Workspaces', 'What is a Cargo workspace?', [
        ['A set of related crates sharing one Cargo.lock and one target/ directory, coordinated from a root Cargo.toml.', true],
        ['A virtual machine that runs Rust bytecode.', false],
        ['A single crate that is only allowed to contain binaries.', false],
        ['A remote build cache hosted by crates.io.', false]
      ], 'A workspace is a root `Cargo.toml` with `[workspace] members = ["crates/core", "crates/cli"]`. All members share one lockfile, so dependency versions and features are unified, and build artefacts go to one `target/`. Members can depend on each other by path. Big projects (rust-analyzer, Tokio, Cargo itself) are workspaces. It keeps compile caches warm and makes “change library and binary together” a single `cargo test --workspace`.', {
        error: 'error: a workspace shares one lockfile and target dir across member crates',
        success: 'Workspace = related crates, shared Cargo.lock and target/.'
      }),
      Q('cargo5', 'how', 'The missing crate', '`Cargo.toml` lists `serde` with the `derive` feature, but not `serde_json`. Where does the compiler error point?', [], 'Using a crate without declaring it gives E0433: failed to resolve: use of undeclared crate or module `serde_json`. Cargo only passes `--extern` for declared dependencies. The fix is `cargo add serde_json` (or adding `serde_json = "1"` under `[dependencies]`). Then `serde_json::to_string(&u)` serialises the struct using the derived `Serialize` impl and returns `Result<String, serde_json::Error>`.', {
        type: 'pick', answer: 8,
        code: `use serde::Serialize;

#[derive(Serialize)]
struct User { name: String }

fn main() {
    let u = User { name: "ferris".into() };
    println!("{}", serde_json::to_string(&u).unwrap());
}`,
        error: 'error[E0433]: failed to resolve: use of undeclared crate or module `serde_json`\n  --> src/main.rs:8:20\n   |\n 8 |     println!("{}", serde_json::to_string(&u).unwrap());\n   |                    ^^^^^^^^^^ use of undeclared crate or module `serde_json`',
        success: '`serde_json` is not a dependency yet — add it to Cargo.toml.'
      }),
      Q('cargo6', 'how', 'The lockfile', 'A binary crate’s `Cargo.toml` says `serde = "1"` and its `Cargo.lock` pins `1.0.203`. Version `1.0.210` is released. What does `cargo build` do?', [
        ['It keeps using `1.0.203` until you run `cargo update`.', true],
        ['It immediately switches to `1.0.210` because `"1"` allows it.', false],
        ['The build fails until Cargo.lock is deleted.', false],
        ['It ignores Cargo.lock and always uses the latest compatible version.', false]
      ], 'Cargo.lock records the exact resolved version of every dependency for reproducible builds. `cargo build` respects it; `cargo update` re-resolves within the semver requirements in Cargo.toml (or `cargo update -p serde --precise 1.0.203` to pin). By convention, binaries and applications commit Cargo.lock, while libraries often do not, so downstream users can pick their own compatible versions. `cargo tree` shows the resolved graph, and `cargo tree -d` shows duplicate versions.', {
        error: 'error: builds are reproducible — Cargo.lock wins until `cargo update`',
        success: 'Cargo.lock pins exact versions; `cargo update` moves them within semver.'
      }),
      Q('cargo7', 'why', 'Why Cargo?', 'What does Cargo actually give Rust developers beyond “a package manager”?', [
        ['One standard tool for dependencies, compiling, testing, docs, benchmarks, publishing, and reproducible builds by default.', true],
        ['A garbage collector for Rust programs.', false],
        ['A replacement for the rustc compiler frontend.', false],
        ['A registry that only serves precompiled binaries.', false]
      ], 'Cargo orchestrates rustc rather than replacing it. `cargo build/test/run/doc/bench/check/fmt/clippy`, feature flags, build scripts, workspaces, profiles, publishing to crates.io, and the lockfile all share one manifest. Because the whole ecosystem uses the same conventions, any Rust repository is immediately understandable: Cargo.toml, src/, tests/, examples/, benches/. That shared tooling is a large part of why the ecosystem composes so well.', {
        error: 'error: Cargo is the build system + package manager + test/doc/publish pipeline',
        success: 'One tool, one manifest, reproducible builds, shared conventions.'
      })
    ]
  },
  {
    id: 'testing', n: 16, icon: 'test', name: 'The Trial Grounds', tag: 'TESTING, DOCS & TOOLING',
    accent: '#7ee0c3', glow: 'rgba(126,224,195,.1)',
    blurb: 'Unit tests, integration tests, doc tests, lints and fast checks. The habits that keep a Rust codebase honest.',
    questions: [
      Q('test1', 'how', 'One command', 'Which command runs unit tests, integration tests, and documentation examples?', [
        ['`cargo test`', true],
        ['`cargo check`', false],
        ['`cargo build --release`', false],
        ['`cargo bench`', false]
      ], '`cargo test` compiles the test harness and runs `#[test]` functions in your library and binaries, every crate in `tests/`, and code blocks in documentation comments. `cargo bench` runs benchmarks, `cargo check` only type-checks, and `cargo build` produces artefacts without running tests. Useful flags: `cargo test name_filter`, `cargo test -- --nocapture` to see stdout, `cargo test --doc` for docs only.', {
        error: 'error: only `cargo test` runs unit, integration AND doc tests',
        success: '`cargo test` = unit tests + tests/ + doc examples.'
      }),
      Q('test2', 'how', 'should_panic', 'What does this test assert?', [
        ['The code panics; the test passes only if it does (and optionally matches `expected`).', true],
        ['The test is skipped because panics are not failures.', false],
        ['The code returns `Err`; the test checks the error value.', false],
        ['The test only runs in release mode.', false]
      ], '`#[should_panic]` inverts the pass condition: if the body finishes normally, the test fails; if it panics, the test passes. Add `#[should_panic(expected = "divide by zero")]` to require a message substring. It is right for documenting panic contracts. For recoverable failures returning `Result`, assert on the value instead — `assert!(result.is_err())` or `assert_eq!(err.to_string(), ...)`.', {
        code: `fn divide(a: i32, b: i32) -> i32 { a / b }

#[test]
#[should_panic(expected = "attempt to divide by zero")]
fn divide_by_zero_panics() {
    let _ = divide(10, 0);
}`,
        error: 'error: `should_panic` passes when the test panics — use Result assertions for `Err`',
        success: '`#[should_panic]` = panic expected; `expected = "..."` checks the message.'
      }),
      Q('test3', 'how', 'The test module scope', 'This test module fails to compile. Which line does rustc point to?', [], 'A child module does not inherit its parent’s imports. `mod tests` is a new scope, so `double` is not in scope inside it. The idiomatic fix is `use super::*;` at the top of the module, and `#[cfg(test)]` so the whole module is compiled only under `cargo test`. Then private functions in the parent are testable, which is why unit tests live beside the code.', {
        type: 'pick', answer: 6,
        code: `fn double(n: i32) -> i32 { n * 2 }

mod tests {
    #[test]
    fn works() {
        assert_eq!(double(2), 4);
    }
}`,
        error: 'error[E0425]: cannot find function `double` in this scope\n  --> src/main.rs:6:20\n   |\n 6 |         assert_eq!(double(2), 4);\n   |                    ^^^^^^ not found in this scope\nhelp: consider importing this function: `use super::double;`',
        success: '`mod tests` needs `use super::*;` (and usually `#[cfg(test)]`).'
      }),
      Q('test4', 'how', 'Integration tests', 'Where do Cargo integration tests live, and what can they access?', [
        ['In `tests/` at the crate root; each file is compiled as its own crate and tests only your library’s public API.', true],
        ['In `src/tests.rs` only; they can access private items.', false],
        ['In `benches/`; they run with `cargo test --release`.', false],
        ['Inside `main.rs`; they are only for binary crates.', false]
      ], 'Unit tests live inside the code (`#[cfg(test)] mod tests`) and can see private items. Integration tests are files in `tests/`, each compiled as a separate crate that links your library — so they see only `pub` API, like a real downstream user. Tests there cannot reach binaries; if you want to test a binary’s logic, move it into a library and keep main thin. Shared helper code goes in `tests/common/mod.rs`.', {
        error: 'error: integration tests only see your public API and each tests/*.rs is its own crate',
        success: 'Unit = inside src, sees private. Integration = tests/, public API only.'
      }),
      Q('test5', 'how', 'Clippy', 'What is `cargo clippy` for?', [
        ['Hundreds of lints that catch common mistakes and non-idiomatic patterns beyond rustc’s built-in warnings.', true],
        ['Formatting code according to the official style guide.', false],
        ['Running tests faster in parallel.', false],
        ['Upgrading dependencies in Cargo.lock.', false]
      ], 'Clippy is a lint tool that wraps rustc. It flags things like unnecessary clones, manual loops that should be iterators, suspicious comparisons, and `unwrap` habits, each with a suggestion. Run `cargo clippy --all-targets -- -D warnings` in CI. Formatting is `cargo fmt`’s job (rustfmt) — it does not judge your logic. Clippy is opinionated; read the lint and learn the idiom rather than silencing it blindly with `#[allow(...)]`.', {
        error: 'error: clippy = lints; rustfmt = formatting',
        success: 'Clippy: extra lints with suggestions. rustfmt: formatting.'
      }),
      Q('test6', 'why', 'Why doc tests?', 'What makes Rust documentation tests special?', [
        ['Code examples in `///` docs are compiled and run by `cargo test`, so they cannot silently rot as the API changes.', true],
        ['They run only on docs.rs after publishing.', false],
        ['They replace unit tests because they can access private items.', false],
        ['They are not real tests; rustdoc only renders them.', false]
      ], 'A fenced Rust block in a doc comment becomes a test compiled against your crate. If you rename a method or change a signature, `cargo test` fails on the stale example. That keeps documentation trustworthy and gives users copy-pasteable examples that are known to work. Use `no_run` for examples that compile but should not execute (network, files), `ignore` sparingly, and `?` inside examples that return `Result<(), Box<dyn Error>>`.', {
        error: 'error: doc examples are compiled and run by `cargo test`',
        success: 'Doc tests keep examples honest: docs that stop compiling fail CI.'
      }),
      Q('test7', 'how', 'Fast feedback', 'Which command type-checks your whole crate without generating a final binary — the fastest feedback loop?', [
        ['`cargo check`', true],
        ['`cargo build --release`', false],
        ['`cargo doc --open`', false],
        ['`cargo run`', false]
      ], 'The compiler front end resolves names, checks types, borrows and traits, but codegen (LLVM) takes much of the time. `cargo check` stops before codegen, so it is often several times faster than `cargo build` — ideal after every edit or in an editor. It still catches borrow-checker errors. `cargo clippy` runs check plus lints. Use `cargo build`/`run` when you need an executable, and `cargo fmt` to keep diffs clean.', {
        error: 'error: check runs the full type/borrow check, skips codegen',
        success: '`cargo check` = type-check without codegen, the inner-loop command.'
      })
    ]
  },
  {
    id: 'unsafe', n: 17, icon: 'unsafe', name: 'The Underworld', tag: 'UNSAFE RUST & FFI',
    accent: '#d0d6e2', glow: 'rgba(208,214,226,.08)',
    blurb: 'The small, explicit basement where the compiler stops proving and you start promising. Know exactly what `unsafe` does — and does not — turn off.',
    questions: [
      Q('unsafe1', 'how', 'What unsafe unlocks', 'Which set of abilities does an `unsafe` block actually enable?', [
        ['Dereference raw pointers, call unsafe functions, access or modify mutable statics, implement unsafe traits, and access union fields.', true],
        ['It disables the borrow checker for the whole function.', false],
        ['It automatically removes bounds checks and makes code faster.', false],
        ['It allows memory leaks and data races without any further responsibility.', false]
      ], '`unsafe` is a permission scope for five specific operations the compiler cannot verify. It does not turn off ownership, lifetimes, or the borrow checker, and it does not make code faster by itself. Inside, you take on proof obligations: pointers must be valid, aligned, initialised and not aliased in forbidden ways. The idiomatic pattern is a tiny `unsafe` core wrapped in a safe API whose invariants make the unsafe code sound.', {
        error: 'error: unsafe is five specific permissions, not a borrow-checker off switch',
        success: 'Unsafe = five extra operations + proof obligations. Borrow rules stay.'
      }),
      Q('unsafe2', 'how', 'The raw pointer', 'What does this program print?', [
        ['`15`', true],
        ['`10`', false],
        ['Compile error: raw pointers cannot be dereferenced.', false],
        ['It panics before printing.', false]
      ], '`&mut x as *mut i32` creates a raw pointer: no lifetime, no aliasing guarantees, no non-null guarantee. Reading or writing through it (`*p += 5`) requires `unsafe`, because the compiler cannot check that `p` is valid. Here `x` is alive and uniquely borrowed for the whole scope, so the write is sound and the later `println!` prints 15. If `x` had been dropped or moved, the pointer would dangle and the same code would be undefined behaviour — no error, just a promise broken.', {
        code: `let mut x = 10;
let p = &mut x as *mut i32;
unsafe {
    *p += 5;
}
println!("{x}");`,
        error: 'error: raw pointer dereference is only allowed inside `unsafe`',
        success: 'Raw pointers: deref needs `unsafe`; validity is your obligation.'
      }),
      Q('unsafe3', 'how', 'Calling C', 'What does this program print?', [
        ['`5`', true],
        ['`-5`', false],
        ['Compile error: `extern "C"` blocks cannot declare functions.', false],
        ['It fails to link because C functions are never available.', false]
      ], '`extern "C" { fn abs(input: i32) -> i32; }` declares a function that lives outside Rust, using the C ABI. There is no Rust body to check, so calling it requires `unsafe`. Here `abs` comes from the platform C library, which the linker already provides. The `unsafe extern "C"` form is required in the 2024 edition; older editions accept `extern "C"` with unsafe calls. For real FFI, the `cc` crate compiles bundled C, `bindgen` generates bindings, and `cbindgen` goes the other way.', {
        code: `unsafe extern "C" {
    fn abs(input: i32) -> i32;
}
fn main() {
    let v = unsafe { abs(-5) };
    println!("{v}");
}`,
        error: 'error: calling an `unsafe extern` function requires an unsafe block',
        success: 'FFI declares an external ABI; calling it is unsafe and returns 5.'
      }),
      Q('unsafe4', 'why', 'Why forbid raw pointers?', 'Why does safe Rust refuse to dereference raw pointers?', [
        ['The compiler cannot prove a raw pointer is non-null, aligned, initialised, and pointing at a live value; `unsafe` marks that proof obligation.', true],
        ['Raw pointers are slower than references on every CPU.', false],
        ['Raw pointers do not exist in Rust; `unsafe` simulates them.', false],
        ['Because C does not support pointers.', false]
      ], 'A reference carries guarantees the compiler checked: non-null, aligned, valid for its lifetime, and aliasing according to `&`/`&mut`. A raw pointer erases all of that, so dereferencing it could be undefined behaviour. `unsafe` does not make UB acceptable; it lets you write code where **you** uphold the invariants. Soundness means safe callers cannot trigger UB no matter what they do with your API. Tools: Miri detects many UB patterns in tests; `cargo-geiger` counts unsafe; `cargo-audit` checks advisories.', {
        error: 'error: safe Rust is sound by default — raw deref would need an unchecked proof',
        success: 'Unsafe = you supply the proof. Wrap it in a safe abstraction.'
      }),
      Q('unsafe5', 'how', 'Unsafe traits', 'What does implementing an `unsafe trait` mean?', [
        ['You promise to uphold the trait’s safety invariants, because unsafe code elsewhere relies on them for soundness.', true],
        ['Every method of the trait may call unsafe functions without `unsafe` blocks.', false],
        ['The trait cannot have any methods.', false],
        ['The trait’s methods automatically become `unsafe fn`.', false]
      ], '`Send` and `Sync` are the famous unsafe auto traits: their contracts are “moving to another thread is sound” and “sharing by reference across threads is sound.” A type can only safely implement them when its fields justify it. Custom unsafe traits work the same way: `unsafe impl MyTrait for T` says “I have checked the invariant that unsafe code depending on MyTrait relies on.” Implementing the trait incorrectly can make safe code unsound — unsafe code is allowed to assume the invariant holds.', {
        error: 'error: implementing an unsafe trait requires an `unsafe impl` block',
        success: '`unsafe impl` = a promise whose violation can make safe code unsound.'
      })
    ]
  },
  {
    id: 'ecosystem', n: 18, icon: 'crates', name: 'The Open Road', tag: 'THE RUST ECOSYSTEM',
    accent: '#ffb86b', glow: 'rgba(255,184,107,.1)',
    blurb: 'You know the language. Now meet the crates and tools that real Rust projects are built from — and how to choose them well.',
    questions: [
      Q('eco1', 'how', 'Serialization', 'Which crate pair is the de-facto standard for serializing structs to JSON?', [
        ['`serde` + `serde_json`', true],
        ['`tokio` + `hyper`', false],
        ['`clap` + `anyhow`', false],
        ['`rand` + `log`', false]
      ], '`serde` provides the `Serialize`/`Deserialize` traits and derive macros; format crates like `serde_json`, `toml`, `ron`, `bincode`, or `serde_yaml` plug into the same data model. `#[derive(Serialize, Deserialize)]` plus `serde_json::to_string` / `from_str` covers most APIs and config files. Attributes like `#[serde(rename_all = "camelCase")]`, `default`, `skip_serializing_if`, and `flatten` handle real-world shapes. `serde_json::Value` is the dynamic escape hatch when the shape is unknown.', {
        error: 'error: serde is the serialization framework; serde_json is the JSON format crate',
        success: '`serde` traits + derive; `serde_json` for JSON text.'
      }),
      Q('eco2', 'how', 'Async web services', 'You are building an async HTTP API. Which stack is the most common default choice in 2026?', [
        ['`tokio` runtime + `axum` web framework (built on `tower` and `hyper`).', true],
        ['`std::thread` + raw `libc` sockets.', false],
        ['`serde` + `clap`.', false],
        ['`wasm-bindgen` + `web-sys`.', false]
      ], 'Tokio is the dominant async runtime; axum is the Tokio team’s web framework, built on Tower services and the hyper HTTP stack. Extractors deserialise requests with serde, handlers return `Result`, and `tracing` instruments spans. Alternatives: `actix-web`, `rocket`, `poem`, `warp`; `async-std`/`smol` for other runtimes. Choose a framework after checking maintenance, docs, and middleware ecosystem — but axum + tokio is a safe default with well-documented idioms.', {
        error: 'error: axum runs on tokio; tower/hyper are the service and HTTP layers',
        success: 'Tokio + axum + serde + tracing is the default service stack.'
      }),
      Q('eco3', 'how', 'Command-line arguments', 'Which crate is the standard derive-based CLI argument parser?', [
        ['`clap` with the `derive` feature', true],
        ['`serde`', false],
        ['`tracing`', false],
        ['`rayon`', false]
      ], '`clap` turns a struct with `#[derive(Parser)]` into flags, positional arguments, subcommands, validation, and generated `--help` and shell completions. `#[arg(short, long)]` and `#[command(subcommand)]` cover most needs; Cargo itself uses clap. Alternatives: `argh` (smaller), `bpaf`, or hand-rolled parsing for tiny tools. It pairs neatly with `anyhow` for error messages and `env_logger`/`tracing-subscriber` for logging.', {
        error: 'error: derive-based CLI parsing is clap’s signature feature',
        success: '`clap` derive: struct → flags, subcommands, help, completions.'
      }),
      Q('eco4', 'how', 'Error handling in applications', 'Which pairing is the common convention for errors in apps versus libraries?', [
        ['`anyhow` for convenient application errors with context; `thiserror` for typed, matchable library error enums.', true],
        ['`thiserror` in apps; `anyhow` in public library APIs.', false],
        ['`serde` for errors; `clap` for results.', false],
        ['`tracing` for errors; `log` for results.', false]
      ], 'Libraries should expose concrete error types (often enums) so callers can match on them — `thiserror` derives `Display` and `Error` and can convert via `#[from]`. Applications usually just need to report and chain failures with context, so `anyhow::Result<T>` plus `.context("while loading config")` is ergonomic. Avoid leaking `anyhow::Error` in a public library API: it erases the type callers need to match on. `eyre`/`color-eyre` are popular alternatives focused on pretty reports.', {
        error: 'error: typed errors for libraries (thiserror), context-rich anyhow for apps',
        success: 'thiserror = typed library errors. anyhow = app errors with context.'
      }),
      Q('eco5', 'how', 'Structured diagnostics', 'Which crate provides span-based, structured logging that follows work across async tasks?', [
        ['`tracing` with `tracing-subscriber`', true],
        ['`log` alone', false],
        ['`clap`', false],
        ['`proptest`', false]
      ], '`tracing` records events and spans with structured fields. A span like `#[instrument]` on a handler follows the request across awaits and threads, so logs from concurrent tasks can be correlated. `tracing-subscriber` formats output (`EnvFilter` with `RUST_LOG`), and `tracing-opentelemetry` exports traces. The older `log` facade is simpler and still used by libraries; `tracing` can emit `log` records too. Avoid `println!` for anything you will need to debug in production.', {
        error: 'error: spans + structured fields across async tasks = tracing',
        success: '`tracing` spans follow async work; `tracing-subscriber` formats them.'
      }),
      Q('eco6', 'how', 'Parallel CPU work', 'You have a CPU-heavy loop over a `Vec` and want parallel map with minimal code changes. Which crate?', [
        ['`rayon`', true],
        ['`serde`', false],
        ['`tokio`', false],
        ['`reqwest`', false]
      ], '`rayon` turns `.iter()` into `.par_iter()`: `v.par_iter().map(..).sum()` spreads work across a thread pool with work stealing and usually near-linear speedup on independent CPU-bound tasks. It is the wrong tool for blocking I/O or for tiny workloads, and closures must be `Send + Sync`. In async programs, keep async for waiting and send CPU-heavy batches to `rayon` or `tokio::task::spawn_blocking` so the executor is not starved.', {
        error: 'error: rayon parallelises CPU-bound iterator chains; tokio is for async I/O',
        success: '`rayon`: `.iter()` → `.par_iter()`, work-stealing CPU parallelism.'
      }),
      Q('eco7', 'how', 'WebAssembly', 'Which toolchain compiles Rust to WebAssembly and generates JavaScript bindings?', [
        ['`wasm-bindgen` + `wasm-pack`', true],
        ['`bindgen` + `cc`', false],
        ['`cargo-nextest` + `cargo-expand`', false],
        ['`cargo-audit` + `cargo-deny`', false]
      ], '`wasm-bindgen` bridges Rust and JavaScript types (strings, closures, structs, promises), and `wasm-pack` builds a ready-to-import npm package. Targets include browsers (`wasm32-unknown-unknown` with `web-sys`/`gloo`), Node.js, and WASI for server-side sandboxed workloads. Use Rust + Wasm for CPU-heavy browser work, shared logic between server and client, or plugin sandboxes. `bindgen`/`cc` are for C FFI, not Wasm.', {
        error: 'error: wasm-bindgen generates JS glue; wasm-pack packages it for npm',
        success: 'wasm-bindgen + wasm-pack: Rust → Wasm → JS/npm package.'
      }),
      Q('eco8', 'why', 'Choosing a crate', 'What is a sound way to choose a crate for a new project?', [
        ['Check maintenance and recent releases, downloads and dependents, docs.rs coverage, unsafe footprint, licence compatibility, and whether std or a small dependency already does the job.', true],
        ['Always pick the crate with the largest number of features.', false],
        ['Never use third-party crates; only std is acceptable.', false],
        ['Only use crates published by the Rust team.', false]
      ], 'The Rust ecosystem is large and uneven. Check crates.io and docs.rs (recent version, examples, README), see who uses it, run `cargo tree` to see how much it drags in, and inspect `unsafe` usage or advisories. Prefer smaller dependency trees: each crate is code you ship and trust. Tools help: `cargo-audit` checks RUSTSEC advisories, `cargo-deny` enforces licence and duplicate policies, `cargo-vet` records audits, `cargo-semver-checks` catches breaking API changes. Reach for std first, then a well-maintained, focused crate — and keep an eye on whether the standard library or a built-in feature has caught up.', {
        error: 'error: popularity is not a security review — check maintenance, docs, unsafe and supply chain',
        success: 'Choose boring, maintained, well-documented, small dependencies. Audit the tree.'
      })
    ]
  },
  {
    id: 'craft', n: 19, icon: '⚒', name: 'The Maker’s Bench', tag: 'RUST CRAFT · GOOD DEVELOPER HABITS',
    accent: '#ffd479', glow: 'rgba(255,212,121,.12)',
    blurb: 'Compiling is the start. Debug calmly, measure before optimising, design APIs that are hard to misuse, and leave every codebase better than you found it.',
    questions: [
      Q('craft1', 'how', 'The debug print', 'What does this program print to **stdout**?', [
        ['`5`', true],
        ['`[src/main.rs:2:13] 2 + 3 = 5`', false],
        ['`2 + 3 = 5`', false],
        ['Nothing — `dbg!` only works inside tests.', false]
      ], '`dbg!` evaluates the expression, prints the file, line, expression and value to **stderr**, and returns the value — here `5`. That makes it perfect for quick inspection without disturbing stdout, which may be piped into another program or parsed as data. `println!` writes to stdout; `eprintln!` is the plain stderr sibling. For anything that stays in the codebase, replace `dbg!` with structured logging such as `tracing`.', {
        code: `fn main() {
    let x = dbg!(2 + 3);
    println!("{x}");
}`,
        error: 'error: dbg! prints to stderr — stdout receives only `5`',
        success: 'dbg! = stderr diagnostic + returns its value; println! writes stdout → 5.'
      }),
      Q('craft2', 'how', 'The release-only surprise', 'This compiles and runs. A debug build panics with “attempt to add with overflow”; you rebuild with `--release` and run the same program again. What happens now?', [
        ['It prints `0`: release disables overflow checks by default, so `u8` arithmetic wraps.', true],
        ['It still panics: integer overflow is undefined behaviour in Rust.', false],
        ['It prints `255`: release clamps every arithmetic result.', false],
        ['It fails to compile: `--release` turns overflow into a compile error.', false]
      ], 'Rust makes overflow a defined choice rather than undefined behaviour. The **dev** profile keeps `overflow-checks = true` and panics; the **release** profile defaults to `overflow-checks = false`, so arithmetic wraps two’s-complement when values are only known at runtime (255 + 1 → 0). That is a performance default, not a semantic promise: when wrapping is intended use `wrapping_add` or `Wrapping<u8>`; when it is not, use `checked_add` or `saturating_add`, or opt back into checks with `[profile.release] overflow-checks = true`.', {
        code: `fn bump(x: u8) -> u8 {
    x + 1
}

fn main() {
    let n = std::env::args().count() as u8 + 254;
    println!("{}", bump(n));
}`,
        error: 'error: release disables debug overflow checks by default — 255u8 + 1 wraps to 0',
        success: 'dev = panic on overflow; release = wrap by default. State which you mean: wrapping, checked or saturating.'
      }),
      Q('craft3', 'why', 'The clone reflex', 'This fails with E0502. Which fix addresses the cause rather than silencing the compiler?', [
        ['Move the `push` before taking `first`, so the shared borrow no longer overlaps the mutation.', true],
        ['Clone `first`; adding `.clone()` is the idiomatic fix for every borrow error.', false],
        ['Wrap the `push` in `unsafe { … }`.', false],
        ['Remove `mut` from `names`.', false]
      ], '`first` borrows `names` and is used **after** the push, so the shared borrow is still alive when `names.push(...)` needs `&mut names` — E0502. NLL ends borrows at their last use, so mutating first and borrowing afterwards removes the overlap for free. `first.clone()` would compile, but it allocates a second `String` and treats an ordering problem as an ownership problem. Cloning to appease the borrow checker is a yellow flag: first try shortening or reordering borrows, then restructure (`split_at_mut`, indices, `retain`), and clone only when you truly need another owner.', {
        code: `let mut names = vec![String::from("ferris")];
let first = &names[0];
names.push(String::from("crab"));
println!("{first}");`,
        error: 'error[E0502]: cannot borrow `names` as mutable because it is also borrowed as immutable',
        success: 'Shorten or reorder borrows first; clone only when you truly need a second owner.'
      }),
      Q('craft4', 'why', 'The optimisation claim', 'You are sure a hand-written linked list will beat `Vec` for a hot Rust function. What is the right way to make that claim?', [
        ['Benchmark the real workload in release mode with warmup, repeated samples and `black_box` (e.g. Criterion), and profile before and after.', true],
        ['Benchmark once in debug mode: debug assertions make timings more honest.', false],
        ['Trust the linked list: O(1) insertion always beats O(n) `Vec` growth in practice.', false],
        ['Wrap the whole program in `unsafe` to remove bounds checks, then ship it.', false]
      ], 'Performance is an empirical claim. Build with optimisations (`cargo bench` uses the `bench` profile, derived from release), guard inputs and outputs with `std::hint::black_box` so the optimiser cannot delete the work, run warmup plus many samples, and watch variance — Criterion does this and compares against a baseline. Then profile to see where time actually goes (`perf`, `cargo flamegraph`, `samply`). Remember that `Vec` is contiguous and cache-friendly: pointer-chasing linked lists often lose despite nicer Big-O on paper. Optimise only after measuring, change one thing at a time, and keep a benchmark when the number matters.', {
        error: 'error: intuition is not a benchmark — release mode, samples, black_box, profile',
        success: 'Measure in release with Criterion + black_box; profile; change one thing and re-measure.'
      }),
      Q('craft5', 'why', 'Illegal states, unrepresentable', 'A connection can be disconnected, connecting (with retries left), or connected (with a socket). Which design best makes invalid states impossible?', [
        ['An enum: `Disconnected`, `Connecting { retries_left: u32 }`, `Connected { socket: TcpStream }`.', true],
        ['A struct with `connected: bool`, `socket: Option<TcpStream>` and `retries_left: u32`, plus debug assertions.', false],
        ['A struct with all three fields `pub`, so callers can keep them in sync.', false],
        ['Three type aliases for `bool` and `u32`, and a comment describing the rules.', false]
      ], 'In the struct version nothing stops `connected == true` with `socket == None`, or `retries_left` on a connected socket — every method must defend against impossible combinations. An enum stores only the data relevant to the current variant, so the compiler forbids those states entirely; `match` then forces every handler to cover all three cases. This is **making illegal states unrepresentable** (or **parse, don’t validate**): encode rules in types, use newtypes for validated values (`struct Email(String)` built through `TryFrom`), keep fields private, and make invalid values unconstructible rather than merely discouraged.', {
        error: 'error: booleans and Options side by side allow contradictory combinations',
        success: 'Enums with data + private fields = only legal states can exist; match checks every case.'
      }),
      Q('craft6', 'why', 'The flexible parameter', 'A function only needs to count the words in `text` and does not keep it. Which signature is the most idiomatic?', [
        ['`fn word_count(text: &str) -> usize`', true],
        ['`fn word_count(text: String) -> usize`', false],
        ['`fn word_count(text: &String) -> usize`', false],
        ['`fn word_count<T: ToString>(text: T) -> usize`', false]
      ], '`&str` is the borrowed, read-only view of any string: `&String` and `&str` arguments coerce to it automatically, and literals work with no allocation. Taking `String` by value forces callers to give up ownership (or clone) for a read-only operation. `&String` is needlessly narrow — callers holding a `&str` would have to allocate a `String` just to call you. The generic `T: ToString` accepts numbers and other types too, which is wrong at the domain level and monomorphises a copy per type. General API guideline: borrow in parameters (`&str`, `&[T]`, `impl AsRef<Path>` where many path-like types should work), return owned values or borrows tied to an input, and don’t over-genericise.', {
        error: 'error: String ownership or &String is narrower than necessary — &str accepts both',
        success: '&str = borrowed and broadly compatible; return owned or borrowed, avoid &String and over-generics.'
      }),
      Q('craft7', 'how', 'The Clippy nudge', 'You run `cargo clippy` on this code. Which change moves it closer to the idiomatic version Clippy teaches?', [
        ['`if !v.is_empty() { … }` — and `if let Some(first) = v.first()` removes the unchecked index too.', true],
        ['`if v.len() >= 1 { … }` — explicit comparisons are clearer.', false],
        ['`if v[0] != 0 { … }` — check the element instead of the length.', false],
        ['Nothing: Clippy only checks formatting; that is rustfmt’s job.', false]
      ], 'Clippy is the lint suite for common mistakes and unidiomatic code; `cargo clippy --all-targets -- -D warnings` in CI makes warnings fatal. For emptiness it suggests `!v.is_empty()` instead of `len() > 0` or `len() >= 1`. The print can be safer and shorter still: `v.first()` returns `Option<&i32>`, so there is no bounds-check panic path to reason about. Treat lints as a code review in a box: fix them, or suppress a specific one with a reason (`#[allow(clippy::needless_range_loop, reason = "…")]`) — never blanket-allow the whole crate. `cargo fmt` owns layout; Clippy owns smells.', {
        code: `fn main() {
    let v = vec![1, 2, 3];
    if v.len() > 0 {
        println!("{}", v[0]);
    }
}`,
        error: 'error: Clippy flags len() > 0 and nudges you toward is_empty()/first()',
        success: 'Clippy = smells and idioms; rustfmt = layout. Use is_empty()/first() and -D warnings in CI.'
      }),
      Q('craft8', 'why', 'Library errors vs app errors', 'What is the usual idiomatic split for error handling between a reusable library and a binary application?', [
        ['Libraries return a concrete, matchable error type (often an enum with `thiserror`); apps use `anyhow` or `Box<dyn Error>` to add context and report at the top.', true],
        ['Both should call `unwrap()` everywhere and rely on panic messages.', false],
        ['Libraries should return `String`; applications should define a public enum for every possible failure.', false],
        ['Only libraries need error handling; binaries should exit at the first `Err`.', false]
      ], 'A library’s errors are part of its public API, so callers need structure: a named error type — typically an enum with `#[derive(Debug, thiserror::Error)]`, one variant per failure, `#[from]` conversions for `?`, and a `source()` chain — lets them match on causes and adapt. An application usually just needs to propagate and explain: `anyhow::Result<T>` plus `.context("reading config")` gives a readable chain and backtraces where useful. Returning `anyhow::Error` from a public library API makes matching awkward and leaks an implementation choice; returning `String` or panicking throws away the structure callers need. Define errors at the boundary, convert with `?`, and mark public error enums `#[non_exhaustive]` so you can add variants later.', {
        error: 'error: String or panic hides causes; anyhow is for apps, typed errors for library callers',
        success: 'Library: specific enum (thiserror), matchable. App: anyhow + context + top-level report.'
      }),
      Q('craft9', 'how', 'The fallible pipeline', 'Put the lines in order so `read_port` reads a file, parses its trimmed contents as a `u16`, and propagates both errors with `?`.', [], '`fs::read_to_string(path)?` returns `io::Error` on failure; `text.trim().parse::<u16>()?` returns `ParseIntError` on bad input. The `?` operator propagates each `Err` early, converting it into `Box<dyn Error>` through `From`; `Ok(port)` wraps success. Putting `use std::fs;` first brings the module into scope and the function closes last. For a quick application entry point this erased error type is fine; a library would return a concrete error enum instead. Collecting expected failures in `Result` with `?` keeps `main` free of nested `match`es — and `Box<dyn Error>` prints the full source chain when returned from `main`.', {
        type: 'order',
        lines: [
          'use std::fs;',
          'fn read_port(path: &str) -> Result<u16, Box<dyn std::error::Error>> {',
          '    let text = fs::read_to_string(path)?;',
          '    let port = text.trim().parse::<u16>()?;',
          '    Ok(port)',
          '}'
        ],
        error: 'error: pipeline order is off — import, signature, read, parse, return, close',
        success: '? turns both io and parse failures into early returns; Ok wraps success.'
      }),
      Q('craft10', 'why', 'The smallest failing test', 'Your program misbehaves on some input. What is the strongest first move as a developer?', [
        ['Reduce the bug to a small failing test (or `assert_eq!`), watch it fail, fix it, and keep the test as a regression guard.', true],
        ['Rewrite the suspicious module from scratch and hope the bug disappears.', false],
        ['Add `println!` on every line and leave it in the final commit.', false],
        ['Mark the test suite `#[ignore]` and ship — users will report it if it matters.', false]
      ], 'A failing test is a reproducible, executable statement of the bug: it forces you to shrink the input, makes the expected behaviour explicit, proves the fix, and then prevents the same regression forever. Start with the smallest example, run `cargo test name -- --nocapture`, use `dbg!` or a debugger (`rust-gdb`, `rust-lldb`, or your editor’s LLDB) to inspect state, set `RUST_BACKTRACE=1` for panics, and re-run `cargo test` after every change. Leave `dbg!` calls out of the commit (switch to `tracing` for real logs), and put the test next to the code it protects. Bugs are tuition — the regression test is the receipt.', {
        error: 'error: rewriting or shipping guesses skips reproduction and leaves no guard',
        success: 'Reproduce in a tiny failing test → fix → keep the test green forever.'
      })
    ]
  },
  {
    id: 'algorithms', n: 20, icon: '▦', name: 'The Algorithm Atelier', tag: 'ALGORITHMS · FUNDAMENTALS IN MOTION',
    accent: '#6ee7a0', glow: 'rgba(110,231,160,.11)',
    blurb: 'Sorting, binary search, two pointers and sliding windows — the loops you will meet everywhere, seen one move at a time with invariants and Rust to match.',
    questions: [
      Q('alg1', 'how', 'The halving probe', 'What does this program print?', [
        ['`3`', true],
        ['`2`', false],
        ['`4`', false],
        ['`8`', false]
      ], 'Ten sorted values, half-open bounds `lo = 0, hi = 10`. Probe `mid = 5` → `29 < 41`, so `lo = 6`; probe `mid = 8` → `48 > 41`, so `hi = 8`; probe `mid = 7` → `41 == 41`, done. That is **3 comparisons**, and each one throws away about half the candidates: 10 → 5 → 2 → 1, which is why binary search is O(log n). `lo + (hi - lo) / 2` cannot overflow, and because `hi` is exclusive, `hi = mid` and `lo = mid + 1` never skip or repeat a candidate.', {
        code: `fn main() {
    let xs = [3, 7, 11, 16, 22, 29, 35, 41, 48, 56];
    let target = 41;
    let (mut lo, mut hi, mut steps) = (0, xs.len(), 0);
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        steps += 1;
        if xs[mid] == target { break; }
        if xs[mid] < target { lo = mid + 1; } else { hi = mid; }
    }
    println!("{steps}");
}`,
        error: 'error: binary search halves the candidates — this trace takes 3 probes, not 8',
        success: 'Probe 5 (29 < 41) → 8 (48 > 41) → 7 (41): three comparisons, O(log n).'
      }),
      Q('alg2', 'how', 'The off-by-one search', 'This linear search is meant to return the index of `target` anywhere in `xs`. It compiles, yet it is wrong. Which line holds the bug?', [], '`0..xs.len() - 1` stops one element early, so a target at the last index is never examined; worse, on an empty slice `xs.len() - 1` underflows `usize` and debug builds panic with `attempt to subtract with overflow`. Use `0..xs.len()`, iterate directly with `for &x in xs`, or — most idiomatic — `xs.iter().position(|&x| x == target)`, which returns `Option<usize>` and handles empty slices. Watch every `len() - 1`: ask whether the slice can be empty and whether the upper bound is inclusive or exclusive.', {
        type: 'pick', answer: 2,
        code: `fn find(xs: &[i32], target: i32) -> Option<usize> {
    for i in 0..xs.len() - 1 {
        if xs[i] == target {
            return Some(i);
        }
    }
    None
}`,
        pickHint: 'Click the line that holds the bug — it compiles, but it is wrong.',
        error: 'error: `0..xs.len() - 1` skips the last element and underflows on an empty slice — line 2',
        success: 'Ranges are half-open: use `0..xs.len()` or `xs.iter().position(|&x| x == target)`.'
      }),
      Q('alg3', 'how', 'Insertion sort, pass by pass', 'What does this program print?', [
        ['`[2, 4, 5, 1]`', true],
        ['`[2, 5, 4, 1]`', false],
        ['`[1, 2, 4, 5]`', false],
        ['`[4, 5, 2, 1]`', false]
      ], 'Insertion sort keeps a sorted prefix and inserts each next element into it. With `i = 1`, `2` swaps past `5` → `[2, 5, 4, 1]`. With `i = 2`, `4` swaps past `5`, then stops because `2 <= 4` → `[2, 4, 5, 1]`; the `1` at index 3 has not been touched because the loop ends at `i = 2`. The invariant is “after iteration `i`, `xs[..=i]` is sorted.” Worst and average time are O(n²), best case on already-sorted input is O(n) with one comparison per element, extra space is O(1), and it is **stable**. `slice::swap` avoids temporary copies and works nicely with the borrow checker.', {
        code: `fn main() {
    let mut xs = [5, 2, 4, 1];
    for i in 1..=2 {
        let mut j = i;
        while j > 0 && xs[j - 1] > xs[j] {
            xs.swap(j - 1, j);
            j -= 1;
        }
    }
    println!("{xs:?}");
}`,
        error: 'error: insertion sort only moves elements left while the previous one is greater',
        success: 'Sorted prefix grows: i=1 → [2,5,4,1]; i=2 → [2,4,5,1].'
      }),
      Q('alg4', 'why', 'Why stability matters', 'You sort a list of records by `name`, then sort that result by `priority`. Which property makes the second sort preserve the name order among records with the same priority?', [
        ['Stability: a stable sort keeps equal keys in their original relative order.', true],
        ['In-place sorting: the sort needs no extra buffer.', false],
        ['Adaptivity: the sort finishes faster on nearly sorted data.', false],
        ['Determinism: the sort returns the same output for the same input.', false]
      ], 'A **stable** sort never reorders elements whose keys compare equal, so sorting by a less-significant key first and then by the primary key gives a correct multi-key order. Rust’s `slice::sort_by_key` is stable; `slice::sort_unstable_by_key` is not (it may reorder equal keys, though it avoids allocation and can be faster). Insertion sort and standard merge sort are stable; selection sort and classic quicksort are not. For multi-key data you can also sort by a tuple key `(priority, name)`, but stability is the property that makes chained sorts work.', {
        error: 'error: in-place, adaptive or deterministic do not protect equal keys — stability does',
        success: 'Stable = equal keys keep their previous order; `sort_by_key` is stable, `sort_unstable_by_key` is not.'
      }),
      Q('alg5', 'why', 'Divide, conquer, merge', 'Merge sort splits the slice in half, recursively sorts each half, then merges the two sorted halves. Which summary is correct?', [
        ['Worst case O(n log n); a standard merge needs O(n) extra space and is stable when ties take the left element.', true],
        ['Worst case O(n log n) with O(1) extra space — it sorts in place.', false],
        ['Worst case O(n²), because the merge compares elements from both halves pairwise.', false],
        ['Best case O(n), because a sorted input skips the recursive splits.', false]
      ], 'The recursion tree has about log₂ n levels, and each level merges a total of n elements in O(n) time across all subproblems → O(n log n) in the best, average and worst case. The usual implementation allocates an auxiliary buffer proportional to n for the merge, so space is O(n); linked-list merge sort can avoid that extra array but pointer manipulation costs elsewhere. Stability depends on the merge choosing the left element when values tie (`left[i] <= right[j]`): that preserves original order. Even sorted input still splits and merges at every level, so it stays O(n log n) unless an adaptive algorithm is used.', {
        error: 'error: merge sort is O(n log n) in every case, O(n) extra space, stable with left-on-ties',
        success: 'log n levels × O(n) merge work = O(n log n); O(n) buffer; ties taking left = stable.'
      }),
      Q('alg6', 'why', 'The quicksort trap', 'Quicksort partitions around the last element as pivot using Lomuto’s scheme. Which situation triggers its O(n²) worst case?', [
        ['The input is already sorted (or reverse sorted) and the last element is always the pivot, so each partition leaves one side empty.', true],
        ['The input is randomly shuffled; randomness makes every pivot worst-case.', false],
        ['All keys are distinct; duplicate keys are required for O(n²).', false],
        ['The slice has fewer than 16 elements; small slices are quadratic.', false]
      ], 'With a last-element pivot on an ascending slice, every other element is ≤ the pivot, so partition splits into n − 1 and 0; the next call does it again. Comparisons sum to n + (n − 1) + ... + 1 = O(n²), and recursion depth reaches n. Fixes: choose a random pivot or median-of-three, recurse on the smaller side to bound stack depth, or use the standard library. `slice::sort_unstable` uses pattern-defeating quicksort and avoids this; merge sort or heapsort guarantee O(n log n). Duplicates with Lomuto can also cause poor splits unless a three-way partition is used, but sorted input with a last-element pivot is the textbook trigger. Quicksort is in-place and unstable, with O(n log n) average time when pivots are reasonable.', {
        error: 'error: sorted input + last-element pivot = n−1 vs 0 splits → O(n²)',
        success: 'Sorted input with a last-element pivot is the worst case. Random/median pivot or pdqsort handles it.'
      }),
      Q('alg7', 'how', 'Two pointers, one sum', 'What does this program print?', [
        ['`Some((8, 27))`', true],
        ['`Some((12, 23))`', false],
        ['`Some((5, 30))`', false],
        ['`None`', false]
      ], 'The slice is sorted, so start at the widest pair: `2 + 35 = 37 > 35`, so `35` cannot pair with any larger left value → move `r` left. `2 + 27 = 29 < 35`, so `2` cannot reach the target with any smaller right value → move `l` right. `5 + 27 = 32 < 35` → `l` moves to `8`, and `8 + 27 = 35` returns `Some((8, 27))`. Every step discards one index permanently, so the loop runs at most n − 1 times: O(n) time and O(1) extra space. The sorted prerequisite is what makes those discards safe; for unsorted input use a hash set of seen values (O(n) expected time, O(n) space) or sort first.', {
        code: `fn pair_sum(xs: &[i32], target: i32) -> Option<(i32, i32)> {
    let (mut l, mut r) = (0, xs.len().saturating_sub(1));
    while l < r {
        let sum = xs[l] + xs[r];
        if sum == target { return Some((xs[l], xs[r])); }
        if sum < target { l += 1; } else { r -= 1; }
    }
    None
}

fn main() {
    let xs = [2, 5, 8, 12, 16, 21, 27, 35];
    println!("{:?}", pair_sum(&xs, 35));
}`,
        error: 'error: two pointers on a sorted slice runs in O(n): trace 2+35, 2+27, 5+27, 8+27',
        success: 'sum too small → l += 1; sum too big → r -= 1; O(n) on sorted data.'
      }),
      Q('alg8', 'how', 'Build the binary search', 'Put the lines in order to finish `find`: return the index of `target` in a sorted slice, or `None`, using half-open bounds.', [], '`hi` starts as `xs.len()` — an exclusive upper bound — so the loop keeps `lo < hi` and `hi = mid` is correct when `xs[mid] > target` (mid is excluded, not skipped). `lo = mid + 1` skips the element already compared and smaller. `mid = lo + (hi - lo) / 2` stays in range and cannot overflow. When `lo == hi` the range is empty and the function returns `None`; if the target were inserted, its position would be `lo`. The order of signature, bounds, loop, midpoint, comparison and return is the invariant.', {
        type: 'order',
        lines: [
          'fn find(xs: &[i32], target: i32) -> Option<usize> {',
          '    let (mut lo, mut hi) = (0, xs.len());',
          '    while lo < hi {',
          '        let mid = lo + (hi - lo) / 2;',
          '        if xs[mid] == target { return Some(mid); }',
          '        if xs[mid] < target { lo = mid + 1; } else { hi = mid; }',
          '    }',
          '    None',
          '}'
        ],
        error: 'error: order is off — signature, bounds, loop, midpoint, comparison, then None',
        success: 'Half-open [lo, hi): check mid, smaller → lo=mid+1, larger → hi=mid, empty → None.'
      }),
      Q('alg9', 'why', 'Bubble sort’s best day', 'Bubble sort with an early-exit `swapped` flag: what is its best-case time on an already-sorted slice, and what is the catch?', [
        ['O(n): one pass with no swaps proves it is sorted — but average and worst cases stay O(n²).', true],
        ['O(1): it checks a sorted flag once and returns.', false],
        ['O(n log n): early exit turns bubble sort into divide and conquer.', false],
        ['O(n²) even on sorted input: the flag changes nothing.', false]
      ], 'The first pass compares n − 1 adjacent pairs and finds none out of order, so it sets no swap and exits: O(n) best case. But a swap means at least another pass; reverse-sorted input needs n − 1 passes × about n comparisons = O(n²) time and O(n²) swaps. In practice insertion sort also achieves O(n) on sorted or nearly sorted data with fewer writes, and standard library sorts (`slice::sort`, `slice::sort_unstable`) are what production Rust uses. Bubble sort earns its place as a first lesson in loop invariants, early termination and why average case is not best case — not as a hot-path algorithm.', {
        error: 'error: early exit gives O(n) best, not O(1) or O(n log n); worst stays O(n²)',
        success: 'Sorted input = one pass, n−1 comparisons = O(n). A swap needs another pass; worst is O(n²).'
      }),
      Q('alg10', 'how', 'The sliding window', 'What does this program print?', [
        ['`Some(26)`', true],
        ['`Some(25)`', false],
        ['`Some(27)`', false],
        ['`None`', false]
      ], 'The length-3 window sums are `4+2+9 = 15`, `2+9+7 = 18`, `9+7+10 = 26`, `7+10+3 = 20`, `10+3+6 = 19`, so the maximum is `Some(26)`. Instead of re-adding three elements per window (O(n·k)), the loop slides in O(1): add the entering `xs[i]` and subtract the leaving `xs[i - k]`, then update `best = best.max(sum)`. Total time is O(n) and extra space is O(1); the guard handles `k == 0` and windows longer than the slice. Use a wider integer or `checked_add` if sums can overflow, and reuse this pattern for fixed-size contiguous subarrays (running averages, stream buffers, rolling checksums).', {
        code: `fn max_sum(xs: &[i32], k: usize) -> Option<i32> {
    if k == 0 || xs.len() < k { return None; }
    let mut sum: i32 = xs[..k].iter().sum();
    let mut best = sum;
    for i in k..xs.len() {
        sum += xs[i] - xs[i - k];
        best = best.max(sum);
    }
    Some(best)
}

fn main() {
    let xs = [4, 2, 9, 7, 10, 3, 6];
    println!("{:?}", max_sum(&xs, 3));
}`,
        error: 'error: sliding adds the entering value and removes the leaving one — windows 15, 18, 26, 20, 19',
        success: 'sum += xs[i] - xs[i - k] updates each window in O(1) → max Some(26), total O(n).'
      })
    ]
  }
];
});
