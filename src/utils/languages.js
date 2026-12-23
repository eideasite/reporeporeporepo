// [code, native label, locale, translationCode (only if different from code)]
const LANGUAGES = [
  // Existing
  ['en', 'English', 'en-GB'], ['si', 'සිංහල', 'si-LK'], ['ta', 'Tamil', 'ta-IN'],
  ['de', 'Deutsch', 'de-DE'], ['ru', 'Русский', 'ru-RU'], ['ja', '日本語', 'ja-JP'],
  ['en-AU', 'English (AU)', 'en-AU', 'en'], ['ms', 'Bahasa Melayu', 'ms-MY'],
  ['hi', 'हिन्दी', 'hi-IN'], ['te', 'తెలుగు', 'te-IN'], ['ml', 'മലയാളം', 'ml-IN'],
  ['uk', 'Українська', 'uk-UA'], ['ar', 'العربية', 'ar'],

  // South Asia
  ['bn', 'বাংলা', 'bn-BD'], ['gu', 'ગુજરાતી', 'gu-IN'], ['kn', 'ಕನ್ನಡ', 'kn-IN'],
  ['mr', 'मराठी', 'mr-IN'], ['pa', 'ਪੰਜਾਬੀ', 'pa-IN'], ['or', 'ଓଡ଼ିଆ', 'or-IN'],
  ['as', 'অসমীয়া', 'as-IN'], ['ur', 'اردو', 'ur-PK'], ['ne', 'नेपाली', 'ne-NP'],
  ['sd', 'سنڌي', 'sd-PK'], ['sa', 'संस्कृतम्', 'sa-IN'], ['dv', 'ދިވެހި', 'dv-MV'],

  // East & Southeast Asia
  ['zh-CN', '简体中文', 'zh-CN'], ['zh-TW', '繁體中文', 'zh-TW'], ['ko', '한국어', 'ko-KR'],
  ['th', 'ไทย', 'th-TH'], ['vi', 'Tiếng Việt', 'vi-VN'], ['id', 'Bahasa Indonesia', 'id-ID'],
  ['fil', 'Filipino', 'fil-PH', 'tl'], ['my', 'မြန်မာ', 'my-MM'], ['km', 'ខ្មែរ', 'km-KH'],
  ['lo', 'ລາວ', 'lo-LA'], ['mn', 'Монгол', 'mn-MN'], ['jv', 'Basa Jawa', 'jv-ID'],
  ['su', 'Basa Sunda', 'su-ID'], ['bo', 'བོད་སྐད་', 'bo-CN'],

  // Europe
  ['fr', 'Français', 'fr-FR'], ['es', 'Español', 'es-ES'], ['pt', 'Português', 'pt-PT'],
  ['pt-BR', 'Português (Brasil)', 'pt-BR', 'pt'], ['it', 'Italiano', 'it-IT'],
  ['nl', 'Nederlands', 'nl-NL'], ['pl', 'Polski', 'pl-PL'], ['ro', 'Română', 'ro-RO'],
  ['el', 'Ελληνικά', 'el-GR'], ['cs', 'Čeština', 'cs-CZ'], ['sk', 'Slovenčina', 'sk-SK'],
  ['hu', 'Magyar', 'hu-HU'], ['sv', 'Svenska', 'sv-SE'], ['no', 'Norsk', 'nb-NO'],
  ['da', 'Dansk', 'da-DK'], ['fi', 'Suomi', 'fi-FI'], ['is', 'Íslenska', 'is-IS'],
  ['et', 'Eesti', 'et-EE'], ['lv', 'Latviešu', 'lv-LV'], ['lt', 'Lietuvių', 'lt-LT'],
  ['bg', 'Български', 'bg-BG'], ['sr', 'Српски', 'sr-RS'], ['hr', 'Hrvatski', 'hr-HR'],
  ['bs', 'Bosanski', 'bs-BA'], ['sl', 'Slovenščina', 'sl-SI'], ['mk', 'Македонски', 'mk-MK'],
  ['sq', 'Shqip', 'sq-AL'], ['be', 'Беларуская', 'be-BY'], ['ga', 'Gaeilge', 'ga-IE'],
  ['cy', 'Cymraeg', 'cy-GB'], ['mt', 'Malti', 'mt-MT'], ['ca', 'Català', 'ca-ES'],
  ['eu', 'Euskara', 'eu-ES'], ['gl', 'Galego', 'gl-ES'], ['lb', 'Lëtzebuergesch', 'lb-LU'],

  // Middle East, Central Asia & Caucasus
  ['he', 'עברית', 'he-IL'], ['fa', 'فارسی', 'fa-IR'], ['ps', 'پښتو', 'ps-AF'],
  ['ku', 'Kurdî', 'ku-TR'], ['tr', 'Türkçe', 'tr-TR'], ['az', 'Azərbaycanca', 'az-AZ'],
  ['kk', 'Қазақ тілі', 'kk-KZ'], ['uz', 'Oʻzbekcha', 'uz-UZ'], ['ky', 'Кыргызча', 'ky-KG'],
  ['tg', 'Тоҷикӣ', 'tg-TJ'], ['tk', 'Türkmençe', 'tk-TM'], ['hy', 'Հայերեն', 'hy-AM'],
  ['ka', 'ქართული', 'ka-GE'], ['ug', 'ئۇيغۇرچە', 'ug-CN'],

  // Africa
  ['sw', 'Kiswahili', 'sw-KE'], ['am', 'አማርኛ', 'am-ET'], ['ti', 'ትግርኛ', 'ti-ER'],
  ['om', 'Afaan Oromoo', 'om-ET'], ['so', 'Soomaali', 'so-SO'], ['ha', 'Hausa', 'ha-NG'],
  ['yo', 'Yorùbá', 'yo-NG'], ['ig', 'Igbo', 'ig-NG'], ['zu', 'isiZulu', 'zu-ZA'],
  ['xh', 'isiXhosa', 'xh-ZA'], ['af', 'Afrikaans', 'af-ZA'], ['st', 'Sesotho', 'st-ZA'],
  ['sn', 'chiShona', 'sn-ZW'], ['rw', 'Ikinyarwanda', 'rw-RW'], ['mg', 'Malagasy', 'mg-MG'],
  ['ny', 'Chichewa', 'ny-MW'],

  // Americas, Pacific & others
  ['ht', 'Kreyòl Ayisyen', 'ht-HT'], ['qu', 'Runasimi', 'qu-PE'], ['gn', 'Avañeʼẽ', 'gn-PY'],
  ['mi', 'Te Reo Māori', 'mi-NZ'], ['sm', 'Gagana Samoa', 'sm-WS'], ['haw', 'ʻŌlelo Hawaiʻi', 'haw-US'],
  ['eo', 'Esperanto', 'eo'], ['la', 'Latina', 'la'], ['yi', 'ייִדיש', 'yi'],

  // Remaining ISO 639-1 languages
  ['aa', 'Afaraf', 'aa'], ['ab', 'Аԥсуа', 'ab'], ['ae', 'Avesta', 'ae'],
  ['ak', 'Akan', 'ak'], ['an', 'Aragonés', 'an'], ['av', 'Авар', 'av'],
  ['ay', 'Aymar aru', 'ay'], ['ba', 'Башҡорт', 'ba'], ['bi', 'Bislama', 'bi'],
  ['bm', 'Bamanankan', 'bm'], ['br', 'Brezhoneg', 'br'], ['ce', 'Нохчийн', 'ce'],
  ['ch', 'Chamoru', 'ch'], ['co', 'Corsu', 'co'], ['cr', 'ᓀᐦᐃᔭᐍᐏᐣ', 'cr'],
  ['cu', 'Словѣньскъ', 'cu'], ['cv', 'Чӑваш', 'cv'], ['dz', 'རྫོང་ཁ', 'dz'],
  ['ee', 'Eʋegbe', 'ee'], ['ff', 'Fulfulde', 'ff'], ['fj', 'Vosa Vakaviti', 'fj'],
  ['fo', 'Føroyskt', 'fo'], ['fy', 'Frysk', 'fy'], ['gd', 'Gàidhlig', 'gd'],
  ['gv', 'Gaelg', 'gv'], ['ho', 'Hiri Motu', 'ho'], ['hz', 'Otjiherero', 'hz'],
  ['ia', 'Interlingua', 'ia'], ['ie', 'Interlingue', 'ie'], ['ii', 'ꆈꌠꉙ', 'ii'],
  ['ik', 'Iñupiaq', 'ik'], ['io', 'Ido', 'io'], ['iu', 'ᐃᓄᒃᑎᑐᑦ', 'iu'],
  ['kg', 'Kikongo', 'kg'], ['ki', 'Gĩkũyũ', 'ki'], ['kj', 'Kuanyama', 'kj'],
  ['kl', 'Kalaallisut', 'kl'], ['kr', 'Kanuri', 'kr'], ['ks', 'کٲشُر', 'ks'],
  ['kv', 'Коми', 'kv'], ['kw', 'Kernewek', 'kw'], ['lg', 'Luganda', 'lg'],
  ['li', 'Limburgs', 'li'], ['ln', 'Lingála', 'ln'], ['lu', 'Tshiluba', 'lu'],
  ['mh', 'Kajin M̧ajeļ', 'mh'], ['na', 'Dorerin Naoero', 'na'], ['nd', 'isiNdebele (North)', 'nd'],
  ['ng', 'Oshindonga', 'ng'], ['nn', 'Norsk nynorsk', 'nn'], ['nr', 'isiNdebele (South)', 'nr'],
  ['nv', 'Diné bizaad', 'nv'], ['oc', 'Occitan', 'oc'], ['oj', 'ᐊᓂᔑᓈᐯᒧᐎᓐ', 'oj'],
  ['os', 'Ирон', 'os'], ['pi', 'पालि', 'pi'], ['rm', 'Rumantsch', 'rm'],
  ['rn', 'Ikirundi', 'rn'], ['sc', 'Sardu', 'sc'], ['se', 'Davvisámegiella', 'se'],
  ['sg', 'Sängö', 'sg'], ['ss', 'SiSwati', 'ss'], ['tn', 'Setswana', 'tn'],
  ['to', 'Lea Fakatonga', 'to'], ['ts', 'Xitsonga', 'ts'], ['tt', 'Татар', 'tt'],
  ['tw', 'Twi', 'tw'], ['ty', 'Reo Tahiti', 'ty'], ['ve', 'Tshivenḓa', 've'],
  ['vo', 'Volapük', 'vo'], ['wa', 'Walon', 'wa'], ['wo', 'Wolof', 'wo'],
  ['za', 'Vahcuengh', 'za'],
]

const RTL_CODES = new Set(['ar', 'ur', 'sd', 'dv', 'he', 'fa', 'ps', 'ug', 'yi', 'ks'])

export const APP_LANGUAGES = LANGUAGES.map(([code, label, locale, translationCode = code]) => ({
  code,
  label,
  locale,
  translationCode,
  dir: RTL_CODES.has(code) ? 'rtl' : 'ltr',
}))

export function getAppLanguage(code) {
  return APP_LANGUAGES.find((language) => language.code === code) || APP_LANGUAGES[0]
}

export function getTranslationLanguage(code) {
  return getAppLanguage(code).translationCode
}