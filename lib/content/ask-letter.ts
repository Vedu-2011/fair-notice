// "Ask the district for this notice": a short, polite letter for ONE required language, built in the parent's language and in
// English side by side. Nothing is sent by the site and nothing is stored: the letter is made in the browser from what the
// parent types.
//
// Law text comes only from lib/content/law.ts (copied word for word, sources in docs/SOURCES.md). English is the original.
// The other three versions were machine-translated by the builder (an AI model), then back-translated blind by fresh AI
// readers; no person who speaks the language has read them (docs/ASK-FOR-IT.md). The law quotes in the Spanish letter are
// the Spanish text already on /es (LAW_ES). Law numbers stay as Western digits so a reader can match them.
//
// Wording rules: ask, never accuse. The letter never says the district broke a rule, and it says in plain words that a
// district may have sent the notice some other way.

import { CCR_11316, LAW_ES } from "./law";

export type AskLang = "en" | "es" | "zh-Hans" | "vi";

export type AskInput = {
  district: string;
  /** The written language the parent wants the notice in, in English ("Spanish", "Chinese"). Only the English letter uses it. */
  languageEnglish: string;
  /** Optional. Left out of the letter when empty. */
  school?: string;
  /** Optional. When empty the letter ends with a blank "Name:" line to write on. */
  name?: string;
  /** School year of the CDE language data ("2025-26"), or null when unknown (the sentence is then left out). */
  dataYear?: string | null;
};

export type AskLetter = {
  lang: AskLang;
  /** Shown above the letter, in the letter's own language. */
  label: string;
  subject: string;
  body: string;
  machineTranslated: boolean;
};

export const MAX_FIELD_LENGTH = 120;

/** One line of plain text: tabs and line breaks become spaces (a name can never add a line to the letter), trimmed and cut. */
export function cleanField(value: string | undefined): string {
  return (value ?? "").replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_FIELD_LENGTH);
}

type Parts = { subject: string; paragraphs: string[]; nameLabel: string };

const english = (i: Required<Pick<AskInput, "district" | "languageEnglish">> & { school: string; year: string | null }): Parts => ({
  subject: `Request: this year's Annual Notification of Parent Rights in ${i.languageEnglish}`,
  paragraphs: [
    "Hello,",
    `${i.school ? `My child goes to ${i.school}, in ${i.district}.` : `My child goes to a school in ${i.district}.`} Please send me this year's Annual Notification of Parent Rights (California Education Code section 48980) in ${i.languageEnglish}.`,
    `I was not able to confirm that a ${i.languageEnglish} copy is posted on the district's website. A district can send notices in other ways, so if you have already sent one, please send me another copy or tell me where to find it.`,
    `${i.year ? `According to California Department of Education data for ${i.year}, one or more schools in the district have 15 percent or more students who speak ${i.languageEnglish}. ` : ""}California Education Code section 48985(a) says that when 15 percent or more of the pupils enrolled in a public school speak a single primary language other than English, all notices, reports, statements, or records sent to the parent or guardian must, in addition to being written in English, be written in the primary language. The same rule is written for English learner notices in California Code of Regulations, title 5, section 11316, which says: "${CCR_11316.text}"`,
    "If you have a version that a screen reader can read, such as a tagged PDF or a web page, I would be grateful for that one.",
    "Thank you.",
  ],
  nameLabel: "Name:",
});

