// The words of the gold price page (economy/gold-price/) and of its door: English and Arabic here, the other languages in economy.txt
// (a block for each language: `== code`, then one line for each key below, in this order; a missing line stops the build).
import fs from 'node:fs';
const KEYS = 'gold goldTitle goldDek card open texts karat fine perGram ounce up down same read utc saved bank source closed world asks calc calcSub weight kind work metal making total none chart chartSub 31 92 366 top low end chartSay chartSource table tableSub currency advice'.split(' ');
export const economy = {
  en: {
    name: 'Economy', lead: 'The price of gold in your own currency, why it rises and falls, and what the banks expect. Figures with their sources, in plain words.',
    gold: 'Gold price today', goldTitle: 'Gold price today per ounce and per gram: 24, 22, 18 and 14 karat', goldDek: 'The price of an ounce, and of a gram in six karats, in the currency you choose, with a calculator and a chart of the past months.',
    card: 'A gram of 24 karat gold', open: 'See all karats and the calculator', texts: 'Gold in plain words',
    karat: '{k} karat', fine: 'stamped {f}', perGram: 'Price of a gram', ounce: 'Troy ounce (31.1 grams)',
    up: '{p} above the price of {d}', down: '{p} below the price of {d}', same: 'About the same as on {d}',
    read: 'Price read: {t}', utc: 'UTC', saved: 'We could not refresh the price just now. This is the last one we read: {t}', bank: 'The live price is out of reach. This is the daily price of the National Bank of Poland of {t}',
    source: 'Source', closed: 'The world market closes on Saturdays, Sundays and some holidays. The price stands still until it opens.',
    world: 'This is the price of the metal on the world market. Shops add the cost of the work and their profit, and sometimes a tax, so a piece costs more in the shop. Local prices can also differ from the world price.',
    asks: 'When this page opens, your browser asks gold-api.com for the newest price, so that service sees your IP address, as any site you open does.',
    calc: 'Gold calculator', calcSub: 'Type the weight and choose the karat. Add what the shop asks for the work if you know it.', weight: 'Weight in grams', kind: 'Karat', work: 'Charge for the work, per gram', metal: 'Value of the gold', making: 'The work', total: 'Total', none: 'Without tax and without the shop’s profit.',
    chart: 'The price of gold over time', chartSub: 'US dollars for a gram of fine gold (24 karat)', periods: { 31: '1 month', 92: '3 months', 366: '1 year' }, top: 'Highest', low: 'Lowest', end: 'Last day', chartSay: 'A line chart of the price of a gram of fine gold in US dollars, from {a} ({x}) to {b} ({y}).',
    chartSource: 'Source: nbp.pl, the daily prices of the National Bank of Poland, data as of {d}. We modified them: the price in zloty is turned into dollars with the bank’s own rate of the same day. They follow the market by about a day, so the last point can differ from the price at the top.',
    table: 'A gram of gold in other currencies', tableSub: 'The world price of the metal at today’s exchange rate, before any shop’s charge.', currency: 'Currency',
    advice: 'These pages are for information. They are not investment advice, and a past price promises nothing about the next one.', on: 'On this page', more: 'Read on',
  },
  ar: {
    name: 'الاقتصاد', lead: 'سعر الذهب بعملتك، ولماذا يرتفع وينخفض، وماذا تتوقع له البنوك. أرقام بمصادرها وكلام بسيط.',
    gold: 'سعر الذهب اليوم', goldTitle: 'سعر الذهب اليوم للأونصة والجرام: عيار 24 و22 و21 و18 و14', goldDek: 'سعر الأونصة، وسعر الجرام بستة عيارات، بالعملة التي تختارها، مع حاسبة ورسم للأشهر الماضية.',
    card: 'جرام الذهب عيار 24', open: 'كل العيارات والحاسبة', texts: 'الذهب بكلام بسيط',
    karat: 'عيار {k}', fine: 'الختم {f}', perGram: 'سعر الجرام', ounce: 'الأونصة (31.1 جرام)',
    up: 'أعلى من سعر {d} بنسبة {p}', down: 'أقل من سعر {d} بنسبة {p}', same: 'قريب من سعر {d}',
    read: 'قُرئ السعر: {t}', utc: 'بتوقيت غرينتش', saved: 'تعذّر تحديث السعر الآن. هذا آخر سعر قرأناه: {t}', bank: 'تعذّر الوصول إلى السعر المباشر. هذا السعر اليومي للبنك الوطني البولندي بتاريخ {t}',
    source: 'المصدر', closed: 'السوق العالمي مغلق يومي السبت والأحد وفي بعض الأعياد، فيبقى السعر ثابتًا حتى يفتح.',
    world: 'هذا سعر المعدن في السوق العالمي. تضيف المحلات أجرة الصنعة وربحها، وأحيانًا ضريبة، فتكون القطعة في المحل أغلى. وقد يختلف السعر المحلي أيضًا عن السعر العالمي.',
    asks: 'عند فتح هذه الصفحة يطلب متصفحك أحدث سعر من gold-api.com، فترى تلك الخدمة عنوان IP الخاص بك كما يراه أي موقع تفتحه.',
    calc: 'حاسبة الذهب', calcSub: 'اكتب الوزن واختر العيار. وأضف أجرة الصنعة التي يطلبها المحل إن عرفتها.', weight: 'الوزن بالجرام', kind: 'العيار', work: 'أجرة الصنعة للجرام', metal: 'قيمة الذهب', making: 'الصنعة', total: 'المجموع', none: 'من دون الضريبة وربح المحل.',
    chart: 'سعر الذهب مع الوقت', chartSub: 'بالدولار لجرام الذهب الخالص (عيار 24)', periods: { 31: 'شهر', 92: '3 أشهر', 366: 'سنة' }, top: 'الأعلى', low: 'الأدنى', end: 'آخر يوم', chartSay: 'رسم خطي لسعر جرام الذهب الخالص بالدولار من {a} ({x}) إلى {b} ({y}).',
    chartSource: 'المصدر: nbp.pl، الأسعار اليومية للبنك الوطني البولندي، والبيانات حتى {d}. عدّلناها: حوّلنا السعر من الزلوتي إلى الدولار بسعر الصرف الذي نشره البنك في اليوم نفسه. وهي تتأخر عن السوق نحو يوم، فقد تختلف آخر نقطة عن السعر في أعلى الصفحة.',
    table: 'سعر جرام الذهب بعملات أخرى', tableSub: 'سعر المعدن العالمي بسعر صرف اليوم، قبل أي إضافة من المحلات.', currency: 'العملة',
    advice: 'هذه الصفحات للمعلومات فقط. ليست نصيحة استثمارية، والسعر الماضي لا يَعِد بشيء عن السعر القادم.', on: 'في هذه الصفحة', more: 'اقرأ أيضًا',
  },
};
const marks = (t) => (t.match(/\{\w\}/g) ?? []).sort().join(), base = (k) => (/^\d/.test(k) ? economy.en.periods[k] : economy.en[k]);
for (const b of fs.readFileSync('src/data/economy.txt', 'utf8').split(/^== /m).slice(1)) {
  const [code, ...t] = b.trim().split('\n'), o = { periods: {} };
  if (t.length !== KEYS.length || t.some((x, i) => !x.trim() || marks(x) !== marks(base(KEYS[i])))) throw new Error(`src/data/economy.txt: ${code} has ${t.length} of ${KEYS.length} lines, or a {mark} is missing in: ${KEYS.filter((k, i) => marks(t[i] ?? '') !== marks(base(k))).join(' ')}`);
  KEYS.forEach((k, i) => { if (/^\d/.test(k)) o.periods[k] = t[i]; else o[k] = t[i]; }); economy[code] = o;
}
// The currencies of the table on the gold page: one order for every language.
export const TABLE = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CNY', 'CAD', 'AUD', 'CHF', 'BRL', 'MXN', 'TRY', 'IDR', 'ZAR', 'PKR', 'AED', 'SAR'];
export const economyLangs = Object.keys(economy);
