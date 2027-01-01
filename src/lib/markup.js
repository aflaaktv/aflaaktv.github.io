import { videos, news, articles } from './content.js';
import { economy } from '../data/economy.js';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// A link to one of our own pieces stays in the reader's language when that piece is translated, and goes to the English
// page when it is not, so a translated article never points at a page that does not exist yet.
const linkTo = (lang, to) => {
  const [dir, slug] = to.split('/'), list = dir === 'articles' ? articles : dir === 'news' ? news : dir === 'films' ? videos : null;
  const x = list && list.find((v) => v.slug === slug);
  const own = to === 'economy/gold-price' ? !!economy[lang] : !x || !!x[lang];
  return (own ? (lang === 'en' ? '/' : `/${lang}/`) : '/') + to + '/';
};
// Turns an article body into HTML, one part per section, so that photos can stand between them. "## " starts a heading; a block of lines with "- " is a list, **…** its bold name; a block of "| … |" lines with a "|---|---|" second line is a table; [id] cites a source from the article's list; [[articles/slug|words]] links to one of our own pieces in the same language.
export function render(body, sources, lang = 'en') {
  const ids = Object.keys(sources), toc = [], parts = [''];
  const cite = (k) => { if (!ids.includes(k)) throw new Error(`The text cites [${k}], which is not in its sources`); return `<a class="cite" href="#src-${k}">${ids.indexOf(k) + 1}</a>`; };
  const line = (t) => esc(t.trim()).replace(/\[\[([a-z]+\/[a-z0-9-]+)\|([^\]]+)\]\]/g, (m, to, words) => `<a href="${linkTo(lang, to)}">${words}</a>`).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((\/[^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\s?\[([a-z0-9]+)\]/g, (m, k) => cite(k));
  for (const b of body.trim().replace(/(^|\n)(## [^\n]+)\n(?!\n)/g, '$1$2\n\n').replace(/([^\n])\n(\|[^\n]*\n\|[-:| ]+\|)/g, '$1\n\n$2').replace(/(\|[^\n]*)\n(?!\|)(?=\S)/g, '$1\n\n').split(/\n\s*\n/)) {
    if (b.startsWith('## ')) { const t = esc(b.slice(3).replace(/\s?\[[a-z][a-z0-9]*\]/g, '').trim()), id = `p${toc.length + 1}`; toc.push({ id, t }); parts.push(`<h2 id="${id}">${t}</h2>\n`); }
    else if (/^- /.test(b)) parts[parts.length - 1] += `<ul>${b.trim().split(/\n(?=- )/).map((l) => `<li>${line(l.slice(2))}</li>`).join('')}</ul>\n`;
    else if (/^\|/.test(b.trim())) { const rows = b.trim().split('\n').map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())); const sep = rows[1] && rows[1].every((c) => /^:?-{3,}:?$/.test(c)); const head = sep ? rows[0] : null, data = sep ? rows.slice(2) : rows; const tr = (r, tag) => `<tr>${r.map((c) => `<${tag}>${line(c)}</${tag}>`).join('')}</tr>`; parts[parts.length - 1] += `<div class="tbl"><table>${head ? `<thead>${tr(head, 'th')}</thead>` : ''}<tbody>${data.map((r) => tr(r, 'td')).join('')}</tbody></table></div>\n`; }
    else parts[parts.length - 1] += `<p>${line(b)}</p>\n`;
  }
  return { parts, toc, words: body.split(/\s+/).length };
}
