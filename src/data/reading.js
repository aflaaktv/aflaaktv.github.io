// The reading paths: articles of one subject in the order that explains it best, from the ground up. Each has a page, topics/<section>/<slug>/.
// This list is the one place to change: a new article joins by its slug, in its place in the order, and belongs to one path at most.
// Names in every language: reading.txt. A language shows a path once it has three of its articles, and only those; it grows by itself with each translation.
import fs from 'node:fs';
import { langs } from './langs.js';
import { articles } from '../lib/content.js';
import { sectionWords } from './section-words.js';
const LIST = {
  'ancient-history': {
    pyramids: 'who-built-the-pyramids inside-the-great-pyramid bent-pyramid pyramids-true-north pyramid-casing-stones why-stop-building-pyramids sudan-pyramids climb-the-pyramids sahure-burial-chamber-found',
    pharaohs: 'how-mummies-were-made hatshepsut-statues-broken abu-simbel-sun serapeum-saqqara nefertiti-missing-eye how-did-tutankhamun-die curse-of-the-pharaohs royal-mummies-cache memnon-singing-statue how-did-cleopatra-die ancient-alexandria-today',
    rome: 'why-the-year-starts-on-january-1 roman-daily-life roman-legion-organisation how-roman-engineering-worked roman-roads-straight roman-aqueducts-how roman-concrete-secret roman-hypocaust-heating colosseum-how-it-worked pompeii-eruption-79ad fall-of-western-roman-empire',
    greece: 'ancient-greek-democracy sparta-daily-life parthenon-how-built ancient-olympic-games alexander-great-empire',
    mesopotamia: 'mesopotamia-cities ziggurats-explained gilgamesh-epic hammurabi-code babylon-hanging-gardens cyrus-and-persian-empire persepolis-ancient-city',
    writing: 'who-invented-writing cuneiform-first-writing who-invented-the-alphabet rosetta-stone-deciphered undeciphered-ancient-scripts',
    phoenicia: 'phoenician-sailors phoenician-purple-dye ancient-tyre carthage-rise-and-fall hannibal-crossing-alps',
    maya: 'maya-civilization maya-writing-deciphered maya-calendar-explained chichen-itza-el-castillo why-maya-cities-were-abandoned',
    aztec: 'aztec-empire-explained aztec-calendar-stone tenochtitlan-lake-city chinampas-floating-gardens fall-of-tenochtitlan-1521',
    inca: 'inca-empire-explained inca-road-system inca-stonework-without-mortar machu-picchu-built-why quipu-inca-knot-records',
    vikings: 'vikings-explained viking-ships-how-built viking-runestones vikings-in-north-america norman-conquest-1066',
    stones: 'gobekli-tepe newgrange-passage-tomb stonehenge-how-it-was-built stonehenge-purpose unfinished-obelisk easter-island-moai-moved petra-who-built-it',
    india: 'indus-valley-civilization mohenjo-daro-ancient-city indus-script-undeciphered ashoka-pillars ajanta-caves',
    china: 'terracotta-army great-wall-of-china-built ancient-chinese-inventions silk-road-origins forbidden-city-history',
    golden: 'house-of-wisdom-baghdad al-khwarizmi-algebra ibn-al-haytham-optics',
    sites: 'sohag-museum-shunet islamic-cairo-walk minya-benihassan-amarna best-month-egypt alexandria-beyond-four baron-empain-cairo egypt-unesco-seven',
    objects: 'are-ancient-mystery-objects-real antikythera-mechanism baghdad-battery dendera-light crystal-skulls piri-reis-map voynich-manuscript atlantis-evidence bermuda-triangle-evidence phaistos-disc tutankhamun-iron-dagger nebra-sky-disc nazca-lines saqqara-bird',
  },
  'space-science': {
    sky: 'sky-2027 eclipse-2027-cities eclipse-2027-egypt full-moons-2027 next-blood-moon meteor-showers-2027 quadrantids-2027-guide',
    visitors: 'tunguska-event apophis-2029 interstellar-visitors',
    deepspace: 'orion-nebula-naked-eye dark-matter roman-hubble-webb wow-signal',
    skyfacts: 'northern-lights-explained why-is-the-sky-blue how-to-watch-solar-eclipse-safely',
  },
  technology: {
    war: 'what-is-the-moab-bomb how-air-defence-works why-nuclear-sites-are-underground why-airspace-closes-in-war strait-of-hormuz-explained why-oil-prices-jump-in-war why-desert-wadis-flood',
    fire: 'how-flashover-works why-illegal-fireworks-kill',
  },
  'earth-nature': {
    ecosystems: 'how-does-an-ecosystem-work what-is-a-food-web what-is-a-biome what-is-biodiversity what-is-a-keystone-species why-do-we-need-pollinators why-are-rainforests-so-biodiverse why-do-coral-reefs-bleach what-happens-when-a-species-goes-extinct why-did-dinosaurs-go-extinct',
    migration: 'why-do-animals-migrate how-do-animals-know-when-to-migrate how-do-animals-navigate why-do-birds-fly-in-v-formation why-do-monarch-butterflies-migrate how-do-salmon-return-to-their-river',
    animals: 'how-do-animals-adapt-to-their-environment how-do-animals-camouflage-themselves how-does-venom-work why-do-animals-live-in-groups what-is-hibernation',
  },
  'human-body': {
    immunity: 'how-does-the-immune-system-work what-are-white-blood-cells what-are-antibodies what-is-inflammation why-does-a-fever-happen how-does-the-body-remember-an-infection how-do-vaccines-work how-do-antibiotics-work why-do-some-people-get-sick-more-often why-does-the-immune-system-attack-the-body',
    sleep: 'what-happens-when-you-sleep what-are-the-stages-of-sleep what-is-the-circadian-rhythm how-much-sleep-do-people-need why-do-we-dream how-does-sleep-affect-memory how-does-sleep-affect-the-immune-system why-do-teenagers-sleep-late does-screen-light-affect-sleep do-naps-help',
  },
  geography: {
    continents: 'what-is-a-continent how-many-continents-are-there why-is-europe-a-continent how-many-countries-are-there what-is-the-largest-country-in-the-world what-is-the-smallest-country-in-the-world',
    land: 'how-were-the-himalayas-formed what-is-the-ring-of-fire how-do-glaciers-shape-the-land what-is-the-largest-desert why-is-australia-so-dry',
    water: 'how-many-oceans-are-there how-deep-is-the-ocean why-is-the-ocean-salty what-is-a-monsoon what-is-a-watershed why-do-rivers-flood why-does-the-amazon-river-carry-so-much-water why-is-the-dead-sea-shrinking what-is-a-river-delta',
  },
  economy: {
    gold: 'gold-karats gold-gram-price why-gold-moves gold-forecasts-2027',
    silver: 'why-silver-price-moves',
  },
};
const LEAST = 3, [head, ...rows] = fs.readFileSync('src/data/reading.txt', 'utf8').trim().split('\n'), keys = head.slice(1).split(' : ')[0].split('|');
const words = Object.fromEntries(rows.map((r) => { const [c, ...v] = r.split('|'); if (v.length !== keys.length || v.some((x) => !x)) throw new Error(`src/data/reading.txt: texts missing for ${c}`); return [c, Object.fromEntries(keys.map((k, i) => [k, v[i]]))]; }));
for (const { code } of langs) if (!words[code]) throw new Error(`src/data/reading.txt: no line for ${code}`);
const taken = new Set();
export const label = (lang) => words[lang].label;
export const reading = Object.entries(LIST).flatMap(([within, list]) => Object.entries(list).map(([slug, pieces]) => {
  const items = pieces.split(' ').map((s) => { const x = articles.find((a) => a.slug === s); if (!x || taken.has(s)) throw new Error(`src/data/reading.js: ${s} ${x ? 'stands twice' : 'is no article'}`); taken.add(s); return x; });
  const steps = (lang) => items.filter((x) => x[lang]?.body);
  return { slug, within, to: `topics/${within}/${slug}/`, items, steps, name: (lang) => (slug === 'china' ? sectionWords : words)[lang][slug], tongues: langs.map((l) => l.code).filter((c) => steps(c).length >= LEAST) };
}));
// The path of an article in a language, if it has one there.
export const readingOf = (x, lang) => reading.find((t) => t.items.includes(x) && t.tongues.includes(lang) && x[lang]?.body);
