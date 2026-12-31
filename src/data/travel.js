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
    egp: 'جنيه', approx: 'نحو', gizaFacts: 'أهرامات الجيزة',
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
    egp: 'EGP', approx: 'about', gizaFacts: 'Giza pyramids',
  },
  de: { home:'Start', destinations:'Reiseziele', plan:'Reise planen', encyclopedia:'Enzyklopädie', more:'Mehr', travel:'Reisen', where:'Wohin möchten Sie reisen?', readAbout:'Worüber möchten Sie lesen?', search:'Suchen', days2:'2 Tage', days4:'4 Tage', days7:'Eine Woche', travelLead:'Führer zu archäologischen Stätten mit Preisen und Öffnungszeiten, und buchbare Touren.', encLead:'Artikel mit Quellen über das alte Ägypten, Archäologie, Wissenschaft und Weltraum.', readyGuides:'Fertige Führer', egypt:'Ägypten', giza:'Pyramiden von Gizeh und die Sphinx', egyptLine:'Pyramiden, Tempel und das Große Ägyptische Museum, nach Ihren Tagen geordnet.', gizaLine:'Tickets, Öffnungszeiten und was Sie in Gehreihenfolge sehen.', openGuide:'Vollständigen Führer öffnen', bookNow:'Jetzt buchen', bookTour:'Tour buchen', paid:'Bezahlter Link · öffnet GetYourGuide', commission:'Wir erhalten eine Provision, wenn Sie über die Links auf dieser Seite buchen.', ticket:'Ticket', opens:'Öffnet', lastEntry:'Letzter Einlass', enough:'Benötigte Zeit', tours:'Jetzt buchbare Touren', factsNote:'Preise und Öffnungszeiten wurden am 30. Dezember 2026 auf den offiziellen Seiten gelesen; prüfen Sie sie vor Ihrem Besuch erneut.', youtube:'Unsere Filme auf YouTube', halfDay:'Ein halber Tag', egp:'EGP', approx:'etwa', gizaFacts:'Pyramiden von Gizeh' },
  es: { home:'Inicio', destinations:'Destinos', plan:'Planifica tu viaje', encyclopedia:'Enciclopedia', more:'Más', travel:'Viajar', where:'¿Adónde quieres viajar?', readAbout:'¿Sobre qué quieres leer?', search:'Buscar', days2:'2 días', days4:'4 días', days7:'Una semana', travelLead:'Guías de sitios arqueológicos con precios y horarios, y excursiones que puedes reservar.', encLead:'Artículos con fuentes sobre el antiguo Egipto, arqueología, ciencia y espacio.', readyGuides:'Guías listas', egypt:'Egipto', giza:'Pirámides de Guiza y la Esfinge', egyptLine:'Pirámides, templos y el Gran Museo Egipcio, ordenados según tus días.', gizaLine:'Entradas, horarios y qué ver en orden de paseo.', openGuide:'Abrir la guía completa', bookNow:'Reservar ahora', bookTour:'Reservar una excursión', paid:'Enlace pagado · abre GetYourGuide', commission:'Ganamos una comisión si reservas a través de los enlaces de esta página.', ticket:'Entrada', opens:'Abre', lastEntry:'Última entrada', enough:'Tiempo necesario', tours:'Excursiones que puedes reservar ahora', factsNote:'Los precios y horarios se leyeron el 30 de diciembre de 2026 en los sitios oficiales; revísalos antes de tu visita.', youtube:'Mira nuestras películas en YouTube', halfDay:'Medio día', egp:'EGP', approx:'unos', gizaFacts:'Pirámides de Guiza' },
  fr: { home:'Accueil', destinations:'Destinations', plan:'Planifier votre voyage', encyclopedia:'Encyclopédie', more:'Plus', travel:'Voyager', where:'Où voulez-vous voyager ?', readAbout:'Que voulez-vous lire ?', search:'Rechercher', days2:'2 jours', days4:'4 jours', days7:'Une semaine', travelLead:'Guides de sites archéologiques avec prix et horaires, et excursions à réserver.', encLead:"Articles sourcés sur l'Égypte ancienne, l'archéologie, la science et l'espace.", readyGuides:'Guides prêts', egypt:'Égypte', giza:'Pyramides de Gizeh et le Sphinx', egyptLine:'Pyramides, temples et le Grand Musée égyptien, classés selon vos jours.', gizaLine:'Billets, horaires et quoi voir dans l\'ordre de marche.', openGuide:'Ouvrir le guide complet', bookNow:'Réserver', bookTour:'Réserver une excursion', paid:'Lien payé · ouvre GetYourGuide', commission:'Nous touchons une commission si vous réservez par les liens de cette page.', ticket:'Billet', opens:'Ouvre', lastEntry:'Dernière entrée', enough:'Temps nécessaire', tours:'Excursions à réserver maintenant', factsNote:'Prix et horaires lus le 30 décembre 2026 sur les sites officiels ; vérifiez-les avant votre visite.', youtube:'Regardez nos films sur YouTube', halfDay:'Une demi-journée', egp:'EGP', approx:'environ', gizaFacts:'Pyramides de Gizeh' },
  it: { home:'Home', destinations:'Destinazioni', plan:'Pianifica il viaggio', encyclopedia:'Enciclopedia', more:'Altro', travel:'Viaggiare', where:'Dove vuoi viaggiare?', readAbout:'Di cosa vuoi leggere?', search:'Cerca', days2:'2 giorni', days4:'4 giorni', days7:'Una settimana', travelLead:'Guide ai siti archeologici con prezzi e orari, e tour da prenotare.', encLead:"Articoli con fonti sull'antico Egitto, archeologia, scienza e spazio.", readyGuides:'Guide pronte', egypt:'Egitto', giza:'Piramidi di Giza e la Sfinge', egyptLine:'Piramidi, templi e il Grande Museo Egizio, ordinati secondo i tuoi giorni.', gizaLine:'Biglietti, orari e cosa vedere in ordine di cammino.', openGuide:'Apri la guida completa', bookNow:'Prenota ora', bookTour:'Prenota un tour', paid:'Link a pagamento · apre GetYourGuide', commission:'Guadagniamo una commissione se prenoti dai link di questa pagina.', ticket:'Biglietto', opens:'Apre', lastEntry:'Ultimo ingresso', enough:'Tempo necessario', tours:'Tour prenotabili ora', factsNote:'Prezzi e orari letti il 30 dicembre 2026 sui siti ufficiali; ricontrollali prima della visita.', youtube:'Guarda i nostri film su YouTube', halfDay:'Mezza giornata', egp:'EGP', approx:'circa', gizaFacts:'Piramidi di Giza' },
  pl: { home:'Strona główna', destinations:'Kierunki', plan:'Zaplanuj podróż', encyclopedia:'Encyklopedia', more:'Więcej', travel:'Podróże', where:'Dokąd chcesz pojechać?', readAbout:'O czym chcesz czytać?', search:'Szukaj', days2:'2 dni', days4:'4 dni', days7:'Tydzień', travelLead:'Przewodniki po stanowiskach archeologicznych z cenami i godzinami oraz wycieczki do rezerwacji.', encLead:'Artykuły ze źródłami o starożytnym Egipcie, archeologii, nauce i kosmosie.', readyGuides:'Gotowe przewodniki', egypt:'Egipt', giza:'Piramidy w Gizie i Sfinks', egyptLine:'Piramidy, świątynie i Wielkie Muzeum Egipskie, ułożone według Twoich dni.', gizaLine:'Bilety, godziny i co zobaczyć w kolejności spaceru.', openGuide:'Otwórz pełny przewodnik', bookNow:'Rezerwuj teraz', bookTour:'Zarezerwuj wycieczkę', paid:'Płatny link · otwiera GetYourGuide', commission:'Zarobimy prowizję, jeśli zarezerwujesz przez linki na tej stronie.', ticket:'Bilet', opens:'Otwiera', lastEntry:'Ostatnie wejście', enough:'Potrzebny czas', tours:'Wycieczki do rezerwacji teraz', factsNote:'Ceny i godziny odczytano 30 grudnia 2026 na oficjalnych stronach; sprawdź je przed wizytą.', youtube:'Oglądaj nasze filmy na YouTube', halfDay:'Pół dnia', egp:'EGP', approx:'około', gizaFacts:'Piramidy w Gizie' },
  ru: { home:'Главная', destinations:'Направления', plan:'Спланировать поездку', encyclopedia:'Энциклопедия', more:'Ещё', travel:'Путешествия', where:'Куда вы хотите поехать?', readAbout:'О чём вы хотите читать?', search:'Найти', days2:'2 дня', days4:'4 дня', days7:'Неделя', travelLead:'Путеводители по археологическим местам с ценами и часами работы и экскурсии для бронирования.', encLead:'Статьи с источниками о древнем Египте, археологии, науке и космосе.', readyGuides:'Готовые путеводители', egypt:'Египет', giza:'Пирамиды Гизы и Сфинкс', egyptLine:'Пирамиды, храмы и Большой Египетский музей, по вашим дням.', gizaLine:'Билеты, часы работы и что смотреть по порядку прогулки.', openGuide:'Открыть полный путеводитель', bookNow:'Забронировать', bookTour:'Забронировать экскурсию', paid:'Платная ссылка · открывает GetYourGuide', commission:'Мы получаем комиссию, если вы бронируете по ссылкам на этой странице.', ticket:'Билет', opens:'Открывается', lastEntry:'Последний вход', enough:'Нужно времени', tours:'Экскурсии для бронирования сейчас', factsNote:'Цены и часы работы прочитаны 30 декабря 2026 года на официальных сайтах; проверьте их перед визитом.', youtube:'Смотрите наши фильмы на YouTube', halfDay:'Полдня', egp:'EGP', approx:'около', gizaFacts:'Пирамиды Гизы' },
};
export const tw = (lang) => words[lang] ?? words.en;

