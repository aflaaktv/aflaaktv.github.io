import fs from 'node:fs';
import { href } from './langs.js';
import { ui } from './ui.js';
import { atlas } from './atlas.js';
import { tickets } from './tickets.js';
// The travel door: its words, the places, the tours and the day plans.
// Here the languages that have the guides; the others in travel-words.txt.
export const words = {
  ar: {
    destinations: 'الوجهات', plan: 'خطّط رحلتك', more: 'المزيد',
    travel: 'السفر', where: 'إلى أين تريد أن تسافر؟', readAbout: 'عمّ تريد أن تقرأ؟',
    search: 'ابحث', days2: 'يومان', days4: '4 أيام', days7: 'أسبوع',
    travelLead: 'أدلة المواقع الأثرية بأسعارها ومواعيدها، وجولات تحجزها.',
    encLead: 'مقالات بمصادرها عن مصر القديمة والآثار والعلوم والفضاء، والذكاء الاصطناعي والتقنية، والاقتصاد.',
    egypt: 'مصر', giza: 'أهرامات الجيزة وأبو الهول',
            openGuide: 'افتح الدليل الكامل', bookNow: 'احجز الآن',     paid: 'رابط مدفوع · يفتح GetYourGuide',
    commission: 'نحصل على عمولة إذا حجزت من الروابط في هذه الصفحة.',
    ticket: 'التذكرة', opens: 'تفتح', lastEntry: 'آخر دخول', enough: 'الوقت الكافي',
    tours: 'جولات تحجزها الآن', factsNote: 'الأسعار والمواعيد قُرئت في 30 ديسمبر 2026 من المواقع الرسمية، وراجعها قبل زيارتك.',
    halfDay: 'نصف يوم',
    gizaFacts: 'أهرامات الجيزة',
  },
  en: {
    destinations: 'Destinations', plan: 'Trip plan', more: 'More',
    travel: 'Travel', where: 'Where do you want to travel?', readAbout: 'What do you want to read about?',
    search: 'Search', days2: '2 days', days4: '4 days', days7: 'A week',
    travelLead: 'Guides to archaeological sites with prices and hours, and tours you can book.',
    encLead: 'Sourced articles on ancient Egypt, archaeology, science and space, AI and technology, and the economy.',
    egypt: 'Egypt', giza: 'Giza pyramids and the Sphinx',
            openGuide: 'Open the full guide', bookNow: 'Book now',     paid: 'Paid link · opens GetYourGuide',
    commission: 'We earn a commission if you book through the links on this page.',
    ticket: 'Ticket', opens: 'Opens', lastEntry: 'Last entry', enough: 'Time needed',
    tours: 'Tours you can book now', factsNote: 'Prices and hours were read on 30 December 2026 on the official sites; check them again before your visit.',
    halfDay: 'Half a day',
    gizaFacts: 'Giza pyramids',
  },
  de: { destinations:'Reiseziele', plan:'Reiseplan', more:'Mehr', travel:'Reisen', where:'Wohin möchtest du reisen?', readAbout:'Worüber möchtest du lesen?', search:'Suchen', days2:'2 Tage', days4:'4 Tage', days7:'Eine Woche', travelLead:'Führer zu archäologischen Stätten mit Preisen und Öffnungszeiten, und buchbare Touren.', encLead:'Artikel mit Quellen über das alte Ägypten, Archäologie, Wissenschaft und Weltraum.', egypt:'Ägypten', giza:'Pyramiden von Gizeh und die Sphinx', openGuide:'Vollständigen Führer öffnen', bookNow:'Jetzt buchen', paid:'Bezahlter Link · öffnet GetYourGuide', commission:'Wir erhalten eine Provision, wenn du über die Links auf dieser Seite buchst.', ticket:'Ticket', opens:'Öffnet', lastEntry:'Letzter Einlass', enough:'Benötigte Zeit', tours:'Jetzt buchbare Touren', factsNote:'Preise und Öffnungszeiten wurden am 30. Dezember 2026 auf den offiziellen Seiten gelesen; prüfe sie vor deinem Besuch erneut.', halfDay:'Ein halber Tag', gizaFacts:'Pyramiden von Gizeh' },
  es: { destinations:'Destinos', plan:'Itinerario', more:'Más', travel:'Viajar', where:'¿Adónde quieres viajar?', readAbout:'¿Sobre qué quieres leer?', search:'Buscar', days2:'2 días', days4:'4 días', days7:'Una semana', travelLead:'Guías de sitios arqueológicos con precios y horarios, y excursiones que puedes reservar.', encLead:'Artículos con fuentes sobre el antiguo Egipto, arqueología, ciencia y espacio.', egypt:'Egipto', giza:'Pirámides de Guiza y la Esfinge', openGuide:'Abrir la guía completa', bookNow:'Reservar ahora', paid:'Enlace de pago · abre GetYourGuide', commission:'Ganamos una comisión si reservas a través de los enlaces de esta página.', ticket:'Entrada', opens:'Abre', lastEntry:'Última entrada', enough:'Tiempo necesario', tours:'Excursiones que puedes reservar ahora', factsNote:'Los precios y horarios se leyeron el 30 de diciembre de 2026 en los sitios oficiales; revísalos antes de tu visita.', halfDay:'Medio día', gizaFacts:'Pirámides de Guiza' },
  fr: { destinations:'Destinations', plan:'Itinéraire', more:'Plus', travel:'Voyager', where:'Où voulez-vous voyager ?', readAbout:'Que voulez-vous lire ?', search:'Rechercher', days2:'2 jours', days4:'4 jours', days7:'Une semaine', travelLead:'Guides de sites archéologiques avec prix et horaires, et excursions à réserver.', encLead:"Articles sourcés sur l'Égypte ancienne, l'archéologie, la science et l'espace.", egypt:'Égypte', giza:'Pyramides de Gizeh et le Sphinx', openGuide:'Ouvrir le guide complet', bookNow:'Réserver', paid:'Lien rémunéré · ouvre GetYourGuide', commission:'Nous touchons une commission si vous réservez par les liens de cette page.', ticket:'Billet', opens:'Ouvre', lastEntry:'Dernière entrée', enough:'Temps nécessaire', tours:'Excursions à réserver maintenant', factsNote:'Prix et horaires lus le 30 décembre 2026 sur les sites officiels ; vérifiez-les avant votre visite.', halfDay:'Une demi-journée', gizaFacts:'Pyramides de Gizeh' },
  it: { destinations:'Destinazioni', plan:'Itinerario', more:'Altro', travel:'Viaggiare', where:'Dove vuoi viaggiare?', readAbout:'Di cosa vuoi leggere?', search:'Cerca', days2:'2 giorni', days4:'4 giorni', days7:'Una settimana', travelLead:'Guide ai siti archeologici con prezzi e orari, e tour da prenotare.', encLead:"Articoli con fonti sull'antico Egitto, archeologia, scienza e spazio.", egypt:'Egitto', giza:'Piramidi di Giza e la Sfinge', openGuide:'Apri la guida completa', bookNow:'Prenota ora', paid:'Link a pagamento · apre GetYourGuide', commission:'Guadagniamo una commissione se prenoti dai link di questa pagina.', ticket:'Biglietto', opens:'Apre', lastEntry:'Ultimo ingresso', enough:'Tempo necessario', tours:'Tour prenotabili ora', factsNote:'Prezzi e orari letti il 30 dicembre 2026 sui siti ufficiali; ricontrollali prima della visita.', halfDay:'Mezza giornata', gizaFacts:'Piramidi di Giza' },
  pl: { destinations:'Kierunki', plan:'Plan', more:'Więcej', travel:'Podróże', where:'Dokąd chcesz pojechać?', readAbout:'O czym chcesz czytać?', search:'Szukaj', days2:'2 dni', days4:'4 dni', days7:'Tydzień', travelLead:'Przewodniki po stanowiskach archeologicznych z cenami i godzinami oraz wycieczki do rezerwacji.', encLead:'Artykuły ze źródłami o starożytnym Egipcie, archeologii, nauce i kosmosie.', egypt:'Egipt', giza:'Piramidy w Gizie i Sfinks', openGuide:'Otwórz pełny przewodnik', bookNow:'Rezerwuj teraz', paid:'Płatny link · otwiera GetYourGuide', commission:'Otrzymujemy prowizję, jeśli zarezerwujesz przez linki na tej stronie.', ticket:'Bilet', opens:'Otwiera', lastEntry:'Ostatnie wejście', enough:'Potrzebny czas', tours:'Wycieczki do rezerwacji teraz', factsNote:'Ceny i godziny odczytano 30 grudnia 2026 na oficjalnych stronach; sprawdź je przed wizytą.', halfDay:'Pół dnia', gizaFacts:'Piramidy w Gizie' },
  ru: { destinations:'Направления', plan:'Маршрут', more:'Ещё', travel:'Путешествия', where:'Куда вы хотите поехать?', readAbout:'О чём вы хотите читать?', search:'Найти', days2:'2 дня', days4:'4 дня', days7:'Неделя', travelLead:'Путеводители по археологическим местам с ценами и часами работы и экскурсии для бронирования.', encLead:'Статьи с источниками о древнем Египте, археологии, науке и космосе.', egypt:'Египет', giza:'Пирамиды Гизы и Сфинкс', openGuide:'Открыть полный путеводитель', bookNow:'Забронировать', paid:'Платная ссылка · открывает GetYourGuide', commission:'Мы получаем комиссию, если вы бронируете по ссылкам на этой странице.', ticket:'Билет', opens:'Открывается', lastEntry:'Последний вход', enough:'Нужно времени', tours:'Экскурсии для бронирования сейчас', factsNote:'Цены и часы работы прочитаны 30 декабря 2026 года на официальных сайтах; проверьте их перед визитом.', halfDay:'Полдня', gizaFacts:'Пирамиды Гизы' },
};
const more = {
 "ar": {
  "places": "أشهر مواقع مصر",
  "plans": "كم يومًا عندك في مصر؟",
  "plansSub": "خطة جاهزة بمجموع التذاكر، وجولة تحجزها عند كل محطة.",
  "at": ["أهرامات الجيزة وأبو الهول", "المتحف المصري الكبير", "سقارة", "وادي الملوك", "الكرنك", "معبد دندرة", "معبد فيلة", "أبو سمبل", "الإسكندرية"],
  "day": "اليوم",
  "entry": "تذاكر الدخول"
 },
 "en": {
  "places": "Egypt’s most famous places",
  "plans": "How many days do you have in Egypt?",
  "plansSub": "A ready plan with the ticket total, and a tour to book at each stop.",
  "at": ["Giza pyramids and the Sphinx", "Grand Egyptian Museum", "Saqqara", "Valley of the Kings", "Karnak", "Dendera Temple", "Philae Temple", "Abu Simbel", "Alexandria"],
  "day": "Day",
  "entry": "Entry tickets"
 },
 "de": {
  "places": "Die berühmtesten Orte Ägyptens",
  "plans": "Wie viele Tage hast du in Ägypten?",
  "plansSub": "Ein fertiger Plan mit der Summe der Tickets und einer Tour für jeden Halt.",
  "at": ["Pyramiden von Gizeh und Sphinx", "Großes Ägyptisches Museum", "Sakkara", "Tal der Könige", "Karnak", "Tempel von Dendera", "Philae-Tempel", "Abu Simbel", "Alexandria"],
  "day": "Tag",
  "entry": "Eintrittskarten"
 },
 "es": {
  "places": "Los lugares más famosos de Egipto",
  "plans": "¿Cuántos días tienes en Egipto?",
  "plansSub": "Un plan listo, con el total de las entradas y una excursión para cada parada.",
  "at": ["Pirámides de Guiza y la Esfinge", "Gran Museo Egipcio", "Saqqara", "Valle de los Reyes", "Karnak", "Templo de Dendera", "Templo de Filé", "Abu Simbel", "Alejandría"],
  "day": "Día",
  "entry": "Entradas"
 },
 "fr": {
  "places": "Les lieux les plus célèbres d’Égypte",
  "plans": "Combien de jours avez-vous en Égypte ?",
  "plansSub": "Un programme prêt, avec le total des billets et une excursion pour chaque étape.",
  "at": ["Pyramides de Gizeh et Sphinx", "Grand Musée égyptien", "Saqqarah", "Vallée des Rois", "Karnak", "Temple de Dendérah", "Temple de Philae", "Abou Simbel", "Alexandrie"],
  "day": "Jour",
  "entry": "Billets d’entrée"
 },
 "it": {
  "places": "I luoghi più famosi d’Egitto",
  "plans": "Quanti giorni hai in Egitto?",
  "plansSub": "Un piano pronto, con il totale dei biglietti e un tour per ogni tappa.",
  "at": ["Piramidi di Giza e Sfinge", "Grande Museo Egizio", "Saqqara", "Valle dei Re", "Karnak", "Tempio di Dendera", "Tempio di File", "Abu Simbel", "Alessandria"],
  "day": "Giorno",
  "entry": "Biglietti d’ingresso"
 },
 "pl": {
  "places": "Najsłynniejsze miejsca Egiptu",
  "plans": "Ile dni masz w Egipcie?",
  "plansSub": "Gotowy plan z sumą biletów i wycieczką na każdym przystanku.",
  "at": ["Piramidy w Gizie i Sfinks", "Wielkie Muzeum Egipskie", "Sakkara", "Dolina Królów", "Karnak", "Świątynia w Denderze", "Świątynia na File", "Abu Simbel", "Aleksandria"],
  "day": "Dzień",
  "entry": "Bilety wstępu"
 },
 "ru": {
  "places": "Самые известные места Египта",
  "plans": "Сколько дней у вас в Египте?",
  "plansSub": "Готовый план с суммой билетов и экскурсией для каждой остановки.",
  "at": ["Пирамиды Гизы и Сфинкс", "Большой Египетский музей", "Саккара", "Долина царей", "Карнак", "Храм Дендеры", "Храм Филе", "Абу-Симбел", "Александрия"],
  "day": "День",
  "entry": "Входные билеты"
 }
};

