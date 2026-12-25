// Makes a photo small before it leaves the phone. Drawing it again also leaves behind everything hidden in the file (place, camera, time).
export async function shrink(file, side = 1280, most = 420000, square = false) {
  if (!file.type.startsWith('image/') || file.size > 40e6) throw new Error('photo');
  let img; try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { const u = URL.createObjectURL(file); try { img = new Image(); img.src = u; await img.decode(); } catch { throw new Error('photo'); } finally { setTimeout(() => URL.revokeObjectURL(u), 5000); } }
  const w = img.width || img.naturalWidth, h = img.height || img.naturalHeight; if (w < 32 || h < 32) throw new Error('photo');
  for (let k = 1; k > 0.3; k *= 0.8) {
    const c = document.createElement('canvas'), m = Math.min(w, h), f = Math.min(1, (side * k) / (square ? m : Math.max(w, h)));
    c.width = Math.round((square ? m : w) * f); c.height = Math.round((square ? m : h) * f); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
    if (square) x.drawImage(img, (w - m) / 2, (h - m) / 2, m, m, 0, 0, c.width, c.height); else x.drawImage(img, 0, 0, c.width, c.height);
    for (const q of [0.82, 0.7, 0.58]) { const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', q)); if (!b) throw new Error('photo'); if (b.size <= most) return b; }
  }
  throw new Error('photo');
}
