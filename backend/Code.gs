/**
 * AFLAAK: comments and visits for aflaak.tv. Runs free inside your own Google Sheet.
 * Tabs: "تعليقات" (comments), "زيارات" (visits), "يوتيوب" (daily counts of the channel), "التقرير" (daily report).
 * From YouTube it only reads the public counts of the channel and its videos. It cannot change anything there.
 * A comment appears on the site only after you choose "نشر" in its row.
 * No name, address or device number of a visitor is stored: only page, language, country (from the time zone), seconds and scroll depth.
 */
var C = 'تعليقات', V = 'زيارات', R = 'التقرير', Y = 'يوتيوب', TZ = 'Asia/Kuwait', CHANNEL = 'UCgn9NwtTEC6k4pp_IecmxgQ';

/** Run this once: makes the tabs and the daily report trigger. */
function setup() {
  var ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone(TZ);
  tab_(ss, C, ['الوقت', 'الصفحة', 'اللغة', 'الاسم', 'التعليق', 'الحالة']);
  var c = ss.getSheetByName(C);
  c.getRange('F2:F').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['انتظار', 'نشر', 'رفض'], true).build());
  tab_(ss, V, ['الوقت', 'الصفحة', 'اللغة', 'الدولة', 'من أين', 'ثوانٍ', 'نسبة القراءة', 'جوال']);
  tab_(ss, Y, ['اليوم', 'المعرّف', 'العنوان', 'المشاهدات', 'الإعجابات', 'التعليقات']);
  tab_(ss, R, ['']);
  var has = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'daily'; });
  if (!has) ScriptApp.newTrigger('daily').timeBased().everyDays(1).atHour(7).inTimezone(TZ).create();
  daily();
}
function tab_(ss, name, head) {
  var s = ss.getSheetByName(name) || ss.insertSheet(name);
  if (!s.getLastRow() && head[0]) { s.appendRow(head); s.setFrozenRows(1); s.getRange(1, 1, 1, head.length).setFontWeight('bold'); }
  s.setRightToLeft(true);
  return s;
}

/** The site asks for the published comments of one page, or (with the report key) for a day's figures. */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.a === 'list') {
    var path = clean_(p.p, 120), cache = CacheService.getScriptCache(), key = 'c:' + path, hit = cache.get(key);
    if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
    var out = JSON.stringify(rows_(C).filter(function (r) { return r[1] === path && r[5] === 'نشر'; }).slice(-200).map(function (r) { return { n: r[3], d: new Date(r[0]).toISOString(), t: r[4] }; }));
    try { cache.put(key, out, 120); } catch (x) {}
    return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput('AFLAAK');
}

function doPost(e) {
  var b;
  try { var raw = e.postData.contents; if (raw.length > 8000) throw 0; b = JSON.parse(raw); } catch (x) { return json_({ ok: false }); }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return json_({ ok: false });
  try {
    var page = clean_(b.p, 120), lang = clean_(b.l, 8);
    if (!/^[\w\-\/]{1,120}$/.test(page) || !/^[\w-]{2,8}$/.test(lang)) return json_({ ok: false });
    if (b.a === 'comment') {
      var name = clean_(b.n, 60), text = clean_(b.t, 3000), secs = +b.s || 0;
      if (!name || !text || secs < 3) return json_({ ok: false });
      if (!under_('cm', 60)) return json_({ ok: false });
      sheet_(C).appendRow([new Date(), page, lang, safe_(name), safe_(text), 'انتظار']);
      return json_({ ok: true });
    }
    if (b.a === 'view') {
      if (!under_('vw', 6000)) return json_({ ok: false });
      sheet_(V).appendRow([new Date(), page, lang, country_(clean_(b.z, 60)), safe_(clean_(b.r, 80)), num_(b.s, 3600), num_(b.d, 100), b.m ? 1 : 0]);
      return json_({ ok: true });
    }
    return json_({ ok: false });
  } finally { lock.releaseLock(); }
}

