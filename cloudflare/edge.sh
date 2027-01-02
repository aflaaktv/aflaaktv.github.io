#!/usr/bin/env bash
# Addresses that are not pages: short ones, the missing page, lists and key files. Use: bash edge.sh https://aflaak.tv
u=$1; out=$(for p in / /ar /ar/ /de/articles /lang/de/articles/ /no-such-page-here/ /robots.txt /sitemap-index.xml /sitemap.xml /rss.xml /google4ebab4a7fe38f816.html /404.html /new.json /articles/dark-matter/ /ar/articles/dark-matter/ /guess/ /map/ /community/ /search/ /topics/ancient-history/rome/ /ar/topics/ancient-history/rome/ /ko/topics/ancient-history/maya/ /sitemap-en.xml; do curl -s -m 20 -o /tmp/o -w "$p %{http_code} %{content_type} %{redirect_url} %{size_download} %{time_total}\n" "$u$p"; done
for x in http://aflaak.tv/ar/ http://www.aflaak.tv/ https://www.aflaak.tv/ar/; do curl -s -m 20 -o /dev/null -w "$x %{http_code} %{redirect_url}\n" $x; done
curl -s -m 20 -D - -o /dev/null "$u/" | tr -d '\r' | grep -iE '^(HTTP|server|cf-|cache-control|content-encoding|x-|access-control|via|set-cookie)')
echo "::notice title=edge::$(printf '%s' "$out" | awk 'BEGIN{ORS="%0A"}1')"
