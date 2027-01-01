#!/usr/bin/env bash
# Reads the public records of the domain and the live site's own answers. Use: domain.sh [name server to ask]
d=aflaak.tv; ns=${1:+@$1}
say() { echo "::notice title=$1::$(printf '%s' "$2" | sed 's/%/%25/g' | awk 'BEGIN{ORS="%0A"}1')"; }
ask() { dig +noall +answer +time=3 $ns "$1" "$2"; }
say apex "$(for t in NS SOA A AAAA CNAME ALIAS MX TXT CAA DS HTTPS; do ask $d $t 2> /dev/null; done)"
names="www rsend.mail em mail send send.mail rsmtp resend._domainkey resend._domainkey.mail mail.mail _dmarc _dmarc.mail zmail._domainkey zoho._domainkey default._domainkey google._domainkey s1._domainkey s2._domainkey k1._domainkey _github-pages-challenge-aflaaktv _github-challenge-aflaaktv _mta-sts mta-sts _smtp._tls default._bimi autodiscover autoconfig webmail smtp imap pop ftp blog shop api app dev test ns1 ns2 _acme-challenge links click email zohoverify $(printf 'random-%s' $RANDOM)"
say names "$(for n in $names; do for t in A AAAA CNAME MX TXT; do ask $n.$d $t; done; done | sort -u)"
for u in https://$d/ http://$d/ https://www.$d/ https://$d/ar https://$d/index.html https://$d/google4ebab4a7fe38f816.html https://$d/404.html https://$d/nothing-here/ https://$d/sitemap.xml https://$d/rss-en.xml https://$d/manifest.webmanifest https://$d/photo/aidesk-800.webp https://$d/find/en.json https://$d/sw.js https://$d/robots.txt; do echo "$u | $(curl -sI --compressed "$u" | tr -d '\r' | grep -iE '^(HTTP|location|content-type|cache-control|strict|access-control|x-|content-encoding|server:)' | grep -viE 'x-(served|cache|timer|fastly|github|proxy)' | tr '\n' ';')"; done > h.txt
say answers "$(cat h.txt)"
say certificate "$(echo | openssl s_client -connect $d:443 -servername $d 2> /dev/null | openssl x509 -noout -issuer -enddate -ext subjectAltName)"