// Places in the order of the visit: the guide, a photo of its own, the ticket or tickets (src/data/tickets.js).
const IDS = ['giza', 'gem', 'saqqara', 'kings', 'karnak', 'dendera', 'philae', 'simbel', 'alex'];
const PLACE = {
  giza: ['giza-guide', 'sphinx2', 'giza'], gem: ['grand-egyptian-museum', 'gemramesses', 'gem'], saqqara: ['saqqara-guide', 'saqqara', 'saqqara'],
  kings: ['valley-of-the-kings', 'valley', 'valley'], karnak: ['karnak-luxor-temple', 'karnakhall', 'karnak'], dendera: ['dendera-temple', 'cleo2', 'dendera'],
  philae: ['philae-aswan', 'philae', 'philae'], simbel: ['abu-simbel', 'abusimbel', 'abusimbel'], alex: ['alexandria-guide', 'qaitbay', 'catacombs', 'citadel'],
};
const egp = Object.fromEntries(tickets.egypt.items.map((i) => [i.id, i.egp]));
const KEYS = ['destinations', 'plan', 'more', 'travel', 'where', 'readAbout', 'travelLead', 'encLead', 'tours', 'bookNow', 'paid', 'commission', 'places', 'plans', 'plansSub', 'days2', 'days4', 'days7', 'ticket', 'openGuide', 'egypt'];
const others = Object.fromEntries(fs.readFileSync('src/data/travel-words.txt', 'utf8').trim().split('\n').filter((r) => !r.startsWith('#')).map((r) => {
  const [c, ...t] = r.split('|');
  if (t.length !== KEYS.length + IDS.length || t.some((x) => !x)) throw new Error(`travel-words.txt: ${c} has ${t.length} texts`);
  return [c, { ...Object.fromEntries(KEYS.map((k, i) => [k, t[i]])), at: t.slice(KEYS.length) }];
}));
export const tw = (lang) => {
  const own = words[lang] ? { ...words[lang], ...more[lang] } : others[lang];
  if (!own) throw new Error(`travel words: nothing for ${lang}`);
  return { ...own, home: ui[lang].home, encyclopedia: atlas(lang).title, none: atlas(lang).none, entry: own.entry ?? own.ticket };
};

