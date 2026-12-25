// Small scripts that run before a page is drawn, so they stand inside the page and in old plain JavaScript. The language a reader picked by hand always wins.
import { langs } from './langs.js';
const other = langs.map((l) => l.code).filter((c) => c !== 'en');
// own(): the language picked on this site; may(): the first of the browser's languages that the site has.
const tools = `var H=${JSON.stringify(other.join(' '))}.split(" ");function own(){var s=null;try{s=localStorage.getItem("lang")}catch(e){}return s=="en"||H.indexOf(s)>=0?s:null}function may(){for(var l of navigator.languages||[]){l=l.toLowerCase();var b=l.split("-")[0];b=b=="zh"?(/tw|hk|mo|hant/.test(l)?"zh-Hant":"zh-Hans"):{iw:"he",nb:"no",nn:"no",tl:"fil","in":"id"}[b]||b;if(b=="en"||H.indexOf(b)>=0)return b}}`;
const run = (code) => `(function(){${tools}${code}})()`;
// The open address of the site.
export const home = run(`var s=own();if(!s&&!/bot|crawl|spider|lighthouse|preview/i.test(navigator.userAgent)&&!navigator.webdriver)s=may();if(s&&s!="en")location.replace("/"+s+"/"+location.hash)`);
// A wrong address: /en/... has no folder of its own and opens the English page; anything else goes to the reader's own "not on our map" page.
export const lost = run(`var p=location.pathname,m=/^\\/en(\\/.*)?$/i.exec(p),k;if(m){try{localStorage.setItem("lang","en")}catch(e){}return location.replace((m[1]||"/").replace(/^[\\/\\\\]+/,"/")+location.search+location.hash)}k=p.split("/")[1];if(H.indexOf(k)<0)k=own()||may();if(k&&k!="en")location.replace("/"+k+"/lost/#"+p)`);
export const found = `(function(){var p=location.hash.slice(1);if(/^\\/[^\\/\\\\]/.test(p))try{history.replaceState(null,"",p)}catch(e){}})()`;
// Google sends everyone back to /community/. The answer carries the language the reader left from, and is read on that language's page.
export const back = `(function(){var h=location.hash,m=/[#&]state=([a-z]{2,3}(?:-Han[st])?)\\./.exec(h);if(m&&m[1]!="en"&&${JSON.stringify(' ' + other.join(' ') + ' ')}.indexOf(" "+m[1]+" ")>=0&&/[#&](id_token|error)=/.test(h))location.replace("/"+m[1]+"/community/"+h)})()`;