/** Every morning: yesterday's figures on top of the report tab, one block per day. Old visits (over 90 days) are removed. */
function daily() {
  var day = Utilities.formatDate(new Date(Date.now() - 864e5), TZ, 'yyyy-MM-dd');
  var s = sheet_(R), lines = report_(day).concat(youtube_());
  if (String(s.getRange(1, 1).getDisplayValue()).indexOf(day) >= 0) s.deleteRows(1, Math.min(s.getMaxRows() - 1, lines.length + 1));
  s.insertRowsBefore(1, lines.length + 1);
  s.getRange(1, 1, lines.length, 4).setNumberFormat('@').setValues(lines);
  s.getRange(1, 1, 1, 4).setFontWeight('bold');
  prune_();
}
function report_(day) {
  var d = function (t) { return Utilities.formatDate(new Date(t), TZ, 'yyyy-MM-dd'); };
  var v = rows_(V).filter(function (r) { return d(r[0]) === day; }), c = rows_(C).filter(function (r) { return d(r[0]) === day; });
  var wait = rows_(C).filter(function (r) { return r[5] === 'انتظار'; }).length;
  var secs = v.length ? Math.round(v.reduce(function (n, r) { return n + (+r[5] || 0); }, 0) / v.length) : 0;
  var out = [['تقرير يوم ' + day, 'زيارات الصفحات: ' + v.length, 'متوسط الثواني: ' + secs, 'تعليقات جديدة: ' + c.length + '، بانتظارك: ' + wait]];
  var top = function (title, list, idx, n) {
    var m = {}; list.forEach(function (r) { var k = r[idx] || 'مباشر'; m[k] = (m[k] || 0) + 1; });
    out.push([title, '', '', '']);
    Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, n).forEach(function (k) { out.push(['', String(k), String(m[k]), '']); });
  };
  top('الدول', v, 3, 15); top('الأكثر قراءة', v, 1, 15); top('اللغات', v, 2, 10); top('من أين جاؤوا', v, 4, 8);
  // engagement: people who read to the end or stayed two minutes, plus three points for a comment
  var e = {}; v.forEach(function (r) { if (+r[6] >= 75 || +r[5] >= 120) e[r[1]] = (e[r[1]] || 0) + 1; }); c.forEach(function (r) { e[r[1]] = (e[r[1]] || 0) + 3; });
  out.push(['الأكثر تفاعلًا', '', '', '']);
  Object.keys(e).sort(function (a, b) { return e[b] - e[a]; }).slice(0, 10).forEach(function (k) { out.push(['', k, String(e[k]), '']); });
  return out;
}
function prune_() { old_(V, 90); old_(Y, 400); }
function old_(name, days) {
  var s = sheet_(name), r = rows_(name), cut = Date.now() - days * 864e5, n = 0;
  while (n < r.length && new Date(r[n][0]).getTime() < cut) n++;
  if (n) s.deleteRows(2, n);
}

