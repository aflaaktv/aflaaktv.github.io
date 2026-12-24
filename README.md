# aflaak.tv

The website of the AFLAAK documentary channel: articles, rated claims and sources for every film, discoveries, a sky machine and a map, in 44 languages. A static site made with Astro and published on GitHub Pages.

- `content/videos/`: one file for each film, with its article, claims and sources. A film with `held: true` stays off the site.
- `content/news/`: one file for each story.
- `src/data/`: texts of the interface, translated titles and chapters, photo credits.
- `backend/`: the comments and visits service for Google Apps Script.

`npm ci && npm run build && npm run check` makes the site in `dist/`. A push to `main` publishes it. The site before December 2026 is kept in the branch `old-site`.

Photographs belong to their authors and keep their own licences: see https://aflaak.tv/credits/.
