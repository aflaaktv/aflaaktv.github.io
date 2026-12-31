// The ticket calculator on the guides: the same foreign-adult prices the guide text
// gives (student prices where the text gives them), read on the official sites on
// 30 December 2026. Abu Simbel stands at the booking site's price; the ministry's
// list price is in the guide text. Change a price here and in the text together.
const N = (ar, en, de, es, fr, it, pl, ru) => ({ ar, en, de, es, fr, it, pl, ru });
export const tickets = {
  egypt: {
    plans: [
      { id: 'two', items: ['giza', 'gem', 'saqqara'], name: N('يومان', 'Two days', 'Zwei Tage', 'Dos días', 'Deux jours', 'Due giorni', 'Dwa dni', 'Два дня') },
      { id: 'four', items: ['giza', 'gem', 'saqqara', 'valley', 'karnak'], name: N('أربعة أو خمسة أيام', 'Four or five days', 'Vier oder fünf Tage', 'Cuatro o cinco días', 'Quatre ou cinq jours', 'Quattro o cinque giorni', 'Cztery lub pięć dni', 'Четыре или пять дней') },
      { id: 'week', items: ['giza', 'gem', 'saqqara', 'valley', 'karnak', 'philae', 'abusimbel', 'catacombs', 'citadel'], name: N('أسبوع', 'A week', 'Eine Woche', 'Una semana', 'Une semaine', 'Una settimana', 'Tydzień', 'Неделя') },
    ],
    items: [
      { id: 'giza', egp: 700, name: N('أهرامات الجيزة وأبو الهول', 'Giza pyramids and Sphinx', 'Pyramiden von Gizeh und Sphinx', 'Pirámides de Guiza y Esfinge', 'Pyramides de Guizeh et Sphinx', 'Piramidi di Giza e Sfinge', 'Piramidy w Gizie i Sfinks', 'Пирамиды Гизы и Сфинкс') },
      { id: 'gem', egp: 1900, name: N('المتحف المصري الكبير', 'Grand Egyptian Museum', 'Großes Ägyptisches Museum', 'Gran Museo Egipcio', 'Grand Musée égyptien', 'Grande Museo Egizio', 'Wielkie Muzeum Egipskie', 'Большой Египетский музей') },
      { id: 'saqqara', egp: 600, name: N('سقارة: تذكرة المنطقة', 'Saqqara: area ticket', 'Sakkara: Eintrittskarte für das Gelände', 'Saqqara: entrada de la zona', 'Saqqarah : billet du site', 'Saqqara: biglietto dell’area', 'Sakkara: bilet na teren', 'Саккара: билет на территорию') },
      { id: 'saqqara-all', egp: 1400, name: N('سقارة: التذكرة الشاملة', 'Saqqara: all-inclusive ticket', 'Sakkara: Gesamtkarte', 'Saqqara: entrada completa', 'Saqqarah : billet tout compris', 'Saqqara: biglietto completo', 'Sakkara: bilet łączony', 'Саккара: общий билет') },
      { id: 'valley', egp: 750, name: N('وادي الملوك، الأقصر', 'Valley of the Kings, Luxor', 'Tal der Könige, Luxor', 'Valle de los Reyes, Luxor', 'Vallée des Rois, Louxor', 'Valle dei Re, Luxor', 'Dolina Królów, Luksor', 'Долина царей, Луксор') },
      { id: 'tut', egp: 700, name: N('مقبرة توت عنخ آمون، إضافية', 'Tomb of Tutankhamun, extra', 'Grab des Tutanchamun, extra', 'Tumba de Tutankamón, suplemento', 'Tombe de Toutânkhamon, en supplément', 'Tomba di Tutankhamon, extra', 'Grobowiec Tutanchamona, dodatkowo', 'Гробница Тутанхамона, дополнительно') },
      { id: 'karnak', egp: 600, name: N('الكرنك، الأقصر', 'Karnak, Luxor', 'Karnak, Luxor', 'Karnak, Luxor', 'Karnak, Louxor', 'Karnak, Luxor', 'Karnak, Luksor', 'Карнак, Луксор') },
      { id: 'philae', egp: 550, name: N('معبد فيلة، أسوان', 'Philae, Aswan', 'Philae, Assuan', 'Filé, Asuán', 'Philae, Assouan', 'File, Assuan', 'File, Asuan', 'Филы, Асуан') },
      { id: 'abusimbel', egp: 822, name: N('أبو سمبل، بسعر موقع الحجز', 'Abu Simbel, at the booking site’s price', 'Abu Simbel, zum Preis der Buchungsseite', 'Abu Simbel, al precio del sitio de reservas', 'Abou Simbel, au prix du site de réservation', 'Abu Simbel, al prezzo del sito di prenotazione', 'Abu Simbel, w cenie strony rezerwacji', 'Абу-Симбел, по цене сайта бронирования') },
      { id: 'abusimbel-festival', egp: 1272, name: N('أبو سمبل يومي 22 فبراير و22 أكتوبر', 'Abu Simbel on 22 February and 22 October', 'Abu Simbel am 22. Februar und 22. Oktober', 'Abu Simbel el 22 de febrero y el 22 de octubre', 'Abou Simbel les 22 février et 22 octobre', 'Abu Simbel il 22 febbraio e il 22 ottobre', 'Abu Simbel 22 lutego i 22 października', 'Абу-Симбел 22 февраля и 22 октября') },
      { id: 'dendera', egp: 300, name: N('دندرة، قنا', 'Dendera, Qena', 'Dendera, Qena', 'Dendera, Qena', 'Dendérah, Qena', 'Dendera, Qena', 'Dendera, Kena', 'Дендера, Кена') },
      { id: 'catacombs', egp: 200, name: N('مقابر كوم الشقافة، الإسكندرية', 'Kom el-Shoqafa catacombs, Alexandria', 'Katakomben von Kom el-Schoqafa, Alexandria', 'Catacumbas de Kom el-Shoqafa, Alejandría', 'Catacombes de Kôm el-Chouqafa, Alexandrie', 'Catacombe di Kom el-Shoqafa, Alessandria', 'Katakumby Kom el-Szukafa, Aleksandria', 'Катакомбы Ком эш-Шукафа, Александрия') },
      { id: 'citadel', egp: 200, name: N('قلعة قايتباي، الإسكندرية', 'Qaitbay Citadel, Alexandria', 'Qaitbay-Zitadelle, Alexandria', 'Ciudadela de Qaitbey, Alejandría', 'Citadelle de Qaït Bay, Alexandrie', 'Cittadella di Qaitbay, Alessandria', 'Cytadela Kajtbaja, Aleksandria', 'Цитадель Кайт-бея, Александрия') },
    ],
  },
  'giza-guide': {
    plans: [],
    items: [
      { id: 'plateau', egp: 700, student: 350, name: N('دخول الهضبة ورؤية أبي الهول', 'Plateau entry, with the view of the Sphinx', 'Plateau, mit dem Blick auf die Sphinx', 'Meseta, con la vista de la Esfinge', 'Plateau, avec la vue du Sphinx', 'Altopiano, con la vista della Sfinge', 'Płaskowyż, z widokiem na Sfinksa', 'Плато, с видом на Сфинкса') },
      { id: 'khufu', egp: 1500, student: 750, name: N('داخل هرم خوفو، إضافية', 'Inside Khufu’s pyramid, extra', 'In die Pyramide des Cheops hinein, extra', 'Interior de la pirámide de Keops, suplemento', 'Intérieur de la pyramide de Khéops, en supplément', 'Interno della piramide di Cheope, extra', 'Wnętrze piramidy Chufu, dodatkowo', 'Внутрь пирамиды Хеопса, дополнительно') },
      { id: 'khafre', egp: 280, student: 140, name: N('داخل هرم خفرع، إضافية', 'Inside Khafre’s pyramid, extra', 'In die Pyramide des Chephren hinein, extra', 'Interior de la pirámide de Kefrén, suplemento', 'Intérieur de la pyramide de Khéphren, en supplément', 'Interno della piramide di Chefren, extra', 'Wnętrze piramidy Chefrena, dodatkowo', 'Внутрь пирамиды Хефрена, дополнительно') },
      { id: 'meresankh', egp: 200, student: 100, name: N('مقبرة الملكة مرس عنخ الثالثة، إضافية', 'Tomb of Queen Meresankh III, extra', 'Grab der Königin Meresanch III., extra', 'Tumba de la reina Meresankh III, suplemento', 'Tombe de la reine Méresânkh III, en supplément', 'Tomba della regina Meresankh III, extra', 'Grobowiec królowej Meresanch III, dodatkowo', 'Гробница царицы Мересанх III, дополнительно') },
    ],
  },
};
// The words around the currency choice and the calculator, in the guides' languages.
export const guideWords = {
  ar: { currency: 'العملة', dated: 'أسعار الصرف بتاريخ', calc: 'حاسبة التذاكر', choose: 'علّم على الأماكن التي ستزورها، والمجموع يتبع عملتك.', plan: 'الخطة', adults: 'البالغون', students: 'الطلاب', total: 'المجموع', adultTicket: 'تذكرة البالغ الأجنبي' },
  en: { currency: 'Currency', dated: 'Exchange rates dated', calc: 'Ticket calculator', choose: 'Tick the places you will visit; the total follows your currency.', plan: 'Plan', adults: 'Adults', students: 'Students', total: 'Total', adultTicket: 'Foreign adult ticket' },
  de: { currency: 'Währung', dated: 'Wechselkurse vom', calc: 'Ticketrechner', choose: 'Markiere die Orte, die du besuchst; die Summe folgt deiner Währung.', plan: 'Plan', adults: 'Erwachsene', students: 'Studierende', total: 'Gesamt', adultTicket: 'Eintrittskarte für ausländische Erwachsene' },
  es: { currency: 'Moneda', dated: 'Tipos de cambio del', calc: 'Calculadora de entradas', choose: 'Marque los lugares que visitará; el total sigue su moneda.', plan: 'Plan', adults: 'Adultos', students: 'Estudiantes', total: 'Total', adultTicket: 'Entrada de adulto extranjero' },
  fr: { currency: 'Devise', dated: 'Taux de change du', calc: 'Calculateur de billets', choose: 'Cochez les lieux que vous visiterez ; le total suit votre devise.', plan: 'Programme', adults: 'Adultes', students: 'Étudiants', total: 'Total', adultTicket: 'Billet adulte étranger' },
  it: { currency: 'Valuta', dated: 'Tassi di cambio del', calc: 'Calcolatore dei biglietti', choose: 'Segna i luoghi che visiterai; il totale segue la tua valuta.', plan: 'Piano', adults: 'Adulti', students: 'Studenti', total: 'Totale', adultTicket: 'Biglietto per adulto straniero' },
  pl: { currency: 'Waluta', dated: 'Kursy walut z dnia', calc: 'Kalkulator biletów', choose: 'Zaznacz miejsca, które odwiedzisz; suma podąża za twoją walutą.', plan: 'Plan', adults: 'Dorośli', students: 'Studenci', total: 'Razem', adultTicket: 'Bilet dla dorosłego cudzoziemca' },
  ru: { currency: 'Валюта', dated: 'Курсы валют от', calc: 'Калькулятор билетов', choose: 'Отметьте места, которые посетите; итог следует за вашей валютой.', plan: 'План', adults: 'Взрослые', students: 'Студенты', total: 'Итого', adultTicket: 'Билет для иностранного взрослого' },
};
