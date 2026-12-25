// The picture of a result, to share: the day's object as everyone sees it, the points and the squares. Neither the place nor the year is on it.
const W = 1080, H = 1350, M = 72;
export async function make({ D, no, all, squares, img, rank, url, name }) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), rtl = document.documentElement.dir === 'rtl', css = getComputedStyle(document.querySelector('.gz h1')), head = css.fontFamily, text = getComputedStyle(document.body).fontFamily, weight = css.fontWeight, tint = getComputedStyle(document.querySelector('.gz')).getPropertyValue('--c') || '#b98a2c', gold = '#ffc53d';
  c.width = W; c.height = H; if (!img.complete || !img.naturalWidth) await img.decode(); await Promise.all([`${weight} 90px ${head}`, `600 34px ${text}`].map((f) => document.fonts.load(f, D.t.title + D.dare).catch(() => {})));
  x.fillStyle = '#0c0a09'; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, 420, 60, W / 2, 420, 900); g.addColorStop(0, tint); g.addColorStop(1, '#0c0a0900'); x.globalAlpha = 0.42; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
  x.direction = rtl ? 'rtl' : 'ltr'; const start = rtl ? W - M : M, end = rtl ? M : W - M;
  // Words shrink until they fit their line.
  const put = (t, at, y, size, { font = text, w = 600, fill = '#fff', align = 'start', room = W - 2 * M } = {}) => { do x.font = `${w} ${size}px ${font}`; while (x.measureText(t).width > room && (size -= 2) > 16); x.fillStyle = fill; x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillText(t, at, y); return size; };
  put(D.brand, start, 104, 40, { font: head, w: weight, fill: gold, room: 420 }); put(`#${no}`, end, 104, 40, { align: 'end', room: 300 });
  const bw = W - 2 * M, bh = 620, k = Math.min(bw / img.naturalWidth, bh / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k, iy = 140 + (bh - ih) / 2;
  x.save(); x.shadowColor = '#000c'; x.shadowBlur = 60; x.shadowOffsetY = 24; x.fillStyle = '#000'; x.fillRect((W - iw) / 2, iy, iw, ih); x.restore(); x.drawImage(img, (W - iw) / 2, iy, iw, ih);
  put(D.t.title, start, 872, 92, { font: head, w: weight });
  // The points, always written from left to right.
  x.direction = 'ltr'; x.font = `${weight} 190px ${head}`; const pw = x.measureText(all).width; x.font = `${weight} 60px ${head}`; const sw = x.measureText('/100').width, left = rtl ? W - M - pw - sw - 14 : M; x.textAlign = 'left'; x.fillStyle = gold; x.font = `${weight} 190px ${head}`; x.fillText(all, left, 1062); x.fillStyle = '#d9d0c6'; x.font = `${weight} 60px ${head}`; x.fillText('/100', left + pw + 14, 1062); x.direction = rtl ? 'rtl' : 'ltr';
  const room = W - 2 * M - pw - sw - 80; squares.forEach((n, r) => { const y = 958 + r * 72; for (let i = 0; i < 5; i++) { x.fillStyle = i < n ? gold : '#ffffff2e'; const bx = (rtl ? M + room : W - M - room) + (rtl ? -1 : 1) * (76 + i * 62) - (rtl ? 52 : 0); x.fillRect(bx, y, 52, 34); } const ix = rtl ? M + room - 44 : W - M - room, p = new Path2D(r ? 'M22 4a18 18 0 1 0 0 36 18 18 0 0 0 0-36zM22 12v11l8 5' : 'M22 4c-8 0-14 6-14 14 0 9 14 22 14 22s14-13 14-22c0-8-6-14-14-14zM22 13a5 5 0 1 0 0 10 5 5 0 0 0 0-10z'); x.save(); x.translate(ix, y - 5); x.strokeStyle = '#d9d0c6'; x.lineWidth = 3.4; x.stroke(p); x.restore(); });
  const line = rank(); if (line) put(line, start, 1150, 40, { fill: '#fff' }); x.fillStyle = gold; x.fillRect(0, H - 128, W, 128);
  const foot = put(D.dare, start, H - 50, 42, { fill: '#171311', w: 700, room: W - 2 * M - 330 }); x.direction = 'ltr'; put('aflaak.tv', end, H - 50, Math.max(34, foot), { fill: '#171311', w: 700, align: rtl ? 'left' : 'right', room: 300 });
  const blob = await new Promise((ok, no1) => c.toBlob((b) => (b ? ok(b) : no1(new Error('picture'))), 'image/png')), file = new File([blob], name, { type: 'image/png' });
  return { canvas: c, blob, async send() {
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { try { return await navigator.share({ files: [file], text: url }); } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  } };
}