// The guides exist in these languages so far; elsewhere the door leads to the
// English guide, with a small EN beside the link.
export const guideLangs = ['ar', 'en', 'de', 'es', 'fr', 'it', 'pl', 'ru'];
export const guideLang = (lang) => (guideLangs.includes(lang) ? lang : 'en');
export const guideHref = (lang, slug) => href(guideLang(lang), `articles/${slug}/`);
export const places = (lang) => IDS.map((id, i) => { const [slug, pic, ...t] = PLACE[id]; return { id, slug, pic, name: tw(lang).at[i], egp: t.reduce((a, x) => a + egp[x], 0), several: t.length > 1, to: guideHref(lang, slug) }; });

// Tours: the GetYourGuide path, a photo of what the tour visits and no other card
// shows, the places it goes to, and its name in the languages of the guides.
// No tour price, rating or discount is shown: none comes live from the partner.
const T = (ar, en, de, es, fr, it, pl, ru) => ({ ar, en, de, es, fr, it, pl, ru });
export const tours = {
  half: { pic: 'sphinx', at: ['giza'], path: 'cairo-l92/from-cairo-half-day-tour-to-pyramids-of-giza-and-the-sphinx-t281882',
    name: T('نصف يوم في الأهرامات وأبي الهول', 'Half day at the pyramids and the Sphinx', 'Halber Tag bei Pyramiden und Sphinx', 'Medio día en las pirámides y la Esfinge', 'Demi-journée aux pyramides et au Sphinx', 'Mezza giornata a piramidi e Sfinge', 'Pół dnia przy piramidach i Sfinksie', 'Полдня у пирамид и Сфинкса') },
  gemtour: { pic: 'tutmask', at: ['giza', 'gem'], path: 'cairo-l92/cairo-grand-egyptian-museum-pyramids-sphinx-tour-lunch-t851104',
    name: T('الأهرامات والمتحف المصري الكبير في يوم', 'Pyramids and Grand Egyptian Museum in a day', 'Pyramiden und Großes Ägyptisches Museum an einem Tag', 'Pirámides y Gran Museo Egipcio en un día', 'Pyramides et Grand Musée égyptien en un jour', 'Piramidi e Grande Museo Egizio in un giorno', 'Piramidy i Wielkie Muzeum Egipskie w jeden dzień', 'Пирамиды и Большой Египетский музей за день') },
  gemticket: { pic: 'gemramesses', at: ['gem'], path: 'cairo-l92/cairo-entry-ticket-to-grand-egyptian-museum-t1098435',
    name: T('تذكرة دخول المتحف المصري الكبير', 'Entry ticket to the Grand Egyptian Museum', 'Eintrittskarte für das Große Ägyptische Museum', 'Entrada al Gran Museo Egipcio', 'Billet d’entrée du Grand Musée égyptien', 'Biglietto per il Grande Museo Egizio', 'Bilet do Wielkiego Muzeum Egipskiego', 'Билет в Большой Египетский музей') },
  saqtour: { pic: 'gizasun', at: ['giza', 'saqqara'], path: 'cairo-l92/giza-pyramids-sphinx-saqqara-and-dahshur-tour-from-cairo-t215709',
    name: T('الأهرامات وسقارة وممفيس', 'Pyramids, Saqqara and Memphis', 'Pyramiden, Sakkara und Memphis', 'Pirámides, Saqqara y Menfis', 'Pyramides, Saqqarah et Memphis', 'Piramidi, Saqqara e Menfi', 'Piramidy, Sakkara i Memfis', 'Пирамиды, Саккара и Мемфис') },
  saq: { pic: 'redpyramid', at: ['saqqara'], path: 'cairo-l92/cairo-sakkara-memphis-and-dahshur-private-guided-tour-t442624',
    name: T('سقارة وممفيس ودهشور مع مرشد', 'Saqqara, Memphis and Dahshur with a guide', 'Sakkara, Memphis und Dahschur mit Führer', 'Saqqara, Menfis y Dahshur con guía', 'Saqqarah, Memphis et Dahchour avec guide', 'Saqqara, Menfi e Dahshur con guida', 'Sakkara, Memfis i Dahszur z przewodnikiem', 'Саккара, Мемфис и Дахшур с гидом') },
  kings: { pic: 'hatshepsut', at: ['kings'], path: 'luxor-l109/luxor-shared-full-day-tour-to-luxor-west-bank-t454032',
    name: T('وادي الملوك ومعبد حتشبسوت', 'Valley of the Kings and Hatshepsut temple', 'Tal der Könige und Hatschepsut-Tempel', 'Valle de los Reyes y templo de Hatshepsut', 'Vallée des Rois et temple d’Hatchepsout', 'Valle dei Re e tempio di Hatshepsut', 'Dolina Królów i świątynia Hatszepsut', 'Долина царей и храм Хатшепсут') },
  karnak: { pic: 'karnakrams', at: ['karnak'], path: 'luxor-l109/luxor-all-inclusive-half-day-tour-to-karnak-luxor-temples-t454131',
    name: T('نصف يوم في الكرنك ومعبد الأقصر', 'Half day at Karnak and Luxor Temple', 'Halber Tag in Karnak und Luxor-Tempel', 'Medio día en Karnak y el Templo de Luxor', 'Demi-journée à Karnak et au temple de Louxor', 'Mezza giornata a Karnak e al Tempio di Luxor', 'Pół dnia w Karnaku i świątyni w Luksorze', 'Полдня в Карнаке и Луксорском храме') },
  dendera: { pic: 'cleo2', at: ['dendera'], path: 'luxor-l109/from-luxor-dendera-temple-all-inclusive-tour-felucca-ride-t453406',
    name: T('دندرة من الأقصر، مع رحلة بالفلوكة', 'Dendera from Luxor, with a felucca ride', 'Dendera ab Luxor, mit Fahrt in der Feluke', 'Dendera desde Luxor, con paseo en faluca', 'Dendérah depuis Louxor, avec tour en felouque', 'Dendera da Luxor, con giro in feluca', 'Dendera z Luksoru, z rejsem feluką', 'Дендера из Луксора, с прогулкой на фелуке') },
  philae: { pic: 'philaepylon', at: ['philae'], path: 'aswan-l543/aswan-shared-half-day-tour-of-the-philae-temple-with-guide-t477319',
    name: T('نصف يوم في معبد فيلة مع مرشد', 'Half day at Philae Temple with a guide', 'Halber Tag im Philae-Tempel mit Führer', 'Medio día en el templo de Filé con guía', 'Demi-journée au temple de Philae avec guide', 'Mezza giornata al Tempio di File con guida', 'Pół dnia w świątyni na File z przewodnikiem', 'Полдня в храме Филе с гидом') },
  simbel: { pic: 'nefertari', at: ['simbel'], path: 'aswan-l543/from-aswan-abu-simbel-temple-day-trip-with-hotel-pickup-t431588',
    name: T('أبو سمبل من أسوان', 'Abu Simbel from Aswan', 'Abu Simbel ab Assuan', 'Abu Simbel desde Asuán', 'Abou Simbel depuis Assouan', 'Abu Simbel da Assuan', 'Abu Simbel z Asuanu', 'Абу-Симбел из Асуана') },
  alexday: { pic: 'komshoqafa', at: ['alex'], path: 'cairo-l92/from-cairo-alexandria-catacombs-citadel-day-trip-with-lunch-t312823',
    name: T('الإسكندرية في يوم من القاهرة', 'Alexandria in a day from Cairo', 'Alexandria an einem Tag ab Kairo', 'Alejandría en un día desde El Cairo', 'Alexandrie en un jour depuis Le Caire', 'Alessandria in un giorno dal Cairo', 'Aleksandria w jeden dzień z Kairu', 'Александрия за день из Каира') },
};
export const tourName = (tour, lang) => tours[tour].name[lang] ?? tours[tour].at.map((id) => tw(lang).at[IDS.indexOf(id)]).join(' · ');

