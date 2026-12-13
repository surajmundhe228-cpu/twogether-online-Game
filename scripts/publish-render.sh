#!/usr/bin/env bash
# Prepare a GitHub repository for the Render Blueprint deploy.
# Requires git. Repository creation needs the GitHub CLI (gh) signed in.
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v git >/dev/null 2>&1; then
  echo "git is not installed. Install it, or upload the folder to GitHub by hand (see DEPLOY.md)."
  exit 1
fi

if [ ! -d .git ]; then
  git init
  echo "Initialised a git repository."
fi

git add -A

if git rev-parse --verify HEAD >/dev/null 2>&1; then
  if ! git diff --cached --quiet; then
    echo "There are uncommitted changes. Commit them first, then run this script again."
    exit 1
  fi
else
  if ! git config user.email >/dev/null 2>&1 || [ -z "$(git config user.email)" ]; then
    echo "Set your git identity first, for example:"
    echo '  git config user.name "Your Name"'
    echo '  git config user.email "you@example.com"'
    exit 1
  fi
  git commit -m "CUBLE GAME"
fi

if ! command -v gh >/dev/null 2>&1; then
  cat <<'EOF'
The GitHub CLI (gh) is not installed, so this script cannot create the remote.

Do one of these:
  1. Create a private repo at https://github.com/new, then:
       git branch -M main
       git remote add origin https://github.com/YOUR_NAME/cuble-game.git
       git push -u origin main
  2. Or install gh from https://cli.github.com/, run `gh auth login`,
     then run this script again.

After the push, open Render:
  https://dashboard.render.com/select-repo?type=blueprint
EOF
  exit 0
fi

gh auth status

if ! git remote get-url origin >/dev/null 2>&1; then
  gh repo create cuble-game --private --source=. --remote=origin
fi

git branch -M main
git push -u origin main

REPO_URL="$(gh repo view --json url -q .url)"
echo ""
echo "Repository: $REPO_URL"
echo "Open the Render Blueprint:"
echo "  https://render.com/deploy?repo=$REPO_URL"
