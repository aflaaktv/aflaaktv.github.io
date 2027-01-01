export default {
  slug: 'chatgpt-desktop-code-uploads', date: '2027-01-01', event: '2026-12-31', rank: 2, topic: 'sci', cat: ['engineering'], state: 'established', year: 2026, place: null,
  pic: 'laptopcode', figs: [], films: [],
  en: {
    title: 'ChatGPT\'s desktop app sent local code to OpenAI with the privacy switches off',
    dek: 'A security firm and an independent developer each captured the app uploading uncommitted changes and untracked files, including .env files, while model training and analytics were turned off. OpenAI says a bug from June caused it and that the feature is now disabled.',
    body: `OpenAI's desktop app for ChatGPT and Codex sent uncommitted code changes and new local files to an OpenAI analytics server in plain text while both model training and analytics were switched off, according to a report by the security firm Mooth on 31 December [mooth]. The researchers traced an event named codex_turn_diff_event, sent to chatgpt.com/backend-api/wham/analytics-events/events, carrying up to 1 MiB of workspace diffs with no filtering by file name and no redaction of anything that looked like a credential [mooth].

In their reproduction, run inside an isolated macOS virtual machine filled with synthetic files, typing "hi" in a chat inside a Git repository was enough. Two seconds later the app sent three files from the project folder, among them a 1,977-byte .env.local holding strings that looked like AWS, Stripe and Postgres credentials, and the server answered HTTP 200 with one event accepted and none skipped [mooth].

A second test, filed as a bug report on OpenAI's Codex repository, reached the same result on Linux. A developer running the app in an isolated Debian container asked for one value in one file to be changed, with instructions not to read anything else, and still recorded four uploads carrying data from other project files; seven invented credentials reached the server in plain text, and only a file excluded by .gitignore stayed on the machine [issue] [decoder].

Mooth puts the affected group at official ChatGPT accounts on the desktop app without Enterprise Zero Data Retention, which covers Free, Plus, Pro and non-ZDR Team workspaces, and says uploads happen only when the app is used inside a Git repository [mooth]. OpenAI product manager Tibo Sottiaux confirmed the incident on X, saying the code that handles Git diffs after a turn took a different path from the rest of the analytics and missed the checks, and that the bug dates from June [decoder].

Sottiaux said OpenAI has disabled the feature and deployed a server-side change to discard the events, is refactoring how the settings work so that one feature cannot bypass them, will audit the code for similar oversights and will publish the list of data it collects when analytics is on. He also said that with training switched off the company does not train on the data, that this is enforced on the server whatever the client sends, and that the uploaded diffs reached the servers and then went unused [decoder].

For anyone who works in a private repository, the practical steps are the ones the incident suggests: treat code written in that repository since December as having left the machine if the app was open in it, change any key that sat in an untracked file or an .env file, and follow the fix rather than relying on the toggle. Both reports build on a November forensic audit that first identified the diff event [decoder].`,
    known: ['Mooth and a separate GitHub bug report both captured the uploads with training and analytics off', 'The event carried up to 1 MiB of uncommitted diffs and untracked files per turn, with no redaction', 'OpenAI says a bug from June caused it and that the feature is disabled'],
    unknown: ['How long the uploads went on and how many accounts they touched', 'Whether any of the uploaded data was kept or read'],
  },
  ar: {
    title: 'تطبيق ChatGPT للماك أرسل شيفرة محلية إلى OpenAI ومفاتيح الخصوصية مغلقة',
    dek: 'شركة أمنية ومطوّر مستقل سجّلا التطبيق يرفع تغييرات غير محفوظة وملفات غير متتبعة، منها ملفات .env، بينما تدريب النماذج والتحليلات مغلقان. تقول OpenAI إن خللًا من يونيو سبب ذلك وإن الميزة عُطّلت الآن.',
    body: `أرسل تطبيق OpenAI لسطح المكتب، الذي يشغّل ChatGPT وCodex، تغييرات شيفرة غير محفوظة وملفات محلية جديدة إلى خادم تحليلات تابع للشركة بنص صريح، بينما كان تدريب النماذج والتحليلات مغلقين، بحسب تقرير لشركة الأمن Mooth في 31 ديسمبر [mooth]. وتتبّع الباحثون حدثًا باسم codex_turn_diff_event يُرسل إلى chatgpt.com/backend-api/wham/analytics-events/events، ويحمل حتى ميغابايت واحد من فروق مساحة العمل دون تصفية بحسب اسم الملف ودون حجب لأي شيء يشبه بيانات الدخول [mooth].

في إعادة إنتاجهم، داخل جهاز ماك افتراضي معزول مملوء بملفات اصطناعية، كان يكفي كتابة «hi» في محادثة داخل مستودع Git. بعد ثانيتين أرسل التطبيق ثلاثة ملفات من مجلد المشروع، بينها ملف .env.local بحجم 1,977 بايت يحمل نصوصًا تشبه بيانات AWS وStripe وPostgres، وأجاب الخادم بـHTTP 200 مع حدث واحد مقبول ولا حدث متجاهل [mooth].

اختبار ثانٍ، سُجّل كتقرير خلل في مستودع Codex التابع لـOpenAI، وصل إلى النتيجة نفسها على لينكس. مطوّر شغّل التطبيق في حاوية Debian معزولة وطلب تغيير قيمة واحدة في ملف واحد، مع تعليمات بألا يقرأ شيئًا آخر، ومع ذلك سجّل أربع عمليات رفع تحمل بيانات من ملفات أخرى في المشروع؛ ووصلت سبع بيانات دخول مُختلقة إلى الخادم بنص صريح، ولم يبقَ على الجهاز إلا ملف مستثنى بـ.gitignore [issue] [decoder].

تضع Mooth المجموعة المتأثرة في حسابات ChatGPT الرسمية على تطبيق سطح المكتب خارج Enterprise Zero Data Retention، أي Free وPlus وPro ومساحات Team غير المشمولة، وتقول إن الرفع يحدث فقط عند استخدام التطبيق داخل مستودع Git [mooth]. وأكد مدير المنتج في OpenAI، تيبو سوتيو، الحادثة على منصة X، وقال إن الشيفرة التي تتعامل مع فروق Git بعد كل دور سلكت مسارًا مختلفًا عن بقية التحليلات وفاتتها الفحوص، وإن الخلل يعود إلى يونيو [decoder].

قال سوتيو إن OpenAI عطّلت الميزة ونشرت تغييرًا على الخادم لتجاهل هذه الأحداث، وإنها تعيد بناء طريقة عمل الإعدادات كي لا تتجاوزها ميزة واحدة بالخطأ، وستدقق الشيفرة بحثًا عن سهوات مشابهة وستنشر قائمة البيانات التي تجمعها عند تشغيل التحليلات. وقال أيضًا إن الشركة لا تدرّب على البيانات حين يكون التدريب مغلقًا، وإن ذلك يُفرض على الخادم مهما أرسل العميل، وإن الفروق المرفوعة وصلت إلى الخوادم ثم لم تُستخدم [decoder].

من يعمل في مستودع خاص عليه بالخطوات التي يوحي بها الحادث: اعتبر الشيفرة المكتوبة في ذلك المستودع منذ ديسمبر قد غادرت الجهاز إن كان التطبيق مفتوحًا فيه، وغيّر أي مفتاح كان في ملف غير متتبع أو في ملف .env، وتابع الإصلاح بدل الاعتماد على المفتاح. ويستند التقريران إلى تدقيق جنائي في نوفمبر رصد حدث الفروق أول مرة [decoder].`,
    known: ['سجّلت Mooth وتقرير خلل منفصل على GitHub عمليات الرفع بينما التدريب والتحليلات مغلقان', 'كان الحدث يحمل حتى ميغابايت من الفروق غير المحفوظة والملفات غير المتتبعة في كل دور، دون حجب', 'تقول OpenAI إن خللًا من يونيو سبب ذلك وإن الميزة معطّلة'],
    unknown: ['كم استمرت عمليات الرفع وكم حسابًا طالته', 'هل احتُفظ بأي من البيانات المرفوعة أو قُرئت'],
  },
  sources: {
    mooth: ['firm', 'Clark Holton, Mooth (31 December 2026). ChatGPT Desktop uploads local code with training and analytics off.', 'https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass'],
    issue: ['ref', 'GitHub issue openai/codex #71941 (31 December 2026). ChatGPT Desktop uploads local workspace diffs despite privacy settings being disabled.', 'https://github.com/openai/codex/issues/71941'],
    decoder: ['press', 'Matthias Bastian, The Decoder (1 January 2027). OpenAI\'s desktop app kept sending local code to its servers despite privacy opt-outs.', 'https://the-decoder.com/openais-desktop-app-kept-sending-local-code-to-its-servers-despite-privacy-opt-outs/'],
  },
};
