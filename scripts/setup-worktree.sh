#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
git_dir="$(git rev-parse --absolute-git-dir)"
common_dir="$(git rev-parse --path-format=absolute --git-common-dir)"

with_lock() {
  local timeout="$1" file="$2"
  shift 2
  if [[ "$(uname -s)" == Darwin ]]; then
    lockf -k -t "$timeout" "$file" "$@"
  else
    flock -w "$timeout" "$file" "$@"
  fi
}

with_lock 240 "$git_dir/sapsford-tech-install.lock" pnpm install --frozen-lockfile >&2
with_lock 30 "$common_dir/sapsford-tech-port.lock" pnpm node scripts/configure-worktree.mjs