/** Today's public counts of the channel, kept in their tab, and what grew since the last count. */
function youtube_() {
  try {
    var today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), day = function (t) { return t instanceof Date ? Utilities.formatDate(t, TZ, 'yyyy-MM-dd') : String(t).slice(0, 10); };
    var ch = YouTube.Channels.list('statistics,contentDetails', { id: CHANNEL }).items[0], ids = [], page = '';
    do { var p = YouTube.PlaylistItems.list('contentDetails', { playlistId: ch.contentDetails.relatedPlaylists.uploads, maxResults: 50, pageToken: page }); p.items.forEach(function (i) { ids.push(i.contentDetails.videoId); }); page = p.nextPageToken; } while (page && ids.length < 1000);
    var now = [[today, 'القناة', 'المشتركون: ' + ch.statistics.subscriberCount, +ch.statistics.viewCount, '', '']];
    for (var i = 0; i < ids.length; i += 50) YouTube.Videos.list('snippet,statistics', { id: ids.slice(i, i + 50).join(',') }).items.forEach(function (v) { now.push([today, v.id, safe_(v.snippet.title), +v.statistics.viewCount || 0, +v.statistics.likeCount || 0, +v.statistics.commentCount || 0]); });
    var before = rows_(Y).filter(function (r) { return day(r[0]) < today; }), last = before.length ? day(before[before.length - 1][0]) : '', was = {};
    before.forEach(function (r) { if (day(r[0]) === last) was[r[1]] = r; });
    var s = sheet_(Y), mine = rows_(Y).filter(function (r) { return day(r[0]) === today; }).length;
    if (mine) s.deleteRows(s.getLastRow() - mine + 1, mine);
    s.getRange(s.getLastRow() + 1, 1, now.length, 6).setValues(now);
    var subs = function (r) { return +String(r[2]).replace(/\D/g, ''); }, sign = function (n) { return (n > 0 ? '+' : '') + n; }, c = now[0], w = was['القناة'];
    var out = [['يوتيوب ' + today, 'المشتركون: ' + subs(c) + (w ? ' (' + sign(subs(c) - subs(w)) + ')' : ''), 'كل المشاهدات: ' + c[3], w ? 'الجديد منذ ' + last + ': ' + sign(c[3] - w[3]) : 'أول قراءة، والمقارنة من الغد']];
    out.push([w ? 'الأكثر مشاهدة منذ آخر قراءة' : 'الأكثر مشاهدة', '', '', '']);
    var grow = function (r) { return r[3] - (w && was[r[1]] ? was[r[1]][3] : 0); };
    now.slice(1).sort(function (a, b) { return grow(b) - grow(a); }).slice(0, 10).forEach(function (r) { out.push(['', r[2], (w ? sign(grow(r)) : String(r[3])), w ? 'المجموع: ' + r[3] : '']); });
    return out;
  } catch (x) { return [['يوتيوب', 'تعذّرت القراءة اليوم', String(x).slice(0, 200), '']]; }
}