const spanish = (i: { district: string; school: string; year: string | null }): Parts => ({
  subject: "Solicitud: Notificación Anual de los Derechos de los Padres de este año en español",
  paragraphs: [
    "Buenos días:",
    `${i.school ? `Mi hijo o hija asiste a ${i.school}, en ${i.district}.` : `Mi hijo o hija asiste a una escuela de ${i.district}.`} Por favor, envíenme la Notificación Anual de los Derechos de los Padres de este año (Código de Educación de California, sección 48980) en español.`,
    "No pude confirmar que haya una copia en español publicada en el sitio web del distrito. Un distrito puede enviar los avisos de otras maneras; si ya me enviaron uno, por favor mándenme otra copia o díganme dónde encontrarlo.",
    `${i.year ? `Según los datos del Departamento de Educación de California de ${i.year}, una o más escuelas del distrito tienen un 15 por ciento o más de alumnos que hablan español. ` : ""}La sección 48985(a) del Código de Educación de California dice que, cuando el 15 por ciento o más de los alumnos inscritos en una escuela pública hablan un solo idioma principal que no es el inglés, todos los avisos, informes, declaraciones o expedientes que se envíen al padre, la madre o el tutor deben estar escritos, además de en inglés, en ese idioma principal. La misma regla aparece para los avisos a las familias de alumnos que aprenden inglés en el Código de Reglamentos de California, título 5, sección 11316, que dice (traducción): «${LAW_ES.ccr11316.text}»`,
    "Si tienen una versión que un lector de pantalla pueda leer, como un PDF etiquetado o una página web, se la agradecería mucho.",
    "Gracias.",
  ],
  nameLabel: "Nombre:",
});

const chinese = (i: { district: string; school: string; year: string | null }): Parts => ({
  subject: "申请：今年的《家长权利年度通知》中文版",
  paragraphs: [
    "您好：",
    `${i.school ? `我的孩子在${i.district}的${i.school}上学。` : `我的孩子在${i.district}的一所学校上学。`}请把今年的《家长权利年度通知》（加州教育法典第48980条）的中文版发给我。`,
    "我无法确认学区网站上已经发布了中文版。学区也可以用其他方式发送通知，所以如果已经发给我了，请再给我一份，或者告诉我在哪里可以找到。",
    `${i.year ? `根据加州教育厅${i.year}学年的数据，学区内有一所或多所学校有百分之十五或以上的学生讲中文。` : ""}加州教育法典第48985(a)条规定：当公立学校有百分之十五或以上的在校学生讲同一种英语以外的主要语言时，发给家长或监护人的所有通知、报告、声明或记录，除了用英语书写外，还必须用该主要语言书写。对于英语学习者的通知，《加州法规汇编》第5编第11316条有同样的规定（中文译文）：“本规章要求或允许发给家长的所有通知和其他沟通，必须以英语和家长的主要语言提供，范围以《教育法典》第48985条的要求为限。”`,
    "如果您有屏幕阅读器可以读取的版本，例如带标签的PDF或网页，我会非常感谢。",
    "谢谢。",
  ],
  nameLabel: "姓名：",
});

const vietnamese = (i: { district: string; school: string; year: string | null }): Parts => ({
  subject: "Yêu cầu: Thông Báo Hằng Năm về Quyền của Phụ Huynh năm nay bằng tiếng Việt",
  paragraphs: [
    "Xin chào,",
    `${i.school ? `Con tôi học tại ${i.school}, thuộc ${i.district}.` : `Con tôi học tại một trường thuộc ${i.district}.`} Xin vui lòng gửi cho tôi Thông Báo Hằng Năm về Quyền của Phụ Huynh năm nay (Bộ Luật Giáo Dục California, điều 48980) bằng tiếng Việt.`,
    "Tôi chưa xác nhận được là có bản tiếng Việt được đăng trên trang web của học khu. Học khu có thể gửi thông báo bằng những cách khác, nên nếu học khu đã gửi cho tôi rồi, xin gửi lại một bản hoặc cho tôi biết tìm ở đâu.",
    `${i.year ? `Theo dữ liệu năm học ${i.year} của Sở Giáo Dục California, một hoặc nhiều trường trong học khu có từ 15 phần trăm học sinh trở lên nói tiếng Việt. ` : ""}Điều 48985(a) của Bộ Luật Giáo Dục California quy định rằng khi từ 15 phần trăm học sinh ghi danh tại một trường công lập trở lên nói cùng một ngôn ngữ chính khác tiếng Anh, thì mọi thông báo, báo cáo, bản tuyên bố hoặc hồ sơ gửi cho phụ huynh hoặc người giám hộ, ngoài việc viết bằng tiếng Anh, còn phải được viết bằng ngôn ngữ chính đó. Đối với thông báo dành cho học sinh học tiếng Anh, Bộ Quy Định California, tiêu đề 5, điều 11316 có quy định tương tự (bản dịch): “Mọi thông báo và thông tin liên lạc khác gửi cho phụ huynh mà các quy định này yêu cầu hoặc cho phép phải được cung cấp bằng tiếng Anh và bằng ngôn ngữ chính của phụ huynh, trong phạm vi mà điều 48985 của Bộ Luật Giáo Dục yêu cầu.”`,
    "Nếu có bản mà phần mềm đọc màn hình có thể đọc được, ví dụ như tệp PDF có gắn thẻ hoặc trang web, xin vui lòng gửi cho tôi bản đó.",
    "Xin cảm ơn.",
  ],
  nameLabel: "Họ tên:",
});

