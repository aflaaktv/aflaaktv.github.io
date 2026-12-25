// Rebuilds a JPEG from only the parts a picture needs. Everything else in the file (place, camera, author, comments, hidden previews, bytes after the end) is dropped.
// Throws when the file is not a plain, complete JPEG inside the limits.
export function cleanJpeg(b, { maxSide = 1600, maxBytes = 600000 } = {}) {
  const bad = (m) => { throw new Error('jpeg:' + m); };
  if (!(b instanceof Uint8Array) || b.length < 200 || b.length > maxBytes) bad('size');
  if (b[0] !== 0xff || b[1] !== 0xd8) bad('start');
  const out = [b.subarray(0, 2)]; let i = 2, w = 0, h = 0, scans = 0, tables = 0;
  for (;;) {
    if (i + 2 > b.length || b[i] !== 0xff) bad('marker');
    while (b[i + 1] === 0xff) i++;
    const m = b[i + 1];
    if (m === 0xd9) { if (!w || !scans) bad('empty'); out.push(b.subarray(i, i + 2)); break; }
    if (m === 0xd8 || m === 0x00 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) bad('order');
    if (i + 4 > b.length) bad('marker');
    const n = (b[i + 2] << 8) | b[i + 3], end = i + 2 + n;
    if (n < 2 || end > b.length) bad('length');
    if (m === 0xc0 || m === 0xc1 || m === 0xc2) {
      if (w || n < 11) bad('frame');
      const depth = b[i + 4], parts = b[i + 9]; h = (b[i + 5] << 8) | b[i + 6]; w = (b[i + 7] << 8) | b[i + 8];
      if (depth !== 8 || (parts !== 1 && parts !== 3) || n !== 8 + 3 * parts) bad('frame');
      if (w < 8 || h < 8 || w > maxSide || h > maxSide) bad('side');
      out.push(b.subarray(i, end));
    } else if (m === 0xc4 || m === 0xdb || m === 0xdd) { if (++tables > 200) bad('tables'); out.push(b.subarray(i, end)); }
    else if (m === 0xda) {
      if (!w || ++scans > 40) bad('scan');
      let k = end;                                   // the picture itself runs to the next real marker
      for (;;) { if (k + 1 >= b.length) bad('cut'); if (b[k] === 0xff && b[k + 1] !== 0 && !(b[k + 1] >= 0xd0 && b[k + 1] <= 0xd7) && b[k + 1] !== 0xff) break; k++; }
      out.push(b.subarray(i, k)); i = k; continue;
    } else if ((m >= 0xe0 && m <= 0xef) || m === 0xfe) { /* APPn and comments: left out */ }
    else bad('part');                                // arithmetic, lossless and hierarchical kinds are not used by browsers
    i = end;
  }
  const size = out.reduce((a, x) => a + x.length, 0), r = new Uint8Array(size); let at = 0;
  for (const x of out) { r.set(x, at); at += x.length; }
  return { bytes: r, w, h };
}
