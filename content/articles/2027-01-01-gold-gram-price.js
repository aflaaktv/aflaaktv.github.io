export default {
  slug: 'gold-gram-price', date: '2027-01-01', topic: 'econ', cat: ['economy'], state: 'established', pic: 'goldrings',
  en: {
    title: 'How to work out the price of a gram of gold from the ounce',
    dek: 'The news gives gold in dollars for an ounce. Shops sell it by the gram. Three steps take you from one to the other.',
    short: [
      'Divide the price of the ounce by 31.1034768 to get a gram of pure gold in dollars.',
      'Multiply by your currency’s rate, then by the karat divided by 24.',
      'The gold ounce is a troy ounce. It is heavier than the ounce used for food.',
      'The shop adds the cost of the work, its profit and sometimes a tax.',
    ],
    body: `The news says that gold stands at so many dollars. The shop window shows another number, for a gram, in your own currency. Both can be right, and you can check one against the other on a phone calculator.

## First, which ounce?

Gold is quoted in US dollars for a fine troy ounce. “Fine” means that only the pure gold is counted, whatever the bar looks like [lbma]. A troy ounce is 31.1034768 grams. The ordinary ounce on a packet of food is lighter, about 28.35 grams [perth]. Using the wrong one puts your result about 10% too high.

## The three steps

Take a price of $3,600 an ounce. It is a round number chosen for the example, not today’s price.

- **Ounce to gram:** 3,600 ÷ 31.1034768 = $115.74 for a gram of pure gold.
- **Karat:** for 18 karat, 115.74 × 18 ÷ 24 = $86.81.
- **Currency:** multiply by the rate. If one dollar buys 0.90 of your currency, the gram is 86.81 × 0.90 = 78.13.

For 22 karat use 22 ÷ 24, and for 14 karat use 14 ÷ 24. [[articles/gold-karats|What the karats mean]] is explained on a page of its own.

## Why the shop asks for more

The result is the value of the metal alone. A finished piece also carries the cost of the work, the shop’s profit and, in many countries, a tax. A plain bar needs little work. A fine chain with small links needs a lot.

To compare two shops, divide the full price of each piece by its weight, then set the result beside the price of the gram in the same karat. What is left over is what you pay above the gold itself.

The [[economy/gold-price|price page]] does these steps with the price of the day. You can type the weight, the karat and the charge for the work.`,
  },
  ar: {
    title: 'كيف يُحسب سعر جرام الذهب من سعر الأونصة؟',
    dek: 'الأخبار تذكر الذهب بالدولار للأونصة، والمحلات تبيعه بالجرام. ثلاث خطوات تنقلك من هذا إلى ذاك.',
    short: [
      'اقسم سعر الأونصة على 31.1034768 لتعرف سعر جرام الذهب الخالص بالدولار.',
      'اضربه في سعر صرف عملتك، ثم في العيار مقسومًا على 24.',
      'أونصة الذهب هي أونصة التروي، وهي أثقل من الأونصة المستعملة للطعام.',
      'يضيف المحل أجرة الصنعة وربحه وأحيانًا ضريبة.',
    ],
    body: `تقول الأخبار إن الذهب وصل إلى كذا دولار. وواجهة المحل تعرض رقمًا آخر، للجرام وبعملتك. قد يكون الرقمان صحيحين، ويمكنك أن تقارن بينهما بحاسبة الهاتف.

## أولًا، أي أونصة؟

يُسعَّر الذهب بالدولار الأمريكي لأونصة التروي من الذهب الصافي، أي إن الذهب الخالص وحده هو الذي يُحسب مهما كان شكل السبيكة [lbma]. وأونصة التروي 31.1034768 جرامًا. أما الأونصة العادية على علب الطعام فأخف، نحو 28.35 جرامًا [perth]. ومن يستعمل الخطأ منهما تخرج نتيجته أعلى بنحو 10%.

## الخطوات الثلاث

لنأخذ سعر 3,600 دولار للأونصة. هذا رقم سهل للمثال فقط، وليس سعر اليوم.

- **من الأونصة إلى الجرام:** 3,600 ÷ 31.1034768 = 115.74 دولارًا لجرام الذهب الخالص.
- **العيار:** لعيار 18 نحسب 115.74 × 18 ÷ 24 = 86.81 دولارًا.
- **العملة:** نضرب في سعر الصرف. إذا كان الدولار يساوي 0.90 من عملتك، فالجرام 86.81 × 0.90 = 78.13.

لعيار 22 استعمل 22 ÷ 24، ولعيار 14 استعمل 14 ÷ 24. وفي صفحة مستقلة شرحنا [[articles/gold-karats|معنى العيارات]].

## لماذا يطلب المحل أكثر

النتيجة هي قيمة المعدن وحده. القطعة الجاهزة تحمل أيضًا أجرة الصنعة وربح المحل، وفي بلدان كثيرة ضريبة. السبيكة البسيطة تحتاج إلى عمل قليل، والسلسلة الناعمة ذات الحلقات الصغيرة تحتاج إلى عمل كثير.

لتقارن بين محلين، اقسم السعر الكامل لكل قطعة على وزنها، ثم ضع الناتج بجانب سعر الجرام من العيار نفسه. الفرق هو ما تدفعه فوق الذهب نفسه.

[[economy/gold-price|صفحة السعر]] تحسب هذه الخطوات بسعر اليوم، وفيها تكتب الوزن والعيار وأجرة الصنعة.`,
  },
  sources: {
    lbma: ['guide', 'LBMA, The OTC Guide: The Price.', 'https://www.lbma.org.uk/publications/the-otc-guide/the-price'],
    perth: ['agency', 'The Perth Mint, “Troy ounce vs ounce: what’s the difference?”.', 'https://perthmint.com/news/investor/investor-knowledge/troy-ounce-vs-ounce-whats-the-difference'],
  },
};
