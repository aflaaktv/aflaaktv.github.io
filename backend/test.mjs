// Runs Code.gs with a small stand-in for Google's services. usage: node backend/test.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const tabs = {}, cache = {};
const mk = (n) => { const d = []; const s = { d, getLastRow: () => d.length, getLastColumn: () => Math.max(0, ...d.map((r) => r.length)), getMaxRows: () => 1000, appendRow: (r) => d.push(r), setFrozenRows() {}, setRightToLeft() {}, deleteRows: (a, k) => d.splice(a - 1, k), insertRowsBefore: (a, k) => d.splice(a - 1, 0, ...Array.from({ length: k }, () => ['', '', '', ''])),
  getRange: (r, c, h = 1, w = 1) => { const o = { setFontWeight: () => o, setNumberFormat: () => o, setDataValidation: () => o, getDisplayValue: () => d[r - 1]?.[c - 1] ?? '', getValues: () => d.slice(r - 1, r - 1 + h).map((x) => x.slice(c - 1, c - 1 + w)), setValues: (v) => { assert(v.every((x) => x.length === w) && v.length === h); v.forEach((x, i) => (d[r - 1 + i] = [...x])); return o; } }; return o; } }; return (tabs[n] = s); };
const ss = { getSheetByName: (n) => tabs[n] || null, insertSheet: mk, setSpreadsheetTimeZone() {} };
const val = { requireValueInList: () => val, build: () => 0 }, trig = []; const tb = { timeBased: () => tb, everyDays: () => tb, atHour: () => tb, inTimezone: () => tb, create: () => trig.push(1) };
let now = Date.now(); class D extends Date { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } }
const g = { Date: D, SpreadsheetApp: { getActive: () => ss, newDataValidation: () => val }, ScriptApp: { getProjectTriggers: () => [], newTrigger: () => tb }, Utilities: { formatDate: (d, z) => new Intl.DateTimeFormat('en-CA', { timeZone: z }).format(d) }, CacheService: { getScriptCache: () => ({ get: (k) => cache[k] ?? null, put: (k, v) => (cache[k] = v) }) }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) }, ContentService: { MimeType: { JSON: 1 }, createTextOutput: (t) => ({ t, setMimeType() { return this; } }) } };
vm.createContext(g); vm.runInContext(fs.readFileSync(new URL('./Code.gs', import.meta.url), 'utf8'), g);
const post = (o) => JSON.parse(g.doPost({ postData: { contents: typeof o === 'string' ? o : JSON.stringify(o) } }).t).ok, list = (p) => JSON.parse(g.doGet({ parameter: { a: 'list', p } }).t);
g.setup(); assert.equal(trig.length, 1);
const cm = { a: 'comment', p: 'films/king-tut/', l: 'ar', n: 'زائر', t: 'سؤال جميل', s: 40 };
assert(post(cm)); assert(!post({ ...cm, s: 1 })); assert(!post({ ...cm, t: ' ' })); assert(!post('{bad')); assert(!post({ ...cm, p: '=IMPORTXML("x")' })); assert(!post('x'.repeat(9000)));
assert(post({ ...cm, t: '=HYPERLINK("x")' })); assert(!tabs['تعليقات'].d[2][4].startsWith('='));
assert.deepEqual(list('films/king-tut/'), []); for (const k in cache) if (k.startsWith('c:')) delete cache[k];
tabs['تعليقات'].d[1][5] = 'نشر'; const l = list('films/king-tut/'); assert.equal(l.length, 1); assert.deepEqual(Object.keys(l[0]), ['n', 'd', 't']); assert.deepEqual(list('films/pyramids/'), []);
for (const [z, p, s, d] of [['Asia/Kuwait', 'home', 20, 30], ['Africa/Cairo', 'films/king-tut/', 300, 90], ['Asia/Calcutta', 'films/king-tut/', 10, 20], ['Nowhere/X', 'sky/', 5, 5]]) assert(post({ a: 'view', p, l: 'en', z, r: 'www.youtube.com', s, d, m: 1 }));
assert.deepEqual(tabs['زيارات'].d.slice(1).map((r) => r[3]), ['الكويت', 'مصر', 'الهند', 'غير معروف']);
now += 864e5; g.daily(); const n1 = tabs['التقرير'].d.length; const rep = tabs['التقرير'].d; assert(rep[0][1].endsWith('4')); assert(rep.some((r) => r[1] === 'films/king-tut/' && r[2] === '2')); g.daily(); assert.equal(tabs['التقرير'].d.length, n1);
now += 100 * 864e5; g.daily(); assert.equal(tabs['زيارات'].d.length, 1); console.log(rep.slice(-n1).map((r) => r.join(' | ')).join('\n')); console.log('backend ok');
