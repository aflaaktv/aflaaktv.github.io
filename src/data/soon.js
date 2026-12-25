// What a visitor reads when the sources page of a brand-new film is opened a minute before it is online. The page then opens by itself.
const W = `en|This page opens in a few minutes. It will load by itself.
ar|تُفتح هذه الصفحة خلال دقائق، وستظهر وحدها.
es|Esta página se abre en unos minutos. Se cargará sola.
pt|Esta página abre em alguns minutos. Ela carrega sozinha.
fr|Cette page ouvre dans quelques minutes. Elle se chargera toute seule.
de|Diese Seite öffnet in wenigen Minuten. Sie lädt von selbst.
it|Questa pagina apre tra pochi minuti. Si caricherà da sola.
nl|Deze pagina opent over een paar minuten. Ze laadt vanzelf.
ca|Aquesta pàgina s’obre d’aquí a uns minuts. Es carregarà sola.
ru|Страница откроется через несколько минут. Она загрузится сама.
uk|Сторінка відкриється за кілька хвилин. Вона завантажиться сама.
bg|Страницата ще се отвори след няколко минути. Ще се зареди сама.
sr|Страница се отвара за неколико минута. Учитаће се сама.
hr|Stranica se otvara za nekoliko minuta. Učitat će se sama.
sl|Stran se odpre čez nekaj minut. Naložila se bo sama.
sk|Stránka sa otvorí o niekoľko minút. Načíta sa sama.
cs|Stránka se otevře za pár minut. Načte se sama.
pl|Ta strona otworzy się za kilka minut. Załaduje się sama.
hu|Az oldal néhány percen belül megnyílik. Magától betöltődik.
ro|Pagina se deschide în câteva minute. Se va încărca singură.
sq|Kjo faqe hapet pas pak minutash. Do të ngarkohet vetë.
el|Η σελίδα ανοίγει σε λίγα λεπτά. Θα φορτώσει μόνη της.
tr|Bu sayfa birkaç dakika içinde açılacak. Kendiliğinden yüklenecek.
uz|Bu sahifa bir necha daqiqada ochiladi. U oʻzi yuklanadi.
ka|გვერდი რამდენიმე წუთში გაიხსნება. ის თავისით ჩაიტვირთება.
he|הדף ייפתח בעוד כמה דקות. הוא ייטען מעצמו.
fa|این صفحه تا چند دقیقهٔ دیگر باز می‌شود و خودش بارگذاری خواهد شد.
hi|यह पेज कुछ ही मिनटों में खुलेगा। यह अपने आप लोड हो जाएगा।
th|หน้านี้จะเปิดในอีกไม่กี่นาที และจะโหลดขึ้นมาเอง
vi|Trang này sẽ mở sau vài phút và tự tải lên.
id|Halaman ini akan terbuka dalam beberapa menit dan dimuat dengan sendirinya.
ms|Halaman ini akan dibuka dalam beberapa minit dan dimuatkan dengan sendirinya.
fil|Magbubukas ang pahinang ito sa loob ng ilang minuto. Kusa itong maglo-load.
zh-Hans|此页面几分钟后开放，届时会自动加载。
zh-Hant|此頁面幾分鐘後開放，屆時會自動載入。
ja|このページは数分後に公開されます。自動的に表示されます。
ko|이 페이지는 몇 분 뒤에 열리며 자동으로 표시됩니다.
sv|Sidan öppnas om några minuter. Den laddas av sig själv.
no|Siden åpner om noen få minutter. Den lastes av seg selv.
da|Siden åbner om få minutter. Den indlæses af sig selv.
fi|Sivu avautuu muutaman minuutin kuluttua. Se latautuu itsestään.
is|Síðan opnast eftir nokkrar mínútur. Hún hleðst sjálf.
et|Leht avaneb mõne minuti pärast. See laadib end ise.
lt|Puslapis atsidarys po kelių minučių. Jis įsikels pats.`;
export const soon = Object.fromEntries(W.split('\n').map((l) => l.split('|')));
