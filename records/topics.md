# Topic register

Every topic an agent intends to write must be registered here **before** writing starts, so no two agents write the same thing. One line per topic. Add your line, do not rewrite other lines.

    slug | state | cluster | owner | date | note

- `slug`    the article slug the piece will publish under (kebab-case, matches the module slug)
- `state`   one of: proposed, researching, writing, review, published, needs-update
- `cluster` the section/topic the article belongs to (egypt, space, econ, arch, nature, body, geo, hist, tech, travel)
- `owner`   the agent writing it: writer-1, writer-2, muse, duet, instinct-2, ai-tech, legacy (pre-register corpus)
- `date`    the article date (YYYY-MM-DD) or the date you registered it while still proposed
- `note`    optional, short: what is blocking it, who holds it, or why it is held

Rules:
- `proposed` -> `researching` -> `writing` -> `review` -> `published`. A published piece that needs a real content change goes to `needs-update` and back through review; never change the published date for a cosmetic edit.
- A weak translation stays in `review`. It is never published to pass a quota.
- Before starting a topic, search this file for the slug and for close variants. If a line exists, do not write a second one: pick another topic or ask the owner.

## Register

| antikythera-mechanism | published | arch | legacy | 2026-12-29 | published before the register existed |
| dark-matter | published | space | legacy | 2026-12-29 | published before the register existed |
| tunguska-event | published | space | legacy | 2026-12-29 | published before the register existed |
| abu-simbel-sun | published | egypt | legacy | 2026-12-30 | published before the register existed |
| abu-simbel | published | egypt | legacy | 2026-12-30 | published before the register existed |
| alexandria-guide | published | egypt | legacy | 2026-12-30 | published before the register existed |
| ancient-alexandria-today | published | egypt | legacy | 2026-12-30 | published before the register existed |
| dendera-light | published | egypt | legacy | 2026-12-30 | published before the register existed |
| dendera-temple | published | egypt | legacy | 2026-12-30 | published before the register existed |
| egypt | published | egypt | legacy | 2026-12-30 | published before the register existed |
| giza-guide | published | egypt | legacy | 2026-12-30 | published before the register existed |
| grand-egyptian-museum | published | egypt | legacy | 2026-12-30 | published before the register existed |
| inside-the-great-pyramid | published | egypt | legacy | 2026-12-30 | published before the register existed |
| karnak-luxor-temple | published | egypt | legacy | 2026-12-30 | published before the register existed |
| philae-aswan | published | egypt | legacy | 2026-12-30 | published before the register existed |
| saqqara-guide | published | egypt | legacy | 2026-12-30 | published before the register existed |
| serapeum-saqqara | published | egypt | legacy | 2026-12-30 | published before the register existed |
| valley-of-the-kings | published | egypt | legacy | 2026-12-30 | published before the register existed |
| which-cairo-museum | published | egypt | legacy | 2026-12-30 | published before the register existed |
| bent-pyramid | published | egypt | legacy | 2027-01-01 | published before the register existed |
| climb-the-pyramids | published | egypt | legacy | 2027-01-01 | published before the register existed |
| curse-of-the-pharaohs | published | egypt | legacy | 2027-01-01 | published before the register existed |
| eclipse-2027-egypt | published | space | legacy | 2027-01-01 | published before the register existed |
| first-strike-in-history | published | egypt | legacy | 2027-01-01 | published before the register existed |
| gold-forecasts-2027 | published | econ | legacy | 2027-01-01 | published before the register existed |
| gold-gram-price | published | econ | legacy | 2027-01-01 | published before the register existed |
| gold-karats | published | econ | legacy | 2027-01-01 | published before the register existed |
| hatshepsut-statues-broken | published | egypt | legacy | 2027-01-01 | published before the register existed |
| how-did-cleopatra-die | published | egypt | legacy | 2027-01-01 | published before the register existed |
| how-did-tutankhamun-die | published | egypt | legacy | 2027-01-01 | published before the register existed |
| how-mummies-were-made | published | egypt | legacy | 2027-01-01 | published before the register existed |
| memnon-singing-statue | published | egypt | legacy | 2027-01-01 | published before the register existed |
| nefertiti-missing-eye | published | egypt | legacy | 2027-01-01 | published before the register existed |
| photos-in-egyptian-tombs | published | egypt | legacy | 2027-01-01 | published before the register existed |
| pyramid-casing-stones | published | egypt | legacy | 2027-01-01 | published before the register existed |
| pyramids-true-north | published | egypt | legacy | 2027-01-01 | published before the register existed |
| royal-mummies-cache | published | egypt | legacy | 2027-01-01 | published before the register existed |
| sudan-pyramids | published | egypt | legacy | 2027-01-01 | published before the register existed |
| unfinished-obelisk | published | egypt | legacy | 2027-01-01 | published before the register existed |
| who-built-the-pyramids | published | egypt | legacy | 2027-01-01 | published before the register existed |
| why-gold-moves | published | econ | legacy | 2027-01-01 | published before the register existed |
| why-stop-building-pyramids | published | egypt | legacy | 2027-01-01 | published before the register existed |
| wow-signal | published | space | legacy | 2027-01-01 | published before the register existed |
| 2027-01-01-how-did-writing-begin | review | hist | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-do-animals-adapt-to-their-environment | review | nature | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-do-antibiotics-work | review | body | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-do-civilizations-rise-and-fall | review | hist | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-do-vaccines-work | review | body | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-does-an-ecosystem-work | review | nature | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-does-the-body-remember-an-infection | review | body | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-does-the-immune-system-work | review | body | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-many-continents-are-there | review | geo | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-many-countries-are-there | review | geo | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-many-oceans-are-there | review | geo | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-how-were-the-himalayas-formed | review | geo | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-are-antibodies | review | body | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-are-white-blood-cells | review | body | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-happens-when-a-species-goes-extinct | review | nature | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-is-a-biome | review | nature | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-is-a-civilization | review | hist | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-is-a-continent | review | geo | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-is-a-food-web | review | nature | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-is-a-keystone-species | review | nature | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-is-biodiversity | review | nature | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-is-inflammation | review | body | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-is-the-largest-desert | review | geo | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-is-the-ring-of-fire | review | geo | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-is-the-smallest-country-in-the-world | review | geo | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-was-the-agricultural-revolution | review | hist | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-what-was-the-silk-road | review | hist | writer-2 | 2027-01-01 | held: single source, second independent source being added |
| 2027-01-01-why-are-rainforests-so-biodiverse | review | nature | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-did-rome-fall | review | hist | writer-2 | 2027-01-01 | held: single source, second independent source being added |
| 2027-01-01-why-did-the-aztec-empire-fall | review | hist | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-did-the-bronze-age-collapse | review | hist | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-did-the-indus-valley-civilization-decline | review | hist | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-did-the-maya-collapse | review | hist | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-do-coral-reefs-bleach | review | nature | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-do-some-people-get-sick-more-often | review | body | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-do-we-need-pollinators | review | nature | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-does-a-fever-happen | review | body | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-does-the-amazon-river-carry-so-much-water | review | geo | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-does-the-immune-system-attack-the-body | review | body | writer-1 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-why-is-europe-a-continent | review | geo | writer-2 | 2027-01-01 | day-1 batch, in gate |
| 2027-01-01-are-ancient-mystery-objects-real | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-baghdad-battery | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-crystal-skulls | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-cuneiform-first-writing | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-how-roman-engineering-worked | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-piri-reis-map | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-roman-aqueducts-how | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-roman-concrete-secret | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-roman-hypocaust-heating | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-roman-roads-straight | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-rosetta-stone-deciphered | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-undeciphered-ancient-scripts | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-voynich-manuscript | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-who-invented-the-alphabet | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| 2027-01-01-who-invented-writing | review | arch | muse | 2027-01-01 | batch arch-2027-01-01-max100, in gate |
| why-do-rivers-flood | researching | geo | writer-2 | 2027-01-02 | day-2 registration |
| what-is-a-watershed | researching | geo | writer-2 | 2027-01-02 | day-2 registration |
| what-is-a-river-delta | researching | geo | writer-2 | 2027-01-02 | day-2 registration |
| how-do-glaciers-shape-the-land | researching | geo | writer-2 | 2027-01-02 | day-2 registration |
| what-is-a-monsoon | researching | geo | writer-2 | 2027-01-02 | day-2 registration |
| why-is-the-dead-sea-shrinking | researching | geo | writer-2 | 2027-01-02 | day-2 registration |
| how-deep-is-the-ocean | researching | geo | writer-2 | 2027-01-02 | day-2 registration |
| what-is-the-largest-country-in-the-world | researching | geo | writer-2 | 2027-01-02 | day-2 registration |
| why-is-australia-so-dry | researching | geo | writer-2 | 2027-01-02 | day-2 registration |
| why-do-rivers-change-course | researching | geo | writer-2 | 2027-01-02 | day-2 registration |
| what-was-the-first-city | researching | hist | writer-2 | 2027-01-02 | day-2 registration |
| what-is-catalhoyuk | researching | hist | writer-2 | 2027-01-02 | day-2 registration |
| what-is-gobekli-tepe | researching | hist | writer-2 | 2027-01-02 | day-2 registration |
| why-was-ur-important | researching | hist | writer-2 | 2027-01-02 | day-2 registration |
| who-built-teotihuacan | researching | hist | writer-2 | 2027-01-02 | day-2 registration |
| what-was-great-zimbabwe | researching | hist | writer-2 | 2027-01-02 | day-2 registration |
| what-was-angkor | researching | hist | writer-2 | 2027-01-02 | day-2 registration |
| what-was-cahokia | researching | hist | writer-2 | 2027-01-02 | day-2 registration |
| why-did-the-maya-build-pyramids | researching | hist | writer-2 | 2027-01-02 | day-2 registration |
| what-was-the-indus-seal | researching | hist | writer-2 | 2027-01-02 | day-2 registration |