// Language prefixes tried on GetYourGuide: ar-eg, de-de and ru-ru on
// 30 Dec 2026, and es-es, fr-fr, it-it and pl-pl on 31 Dec 2026. Each
// opened the tour page in its own language with the partner link.
export const gygPrefix = { ar: 'ar-eg/', de: 'de-de/', es: 'es-es/', fr: 'fr-fr/', it: 'it-it/', pl: 'pl-pl/', ru: 'ru-ru/' };
export const bookUrl = (tour, lang, cmp) =>
  `https://www.getyourguide.com/${gygPrefix[lang] ?? ''}${tours[tour].path}/?partner_id=RKVEMFD&utm_medium=online_publisher&cmp=${cmp}`;

// The tours of each guide; the first one stands in the booking bar.
export const guideTours = {
  egypt: { tours: ['gemtour', 'kings', 'simbel', 'karnak', 'philae', 'alexday'], cmp: 'egypt' },
  'giza-guide': { tours: ['half', 'saqtour', 'gemtour'], cmp: 'eg-giza' },
  'saqqara-guide': { tours: ['saq', 'saqtour'], cmp: 'eg-saqqara' },
  'grand-egyptian-museum': { tours: ['gemticket', 'gemtour'], cmp: 'eg-gem' },
  'valley-of-the-kings': { tours: ['kings', 'karnak'], cmp: 'eg-valley' },
  'karnak-luxor-temple': { tours: ['karnak', 'kings'], cmp: 'eg-karnak' },
  'dendera-temple': { tours: ['dendera', 'kings'], cmp: 'eg-dendera' },
  'philae-aswan': { tours: ['philae', 'simbel'], cmp: 'eg-philae' },
  'abu-simbel': { tours: ['simbel', 'philae'], cmp: 'eg-abusimbel' },
  'alexandria-guide': { tours: ['alexday'], cmp: 'eg-alexandria' },
};
// Films and articles about a place one can visit: one tour under the text.
export const filmTour = { pyramids: 'half', 'sphinx-age': 'half', 'sphinx-nose': 'half', 'hidden-rooms': 'half', 'king-tut': 'kings', 'cleopatra-tomb': 'alexday',
  'inside-the-great-pyramid': 'half', 'which-cairo-museum': 'gemticket', 'abu-simbel-sun': 'simbel', 'serapeum-saqqara': 'saq', 'ancient-alexandria-today': 'alexday', 'dendera-light': 'dendera' };

