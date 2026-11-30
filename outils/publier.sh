#!/bin/zsh
# Construit la version en ligne et la publie sur GitHub Pages (branche gh-pages du dépôt).
# Usage : outils/publier.sh
set -e
cd "$(dirname "$0")/.."
DEPOT=$(git remote get-url origin)
npm run build
cd dist
touch .nojekyll
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="luche777" -c user.email="luche777@users.noreply.github.com" commit -q -m "Publication du $(date '+%d/%m/%Y %H:%M')"
git push -q -f "$DEPOT" gh-pages
rm -rf .git
echo "Publié : la mise à jour est visible en ligne dans une à deux minutes."
