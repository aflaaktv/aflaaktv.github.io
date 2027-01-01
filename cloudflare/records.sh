#!/usr/bin/env bash
# Are all records of the domain the same at the new name servers as at the present ones? Use: records.sh <new server> [<new server>]
d=aflaak.tv; old=curitiba.ns.porkbun.com; bad=0; out=""
get() { dig +short +norecurse +time=4 +tries=3 "@$1" "$2" "$3" | grep -v '^;' | tr 'A-Z' 'a-z' | sort; }
while read -r name type; do
  n=$d; [ "$name" = @ ] || n=$name.$d
  was=$(get $old $n $type); [ "$type" = CNAME ] || true
  for s in "$@"; do now=$(get "$s" $n $type)
    if [ -n "$was" ] && [ "$was" = "$now" ]; then out+="same $name $type ($(wc -l <<< "$was"))"$'\n'; else bad=1; out+="DIFFERENT $name $type at $s | was: $was | now: $now"$'\n'; fi
  done
done <<'L'
@ A
www CNAME
@ MX
@ TXT
zmail._domainkey TXT
resend._domainkey.mail TXT
send.mail CNAME
rsend.mail CNAME
_github-pages-challenge-aflaaktv TXT
L
echo "::notice title=records::$(printf '%s' "$out" | sed 's/%/%25/g' | awk 'BEGIN{ORS="%0A"}1')"; exit $bad
