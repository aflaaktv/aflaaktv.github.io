// Which photo opens each page, which photos stand inside its article, and what they show.
// A new video or story needs one line in `hero`; add its photo with scripts/photos.py (author and licence are required).
import fs from 'node:fs';
import credits from './photos.json';
export const hero = {
  'cleopatra-tomb': 'cleo',
  'king-tut': 'tut', 'sphinx-age': 'sphinx', pyramids: 'giza', 'ocean-floor': 'vent', 'ai-materials': 'bismuth',
  derinkuyu: 'derinkuyu3', 'walking-moai': 'moai', 'hall-of-records': 'sphinxnight', 'roman-dodecahedron': 'dodeca2', 'dream-stele': 'roberts', 'sphinx-nose': 'nose', 'orion-roman': 'orion',
  'timothy-dexter': 'dexter', 'wombat-cubes': 'wombat2', 'merer-diary': 'felucca', 'hidden-rooms': 'gallery', crystals: 'naica', 'new-materials': 'fluorite', 'whale-52': 'whale2',
  'storm-58-candidate-moons': 'planet', 'saqqara-khaemwaset-sarcophagi': 'saqqara', 'oldest-known-incense-arabia': 'incense', 'ice-age-genomes-france': 'lascaux',
};
// slug: [photo, number of the section it stands before]
export const inside = {
  'cleopatra-tomb': [['cleo2', 3]],
  'king-tut': [['tutwall', 2], ['tutmask', 4], ['tutdig', 6], ['valley', 8]], 'sphinx-age': [['nose', 2], ['sphinx2', 5]], pyramids: [['felucca', 2], ['gallery', 5], ['gizasun', 7]],
  'ocean-floor': [['earth', 2], ['nodules', 4]], 'walking-moai': [['moai2', 2]], derinkuyu: [['derinkuyu', 3], ['derinkuyu2', 4]], 'hall-of-records': [['paws', 2]], 'roman-dodecahedron': [['dodeca', 2]],
  'dream-stele': [['nose', 2]], 'wombat-cubes': [['wombat', 2]], 'merer-diary': [['papyrus', 1], ['giza', 2]], 'whale-52': [['whale', 2]], 'sphinx-nose': [['sphinx', 2]],
  'oldest-known-incense-arabia': [['desert', 2]], 'orion-roman': [['stars', 2]],
};
// A news story or an article can name its own photos in its file: pic: 'name', figs: [['name', section]].
export const picOf = (x) => x.pic ?? hero[x.slug];
export const figsOf = (x) => x.figs ?? inside[x.slug] ?? [];
const cap = {
  cleo: ['Marble head in the Altes Museum in Berlin, usually identified as Cleopatra VII', 'رأس رخامي في متحف آلتس ببرلين، يُنسب عادةً إلى كليوباترا السابعة'],
  cleo2: ['Cleopatra and her son Caesarion on the wall of the temple of Dendera', 'كليوباترا وابنها قيصرون على جدار معبد دندرة'],
  tut: ['A replica of the golden mask of Tutankhamun, up close', 'نسخة مطابقة من قناع توت عنخ آمون الذهبي عن قرب'],
  tutmask: ['The mask that covered the face of the mummy. Exhibitions around the world also show exact copies of it.', 'القناع الذي غطّى وجه المومياء. وتعرض المتاحف الجوالة حول العالم نسخًا مطابقة منه أيضًا.'],
  tutwall: ['The painted burial chamber of Tutankhamun, tomb KV62', 'حجرة الدفن المرسومة في مقبرة توت عنخ آمون (KV62)'],
  tutdig: ['A crowd at the edge of the tomb, February 1923', 'حشد عند حافة المقبرة في فبراير 1923'],
  valley: ['The tomb of Ramses V and VI, right beside that of Tutankhamun', 'مقبرة رمسيس الخامس والسادس، بجوار مقبرة توت عنخ آمون مباشرة'],
  sphinx: ['The Great Sphinx of Giza', 'أبو الهول في الجيزة'], sphinx2: ['The Sphinx in front of the pyramid of Khafre', 'أبو الهول أمام هرم خفرع'],
  nose: ['The Sphinx in the 19th century, half freed from the sand. The Dream Stele stands between its paws.', 'أبو الهول في القرن التاسع عشر وقد أُزيح عنه بعض الرمل. وتظهر لوحة الحلم بين كفّيه.'],
  roberts: ['The Sphinx as David Roberts painted it in 1839', 'أبو الهول كما رسمه ديفيد روبرتس عام 1839'],
  sphinxnight: ['The Sphinx and a pyramid lit up at night', 'أبو الهول وأحد الأهرامات تحت الأضواء ليلًا'],
  paws: ['The Sphinx around 1875, buried up to its chest', 'أبو الهول نحو عام 1875 مدفونًا حتى صدره'],
  giza: ['The pyramids of Giza from the south, with the small queens’ pyramids in front', 'أهرامات الجيزة من الجنوب، وأمامها أهرامات الملكات الصغيرة'],
  gizasun: ['Sunset at Giza', 'الغروب في الجيزة'], gallery: ['The Grand Gallery inside the Great Pyramid, 1984', 'البهو الكبير داخل الهرم الأكبر، 1984'],
  vent: ['A black smoker, a hot spring on the deep ocean floor', '«مدخنة سوداء»، وهي نبع حار في قاع المحيط العميق'],
  bismuth: ['A bismuth crystal under a macro lens', 'بلورة بزموت بعدسة مقرّبة'], naica: ['The Cave of the Crystals in Naica, Mexico. The person at the bottom shows the scale.', 'كهف البلورات في نايكا بالمكسيك. والشخص في الأسفل يبيّن الحجم.'],
  fluorite: ['Blue fluorite in the Natural History Museum of Milan', 'فلوريت أزرق في متحف التاريخ الطبيعي بميلانو'],
  moai: ['The statues of Ahu Tongariki, Easter Island', 'تماثيل آهو تونغاريكي في جزيرة الفصح'], moai2: ['Statues left on the slope of the quarry, Rano Raraku', 'تماثيل بقيت على منحدر المحجر، رانو راراكو'],
  dodeca: ['A bronze dodecahedron', 'مجسم برونزي ذو اثني عشر وجهًا'], dodeca2: ['The dodecahedron from Aventicum, in today’s Switzerland', 'المجسم الذي عُثر عليه في أفنتيكوم، سويسرا اليوم'],
  orion: ['The Orion Nebula as the Hubble telescope saw it', 'سديم الجبار كما رآه تلسكوب هابل'], dexter: ['Dexter’s mansion and its statues in Newburyport, in a 19th-century print', 'قصر دكستر وتماثيله في نيوبريبورت، في طبعة من القرن التاسع عشر'],
  wombat: ['A common wombat on Maria Island, Tasmania', 'ومبات شائع في جزيرة ماريا، تسمانيا'], wombat2: ['A young wombat on Maria Island, Tasmania', 'صغير ومبات في جزيرة ماريا، تسمانيا'],
  whale: ['A humpback whale. Nobody has ever photographed the 52-hertz whale.', 'حوت أحدب. ولم يصوّر أحد حوت الـ52 هرتز قط.'], whale2: ['A humpback whale leaping from the water', 'حوت أحدب يقفز من الماء'],
  papyrus: ['The Edwin Smith medical papyrus. It is not Merer’s diary, but it shows the same kind of quick handwriting in black and red ink.', 'بردية إدوين سميث الطبية. ليست يوميات مرر، لكنها تُظهر الكتابة السريعة نفسها بالحبر الأسود والأحمر.'],
  felucca: ['Sailing boats on the Nile at sunset', 'مراكب شراعية على النيل عند الغروب'],
  saqqara: ['The Step Pyramid of Djoser at Saqqara', 'هرم زوسر المدرّج في سقارة'], planet: ['An artist’s impression of another planet, 29 Cygni b', 'تصوّر فني لكوكب آخر هو 29 Cygni b'],
  incense: ['Incense today. The habit is far older than writing.', 'البخور اليوم. وهي عادة أقدم من الكتابة بكثير.'], desert: ['Sandstone country near AlUla, Saudi Arabia', 'جبال الحجر الرملي قرب العُلا، السعودية'],
  lascaux: ['The painted animals of Lascaux. The cave itself is closed, and visitors see exact copies.', 'حيوانات لاسكو المرسومة. الكهف نفسه مغلق، ويرى الزوار نسخًا مطابقة.'],
  earth: ['NASA’s Blue Marble. Satellites see the land in detail; the ocean floor stays hidden under a flat blue.', 'صورة «الرخامة الزرقاء» من ناسا. ترى الأقمار اليابسة بالتفصيل، ويبقى قاع المحيط مخفيًا تحت أزرق واحد.'],
  milky: ['Under the Milky Way during the Perseids', 'تحت درب التبانة ليلة شهب البرشاويات'], stars: ['The Milky Way over the sea', 'درب التبانة فوق البحر'],
};
// The other languages: src/data/captions/<language>.txt, one line for a photo: name|what it shows. Without a line the English stands there.
const DIR = 'src/data/captions', more = Object.fromEntries((fs.existsSync(DIR) ? fs.readdirSync(DIR) : []).map((f) => [f.replace('.txt', ''), Object.fromEntries(fs.readFileSync(`${DIR}/${f}`, 'utf8').trim().split('\n').map((r) => r.replace(/(?<=[\p{L}\p{N}])'|'(?=\p{L})/gu, '’').split('|')))]));
export const captionIn = (name, lang) => (lang === 'en' || lang === 'ar' ? (cap[name] ?? credits[name].cap)[lang === 'ar' ? 1 : 0] : more[lang]?.[name]);
export const caption = (name, lang) => captionIn(name, lang) ?? (more[lang] ? captionIn(name, 'en') : '');
export const credit = (name) => credits[name];
// A photo with `only` was given to us for that page alone, so it stays off the credits page.
export const names = Object.keys(credits).filter((n) => (cap[n] ?? credits[n].cap) && !credits[n].only);