function sheet_(n) { return SpreadsheetApp.getActive().getSheetByName(n); }
function rows_(n) { var s = sheet_(n), l = s.getLastRow(); return l < 2 ? [] : s.getRange(2, 1, l - 1, s.getLastColumn()).getValues(); }
function clean_(x, n) { return String(x == null ? '' : x).replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, n); }
/** Keeps a visitor's text from being read as a formula. */
function safe_(x) { return /^[=+\-@]/.test(x) ? '\u200b' + x : x; }
function num_(x, max) { return Math.max(0, Math.min(max, Math.round(+x) || 0)); }
/** At most n of one kind in ten minutes, so nobody can flood the sheet. */
function under_(k, n) { var c = CacheService.getScriptCache(), key = k + Math.floor(Date.now() / 6e5), v = +c.get(key) || 0; if (v >= n) return false; c.put(key, String(v + 1), 700); return true; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function country_(z) {
  if (!country_.m) { country_.m = {}; ZONES.split(';').forEach(function (x) { var q = x.split(':'); q[1].split(',').forEach(function (t) { country_.m[t] = q[0]; }); }); }
  var c = country_.m[z]; return c ? NAMES[c] || c : 'غير معروف';
}
var NAMES = {"AD":"أندورا","AE":"الإمارات العربية المتحدة","AF":"أفغانستان","AG":"أنتيغوا وبربودا","AI":"أنغويلا","AL":"ألبانيا","AM":"أرمينيا","AO":"أنغولا","AQ":"أنتاركتيكا","AR":"الأرجنتين","AS":"ساموا الأمريكية","AT":"النمسا","AU":"أستراليا","AW":"أروبا","AX":"جزر آلاند","AZ":"أذربيجان","BA":"البوسنة والهرسك","BB":"بربادوس","BD":"بنغلاديش","BE":"بلجيكا","BF":"بوركينا فاسو","BG":"بلغاريا","BH":"البحرين","BI":"بوروندي","BJ":"بنين","BL":"سان بارتليمي","BM":"برمودا","BN":"بروناي","BO":"بوليفيا","BQ":"هولندا الكاريبية","BR":"البرازيل","BS":"جزر البهاما","BT":"بوتان","BW":"بوتسوانا","BY":"بيلاروس","BZ":"بليز","CA":"كندا","CC":"جزر كوكوس (كيلينغ)","CD":"الكونغو - كينشاسا","CF":"جمهورية أفريقيا الوسطى","CG":"الكونغو - برازافيل","CH":"سويسرا","CI":"ساحل العاج","CK":"جزر كوك","CL":"تشيلي","CM":"الكاميرون","CN":"الصين","CO":"كولومبيا","CR":"كوستاريكا","CU":"كوبا","CV":"الرأس الأخضر","CW":"كوراساو","CX":"جزيرة كريسماس","CY":"قبرص","CZ":"التشيك","DE":"ألمانيا","DJ":"جيبوتي","DK":"الدانمرك","DM":"دومينيكا","DO":"جمهورية الدومينيكان","DZ":"الجزائر","EC":"الإكوادور","EE":"إستونيا","EG":"مصر","EH":"الصحراء الغربية","ER":"إريتريا","ES":"إسبانيا","ET":"إثيوبيا","FI":"فنلندا","FJ":"فيجي","FK":"جزر فوكلاند","FM":"ميكرونيزيا","FO":"جزر فارو","FR":"فرنسا","GA":"الغابون","GB":"المملكة المتحدة","GD":"غرينادا","GE":"جورجيا","GF":"غويانا الفرنسية","GG":"غيرنزي","GH":"غانا","GI":"جبل طارق","GL":"غرينلاند","GM":"غامبيا","GN":"غينيا","GP":"غوادلوب","GQ":"غينيا الاستوائية","GR":"اليونان","GS":"جورجيا الجنوبية وجزر ساندويتش الجنوبية","GT":"غواتيمالا","GU":"غوام","GW":"غينيا بيساو","GY":"غيانا","HK":"هونغ كونغ الصينية (منطقة إدارية خاصة)","HN":"هندوراس","HR":"كرواتيا","HT":"هايتي","HU":"هنغاريا","ID":"إندونيسيا","IE":"أيرلندا","IL":"إسرائيل","IM":"جزيرة مان","IN":"الهند","IO":"الإقليم البريطاني في المحيط الهندي","IQ":"العراق","IR":"إيران","IS":"آيسلندا","IT":"إيطاليا","JE":"جيرسي","JM":"جامايكا","JO":"الأردن","JP":"اليابان","KE":"كينيا","KG":"قيرغيزستان","KH":"كمبوديا","KI":"كيريباتي","KM":"جزر القمر","KN":"سانت كيتس ونيفيس","KP":"كوريا الشمالية","KR":"كوريا الجنوبية","KW":"الكويت","KY":"جزر كايمان","KZ":"كازاخستان","LA":"لاوس","LB":"لبنان","LC":"سانت لوسيا","LI":"ليختنشتاين","LK":"سريلانكا","LR":"ليبيريا","LS":"ليسوتو","LT":"ليتوانيا","LU":"لوكسمبورغ","LV":"لاتفيا","LY":"ليبيا","MA":"المغرب","MC":"موناكو","MD":"مولدوفا","ME":"الجبل الأسود","MF":"سان مارتن","MG":"مدغشقر","MH":"جزر مارشال","MK":"مقدونيا الشمالية","ML":"مالي","MM":"ميانمار (بورما)","MN":"منغوليا","MO":"منطقة ماكاو الإدارية الخاصة","MP":"جزر ماريانا الشمالية","MQ":"جزر المارتينيك","MR":"موريتانيا","MS":"مونتسرات","MT":"مالطا","MU":"موريشيوس","MV":"جزر المالديف","MW":"ملاوي","MX":"المكسيك","MY":"ماليزيا","MZ":"موزمبيق","NA":"ناميبيا","NC":"كاليدونيا الجديدة","NE":"النيجر","NF":"جزيرة نورفولك","NG":"نيجيريا","NI":"نيكاراغوا","NL":"هولندا","NO":"النرويج","NP":"نيبال","NR":"ناورو","NU":"نيوي","NZ":"نيوزيلندا","OM":"عُمان","PA":"بنما","PE":"بيرو","PF":"بولينيزيا الفرنسية","PG":"بابوا غينيا الجديدة","PH":"الفلبين","PK":"باكستان","PL":"بولندا","PM":"سان بيير ومكويلون","PN":"جزر بيتكيرن","PR":"بورتوريكو","PS":"الأراضي الفلسطينية","PT":"البرتغال","PW":"بالاو","PY":"باراغواي","QA":"قطر","RE":"روينيون","RO":"رومانيا","RS":"صربيا","RU":"روسيا","RW":"رواندا","SA":"المملكة العربية السعودية","SB":"جزر سليمان","SC":"سيشل","SD":"السودان","SE":"السويد","SG":"سنغافورة","SH":"سانت هيلينا","SI":"سلوفينيا","SJ":"سفالبارد وجان ماين","SK":"سلوفاكيا","SL":"سيراليون","SM":"سان مارينو","SN":"السنغال","SO":"الصومال","SR":"سورينام","SS":"جنوب السودان","ST":"ساو تومي وبرينسيبي","SV":"السلفادور","SX":"سانت مارتن","SY":"سوريا","SZ":"إسواتيني","TC":"جزر توركس وكايكوس","TD":"تشاد","TF":"الأقاليم الجنوبية الفرنسية","TG":"توغو","TH":"تايلاند","TJ":"طاجيكستان","TK":"توكيلاو","TL":"تيمور - ليشتي","TM":"تركمانستان","TN":"تونس","TO":"تونغا","TR":"تركيا","TT":"ترينيداد وتوباغو","TV":"توفالو","TW":"تايوان","TZ":"تنزانيا","UA":"أوكرانيا","UG":"أوغندا","UM":"جزر الولايات المتحدة النائية","US":"الولايات المتحدة","UY":"أورغواي","UZ":"أوزبكستان","VA":"الفاتيكان","VC":"سانت فنسنت وجزر غرينادين","VE":"فنزويلا","VG":"جزر فيرجن البريطانية","VI":"جزر فيرجن الأمريكية","VN":"فيتنام","VU":"فانواتو","WF":"جزر والس وفوتونا","WS":"ساموا","YE":"اليمن","YT":"مايوت","ZA":"جنوب أفريقيا","ZM":"زامبيا","ZW":"زيمبابوي"};
var ZONES = 'AD:Europe/Andorra;AE:Asia/Dubai;AF:Asia/Kabul;AG:America/Antigua;AI:America/Anguilla;AL:Europe/Tirane;AM:Asia/Yerevan;AO:Africa/Luanda;AQ:Antarctica/McMurdo,Antarctica/Casey,Antarctica/Davis,Antarctica/DumontDUrville,Antarctica/Mawson,Antarctica/Palmer,Antarctica/Rothera,Antarctica/Syowa,Antarctica/Troll,Antarctica/Vostok;AR:America/Argentina/Buenos_Aires,America/Argentina/Cordoba,America/Argentina/Salta,America/Argentina/Jujuy,America/Argentina/Tucuman,America/Argentina/Catamarca,America/Argentina/La_Rioja,America/Argentina/San_Juan,America/Argentina/Mendoza,America/Argentina/San_Luis,America/Argentina/Rio_Gallegos,America/Argentina/Ushuaia,America/Buenos_Aires;AS:Pacific/Pago_Pago;AT:Europe/Vienna;AU:Australia/Lord_Howe,Antarctica/Macquarie,Australia/Hobart,Australia/Melbourne,Australia/Sydney,Australia/Broken_Hill,Australia/Brisbane,Australia/Lindeman,Australia/Adelaide,Australia/Darwin,Australia/Perth,Australia/Eucla;AW:America/Aruba;AX:Europe/Mariehamn;AZ:Asia/Baku;BA:Europe/Sarajevo;BB:America/Barbados;BD:Asia/Dhaka,Asia/Dacca;BE:Europe/Brussels;BF:Africa/Ouagadougou;BG:Europe/Sofia;BH:Asia/Bahrain;BI:Africa/Bujumbura;BJ:Africa/Porto-Novo;BL:America/St_Barthelemy;BM:Atlantic/Bermuda;BN:Asia/Brunei;BO:America/La_Paz;BQ:America/Kralendijk;BR:America/Noronha,America/Belem,America/Fortaleza,America/Recife,America/Araguaina,America/Maceio,America/Bahia,America/Sao_Paulo,America/Campo_Grande,America/Cuiaba,America/Santarem,America/Porto_Velho,America/Boa_Vista,America/Manaus,America/Eirunepe,America/Rio_Branco;BS:America/Nassau;BT:Asia/Thimphu;BW:Africa/Gaborone;BY:Europe/Minsk;BZ:America/Belize;CA:America/St_Johns,America/Halifax,America/Glace_Bay,America/Moncton,America/Goose_Bay,America/Blanc-Sablon,America/Toronto,America/Iqaluit,America/Atikokan,America/Winnipeg,America/Resolute,America/Rankin_Inlet,America/Regina,America/Swift_Current,America/Edmonton,America/Cambridge_Bay,America/Inuvik,America/Vancouver,America/Creston,America/Dawson_Creek,America/Fort_Nelson,America/Whitehorse,America/Dawson;CC:Indian/Cocos;CD:Africa/Kinshasa,Africa/Lubumbashi;CF:Africa/Bangui;CG:Africa/Brazzaville;CH:Europe/Zurich;CI:Africa/Abidjan;CK:Pacific/Rarotonga;CL:America/Santiago,America/Coyhaique,America/Punta_Arenas,Pacific/Easter;CM:Africa/Douala;CN:Asia/Shanghai,Asia/Urumqi,Asia/Chongqing,Asia/Chungking,Asia/Harbin;CO:America/Bogota;CR:America/Costa_Rica;CU:America/Havana;CV:Atlantic/Cape_Verde;CW:America/Curacao;CX:Indian/Christmas;CY:Asia/Nicosia,Asia/Famagusta;CZ:Europe/Prague;DE:Europe/Berlin,Europe/Busingen;DJ:Africa/Djibouti;DK:Europe/Copenhagen;DM:America/Dominica;DO:America/Santo_Domingo;DZ:Africa/Algiers;EC:America/Guayaquil,Pacific/Galapagos;EE:Europe/Tallinn;EG:Africa/Cairo,Egypt;EH:Africa/El_Aaiun;ER:Africa/Asmara;ES:Europe/Madrid,Africa/Ceuta,Atlantic/Canary;ET:Africa/Addis_Ababa;FI:Europe/Helsinki;FJ:Pacific/Fiji;FK:Atlantic/Stanley;FM:Pacific/Chuuk,Pacific/Pohnpei,Pacific/Kosrae;FO:Atlantic/Faroe,Atlantic/Faeroe;FR:Europe/Paris;GA:Africa/Libreville;GB:Europe/London,Europe/Belfast;GD:America/Grenada;GE:Asia/Tbilisi;GF:America/Cayenne;GG:Europe/Guernsey;GH:Africa/Accra;GI:Europe/Gibraltar;GL:America/Nuuk,America/Danmarkshavn,America/Scoresbysund,America/Thule,America/Godthab;GM:Africa/Banjul;GN:Africa/Conakry;GP:America/Guadeloupe;GQ:Africa/Malabo;GR:Europe/Athens;GS:Atlantic/South_Georgia;GT:America/Guatemala;GU:Pacific/Guam;GW:Africa/Bissau;GY:America/Guyana;HK:Asia/Hong_Kong;HN:America/Tegucigalpa;HR:Europe/Zagreb;HT:America/Port-au-Prince;HU:Europe/Budapest;ID:Asia/Jakarta,Asia/Pontianak,Asia/Makassar,Asia/Jayapura;IE:Europe/Dublin;IL:Asia/Jerusalem,Asia/Tel_Aviv;IM:Europe/Isle_of_Man;IN:Asia/Kolkata,Asia/Calcutta;IO:Indian/Chagos;IQ:Asia/Baghdad;IR:Asia/Tehran;IS:Atlantic/Reykjavik;IT:Europe/Rome;JE:Europe/Jersey;JM:America/Jamaica;JO:Asia/Amman;JP:Asia/Tokyo;KE:Africa/Nairobi;KG:Asia/Bishkek;KH:Asia/Phnom_Penh;KI:Pacific/Tarawa,Pacific/Kanton,Pacific/Kiritimati;KM:Indian/Comoro;KN:America/St_Kitts;KP:Asia/Pyongyang;KR:Asia/Seoul;KW:Asia/Kuwait;KY:America/Cayman;KZ:Asia/Almaty,Asia/Qyzylorda,Asia/Qostanay,Asia/Aqtobe,Asia/Aqtau,Asia/Atyrau,Asia/Oral;LA:Asia/Vientiane;LB:Asia/Beirut;LC:America/St_Lucia;LI:Europe/Vaduz;LK:Asia/Colombo;LR:Africa/Monrovia;LS:Africa/Maseru;LT:Europe/Vilnius;LU:Europe/Luxembourg;LV:Europe/Riga;LY:Africa/Tripoli;MA:Africa/Casablanca;MC:Europe/Monaco;MD:Europe/Chisinau;ME:Europe/Podgorica;MF:America/Marigot;MG:Indian/Antananarivo;MH:Pacific/Majuro,Pacific/Kwajalein;MK:Europe/Skopje;ML:Africa/Bamako;MM:Asia/Yangon,Asia/Rangoon;MN:Asia/Ulaanbaatar,Asia/Hovd;MO:Asia/Macau;MP:Pacific/Saipan;MQ:America/Martinique;MR:Africa/Nouakchott;MS:America/Montserrat;MT:Europe/Malta;MU:Indian/Mauritius;MV:Indian/Maldives;MW:Africa/Blantyre;MX:America/Mexico_City,America/Cancun,America/Merida,America/Monterrey,America/Matamoros,America/Chihuahua,America/Ciudad_Juarez,America/Ojinaga,America/Mazatlan,America/Bahia_Banderas,America/Hermosillo,America/Tijuana;MY:Asia/Kuala_Lumpur,Asia/Kuching;MZ:Africa/Maputo;NA:Africa/Windhoek;NC:Pacific/Noumea;NE:Africa/Niamey;NF:Pacific/Norfolk;NG:Africa/Lagos;NI:America/Managua;NL:Europe/Amsterdam;NO:Europe/Oslo;NP:Asia/Kathmandu,Asia/Katmandu;NR:Pacific/Nauru;NU:Pacific/Niue;NZ:Pacific/Auckland,Pacific/Chatham;OM:Asia/Muscat;PA:America/Panama;PE:America/Lima;PF:Pacific/Tahiti,Pacific/Marquesas,Pacific/Gambier;PG:Pacific/Port_Moresby,Pacific/Bougainville;PH:Asia/Manila;PK:Asia/Karachi;PL:Europe/Warsaw;PM:America/Miquelon;PN:Pacific/Pitcairn;PR:America/Puerto_Rico;PS:Asia/Gaza,Asia/Hebron;PT:Europe/Lisbon,Atlantic/Madeira,Atlantic/Azores;PW:Pacific/Palau;PY:America/Asuncion;QA:Asia/Qatar;RE:Indian/Reunion;RO:Europe/Bucharest;RS:Europe/Belgrade;RU:Europe/Kaliningrad,Europe/Moscow,Europe/Kirov,Europe/Volgograd,Europe/Astrakhan,Europe/Saratov,Europe/Ulyanovsk,Europe/Samara,Asia/Yekaterinburg,Asia/Omsk,Asia/Novosibirsk,Asia/Barnaul,Asia/Tomsk,Asia/Novokuznetsk,Asia/Krasnoyarsk,Asia/Irkutsk,Asia/Chita,Asia/Yakutsk,Asia/Khandyga,Asia/Vladivostok,Asia/Ust-Nera,Asia/Magadan,Asia/Sakhalin,Asia/Srednekolymsk,Asia/Kamchatka,Asia/Anadyr;RW:Africa/Kigali;SA:Asia/Riyadh;SB:Pacific/Guadalcanal;SC:Indian/Mahe;SD:Africa/Khartoum;SE:Europe/Stockholm;SG:Asia/Singapore;SH:Atlantic/St_Helena;SI:Europe/Ljubljana;SJ:Arctic/Longyearbyen;SK:Europe/Bratislava;SL:Africa/Freetown;SM:Europe/San_Marino;SN:Africa/Dakar;SO:Africa/Mogadishu;SR:America/Paramaribo;SS:Africa/Juba;ST:Africa/Sao_Tome;SV:America/El_Salvador;SX:America/Lower_Princes;SY:Asia/Damascus;SZ:Africa/Mbabane;TC:America/Grand_Turk;TD:Africa/Ndjamena;TF:Indian/Kerguelen;TG:Africa/Lome;TH:Asia/Bangkok;TJ:Asia/Dushanbe;TK:Pacific/Fakaofo;TL:Asia/Dili;TM:Asia/Ashgabat;TN:Africa/Tunis;TO:Pacific/Tongatapu;TR:Europe/Istanbul,Asia/Istanbul;TT:America/Port_of_Spain;TV:Pacific/Funafuti;TW:Asia/Taipei;TZ:Africa/Dar_es_Salaam;UA:Europe/Simferopol,Europe/Kyiv,Europe/Kiev;UG:Africa/Kampala;UM:Pacific/Midway,Pacific/Wake;US:America/New_York,America/Detroit,America/Kentucky/Louisville,America/Kentucky/Monticello,America/Indiana/Indianapolis,America/Indiana/Vincennes,America/Indiana/Winamac,America/Indiana/Marengo,America/Indiana/Petersburg,America/Indiana/Vevay,America/Chicago,America/Indiana/Tell_City,America/Indiana/Knox,America/Menominee,America/North_Dakota/Center,America/North_Dakota/New_Salem,America/North_Dakota/Beulah,America/Denver,America/Boise,America/Phoenix,America/Los_Angeles,America/Anchorage,America/Juneau,America/Sitka,America/Metlakatla,America/Yakutat,America/Nome,America/Adak,Pacific/Honolulu,America/Indianapolis,America/Louisville;UY:America/Montevideo;UZ:Asia/Samarkand,Asia/Tashkent;VA:Europe/Vatican;VC:America/St_Vincent;VE:America/Caracas;VG:America/Tortola;VI:America/St_Thomas;VN:Asia/Ho_Chi_Minh,Asia/Saigon;VU:Pacific/Efate;WF:Pacific/Wallis;WS:Pacific/Apia;YE:Asia/Aden;YT:Indian/Mayotte;ZA:Africa/Johannesburg;ZM:Africa/Lusaka;ZW:Africa/Harare';