const LABELS: Record<AskLang, string> = {
  en: "English",
  es: "Español",
  "zh-Hans": "简体中文",
  vi: "Tiếng Việt",
};

/** Ordered by the first language a parent is likely to need; the page shows the letter for the card's language. */
export const ASK_LANGS: Exclude<AskLang, "en">[] = ["es", "zh-Hans", "vi"];

/** Which parent-language letter fits a written language ("Chinese" -> "zh-Hans"), or null when there is no translated letter yet. */
export function askLangFor(language: string): Exclude<AskLang, "en"> | null {
  const name = language.toLowerCase();
  if (name.includes("spanish")) return "es";
  if (/chinese|mandarin|cantonese/.test(name)) return "zh-Hans";
  if (name.includes("vietnamese")) return "vi";
  return null;
}

/** Build one letter. Pure: the same input always gives the same text. */
export function buildAskLetter(lang: AskLang, input: AskInput): AskLetter {
  const school = cleanField(input.school);
  const year = input.dataYear ?? null;
  const district = cleanField(input.district);
  const common = { district, school, year };
  const parts =
    lang === "es" ? spanish(common)
    : lang === "zh-Hans" ? chinese(common)
    : lang === "vi" ? vietnamese(common)
    : english({ ...common, languageEnglish: cleanField(input.languageEnglish) });
  const name = cleanField(input.name);
  // Paragraphs are separated by a blank line; the thank-you and the name sit together at the end.
  const thanks = parts.paragraphs[parts.paragraphs.length - 1];
  const body = `${parts.paragraphs.slice(0, -1).join("\n\n")}\n\n${thanks}\n${name || parts.nameLabel}`;
  return {
    lang,
    label: LABELS[lang],
    subject: parts.subject,
    body,
    machineTranslated: lang !== "en",
  };
}

/** The parent-language letter (when one exists) and the English one, in the order shown: parent's language first. */
export function buildAskPair(language: string, input: Omit<AskInput, "languageEnglish">): { parent: AskLetter | null; english: AskLetter } {
  const asked = askLangFor(language);
  const full: AskInput = { ...input, languageEnglish: language };
  return { parent: asked ? buildAskLetter(asked, full) : null, english: buildAskLetter("en", full) };
}

/** Both letters as one block of plain text, for copying and for the email body. */
export function pairText(pair: { parent: AskLetter | null; english: AskLetter }): string {
  const one = (l: AskLetter) => `${l.subject}\n\n${l.body}`;
  return pair.parent ? `${one(pair.parent)}\n\n----------\n\n${one(pair.english)}` : one(pair.english);
}

/**
 * "Open in email". No recipient: the data holds no district email address with a source, so none is guessed. The parent
 * picks the address (from the district's website or the CDE directory). Subject and body are the ENGLISH letter only: with
 * both letters the link is 4 to 6 KB, and some mail apps (older Outlook) cut a mailto link off near 2,000 characters.
 * The letter in the parent's language goes out through "Copy". Line breaks are CRLF, which every mail app accepts.
 */
export function mailtoHref(pair: { parent: AskLetter | null; english: AskLetter }): string {
  const body = `${pair.english.body}`.replace(/\n/g, "\r\n");
  return `mailto:?subject=${encodeURIComponent(pair.english.subject)}&body=${encodeURIComponent(body)}`;
}

/** California School Directory (CDE): where a parent looks up a district office's phone, address and website. Not script-checked (bot check); see docs/SOURCES.md. */
export const CDE_DIRECTORY_URL = "https://www.cde.ca.gov/SchoolDirectory/";
