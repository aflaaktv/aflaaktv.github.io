export default {
  slug: 'langlands-lean-claim', date: '2027-01-01', event: '2026-12-31', rank: 6, topic: 'sci', cat: ['discoveries', 'engineering'], state: 'unverified', year: 2026, place: null,
  pic: 'mathboard', figs: [], films: [],
  en: {
    title: 'An anonymous account claims a Lean proof of Langlands reciprocity. Six of eight computer checks have passed',
    dek: 'A repository of 18.16 million lines of Lean code, posted on 29 December, claims much of the Langlands program for GL(n) over number fields. An MIT mathematician has checked that the proofs match the author\'s statements, not yet that the statements mean what their names suggest.',
    body: `On 29 December an anonymous GitHub account, constantterm, made public a repository of Lean code that claims proofs of much of the Langlands program for the general linear group over number fields. At the commit Andrew Sutherland checked, the repository holds 129,496 Lean files and 18,164,373 lines. The author published no accompanying paper; the README is a few lines, signed "anonymous" [suth] [fork].

Sutherland, a mathematician at MIT, built the library on an isolated machine with its network cut, exported the proofs, and checked the export on a second machine that never received the sources. His page, last updated on 31 December at 23:42 UTC, records 6 of 8 checks passed and 2 that gave no verdict because the export was too large for one of the tools. Nothing was rejected [suth].

What those checks establish is narrower than the headlines. They show that the proofs match the 3,858 statements in the author's challenge file, 29 of them headline results, with the same axioms. They do not show that the statements mean what their names suggest: the challenge defines everything it uses in 37,779 lines, and a single definition that quietly narrows a conjecture would leave a valid proof of a weaker theorem. That reading of the definitions is the review still to be done, by people rather than kernels [suth] [fork].

The claims, as Michael Rubinstein of Waterloo summarises them, are local Langlands for GL(n); reciprocity in both directions and functoriality for products of restrictions of scalars; automorphy of motives, Hasse-Weil and weight-monodromy; and the analytic conjectures that come with them, including the generalized Riemann hypothesis, Ramanujan at every place, Selberg's eigenvalue conjecture and Sato-Tate [rubin].

Who wrote it, and with what help, is unknown. The README says only "anonymous", and Lean checks a proof whoever or whatever produced it. Rubinstein's overview of the repository and a 279-page paper on the structure of the proofs were written by AI models, Claude Opus 5.6, Codex Astra 6.3 and Gemini Neon, at his request; that describes the documentation, not how the proofs themselves were made. ForkLog notes earlier December claims of AI-assisted proofs, by Levent Alpoge and colleagues and in OpenAI preprints, and reports no established link to this repository [rubin] [fork].

Two things are worth keeping apart. If the definitions survive review, this would be a result that mathematicians expected to wait far longer for; Hector Pasten of the Pontifical Catholic University of Chile told Scientific American as much. And nothing here breaks encryption or settles a conjecture by press release: the Riemann hypothesis is among the claims, and a claim is what it stays until mathematicians have read the definitions and the papers that go with them [fork].`,
    known: ['The repository is public, anonymous, and holds 18,164,373 lines of Lean at the checked commit', 'Sutherland reports 6 of 8 checks passed and 2 without a verdict, and nothing rejected', 'The checks cover 3,858 statements, 29 of them headline results'],
    unknown: ['Whether the 37,779 lines of definitions capture the conjectures in full', 'Who wrote the proofs, and whether AI was used to produce them'],
  },
  ar: {
    title: 'حساب مجهول يدّعي برهانًا بتقنية Lean على تقابل لانغلاندز، وستة من ثمانية فحوص حاسوبية نجحت',
    dek: 'مستودع فيه 18.16 مليون سطر من شيفرة Lean، نُشر في 29 ديسمبر، يدّعي إثبات جزء كبير من برنامج لانغلاندز للزمر الخطية العامة فوق حقول الأعداد. تحقّق عالم رياضيات في MIT من مطابقة البراهين لعبارات المؤلف، لا من أن العبارات تعني ما توحي به أسماؤها.',
    body: `في 29 ديسمبر نشر حساب مجهول على GitHub باسم constantterm مستودعًا من شيفرة Lean يدّعي فيه براهين على جزء كبير من برنامج لانغلاندز للزمر الخطية العامة فوق حقول الأعداد. وفي الإصدار الذي فحصه أندرو ساذرلاند، يضم المستودع 129,496 ملف Lean و18,164,373 سطرًا. ولم ينشر المؤلف ورقة علمية مصاحبة؛ وملف التعريف بضعة أسطر موقّعة بكلمة «مجهول» [suth] [fork].

بنى ساذرلاند، وهو عالم رياضيات في معهد ماساتشوستس للتكنولوجيا، المكتبة على جهاز معزول مقطوع عن الشبكة، ثم صدّر البراهين وفحص التصدير على جهاز ثانٍ لم تصل إليه مصادر المكتبة. وتُسجّل صفحته، المحدَّثة في 31 ديسمبر عند 23:42 بتوقيت UTC، نجاح 6 من 8 فحوص، وفحصين بلا حكم لأن التصدير كان أكبر من أن تعالجه إحدى الأدوات. ولم يُرفض أي برهان [suth].

وما تثبته هذه الفحوص أضيق مما تقوله العناوين. فهي تُظهر أن البراهين تطابق 3,858 عبارة في ملف التحدي الذي وضعه المؤلف، منها 29 نتيجة رئيسية، وبنفس البديهيات. لكنها لا تُظهر أن العبارات تعني ما توحي به أسماؤها: فملف التحدي يعرّف كل ما يستخدمه في 37,779 سطرًا، وتعريف واحد يضيّق حدسًا بهدوء يُبقي برهانًا صحيحًا لنتيجة أضعف. وقراءة هذه التعريفات هي المراجعة المتبقية، وهي عمل بشر لا عمل برامج التحقق [suth] [fork].

والادعاءات، كما يلخّصها مايكل روبنشتاين من جامعة واترلو، هي: لانغلاندز المحلي للزمر الخطية العامة؛ والتقابل في الاتجاهين، والتشابه الدالي لجداءات قيود الحقول؛ وتلقائية الدوافع وحدس هاسه-فايل ووزن-أحادية؛ والحدسيات التحليلية المرافقة، ومنها فرضية ريمان المعمّمة، وحدس رامانوجان في كل موضع، وحدس سيلبرغ للقيمة الذاتية، وساتو-تيت [rubin].

ومن كتبه، وبأي مساعدة، غير معروف. فملف التعريف يقول «مجهول» فقط، وLean يتحقق من البرهان أيًّا كان من كتبه. أما نظرة روبنشتاين العامة إلى المستودع وورقة من 279 صفحة عن بنية البراهين فقد كتبتها نماذج ذكاء اصطناعي، Claude Opus 5.6 وCodex Astra 6.3 وGemini Neon، بطلبه؛ وهذا يصف التوثيق لا طريقة إنتاج البراهين نفسها. ويشير ForkLog إلى ادعاءات سابقة في ديسمبر ببراهين بمساعدة الذكاء الاصطناعي، للفنت ألبوغه وزملائه وفي مطبوعات OpenAI، وينفي وجود رابط مؤكد بهذا المستودع [rubin] [fork].

ويجب فصل أمرين. فإذا صمدت التعريفات أمام المراجعة، فستكون نتيجة كان علماء الرياضيات يتوقعون انتظارها زمنًا أطول بكثير؛ وقد قال هيكتور باستين من الجامعة البابوية الكاثوليكية في تشيلي ذلك لمجلة Scientific American. ولا شيء هنا يكسر التشفير أو يحسم حدسية ببيان صحفي: ففرضية ريمان بين الادعاءات، وتبقى ادعاءً حتى يقرأ علماء الرياضيات التعريفات والأوراق المرافقة [fork].`,
    known: ['المستودع علني ومجهول المؤلف ويضم 18,164,373 سطرًا من Lean في الإصدار المفحوص', 'يسجّل ساذرلاند نجاح 6 من 8 فحوص وفحصين بلا حكم، دون رفض أي برهان', 'تغطي الفحوص 3,858 عبارة، منها 29 نتيجة رئيسية'],
    unknown: ['هل تعبّر 37,779 سطرًا من التعريفات عن الحدسيات كاملة', 'من كتب البراهين، وهل استُخدم الذكاء الاصطناعي في إنتاجها'],
  },
  sources: {
    suth: ['expert', 'Andrew V. Sutherland, MIT. Verification files for Lean proofs of Langlands reciprocity for GLn (page updated 31 December 2026, 23:42 UTC).', 'https://math.mit.edu/~drew/gln/'],
    rubin: ['expert', 'Michael Rubinstein, University of Waterloo. The Langlands program over number fields: the Lean repository constantterm/gln (31 December 2026).', 'https://math.uwaterloo.ca/~mrubinst/langlands_gln/'],
    fork: ['press', 'ForkLog (30 December 2026). Anonymous GitHub user claims proof of Langlands reciprocity for GL(n).', 'https://forklog.com/en/anonymous-github-user-claims-proof-of-langlands-reciprocity/'],
  },
};
