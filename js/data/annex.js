(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else {
    root.Ferrous = root.Ferrous || {};
    root.Ferrous.data = root.Ferrous.data || {};
    root.Ferrous.data.annex = data;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
const GIT_AZ = [
  {
    letter: 'A', title: 'Add, amend & alias', tag: 'stage deliberately',
    items: [
      ['git add -p', 'Stage hunk by hunk. The single best habit for clean commits — you read every line before it enters the index.'],
      ['git add <file> / git add -A', 'Stage one file, or all changes including new and deleted files. `git add -N <new-file>` marks intent-to-add so a new file appears in `git diff`.'],
      ['git commit --amend --no-edit', 'Replace the last commit’s content or message. Safe only before it is pushed or shared — amending rewrites history.'],
      ['git add -u', 'Stage modifications and deletions of already-tracked files, leaving untracked files out of the index.'],
      ['git config --global alias.lg "log --oneline --graph --decorate --all"', 'An alias turns a long, safe command into muscle memory; afterwards `git lg` is your history map.']
    ],
    tip: 'Stage what you mean to commit, not everything you touched. `git add -p` is a code review of your own work.'
  },
  {
    letter: 'B', title: 'Branch, bisect & blame', tag: 'change one variable at a time',
    items: [
      ['git switch -c feature/login', 'Create a branch and switch to it. Branches are cheap pointers — use one per feature, fix or experiment.'],
      ['git branch -vv', 'List local branches with their upstream and latest commit; `git branch -d <name>` deletes a merged branch (`-D` forces it — be sure).'],
      ['git bisect start', 'Then mark `git bisect bad` and `git bisect good <sha>`; Git checks out the midpoint, you test, and each answer halves the range. `git bisect run ./test.sh` automates it (exit 0 = good); finish with `git bisect reset`.'],
      ['git blame -L 20,35 file.rs', 'Show the commit, author and date for each line in a range. Use it to understand **why** code exists, never to assign blame; `-w` ignores whitespace-only commits.'],
      ['git blame --reverse <start>..HEAD -- file.rs', 'Walk a history range forward and show the last revision in which each line still existed. The file must exist at `<start>`. Use it to trace a line or block across a range of commits — and pair it with `git log -S` to find the change that removed it.']
    ],
    tip: 'A bug you can reproduce is half fixed. `git bisect run` turns “it broke somewhere” into “this exact commit broke it”.'
  },
  {
    letter: 'C', title: 'Commit, checkout, clean, cherry-pick', tag: 'small clear commits',
    items: [
      ['git commit -m "..."', 'Write an imperative subject (≤ ~50 chars), then a blank line and a body explaining why. A commit message is a note to the future debugger — often you.'],
      ['git switch / git restore', '`checkout` is overloaded. Modern Git splits it: `git switch <branch>` changes branches; `git restore <file>` rewrites working-tree files.'],
      ['git clean -nd', 'Preview untracked files that `git clean -fd` would delete. Clean is permanent — there is no reflog for untracked files. `-x` includes ignored files; `-X` removes only ignored ones.'],
      ['git cherry-pick <sha>', 'Copy one commit from another branch onto the current branch. Resolve conflicts, `git add`, then `git cherry-pick --continue` (or `--abort`).'],
      ['git clone <url> [dir]', 'Copy a repository. `--depth 1` makes a shallow single-commit clone for CI; `--branch <name>` starts on another branch.']
    ],
    tip: 'Commit early and often on a branch; clean up with an interactive rebase before review. One logical change per commit makes `git bisect` and `git revert` work.'
  },
  {
    letter: 'D', title: 'Diff, detached HEAD & drop', tag: 'read before you commit',
    items: [
      ['git diff', 'Working tree versus index: what you have changed but not yet staged. `git diff --staged` (or `--cached`) is index versus HEAD — exactly what the next commit will contain.'],
      ['git diff HEAD', 'Working tree versus the last commit, staged and unstaged together. `git diff main...feature` shows what the feature added since it diverged from `main` (three dots).'],
      ['git diff --stat / --word-diff / -- path', 'A summary, prose-friendly word changes, or limit the diff to one file or directory.'],
      ['Detached HEAD', '`git switch --detach <sha>` or checking out a tag puts HEAD on a commit instead of a branch. Inspecting and building is fine; commits made there belong to no branch, so create one (`git switch -c rescue`) before committing.'],
      ['git reset --hard HEAD~1', 'Drop the last commit and its changes from the branch and working tree. Dangerous: uncommitted work is gone for good; a dropped **commit** can usually be rescued via `git reflog`.']
    ],
    tip: 'Before any destructive command, run the read-only version first: `git diff`, `git status`, `git log`. If you cannot describe what will be lost, do not run it.'
  },
  {
    letter: 'E', title: 'Edit history & exclude secrets', tag: 'rewrite only your own commits',
    items: [
      ['git rebase -i HEAD~4', 'Open the last four commits in an editor to reorder, reword, squash, fixup, edit or drop them. Only rewrite commits nobody else has pulled.'],
      ['pick · reword · edit · squash · fixup · drop', 'The todo-list verbs. Resolve conflicts, `git add`, then `git rebase --continue`; `git rebase --abort` returns to where you started. `git commit --fixup <sha>` + `git rebase -i --autosquash` folds a fix into its target automatically.'],
      ['git rm --cached .env', 'Stop tracking a file while keeping your local copy, then add it to `.gitignore`. Remember: it remains in every earlier commit.'],
      ['git filter-repo --path secrets.txt --invert-paths', 'Purge a leaked file from all history (install `git-filter-repo`; it rewrites every commit). Rotate the credential first — assume anyone already copied it.'],
      ['.git/info/exclude', 'Personal ignore rules for one clone, never committed. Use `.gitignore` for rules the whole team needs and `core.excludesFile` for your global editor/OS junk.']
    ],
    tip: 'A history rewrite changes commit hashes. Do it on your own branch, then update the remote with `git push --force-with-lease`, and never on a shared branch.'
  },
  {
    letter: 'F', title: 'Fetch, fast-forward & fork', tag: 'download is not merge',
    items: [
      ['git fetch --prune', 'Download new commits and refs without touching your working tree; `--prune` deletes stale remote-tracking branches. `git fetch --all` updates every remote.'],
      ['git pull --ff-only', 'Fetch, then advance only if your branch can fast-forward. If it cannot, you diverge and must merge or rebase on purpose. `pull.rebase = true` lets plain `git pull` replay your local commits.'],
      ['Fast-forward vs --no-ff', 'When your branch tip is an ancestor of the target, the branch pointer just slides forward (fast-forward). `git merge --no-ff` always records a merge commit, preserving the feature branch’s shape in history.'],
      ['git remote add upstream <url>', 'On a fork, `origin` is your copy and `upstream` is the original project. `git fetch upstream`, then rebase your branch onto `upstream/main` before opening a pull request.'],
      ['git remote -v', 'Show each remote’s fetch and push URLs. If an old password or wrong host is cached here, fix it with `git remote set-url origin <url>`.']
    ],
    tip: 'Keep `origin` and `upstream` straight: push to `origin`, fetch new work from `upstream`, never the other way round.'
  },
  {
    letter: 'G', title: '.gitignore, gc & grep', tag: 'keep noise out of Git',
    items: [
      ['.gitignore', 'Patterns for files Git should not track: `target/`, `*.log`, `!.keep`, `scratch/`. A later `!pattern` re-includes a file. Anything already tracked stays tracked until you `git rm --cached` it.'],
      ['git check-ignore -v <path>', 'Show which `.gitignore` rule (file, line and pattern) is ignoring a path — the fastest cure for “why is Git ignoring this?”'],
      ['git grep -n "TODO"', 'Search tracked files at one revision, fast. Add `-i` for case-insensitive, `-C 3` for context, `-l` for filenames only, or a commit/tag to search old history.'],
      ['git gc', 'Repack loose objects and prune unreachable ones. `git count-objects -vH` shows repository size; Git runs automatic maintenance, so manual gc is rarely urgent.'],
      ['git ls-files', 'List tracked files. `git ls-files --others --exclude-standard` lists untracked files that are **not** ignored — exactly what `git add -A` would pick up.']
    ],
    tip: 'Generated files (`target/`, `node_modules/`), secrets and local editor settings belong in `.gitignore`. If one is already tracked, remove it from the index.'
  },
  {
    letter: 'H', title: 'HEAD, history & hooks', tag: 'know where you are',
    items: [
      ['HEAD, HEAD~1, HEAD^', 'HEAD is the commit you currently point at — usually through a branch. `HEAD~1` is its first parent, `HEAD^` is the same first parent, and `HEAD^2` is the second parent of a merge. `@` is shorthand for HEAD.'],
      ['git show HEAD~1:src/main.rs', 'Print any file as it existed at any commit, tag or branch, without checking it out. `git show --stat <sha>` summarises a commit’s changes.'],
      ['git log -1 --format="%H %s"', 'Read one commit’s full hash and subject in a script-friendly format; `%an`, `%ad`, `%s` and `--date=short` are handy in aliases.'],
      ['.git/hooks/', 'Executable scripts Git runs at moments like `pre-commit`, `commit-msg` and `pre-push`. They live only in your clone and can be skipped with `--no-verify`, so use them for speed — never as the only gate. Teams share them with tools such as `pre-commit` or `lefthook`, and enforce the real rules in CI.'],
      ['git shortlog -sn', 'Count commits per author in the range — useful for release notes and for seeing how a project actually moves.']
    ],
    tip: 'Hooks and CI complement each other: a pre-commit hook gives you feedback in one second; CI is the check nobody can skip.'
  },
  {
    letter: 'I', title: 'Index, init & interactive staging', tag: 'the staging area is a feature',
    items: [
      ['The index (staging area)', 'A snapshot of what the next commit will contain. `git diff` compares working tree → index, `git diff --staged` compares index → HEAD. `git status -sb` summarises both.'],
      ['git init / git init -b main', 'Turn a directory into a repository, optionally choosing the initial branch name. Set a default once with `git config --global init.defaultBranch main`.'],
      ['git add -i', 'Interactive staging menu: status, update, revert patches. Most people only need `git add -p` (patch mode), but `-i` also lets you unstage hunks.'],
      ['git update-index --chmod=+x script.sh', 'Record the executable bit on a file. Use it when a script was added from Windows/WSL without `+x`, so Unix users can run it after cloning.'],
      ['git status --ignored -s', 'Show ignored files too, in short format — a quick way to see what your build is producing and whether `.gitignore` is doing its job.']
    ],
    tip: 'The index lets you commit half of your working tree. Use it: a commit should tell one story, even if your afternoon did not.'
  },
  {
    letter: 'J', title: 'Juggle work: stash, worktree & jump', tag: 'park work without losing it',
    items: [
      ['git stash push -m "wip: parser"', 'Park tracked modifications (staged and unstaged) and return to a clean tree. Add `-u` to include untracked files. `git stash list` shows the stack; `git stash pop` reapplies and removes the top entry, `git stash apply stash@{1}` keeps it.'],
      ['git stash show -p stash@{0}', 'Preview exactly what a stash contains before applying it. `git stash drop` discards one; `git stash clear` discards them all — both are unrecoverable.'],
      ['git worktree add ../repo-hotfix main', 'Check out another branch in a second directory using the same repository. Perfect for an urgent fix while your main tree is mid-experiment. `git worktree list` and `git worktree remove <path>` manage them.'],
      ['git switch -', 'Jump back to the previous branch. `git switch --detach <sha>` detaches HEAD to inspect or build an old commit; switch back before committing.'],
      ['git stash is not a backup', 'A stash can conflict on pop and is invisible to most people (and tools). For anything longer than minutes, commit it on a WIP branch instead.']
    ],
    tip: 'One repository can feed several worktrees, so parallel work needs neither stashing nor cloning. Commit checkpoints first; stash only as a short-lived pocket.'
  },
  {
    letter: 'K', title: 'Keys, signing & secrets', tag: 'authenticate, don’t paste tokens',
    items: [
      ['ssh-keygen -t ed25519 -C "you@example.com"', 'Create an SSH key pair in `~/.ssh/`; copy the `.pub` file to GitHub/GitLab. Test with `ssh -T git@github.com`. Keep the private key private and passphrase-protected.'],
      ['git config --global gpg.format ssh', 'Then set `user.signingkey ~/.ssh/id_ed25519.pub` and `commit.gpgsign true` to sign every commit with your SSH key. GPG works too (`gpg --full-generate-key`). `git log --show-signature` and `git verify-commit <sha>` check the signature.'],
      ['git config --global credential.helper', 'Choose how HTTPS credentials are stored: `osxkeychain`, `libsecret`, `manager` or a short-lived `cache`. Avoid plaintext `store`; SSH keys or a credential manager are safer.'],
      ['Never commit secrets', 'No `.env`, tokens, private keys or customer data — even in a private repo. Add them to `.gitignore` before the first commit.'],
      ['Leaked a secret?', 'Rotate it first, then clean history with `git filter-repo` (or the provider’s purge tool) and force-push with lease. A removed commit is still reachable in clones, forks and caches — assume it was copied.']
    ],
    tip: 'A secret in Git history is public the moment the repo is shared, and rewriting history does not recall copies. Rotate first, clean second.'
  },
  {
    letter: 'L', title: 'Log, look back & line history', tag: 'history is a searchable database',
    items: [
      ['git log --oneline --graph --decorate --all', 'The everyday map: one line per commit, branch graph, refs, all branches. Add `-20` or `--since="2 weeks ago"` to narrow it.'],
      ['git log -p --follow -- src/main.rs', 'Show patches for commits touching a file, following renames. Add `--stat` for a summary or `-w` to ignore whitespace.'],
      ['git log -S "needle"', 'Pickaxe search: commits that added or removed the number of occurrences of a string — the fastest way to find when a constant, call or bug appeared. `-G<regex>` matches changed lines instead.'],
      ['git log -L 10,30:src/main.rs', 'Trace the history of a line range; `-L :fn_name:file.rs` follows a function. Each step shows the patch that changed those lines.'],
      ['git log --author=ada --grep="fix" --merges', 'Combine filters: author regex, message regex, merge commits only. `--first-parent` walks mainline history without the noise of merged side branches.']
    ],
    tip: 'When a line surprises you, do not delete it yet. `git log -S` and `git blame` usually reveal a constraint you cannot see in the code.'
  },
  {
    letter: 'M', title: 'Merge, conflicts & messages', tag: 'integrate on purpose',
    items: [
      ['git merge feature', 'Integrate another branch. Fast-forward if possible; `--no-ff` records a merge commit and keeps the feature boundary; `--squash` stages one combined change for you to commit without a merge commit.'],
      ['Conflict markers', '`<<<<<<< HEAD`, `=======`, `>>>>>>> feature` appear where both sides changed the same lines. Edit to the final version, delete the markers, `git add <file>`, then `git commit` (or `git merge --continue`). `git merge --abort` returns to before the merge.'],
      ['git checkout --ours <file> / --theirs <file>', 'Take one side for a conflicted file. During a **rebase**, “ours” is the branch you are rebasing onto and “theirs” is your commit being replayed — the labels are often the opposite of what you expect.'],
      ['git config --global rerere.enabled true', 'Reuse recorded resolutions: Git remembers how you resolved a conflict and replays it when the same conflict appears again — invaluable during long rebases.'],
      ['Merge or rebase?', 'Merge preserves what happened and is safe on shared branches. Rebase rewrites your commits onto a new base for a clean linear history — only on branches nobody else has pulled. Pick a team convention and be consistent.']
    ],
    tip: 'A good merge commit message says what was integrated and why. If a merge conflict feels huge, merge the target branch into your feature early and often.'
  },
  {
    letter: 'N', title: 'New repo & never commit junk', tag: 'start clean',
    items: [
      ['git init -b main', 'Start a repository on `main`. Add a remote and publish: `git remote add origin <url>`, then `git push -u origin main`.'],
      ['git status --short --branch', 'Before the first commit, read what will be added. `git add -A` stages everything — including files you meant to ignore. Stage paths you intend, not a blind sweep.'],
      ['First commit checklist', 'Include a `README`, a `.gitignore` for your language, and a licence when you share code. Rust projects ignore `target/`; binaries commit `Cargo.lock`, libraries often do too for reproducible CI.'],
      ['git config --global core.excludesFile ~/.gitignore_global', 'Ignore your personal OS/editor junk (`.DS_Store`, `.idea/`, `.vscode/` if the team prefers) everywhere, without polluting each project’s `.gitignore`.'],
      ['git remote show origin', 'Inspect what `origin` really is: fetch/push URLs, tracked branches, and which local branches are ahead or behind. `git remote prune origin` removes stale remote-tracking branches.']
    ],
    tip: 'A repository is a shared workspace, not a disk backup. Never commit build output, credentials or machine-specific paths — they rot and leak.'
  },
  {
    letter: 'O', title: 'Origin, upstream & other remotes', tag: 'a remote is just a named URL',
    items: [
      ['origin', 'The conventional name for the remote you cloned from — not a keyword. `git remote -v` shows every remote and both URLs; `git remote rename old new` renames one.'],
      ['git remote add upstream <url>', 'On a fork, `upstream` is the original project and `origin` is your fork. Fetch from `upstream`, push to `origin`.'],
      ['git push -u origin feature/login', 'Publish a branch and set its upstream in one go. After that, plain `git push` knows where to go; `push.autoSetupRemote true` makes `-u` the default.'],
      ['git fetch origin && git rebase origin/main', 'Update your local feature onto the latest remote main without a merge commit. Fetch first so you can inspect `origin/main` before rewriting anything.'],
      ['git push origin --delete old-branch', 'Delete a remote branch after its pull request merges. `git remote prune origin` cleans up the stale remote-tracking refs locally.']
    ],
    tip: 'If a push is rejected, fetch and inspect. Do not blindly force: someone may have pushed work you would erase.'
  },
  {
    letter: 'P', title: 'Pull, push & pull requests', tag: 'publication, not backup',
    items: [
      ['git pull --rebase', 'Fetch and replay your local commits on top of the remote branch — no unnecessary merge commits. Set `pull.rebase true` globally if that is your team’s convention; `pull.ff only` refuses divergence instead.'],
      ['git push', 'Send commits to the upstream branch. The first push of a new branch needs `-u origin <branch>`. Pushing is publication: check `git status -sb` and `git diff --staged` before you do it.'],
      ['git push --force-with-lease', 'After you rewrite your own branch (rebase/amend), replace the remote branch only if nobody else pushed meanwhile. Never use bare `--force`, and never force-push `main` or a shared branch.'],
      ['Pull request hygiene', 'Keep the branch focused, sync with `main`, write **what / why / how tested**, link the issue, and make CI green before asking for review. Small PRs get better reviews and merge faster.'],
      ['Review the diff, not the person', 'Read the changed files, ask about trade-offs, suggest concrete alternatives, and separate blocking issues from nits. Approve when the code is better than before, not when it is perfect.']
    ],
    tip: 'Before pushing: `git status -sb`, `git diff --staged`, and run the tests. A clean local state is cheaper than a public correction.'
  },
  {
    letter: 'Q', title: 'Quick checks & quiet queries', tag: 'read the state first',
    items: [
      ['git status -sb', 'Short branch + concise status. The first command in any debugging session and the last before a commit. It tells you branch, upstream, ahead/behind, staged, unstaged and untracked.'],
      ['git diff --check', 'Catch whitespace errors and leftover conflict markers before committing. Cheap, fast, and CI-friendly.'],
      ['git diff --stat / --name-only', 'See the shape of a change without the full patch. `git diff --name-status` adds added/modified/deleted markers — ideal for scripts.'],
      ['git rev-parse --show-toplevel', 'Print the repository root. `git rev-parse --abbrev-ref HEAD` prints the current branch — both are useful in shell prompts and scripts.'],
      ['git log -1 --stat', 'What did my last commit actually contain? A one-command reality check after a rushed commit.']
    ],
    tip: 'Git is fast and local: run the read-only query before the write. `status`, `diff`, `log` and `show` never change anything.'
  },
  {
    letter: 'R', title: 'Rebase, reflog, reset, revert, restore', tag: 'five words, very different outcomes',
    items: [
      ['git rebase main', 'Replay your branch commits on top of the latest `main`. Resolve conflicts, `git add`, then `git rebase --continue`; `--abort` restores the original state. Only rebase commits nobody else has pulled.'],
      ['git reflog', 'A local log of where HEAD has been. Lost a commit after a bad reset or branch deletion? Find its hash in `git reflog` and `git switch -c rescue <sha>`. Reflog saves commits, not uncommitted changes, and is pruned after ~90 days.'],
      ['git reset --soft HEAD~1', 'Move the branch back one commit but keep its changes staged. `--mixed` (default) unstages them; `--hard` discards them from the working tree. Reset rewrites your branch — do not use it on shared history.'],
      ['git revert <sha>', 'Create a new commit that undoes an old one. Safe on public history because it adds rather than rewrites. Reverting a merge needs `-m 1` to choose the mainline parent.'],
      ['git restore <file>', 'Discard working-tree edits for a file (unrecoverable). `git restore --staged <file>` unstages while keeping the edits; `git restore --source=HEAD~1 <file>` brings back an older version.']
    ],
    tip: 'Mnemonic: **reset** moves the branch, **revert** inverts a commit, **restore** rewrites files. Reflog is the undo history for the first one.'
  },
  {
    letter: 'S', title: 'Switch, squash & submodules', tag: 'change branches safely',
    items: [
      ['git switch <branch>', 'Modern branch switching: `-c` creates, `-` returns to the previous branch, `--track origin/feature` creates a local branch tied to a remote. Use `git restore` for files.'],
      ['git switch --orphan docs-site', 'Start a branch with no parent commits — useful for a docs or Pages branch. It clears tracked files from the working tree, so check `git status` before committing.'],
      ['git merge --squash feature', 'Stage the combined effect of a branch without creating a merge commit; then commit once. For local WIP noise, `git rebase -i` with `squash`/`fixup` does the same inside history.'],
      ['git submodule update --init --recursive', 'After cloning a repo with submodules, fetch and check out the pinned commits. A submodule records a commit, not a branch; update it deliberately with `git submodule update --remote`.'],
      ['git sparse-checkout set crates/core', 'Check out only part of a large monorepo. `git sparse-checkout add <path>` extends it and `git sparse-checkout disable` restores the full tree.']
    ],
    tip: 'Prefer a normal branch or a workspace over a submodule unless you truly need a separate repository pinned at a commit.'
  },
  {
    letter: 'T', title: 'Tags, tracking & time travel', tag: 'name releases, read old code',
    items: [
      ['git tag -a v1.2.0 -m "release 1.2.0"', 'Create an annotated tag (a full object with message and date). `git tag -l "v1.*"` lists tags; `git push origin v1.2.0` publishes one, because tags are not pushed by default. `git push --follow-tags` sends annotated tags with commits.'],
      ['git describe --tags --always --dirty', 'Describe the current commit from the nearest tag, plus commit count and hash. Great for build metadata and “which version is this?” moments.'],
      ['git branch -vv / @{u}', '`-vv` shows each branch’s upstream. `git log @{u}..HEAD` lists commits you have that upstream does not; `git log HEAD..@{u}` lists incoming commits.'],
      ['git show <sha>:src/main.rs', 'Read a file at any revision without switching branches. `git show <sha> --stat` summarises what that commit changed.'],
      ['git switch --detach <sha>', 'Temporarily check out an old commit to build or test it. HEAD is detached: create a branch before committing, or `git switch -` to return.']
    ],
    tip: 'Tags are labels on commits, not branches: moving a tag changes what a release name points to. Treat published tags as immutable.'
  },
  {
    letter: 'U', title: 'Upstream, unstage & URL fixes', tag: 'make Git point at the right place',
    items: [
      ['git push -u origin main', 'Set the upstream while pushing. Later `git branch --set-upstream-to=origin/main` changes it without pushing. `git status -sb` then shows `[ahead N]` / `[behind N]`.'],
      ['git restore --staged <file>', 'Unstage a file while keeping your edits. The older equivalent is `git reset HEAD <file>`. To unstage everything: `git restore --staged .`.'],
      ['git remote set-url origin git@github.com:you/repo.git', 'Switch a remote from HTTPS to SSH (or fix a moved repository). Verify with `git remote -v` and test access with `git ls-remote origin`.'],
      ['git ls-remote origin', 'List the remote’s refs and hashes without fetching. Confirms the URL, credentials and whether a branch/tag actually exists on the server.'],
      ['git branch --unset-upstream', 'Remove a branch’s upstream when it points at a deleted or renamed remote branch, then set the correct one.']
    ],
    tip: 'Authentication problems are usually a URL or credential-helper problem, not a Git problem. Inspect `git remote -v` before changing anything else.'
  },
  {
    letter: 'V', title: 'Verify & view', tag: 'trust, but inspect',
    items: [
      ['git show', 'A commit’s metadata and patch in one view. `git show HEAD:path` prints a file at that revision; `git show --stat` gives the summary.'],
      ['git diff --staged && git status', 'The pre-commit verification pair: exactly what is staged, and what is left out. If the diff does not match your intention, fix it before committing.'],
      ['git fsck --full', 'Check repository integrity and list dangling objects. `git fsck --lost-found` writes dangling commits/blobs under `.git/lost-found/` for manual rescue.'],
      ['git verify-commit <sha> / git verify-tag v1.2.0', 'Verify GPG/SSH signatures. `git log --show-signature` shows them inline; a verified signature proves who signed, not that the code is correct.'],
      ['git rev-list --count HEAD', 'Count commits reachable from HEAD. Combine with `git rev-parse HEAD` for build IDs or a quick “how far along is this branch?” check.']
    ],
    tip: 'Review your own staged diff as if a colleague wrote it. You will catch debug prints, stray files and accidental formatting churn before they become history.'
  },
  {
    letter: 'W', title: 'Worktree, WIP & word diff', tag: 'parallel work without chaos',
    items: [
      ['git worktree add ../repo-fix main', 'Check out `main` in a second directory while keeping your current branch untouched. `git worktree list` shows all worktrees; `git worktree remove ../repo-fix` cleans up.'],
      ['WIP commits', 'Commit messy checkpoints on a feature branch (`git commit -m "wip: parser"`) instead of leaving days of work uncommitted. Clean them up with `git rebase -i` before review.'],
      ['git diff --word-diff', 'Review prose, config and long lines by word instead of by line. `git diff -w` ignores whitespace-only changes; `--color-moved` highlights moved code.'],
      ['git diff --stat main...', 'What does my branch change relative to where it diverged? `git diff --name-only main...` lists the files involved.'],
      ['git worktree prune', 'Remove administrative records for worktrees whose directories were deleted manually. Worktrees share objects, so they are cheap — but each checked-out branch must be distinct.']
    ],
    tip: 'A worktree is the clean answer to “I need to fix main while this branch is half-finished” — no stash, no clone, no second repository.'
  },
  {
    letter: 'X', title: 'X-ray & eXclude', tag: 'find the why, keep the junk out',
    items: [
      ['git blame + git log -S + git bisect', 'The X-ray trio: who last touched a line, when a string appeared or disappeared, and which commit introduced a regression. Combine them before deleting mysterious code.'],
      ['git check-ignore -v <path>', 'Reveal the exact `.gitignore` rule ignoring a file. Fix the rule or use `git add -f` only when you are certain the file belongs in the repo.'],
      ['git rm --cached <file>', 'Stop tracking an already-committed file without deleting it locally. Add it to `.gitignore` in the same commit, or it will reappear as untracked.'],
      ['git clean -nd / -ndX', 'Preview untracked files (`-nd`) or ignored files (`-ndX`) before deleting. `git clean -fd` is permanent; never run `-fdx` without knowing exactly what local secrets/build output it will erase.'],
      ['git grep -n "pattern" <rev>', 'Search tracked content at a specific commit or tag, not just your working tree — useful for “did this ever exist?” archaeology.']
    ],
    tip: 'When a file is both tracked and ignored, `.gitignore` loses. Remove it from the index first; only then does the ignore rule take effect.'
  },
  {
    letter: 'Y', title: 'Your setup & your safety net', tag: 'configure once, recover calmly',
    items: [
      ['git config --global user.name / user.email', 'Set the identity that appears in every commit. Use `--local` for a work email inside one repository; `git config --list --show-origin` shows where each value comes from.'],
      ['Sensible defaults', '`init.defaultBranch main`, `pull.rebase true` (if your team rebases), `push.autoSetupRemote true`, `rerere.enabled true`, `core.editor "vim"`. Configure what you understand; don’t cargo-cult a giant config.'],
      ['Aliases', '`git config --global alias.st "status -sb"`, `alias.lg "log --oneline --graph --decorate --all"`, `alias.undo "reset --soft HEAD~1"`. Aliases should make safe commands shorter, not hide dangerous ones.'],
      ['Rescue playbook', 'Wrong commit: `git reset --soft HEAD~1`. Unstage: `git restore --staged <file>`. Discard a file: `git restore <file>`. Lost commit: `git reflog` → `git switch -c rescue <sha>`. Bad merge/rebase: `--abort`. Pushed mistake: `git revert <sha>`.'],
      ['git help <command>', 'The built-in manual, offline. `git help -a` lists commands; `git help -g` lists concept guides such as `revisions` and `glossary`. Read the section about the command you are about to run.']
    ],
    tip: 'Commit before experimenting. Every rescue tool works on commits; almost none can recover uncommitted work you just deleted.'
  },
  {
    letter: 'Z', title: 'Zero surprises before you push', tag: 'zen and the clean tree',
    items: [
      ['Pre-push checklist', '`git status -sb` → correct branch and upstream? `git diff --staged` → exactly the intended change? `git diff --check` → no whitespace/conflict junk? Tests/formatter run? Then push.'],
      ['git archive --format=tar.gz -o ../release.tar.gz v1.2.0', 'Export a clean snapshot of a tag or commit without `.git` — useful for releases, source tarballs and build inputs.'],
      ['git clean -nd', 'Preview untracked junk before removing it. Never run `git clean -fdx` casually: it deletes ignored local files such as `.env`, caches and build output.'],
      ['git gc / git count-objects -vH', 'Housekeeping compacts the object database and reports size. Useful before archiving or when a repo feels heavy; not a substitute for backups.'],
      ['Stop and read', 'When a Git command feels scary, run `git status`, `git diff`, and `git log --oneline -5` first. Most disasters are a missing read, not a missing flag.']
    ],
    tip: 'Git is a safety net only for committed work. Commit small, push deliberately, read before you rewrite, and keep a backup of anything you cannot regenerate.'
  }
];
const LINUX_AZ = [
  {
    letter: 'A', title: 'apt, awk & aliases', tag: 'install, slice, shorten',
    items: [
      ['sudo apt update && sudo apt install <pkg>', 'Refresh package metadata, then install on Debian/Ubuntu. Fedora uses `sudo dnf install`, Arch uses `sudo pacman -S`; `apt search` and `apt show` inspect before installing.'],
      ['awk \'{print $1}\' file', 'Split each line on whitespace and print the first field. `awk -F:\'$3 >= 1000 {print $1}\' /etc/passwd` sets a custom separator and filters — a tiny data language for logs and columns.'],
      ['alias ll=\'ls -lah\'', 'Create a shell shortcut for the current session. Persist it in `~/.bashrc` or `~/.zshrc`; `type ll` confirms whether a name is an alias, function, builtin or binary.'],
      ['apropos <word>', 'Search manual-page descriptions (`man -k`). When you know what you want but not the command name, this is the index. `man 7 signal` reads section 7; section 1 is user commands, 5 is file formats, 8 is admin.']
    ],
    tip: 'Read the install prompt before typing `y`. Package names are not always what they seem, and a removed package can take dependencies with it.'
  },
  {
    letter: 'B', title: 'Bash, background jobs & braces', tag: 'the shell is a language',
    items: [
      ['#!/usr/bin/env bash + set -euo pipefail', 'A portable script header and safety rails: exit on error (`-e`), treat unset variables as errors (`-u`), and make a pipeline fail if any stage fails (`-o pipefail`). Add `IFS=$\'\\n\\t\'` deliberately when parsing lists.'],
      ['cmd & / jobs / fg / bg', '`cmd &` starts a job in the background; `jobs -l` lists jobs; `fg %1` brings one forward; `bg %1` resumes a suspended job. `Ctrl+Z` suspends, `Ctrl+C` interrupts, `Ctrl+D` sends EOF.'],
      ['mkdir -p src/{bin,lib,tests}', 'Brace expansion runs before the command: this makes three directories. `cp config{,.bak}` copies `config` to `config.bak`. Quote braces if you want them literally.'],
      ['bash -x script.sh', 'Trace each command before running it — the quickest way to debug a script. `set -x` inside the script does the same; `bash -n script.sh` only checks syntax.'],
      ['command -v cargo', 'Ask the shell how it would resolve a command. Prefer this to `which` in scripts: it also sees builtins, functions and aliases, and its exit status is reliable.']
    ],
    tip: 'Always quote variable expansions in scripts: `"$file"`, not `$file`. Spaces, globs and empty values are where shell bugs live.'
  },
  {
    letter: 'C', title: 'cd, cat, chmod, curl & cron', tag: 'navigate, edit, schedule',
    items: [
      ['cd - / cd / cd ..', '`cd -` returns to the previous directory; bare `cd` goes home; `cd ..` goes up one. `pwd` prints where you are — useful before any destructive command.'],
      ['cat -n file / cat > file <<\'EOF\'', 'Show a file with line numbers, or write a here-document safely: quoted `\'EOF\'` prevents `$VARS` from expanding inside the text. `less file` is better for long files.'],
      ['chmod +x script.sh', 'Add execute permission. Numeric modes: `644` = owner write/read, group/other read; `755` = directories and executables. `chmod u+x,go-w file` changes selected bits; `chown user:group file` changes ownership.'],
      ['curl -sS URL', 'Fetch a URL quietly but still show errors. `-I` shows headers only, `-o file` saves the body, `-L` follows redirects, and `-X POST -H "Content-Type: application/json" -d @body.json` sends JSON.'],
      ['crontab -e / crontab -l', 'Edit or list your scheduled jobs. Format: minute hour day-of-month month day-of-week command (`0 3 * * * /usr/local/bin/backup`). Modern systems often prefer `systemd` timers (`systemctl list-timers`); containers frequently have no cron at all.']
    ],
    tip: 'Cron has a minimal environment: use absolute paths and log output (`>> /var/log/job.log 2>&1`) instead of assuming your interactive PATH.'
  },
  {
    letter: 'D', title: 'df, du, diff, dig, dmesg & dd', tag: 'diagnose the machine',
    items: [
      ['df -h / df -i', 'Free space by filesystem (`-h` human units) and inode usage (`-i`). A disk can be “full” with free bytes but zero inodes. `du -sh * | sort -h` finds the heavy directories.'],
      ['du -sh target/', 'Summarise disk usage of a path. Rust `target/` directories grow fast; `cargo clean` reclaims the space. `ncdu` gives an interactive browser if installed.'],
      ['diff -u old new / diff -ru dir1 dir2', 'Unified diff for files, recursive diff for directories. For Git-tracked changes prefer `git diff`; `diff` is for everything else.'],
      ['dig example.com +short', 'DNS lookup. `dig example.com MX` asks for mail records; `dig @1.1.1.1 example.com` queries a specific resolver. `nslookup` and `host` are older alternatives.'],
      ['dmesg -T | tail -50', 'Read the kernel ring buffer with human timestamps. OOM kills, USB errors and driver messages land here; `dmesg -w` follows new messages (may need sudo).'],
      ['dd if=image.iso of=/dev/sdX bs=4M status=progress conv=fsync', 'Write a raw image to a device. Extremely destructive: confirm the device with `lsblk -f` first and double-check every letter. `cp image.iso /dev/sdX` is often simpler and safer.']
    ],
    tip: 'Before deleting files to free space, check for deleted-but-open files: `lsof +L1` lists them, and restarting the holding process releases the space.'
  },
  {
    letter: 'E', title: 'echo, env, export & editors', tag: 'environment shapes everything',
    items: [
      ['echo "$PATH" / printf \'%s\\n\' "$var"', '`echo` is fine for quick output; `printf` is safer for arbitrary strings and flags. Always quote variables so empty values and spaces survive.'],
      ['env / export VAR=value', '`env` lists the environment. `export VAR=value` makes a variable visible to child processes; `VAR=value cmd` sets it for one command only. `unset VAR` removes it.'],
      ['$PATH', 'A colon-separated list of directories searched for commands, in order. `export PATH="$HOME/.cargo/bin:$PATH"` puts Cargo first; `type -a cargo` shows every match.'],
      ['nano file / vim file', '`nano`: Ctrl+O saves, Ctrl+X exits. `vim`: `i` inserts, Esc returns to normal mode, `:wq` writes and quits, `:q!` discards, `/word` searches, `dd` deletes a line, `u` undoes. `vimtutor` is a 30-minute guided tour.'],
      ['set -a; source .env; set +a', 'Export every variable defined in a `.env` file for the current shell. Keep `.env` out of Git; prefer explicit config for production and secrets.']
    ],
    tip: '`$EDITOR` is the polite default for Git, `crontab -e` and many CLIs. Set it to the editor you can actually exit from.'
  },
  {
    letter: 'F', title: 'find, files, free & for loops', tag: 'locate and inspect anything',
    items: [
      ['find . -name \'*.rs\' -not -path \'./target/*\'', 'Recursive search by name; `-iname` ignores case, `-type f` selects files, `-mtime -7` means modified in the last seven days, and `-size +10M` finds large files.'],
      ['find . -name \'*.tmp\' -print', 'Always preview with `-print` before acting. Then `-delete` or `-exec rm -i {} +`. `{}` is the path; `+` batches arguments, `\\;` runs once per file.'],
      ['rg \'pattern\' / grep -RIn --exclude-dir=target \'pattern\' .', 'Search file contents. `rg` (ripgrep) is fast and respects `.gitignore`; plain `grep` is everywhere. `-n` line numbers, `-I` skip binaries, `-C 3` context.'],
      ['file mystery / stat file', '`file` guesses the type from magic bytes; `stat` shows size, permissions, inode and timestamps. `realpath` and `readlink -f` resolve paths.'],
      ['free -h', 'Memory and swap overview. “Available” is the useful number, not “free”: Linux uses spare RAM for cache. `vmstat 1` shows ongoing pressure.'],
      ['for f in *.rs; do echo "$f"; done', 'Loop over shell-expanded paths. For arbitrary filenames, use `find ... -print0 | while IFS= read -r -d \'\' f; do ...; done` so spaces and newlines are safe.']
    ],
    tip: 'A filename is not a string you can split on whitespace. Use `-print0` + `xargs -0` or `read -r -d \'\'` when names may contain spaces.'
  },
  {
    letter: 'G', title: 'grep, globs & gzip', tag: 'search text, compress data',
    items: [
      ['grep -RIn \'pattern\' dir/', 'Recursive, ignore binary files, show line numbers. Add `-i` (case), `-v` (invert), `-E` (extended regex), `-l` (filenames only) or `--exclude-dir=target`.'],
      ['rg -t rust \'fn main\'', 'Ripgrep limited to Rust files; `rg -C 2` shows context and `rg --files` lists candidate files. It respects `.gitignore`, so build output stays out of your results.'],
      ['Shell globs: * ? [abc]', 'The shell expands patterns before the program runs: `*.rs`, `file?.txt`, `[abc].log`. Quote a glob to pass it literally (`grep \'a*\' file`). Bash `**` needs `shopt -s globstar`.'],
      ['gzip file / gunzip file.gz', 'Compress a file in place (it becomes `file.gz`) or decompress it. `zcat file.gz | less` reads compressed text without writing a temporary file. Use `tar` for directories.'],
      ['git grep / git ls-files', 'Search only tracked files at a revision. `git grep -n pattern HEAD~5` is history-aware and ignores untracked build noise.']
    ],
    tip: 'Prefer `rg` for everyday searching and `grep -R` on minimal systems. Both beat `find | xargs grep` for readability.'
  },
  {
    letter: 'H', title: 'Help, history, htop & head/tail', tag: 'ask the machine',
    items: [
      ['man <command> / <command> --help', 'Read the manual. `man -k <word>` searches descriptions; `help cd` explains shell builtins (which have no binary man page); `tldr <cmd>` gives examples if installed.'],
      ['history / !! / !123', 'List recent commands; `!!` repeats the last one (as in `sudo !!`); `!123` repeats history entry 123; `history | grep ssh` finds an old invocation. `Ctrl+R` is faster for reverse search.'],
      ['htop / top', 'Interactive process viewers: CPU, memory, load and per-process usage. In `htop`, F6 sorts, F9 kills, `/` filters. `top -o %CPU` works almost everywhere.'],
      ['head -n 20 file / tail -n 20 file', 'First or last 20 lines. `tail -f app.log` follows a growing file; `tail -F` survives log rotation. Stop with `Ctrl+C`.'],
      ['hostname / hostnamectl', 'Print the machine name; `hostnamectl` shows OS, kernel and virtualisation details on systemd systems. Useful when you are unsure which box you are on.']
    ],
    tip: 'When a command surprises you, read `man <command>` before searching the web. The section numbers (1 user, 5 formats, 8 admin) point to the right page.'
  },
  {
    letter: 'I', title: 'IP, interfaces, id & interrupts', tag: 'who am I, what is listening',
    items: [
      ['ip addr / ip route / ip link', 'Modern network inspection: addresses, routes and interfaces. `ip -br a` gives a compact view; `ifconfig` and `route` are legacy. `ip neigh` shows the ARP/neighbour table.'],
      ['id / whoami / groups', 'Your user id, group memberships and effective identity. `sudo -l` lists what you may run as root. `sudo usermod -aG docker "$USER"` adds a group, but you must log in again for it to take effect.'],
      ['ss -tulpn', 'Listening TCP/UDP sockets with process names (`-p` may need sudo). “Address already in use” → `lsof -i :8080` or `ss -tulpn | grep 8080`, then decide whether to stop the process or change ports.'],
      ['nc -vz host 443', 'Test whether a TCP port is reachable. `curl -I https://host` checks HTTP; `ping` checks ICMP, which many networks block. `dig` checks DNS (D).'],
      ['Ctrl+C / Ctrl+Z / Ctrl+D', 'SIGINT interrupts, SIGTSTP suspends, EOF closes stdin. `kill -l` lists signals; SIGTERM (15) asks politely, SIGKILL (9) cannot be caught and should be a last resort.']
    ],
    tip: 'Before killing a process on a port, check what it is: `ps -p <pid> -o pid,user,etime,cmd`. It may be the service you are trying to test.'
  },
  {
    letter: 'J', title: 'Jobs, journalctl & jq', tag: 'background work and structured logs',
    items: [
      ['jobs -l / fg %1 / bg %1', 'Manage jobs in the current shell. `Ctrl+Z` suspends the foreground job, `bg %1` resumes it in the background, `fg %1` brings it back. `disown` removes it from the job table.'],
      ['nohup cargo run --release > app.log 2>&1 &', 'Keep a process alive after the terminal closes, with output captured. Better still, run long-lived services under `systemd` or `tmux`; `nohup` is a blunt tool.'],
      ['journalctl -u ssh -f', 'Follow one service’s logs on a systemd machine. `journalctl -b -p err` shows this boot’s errors; `--since "10 min ago"`, `-n 100` and `-xe` are everyday flags. Add `--user` for user services.'],
      ['jq \'.dependencies\' file.json', 'Query and transform JSON. `jq -r \'.[] | .name\'`, `jq \'keys\'`, `curl ... | jq .` — indispensable for APIs and config. `yq` handles YAML.'],
      ['jq -e \'.ok == true\' response.json', 'Use `-e` to turn a query into an exit status: useful in scripts and CI. `jq empty` validates JSON syntax.']
    ],
    tip: 'Pipe API responses through `jq` instead of reading raw JSON. If the endpoint returns an error, `jq` shows the structure immediately.'
  },
  {
    letter: 'K', title: 'Kill, keys & kernel', tag: 'stop safely, move fast',
    items: [
      ['kill <pid> / kill -9 <pid>', 'SIGTERM (15) asks a process to exit and lets it clean up. SIGKILL (9) is immediate and unblockable — use it only when TERM fails. `pgrep -af pattern` finds PIDs; `pkill -f pattern` signals by command line.'],
      ['Shell editing keys', '`Ctrl+R` reverse search, `Ctrl+A`/`Ctrl+E` start/end, `Ctrl+W` delete word, `Ctrl+U`/`Ctrl+K` cut to start/end, `Ctrl+Y` yank back, `Alt+B`/`Alt+F` move by word, `Tab` complete, `Alt+.` insert the last argument.'],
      ['uname -a / uname -r', 'Kernel name, release, architecture and build. `lsmod` lists loaded kernel modules; `lspci` and `lsusb` list hardware. Driver errors usually appear in `dmesg`.'],
      ['ssh-keygen -t ed25519', 'Generate a modern SSH key. `ssh-copy-id user@host` installs the public key. Keep `~/.ssh` at mode 700 and private keys at 600 — SSH refuses keys that are too open.'],
      ['ssh -T git@github.com', 'Test SSH authentication without opening a shell. `ssh -v` adds debug output; `~/.ssh/config` gives hosts aliases, ports and identity files so commands stay short.']
    ],
    tip: 'Never `kill -9` a database or build server first. Send TERM, wait, read the logs — then escalate only if the process is genuinely stuck.'
  },
  {
    letter: 'L', title: 'ls, less, links, lsof & lsblk', tag: 'look closely',
    items: [
      ['ls -lah / ls -lt / ls -li', 'Long listing with human sizes and hidden files, newest first, or with inode numbers. `ls -d */` lists directories only; `ls -l` shows symlink targets.'],
      ['less file', 'Pager for long output: `/pattern` searches, `n`/`N` next/previous, `g`/`G` start/end, `F` follows like `tail -f`, `q` quits. Pipe command output through `less -R` to keep colours.'],
      ['ln -s target link', 'Create a symlink; `ln target link` creates a hard link. `readlink -f link` resolves the real path. A symlink stores a path, so moving its target breaks it.'],
      ['lsof -i :3000 / lsof +L1', 'Which process holds a port, and which deleted files are still open (a classic “disk full but du says otherwise”). `lsof -p <pid>` lists one process’s files.'],
      ['lsblk -f / df -h', 'Block devices, filesystems, UUIDs and mountpoints. Check `lsblk` before `dd`, `mkfs` or `mount`; check `df -h` before blaming the application for “no space”.'],
      ['ldd target/release/app', 'Show a binary’s dynamic library dependencies. If a Rust binary fails on another machine with a missing `.so`, this and `file` are the first diagnostics; a musl/static build avoids the issue.']
    ],
    tip: 'When `df` says full but `du` disagrees, look for deleted open files (`lsof +L1`) or another mount hidden under a directory.'
  },
  {
    letter: 'M', title: 'Man, mkdir, mount & make', tag: 'make the machine usable',
    items: [
      ['man 5 crontab / man -k', 'Read a specific section: 1 user commands, 5 file formats, 7 conventions, 8 admin. `man -k` searches descriptions. `man man` explains the manual itself.'],
      ['mkdir -p a/b/c / mv old new', 'Create parents as needed; move or rename. `mv` within one filesystem is a rename (instant); across filesystems it copies and deletes. Use `mv -i` or `-n` when overwriting matters.'],
      ['findmnt / mount | column -t', 'Show mounted filesystems clearly. `sudo mount /dev/sdb1 /mnt/data` mounts manually; `/etc/fstab` makes it persistent. Always `umount` before unplugging.'],
      ['make -j"$(nproc)"', 'Build with all CPU cores. `make -n` dry-runs the commands. Rust projects use Cargo, but C dependencies and `cc`/`bindgen` still depend on a working C toolchain and linker.'],
      ['mtr example.com', 'Combines ping and traceroute into a live per-hop view. `mtr --report` gives a one-shot summary; useful when “the network is slow” needs evidence.']
    ],
    tip: 'For a “target is busy” unmount, find the user: `lsof +f -- /mnt/data` or `fuser -vm /mnt/data`. A shell sitting in the directory counts.'
  },
  {
    letter: 'N', title: 'nohup, nice, ncdu, nmap & nproc', tag: 'background, priority, inventory',
    items: [
      ['nohup cmd > app.log 2>&1 &', 'Detach a process from the terminal and capture both streams. For anything important, use `tmux`, `systemd`, or a process supervisor instead.'],
      ['nice -n 10 cargo build / renice -n 5 -p <pid>', 'Lower CPU priority so a build does not starve interactive work. `ionice` adjusts disk priority. Priorities are hints, not hard limits.'],
      ['ncdu /path', 'Interactive disk-usage browser: navigate directories, sort by size, delete deliberately. Install it if missing; it beats guessing with `du` on a full disk.'],
      ['nmap -p 80,443 <host>', 'Probe open ports on systems you own or are authorised to test. For your own machine, `ss -tulpn` is faster and safer. Unauthorised scanning is not a debugging technique.'],
      ['nproc', 'Number of processing units available to the current process. `make -j"$(nproc)"` and parallel test runners use it; `nproc --all` shows all installed CPUs.']
    ],
    tip: 'Backgrounding is not supervision: if the machine reboots, your `nohup` process is gone. Services that must survive belong in systemd or a container orchestrator.'
  },
  {
    letter: 'O', title: 'Operators: pipes, redirects & logic', tag: 'compose small commands',
    items: [
      ['cmd1 | cmd2', 'Send stdout of the first command to stdin of the second. `stderr` is not included unless you add `2>&1` or use `|&`. Example: `cargo test 2>&1 | tee test.log`.'],
      ['> / >> / < / 2> / &>', '`>` overwrites a file, `>>` appends, `<` reads stdin, `2>` redirects stderr, and `&>` sends both streams (Bash). Use `tee` when you want output on screen and in a file.'],
      ['&& / || / ;', '`a && b` runs b only if a succeeds; `a || b` runs b only if a fails; `a ; b` always runs b. `set -o pipefail` makes a pipeline fail when any stage fails, not just the last.'],
      ['$(cmd) / $((1 + 2)) / $?', 'Command substitution, arithmetic expansion, and the exit status of the last command (0 = success). `if ! cmd; then ...; fi` is the explicit form.'],
      ['cmd <<\'EOF\'', 'A here-document feeds multi-line text to stdin until a line containing `EOF`. Quote the delimiter to stop `$VARS` and backticks from expanding.']
    ],
    tip: 'A shell pipeline is a contract: each program reads stdin and writes stdout. Small tools compose because they agree on text streams.'
  },
  {
    letter: 'P', title: 'Processes, ports, permissions & packages', tag: 'know what is running',
    items: [
      ['ps aux / ps -p <pid> -o pid,etime,cmd', 'Snapshot processes. `ps aux` shows all users; the `-o` form focuses on one PID. `pgrep -af pattern` finds by command line; `pstree -p` shows parent/child relationships.'],
      ['pwd / pushd / popd', 'Print the working directory, or use a directory stack: `pushd /tmp` changes and remembers, `popd` returns. `cd -` is the simple two-directory version.'],
      ['sudo apt install / sudo dnf install / sudo pacman -S', 'Package managers for Debian/Ubuntu, Fedora/RHEL and Arch. Find which package owns a file with `dpkg -S /path` or `rpm -qf /path`; remove unused deps with `apt autoremove`.'],
      ['ping -c 4 host / curl -I URL', 'Basic reachability checks. ICMP may be blocked, so an HTTP HEAD request or `nc -vz host port` is often a better test of the service you care about.'],
      ['printf \'%s\\n\' "$var"', 'Portable formatted output; safer than `echo` for strings starting with `-` or containing backslashes. `printf \'%q\\n\' "$var"` quotes a value for shell reuse in Bash.']
    ],
    tip: '`ps` shows a moment; `top`/`htop` show change. When a process is stuck, inspect its state, open files (`lsof`) and stack (`strace`) before killing it.'
  },
  {
    letter: 'Q', title: 'Query & queue: sockets, timers, resolution', tag: 'ask precise questions',
    items: [
      ['ss -tulpn', 'Listening TCP/UDP sockets with numeric addresses and owning processes. `ss -tnp state established` shows connections; `lsof -i :8080` answers “who owns this port?”.'],
      ['systemctl list-timers --all', 'Upcoming and elapsed systemd timers, with next run and unit. `crontab -l` lists your cron jobs; `at` schedules a one-off if installed.'],
      ['systemd-run --on-active=1h /usr/local/bin/job', 'Schedule a transient timer without editing files — handy for “run this once in an hour”. `systemd-run --user` runs it in the user manager.'],
      ['type -a cargo / command -v cargo', 'Resolve a name: alias, function, builtin or binary — and all matches in PATH order. `which` only searches binaries, so it can mislead.'],
      ['journalctl -f / dmesg -w', 'Follow service logs or kernel messages live. Stop with `Ctrl+C`; filter first (`-u service`, `-p err`) so the stream is readable.']
    ],
    tip: '“Port in use”, “command not found”, “permission denied” and “no space left” all have exact queries. Learn the query and the error stops being mysterious.'
  },
  {
    letter: 'R', title: 'rm safety, rsync, rg, read & reverse search', tag: 'delete and copy carefully',
    items: [
      ['rm -i / rm -r / rm -rf', '`rm` has no trash can. `-i` prompts, `-r` recurses, `-f` forces. In scripts, guard variables: `rm -rf -- "${DIR:?}"` refuses to run if `DIR` is empty. Preview with `ls` or `find` first.'],
      ['rsync -avhn --delete src/ dest/', 'A dry run (`-n`) of a mirror copy: `-a` preserves metadata, `-v` is verbose, `-h` human sizes. A trailing slash on `src/` means “contents”, not the directory itself. Remove `-n` only after reading the plan.'],
      ['rg \'pattern\' / rg -t rust -C 3', 'Fast recursive search that respects `.gitignore`. `-t rust` limits file types, `-C 3` adds context, `-l` lists files, `--files` lists candidates.'],
      ['read -r -p "Continue? [y/N] " ans', 'Prompt and read one line without backslash mangling. Check with `case "$ans" in y|Y) ... ;; *) exit 1 ;; esac`. In loops, use `while IFS= read -r line; do ...; done < file`.'],
      ['Ctrl+R', 'Reverse-search shell history as you type. Press again for older matches, `Ctrl+G` cancels, Enter runs. `history | grep <word>` is the non-interactive equivalent.']
    ],
    tip: 'There is no undo for `rm`, `rsync --delete` or `git clean -f`. Make the destructive command the last step after a dry run, not the first experiment.'
  },
  {
    letter: 'S', title: 'sudo, ssh, sed, sort, systemctl & strace', tag: 'admin without fear',
    items: [
      ['sudo <cmd> / sudo -u <user> <cmd>', 'Run one command with elevated privileges; `sudo -i` opens a root shell (use sparingly). `sudo -l` shows what you may run. Edit sudoers with `visudo`, never directly.'],
      ['ssh user@host / scp file user@host:/path/', 'Remote shell and file copy. `ssh -p 2222`, `-i key` and `-v` adjust port, identity and debugging. Prefer `rsync` for repeated or partial copies; `~/.ssh/config` makes hosts short and consistent.'],
      ['sed -i \'s/old/new/g\' file', 'In-place text replacement (GNU sed). Preview without `-i` first; keep a backup with `-i.bak`; on macOS/BSD use `sed -i \'\'`. For structured edits, prefer an editor or a purpose-built tool.'],
      ['sort -h / sort -u / uniq -c', '`sort -h` understands human sizes, `-u` deduplicates, `-k2 -n` sorts by a numeric field. `uniq -c` only collapses adjacent duplicates, so `sort file | uniq -c | sort -rn` is the frequency idiom.'],
      ['systemctl status ssh', 'Inspect a service; `sudo systemctl restart ssh`, `enable --now`, and `list-units --failed` are the daily verbs. User services use `systemctl --user`. `journalctl -u <unit>` reads its logs.'],
      ['strace -f -p <pid> / strace -c cmd', 'Trace system calls: files opened, sockets connected, errors returned. `-f` follows threads, `-c` summarises counts and time. Perfect for “why is this binary touching that file?”.'],
    ],
    tip: 'On a remote machine, always verify SSH access in a second session before changing firewall or SSH configuration. Locking yourself out is a classic.'
  },
  {
    letter: 'T', title: 'tar, tail, tmux, tee, time & tree', tag: 'archives, sessions, measurement',
    items: [
      ['tar -czf archive.tar.gz dir/', 'Create a gzip archive. `tar -xzf archive.tar.gz` extracts; `tar -tzf archive.tar.gz` lists contents; `-C /dest` extracts elsewhere. Modern `tar -xf` auto-detects compression; `.tar.xz` uses `-J`, zstd uses `--zstd`.'],
      ['tar -tzf archive.tar.gz | head', 'List before extracting. Never extract an untrusted archive blindly into your working directory — inspect paths, then extract into an empty directory to avoid path traversal surprises.'],
      ['tmux new -s work', 'Terminal multiplexer: detach with `Ctrl+B d`, reattach with `tmux attach -t work`, list with `tmux ls`. Split panes left/right with `Ctrl+B %` or top/bottom with `Ctrl+B "`. Survives SSH disconnects; pair it with `nohup` knowledge (J).'],
      ['cargo test 2>&1 | tee test.log', 'Show output and save it at once. `tee -a` appends; `sudo tee /etc/file >/dev/null` writes a root-owned file without running an editor as root.'],
      ['time cargo build --release', 'Measure real, user and system time. For serious CLI benchmarking use `hyperfine` with warmups and repeated runs; a single `time` is a hint, not a result.'],
      ['tree -L 2 -a', 'A visual directory tree two levels deep, including hidden files. May need installing; `find . -maxdepth 2` is the portable alternative.']
    ],
    tip: 'A tarball is not a backup until you have restored something from it. Test extraction into a temporary directory before trusting it.'
  },
  {
    letter: 'U', title: 'uname, uptime, ufw, uniq, ulimit & umount', tag: 'limits and edges',
    items: [
      ['uname -a / uptime / free -h', 'Kernel and architecture, system uptime plus load averages, and memory/swap. Load average counts runnable and uninterruptible tasks; compare it to CPU count, not to a magic number.'],
      ['sort file | uniq -c | sort -rn', 'Count adjacent duplicates after sorting, then rank by frequency. `uniq -d` shows only duplicated lines; `uniq -u` only unique ones.'],
      ['sudo ufw status verbose', 'Check the firewall. `sudo ufw allow OpenSSH` before `sudo ufw enable`, especially on a remote box. `ufw` is a friendly front end; `nft`/`iptables` are underneath.'],
      ['ulimit -n / ulimit -a', 'Open-file limit and all resource limits for the current shell. “Too many open files” → raise `LimitNOFILE` in the systemd unit or shell config, and check for leaked descriptors.'],
      ['umount /mnt/data', 'Unmount cleanly. “Target is busy” → find the user with `lsof +f -- /mnt/data` or `fuser -vm /mnt/data`; close shells/editors and retry. `umount -l` is a last resort.'],
      ['sudo usermod -aG <group> "$USER"', 'Add yourself to a group (e.g. `docker`, `sudo`, `video`). Existing sessions keep old group IDs; log out and back in. Verify with `id`.']
    ],
    tip: 'Load average, open-file limits and disk space explain most “the server is slow” reports before any application code is involved.'
  },
  {
    letter: 'V', title: 'vim, visudo, vmstat & variables', tag: 'edit safely, observe load',
    items: [
      ['vim file', 'Modes matter: `i` insert, `Esc` normal, `v` visual, `:` command. `:w` save, `:q` quit, `:wq` both, `:q!` discard, `u` undo, `Ctrl+R` redo, `/word` search, `dd` delete line, `yy` yank, `p` paste, `:%s/old/new/g` replace all. `vimtutor` teaches the rest.'],
      ['visudo', 'The only safe way to edit `/etc/sudoers`: it locks the file and validates syntax before saving. A malformed sudoers can lock you out of root. Use `visudo -c` to check without editing.'],
      ['vmstat 1 / iostat -xz 1', 'Sample CPU, memory, swap and I/O every second. `vmstat` is everywhere; `iostat` comes with sysstat. Rising `wa` means processes are waiting on disk.'],
      ['VAR=value / export VAR / "${VAR:-default}"', 'Set a shell variable, export it to children, and provide a default. `"${VAR:?message}"` aborts when unset; `"$@"` preserves argument boundaries in scripts.'],
      ['-v / --version', 'Most tools accept `-v` for verbose output (`curl -v`, `ssh -v`, `cp -v`) and `--version` to print the version. Read the actual version before debugging a tool-specific bug.']
    ],
    tip: 'For system config, use the validator (`visudo -c`, `nginx -t`, `sshd -t`). A syntactically valid file that locks you out is still an outage.'
  },
  {
    letter: 'W', title: 'wc, which, watch, wget & whoami', tag: 'count, resolve, observe, fetch',
    items: [
      ['wc -l file', 'Count lines (`-w` words, `-c` bytes). Count Rust code: `find . -name \'*.rs\' -not -path \'./target/*\' -print0 | xargs -0 wc -l | tail -1`; `tokei` gives a nicer language breakdown.'],
      ['which cargo / type -a cargo', 'Locate an executable, or resolve aliases/functions/builtins. `which -a` lists every PATH match; `command -v` is the script-safe query.'],
      ['watch -n 2 \'ss -tulpn\'', 'Rerun a command every two seconds; `-d` highlights changes. Quote the command so the shell does not expand it early. Great for logs, ports, disk and process counts.'],
      ['wget URL / wget -c URL', 'Download a file; `-c` continues a partial download, `-O name` chooses the output name, `-q` is quiet. `curl -O URL` is the common alternative.'],
      ['whoami / w / last -n 5', 'Your effective username, who is logged in and what they are doing, and recent logins. `id` adds groups and IDs; `who` is the older, simpler login list.']
    ],
    tip: '`which` is not a shell resolver. Use `type -a` or `command -v` when an alias or function could shadow the binary.'
  },
  {
    letter: 'X', title: 'xargs, xclip, xz & chmod +x', tag: 'turn text into actions',
    items: [
      ['find . -name \'*.tmp\' -print0 | xargs -0 rm -i', 'Convert stdin into command arguments. `-0` pairs with `-print0` to survive spaces/newlines; `-n 1` runs once per item, `-P 4` runs four in parallel, `-r` avoids running on empty input (GNU). Swap `rm` for `echo` to preview.'],
      ['xargs -I{} echo "item: {}"', 'Use a placeholder for each input item, e.g. `rg -l \'TODO\' | xargs -I{} mv {} {}.bak`. Check the generated command before running anything destructive.'],
      ['xclip -selection clipboard < file', 'Copy stdin to the X11 clipboard (`xclip -o > file` pastes). Wayland uses `wl-copy`/`wl-paste`; servers without a display have neither.'],
      ['xz -dk file.xz / xzcat file.xz | less', 'Decompress keeping the original (`-d`, `-k`), or stream decompressed text. `xz -9` compresses harder at the cost of time and memory. `zstd` is a faster modern alternative.'],
      ['chmod +x script.sh', 'Make a script executable; start it with `#!/usr/bin/env bash`. If you see `/usr/bin/env: \'bash\\r\': No such file or directory`, the file has Windows CRLF endings — strip them with `sed -i \'s/\\r$//\'` or `dos2unix`.']
    ],
    tip: 'Preview every generated command. `xargs` turns filenames into arguments, and a quoting mistake can turn a harmless list into a destructive one.'
  },
  {
    letter: 'Y', title: 'yq, yes, yum & yank', tag: 'structured data and fast editing',
    items: [
      ['yq \'.jobs.build\' .github/workflows/ci.yml', 'Query or edit YAML/JSON from the command line (mikefarah yq). `yq -i` writes in place; preview first. For `Cargo.toml`, `cargo metadata` or `cargo add` understands the format better than a generic YAML tool.'],
      ['yes | sudo apt install <pkg>', '`yes` repeats a line forever (or a chosen string) into the command’s stdin, here answering every prompt with “y”. Many tools also have a `--yes`/`-y` flag — prefer it where possible, and preview what will be installed or removed first. The pipe ends when the command exits.'],
      ['sudo yum install <pkg>', 'Package manager on older RHEL/CentOS/Fedora; modern Fedora uses `dnf`. Query installed packages with `rpm -qa | grep <name>`, and owning files with `rpm -qf /path`.'],
      ['Ctrl+Y / Alt+D / Ctrl+W', 'Shell yank and word editing: cut with `Ctrl+U`/`Ctrl+K`/`Ctrl+W`, paste back with `Ctrl+Y`, delete forward with `Alt+D`, move by word with `Alt+B`/`Alt+F`. These make long commands editable instead of retyped.']
    ],
    tip: 'Use `-i` with `yq`/`sed` only after a dry run. A structured file is easy to rewrite and just as easy to corrupt.'
  },
  {
    letter: 'Z', title: 'zip, zcat, zsh, zoxide & Ctrl+Z', tag: 'finish cleanly',
    items: [
      ['zip -r archive.zip dir/', 'Create a ZIP; `unzip -l archive.zip` lists it and `unzip archive.zip -d out/` extracts into a directory. ZIP is common for sharing with non-Unix systems; `tar` is the Unix default.'],
      ['zcat file.gz | less', 'Read gzip data without creating an uncompressed file. `zgrep \'pattern\' file.gz` searches it, `zless` pages it, `xzcat`/`zstdcat` do the same for other compressors.'],
      ['Ctrl+Z → bg / fg / jobs', '`Ctrl+Z` suspends the foreground process (SIGTSTP), it does not kill it. Resume in the background with `bg %1`, bring it back with `fg %1`, and list with `jobs`.'],
      ['zsh / zoxide / fzf', 'Optional upgrades: `zsh` with completion plugins, `zoxide` for smarter `cd` (`z proj`), and `fzf` for fuzzy history/files (`Ctrl+R`, `Ctrl+T`, `Alt+C`). Install only what you will learn.'],
      ['Zero-drama shutdown', 'Before rebooting or handing off: `git status -sb`, `df -h`, `free -h`, `ps aux --sort=-%cpu | head`, and check for unsaved work. The best cleanup is knowing what is running.']
    ],
    tip: 'A clean exit is part of the job: commit your work, stop what you started, read the logs, and leave the next person a machine that explains itself.'
  }
];

const ANNEX = {
  git: {
    label: 'GIT A–Z',
    title: 'Git, from add to zip',
    entries: GIT_AZ,
    intro: 'Version control is how a codebase survives you. Learn the three trees, the daily loop, and the rescue moves before you need them.',
    primer: {
      title: 'Before A–Z: the three trees',
      lines: [
        '**Working tree → index → repository.** `git add` stages a snapshot in the index; `git commit` records it and moves `HEAD`.',
        '**The daily loop:** `git status -sb` → `git diff` → `git add -p` → `git diff --staged` → `git commit -m "…"` → `git push`.',
        '**Two safe rules:** never rewrite history others have pulled (use `revert`, not `reset`), and when updating your own branch use `--force-with-lease`, never bare `--force`.'
      ]
    }
  },
  linux: {
    label: 'LINUX A–Z',
    title: 'The shell, from apt to zsh',
    entries: LINUX_AZ,
    intro: 'The compiler is one command in a much larger toolbox. These are the commands, operators and safety habits that turn a terminal into a workshop.',
    primer: {
      title: 'Before A–Z: shell grammar',
      lines: [
        '**A command is a program plus arguments.** `cmd -flag value`; `man cmd` explains both. Shell builtins (`cd`, `export`) are different from binaries and have their own help.',
        '**Pipes and redirects are the API.** `a | b` connects stdout to stdin; `>` writes a file; `2>&1` merges stderr; `&&` chains only on success. Quote `"$vars"` and prefer `set -euo pipefail` in scripts.',
        '**Exit codes are truth.** `$?` is 0 for success and non-zero for failure. Read errors before retrying, preview destructive commands, and never paste a `sudo rm -rf` you do not understand.'
      ]
    }
  }
};
  return { GIT_AZ, LINUX_AZ, ANNEX };

});
