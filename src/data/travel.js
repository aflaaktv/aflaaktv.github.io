import { href } from './langs.js';
// Travel door: destinations, tours and the words of the new shape.
// Arabic and English first; every other language falls back to English
// for these labels until its own words are written, so nothing breaks.
export const words = {
  ar: {
    home: 'الرئيسية', destinations: 'الوجهات', plan: 'خطّط رحلتك', encyclopedia: 'الموسوعة', more: 'المزيد',
    travel: 'السفر', where: 'إلى أين تريد أن تسافر؟', readAbout: 'عمّ تريد أن تقرأ؟',
    search: 'ابحث', days2: 'يومان', days4: '4 أيام', days7: 'أسبوع',
    travelLead: 'أدلة المواقع الأثرية بأسعارها ومواعيدها، وجولات تحجزها.',
    encLead: 'مقالات بمصادرها عن مصر القديمة والآثار والعلوم والفضاء.',
    readyGuides: 'الأدلة الجاهزة', egypt: 'مصر', giza: 'أهرامات الجيزة وأبو الهول',
    egyptLine: 'الأهرامات والمعابد والمتحف الكبير، مرتبة بحسب أيامك.',
    gizaLine: 'التذاكر والمواعيد وما تراه بترتيب المشي.',
    openGuide: 'افتح الدليل الكامل', bookNow: 'احجز الآن', bookTour: 'احجز جولة',
    paid: 'رابط مدفوع · يفتح GetYourGuide',
    commission: 'نحصل على عمولة إذا حجزت من الروابط في هذه الصفحة.',
    ticket: 'التذكرة', opens: 'تفتح', lastEntry: 'آخر دخول', enough: 'الوقت الكافي',
    tours: 'جولات تحجزها الآن', factsNote: 'الأسعار والمواعيد قُرئت في 30 ديسمبر 2026 من المواقع الرسمية، وراجعها قبل زيارتك.',
    youtube: 'شاهد أفلامنا على يوتيوب', halfDay: 'نصف يوم',
    egp: 'جنيه', approx: 'نحو',
  },
  en: {
    home: 'Home', destinations: 'Destinations', plan: 'Plan your trip', encyclopedia: 'Encyclopedia', more: 'More',
    travel: 'Travel', where: 'Where do you want to travel?', readAbout: 'What do you want to read about?',
    search: 'Search', days2: '2 days', days4: '4 days', days7: 'A week',
    travelLead: 'Guides to archaeological sites with prices and hours, and tours you can book.',
    encLead: 'Sourced articles on ancient Egypt, archaeology, science and space.',
    readyGuides: 'Guides ready now', egypt: 'Egypt', giza: 'Giza pyramids and the Sphinx',
    egyptLine: 'Pyramids, temples and the Grand Egyptian Museum, arranged by your days.',
    gizaLine: 'Tickets, hours and what to see in walking order.',
    openGuide: 'Open the full guide', bookNow: 'Book now', bookTour: 'Book a tour',
    paid: 'Paid link · opens GetYourGuide',
    commission: 'We earn a commission if you book through the links on this page.',
    ticket: 'Ticket', opens: 'Opens', lastEntry: 'Last entry', enough: 'Time needed',
    tours: 'Tours you can book now', factsNote: 'Prices and hours were read on 30 December 2026 on the official sites; check them again before your visit.',
    youtube: 'Watch our films on YouTube', halfDay: 'Half a day',
    egp: 'EGP', approx: 'about',
  },
};
export const tw = (lang) => words[lang] ?? words.en;

// One rate, one place, with its date: Egyptian central bank, 30 Dec 2026.
export const EGP_PER_USD = 53.85;
export const usd = (egp) => Math.round(egp / EGP_PER_USD);

// Tours: names in Arabic and English, the GetYourGuide path, a photo we own.
// No tour price, rating or discount is shown: none comes live from the partner.
export const tours = {
  half: { pic: 'giza', path: 'cairo-l92/from-cairo-half-day-tour-to-pyramids-of-giza-and-the-sphinx-t281882',
    ar: ['نصف يوم في الأهرامات وأبي الهول', 'أهرامات الجيزة وأبو الهول', 'جولة نصف يوم من القاهرة'],
    en: ['Half day at the pyramids and the Sphinx', 'Giza pyramids and the Sphinx', 'Half-day tour from Cairo'] },
  gemtour: { pic: 'tutmask', path: 'cairo-l92/cairo-grand-egyptian-museum-pyramids-sphinx-tour-lunch-t851104',
    ar: ['الأهرامات والمتحف المصري الكبير', 'الأهرامات وأبو الهول والمتحف الكبير', 'معها غداء'],
    en: ['Pyramids and the Grand Egyptian Museum', 'Pyramids, Sphinx and the Grand Museum', 'Lunch included'] },
  saq: { pic: 'saqqara', path: 'cairo-l92/cairo-sakkara-memphis-and-dahshur-private-guided-tour-t442624',
    ar: ['سقارة وممفيس ودهشور', 'جولة مع مرشد', 'معها غداء'],
    en: ['Saqqara, Memphis and Dahshur', 'Guided tour', 'Lunch included'] },
  kings: { pic: 'valley', path: 'luxor-l109/luxor-shared-full-day-tour-to-luxor-west-bank-t454032',
    ar: ['وادي الملوك ومعبد حتشبسوت', '5 ساعات مع مرشد وغداء', 'توصيل من فندقك في الأقصر وإليه'],
    en: ['Valley of the Kings and Hatshepsut temple', '5 hours with a guide and lunch', 'Hotel pickup and drop-off in Luxor'] },
};

// Arabic uses the tested ar-eg prefix; other languages use the plain path
// until each prefix has been tried once before publishing.
export const bookUrl = (tour, lang, cmp) =>
  `https://www.getyourguide.com/${lang === 'ar' ? 'ar-eg/' : ''}${tours[tour].path}/?partner_id=RKVEMFD&utm_medium=online_publisher&cmp=${cmp}`;

// Facts read from the guides themselves (official sites, 30 Dec 2026).
export const guideFacts = {
  'giza-guide': { ticketEgp: 700, opens: { ar: '7 صباحًا', en: '7 AM' }, last: { ar: '4 عصرًا', en: '4 PM' }, tours: ['half', 'gemtour'], cmp: 'eg-giza' },
  egypt: { ticketEgp: 700, opens: { ar: '7 صباحًا', en: '7 AM' }, last: { ar: '4 عصرًا', en: '4 PM' }, tours: ['half', 'gemtour', 'saq', 'kings'], cmp: 'egypt' },
};

// The guides exist in these languages so far; elsewhere the door
// leads to the English guide instead of a page that is not there.
export const guideLangs = ['ar', 'en', 'de', 'es', 'fr', 'it', 'pl', 'ru'];
export const guideHref = (lang, slug) => href(guideLangs.includes(lang) ? lang : 'en', `articles/${slug}/`);
