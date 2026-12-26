export default {
  id: 'lpi2-QBCae8', slug: 'ai-materials', code: 'materials', kind: 'film', topic: 'sci', cat: ['engineering', 'discoveries'], state: 'active', date: '2026-11-29', updated: '2026-12-25', dur: 902, year: 2023, place: [37.8765, -122.2506],
  shape: '50,6,2 88,28,2 88,72,2 50,94,2 12,72,2 12,28,2 50,50,3 31,39,0 69,39,0 50,72,0|0-1 1-2 2-3 3-4 4-5 5-0 6-0 6-2 6-4 7-5 7-6 8-1 8-6 9-3 9-6',
  en: {
    title: 'AI predicted millions of materials. Can we make them?',
    dek: 'A computer can propose a crystal in seconds. Turning it into a powder in a dish is where the real test begins.',
    body: `Every leap in technology has waited for a material: bronze, steel, silicon, the lithium compounds in a battery. Finding new ones used to be slow, a matter of trial, error and luck. In November 2023 two papers appeared side by side in Nature and suggested that the search might speed up a great deal. This article follows that promise from a list on a computer to a powder in a dish, and says what was left of it after others had checked.

## Why a material takes so long

The battery in your phone is one of the success stories, and it still took two decades. Stanley Whittingham built a lithium battery in the 1970s that worked but was too explosive to sell. In 1980 John Goodenough showed that a cobalt oxide could give about four volts. In 1985 Akira Yoshino made the first version fit for the market, and such batteries reached the shops in 1991 [nobel]. The right compound was only one step. It had to be found, made, tamed, scaled up and paid for.

A computer cannot do most of that. What it can do is suggest where to look.

## The list

Before the work of Google DeepMind, about 48,000 crystals were known to be stable by calculation. Its system, GNoME, started from a public database of materials and then taught itself in rounds: propose structures, check them with the equations of quantum physics, learn from the errors, propose again. It ended with 2.2 million structures that looked more stable than what was known before. About 380,000 of them form the final list of the most stable [gnome].

Among them are some 52,000 layered crystals, a family that includes graphite and its relatives. Other laboratories had made 736 of the structures independently [gnome] [deepmind]. That is a good sign for the method. It is also a small share of the whole.

"Stable" needs care here. It means that a crystal should not fall apart into something else at absolute zero, in a calculation. It does not say how to cook it, whether it survives in air, or whether it is useful for anything.

## What chemists found in the list

In 2024 two experienced materials chemists, Anthony Cheetham and Ram Seshadri, looked through the published list and read a sample of 250 entries closely. More than 18,000 entries contain promethium, actinium or protactinium, radioactive elements so scarce that nobody would build anything from them. Others put two similar metals in a neat pattern where nature would mix them at random. They had yet to find a strikingly new compound, and since no use had been shown for any entry, they preferred to speak of proposed compounds and not of materials [cheetham].

They did not dismiss the method. They called the proposed compositions credible, and asked for more knowledge of chemistry to be built into it [cheetham].

## Asking for a property

GNoME filters. MatterGen, from Microsoft, starts from the other end: describe the property that you want and it draws a structure to match. It learned from about 608,000 stable materials. It begins with atoms scattered at random and moves them, step by step, into a crystal [msr].

One design was made in a laboratory in Shenzhen. The model had been asked for a material that resists squeezing with a value of 200 gigapascals. The measured value was 169, within 20 percent of the target [mattergen] [msr]. In the real sample the tantalum and chromium atoms had swapped places at random, which the design did not show [msr].

That mixing matters. In 2026 a paper in Materials Horizons argued that the model "predicts compounds from the training dataset", as its title puts it [juelsholt]. If so, the test shows that the model can find a fitting material. It does not show that it invented one. Either way, one sample is a start and not a statistic.

## The robot laboratory, and its correction

In Berkeley, the A-Lab let software and robots work together for 17 days. The software had learned from more than 30,000 published recipes. It chose the powders, robots mixed them and carried them to the furnaces, X-rays showed what had formed, and when a recipe failed the software proposed another [alab]. The first paper counted 41 new compounds out of 58 attempts.

Other chemists read the X-ray patterns again. In March 2024 a group from Princeton and London concluded that none of the products was new. About two thirds, they wrote, were probably known compounds in which the metals are mixed at random [leeman].

The authors then went over every pattern by hand. Their correction, published in January 2026, says that 36 of the 40 reported successes held up, that four could not be confirmed from X-rays alone, and that one more had been in the training data by mistake. They also made clear that "new" meant new to the system, not always new to science [correction]. The corrected figure is 36 out of 57 [alab].

We think this is the best part of the story. The claim shrank, in public, because people checked.

## A smaller claim that held

A quieter kind of prediction asks one narrow question and then tests it. A team led from Cornell built a model from the records of more than 4,000 superconductors, materials that carry electricity without loss when they are cold enough. It learned to estimate at what temperature the loss disappears. For a compound of platinum, lead and bismuth it said 2.93 degrees above absolute zero. Their colleagues at Princeton made it and measured 2.98 [lesser].

Nobody will wire a city with it, because it has to be kept colder than minus 270 degrees Celsius. But the number was close, the model showed which clue it had used, and the crystal was real. That is what a checked prediction looks like.

## What to expect

Between a prediction and a product stand synthesis, scale, cost and safety. For the lithium battery that path took from the 1970s to 1991, and many materials never reach the end of it.

What has changed is the front of the queue. Scientists can now start from a long list of good guesses, and robots can try some of them around the clock. The slow part has moved from finding candidates to making them, and to reading honestly what came out of the oven. Which one ends up in your phone, nobody knows yet.`,
    claims: [
      ['AI predicted 2.2 million new crystal structures', 4, 'It is the reported result of the Nature paper, and the data are public.', 230, 'gnome'],
      ['Every crystal that AI predicted can be made', 0, 'Calculated stability is not a recipe. Only a small share has been made.', 717, 'gnome'],
      ['A robot lab made 41 new materials in 17 days', 2, 'That is the count of the first paper. After the correction it is 36 of 57 targets, new to the system and not always to science.', 472, 'correction'],
      ['AI can design a material for a chosen property', 3, 'It was shown in the lab for one material, within 20% of the target.', 355, 'mattergen'],
    ],
  },
  ar: {
    title: 'تنبأ الذكاء الاصطناعي بملايين المواد. فهل نستطيع صنعها؟',
    dek: 'يقترح الحاسوب بلورة في ثوانٍ. أما تحويلها إلى مسحوق في طبق فهو الاختبار الحقيقي.',
    body: `انتظرت كل قفزة في التقنية مادة ما: البرونز والفولاذ والسيليكون ومركبات الليثيوم في البطارية. كان العثور على الجديد بطيئًا، قوامه المحاولة والخطأ والحظ. وفي نوفمبر 2023 نشرت مجلة Nature ورقتين متجاورتين أوحتا بأن البحث قد يتسارع كثيرًا. تتبع هذه المقالة ذلك الوعد من قائمة في حاسوب إلى مسحوق في طبق، وتقول ما بقي منه بعد أن راجعه آخرون.

## لماذا تستغرق المادة كل هذا الوقت

البطارية التي في هاتفك من قصص النجاح، ومع ذلك احتاجت إلى عقدين. صنع ستانلي ويتينغهام في السبعينيات بطارية ليثيوم تعمل، لكن خطر انفجارها منع بيعها. وفي 1980 أظهر جون غوديناف أن أكسيد الكوبالت يعطي نحو أربعة فولتات. وفي 1985 صنع أكيرا يوشينو أول نسخة تصلح للسوق، ثم وصلت هذه البطاريات إلى المتاجر عام 1991 [nobel]. المركب المناسب كان خطوة واحدة فقط. كان لا بد من العثور عليه وصنعه وترويضه وإنتاجه بكميات كبيرة ودفع ثمن ذلك كله.

لا يستطيع الحاسوب أن يفعل معظم هذا. الذي يستطيعه أن يقترح أين نبحث.

## القائمة

قبل عمل غوغل ديب مايند كانت نحو 48 ألف بلورة معروفة بثباتها حسابيًا. انطلق نظامها GNoME من قاعدة بيانات عامة للمواد، ثم علّم نفسه في جولات: يقترح بنى، ويفحصها بمعادلات فيزياء الكم، ويتعلم من أخطائه، ثم يقترح من جديد. وانتهى إلى 2.2 مليون بنية بدت أكثر ثباتًا مما كان معروفًا، ومنها نحو 380 ألفًا تشكل القائمة الأخيرة للأكثر ثباتًا [gnome].

وبينها نحو 52 ألف بلورة طبقية، وهي عائلة تضم الغرافيت وأقاربه. وكانت مختبرات أخرى قد صنعت 736 من هذه البنى بشكل مستقل [gnome] [deepmind]. هذه علامة جيدة للطريقة، لكنها أيضًا نسبة صغيرة من المجموع.

وكلمة «ثابت» تحتاج إلى حذر. معناها أن البلورة لا ينبغي أن تتفكك إلى شيء آخر عند الصفر المطلق، في الحساب. ولا تخبرنا كيف نطبخها، ولا هل تصمد في الهواء، ولا هل تنفع في شيء.

## ماذا وجد الكيميائيون في القائمة

في 2024 راجع عالمان خبيران في كيمياء المواد، أنتوني تشيثام ورام سيشادري، القائمة المنشورة، وقرآ عينة من 250 بندًا بتمعن. يحتوي أكثر من 18 ألف بند على البروميثيوم أو الأكتينيوم أو البروتكتينيوم، وهي عناصر مشعة نادرة إلى حد أن أحدًا لن يبني منها شيئًا. وفي بنود أخرى رُتب معدنان متشابهان في نمط منتظم حيث تخلطهما الطبيعة عشوائيًا. ولم يجدا حتى ذلك الوقت مركبًا جديدًا لافتًا. ولأن أحدًا لم يُثبت فائدة لأي بند، فضّلا الحديث عن مركبات مقترحة لا عن مواد [cheetham].

ولم يرفضا الطريقة. فقد وصفا التراكيب المقترحة بأنها معقولة، وطالبا ببناء قدر أكبر من المعرفة الكيميائية داخلها [cheetham].

## أن تطلب خاصية

نظام GNoME يغربل. أما MatterGen من مايكروسوفت فيبدأ من الطرف الآخر: تصف الخاصية التي تريدها فيرسم بنية تناسبها. تعلّم من نحو 608 آلاف مادة ثابتة. ويبدأ بذرات مبعثرة عشوائيًا ثم يحركها خطوة بعد خطوة حتى تصير بلورة [msr].

صُنع أحد التصاميم في مختبر في شنجن. طُلب من النموذج مادة تقاوم الانضغاط بقيمة 200 غيغاباسكال، وجاءت القيمة المقيسة 169، أي ضمن 20 في المئة من الهدف [mattergen] [msr]. وفي العينة الحقيقية تبادلت ذرات التنتالوم والكروم أماكنها عشوائيًا، وهو ما لم يُظهره التصميم [msr].

وهذا الخلط مهم. ففي 2026 رأت ورقة في مجلة Materials Horizons أن النموذج «يتنبأ بمركبات من بيانات التدريب»، كما يقول عنوانها [juelsholt]. فإن صح ذلك، فالتجربة تُظهر أن النموذج يستطيع العثور على مادة مناسبة، ولا تُظهر أنه اخترعها. وفي الحالتين تبقى العينة الواحدة بداية، وليست إحصاء.

## المختبر الآلي وتصحيحه

في بيركلي ترك مختبر A-Lab البرمجيات والروبوتات تعمل معًا 17 يومًا. كانت البرمجيات قد تعلمت من أكثر من 30 ألف وصفة منشورة. فاختارت المساحيق، وخلطتها الروبوتات وحملتها إلى الأفران، وأظهرت الأشعة السينية ما تكوّن. وحين تفشل وصفة تقترح البرمجيات غيرها [alab]. أحصت الورقة الأولى 41 مركبًا جديدًا من 58 محاولة.

أعاد كيميائيون آخرون قراءة أنماط الأشعة السينية. وفي مارس 2024 خلص فريق من برينستون ولندن إلى أن لا شيء من النواتج جديد. وكتبوا أن نحو ثلثيها مركبات معروفة على الأرجح، تختلط فيها المعادن عشوائيًا [leeman].

عندها راجع المؤلفون كل نمط يدويًا. ويقول تصحيحهم المنشور في يناير 2026 إن 36 نجاحًا من أصل 40 معلنة صمدت، وإن أربعة تعذّر تأكيدها بالأشعة السينية وحدها، وإن مركبًا آخر كان ضمن بيانات التدريب بالخطأ. وأوضحوا أن كلمة «جديد» تعني جديدًا على النظام، لا على العلم دائمًا [correction]. والرقم المصحح هو 36 من 57 [alab].

نرى أن هذا أجمل ما في القصة. تقلّص الادعاء علنًا لأن أحدًا ما تحقق منه.

## ادعاء أصغر صمد

ثمة نوع أهدأ من التنبؤ، يسأل سؤالًا واحدًا ضيقًا ثم يختبره. بنى فريق تقوده جامعة كورنيل نموذجًا من سجلات أكثر من 4,000 مادة فائقة التوصيل، وهي مواد تنقل الكهرباء بلا فقد حين تبرد بما يكفي. وتعلّم النموذج أن يقدّر درجة الحرارة التي يختفي عندها الفقد. فقال عن مركب من البلاتين والرصاص والبزموت إنها 2.93 درجة فوق الصفر المطلق. وصنعه زملاؤهم في برينستون وقاسوا 2.98 [lesser].

لن يمدّ أحد به أسلاك مدينة، لأنه يجب أن يبقى أبرد من 270 درجة مئوية تحت الصفر. لكن الرقم كان قريبًا، وبيّن النموذج أي علامة استدل بها، والبلورة حقيقية. هكذا يبدو التنبؤ الذي جرى التحقق منه.

## ماذا نتوقع

بين التنبؤ والمنتج تقف طرق التحضير والإنتاج الواسع والكلفة والسلامة. في بطارية الليثيوم امتد هذا الطريق من السبعينيات إلى 1991، ومواد كثيرة لا تصل إلى نهايته أبدًا.

الذي تغيّر هو أول الطابور. صار بإمكان العلماء أن يبدؤوا من قائمة طويلة من التخمينات الجيدة، وأن تجرب الروبوتات بعضها ليلًا ونهارًا. انتقل الجزء البطيء من العثور على المرشحين إلى صنعهم، وإلى القراءة الصادقة لما خرج من الفرن. أما أيها سيصل إلى هاتفك فلا أحد يعرف بعد.`,
    claims: [
      ['تنبأ الذكاء الاصطناعي بـ2.2 مليون بنية بلورية جديدة', 4, 'هذه نتيجة ورقة Nature، وبياناتها متاحة للجميع.', 230, 'gnome'],
      ['يمكن صنع كل بلورة تنبأ بها الذكاء الاصطناعي', 0, 'الثبات المحسوب ليس وصفة. ولم يُصنع منها إلا جزء صغير.', 717, 'gnome'],
      ['صنع مختبر آلي 41 مادة جديدة في 17 يومًا', 2, 'هذا عدد الورقة الأولى. وبعد التصحيح صار 36 من 57 هدفًا، جديدة على النظام لا على العلم دائمًا.', 472, 'correction'],
      ['يستطيع الذكاء الاصطناعي تصميم مادة بخاصية محددة', 3, 'ثبت ذلك في المختبر لمادة واحدة، ضمن 20% من الهدف.', 355, 'mattergen'],
    ],
  },
  fixes: [{ d: '2026-12-25', en: 'We wrote that GNoME learned from 48,000 stable crystals. That is the number that was known before it; the system learned from a larger database of materials.', ar: 'كتبنا أن GNoME تعلّم من 48 ألف بلورة ثابتة. هذا هو العدد الذي كان معروفًا قبله، أما النظام فتعلّم من قاعدة بيانات أكبر للمواد.' }],
  sources: {
    gnome: ['study', 'Merchant A. et al. (2023). Scaling deep learning for materials discovery. Nature.', 'https://www.nature.com/articles/s41586-023-06735-9'],
    deepmind: ['firm', 'Google DeepMind (2023). Millions of new materials discovered with deep learning.', 'https://deepmind.google/blog/millions-of-new-materials-discovered-with-deep-learning/'],
    mattergen: ['study', 'Zeni C. et al. (2025). A generative model for inorganic materials design. Nature.', 'https://www.nature.com/articles/s41586-025-08628-5'],
    msr: ['firm', 'Microsoft Research (2025). MatterGen: a new paradigm of materials design with generative AI.', 'https://www.microsoft.com/en-us/research/blog/mattergen-a-new-paradigm-of-materials-design-with-generative-ai/'],
    alab: ['study', 'Szymanski N. J. et al. (2023, corrected 2026). An autonomous laboratory for the accelerated synthesis of inorganic materials. Nature.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10700133/'],
    cheetham: ['study', 'Cheetham A. K., Seshadri R. (2024). Artificial intelligence driving materials discovery? Chemistry of Materials 36, 3490–3495.', 'https://doi.org/10.1021/acs.chemmater.4c00643'],
    leeman: ['study', 'Leeman J. et al. (2024). Challenges in high-throughput inorganic materials prediction and autonomous synthesis. PRX Energy 3, 011002.', 'https://doi.org/10.1103/PRXEnergy.3.011002'],
    juelsholt: ['study', 'Juelsholt M. (2026). Continued challenges in high-throughput materials predictions: MatterGen predicts compounds from the training dataset. Materials Horizons.', 'https://pubs.rsc.org/mh/article/13/11/5672-5679/1228702'],
    lesser: ['study', 'Lesser O. et al. (2026). Electron-affinity difference distributions as an organizing principle for superconductivity, enabling the discovery of PtPb3Bi. Preprint of the paper in Nature Materials.', 'https://arxiv.org/abs/2510.07373'],
    nobel: ['agency', 'The Royal Swedish Academy of Sciences (2019). The Nobel Prize in Chemistry 2019, press release.', 'https://www.nobelprize.org/prizes/chemistry/2019/press-release/'],
    correction: ['study', 'Author correction to Szymanski et al. (PubMed Central).', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12872444/'],
  },
};
