import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://aflaak.tv',
  trailingSlash: 'always',
  build: { format: 'directory', assets: '_a', inlineStylesheets: 'never' },
  // Every font stays a file of its own: the page's security rules refuse fonts written inside the style sheet.
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
