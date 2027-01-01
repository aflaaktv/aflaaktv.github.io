#!/usr/bin/env bash
# Puts the packed site on Cloudflare. The key is never printed. Without a key nothing happens, so GitHub Pages goes on alone.
set -euo pipefail
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then echo "::notice title=Cloudflare::no key, only GitHub Pages was published"; exit 0; fi
list=$(curl -sS -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" 'https://api.cloudflare.com/client/v4/accounts?per_page=5')
id=$(jq -r 'if (.result | length) == 1 then .result[0].id else empty end' <<< "$list")
[ -n "$id" ] || { echo "::error title=Cloudflare::the key does not open exactly one account (it may have ended): $(jq -c '{n: (.result | length), errors}' <<< "$list")"; exit 1; }
echo "::add-mask::$id"; export CLOUDFLARE_ACCOUNT_ID=$id
for try in 1 2 3; do npx wrangler deploy > deploy.txt 2>&1 && { echo "::notice title=Cloudflare::published, $(grep -iE 'success' deploy.txt | head -1 | cut -c1-200)"; exit 0; }; sleep $((try * 15)); done
echo "::error title=Cloudflare::$(grep -iE 'error|code' deploy.txt | head -5 | tr '\n' ' ' | cut -c1-900)"; exit 1
