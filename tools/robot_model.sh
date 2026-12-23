#!/usr/bin/env bash
# Reproduce the browser recognizer files. Repack model/ for vosk-browser.
set -euo pipefail
out="$PWD/gravity/listen"
mkdir -p "$out"
tmp=$(mktemp -d)
cd "$tmp"
file=vosk-model-small-en-us-0.15
checksum=30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498
for host in 'https://alphacephei.com/vosk/models' 'https://huggingface.co/rhasspy/vosk-models/resolve/main/en'; do
  if curl --proto '=https' --proto-redir '=https' -fsSL --max-time 80 --retry 1 "$host/$file.zip" -o us.zip && echo "$checksum  us.zip" | sha256sum -c -; then
    break
  fi
done
echo "$checksum  us.zip" | sha256sum -c -
unzip -q us.zip
mv "$file" model
test -s model/am/final.mdl && test -s model/graph/HCLr.fst
tar --sort=name --owner=0 --group=0 --numeric-owner --mtime='2020-01-01 00:00:00Z' --format=ustar -cf - model | gzip -n -6 > "$out/en-us-0.15.tar.gz"
npm pack vosk-browser@0.0.8 --ignore-scripts --silent
echo 'fd16fc7e64c935d7a79cf07c8f67d84232b6485376a59144af8a234979a9a4b4  vosk-browser-0.0.8.tgz' | sha256sum -c -
tar -xOf vosk-browser-0.0.8.tgz package/dist/vosk.js > "$out/vosk-0.0.8.js"
sha256sum "$out/en-us-0.15.tar.gz" "$out/vosk-0.0.8.js"
wc -c "$out/en-us-0.15.tar.gz" "$out/vosk-0.0.8.js"
