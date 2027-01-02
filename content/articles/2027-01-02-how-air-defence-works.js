export default {
  slug: 'how-air-defence-works', date: '2027-01-02', topic: 'tech', cat: ["engineering", "tech"], state: 'established', pic: 'irondome', films: [],
  en: {
    title: "How air defence works: radar, siren, interceptor",
    dek: "A missile defence system is a chain of five links, and the siren is not one of them. Iran fired waves of missiles at Israel and across the Gulf on 2 January; Israel said most were intercepted, and much of the injury and death that day came from the interceptors themselves, falling as debris.",
    short: [
      "**Confirmed:** Iran fired successive waves of missiles at Israel from about 01:20 local time, and the Israeli military said most were intercepted, with no direct impacts reported [s1][s2].",
      "**Confirmed:** the alert and the interceptor are different systems. Israel's Home Front Command sent at least 15 shelter messages overnight; most of the injured were hurt running to shelters, not by missiles [s2][s6].",
      "**Confirmed:** debris from interceptions is lethal. Falling fragments killed 12 people in Riyadh and one in Dubai, and three Egyptians in Kuwait [s3][s4].",
      "**Confirmed:** defence is layered because each interceptor has an envelope: Iron Dome's Tamir reaches about 70 km, Arrow 3 works in space, and each costs a different order of money [s7][s8][s9]."
    ],
    known: [
      "the chain is detection, tracking, a decision to engage, launch and guidance, then the intercept itself [s7].",
      "Iron Dome is built to skip rockets that will land in open ground, so an unengaged rocket is not a failure [s7].",
      "Arrow 2 intercepts in the upper atmosphere and can attempt up to 14 intercepts at once; its Green Pine radar is thought to detect at 500 km [s8].",
      "Arrow 3 engages in space with a hit-to-kill vehicle, and David's Sling fills the middle tier from 40 to 300 km [s9][s10]."
    ],
    unknown: [
      "how many missiles Iran fired in total, and how many interceptors were launched.",
      "what share of the damage came from warheads and what share from falling interceptor debris."
    ],
    body: `The missiles began arriving over Israel at about 01:20 local time, in successive waves that lasted some seven hours [s2]. Sirens went off across the country and in West Bank settlements, and interceptor trails were visible over Tel Aviv and Jerusalem [s1]. The Israeli military said it was operating to intercept the threat and reported no direct impacts from missiles or debris; early Israeli estimates put the first hours at about 30 missiles [s1][s2]. Magen David Adom, the emergency service, said 108 people had been treated for light injuries by 8 a.m., 67 of them needing hospital treatment, and that none of the injuries was directly caused by a missile or its debris [s1].

Across the Gulf the same night, the picture was worse. Saudi Arabia said its defences intercepted ballistic missiles aimed at the Al-Kharj area, and its civil defence said debris from the interception of two of them killed 12 people and wounded 13 in southern Riyadh [s3][s4][s6]. In Dubai, debris from an interception fell on a building in Nad Al Sheba and killed an Indian national and injured 12 people [s3]. Kuwait said three Egyptian nationals were killed by falling debris, and Jordan said it destroyed seven missiles aimed at the kingdom [s3][s4]. Qatar and Bahrain reported intercepting hostile air attacks, and Oman reported falling fragments [s5].

That is the shape of modern air defence in one night: the interceptors worked, and people still died, because an interception is not a cancellation. It is an explosion in the sky, and what comes down has to land somewhere.

## The chain, link by link

A missile defence system is usually described by its interceptor, but the interceptor is the last link of five, and the earlier ones decide whether it is worth launching at all.

The first is detection. A ground radar sweeps the sky and picks up a return; for a ballistic missile, the launch may also be picked up by space-based sensors, which pass a warning before the radar has the track. Israel's upper tier uses the Green Pine radar, a 3-D phased array about 12 metres long, thought to detect at 500 kilometres [s8]. Iron Dome's EL/M-2084 is an S-band AESA radar with a target capacity quoted at up to 1,100 for air surveillance, and it also serves David's Sling [s7][s10].

The second is tracking and classification, which is where the hard problems live. A rocket, a cruise missile, a drone and a ballistic re-entry vehicle arrive on very different paths at very different speeds, and the interceptor that suits one is useless against another. A ballistic warhead comes in at several times the speed of sound and manoeuvres; a mortar shell barely clears the ground.

The third is the decision to engage, and this is the step the public rarely sees. Iron Dome's battle management compares the predicted impact point of each rocket with the areas it is defending and can decline to fire at one that will fall in open ground, which is how a battery with 20 interceptors survives a long barrage [s7]. That decision is also why "no interceptor" and "not intercepted" are different things.

The fourth is launch and guidance: a command datalink steers the interceptor through midcourse, and in the last seconds the interceptor's own seeker takes over. Tamir uses an active radar seeker and a blast-fragmentation warhead; Arrow 3, David's Sling's Stunner and the American THAAD use hit-to-kill vehicles that destroy by collision, with no warhead at all [s7][s9][s10].

The fifth is the intercept, and there is no sixth. Nothing in the chain can be sure of the result until the geometry closes, which is why operators speak of attempts rather than kills.

## Why the siren is a separate system

The siren is not part of the weapon. It shares the radar picture, but its job is to move people, not to destroy anything, and that changes its design completely.

An interceptor is aimed at a point in space. An alert is aimed at an area on the ground, because a siren cannot address one person: it warns a street, a neighbourhood, a city. So the alert is drawn wide, on the assumption that warning too many people is better than warning too few, and the decision to sound it is made earlier and with less certainty than the decision to fire.

That is what happened overnight: at least 15 messages telling the public to take shelter, and sirens across the country [s2]. The cost of a wide alert is visible in the casualty figures. Most of the injured in Israel were hurt running to shelters in the dark, not by the missiles, which is a known pattern in every alert system ever built [s1].

The two systems also fail differently. A failed intercept is a warhead that lands. A failed alert is a crowd in a stairwell, or a false alarm that teaches people to ignore the next one.

## Four tiers, four different problems

No single interceptor can cover the whole envelope, because the physics does not allow it. A small, fast interceptor can turn tightly enough to hit a rocket at 10 kilometres but cannot reach a warhead in space; a large exoatmospheric interceptor can reach space but is too slow to react to something fired from a few kilometres away. So the defences are stacked.

| System | What it meets | Envelope | How it kills |
| --- | --- | --- | --- |
| Iron Dome | Rockets, artillery, drones | About 70 km, up to about 10 km altitude [s7] | Blast-fragmentation, with a command datalink and radar seeker [s7] |
| David's Sling | Cruise missiles and short-range ballistic missiles | 40 to 300 km, up to 15 km altitude [s10] | Hit-to-kill Stunner, about $1 million a round [s10] |
| Arrow 2 | Short and medium-range ballistic missiles | Upper atmosphere; radar detection at about 500 km [s8] | Blast-fragmentation with a focused warhead, up to 14 intercepts at once [s8] |
| Arrow 3 | Medium and long-range ballistic missiles | Space, with a flyout of up to 2,400 km [s9] | Hit-to-kill vehicle [s9] |
| THAAD (US) | Short and medium-range ballistic missiles, terminal phase | Inside or outside the atmosphere [s11] | Hit-to-kill, guided by the AN/TPY-2 X-band radar [s11] |

The layering is why a country can be defended at all, and why a single number for "the interception rate" means little. A rocket stopped by Iron Dome, a cruise missile stopped by David's Sling and a warhead stopped by Arrow 3 are three different achievements with three different costs.

## What the cost buys

The arithmetic is uncomfortable. A Tamir interceptor costs roughly $40,000 to $50,000 [s7]. A Stunner costs about $1 million [s10]. The upper-tier interceptors are larger and more expensive again. The rockets and drones they are fired at often cost a few hundred to a few thousand dollars.

That asymmetry is the reason Iron Dome was built to be selective, and the reason a long campaign is a contest of inventories as much as of technology: the defending side must decide, for each track, whether the thing coming down is worth an interceptor. Against a ballistic missile there is no cheaper option, which is why ballistic defence is the most expensive kind of defence there is, and why the Gulf states' interceptors are a strategic resource rather than a tactical one.

## What is certain and what is not

- **Certain:** the interceptors are real, their published envelopes are known, and they are arranged in tiers because each covers a different part of the flight [s7][s8][s9][s10][s11].
- **Certain:** the alert system is separate from the weapon system, and its purpose is to move people out of the way [s2].
- **Reported:** that most of the missiles aimed at Israel were intercepted, and the casualty figures, which come from the Israeli military, Magen David Adom, and the Saudi and Kuwaiti authorities [s1][s2][s3][s4].
- **Unknown:** the total number of missiles fired and interceptors used, and how much of the damage came from warheads rather than from the debris of successful intercepts.`,
  },
  ar: {
    title: "كيف يعمل الدفاع الجوي: الرادار والصفارة والصاروخ المعترض",
    dek: "نظام الدفاع الصاروخي سلسلة من خمس حلقات، والصفارة ليست واحدة منها. أطلقت إيران موجات صواريخ على إسرائيل وعبر الخليج في 2 يناير؛ وقالت إسرائيل إن معظمها اعتُرض، وجاء قدر كبير من الجرحى والقتلى ذلك اليوم من الصواريخ المعترضة نفسها وهي تتساقط حطامًا.",
    short: [
      "**المؤكد:** أطلقت إيران موجات صاروخية متتالية على إسرائيل من نحو الساعة 01:20 بالتوقيت المحلي، وقال الجيش الإسرائيلي إن معظمها اعتُرض، ولم تُرصد إصابات مباشرة [s1][s2].",
      "**المؤكد:** الإنذار والصاروخ المعترض نظامان مختلفان. أرسلت قيادة الجبهة الداخلية الإسرائيلية 15 رسالة على الأقل للاحتماء ليلًا، ومعظم المصابين أُصيبوا وهم يهرعون إلى الملاجئ لا بالصواريخ [s2][s6].",
      "**المؤكد:** حطام الاعتراض قاتل. شظايا متساقطة قتلت 12 شخصًا في الرياض وواحدًا في دبي وثلاثة مصريين في الكويت [s3][s4].",
      "**المؤكد:** الدفاع متعدد الطبقات لأن لكل صاروخ معترض مدى: صاروخ تمير في القبة الحديدية يصل نحو 70 كم، وسهم 3 يعمل في الفضاء، ولكل طبقة كلفة مختلفة بمراتب [s7][s8][s9]."
    ],
    known: [
      "السلسلة هي الكشف والتتبع وقرار الاشتباك والإطلاق والتوجيه ثم الاعتراض نفسه [s7].",
      "القبة الحديدية مصممة لتتجاهل الصواريخ التي ستسقط في أرض خالية، فعدم الاعتراض ليس فشلًا بالضرورة [s7].",
      "سهم 2 يعترض في الغلاف الجوي الأعلى ويستطيع محاولة 14 اعتراضًا في وقت واحد، ويُعتقد أن رادار «غرين باين» الخاص به يكشف على 500 كم [s8].",
      "سهم 3 يشتبك في الفضاء برأس اصطدامي، وديفيد سلينغ يملأ الطبقة الوسطى من 40 إلى 300 كم [s9][s10]."
    ],
    unknown: [
      "كم صاروخًا أطلقت إيران في المجموع، وكم صاروخًا معترضًا أُطلق.",
      "أي نسبة من الأضرار جاءت من الرؤوس الحربية وأي نسبة من حطام الاعتراضات."
    ],
    body: `بدأت الصواريخ تصل إلى إسرائيل نحو الساعة 01:20 بالتوقيت المحلي، في موجات متتالية استمرت نحو سبع ساعات [s2]. وانطلقت صفارات الإنذار في أنحاء البلاد وفي مستوطنات الضفة الغربية، وظهرت آثار الصواريخ المعترضة فوق تل أبيب والقدس [s1]. وقال الجيش الإسرائيلي إنه يعمل على اعتراض التهديد ولم يرصد إصابات مباشرة من الصواريخ أو الحطام؛ وتشير تقديرات إسرائيلية مبكرة إلى نحو 30 صاروخًا في الساعات الأولى [s1][s2]. وقالت نجمة داود الحمراء، خدمة الطوارئ، إن 108 أشخاص عولجوا من إصابات طفيفة حتى الثامنة صباحًا، 67 منهم احتاجوا إلى مستشفى، وإن أيا من الإصابات لم يكن بسبب صاروخ أو حطامه مباشرة [s1].

وفي الخليج كانت الصورة أسوأ في الليلة نفسها. قالت السعودية إن دفاعاتها اعترضت صواريخ باليستية متجهة إلى منطقة الخرج، وقال الدفاع المدني إن حطام اعتراض صاروخين منها قتل 12 شخصًا وأصاب 13 في جنوب الرياض [s3][s4][s6]. وفي دبي سقط حطام اعتراض على مبنى في ند الشبا فقتل مواطنًا هنديًا وأصاب 12 شخصًا [s3]. وقالت الكويت إن ثلاثة مصريين قُتلوا بشظايا متساقطة، وقالت الأردن إنها دمّرت سبعة صواريخ متجهة إليها [s3][s4]. وأعلنت قطر والبحرين اعتراض هجمات جوية معادية، وأبلغت عُمان عن سقوط شظايا [s5].

هذا هو شكل الدفاع الجوي الحديث في ليلة واحدة: الصواريخ المعترضة أدّت عملها، ومع ذلك مات الناس، لأن الاعتراض ليس إلغاءً. إنه انفجار في السماء، وما يسقط منها لا بد أن يهبط في مكان.

## السلسلة، حلقة حلقة

يُعرَّف نظام الدفاع الصاروخي عادةً بصاروخه المعترض، لكن المعترض هو الحلقة الأخيرة من خمس، والحلقات السابقة هي التي تحدد هل يستحق الإطلاق أصلًا.

الأولى هي الكشف. يمسح رادار أرضي السماء ويلتقط صدى؛ وفي حالة الصاروخ الباليستي قد تلتقط الإطلاق مستشعرات في الفضاء فتمرّر إنذارًا قبل أن يلتقط الرادار الأثر. وتستخدم إسرائيل في طبقتها العليا رادار «غرين باين»، وهو مصفوفة طورية ثلاثية الأبعاد بطول نحو 12 مترًا، ويُعتقد أنه يكشف على مسافة 500 كيلومتر [s8]. ورادار EL/M-2084 في القبة الحديدية مصفوفة إلكترونية نشطة في النطاق S، ويُذكر أن سعته تصل إلى 1,100 هدف للمراقبة الجوية، وهو نفسه يخدم منظومة ديفيد سلينغ [s7][s10].

والثانية هي التتبع والتصنيف، وهنا تكمن المشكلات الصعبة. فالصاروخ والقذيفة الجوّالة والطائرة المسيّرة والرأس الباليستي العائد تصل في مسارات مختلفة جدًا وبسرعات مختلفة جدًا، والمعترض الذي يناسب أحدها لا يصلح لآخر. فالرأس الباليستي يأتي بسرعة عدة أضعاف سرعة الصوت ويجري مناورات، أما قذيفة الهاون فتكاد لا تغادر الأرض.

والثالثة هي قرار الاشتباك، وهي الخطوة التي يقلّ أن يراها الجمهور. فإدارة المعركة في القبة الحديدية تقارن نقطة السقوط المتوقعة لكل صاروخ بالمناطق التي تدافع عنها، ويمكنها أن تمتنع عن إطلاق النار على صاروخ سيسقط في أرض خالية، وبهذا تصمد بطارية فيها 20 معترضًا أمام قصف طويل [s7]. ولهذا أيضًا فإن «عدم إطلاق معترض» و«عدم الاعتراض» أمران مختلفان.

والرابعة هي الإطلاق والتوجيه: يوجّه رابط بيانات قيادي المعترض في منتصف الطريق، وفي الثواني الأخيرة يتولى باحث المعترض نفسه المهمة. ويستخدم تمير باحثًا راداريًا نشطًا ورأسًا انشطاريًا، أما سهم 3 وستَنر في ديفيد سلينغ وثاد الأميركي فتستخدم أجسامًا تصادمية تدمّر بالارتطام من دون رأس حربي [s7][s9][s10].

والخامسة هي الاعتراض، ولا سادسة بعده. ولا شيء في السلسلة يستطيع الجزم بالنتيجة قبل أن تكتمل الهندسة، ولهذا يتحدث المشغّلون عن محاولات لا عن إصابات مؤكدة.

## لماذا الصفارة نظام منفصل؟

الصفارة ليست جزءًا من السلاح. إنها تتشارك صورة الرادار نفسها، لكن عملها تحريك الناس لا تدمير شيء، وهذا يغيّر تصميمها كليًا.

الصاروخ المعترض يُوجَّه إلى نقطة في الفضاء. أما الإنذار فيُوجَّه إلى مساحة على الأرض، لأن الصفارة لا تخاطب شخصًا واحدًا: إنها تنذر شارعًا وحيًا ومدينة. ولهذا يُرسم نطاق الإنذار واسعًا، على قاعدة أن إنذار عدد أكبر أفضل من إنذار عدد أقل، ويُتخذ قرار إطلاقه أبكر وبقدر أقل من اليقين من قرار الإطلاق الناري.

وهذا ما جرى ليلًا: 15 رسالة على الأقل تدعو الجمهور إلى الاحتماء، وصفارات في أنحاء البلاد [s2]. وكلفة الإنذار الواسع ظاهرة في أرقام الإصابات. فمعظم المصابين في إسرائيل أُصيبوا وهم يهرعون إلى الملاجئ في الظلام، لا بالصواريخ، وهو نمط معروف في كل نظام إنذار صُنع [s1].

والنظامان يفشلان بطريقتين مختلفتين أيضًا. فشل الاعتراض رأس حربي يهبط. وفشل الإنذار حشد في بئر سلّم، أو إنذار كاذب يعلّم الناس تجاهل الذي بعده.

## أربع طبقات، أربع مشكلات

لا يستطيع معترض واحد تغطية المظروف كله، لأن الفيزياء لا تسمح. فالمعترض الصغير السريع يستطيع أن يستدير بحدة تكفي لإصابة صاروخ على ارتفاع 10 كيلومترات، لكنه لا يصل إلى رأس حربي في الفضاء؛ والمعترض الكبير الخارجي يصل إلى الفضاء لكنه أبطأ من أن يتفاعل مع شيء أُطلق من كيلومترات قليلة. ولهذا تُرتَّب الدفاعات طبقات.

| المنظومة | ما تواجهه | المدى | كيف تدمّر |
| --- | --- | --- | --- |
| القبة الحديدية | صواريخ وقذائف وطائرات مسيّرة | نحو 70 كم، وارتفاع نحو 10 كم [s7] | رأس انشطاري، مع رابط بيانات قيادي وباحث راداري [s7] |
| ديفيد سلينغ | صواريخ جوّالة وباليستية قصيرة المدى | 40 إلى 300 كم، وارتفاع حتى 15 كم [s10] | ستَنر اصطدامي، بنحو مليون دولار للصاروخ [s10] |
| سهم 2 | باليستية قصيرة ومتوسطة المدى | الغلاف الجوي الأعلى؛ كشف راداري على نحو 500 كم [s8] | رأس انشطاري موجّه، وحتى 14 اعتراضًا في وقت واحد [s8] |
| سهم 3 | باليستية متوسطة وبعيدة المدى | الفضاء، بمدى طيران يصل إلى 2,400 كم [s9] | جسم اصطدامي [s9] |
| ثاد (أميركية) | باليستية قصيرة ومتوسطة، المرحلة النهائية | داخل الغلاف الجوي أو خارجه [s11] | اصطدامي، يوجّهه رادار AN/TPY-2 [s11] |

هذا الترتيب هو ما يجعل الدفاع عن بلد ممكنًا، وهو أيضًا ما يجعل رقمًا واحدًا لـ«نسبة الاعتراض» قليل المعنى. فصاروخ توقفه القبة الحديدية وصاروخ جوّال يوقفه ديفيد سلينغ ورأس حربي يوقفه سهم 3 ثلاثة إنجازات مختلفة بثلاث كلف مختلفة.

## ماذا تشتري الكلفة؟

الحساب غير مريح. يكلّف صاروخ تمير المعترض نحو 40 إلى 50 ألف دولار [s7]. ويكلّف ستَنر نحو مليون دولار [s10]. أما معترضات الطبقة العليا فأكبر وأغلى. والصواريخ والطائرات المسيّرة التي تُطلق عليها تكلّف غالبًا مئات إلى آلاف قليلة من الدولارات.

هذا التفاوت هو سبب تصميم القبة الحديدية لتكون انتقائية، وسبب أن الحملة الطويلة صراع مخزونات لا تقنية فقط: على الجانب المدافع أن يقرر، لكل أثر، هل يستحق ما يسقط معترضًا. أما أمام صاروخ باليستي فلا خيار أرخص، ولهذا كان الدفاع الباليستي أغلى أنواع الدفاع، ولهذا كانت معترضات دول الخليج موردًا استراتيجيًا لا تكتيكيًا.

## المؤكد وغير المؤكد

- **المؤكد:** المعترضات حقيقية، ومظروفاتها المعلنة معروفة، وهي مرتبة طبقات لأن كل واحدة تغطي جزءًا مختلفًا من الرحلة [s7][s8][s9][s10][s11].
- **المؤكد:** نظام الإنذار منفصل عن نظام السلاح، وغرضه إبعاد الناس عن الخطر [s2].
- **منقول:** أن معظم الصواريخ المتجهة إلى إسرائيل اعتُرضت، وأرقام الضحايا، وهي من الجيش الإسرائيلي ونجمة داود الحمراء والسلطات السعودية والكويتية [s1][s2][s3][s4].
- **المجهول:** العدد الكلي للصواريخ التي أُطلقت والمعترضات التي استُخدمت، ومقدار الضرر الذي جاء من الرؤوس الحربية مقابل حطام اعتراضات ناجحة.`,
  },
  sources: {
    s1: ["press", "The Straits Times with AFP (2 January 2027). Israeli military says Iran fires new missiles at Israel: sirens nationwide, Magen David Adom's 108 light injuries and 67 hospital treatments, no direct impacts reported.", "https://www.straitstimes.com/world/middle-east/israeli-military-says-iran-fires-new-missiles-at-israel"],
    s2: ["ref", "GlobalSecurity.org (2 January 2027). Iran War 2026, Day 309 Update: first launches about 0120 local time, waves over seven hours, about 30 missiles in the first hours, at least 15 Home Front Command shelter messages, most missiles intercepted.", "https://www.globalsecurity.org/military/ops/iran-war-oprep.htm"],
    s3: ["press", "Gulf News (2 January 2027). Iran attacks Gulf states, Jordan and Israel in retaliation: Saudi interceptions at Al-Kharj, Kuwait sirens and three Egyptians killed by debris, Dubai interception debris, Jordan's seven missiles.", "https://gulfnews.com/world/gulf/iran-attacks-gulf-states-and-israel-as-jordan-shoots-down-seven-missiles-1.500802968"],
    s4: ["press", "William Gallo and Shannon Renfroe, Stars and Stripes (2 January 2027). Iran strikes across Middle East, damaging US embassies as war reignites: 12 killed by debris in Riyadh, one killed in Dubai, three Egyptians in Kuwait, Jordan's seven intercepts.", "https://www.stripes.com/theaters/middle_east/2027-01-02/iran-retaliation-strikes-us-forces-23925253.html"],
    s5: ["press", "Al Jazeera (2 January 2027). Alerts issued as Iran attacks Gulf nations in response to US-Israel strikes.", "https://www.aljazeera.com/news/2027/1/2/alerts-issued-as-iran-attacks-gulf-nations-in-response-to-us-israel-strikes"],
    s6: ["press", "ABC News (2 January 2027). Iran live updates: 12 killed in Iranian attacks on Saudi Arabia, government says.", "https://abcnews.com/International/live-updates/iran-live-updates-bulk-carrier-hit-projectile-strait/?id=139085063"],
    s7: ["study", "Missile Defense Project, Center for Strategic and International Studies. Iron Dome (Israel): EL/M-2084 radar, up to 1,100 targets, 70 km engagement, Tamir interceptor and seeker, discrimination of rockets that will fall in open ground, $40,000-50,000 a round.", "https://missilethreat.csis.org/defsys/iron-dome/"],
    s8: ["study", "Missile Defense Project, Center for Strategic and International Studies. Arrow 2 (Israel): Green Pine radar with 500 km detection, upper-atmosphere intercept, focused blast-fragmentation warhead, up to 14 simultaneous intercepts.", "https://missilethreat.csis.org/defsys/arrow-2/"],
    s9: ["study", "Missile Defense Project, Center for Strategic and International Studies. Arrow 3 (Israel): exoatmospheric hit-to-kill interceptor, flyout of up to 2,400 km, fielded 2017.", "https://missilethreat.csis.org/defsys/arrow-3/"],
    s10: ["study", "Missile Defense Project, Center for Strategic and International Studies. David's Sling (Israel): Stunner interceptor, 40-300 km, up to 15 km altitude, hit-to-kill, about $1 million a round, ELM-2084 radar.", "https://missilethreat.csis.org/defsys/davids-sling/"],
    s11: ["study", "Missile Defense Project, Center for Strategic and International Studies. Systems archive: THAAD intercepts in the terminal phase inside or outside the atmosphere, with the AN/TPY-2 X-band radar and a hit-to-kill interceptor.", "https://missilethreat.csis.org/system/"]
  }
};
