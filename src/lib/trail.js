// The path of a piece: home, section of the menu, subject of the encyclopedia, the piece itself. [name, address]
import { ui } from '../data/ui.js';
import { href, site } from '../data/langs.js';
import { atlas, used } from '../data/atlas.js';
import { pathOf } from '../data/paths.js';
import { tw, guideTours } from '../data/travel.js';
export function trail(lang, dir, x, title) {
  const guide = dir === 'articles' && guideTours[x.slug], p = pathOf(x.topic), c = x.cat[0], name = atlas(lang).cats[c], out = [[ui[lang].home, href(lang)]];
  if (guide) out.push([tw(lang).travel, href(lang, 'travel/')]); else if (p) out.push([p.name(lang), href(lang, p.to)]);
  if (!guide && used.includes(c) && name !== out.at(-1)[0]) out.push([name, href(lang, `encyclopedia/${c}/`)]);
  return [...out, [title, href(lang, `${dir}/${x.slug}/`)]];
}
export const trailLd = (t) => ({ '@type': 'BreadcrumbList', itemListElement: t.map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + to })) });
