#!/usr/bin/env bash
# Used by .github/workflows/release-page.yml. TEST=true only looks.
set -euo pipefail
W=$(mktemp -d)
public() { # 0: the film can be watched by everyone, 1: it cannot, 2: YouTube gave no clear answer
  local c; c=$(curl -s -o "$W/o" -w '%{http_code}' -m 20 "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=$1" || true)
  case "$c" in 200) return 0;; 400|401|403|404) return 1;; *) echo "YouTube answered $c"; return 2;; esac
}
gh api "repos/$GH_REPO/releases?per_page=50" --jq '.[] | select(.draft and (.tag_name | startswith("held-"))) | .id' > "$W/ids"
echo "$(wc -l < "$W/ids") waiting"
while read -r id; do
  asset=$(gh api "repos/$GH_REPO/releases/$id" --jq '.assets[] | select(.name == "page.tgz") | .id')
  rm -rf "$W/page"; mkdir "$W/page"
  gh api -H 'Accept: application/octet-stream' "repos/$GH_REPO/releases/assets/$asset" > "$W/page.tgz"
  tar -xzf "$W/page.tgz" -C "$W/page" --no-same-owner
  video=$(jq -r .video "$W/page/manifest.json"); at=$(date -d "$(jq -r .at "$W/page/manifest.json")" +%s); page=$(jq -r .page "$W/page/manifest.json")
  if [ -e "$page" ]; then echo "$id: already in the site"; continue; fi
  if [ "${TEST:-}" = true ]; then
    r=0; public "$video" || r=$?; echo "$id: $(( (at - $(date +%s)) / 60 )) minutes to go, film: $([ $r = 0 ] && echo public || echo "not public ($r)")"
    node scripts/release.mjs "$W/page" > /dev/null; echo "$(git status --short | wc -l) changes"; git checkout -q . ; git clean -fdq; continue
  fi
  left=$(( at - $(date +%s) )); if [ $left -gt 19000 ]; then echo "$id: too early"; continue; fi
  if [ $left -gt 0 ]; then echo "$id: waiting $left seconds"; sleep $left; fi
  unclear=0
  while :; do
    r=0; public "$video" || r=$?
    [ $r = 0 ] && break
    if [ $r = 2 ]; then unclear=$((unclear + 1)); else unclear=0; fi
    [ $unclear -ge 30 ] && { echo "$id: no clear answer for ten minutes after its time; going on"; break; }
    [ $(( $(date +%s) - at )) -gt 14400 ] && { echo "$id: the film is still not public four hours after its time"; exit 1; }
    sleep 20
  done
  git config user.name AFLAAK; git config user.email contact@aflaak.tv
  for try in 1 2 3 4 5; do
    git fetch -q origin main; git reset -q --hard origin/main; git clean -fdq
    node scripts/release.mjs "$W/page" > /dev/null
    git add -A; git commit -q -m "$(jq -r .message "$W/page/manifest.json")"
    if git push -q origin HEAD:main; then break; fi
    [ $try = 5 ] && exit 1; sleep 5
  done
  gh api -X POST "repos/$GH_REPO/actions/workflows/publish-pages.yml/dispatches" -f ref=main
  echo "$id: added, publishing started"
done < "$W/ids"
