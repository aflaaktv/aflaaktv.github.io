// "Read this page in …" in every language, for the hint that src/scripts/site.js shows to a reader of another language.
import { langs } from '../../data/langs.js';
import { ui } from '../../data/ui.js';
export const GET = () => new Response(JSON.stringify(Object.fromEntries(langs.map((l) => [l.code, ui[l.code].suggest]))), { headers: { 'Content-Type': 'application/json' } });
