// The first of the browser's languages that the site has.
const NAV = { iw: 'he', nb: 'no', nn: 'no', tl: 'fil', in: 'id' };
export function wanted(has) { for (let l of navigator.languages || []) { l = l.toLowerCase(); let b = l.split('-')[0]; b = b === 'zh' ? (/tw|hk|mo|hant/.test(l) ? 'zh-Hant' : 'zh-Hans') : NAV[b] || b; if (has(b)) return b; } }
