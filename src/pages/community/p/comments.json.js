// Which comments the pages of the posts hold, for the check for changes (scripts/community-changed.mjs), and when the site was built.
import { marks } from '../../../community/pages.js';
export async function GET() { return new Response(JSON.stringify({ built: new Date().toISOString(), comments: await marks() }), { headers: { 'Content-Type': 'application/json' } }); }
