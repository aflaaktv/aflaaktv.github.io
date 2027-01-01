#!/usr/bin/env bash
# What the world sees after the name server change: the registry, big public resolvers, the site.
d=aflaak.tv; say() { echo "::notice title=$1::$(printf '%s' "$2" | awk 'BEGIN{ORS="%0A"}1')"; }
tld=$(dig +short NS tv. | head -1)
say registry "$(dig +norecurse @$tld $d NS +noall +authority +answer)"
say resolvers "$(for r in 1.1.1.1 8.8.8.8 9.9.9.9 208.67.222.222; do echo "$r NS: $(dig +short @$r $d NS | sort | tr '\n' ' ') A: $(dig +short @$r $d A | sort | tr '\n' ' ') MX: $(dig +short @$r $d MX | sort | tr '\n' ' ') send: $(dig +short @$r send.mail.$d CNAME) rsend: $(dig +short @$r rsend.mail.$d CNAME) dkim: $(dig +short @$r resend._domainkey.mail.$d TXT | md5sum | cut -c1-8) zoho: $(dig +short @$r zmail._domainkey.$d TXT | md5sum | cut -c1-8)"; done)"
say site "$(for u in https://$d/ https://www.$d/ https://$d/ar/ https://$d/articles/dark-matter/; do curl -s -o /dev/null -w "$u %{http_code} %{redirect_url} %{remote_ip}\n" $u; done)"
