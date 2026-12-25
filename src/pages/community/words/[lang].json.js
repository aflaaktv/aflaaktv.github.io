// The community's words in one language, for the reader's browser (src/community/strings.js asks for them).
import { words } from '../../../community/strings.js';
import { own } from '../../../community/words.js';
export const getStaticPaths = () => Object.keys(words).map((lang) => ({ params: { lang } }));
export const GET = ({ params }) => new Response(JSON.stringify(own[params.lang] ?? words[params.lang]), { headers: { 'Content-Type': 'application/json' } });
