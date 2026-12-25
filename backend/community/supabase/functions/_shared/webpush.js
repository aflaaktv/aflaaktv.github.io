// Web Push without packages: a message locked for one device (RFC 8291, aes128gcm) and the signature that shows the delivery service who sends it (VAPID, RFC 8292). Only the browser's own WebCrypto is used.
const enc = new TextEncoder(), S = crypto.subtle, CURVE = { name: 'ECDH', namedCurve: 'P-256' }, SIGN = { name: 'ECDSA', namedCurve: 'P-256' };
export const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const join = (...l) => { const r = new Uint8Array(l.reduce((a, x) => a + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length; } return r; };
const hkdf = async (salt, key, info, n) => new Uint8Array(await S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await S.importKey('raw', key, 'HKDF', false, ['deriveBits']), n * 8));
// A new pair: the public half as browsers want it, the private one as text for the vault.
export async function pair() { const k = await S.generateKey(SIGN, true, ['sign', 'verify']); return { pub: b64(await S.exportKey('raw', k.publicKey)), priv: JSON.stringify(await S.exportKey('jwk', k.privateKey)) }; }
export async function lock(text, key, auth) {
  const theirs = un64(key), me = await S.generateKey(CURVE, true, ['deriveBits']), mine = new Uint8Array(await S.exportKey('raw', me.publicKey)), salt = crypto.getRandomValues(new Uint8Array(16));
  const shared = new Uint8Array(await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', theirs, CURVE, false, []) }, me.privateKey, 256));
  const ikm = await hkdf(un64(auth), shared, join(enc.encode('WebPush: info\0'), theirs, mine), 32), cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const body = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv: nonce }, await S.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), join(enc.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, body);
}
export async function pass(endpoint, priv, from) {
  const j = JSON.parse(priv), pub = b64(join(new Uint8Array([4]), un64(j.x), un64(j.y))), part = (o) => b64(enc.encode(JSON.stringify(o))), t = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: from })}`;
  const sig = await S.sign({ name: 'ECDSA', hash: 'SHA-256' }, await S.importKey('jwk', { kty: 'EC', crv: 'P-256', x: j.x, y: j.y, d: j.d }, SIGN, false, ['sign']), enc.encode(t)); return `vapid t=${t}.${b64(sig)}, k=${pub}`;
}
