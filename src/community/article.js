// A whole article by a member: how it reads and how long it takes. Text from people enters the page as text only (h() and text() in core.js); a line that starts with ## is a heading, and an empty line starts a new paragraph.
import { T, h, text, lang } from './core.js';
export const minutes = (size) => new Intl.NumberFormat(lang() === 'ar' ? 'ar-u-nu-latn' : lang(), { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(Math.max(1, Math.round(size / 1100)));
export const byTeam = (p) => p.author?.role === 'mod';
export const mark = (p) => h('b', { class: 'state s-art' }, byTeam(p) ? T().art.team : T().art.kind);
export function read(p, picture) {
  const t = T().art, blocks = (p.article ?? '').split(/\n\s*\n|\n(?=## )/).map((x) => x.trim()).filter(Boolean).flatMap((x) => (x.startsWith('## ') && x.includes('\n') ? [x.slice(0, x.indexOf('\n')), x.slice(x.indexOf('\n') + 1).trim()] : [x])), [cover, ...rest] = p.photos ?? [], step = Math.max(2, Math.floor(blocks.length / (rest.length + 1))), out = [];
  blocks.forEach((x, i) => { out.push(x.startsWith('## ') ? h('h2', { dir: 'auto' }, x.slice(3)) : h('p', { dir: 'auto' }, text(x))); if (rest.length && (i + 1) % step === 0 && i < blocks.length - 1) out.push(picture(rest.shift())); });
  const from = (p.sources ?? '').split('\n').map((x) => x.trim()).filter(Boolean);
  return [cover && picture(cover), h('div', { class: 'art', lang: p.lang }, out, rest.map(picture)), h('section', { class: 'artend' }, h('h2', {}, t.sources), from.length ? h('ol', {}, from.map((x) => h('li', { dir: 'auto' }, text(x)))) : h('p', { class: 'note' }, t.noSources), !byTeam(p) && h('p', { class: 'note' }, t.byMember))];
}