// Facts read in the Giza guide itself (official sites, 30 Dec 2026).
export const gizaFacts = { ticketEgp: 700,
  opens: T('7 صباحًا', '7 AM', '7 Uhr', '7:00', '7 h', 'ore 7', '7:00', '7:00'),
  last: T('4 عصرًا', '4 PM', '16 Uhr', '16:00', '16 h', 'ore 16', '16:00', '16:00') };

// The day plans, in the order of the Egypt guide. A stop: place, tickets, tour, advice.
const CAI = T('القاهرة', 'Cairo', 'Kairo', 'El Cairo', 'Le Caire', 'Il Cairo', 'Kair', 'Каир'), LUX = T('الأقصر', 'Luxor', 'Luxor', 'Luxor', 'Louxor', 'Luxor', 'Luksor', 'Луксор'), ASW = T('أسوان', 'Aswan', 'Assuan', 'Asuán', 'Assouan', 'Assuan', 'Asuan', 'Асуан');
export const days = [
  { stops: [['giza', ['giza'], 'half', T('ابدأ 7 صباحًا قبل الزحام، واترك لها نصف يوم.', 'Start at 7 AM, before the crowds, and leave half a day.', 'Beginne um 7 Uhr vor dem Andrang und plane einen halben Tag ein.', 'Empieza a las 7:00, antes de la multitud, y deja medio día.', 'Commencez à 7 h, avant la foule, et prévoyez une demi-journée.', 'Inizia alle 7, prima della folla, e lascia mezza giornata.', 'Zacznij o 7:00, przed tłumem, i zostaw pół dnia.', 'Начните в 7:00, до толпы, и оставьте полдня.')]] },
  { stops: [['saqqara', ['saqqara'], 'saq', T('اذهب صباحًا، فهي تغلق 4 عصرًا.', 'Go in the morning; it closes at 4 PM.', 'Geh am Morgen hin; um 16 Uhr wird geschlossen.', 'Ve por la mañana; cierra a las 16:00.', 'Allez-y le matin ; le site ferme à 16 h.', 'Vai al mattino; chiude alle 16.', 'Idź rano; zamykają o 16:00.', 'Идите утром; закрывается в 16:00.')], ['gem', ['gem'], 'gemticket', T('بعد الظهر. القاعات إلى 6 مساءً، والسبت والأربعاء إلى 9.', 'In the afternoon. Galleries to 6 PM, on Saturday and Wednesday to 9.', 'Am Nachmittag. Galerien bis 18 Uhr, samstags und mittwochs bis 21 Uhr.', 'Por la tarde. Galerías hasta las 18:00; sábados y miércoles, hasta las 21:00.', 'L’après-midi. Galeries jusqu’à 18 h, le samedi et le mercredi jusqu’à 21 h.', 'Nel pomeriggio. Gallerie fino alle 18, sabato e mercoledì fino alle 21.', 'Po południu. Galerie do 18:00, w sobotę i środę do 21:00.', 'После обеда. Залы до 18:00, в субботу и среду до 21:00.')]] },
  { move: [CAI, LUX], stops: [['kings', ['valley'], 'kings', T('ابدأ مبكرًا، فالوادي يفتح 6 صباحًا.', 'Start early; the valley opens at 6 AM.', 'Beginne früh; das Tal öffnet um 6 Uhr.', 'Empieza temprano; el valle abre a las 6:00.', 'Commencez tôt ; la vallée ouvre à 6 h.', 'Inizia presto; la valle apre alle 6.', 'Zacznij wcześnie; dolina otwiera się o 6:00.', 'Начните рано; долина открывается в 6:00.')]] },
  { stops: [['karnak', ['karnak'], 'karnak', T('بهو فيه 134 عمودًا، ومعه معبد الأقصر في الجولة نفسها.', 'A hall of 134 columns; the same tour goes to Luxor Temple.', 'Eine Halle mit 134 Säulen; dieselbe Tour führt zum Luxor-Tempel.', 'Una sala de 134 columnas; la misma excursión va al Templo de Luxor.', 'Une salle de 134 colonnes ; la même excursion va au temple de Louxor.', 'Una sala di 134 colonne; lo stesso tour va al Tempio di Luxor.', 'Sala ze 134 kolumnami; ta sama wycieczka obejmuje świątynię w Luksorze.', 'Зал со 134 колоннами; та же экскурсия идёт в Луксорский храм.')]] },
  { move: [LUX, ASW], stops: [['philae', ['philae'], 'philae', T('المعبد على جزيرة، وتصل إليه بالقارب.', 'The temple stands on an island; you reach it by boat.', 'Der Tempel steht auf einer Insel; du kommst mit dem Boot hin.', 'El templo está en una isla; se llega en barca.', 'Le temple est sur une île ; on y va en bateau.', 'Il tempio è su un’isola; ci si arriva in barca.', 'Świątynia stoi na wyspie; dopłyniesz łodzią.', 'Храм стоит на острове; туда плывут на лодке.')]] },
  { stops: [['simbel', ['abusimbel'], 'simbel', T('رحلة يوم كامل من أسوان.', 'A full day trip from Aswan.', 'Ein ganzer Tagesausflug ab Assuan.', 'Una excursión de día completo desde Asuán.', 'Une journée entière depuis Assouan.', 'Una gita di un giorno intero da Assuan.', 'Całodniowa wycieczka z Asuanu.', 'Поездка на целый день из Асуана.')]] },
  { move: [ASW, CAI], stops: [['alex', ['catacombs', 'citadel'], 'alexday', T('رحلة يوم من القاهرة: المقابر ثم القلعة.', 'A day trip from Cairo: the catacombs, then the citadel.', 'Ein Tagesausflug ab Kairo: die Katakomben, dann die Zitadelle.', 'Excursión de un día desde El Cairo: las catacumbas y luego la ciudadela.', 'Une journée depuis Le Caire : les catacombes, puis la citadelle.', 'Una gita di un giorno dal Cairo: le catacombe, poi la cittadella.', 'Jednodniowa wycieczka z Kairu: katakumby, potem cytadela.', 'Поездка на день из Каира: катакомбы, потом цитадель.')]] },
];
export const stopCost = ([, t]) => t.reduce((a, x) => a + egp[x], 0);
export const planCost = (n) => days.slice(0, n).flatMap((d) => d.stops).reduce((a, s) => a + stopCost(s), 0);
export const plans = [[2, 'days2', 'giza'], [4, 'days4', 'luxortemple'], [7, 'days7', 'felucca']];
export const planPlaces = (n, lang) => days.slice(0, n).flatMap((d) => d.stops).map(([id]) => tw(lang).at[IDS.indexOf(id)]);
