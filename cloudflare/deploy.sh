#!/usr/bin/env bash
# Puts the trial on its own workers.dev address and records the processor time of a few hundred pages. The key is never printed.
set -euo pipefail
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then echo "::notice title=deploy::no key yet, nothing was deployed"; exit 0; fi
api() { curl -sS -X "$1" -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" -H 'Content-Type: application/json' ${3:+--data "$3"} "https://api.cloudflare.com/client/v4$2"; }
fail() { echo "::error title=deploy::$1"; exit 1; }
list=$(api GET '/accounts?per_page=5')
id=$(jq -r 'if (.result | length) == 1 then .result[0].id else empty end' <<< "$list")
[ -n "$id" ] || fail "the key does not open exactly one account: $(jq -c '{n: (.result | length), errors}' <<< "$list")"
echo "::add-mask::$id"; export CLOUDFLARE_ACCOUNT_ID=$id
name=$(api GET "/accounts/$id/workers/subdomain" | jq -r '.result.subdomain // empty')
if [ -z "$name" ]; then
  for want in aflaak aflaak-tv aflaak-site; do
    name=$(api PUT "/accounts/$id/workers/subdomain" "{\"subdomain\":\"$want\"}" | jq -r '.result.subdomain // empty'); [ -n "$name" ] && break
  done
fi
[ -n "$name" ] || fail 'no workers.dev name for the account'
npx wrangler deploy > deploy.txt 2>&1 || fail "$(grep -iE 'error|code' deploy.txt | head -5 | tr '\n' ' ' | cut -c1-900)"
url="https://aflaak-trial.$name.workers.dev"; echo "url=$url" >> "$GITHUB_OUTPUT"
echo "::notice title=deploy::live at $url $(grep -iE 'uploaded|startup' deploy.txt | tr '\n' ' ' | cut -c1-500)"
# A new address needs a moment before it answers.
for i in $(seq 1 30); do [ "$(curl -s -o /dev/null -w '%{http_code}' "$url/articles/dark-matter/" || true)" = 200 ] && break; sleep 5; done
timeout 120 npx wrangler tail aflaak-trial --format json > tail.json 2> tail.txt & t=$!
sleep 10
find ../dist -path '*articles*' -name index.html | shuf -n 250 --random-source=<(yes) | sed 's#^../dist##; s#index.html$##' | while read -r p; do curl -s -o /dev/null -H 'accept-encoding: gzip' "$url$p" || true; sleep 0.15; done
sleep 8; kill $t 2>/dev/null || true; wait $t 2>/dev/null || true
node speed.mjs cpu tail.json
[ -s tail.json ] || echo "::notice title=tail::$(head -c 400 tail.txt | tr '\n' ' ')"
