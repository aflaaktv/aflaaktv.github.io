// The three ways into the site from the home page. Each one gathers the films, stories and articles of its topics.
import { videos, news, articles } from '../lib/content.js';
const WORDS = `en|Ancient history|Space and science|Earth and nature
ar|التاريخ القديم|الفضاء والعلوم|الأرض والطبيعة
es|Historia antigua|Espacio y ciencia|Tierra y naturaleza
pt|História antiga|Espaço e ciência|Terra e natureza
fr|Histoire ancienne|Espace et science|Terre et nature
de|Alte Geschichte|Weltraum und Wissenschaft|Erde und Natur
it|Storia antica|Spazio e scienza|Terra e natura
nl|Oude geschiedenis|Ruimte en wetenschap|Aarde en natuur
ca|Història antiga|Espai i ciència|Terra i natura
ru|Древняя история|Космос и наука|Земля и природа
uk|Давня історія|Космос і наука|Земля і природа
bg|Древна история|Космос и наука|Земя и природа
sr|Древна историја|Свемир и наука|Земља и природа
hr|Drevna povijest|Svemir i znanost|Zemlja i priroda
sl|Starodavna zgodovina|Vesolje in znanost|Zemlja in narava
sk|Staroveké dejiny|Vesmír a veda|Zem a príroda
cs|Starověké dějiny|Vesmír a věda|Země a příroda
pl|Historia starożytna|Kosmos i nauka|Ziemia i przyroda
hu|Ókori történelem|Űr és tudomány|Föld és természet
ro|Istorie antică|Spațiu și știință|Pământ și natură
sq|Histori e lashtë|Hapësirë dhe shkencë|Tokë dhe natyrë
el|Αρχαία ιστορία|Διάστημα και επιστήμη|Γη και φύση
tr|Eski çağ tarihi|Uzay ve bilim|Dünya ve doğa
uz|Qadimgi tarix|Koinot va fan|Yer va tabiat
ka|ძველი ისტორია|კოსმოსი და მეცნიერება|დედამიწა და ბუნება
he|היסטוריה עתיקה|חלל ומדע|כדור הארץ והטבע
fa|تاریخ باستان|فضا و علم|زمین و طبیعت
hi|प्राचीन इतिहास|अंतरिक्ष और विज्ञान|पृथ्वी और प्रकृति
th|ประวัติศาสตร์โบราณ|อวกาศและวิทยาศาสตร์|โลกและธรรมชาติ
vi|Lịch sử cổ đại|Vũ trụ và khoa học|Trái Đất và thiên nhiên
id|Sejarah kuno|Antariksa dan sains|Bumi dan alam
ms|Sejarah kuno|Angkasa dan sains|Bumi dan alam
fil|Sinaunang kasaysayan|Kalawakan at agham|Mundo at kalikasan
zh-Hans|古代历史|太空与科学|地球与自然
zh-Hant|古代歷史|太空與科學|地球與自然
ja|古代史|宇宙と科学|地球と自然
ko|고대사|우주와 과학|지구와 자연
sv|Forntidens historia|Rymd och vetenskap|Jorden och naturen
no|Oldtidens historie|Verdensrom og vitenskap|Jorden og naturen
da|Oldtidens historie|Rummet og videnskab|Jorden og naturen
fi|Muinaishistoria|Avaruus ja tiede|Maa ja luonto
is|Fornaldarsaga|Geimur og vísindi|Jörðin og náttúran
et|Muinasajalugu|Kosmos ja teadus|Maa ja loodus
lt|Senovės istorija|Kosmosas ir mokslas|Žemė ir gamta`;
const words = Object.fromEntries(WORDS.split('\n').map((r) => { const [c, ...w] = r.split('|'); return [c, w]; }));
export const paths = [
  { slug: 'ancient-history', pic: 'valley', topics: ['egypt', 'arch', 'hist'], also: 'map' },
  { slug: 'space-science', pic: 'orion', topics: ['space', 'sci'], also: 'news' },
  { slug: 'earth-nature', pic: 'vent', topics: ['nature'], also: 'map' },
].map((p, i) => ({ ...p, name: (lang) => words[lang][i], films: videos.filter((v) => v.kind === 'film' && p.topics.includes(v.topic)), shorts: videos.filter((v) => v.kind === 'short' && p.topics.includes(v.topic)), news: news.filter((n) => p.topics.includes(n.topic)), articles: articles.filter((n) => p.topics.includes(n.topic)) }));
export const pathOf = (topic) => paths.find((p) => p.topics.includes(topic));
