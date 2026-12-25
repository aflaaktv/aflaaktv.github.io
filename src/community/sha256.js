// SHA-256 of a short text (under 120 bytes, plain letters), first 32 bits only. Checked against the browser's own in tests.
const K = new Int32Array(64), H = new Int32Array(8); { let n = 0; for (let c = 2; n < 64; c++) { let p = true; for (let i = 2; i * i <= c; i++) if (c % i === 0) { p = false; break; } if (p) { if (n < 8) H[n] = (c ** 0.5 % 1) * 2 ** 32; K[n++] = (c ** (1 / 3) % 1) * 2 ** 32; } } }
const W = new Int32Array(64);
export function sha256(str) {
  const b = new TextEncoder().encode(str), blocks = (b.length + 72) >> 6, m = new Int32Array(blocks * 16); for (let i = 0; i < b.length; i++) m[i >> 2] |= b[i] << (24 - (i % 4) * 8); m[b.length >> 2] |= 0x80 << (24 - (b.length % 4) * 8); m[m.length - 1] = b.length * 8;
  let [a, c, d, e, f, g, j, k] = H; const S = [a, c, d, e, f, g, j, k];
  for (let o = 0; o < m.length; o += 16) { [a, c, d, e, f, g, j, k] = S;
    for (let i = 0; i < 64; i++) { if (i < 16) W[i] = m[o + i]; else { const x = W[i - 15], y = W[i - 2]; W[i] = (W[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + W[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10))) | 0; }
      const t1 = (k + ((f >>> 6 | f << 26) ^ (f >>> 11 | f << 21) ^ (f >>> 25 | f << 7)) + ((f & g) ^ (~f & j)) + K[i] + W[i]) | 0, t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = j; j = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0; }
    [a, c, d, e, f, g, j, k].forEach((v, i) => (S[i] = (S[i] + v) | 0)); }
  return S[0] >>> 0;
}
