#!/bin/zsh
# Copie dans public/images/ia/ l'image que l'application Gemini vient d'ouvrir en aperçu.
# Usage : outils/prendre-image.sh nom-sans-extension
setopt null_glob
T=$(getconf DARWIN_USER_TEMP_DIR)
f=$(ls -t "$T"/*.jpeg "$T"/*.jpg "$T"/*.png 2>/dev/null | head -1)
[ -z "$f" ] && { echo "aucune image en aperçu"; exit 1; }
dest="$(dirname "$0")/../public/images/ia/$1.jpg"
sips -s format jpeg -s formatOptions 88 "$f" --out "$dest" >/dev/null && sips -g pixelWidth -g pixelHeight "$dest" | tail -2 | tr '\n' ' ' && echo "<- $(basename "$f")"