// No fixed exchange rate here: prices stay in Egyptian pounds until the
// currency tool (currencies-2026 branch) converts them live.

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

// Language prefixes tried on GetYourGuide: ar-eg, de-de and ru-ru on
// 30 Dec 2026, and es-es, fr-fr, it-it and pl-pl on 31 Dec 2026. Each
// opened the tour page in its own language with the partner link.
export const gygPrefix = { ar: 'ar-eg/', de: 'de-de/', es: 'es-es/', fr: 'fr-fr/', it: 'it-it/', pl: 'pl-pl/', ru: 'ru-ru/' };
export const bookUrl = (tour, lang, cmp) =>
  `https://www.getyourguide.com/${gygPrefix[lang] ?? ''}${tours[tour].path}/?partner_id=RKVEMFD&utm_medium=online_publisher&cmp=${cmp}`;

// Facts read from the guides themselves (official sites, 30 Dec 2026).
export const guideFacts = {
  'giza-guide': { place: 'giza', ticketEgp: 700, opens: { ar: '7 صباحًا', en: '7 AM' }, last: { ar: '4 عصرًا', en: '4 PM' }, tours: ['half', 'gemtour'], cmp: 'eg-giza' },
  egypt: { place: 'giza', ticketEgp: 700, opens: { ar: '7 صباحًا', en: '7 AM' }, last: { ar: '4 عصرًا', en: '4 PM' }, tours: ['half', 'gemtour', 'saq', 'kings'], cmp: 'egypt' },
};

// The guides exist in these languages so far; elsewhere the door
// leads to the English guide instead of a page that is not there.
export const guideLangs = ['ar', 'en', 'de', 'es', 'fr', 'it', 'pl', 'ru'];
export const guideHref = (lang, slug) => href(guideLangs.includes(lang) ? lang : 'en', `articles/${slug}/`);
