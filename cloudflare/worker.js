// Hands out the pages that pack.mjs put together. Photos, styles and the home pages never come here: Cloudflare serves those by itself.
import langs from './langs.json';
const known = new Set(langs);
// The trial may not reach any other server: no visit is counted, nothing is written to the community, the letter or the votes.
const trial = { 'x-robots-tag': 'noindex, nofollow', 'content-security-policy': "connect-src 'self'; form-action 'self'" };
export default {
  async fetch(request, env) {
    const url = new URL(request.url), extra = env.TRIAL ? trial : {};
    const text = (body, status, more) => new Response(body, { status, headers: { ...extra, ...more } });
    if (request.method !== 'GET' && request.method !== 'HEAD') return text('', 405, { allow: 'GET, HEAD' });
    const lost = async () => {
      const r = await env.ASSETS.fetch(new URL('/404', url));
      return new Response(request.method === 'HEAD' ? null : r.body, { status: 404, headers: { ...extra, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'max-age=60' } });
    };
    const p = url.pathname.replace(/\/index\.html$/, '/');
    if (!/^(\/[A-Za-z0-9._-]+)+\/?$/.test(p) || p.startsWith('/_p/')) return lost();
    const parts = p.split('/').filter(Boolean), lang = known.has(parts[0]) ? parts.shift() : '';
    if (!parts.length) return lost();
    const pack = await env.ASSETS.fetch(new URL(`/_p/${parts.join('/')}.pack`, url));
    if (!pack.ok) return lost();
    const all = await pack.arrayBuffer(), n = new DataView(all).getUint32(0, true);
    const found = JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, n)))[lang];
    if (!found) return lost();
    if (!p.endsWith('/')) return text(null, 301, { location: p + '/' + url.search });
    const [at, length, mark] = found, etag = `W/"${mark}"`, head = { ...extra, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'max-age=600', etag, vary: 'Accept-Encoding' };
    if ((request.headers.get('if-none-match') ?? '').includes(mark)) return new Response(null, { status: 304, headers: head });
    const body = new Uint8Array(all, 4 + n + at, length);
    // Cloudflare rewrites Accept-Encoding; what the reader's browser asked for is in cf.clientAcceptEncoding.
    if (!/gzip|\*/.test(request.cf?.clientAcceptEncoding ?? request.headers.get('accept-encoding') ?? ''))
      return new Response(request.method === 'HEAD' ? null : new Response(body).body.pipeThrough(new DecompressionStream('gzip')), { headers: head });
    return new Response(request.method === 'HEAD' ? null : body, { encodeBody: 'manual', headers: { ...head, 'content-encoding': 'gzip' } });
  },
};
