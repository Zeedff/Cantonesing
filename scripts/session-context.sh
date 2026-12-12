#!/usr/bin/env bash
set -uo pipefail

root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$root" || exit 0

echo "## CantoneSing session context"
echo

if [ -f docs/STATUS.md ]; then
  sed -n '1,80p' docs/STATUS.md
else
  echo "(docs/STATUS.md missing)"
fi

echo
echo "## Git"
git status --short --branch 2>/dev/null || true
git log --oneline -5 2>/dev/null || true

echo
echo "## Active OpenSpec changes"
if [ -d openspec/changes ]; then
  find openspec/changes -mindepth 1 -maxdepth 1 -type d ! -name archive -printf '%f\n' 2>/dev/null | sort
else
  echo "(openspec not initialized)"
fi
