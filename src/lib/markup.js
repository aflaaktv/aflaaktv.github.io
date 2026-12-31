const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Turns an article body into HTML, one part per section, so that photos can stand between them. "## " starts a heading; a block of lines with "- " is a list, **…** its bold name; [id] cites a source from the article's list; [[articles/slug|words]] links to one of our own pieces in the same language.
export function render(body, sources, lang = 'en') {
  const ids = Object.keys(sources), toc = [], parts = [''];
  const cite = (k) => { if (!ids.includes(k)) throw new Error(`The text cites [${k}], which is not in its sources`); return `<a class="cite" href="#src-${k}">${ids.indexOf(k) + 1}</a>`; };
  const line = (t) => esc(t.trim()).replace(/\[\[([a-z]+\/[a-z0-9-]+)\|([^\]]+)\]\]/g, (m, to, words) => `<a href="${lang === 'en' ? '/' : `/${lang}/`}${to}/">${words}</a>`).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\s?\[([a-z0-9]+)\]/g, (m, k) => cite(k));
  for (const b of body.trim().split(/\n\s*\n/)) {
    if (b.startsWith('## ')) { const t = esc(b.slice(3).trim()), id = `p${toc.length + 1}`; toc.push({ id, t }); parts.push(`<h2 id="${id}">${t}</h2>\n`); }
    else if (/^- /.test(b)) parts[parts.length - 1] += `<ul>${b.trim().split(/\n(?=- )/).map((l) => `<li>${line(l.slice(2))}</li>`).join('')}</ul>\n`;
    else parts[parts.length - 1] += `<p>${line(b)}</p>\n`;
  }
  return { parts, toc, words: body.split(/\s+/).length };
}
