// Checks the currency stage: the rate file, the thousands separators, the
// seven-day rule, the calculator's prices against the guide texts, and, when a
// build stands in dist/, that price pages carry the choice and the attribution
// while other pages carry neither.
import fs from 'node:fs';
import rates from '../src/data/rates.json' with { type: 'json' };
import { REQUIRED } from '../src/data/currencies.js';
import { tickets, guideWords } from '../src/data/tickets.js';
import { annotate, fresh, group } from '../src/lib/currency.js';

const bad = [];
const eq = (what, got, want) => { if (got !== want) bad.push(`${what}: ${JSON.stringify(got)} for ${JSON.stringify(want)}`); };

if (rates.base !== 'EGP' || !Number.isFinite(Date.parse(rates.updated))) bad.push('rates.json: base or date');
for (const code of REQUIRED) if (!(rates.rates[code] > 0)) bad.push(`rates.json: no ${code}`);

// 1.830 in German, Spanish and Italian; 1 830 in French, Polish and Russian.
for (const lang of ['de', 'es', 'it']) eq(`group ${lang}`, group(lang, 1830), '1.830');
eq('group fr', group('fr', 1830), '1\u202f830');
for (const lang of ['pl', 'ru']) eq(`group ${lang}`, group(lang, 1830), '1\u00a0830');
eq('group en', group('en', 1830), '1,830');
eq('group ar', group('ar', 1830), '1,830');

// Abu Simbel at today's kind of rate: 750 pounds about $14, 822 about $15.
const sample = { updated: new Date().toISOString(), rates: { USD: 0.018587 } };
eq('annotate en', annotate('<p>EGP 750 and EGP 822</p>', 'en', sample),
  '<p><span class="price" data-egp="750">EGP 750<span class="conv"> (about $14)</span></span> and <span class="price" data-egp="822">EGP 822<span class="conv"> (about $15)</span></span></p>');
eq('annotate ar', annotate('<p>750 جنيهًا</p>', 'ar', sample),
  '<p><span class="price" data-egp="750">750 جنيهًا<span class="conv"> (نحو 14 دولار أمريكي)</span></span></p>');
eq('annotate de', annotate('<p>EGP 1,830</p>', 'de', sample).includes('EGP 1.830'), true);
// Older than seven days: the pounds stand alone.
const stale = { updated: new Date(Date.now() - 8 * 864e5).toISOString(), rates: { USD: 0.018587 } };
eq('stale hides', annotate('<p>EGP 750</p>', 'en', stale), '<p><span class="price" data-egp="750">EGP 750</span></p>');
eq('fresh seven days', fresh({ updated: new Date(Date.now() - 7 * 864e5 + 60e3).toISOString() }), true);

// Every calculator price stands in its guide's English text, and every plan names
// places the calculator has. Names and words cover the guides' eight languages.
const guides = { egypt: 'content/articles/2026-12-30-egypt.js', 'giza-guide': 'content/articles/2026-12-30-giza-guide.js' };
for (const [slug, t] of Object.entries(tickets)) {
  const body = (await import(`${process.cwd()}/${guides[slug]}`)).default.en.body;
  const ids = new Set(t.items.map((i) => i.id));
  // The same prices in every translation of the guide, whatever its thousands separator.
  for (const lang of Object.keys(guideWords)) {
    const file = `content/tr/${lang}/${slug}.txt`;
    if (!fs.existsSync(file)) continue;
    const plain = fs.readFileSync(file, 'utf8').replace(/(\d)[.,\s\u00a0\u202f](?=\d{3}(?!\d))/g, '$1');
    for (const item of t.items) if (!new RegExp(`(?<!\\d)${item.egp}(?!\\d)`).test(plain)) bad.push(`${slug}/${item.id}: ${item.egp} not in the ${lang} text`);
  }
  for (const item of t.items) {
    if (!body.includes(`EGP ${item.egp.toLocaleString('en-US')}`)) bad.push(`${slug}/${item.id}: EGP ${item.egp} not in the guide text`);
    if (item.student && !body.includes(`EGP ${item.student}`)) bad.push(`${slug}/${item.id}: student EGP ${item.student} not in the guide text`);
    for (const lang of Object.keys(guideWords)) if (!item.name[lang]) bad.push(`${slug}/${item.id}: no ${lang} name`);
  }
  for (const plan of t.plans) for (const id of plan.items) if (!ids.has(id)) bad.push(`${slug}: plan ${plan.id} names ${id}`);
}

// The built pages, when there are any.
if (fs.existsSync('dist/articles/egypt/index.html')) {
  const page = (p) => fs.readFileSync(`dist/${p}`, 'utf8');
  const egypt = page('articles/egypt/index.html'), giza = page('ar/articles/giza-guide/index.html');
  const de = page('de/articles/egypt/index.html'), fr = page('fr/articles/egypt/index.html');
  if (fresh(rates)) {
    for (const [name, html] of [['egypt', egypt], ['giza ar', giza]]) {
      if (!html.includes('id="currency-pick"')) bad.push(`${name}: no currency choice`);
      if (!html.includes('>Rates By Exchange Rate API</a>')) bad.push(`${name}: no attribution`);
      if (!html.includes('data-calc')) bad.push(`${name}: no ticket calculator`);
    }
    if (!de.includes('EGP 1.900')) bad.push('de egypt: 1.900 not shown');
    if (!fr.includes('EGP 1\u202f900')) bad.push('fr egypt: 1 900 not shown');
    if (!egypt.includes('EGP 822')) bad.push('egypt: Abu Simbel booking price missing');
  }
  const other = page('articles/antikythera-mechanism/index.html');
  if (other.includes('currency-pick') || other.includes('Rates By Exchange Rate API')) bad.push('a page without prices carries the currency tool');
}
console.log(`currencies: rates dated ${rates.updated.slice(0, 10)}, ${Object.keys(rates.rates).length} currencies; wrong: ${bad.length ? bad.join('\n') : 'none'}`);
if (bad.length) process.exitCode = 1;
