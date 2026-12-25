// Which posts have a page of their own, and in which languages; the community's lists link to those pages. `state` is the mark that the check for changes compares.
import { posts, state } from '../../../community/pages.js';
export async function GET() { return new Response(JSON.stringify({ state: await state(), pages: Object.fromEntries((await posts()).map((p) => [p.id, p.langs])) }), { headers: { 'Content-Type': 'application/json' } }); }
