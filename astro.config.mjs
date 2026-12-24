import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://aflaak.tv',
  trailingSlash: 'always',
  build: { format: 'directory', assets: '_a', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
});
