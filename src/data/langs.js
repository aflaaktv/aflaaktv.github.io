// Every language of the channel. yt = key in data/youtube_i18n_raw.json; name = how AFLAAK (أفلاك) is written so it sounds the same.
const L = (code, own, yt = code, name = 'AFLAAK', script = 'latin', dir = 'ltr') => ({ code, own, yt, name, script, dir });
export const langs = [
  L('en', 'English'),
  L('ar', 'العربية', 'ar', 'أفلاك', 'arabic', 'rtl'),
  L('es', 'Español'), L('pt', 'Português'), L('fr', 'Français'), L('de', 'Deutsch'), L('it', 'Italiano'), L('nl', 'Nederlands'), L('ca', 'Català'),
  L('ru', 'Русский', 'ru', 'Афлак', 'cyrillic'), L('uk', 'Українська', 'uk', 'Афлак', 'cyrillic'), L('bg', 'Български', 'bg', 'Афлак', 'cyrillic'), L('sr', 'Српски', 'sr', 'Афлак', 'cyrillic'),
  L('hr', 'Hrvatski'), L('sl', 'Slovenščina'), L('sk', 'Slovenčina'), L('cs', 'Čeština'), L('pl', 'Polski'), L('hu', 'Magyar'), L('ro', 'Română'), L('sq', 'Shqip'),
  L('el', 'Ελληνικά', 'el', 'Αφλάκ', 'greek'), L('tr', 'Türkçe'), L('uz', 'Oʻzbekcha'), L('ka', 'ქართული', 'ka', 'აფლაქ', 'georgian'),
  L('he', 'עברית', 'iw', 'אפלאק', 'hebrew', 'rtl'), L('fa', 'فارسی', 'fa', 'افلاک', 'arabic', 'rtl'),
  L('hi', 'हिन्दी', 'hi', 'अफ़्लाक', 'devanagari'), L('th', 'ไทย', 'th', 'อัฟลาค', 'thai'), L('vi', 'Tiếng Việt'), L('id', 'Bahasa Indonesia'), L('ms', 'Bahasa Melayu'), L('fil', 'Filipino'),
  L('zh-Hans', '简体中文', 'zh-CN', '阿弗拉克', 'cjk'), L('zh-Hant', '繁體中文', 'zh-TW', '阿弗拉克', 'cjk'), L('ja', '日本語', 'ja', 'アフラーク', 'cjk'), L('ko', '한국어', 'ko', '아플라크', 'cjk'),
  L('sv', 'Svenska'), L('no', 'Norsk'), L('da', 'Dansk'), L('fi', 'Suomi'), L('is', 'Íslenska'), L('et', 'Eesti'), L('lt', 'Lietuvių'),
];
export const byCode = Object.fromEntries(langs.map((l) => [l.code, l]));
export const site = 'https://aflaak.tv';
export const href = (lang, path = '') => (lang === 'en' ? '/' : `/${lang}/`) + path;
export const channel = 'https://www.youtube.com/@aflaaktv';
export const subscribe = 'https://www.youtube.com/@aflaaktv?sub_confirmation=1';
export const patreon = 'https://www.patreon.com/cw/AFLAAK';
