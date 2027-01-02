// Hands out the pages that pack.mjs put together. Photos, styles, data and the home pages never come here: Cloudflare serves those by itself.
import langs from './langs.json';
const known = new Set(langs), plain = new Set(['/404.html', '/google4ebab4a7fe38f816.html']);
export default {
  async fetch(request, env) {
    const url = new URL(request.url), test = url.hostname.endsWith('.workers.dev');
    // "no-transform" keeps Cloudflare from writing its own scripts into a page; the page's own rules would block them anyway.
    const base = { 'x-content-type-options': 'nosniff', 'access-control-allow-origin': '*', 'cache-control': 'max-age=600, no-transform', ...(test ? { 'x-robots-tag': 'noindex, nofollow', 'content-security-policy': "connect-src 'self'; form-action 'self'" } : {}) }, html = { ...base, 'content-type': 'text/html; charset=utf-8' };
    const answer = (body, init) => new Response(request.method === 'HEAD' ? null : body, init), asset = (p) => env.ASSETS.fetch(new URL(p, url)), go = (to) => new Response(null, { status: 301, headers: { ...base, location: to } });
    if (url.protocol === 'http:' && url.hostname === 'aflaak.tv') return go(`https://aflaak.tv${url.pathname}${url.search}`);
    // GitHub renews the certificate of the copy it keeps through this folder.
    if (url.pathname.startsWith('/.well-known/') && !test) return fetch(request);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('', { status: 405, headers: { ...base, allow: 'GET, HEAD' } });
    const lost = async () => answer((await asset('/404')).body, { status: 404, headers: { ...html, 'cache-control': 'max-age=60, no-transform' } });
    if (plain.has(url.pathname)) return answer((await asset(url.pathname.slice(0, -5))).body, { headers: html });
    const p = url.pathname.replace(/\/index\.html$/, '/');
    if (p === '/') return answer((await asset('/')).body, { headers: html });
    if (!/^(\/[A-Za-z0-9._-]+)+\/?$/.test(p) || p.startsWith('/_p/')) return lost();
    const parts = p.split('/').filter(Boolean), lang = known.has(parts[0]) ? parts.shift() : '', slash = p.endsWith('/');
    if (!parts.length) return slash ? answer((await asset(p)).body, { headers: html }) : go(`${p}/${url.search}`);
    const pack = await asset(`/_p/${parts.join('/')}.pack`);
    if (!pack.ok) return lost();
    const all = await pack.arrayBuffer(), n = new DataView(all).getUint32(0, true), found = JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, n)))[lang];
    if (!found) return lost();
    if (!slash) return go(`${p}/${url.search}`);
    const [at, length, mark] = found, head = { ...html, etag: `W/"${mark}"`, vary: 'Accept-Encoding' };
    if ((request.headers.get('if-none-match') ?? '').includes(mark)) return new Response(null, { status: 304, headers: head });
    const body = new Uint8Array(all, 4 + n + at, length);
    // Cloudflare rewrites Accept-Encoding; what the reader's browser asked for is in cf.clientAcceptEncoding.
    if (!/gzip|\*/.test(request.cf?.clientAcceptEncoding ?? request.headers.get('accept-encoding') ?? '')) return answer(new Response(body).body.pipeThrough(new DecompressionStream('gzip')), { headers: head });
    return answer(body, { encodeBody: 'manual', headers: { ...head, 'content-encoding': 'gzip' } });
  },
};
