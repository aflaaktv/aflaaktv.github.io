// Asks the service how many points the players of a day had (backend/community: public.place). With a code the visitor's own points are added, once.
import { community } from '../community/config.js';
export async function placeOf(day, points, code) {
  if (community.demo) return globalThis.AFLAAK_PLACE?.(day, points, code) ?? null;
  try { const r = await fetch(`${community.url}/rest/v1/rpc/place`, { method: 'POST', headers: { apikey: community.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_day: day, p_points: points, ...(code ? { p_code: code } : {}) }), credentials: 'omit', referrerPolicy: 'no-referrer' }); return r.ok ? await r.json() : null; } catch { return null; }
}
