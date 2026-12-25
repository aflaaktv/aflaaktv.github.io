// Hangs today's object on the home page.
import { today, pick } from '../lib/day.js';
const s = document.querySelector('.gz-door');
if (s) { const [id, w, h, col] = pick(JSON.parse(s.dataset.list), today()), im = s.querySelector('img'), f = Math.min(1, 620 / Math.max(w, h)); im.width = Math.round(w * f); im.height = Math.round(h * f); im.src = `/guess/${id}-s.webp`; s.style.setProperty('--c', col); }
