// Small scripts that run before a page is drawn, so they stand inside the page and in old plain JavaScript. The language a reader picked by hand always wins.
import { langs } from './langs.js';
import { community } from '../community/config.js';
const other = langs.map((l) => l.code).filter((c) => c !== 'en');
// own(): the language picked on this site; may(): the first of the browser's languages that the site has.
const tools = `var H=${JSON.stringify(other.join(' '))}.split(" ");function own(){var s=null;try{s=localStorage.getItem("lang")}catch(e){}return s=="en"||H.indexOf(s)>=0?s:null}function norm(l){l=l.toLowerCase();var b=l.split("-")[0];return b=="zh"?(/tw|hk|mo|hant/.test(l)?"zh-Hant":"zh-Hans"):{iw:"he",nb:"no",nn:"no",tl:"fil","in":"id"}[b]||b}function may(){for(var l of navigator.languages||[]){l=norm(l);if(l=="en"||H.indexOf(l)>=0)return l}}`;
const run = (code) => `(function(){${tools}${code}})()`;
// The languages of the site that are at home in a country, the usual one first. A country that is not here has none of ours, and the browser decides.
const spoken = {
  ar: 'KW SA AE QA BH OM YE IQ SY JO PS EG LY SD SO', 'ar fr': 'MA DZ TN LB MR DJ KM', 'fr ar': 'TD', 'he ar': 'IL', fa: 'IR AF',
  en: 'GB IE AU NZ GI IM JE GG FK MT BS BB BZ JM TT GD LC VC AG DM KN GY BM KY VG AI TC MS NG GH KE UG TZ ZM ZW MW BW NA SZ LS SL LR GM ZA SS ER PK FJ PG SB WS TO TV KI NR FM MH PW GU VI AS MP CK', 'en es': 'US', 'en fr': 'CA RW VU SC', 'fr en': 'CM MU',
  es: 'MX CO AR PE VE CL EC GT CU BO DO HN PY SV NI CR PA UY', 'es ca': 'ES', 'es en': 'PR', 'es fr': 'GQ', 'ca es fr': 'AD',
  pt: 'BR PT AO MZ CV GW ST', 'pt id': 'TL', fr: 'FR MC SN CI ML BF NE TG BJ GA CG CD CF GN MG BI HT RE GP MQ GF YT NC PF PM WF BL MF', 'fr de': 'LU',
  de: 'DE AT LI', 'de fr it': 'CH', it: 'IT SM VA', nl: 'NL SR AW CW SX BQ', 'nl fr de': 'BE', ru: 'RU BY KZ KG TJ', uk: 'UA', bg: 'BG', 'sr sq': 'RS', sr: 'ME', 'hr sr': 'BA', hr: 'HR', sl: 'SI', sk: 'SK', cs: 'CZ', pl: 'PL', hu: 'HU', 'ro ru': 'MD', ro: 'RO', sq: 'AL', 'sq sr': 'XK',
  el: 'GR', 'el tr en': 'CY', tr: 'TR', 'uz ru': 'UZ', ka: 'GE', 'hi en': 'IN', th: 'TH', vi: 'VN', id: 'ID', 'ms en zh-Hans': 'MY', 'ms en': 'BN', 'en zh-Hans ms': 'SG', 'fil en': 'PH', 'zh-Hans': 'CN', 'zh-Hant': 'TW', 'zh-Hant en': 'HK', 'zh-Hant pt': 'MO', ja: 'JP', ko: 'KR KP',
  sv: 'SE', no: 'NO SJ', da: 'DK GL FO', 'fi sv': 'FI AX', is: 'IS', 'et ru': 'EE', lt: 'LT',
};
export const homes = Object.fromEntries(Object.entries(spoken).flatMap(([l, c]) => c.split(' ').map((x) => [x, l.split(' ')])));
const packed = Object.entries(spoken).map(([l, c]) => `${l}:${c}`).join('|');
// The open address of the site: the language picked here before; else the country's (public.land() in the community's database answers with its two letters and keeps nothing). Among several languages of one country the browser's decides.
// The page waits for the answer for at most 0.9 seconds and stays blank until then; who comes from another English page of the site stays in English; without an answer the browser's language decides, then English.
export const home = !community.url || community.demo ? run(`var s=own()||may();if(s&&s!="en")location.replace("/"+s+"/"+location.hash)`) : run(`var s=own(),R=document.documentElement,done=0;function go(l){if(done)return;done=1;if(l&&l!="en")location.replace("/"+l+"/"+location.hash);else R.style.visibility=""}if(s)return go(s);if(document.referrer.indexOf(location.origin+"/")==0)return;if(/bot|crawl|spider|lighthouse|preview/i.test(navigator.userAgent)||navigator.webdriver)return;R.style.visibility="hidden";setTimeout(function(){go(may())},900);fetch(${JSON.stringify(`${community.url}/rest/v1/rpc/land?apikey=${community.key}`)},{credentials:"omit",referrerPolicy:"no-referrer"}).then(function(r){return r.json()}).then(function(c){var L=null,B=${JSON.stringify(packed)}.split("|");for(var i=0;i<B.length;i++){var x=B[i].split(":");if(x[1].split(" ").indexOf(c)>=0)L=x[0].split(" ")}if(!L)return go(may());for(var l of navigator.languages||[]){l=norm(l);if(L.indexOf(l)>=0)return go(l)}go(L[0])}).catch(function(){go(may())})`);
// A wrong address: /en/... has no folder of its own and opens the English page; anything else goes to the reader's own "not on our map" page.
export const lost = run(`var p=location.pathname,m=/^\\/en(\\/.*)?$/i.exec(p),k;if(m){try{localStorage.setItem("lang","en")}catch(e){}return location.replace((m[1]||"/").replace(/^[\\/\\\\]+/,"/")+location.search+location.hash)}k=p.split("/")[1];if(H.indexOf(k)<0)k=own()||may();if(k&&k!="en")location.replace("/"+k+"/lost/#"+p)`);
export const found = `(function(){var p=location.hash.slice(1);if(/^\\/[^\\/\\\\]/.test(p))try{history.replaceState(null,"",p)}catch(e){}})()`;
// Google sends everyone back to /community/. The answer carries the language the reader left from, and is read on that language's page.
export const back = `(function(){var h=location.hash,m=/[#&]state=([a-z]{2,3}(?:-Han[st])?)\\./.exec(h);if(m&&m[1]!="en"&&${JSON.stringify(' ' + other.join(' ') + ' ')}.indexOf(" "+m[1]+" ")>=0&&/[#&](id_token|error)=/.test(h))location.replace("/"+m[1]+"/community/"+h)})()`;
