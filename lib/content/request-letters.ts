// A short request a parent can copy and send to their district.
// English is the original. Every other version was machine-translated once by the builder (an AI model) and is checked by
// code (tests/schema/request-letters.test.ts) only for being in the right language (Hmong: by common words, see `check`). No person has checked the translations.
// Placeholder: {district}. Law numbers stay as Western digits in every version so a reader can match them.

export type RequestLetter = {
  /** Label shown in the picker, in English and in the language itself. */
  label: string;
  /** BCP 47 tag, set as lang= so a screen reader uses the right voice. */
  lang: string;
  dir: "ltr" | "rtl";
  /**
   * How code checks the language. "franc": the franc-all identifier must return one of these ISO 639-3 codes.
   * "words": franc-all has no model for this language, so the test checks for common words of the language instead.
   */
  check: { by: "franc"; iso: string[] } | { by: "words"; words: string[] };
  /** Lower-case words that, when found in a CDE language name, mean this letter fits. */
  matches: string[];
  machineTranslated: boolean;
  subject: string;
  body: string;
};

export const REQUEST_LETTERS: RequestLetter[] = [
  {
    label: "English",
    lang: "en",
    dir: "ltr",
    check: { by: "franc", iso: ["eng"] },
    matches: ["english"],
    machineTranslated: false,
    subject: "Request: this year's Annual Notification of Parent Rights in my language and an accessible format",
    body: `Hello,

My child goes to a school in {district}. Please send me this year's Annual Notification of Parent Rights (California Education Code 48980) in my family's language, ____________, and in a format my screen reader can read, such as a tagged PDF or a web page.

California Education Code 48985 and California Code of Regulations, title 5, section 11316 say that when 15 percent or more of a school's students speak one language other than English, notices to parents must also be written in that language.

Thank you.

Name:
My child's school:`,
  },
  {
    label: "Spanish · Español",
    lang: "es",
    dir: "ltr",
    check: { by: "franc", iso: ["spa"] },
    matches: ["spanish"],
    machineTranslated: true,
    subject: "Solicitud: Notificación Anual de los Derechos de los Padres en español y en un formato accesible",
    body: `Hola:

Mi hijo o hija asiste a una escuela de {district}. Por favor, envíenme la Notificación Anual de los Derechos de los Padres de este año (Código de Educación de California, sección 48980) en español y en un formato que mi lector de pantalla pueda leer, como un PDF etiquetado o una página web.

La sección 48985 del Código de Educación de California y la sección 11316 del título 5 del Código de Reglamentos de California dicen que, cuando el 15 por ciento o más de los estudiantes de una escuela hablan un mismo idioma que no es el inglés, los avisos para los padres también deben escribirse en ese idioma.

Gracias.

Nombre:
Escuela de mi hijo o hija:`,
  },
  {
    label: "Vietnamese · Tiếng Việt",
    lang: "vi",
    dir: "ltr",
    check: { by: "franc", iso: ["vie"] },
    matches: ["vietnamese"],
    machineTranslated: true,
    subject: "Yêu cầu: Thông Báo Hằng Năm về Quyền của Phụ Huynh bằng tiếng Việt và ở dạng dễ tiếp cận",
    body: `Xin chào,

Con tôi đang học tại một trường thuộc {district}. Xin vui lòng gửi cho tôi Thông Báo Hằng Năm về Quyền của Phụ Huynh năm nay (Bộ Luật Giáo Dục California, điều 48980) bằng tiếng Việt, ở dạng mà phần mềm đọc màn hình của tôi có thể đọc được, ví dụ như tệp PDF có gắn thẻ hoặc trang web.

Điều 48985 của Bộ Luật Giáo Dục California và điều 11316, tiêu đề 5 của Bộ Quy Định California nói rằng khi từ 15 phần trăm học sinh của một trường trở lên nói cùng một ngôn ngữ khác tiếng Anh, các thông báo gửi phụ huynh cũng phải được viết bằng ngôn ngữ đó.

Xin cảm ơn.

Họ tên:
Trường của con tôi:`,
  },
  {
    label: "Chinese, simplified · 简体中文",
    lang: "zh-Hans",
    dir: "ltr",
    check: { by: "franc", iso: ["cmn"] },
    matches: ["chinese", "mandarin", "cantonese"],
    machineTranslated: true,
    subject: "申请：中文版《家长权利年度通知》及无障碍格式",
    body: `您好：

我的孩子在{district}的一所学校上学。请把今年的《家长权利年度通知》（加州教育法典第48980条）的中文版发给我，并请提供我的屏幕阅读器可以读取的格式，例如带标签的PDF或网页。

加州教育法典第48985条和《加州法规汇编》第5编第11316条规定：当一所学校百分之十五或以上的学生讲同一种英语以外的语言时，发给家长的通知也必须用该语言书写。

谢谢。

姓名：
孩子的学校：`,
  },
  {
    label: "Chinese, traditional · 繁體中文",
    lang: "zh-Hant",
    dir: "ltr",
    check: { by: "franc", iso: ["cmn"] },
    matches: ["chinese", "mandarin", "cantonese"],
    machineTranslated: true,
    subject: "申請：中文版《家長權利年度通知》及無障礙格式",
    body: `您好：

我的孩子在{district}的一所學校上學。請把今年的《家長權利年度通知》（加州教育法典第48980條）的中文版提供給我，並請提供我的螢幕閱讀器可以讀取的格式，例如帶標籤的PDF或網頁。

加州教育法典第48985條和《加州法規彙編》第5編第11316條規定：當一所學校百分之十五或以上的學生講同一種英語以外的語言時，發給家長的通知也必須用該語言書寫。

謝謝。

姓名：
孩子的學校：`,
  },
  {
    label: "Tagalog / Filipino",
    lang: "tl",
    dir: "ltr",
    check: { by: "franc", iso: ["tgl"] },
    matches: ["tagalog", "filipino", "pilipino", "philippine"],
    machineTranslated: true,
    subject: "Kahilingan: Taunang Abiso ng mga Karapatan ng Magulang sa Tagalog at sa format na mababasa ng screen reader",
    body: `Magandang araw po,

Nag-aaral ang aking anak sa isang paaralan sa {district}. Pakipadalhan po ako ng Taunang Abiso ng mga Karapatan ng Magulang para sa taong ito (California Education Code 48980) sa wikang Tagalog, at sa anyong mababasa ng aking screen reader, gaya ng naka-tag na PDF o isang web page.

Sinasabi ng California Education Code 48985 at ng California Code of Regulations, title 5, section 11316 na kapag 15 porsiyento o higit pa ng mga mag-aaral ng isang paaralan ay nagsasalita ng iisang wika na hindi Ingles, ang mga abiso sa mga magulang ay dapat ding isulat sa wikang iyon.

Salamat po.

Pangalan:
Paaralan ng aking anak:`,
  },
  {
    label: "Korean · 한국어",
    lang: "ko",
    dir: "ltr",
    check: { by: "franc", iso: ["kor"] },
    matches: ["korean"],
    machineTranslated: true,
    subject: "요청: 한국어 학부모 권리 연례 통지서 및 접근 가능한 형식",
    body: `안녕하세요.

제 자녀는 {district}에 있는 학교에 다니고 있습니다. 올해의 학부모 권리 연례 통지서(캘리포니아 교육법 제48980조)를 한국어로, 그리고 화면 낭독기로 읽을 수 있는 형식(예: 태그가 있는 PDF 또는 웹페이지)으로 보내 주시기 바랍니다.

캘리포니아 교육법 제48985조와 캘리포니아 규정집 제5편 제11316조에 따르면, 한 학교 학생의 15퍼센트 이상이 영어가 아닌 같은 언어를 사용하는 경우 학부모에게 보내는 통지는 그 언어로도 작성되어야 합니다.

감사합니다.

이름:
자녀의 학교:`,
  },
  {
    label: "Arabic · العربية",
    lang: "ar",
    dir: "rtl",
    check: { by: "franc", iso: ["arb"] },
    matches: ["arabic"],
    machineTranslated: true,
    subject: "طلب: الإشعار السنوي بحقوق الوالدين باللغة العربية وبصيغة ميسّرة",
    body: `مرحبًا،

يدرس طفلي في مدرسة تابعة لـ {district}. أرجو أن ترسلوا إليّ الإشعار السنوي بحقوق الوالدين لهذا العام (قانون التعليم في كاليفورنيا، المادة 48980) باللغة العربية، وبصيغة يستطيع قارئ الشاشة الخاص بي قراءتها، مثل ملف PDF مُعلَّم أو صفحة ويب.

تنص المادة 48985 من قانون التعليم في كاليفورنيا والمادة 11316 من الباب 5 من مدونة لوائح كاليفورنيا على أنه إذا كان 15 بالمئة أو أكثر من طلاب مدرسة ما يتحدثون لغة واحدة غير الإنجليزية، فيجب أن تُكتب الإشعارات الموجهة إلى الوالدين بتلك اللغة أيضًا.

شكرًا لكم.

الاسم:
مدرسة طفلي:`,
  },
  {
    label: "Punjabi · ਪੰਜਾਬੀ",
    lang: "pa",
    dir: "ltr",
    check: { by: "franc", iso: ["pan"] },
    matches: ["punjabi", "panjabi"],
    machineTranslated: true,
    subject: "ਬੇਨਤੀ: ਮਾਪਿਆਂ ਦੇ ਅਧਿਕਾਰਾਂ ਬਾਰੇ ਸਾਲਾਨਾ ਨੋਟਿਸ ਪੰਜਾਬੀ ਵਿੱਚ ਅਤੇ ਪਹੁੰਚਯੋਗ ਰੂਪ ਵਿੱਚ",
    body: `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ਜੀ,

ਮੇਰਾ ਬੱਚਾ {district} ਦੇ ਇੱਕ ਸਕੂਲ ਵਿੱਚ ਪੜ੍ਹਦਾ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਮੈਨੂੰ ਇਸ ਸਾਲ ਦਾ ਮਾਪਿਆਂ ਦੇ ਅਧਿਕਾਰਾਂ ਬਾਰੇ ਸਾਲਾਨਾ ਨੋਟਿਸ (ਕੈਲੀਫੋਰਨੀਆ ਸਿੱਖਿਆ ਕੋਡ ਧਾਰਾ 48980) ਪੰਜਾਬੀ ਵਿੱਚ ਭੇਜੋ, ਅਤੇ ਅਜਿਹੇ ਰੂਪ ਵਿੱਚ ਭੇਜੋ ਜਿਸ ਨੂੰ ਮੇਰਾ ਸਕ੍ਰੀਨ ਰੀਡਰ ਪੜ੍ਹ ਸਕੇ, ਜਿਵੇਂ ਟੈਗ ਕੀਤੀ PDF ਜਾਂ ਵੈੱਬ ਪੇਜ।

ਕੈਲੀਫੋਰਨੀਆ ਸਿੱਖਿਆ ਕੋਡ ਧਾਰਾ 48985 ਅਤੇ ਕੈਲੀਫੋਰਨੀਆ ਨਿਯਮਾਵਲੀ ਟਾਈਟਲ 5 ਧਾਰਾ 11316 ਕਹਿੰਦੇ ਹਨ ਕਿ ਜਦੋਂ ਕਿਸੇ ਸਕੂਲ ਦੇ 15 ਪ੍ਰਤੀਸ਼ਤ ਜਾਂ ਵੱਧ ਵਿਦਿਆਰਥੀ ਅੰਗਰੇਜ਼ੀ ਤੋਂ ਇਲਾਵਾ ਇੱਕੋ ਭਾਸ਼ਾ ਬੋਲਦੇ ਹਨ, ਤਾਂ ਮਾਪਿਆਂ ਨੂੰ ਭੇਜੇ ਜਾਣ ਵਾਲੇ ਨੋਟਿਸ ਉਸ ਭਾਸ਼ਾ ਵਿੱਚ ਵੀ ਲਿਖੇ ਜਾਣੇ ਚਾਹੀਦੇ ਹਨ।

ਧੰਨਵਾਦ।

ਨਾਮ:
ਮੇਰੇ ਬੱਚੇ ਦਾ ਸਕੂਲ:`,
  },
  {
    label: "Russian · Русский",
    lang: "ru",
    dir: "ltr",
    check: { by: "franc", iso: ["rus"] },
    matches: ["russian"],
    machineTranslated: true,
    subject: "Просьба: ежегодное уведомление о правах родителей на русском языке и в доступном формате",
    body: `Здравствуйте!

Мой ребёнок учится в школе округа {district}. Пожалуйста, пришлите мне ежегодное уведомление о правах родителей за этот год (Кодекс об образовании Калифорнии, статья 48980) на русском языке и в формате, который может прочитать моя программа чтения с экрана, например в виде PDF с тегами или веб-страницы.

Статья 48985 Кодекса об образовании Калифорнии и статья 11316 раздела 5 Свода нормативных актов Калифорнии гласят, что если 15 процентов или более учащихся школы говорят на одном языке, отличном от английского, уведомления для родителей также должны быть написаны на этом языке.

Спасибо.

Имя:
Школа моего ребёнка:`,
  },
  {
    label: "Hmong · Hmoob",
    lang: "hmn",
    dir: "ltr",
    check: { by: "words", words: ["kuv", "thiab", "ntawv", "menyuam", "cov", "hais", "yuav", "tsum", "niam", "txiv"] },
    matches: ["hmong"],
    machineTranslated: true,
    subject: "Thov: Daim Ntawv Ceeb Toom Txhua Xyoo Txog Niam Txiv Txoj Cai ua lus Hmoob thiab ua hom uas siv tau yooj yim",
    body: `Nyob zoo,

Kuv tus menyuam kawm ntawv ntawm ib lub tsev kawm ntawv hauv {district}. Thov xa xyoo no daim Ntawv Ceeb Toom Txhua Xyoo Txog Niam Txiv Txoj Cai (California Education Code 48980) ua lus Hmoob tuaj rau kuv, thiab ua ib hom uas kuv lub screen reader nyeem tau, xws li ib daim PDF uas muaj tag los yog ib nplooj web.

California Education Code 48985 thiab California Code of Regulations, title 5, section 11316 hais tias thaum muaj 15 feem pua los yog ntau dua ntawm cov tub ntxhais kawm hauv ib lub tsev kawm ntawv hais tib hom lus uas tsis yog lus Askiv, cov ntawv ceeb toom xa rau niam txiv yuav tsum sau ua hom lus ntawd thiab.

Ua tsaug.

Npe:
Kuv tus menyuam lub tsev kawm ntawv:`,
  },
  {
    label: "Armenian · Հայերեն",
    lang: "hy",
    dir: "ltr",
    check: { by: "franc", iso: ["hye"] },
    matches: ["armenian"],
    machineTranslated: true,
    subject: "Խնդրանք՝ Ծնողների իրավունքների մասին տարեկան ծանուցումը հայերենով և հասանելի ձևաչափով",
    body: `Բարև Ձեզ,

Իմ երեխան սովորում է {district}-ի դպրոցներից մեկում։ Խնդրում եմ ինձ ուղարկել այս տարվա Ծնողների իրավունքների մասին տարեկան ծանուցումը (Կալիֆորնիայի կրթության օրենսգիրք, հոդված 48980) հայերենով և այնպիսի ձևաչափով, որը իմ էկրանի ընթերցիչը կարող է կարդալ, օրինակ՝ պիտակավորված PDF կամ վեբ էջ։

Կալիֆորնիայի կրթության օրենսգրքի 48985 հոդվածը և Կալիֆորնիայի կանոնակարգերի 5-րդ բաժնի 11316 հոդվածը (California Code of Regulations, title 5, section 11316) սահմանում են, որ երբ դպրոցի աշակերտների 15 տոկոսը կամ ավելին խոսում են անգլերենից բացի նույն լեզվով, ծնողներին ուղարկվող ծանուցումները պետք է գրվեն նաև այդ լեզվով։

Շնորհակալություն։

Անուն՝
Երեխայիս դպրոցը՝`,
  },
  {
    label: "Farsi · فارسی",
    lang: "fa",
    dir: "rtl",
    check: { by: "franc", iso: ["pes", "prs"] },
    matches: ["farsi", "persian"],
    machineTranslated: true,
    subject: "درخواست: اطلاعیه سالانه حقوق والدین به زبان فارسی و در قالب دسترس‌پذیر",
    body: `سلام،

فرزند من در یکی از مدارس {district} درس می‌خواند. لطفاً اطلاعیه سالانه حقوق والدین امسال (قانون آموزش کالیفرنیا، ماده 48980) را به زبان فارسی و در قالبی که صفحه‌خوان من بتواند آن را بخواند، مانند PDF برچسب‌دار یا صفحه وب، برای من بفرستید.

ماده 48985 قانون آموزش کالیفرنیا و ماده 11316 از عنوان 5 مجموعه مقررات کالیفرنیا می‌گویند که وقتی 15 درصد یا بیشتر از دانش‌آموزان یک مدرسه به یک زبان مشترک غیر از انگلیسی صحبت می‌کنند، اطلاعیه‌هایی که برای والدین فرستاده می‌شود باید به آن زبان نیز نوشته شود.

متشکرم.

نام:
مدرسه فرزندم:`,
  },
  {
    label: "Ukrainian · Українська",
    lang: "uk",
    dir: "ltr",
    check: { by: "franc", iso: ["ukr"] },
    matches: ["ukrainian"],
    machineTranslated: true,
    subject: "Прохання: щорічне повідомлення про права батьків українською мовою та в доступному форматі",
    body: `Добрий день!

Моя дитина навчається в школі шкільного округу {district}. Будь ласка, надішліть мені щорічне повідомлення про права батьків на цей рік (Кодекс про освіту Каліфорнії, стаття 48980) українською мовою та у форматі, який може прочитати моя програма зчитування з екрана, наприклад PDF із тегами або вебсторінку.

Стаття 48985 Кодексу про освіту Каліфорнії та стаття 11316 розділу 5 Зводу правил Каліфорнії визначають, що коли 15 відсотків або більше учнів школи розмовляють однією мовою, відмінною від англійської, повідомлення для батьків також мають бути написані цією мовою.

Дякую.

Ім'я:
Школа моєї дитини:`,
  },
];