// "Public domain" in the language of the page. The names of other licences stay as they are.
const free = {"es": "Dominio público", "pt": "Domínio público", "fr": "Domaine public", "de": "Gemeinfrei", "it": "Pubblico dominio", "nl": "Publiek domein", "ca": "Domini públic", "ru": "Общественное достояние", "uk": "Суспільне надбання", "bg": "Обществено достояние", "sr": "Јавно власништво", "hr": "Javno dobro", "sl": "Javna last", "sk": "Voľné dielo", "cs": "Volné dílo", "pl": "Domena publiczna", "hu": "Közkincs", "ro": "Domeniu public", "sq": "Domen publik", "el": "Κοινό κτήμα", "tr": "Kamu malı", "uz": "Jamoat mulki", "ka": "საზოგადოებრივი დომენი", "he": "נחלת הכלל", "fa": "مالکیت عمومی", "hi": "सार्वजनिक डोमेन", "th": "สาธารณสมบัติ", "vi": "Phạm vi công cộng", "id": "Domain publik", "ms": "Domain awam", "fil": "Pampublikong dominyo", "zh-Hans": "公有领域", "zh-Hant": "公有領域", "ja": "パブリックドメイン", "ko": "퍼블릭 도메인", "sv": "Public domain", "no": "Falt i det fri", "da": "Offentligt domæne", "fi": "Public domain", "is": "Almenningseign", "et": "Avalik omand", "lt": "Viešoji nuosavybė", "ar": "ملكية عامة"};
export const licence = (p, lang) => (p.lic === 'Public domain' && free[lang]) || p.lic;
