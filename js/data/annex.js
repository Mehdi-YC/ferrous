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

  /* ============================================================
     The 20% toolkit: eight questions per tool cover most days.
     Each answer is a command block plus one short explanation.
     ============================================================ */
  const GIT_QUESTIONS = [
    {
      id: 'status',
      q: 'How do I see what changed before I commit?',
      commands: ['git status -sb', 'git diff'],
      a: 'Status shows the working tree; `git diff` shows unstaged lines. Add `--staged` to inspect what is about to be committed.'
    },
    {
      id: 'commit',
      q: 'How do I save a small, clean commit?',
      commands: ['git add -p', 'git commit -m "Explain the why"'],
      a: 'Stage only the hunks that belong together, then commit. Small commits are easy to review and revert.'
    },
    {
      id: 'log',
      q: 'How do I read the recent history?',
      commands: ['git log --oneline --graph --decorate -10'],
      a: 'One line per commit with branches and tags drawn in. Change `-10` to see more.'
    },
    {
      id: 'branch',
      q: 'How do I start a branch and publish it?',
      commands: ['git switch -c feat/name', 'git push -u origin HEAD'],
      a: 'Keep each change on its own branch; `-u` makes later pushes just `git push`.'
    },
    {
      id: 'amend',
      q: 'How do I fix my last commit before pushing?',
      commands: ['git add -p', 'git commit --amend --no-edit'],
      a: 'Amend adds staged changes to the last commit. Only rewrite commits nobody else has pulled.'
    },
    {
      id: 'revert',
      q: 'How do I undo a commit that is already shared?',
      commands: ['git revert <sha>'],
      a: 'Revert makes a new commit that reverses the chosen one, so shared history stays intact. Never force-push over it.'
    },
    {
      id: 'stash',
      q: 'How do I switch tasks without committing half-finished work?',
      commands: ['git stash push -m "wip"', 'git stash pop'],
      a: 'Park tracked and staged changes, switch branches, then pop them back when you return.'
    },
    {
      id: 'sync',
      q: 'How do I bring `main`’s latest changes into my branch?',
      commands: ['git fetch origin', 'git rebase origin/main'],
      a: 'Replay your commits on top of the latest `main`. On a shared branch, use `git merge origin/main` instead.'
    }
  ];

  const LINUX_QUESTIONS = [
    {
      id: 'look',
      q: 'Where am I, and what is in this directory?',
      commands: ['pwd', 'ls -lah'],
      a: '`pwd` prints the working directory; `ls -lah` shows permissions, sizes, and hidden files in a human-readable list.'
    },
    {
      id: 'find',
      q: 'How do I find a file or a line of text?',
      commands: ['find . -name "*.rs"', 'grep -rn "TODO" .'],
      a: '`find` matches paths by name; `grep -r` searches inside files. Try `rg` when it is installed for faster searches.'
    },
    {
      id: 'docs',
      q: 'How do I check a command’s flags without guessing?',
      commands: ['man git', 'git status --help'],
      a: '`man` opens the manual; `--help` prints a quick usage summary in the terminal.'
    },
    {
      id: 'pipes',
      q: 'How do I capture output and errors in one log?',
      commands: ['./build.sh > build.log 2>&1', 'echo $?'],
      a: '`>` captures stdout, `2>&1` sends stderr to the same place, and `$?` tells you whether it succeeded.'
    },
    {
      id: 'script',
      q: 'How do I stop a shell script from failing silently?',
      commands: ['set -euo pipefail', 'echo "$HOME"'],
      a: 'Exit on errors, reject unset variables, and fail pipelines. Always quote variable expansions.'
    },
    {
      id: 'port',
      q: 'How do I see what is using a port and stop it?',
      commands: ['lsof -i :3000', 'kill 12345'],
      a: '`lsof` lists the process holding the port; pass its PID to `kill`. Use `kill -9` only when it will not exit.'
    },
    {
      id: 'perms',
      q: 'How do I make a script runnable or a secret private?',
      commands: ['chmod +x deploy.sh', 'chmod 600 .env'],
      a: 'Add execute permission for scripts; keep secrets readable only by their owner.'
    },
    {
      id: 'env',
      q: 'How do I set an environment variable?',
      commands: ['export RUST_LOG=debug', 'RUST_BACKTRACE=1 cargo run'],
      a: '`export` lasts for the current shell; prefixing one command keeps the variable local to that run.'
    }
  ];

  const ANNEX = {
    git: {
      label: 'Git',
      questions: GIT_QUESTIONS
    },
    linux: {
      label: 'Linux',
      questions: LINUX_QUESTIONS
    }
  };

  return { GIT_QUESTIONS, LINUX_QUESTIONS, ANNEX };
});