/** Unicode first-strong isolate marks: keep an English name in one piece inside right-to-left text (also when copied). */
const ISOLATE_START = "\u2068";
const ISOLATE_END = "\u2069";

export function fillLetter(letter: RequestLetter, districtName: string): string {
  const name = letter.dir === "rtl" ? `${ISOLATE_START}${districtName}${ISOLATE_END}` : districtName;
  return letter.body.replaceAll("{district}", () => name);
}

/** The request letter's code for one language ("Chinese (Simplified)" -> "zh-Hans"), or null when there is no letter for it. */
export function letterLangFor(language: string): string | null {
  const name = language.toLowerCase();
  // Both Chinese letters match "chinese"; Traditional characters are the usual choice for Cantonese readers.
  if (/traditional|cantonese/.test(name) && REQUEST_LETTERS.some((l) => l.lang === "zh-Hant")) return "zh-Hant";
  return REQUEST_LETTERS.find((l) => l.matches.some((m) => name.includes(m)))?.lang ?? null;
}

/** The id a link to one letter jumps to, and what the letter box reads from the address (#letter-hmn). */
export const LETTER_ID = "letter-";

/**
 * A link to one language's letter on the same page. The language sits after the #, the part of an address a browser
 * never sends, so the host does not learn which language a parent asked for.
 */
export function letterHref(lang: string | null): string {
  return lang ? `#${LETTER_ID}${lang}` : "#do-heading";
}

/**
 * Letters for one district: required languages first, in the order given (the page lists the missing ones first, so
 * the letter box opens on a language the parent could not find), then English and Spanish, then the rest.
 */
export function lettersFor(requiredLanguages: string[]): { required: RequestLetter[]; other: RequestLetter[]; missing: string[] } {
  const fits = (l: RequestLetter, language: string) => l.matches.some((m) => language.toLowerCase().includes(m));
  const required = [...new Set(requiredLanguages.flatMap((lang) => REQUEST_LETTERS.filter((l) => fits(l, lang))))];
  const missing = requiredLanguages.filter((lang) => !REQUEST_LETTERS.some((l) => fits(l, lang)));
  const other = REQUEST_LETTERS.filter((l) => !required.includes(l));
  return { required, other, missing };
}
