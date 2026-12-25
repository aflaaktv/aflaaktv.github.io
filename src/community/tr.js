// Translations of posts and comments. The server keeps them (public.translations); this side picks the reader's language and shows the small line under a translated text.
// Without a translation the original stands as it is.
import { h, lang } from './core.js';
import { wanted } from '../scripts/wanted.js';
const words = {
  en: ["Translated from {l}", "Show original", "Show translation"],
  ar: ["مترجم من {l}", "اعرض النص الأصلي", "اعرض الترجمة"],
  es: ["Traducción automática", "Ver original", "Ver traducción"],
  pt: ["Tradução automática", "Ver original", "Ver tradução"],
  fr: ["Traduction automatique", "Voir l’original", "Voir la traduction"],
  de: ["Automatisch übersetzt", "Original anzeigen", "Übersetzung anzeigen"],
  it: ["Traduzione automatica", "Mostra originale", "Mostra traduzione"],
  nl: ["Automatisch vertaald", "Origineel tonen", "Vertaling tonen"],
  ca: ["Traducció automàtica", "Mostra l’original", "Mostra la traducció"],
  ru: ["Автоматический перевод", "Показать оригинал", "Показать перевод"],
  uk: ["Автоматичний переклад", "Показати оригінал", "Показати переклад"],
  bg: ["Автоматичен превод", "Покажи оригинала", "Покажи превода"],
  sr: ["Аутоматски превод", "Прикажи оригинал", "Прикажи превод"],
  hr: ["Automatski prijevod", "Prikaži izvornik", "Prikaži prijevod"],
  sl: ["Samodejni prevod", "Pokaži izvirnik", "Pokaži prevod"],
  sk: ["Automatický preklad", "Zobraziť originál", "Zobraziť preklad"],
  cs: ["Automatický překlad", "Zobrazit originál", "Zobrazit překlad"],
  pl: ["Tłumaczenie automatyczne", "Pokaż oryginał", "Pokaż tłumaczenie"],
  hu: ["Automatikus fordítás", "Eredeti megjelenítése", "Fordítás megjelenítése"],
  ro: ["Traducere automată", "Arată originalul", "Arată traducerea"],
  sq: ["Përkthim automatik", "Shfaq origjinalin", "Shfaq përkthimin"],
  el: ["Αυτόματη μετάφραση", "Εμφάνιση πρωτοτύπου", "Εμφάνιση μετάφρασης"],
  tr: ["Otomatik çeviri", "Orijinali göster", "Çeviriyi göster"],
  he: ["תרגום אוטומטי", "הצגת המקור", "הצגת התרגום"],
  fa: ["ترجمهٔ خودکار", "نمایش متن اصلی", "نمایش ترجمه"],
  hi: ["स्वचालित अनुवाद", "मूल देखें", "अनुवाद देखें"],
  th: ["แปลอัตโนมัติ", "ดูต้นฉบับ", "ดูคำแปล"],
  vi: ["Dịch tự động", "Xem bản gốc", "Xem bản dịch"],
  id: ["Terjemahan otomatis", "Lihat asli", "Lihat terjemahan"],
  ms: ["Terjemahan automatik", "Lihat asal", "Lihat terjemahan"],
  "zh-Hans": ["自动翻译", "查看原文", "查看译文"],
  "zh-Hant": ["自動翻譯", "查看原文", "查看譯文"],
  ja: ["自動翻訳", "原文を表示", "翻訳を表示"],
  ko: ["자동 번역", "원문 보기", "번역 보기"],
  sv: ["Automatisk översättning", "Visa original", "Visa översättning"],
  no: ["Automatisk oversettelse", "Vis original", "Vis oversettelse"],
  da: ["Automatisk oversættelse", "Vis original", "Vis oversættelse"],
  fi: ["Automaattinen käännös", "Näytä alkuperäinen", "Näytä käännös"],
  is: ["Sjálfvirk þýðing", "Sýna frumtexta", "Sýna þýðingu"],
  et: ["Automaattõlge", "Näita originaali", "Näita tõlget"],
  lt: ["Automatinis vertimas", "Rodyti originalą", "Rodyti vertimą"],
  uz: ["Avtomatik tarjima", "Asl matnni ko‘rish", "Tarjimani ko‘rish"],
  ka: ["ავტომატური თარგმანი", "ორიგინალის ნახვა", "თარგმანის ნახვა"],
  fil: ["Awtomatikong salin", "Ipakita ang orihinal", "Ipakita ang salin"],
};
// The language of the page. The community has pages in English and Arabic only, so on its English page a reader gets the language chosen on the site or set in the browser.
export function reader() {
  const l = lang(); if (l !== 'en' || !/^\/community(\/|$)/.test(location.pathname)) return l;
  let k = null; try { k = localStorage.getItem('lang'); } catch {} return Object.hasOwn(words, k ?? '') ? k : wanted((x) => Object.hasOwn(words, x)) ?? 'en';
}
const called = (code, l) => { try { return new Intl.DisplayNames([l], { type: 'language' }).of(code); } catch { return code; } };
// A text without a translation asks for one when it comes into view (`asks` is set by api.js: it asks the server, waits, and fills in row.tr). The original stands until the answer is there, and stays when there is none.
let asks = null; export const onAsk = (f) => { asks = f; };
const seen = globalThis.IntersectionObserver && new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { seen.unobserve(e.target); e.target.ask?.(); } }, { rootMargin: '150px' });
// draw(row, code) makes the text, from the translation or from the original; the line under it changes between the two. `part` is the text itself or the long text of an article.
export function translated(row, draw, part = 'text') {
  const has = () => row.tr?.[part]; if (!has() && !(row.ask && asks)) return draw(row); const box = h('div', { class: 'said' }); let on = true;
  const show = (focus) => {
    const l = row.tr.lang, [auto, orig, back] = words[l] ?? words.en, from = called(row.tr.src, l), b = h('button', { type: 'button', onclick: () => { on = !on; show(true); } }, on ? orig : back);
    box.replaceChildren(...[draw(on ? { ...row, ...row.tr[part] } : row, on ? l : row.tr.src)].flat().filter(Boolean), h('p', { class: 'tr', lang: l, dir: 'auto' }, on && h('span', {}, row.tr.src === 'und' ? auto.replace(/\s*\S*\{l\}/, '') : auto.includes('{l}') ? auto.replace('{l}', from) : `${auto} (${from})`), b)); if (focus) b.focus();
  };
  if (has()) show(); else { box.append(...[draw(row)].flat().filter(Boolean)); box.ask = () => asks(row, part, () => { if (has()) show(); }); if (seen) seen.observe(box); else box.ask(); } return box;
}
