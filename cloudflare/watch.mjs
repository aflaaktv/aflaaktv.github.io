// How many page openings Cloudflare counted today, out of the 100,000 a day that cost nothing. Above 70,000 the run fails, so that it is seen.
const key = process.env.CLOUDFLARE_API_TOKEN, day = new Date().toISOString().slice(0, 10), api = 'https://api.cloudflare.com/client/v4';
if (!key) { console.log('no key'); process.exit(0); }
const ask = async (path, body) => (await fetch(api + path, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) })).json();
const id = (await ask('/accounts?per_page=5')).result?.[0]?.id, r = await ask('/graphql', { query: 'query($a: string, $s: string, $e: string) { viewer { accounts(filter: { accountTag: $a }) { workersInvocationsAdaptive(limit: 1000, filter: { datetime_geq: $s, datetime_leq: $e }) { sum { requests errors } } } } }', variables: { a: id, s: `${day}T00:00:00Z`, e: new Date().toISOString() } });
const rows = r.data?.viewer?.accounts?.[0]?.workersInvocationsAdaptive; if (!rows) { console.log('::error title=Cloudflare::no figures: ' + JSON.stringify(r.errors ?? r).slice(0, 300)); process.exit(1); }
const sum = (k) => rows.reduce((n, x) => n + x.sum[k], 0), n = sum('requests');
console.log(`::${n > 70000 ? 'error' : 'notice'} title=Cloudflare::${n} of 100,000 page openings today, ${sum('errors')} with an error`); process.exitCode = n > 70000 ? 1 : 0;
