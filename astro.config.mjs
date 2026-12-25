import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://aflaak.tv',
  trailingSlash: 'always',
  build: { format: 'directory', assets: '_a', inlineStylesheets: 'never' },
  // Every font stays a file of its own: the page's security rules refuse fonts written inside the style sheet.
  // The trial copy of the community (src/community/demo.js) is left out of every ordinary build.
  vite: { build: { assetsInlineLimit: 0 }, define: { __TRIAL__: JSON.stringify(process.env.PUBLIC_AFLAAK_COMMUNITY === 'demo') } },
  devToolbar: { enabled: false },
});
