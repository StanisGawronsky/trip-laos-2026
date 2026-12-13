#!/bin/sh
# Buduje aplikację i publikuje dist/ na gałęzi gh-pages (GitHub Pages).
set -e
cd "$(dirname "$0")/.."
npm run build
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -qm "Publikacja $(date '+%Y-%m-%d %H:%M')"
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' \
  push -qf https://github.com/StanisGawronsky/trip-laos-2026.git gh-pages
rm -rf .git
echo "Opublikowano: https://stanisgawronsky.github.io/trip-laos-2026/"
