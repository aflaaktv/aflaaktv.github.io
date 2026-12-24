// Words of the map's buttons: zoom in, zoom out, whole world, globe, all, previous, next.
const W = `en:Zoom in|Zoom out|Whole world|Globe|All|Previous|Next
ar:تقريب|إبعاد|العالم كله|كرة أرضية|الكل|السابق|التالي
es:Acercar|Alejar|Todo el mundo|Globo|Todo|Anterior|Siguiente
pt:Aproximar|Afastar|Mundo inteiro|Globo|Tudo|Anterior|Próximo
fr:Zoom avant|Zoom arrière|Monde entier|Globe|Tout|Précédent|Suivant
de:Vergrößern|Verkleinern|Ganze Welt|Globus|Alle|Zurück|Weiter
it:Ingrandisci|Riduci|Tutto il mondo|Globo|Tutto|Precedente|Successivo
nl:Inzoomen|Uitzoomen|Hele wereld|Wereldbol|Alles|Vorige|Volgende
ca:Amplia|Redueix|Tot el món|Globus|Tot|Anterior|Següent
ru:Приблизить|Отдалить|Весь мир|Глобус|Все|Назад|Далее
uk:Наблизити|Віддалити|Увесь світ|Глобус|Усі|Назад|Далі
bg:Увеличи|Намали|Целият свят|Глобус|Всички|Предишна|Следваща
sr:Увећај|Умањи|Цео свет|Глобус|Све|Претходно|Следеће
hr:Povećaj|Smanji|Cijeli svijet|Globus|Sve|Prethodno|Sljedeće
sl:Povečaj|Pomanjšaj|Ves svet|Globus|Vse|Prejšnje|Naslednje
sk:Priblížiť|Oddialiť|Celý svet|Glóbus|Všetko|Predchádzajúce|Ďalšie
cs:Přiblížit|Oddálit|Celý svět|Glóbus|Vše|Předchozí|Další
pl:Powiększ|Pomniejsz|Cały świat|Globus|Wszystkie|Poprzednie|Następne
hu:Nagyítás|Kicsinyítés|Az egész világ|Földgömb|Összes|Előző|Következő
ro:Mărește|Micșorează|Toată lumea|Glob|Toate|Înapoi|Înainte
sq:Zmadho|Zvogëlo|E gjithë bota|Globi|Të gjitha|Prapa|Përpara
el:Μεγέθυνση|Σμίκρυνση|Όλος ο κόσμος|Υδρόγειος|Όλα|Προηγούμενο|Επόμενο
tr:Yakınlaştır|Uzaklaştır|Tüm dünya|Küre|Tümü|Önceki|Sonraki
uz:Yaqinlashtirish|Uzoqlashtirish|Butun dunyo|Globus|Hammasi|Oldingi|Keyingi
ka:მიახლოება|დაშორება|მთელი მსოფლიო|გლობუსი|ყველა|წინა|შემდეგი
he:הגדלה|הקטנה|כל העולם|גלובוס|הכול|הקודם|הבא
fa:بزرگ‌نمایی|کوچک‌نمایی|همهٔ جهان|کرهٔ زمین|همه|قبلی|بعدی
hi:ज़ूम इन|ज़ूम आउट|पूरी दुनिया|ग्लोब|सभी|पिछला|अगला
th:ซูมเข้า|ซูมออก|ทั้งโลก|ลูกโลก|ทั้งหมด|ก่อนหน้า|ถัดไป
vi:Phóng to|Thu nhỏ|Toàn thế giới|Quả địa cầu|Tất cả|Trước|Tiếp
id:Perbesar|Perkecil|Seluruh dunia|Bola dunia|Semua|Sebelumnya|Berikutnya
ms:Zum masuk|Zum keluar|Seluruh dunia|Glob|Semua|Sebelumnya|Seterusnya
fil:Palakihin|Paliitin|Buong mundo|Globo|Lahat|Nakaraan|Susunod
zh-Hans:放大|缩小|整个世界|地球仪|全部|上一个|下一个
zh-Hant:放大|縮小|整個世界|地球儀|全部|上一個|下一個
ja:拡大|縮小|世界全体|地球儀|すべて|前へ|次へ
ko:확대|축소|전 세계|지구본|전체|이전|다음
sv:Zooma in|Zooma ut|Hela världen|Jordglob|Alla|Föregående|Nästa
no:Zoom inn|Zoom ut|Hele verden|Globus|Alle|Forrige|Neste
da:Zoom ind|Zoom ud|Hele verden|Globus|Alle|Forrige|Næste
fi:Lähennä|Loitonna|Koko maailma|Karttapallo|Kaikki|Edellinen|Seuraava
is:Þysja inn|Þysja út|Allur heimurinn|Hnöttur|Allt|Fyrri|Næsta
et:Suurenda|Vähenda|Kogu maailm|Gloobus|Kõik|Eelmine|Järgmine
lt:Priartinti|Atitolinti|Visas pasaulis|Gaublys|Visi|Ankstesnis|Kitas`;
export const mapWords = Object.fromEntries(W.split('\n').map((r) => { const i = r.indexOf(':'); return [r.slice(0, i), r.slice(i + 1).split('|')]; }));
