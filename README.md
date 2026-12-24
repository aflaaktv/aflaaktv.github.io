# AFLAAK documentary studio website

The site is built with Astro and Tailwind and published as static HTML on GitHub Pages. No visitor account, server, or paid service is needed to read the site.

## Update the journal or video library

1. Download and extract `aflaak-source.zip`. Use Node.js 22 or newer and run `npm ci`.
2. Add or edit Markdown in `src/content/articles/`. Keep titles and descriptions specific; verify sources and links. Update the video library in `src/site.js` and static images in `public/media/`.
3. Run `npm run dev` for a local preview, then `npm run build`. `SITE_URL` sets the canonical origin (default `https://aflaaktv.github.io`), and `BASE_PATH` is available when deploying to a project subpath.
4. Check the built website locally with `npm run preview`. Zip the **contents** of `dist` as `aflaak-site.zip`, then replace the site's artifact and the source ZIP in the main branch. The Pages workflow publishes the reviewed build.

The Orion image and processing credits are on the linked NASA Science release. The site uses the AFLAAK logo and the existing AFLAAK YouTube thumbnails. Fonts are self-hosted, open-license packages; their licenses are in the source archive. Video links open on YouTube and are not loaded automatically.
