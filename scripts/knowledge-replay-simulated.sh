#!/usr/bin/env bash
# Replay the register tests on a simulated publication (INC-017, INC-018).
# Moves only the local remote-tracking ref, and puts it back. Nothing is pushed.
set -euo pipefail
next=$(realpath "$1")
ref=refs/remotes/origin/mcp/state/current
published=$(git rev-parse --verify "$ref^{commit}")
index=$(mktemp -u)
full=$(mktemp -d)
trap 'git update-ref "$ref" "$published"; rm -f "$index"; rm -rf "$full"' EXIT
export GIT_DIR; GIT_DIR=$(git rev-parse --absolute-git-dir)
GIT_INDEX_FILE=$index git read-tree "$published"
(cd "$next" && GIT_INDEX_FILE=$index GIT_WORK_TREE=$next git add --force --ignore-removal knowledge)
tree=$(GIT_INDEX_FILE=$index git write-tree)
commit=$(GIT_AUTHOR_NAME=simulation GIT_AUTHOR_EMAIL=simulation@localhost GIT_COMMITTER_NAME=simulation GIT_COMMITTER_EMAIL=simulation@localhost \
  git commit-tree "$tree" -p "$published" -m 'simulated publication')
unset GIT_DIR
git update-ref "$ref" "$commit"
echo "SIMULATED_ON $published"
# Files the publisher leaves unchanged come from the previous publication.
git archive "$commit" knowledge | tar -x -C "$full"
node --test "$full/knowledge/discovery/query.test.mjs"
node --test tests/knowledge-projection.test.mjs tests/exploitation-recipes.test.mjs tests/osint-dictionary-audit.test.mjs
