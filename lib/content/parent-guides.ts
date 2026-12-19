// The short parent guide: what the law says, how to check your school, who to ask.
// English (GUIDE_EN) is the original and lives at /parents. Chinese (Simplified), Vietnamese and Armenian are machine
// translations: an AI wrote each from the English, a second AI (given only the foreign text) translated it back to English,
// and the two English versions were compared for meaning. Record: docs/TRANSLATIONS-R2.md. No person who speaks these
// languages has checked them, and every translated page says so.
// Placeholders: {language} (English original only), {schools} {districts} {found} {notFound} {cantTell} {from} {to}.
// The three answer words (Found, Not found online, Can't tell) and the heading "Each required language, in detail" stay in
// English on purpose: they are exactly what the English site shows, so a parent can match them.

export const GUIDE_CODES = ["zh", "vi", "hy"] as const;
export type GuideCode = (typeof GUIDE_CODES)[number];

export type GuideText = {
  title: string;
  /** Banner shown on translated pages only. */
  machineLabel: string;
  lead: string;
  lawHeading: string;
  law: string[];
  checkHeading: string;
  check: string[];
  openSite: string;
  askHeading: string;
  ask: string[];
  numbersHeading: string;
  numbers: string;
  /** Said under the numbers; only where a language needs one. */
  numbersNote?: string;
  sourcesHeading: string;
  sources: string;
  /** "How it works" page name as the English site shows it. */
  methodLink: string;
  notTheWholeStory: string;
  skipLink: string;
  englishGuide: string;
};

export type GuideMeta = {
  code: GuideCode;
  /** Written language as the data files name it (lib/schema writtenLanguage). */
  dataLanguage: "Chinese" | "Vietnamese" | "Armenian";
  /** BCP 47 tag for lang= and Intl. */
  htmlLang: string;
  nameEn: string;
  nameNative: string;
  text: GuideText;
};

export const GUIDE_EN: GuideText = {
  title: "School notices in {language}: a short guide for parents",
  machineLabel:
    "Machine translation, checked by back-translation. An AI wrote this page from the English guide. A second AI then translated it back into English, and the two English versions were compared for meaning. No person who speaks {language} has checked it. If anything looks wrong or unclear, trust the English guide and ask your school.",
  lead: "California has a rule about which languages a school must use when it writes to parents. This page explains the rule, how to see whether your school district posted its yearly notice in your language, and who to ask.",
  lawHeading: "What the law says",
  law: [
    "California Education Code section 48985 says that when 15 percent or more of the students at a public school have one main language other than English, the school must also send its notices to parents in that language.",
    "Students who are still learning English and students who have become fluent both count toward the 15 percent. The count comes from the enrollment data schools send to the California Department of Education (CDE) each year.",
    "The Annual Notification of Parent Rights (Education Code section 48980), which a district sends at the start of each school year, is one of these notices.",
    "Each year, by August 1, CDE tells each district which of its schools and languages need translated notices. CDE also checks whether districts follow the rule.",
  ],
  checkHeading: "How to check your school",
  check: [
    "Find your district's name. It is on your school's website and on letters from the school.",
    "Open Fair Notice and type your district's name in the search box. The search page is in English and Spanish only. If you need help with the search, ask someone you trust, or go straight to “Who to ask” below.",
    "On your district's page, find {language} under “Each required language, in detail.” The page uses three English answers: “Found” (a notice in {language} is posted on the district's website), “Not found online” (I found the district's English notice but none in {language}), and “Can't tell” (I could not work out the answer).",
    "“Not found online” does not mean the district failed to follow the rule. Posting online is not the only way to send notices. A district may mail them, hand them out, or send them by app. This site only shows what is posted on a district's website.",
  ],
  openSite: "Open Fair Notice (English)",
  askHeading: "Who to ask",
  ask: [
    "Your child's school office, or your district office. Ask for this year's Annual Notification of Parent Rights in {language}.",
    "Each district page has a short request letter in {language} that you can copy and send. The letter also asks for a version that a screen reader can read.",
    "If no one answers, ask again in writing and keep a copy. The California Department of Education (CDE) is the state office that checks whether districts follow this rule.",
  ],
  numbersHeading: "The numbers for {language}",
  numbers:
    "In the 2025-26 school year, {schools} California schools in {districts} school districts had 15 percent or more students whose main language is {language}. I looked at those districts' websites between {from} and {to}. A {language} notice was Found for {found} of those districts, Not found online for {notFound}, and I could not tell for {cantTell}.",
  numbersNote:
    "Here “Chinese” means the written language districts post notices in. A school counts when one Chinese language, such as Mandarin or Cantonese, reaches 15 percent by itself.",
  sourcesHeading: "Where this comes from",
  sources:
    "California Education Code sections 48985 and 48980. California Department of Education files on English learners, fluent students and enrollment by school, 2025-26. My check of each district's website. Details are on the English “How it works” page.",
  methodLink: "How it works",
  notTheWholeStory: "Posting a notice online is not the only way a district can send it.",
  skipLink: "Skip to main content",
  englishGuide: "English guide",
};

const ZH: GuideText = {
  title: "用中文收到学校通知：给家长的简明指南",
  machineLabel:
    "机器翻译，并经回译核对。本页由 AI 根据英文指南写成，随后由另一个 AI 译回英文，两个英文版本再比对意思。没有懂中文的人审阅过。如有任何错误或不清楚之处，请以英文指南为准，并向学校询问。",
  lead: "加州有一条规定，说明学校给家长写信时必须使用哪些语言。本页说明这条规定、如何查看您所在的学区是否已用您的语言发布年度通知，以及可以向谁询问。",
  lawHeading: "法律怎么说",
  law: [
    "《加州教育法》第 48985 条规定：公立学校中如果有 15% 或以上的学生的主要语言是英语以外的同一种语言，学校发给家长的通知也必须用这种语言。",
    "仍在学习英语的学生，以及已经能流利使用英语的学生，都计入这 15%。计算依据是学校每年报送给加州教育厅（CDE）的学生登记数据。",
    "《家长权利年度通知》（《教育法》第 48980 条）由学区在每个学年开始时发出，属于这类通知之一。",
    "每年 8 月 1 日之前，CDE 会告知各学区哪些学校和哪些语言需要提供翻译通知。CDE 也会检查各学区是否遵守这条规定。",
  ],
  checkHeading: "如何查看您的学校",
  check: [
    "找到您所在学区的名称。学校网站和学校寄来的信件上都有。",
    "打开 Fair Notice，在搜索框里输入学区名称。搜索页面只有英文和西班牙文。如果搜索时需要帮助，可以请您信任的人帮忙，或者直接看下面的“可以问谁”。",
    "在学区页面的“Each required language, in detail”（每种必需语言的详情）下找到中文。页面用三个英文答案：“Found”（学区网站上发布了中文通知）、“Not found online”（我找到了该学区的英文通知，但没有找到中文通知）、“Can't tell”（我无法确定）。",
    "“Not found online”并不表示学区没有遵守规定。在网上发布不是发送通知的唯一方式。学区也可以邮寄、当面发放或通过应用程序发送。本网站只显示学区网站上发布的内容。",
  ],
  openSite: "打开 Fair Notice（英文）",
  askHeading: "可以问谁",
  ask: [
    "您孩子学校的办公室，或学区办公室。请索取本学年的《家长权利年度通知》中文版。",
    "每个学区页面上都有一封简短的中文申请信，您可以复制后发送。信中还请学区提供屏幕阅读器能读取的版本。",
    "如果没人回复，请再以书面形式询问，并保留一份副本。加州教育厅（CDE）是检查学区是否遵守这条规定的州政府部门。",
  ],
  numbersHeading: "中文的数据",
  numbers:
    "2025–26 学年，加州有 {schools} 所学校（分属 {districts} 个学区）的学生中，主要语言为中文的比例达到 15% 或以上。我在 {from} 至 {to} 期间查看了这些学区的网站。其中 {found} 个学区为“Found”（找到中文通知），{notFound} 个为“Not found online”，{cantTell} 个我无法确定。",
  numbersNote:
    "这里的“中文”指学区发布通知时使用的书面语言。只要普通话、粤语等某一种中文语言单独达到 15%，该学校就计入。",
  sourcesHeading: "资料来源",
  sources:
    "《加州教育法》第 48985 条和第 48980 条。加州教育厅 2025–26 学年按学校统计的英语学习者、已流利学生和注册人数文件。我对各学区网站的检查。详情见英文的“How it works”页面。",
  methodLink: "How it works（英文）",
  notTheWholeStory: "在网上发布通知并不是学区发送通知的唯一方式。",
  skipLink: "跳到主要内容",
  englishGuide: "英文指南",
};

const VI: GuideText = {
  title: "Thông báo của trường bằng tiếng Việt: hướng dẫn ngắn cho phụ huynh",
  machineLabel:
    "Bản dịch máy, được kiểm tra bằng cách dịch ngược. Một AI đã viết trang này từ hướng dẫn tiếng Anh. Sau đó một AI khác dịch ngược lại sang tiếng Anh, rồi hai bản tiếng Anh được so sánh về ý nghĩa. Chưa có người nào biết tiếng Việt kiểm tra trang này. Nếu có chỗ nào sai hoặc khó hiểu, xin hãy tin vào hướng dẫn tiếng Anh và hỏi nhà trường.",
  lead: "California có một quy định về những ngôn ngữ mà trường phải dùng khi gửi thư cho phụ huynh. Trang này giải thích quy định đó, cách xem học khu của quý vị đã đăng thông báo hằng năm bằng ngôn ngữ của quý vị hay chưa, và nên hỏi ai.",
  lawHeading: "Luật nói gì",
  law: [
    "Điều 48985 của Bộ luật Giáo dục California (California Education Code) quy định: khi từ 15 phần trăm trở lên số học sinh của một trường công lập có cùng một ngôn ngữ chính không phải là tiếng Anh, trường cũng phải gửi các thông báo cho phụ huynh bằng ngôn ngữ đó.",
    "Cả học sinh còn đang học tiếng Anh lẫn học sinh đã thông thạo tiếng Anh đều được tính vào 15 phần trăm này. Số liệu lấy từ dữ liệu ghi danh mà các trường gửi cho Bộ Giáo dục California (CDE) mỗi năm.",
    "Thông báo Hằng năm về Quyền của Phụ huynh (Annual Notification of Parent Rights, Điều 48980 của Bộ luật Giáo dục), do học khu gửi vào đầu mỗi năm học, là một trong những thông báo này.",
    "Mỗi năm, trước ngày 1 tháng 8, CDE báo cho từng học khu biết những trường và ngôn ngữ nào cần có thông báo bản dịch. CDE cũng kiểm tra xem các học khu có tuân thủ quy định này hay không.",
  ],
  checkHeading: "Cách kiểm tra trường của quý vị",
  check: [
    "Tìm tên học khu của quý vị. Tên này có trên trang web của trường và trên thư của trường gửi.",
    "Mở Fair Notice và gõ tên học khu vào ô tìm kiếm. Trang tìm kiếm chỉ có tiếng Anh và tiếng Tây Ban Nha. Nếu cần giúp đỡ khi tìm kiếm, hãy nhờ một người quý vị tin cậy, hoặc đi thẳng đến phần “Nên hỏi ai” bên dưới.",
    "Trên trang của học khu, tìm tiếng Việt trong mục “Each required language, in detail” (chi tiết từng ngôn ngữ bắt buộc). Trang dùng ba câu trả lời bằng tiếng Anh: “Found” (có thông báo bằng tiếng Việt đăng trên trang web của học khu), “Not found online” (tôi tìm thấy thông báo tiếng Anh của học khu nhưng không thấy bản tiếng Việt), và “Can't tell” (tôi không thể xác định được câu trả lời).",
    "“Not found online” không có nghĩa là học khu đã không tuân thủ quy định. Đăng trên mạng không phải là cách duy nhất để gửi thông báo. Học khu có thể gửi qua đường bưu điện, phát tận tay hoặc gửi qua ứng dụng. Trang web này chỉ cho thấy những gì được đăng trên trang web của học khu.",
  ],
  openSite: "Mở Fair Notice (tiếng Anh)",
  askHeading: "Nên hỏi ai",
  ask: [
    "Văn phòng trường của con quý vị, hoặc văn phòng học khu. Hãy xin Thông báo Hằng năm về Quyền của Phụ huynh của năm học này bằng tiếng Việt.",
    "Trang của mỗi học khu có một thư yêu cầu ngắn bằng tiếng Việt mà quý vị có thể sao chép và gửi đi. Thư cũng xin một bản mà trình đọc màn hình có thể đọc được.",
    "Nếu không ai trả lời, hãy hỏi lại bằng văn bản và giữ một bản sao. Bộ Giáo dục California (CDE) là cơ quan của tiểu bang kiểm tra xem các học khu có tuân thủ quy định này hay không.",
  ],
  numbersHeading: "Số liệu về tiếng Việt",
  numbers:
    "Trong năm học 2025–26, có {schools} trường ở California, thuộc {districts} học khu, có từ 15 phần trăm học sinh trở lên có ngôn ngữ chính là tiếng Việt. Tôi đã xem trang web của các học khu đó từ {from} đến {to}. Ở {found} học khu, kết quả là “Found” (thấy thông báo tiếng Việt), ở {notFound} học khu là “Not found online”, và ở {cantTell} học khu tôi không thể xác định.",
  sourcesHeading: "Nguồn thông tin",
  sources:
    "Điều 48985 và Điều 48980 của Bộ luật Giáo dục California. Các tệp của Bộ Giáo dục California về học sinh đang học tiếng Anh, học sinh đã thông thạo và số học sinh ghi danh theo từng trường, năm học 2025–26. Phần kiểm tra của tôi trên trang web của từng học khu. Chi tiết có trong trang “How it works” bằng tiếng Anh.",
  methodLink: "How it works (tiếng Anh)",
  notTheWholeStory: "Đăng thông báo trên mạng không phải là cách duy nhất để học khu gửi thông báo.",
  skipLink: "Chuyển đến nội dung chính",
  englishGuide: "Hướng dẫn tiếng Anh",
};

const HY: GuideText = {
  title: "Դպրոցի ծանուցումները հայերենով. կարճ ուղեցույց ծնողների համար",
  machineLabel:
    "Մեքենայական թարգմանություն, ստուգված հակադարձ թարգմանությամբ։ Այս էջը գրել է արհեստական բանականությունը (AI)՝ անգլերեն ուղեցույցի հիման վրա։ Հետո մեկ այլ AI այն թարգմանել է հետ՝ անգլերեն, և երկու անգլերեն տարբերակները համեմատվել են իմաստով։ Հայերեն խոսող ոչ մի մարդ այն չի ստուգել։ Եթե ինչ-որ բան սխալ կամ անհասկանալի է թվում, վստահեք անգլերեն ուղեցույցին և հարցրեք ձեր դպրոցին։",
  lead: "Կալիֆորնիայում կա կանոն, թե որ լեզուներով պետք է դպրոցը գրի ծնողներին։ Այս էջը բացատրում է այդ կանոնը, ինչպես տեսնել՝ արդյոք ձեր դպրոցական շրջանը (school district) տարեկան ծանուցումը տեղադրել է ձեր լեզվով, և ում հարցնել։",
  lawHeading: "Ինչ է ասում օրենքը",
  law: [
    "Կալիֆորնիայի կրթության օրենսգրքի (California Education Code) 48985 հոդվածը սահմանում է. երբ պետական դպրոցի աշակերտների 15 տոկոսը կամ ավելին ունեն անգլերենից բացի միևնույն հիմնական լեզուն, դպրոցը ծնողներին ուղարկվող ծանուցումները պետք է ուղարկի նաև այդ լեզվով։",
    "15 տոկոսի մեջ հաշվվում են և՛ անգլերեն դեռ սովորող աշակերտները, և՛ արդեն անգլերենը սահուն տիրապետողները։ Հաշվարկը հիմնվում է այն հաշվառման տվյալների վրա, որոնք դպրոցները ամեն տարի ուղարկում են Կալիֆորնիայի կրթության դեպարտամենտին (CDE)։",
    "Ծնողների իրավունքների մասին տարեկան ծանուցումը (Annual Notification of Parent Rights, կրթության օրենսգրքի 48980 հոդված), որը դպրոցական շրջանը ուղարկում է ամեն ուսումնական տարվա սկզբին, այդ ծանուցումներից մեկն է։",
    "Ամեն տարի օգոստոսի 1-ից առաջ CDE-ն յուրաքանչյուր շրջանին հայտնում է, թե իր որ դպրոցների և որ լեզուների համար են անհրաժեշտ թարգմանված ծանուցումներ։ CDE-ն նաև ստուգում է՝ արդյոք շրջանները պահպանում են այս կանոնը։",
  ],
  checkHeading: "Ինչպես ստուգել ձեր դպրոցը",
  check: [
    "Գտեք ձեր դպրոցական շրջանի անունը։ Այն կա դպրոցի կայքում և դպրոցի ուղարկած նամակներում։",
    "Բացեք Fair Notice-ը և որոնման դաշտում մուտքագրեք ձեր շրջանի անունը։ Որոնման էջը միայն անգլերեն և իսպաներեն է։ Եթե որոնման համար օգնություն է պետք, խնդրեք ձեր վստահելի մեկին կամ անցեք ուղիղ ստորև նշված «Ում հարցնել» բաժնին։",
    "Ձեր շրջանի էջում «Each required language, in detail» (յուրաքանչյուր պարտադիր լեզուն՝ մանրամասն) բաժնում գտեք հայերենը։ Էջը օգտագործում է երեք անգլերեն պատասխան. «Found» (շրջանի կայքում հայերեն ծանուցում տեղադրված է), «Not found online» (ես գտա շրջանի անգլերեն ծանուցումը, բայց հայերենը չգտա) և «Can't tell» (ես չկարողացա պարզել պատասխանը)։",
    "«Not found online»-ը չի նշանակում, որ շրջանը չի պահպանել կանոնը։ Ինտերնետում տեղադրելը ծանուցում ուղարկելու միակ ձևը չէ։ Շրջանը կարող է ուղարկել փոստով, բաժանել ձեռքով կամ ուղարկել հավելվածով։ Այս կայքը ցույց է տալիս միայն այն, ինչ տեղադրված է շրջանի կայքում։",
  ],
  openSite: "Բացել Fair Notice-ը (անգլերեն)",
  askHeading: "Ում հարցնել",
  ask: [
    "Ձեր երեխայի դպրոցի գրասենյակին կամ շրջանի գրասենյակին։ Խնդրեք այս ուսումնական տարվա Ծնողների իրավունքների մասին տարեկան ծանուցումը հայերենով։",
    "Յուրաքանչյուր շրջանի էջում կա հայերեն խնդրանքի կարճ նամակ, որը կարող եք պատճենել և ուղարկել։ Նամակում նաև խնդրվում է այնպիսի տարբերակ, որը էկրանի ընթերցիչը կարող է կարդալ։",
    "Եթե ոչ ոք չպատասխանի, նորից հարցրեք գրավոր և պահեք մեկ պատճեն։ Կալիֆորնիայի կրթության դեպարտամենտը (CDE) նահանգային գրասենյակն է, որը ստուգում է՝ արդյոք շրջանները պահպանում են այս կանոնը։",
  ],
  numbersHeading: "Թվերը հայերենի համար",
  numbers:
    "2025–26 ուսումնական տարում Կալիֆորնիայի {schools} դպրոցում ({districts} դպրոցական շրջանում) աշակերտների 15 տոկոսը կամ ավելին ունեն հայերենը որպես հիմնական լեզու։ Ես դիտեցի այդ շրջանների կայքերը {from}–{to} ընկած ժամանակահատվածում։ {found} շրջանում արդյունքը «Found» է (հայերեն ծանուցում գտնվել է), {notFound} շրջանում՝ «Not found online», իսկ {cantTell} շրջանում ես չկարողացա պարզել։",
  sourcesHeading: "Որտեղից է սա",
  sources:
    "Կալիֆորնիայի կրթության օրենսգրքի 48985 և 48980 հոդվածները։ Կալիֆորնիայի կրթության դեպարտամենտի ֆայլերը՝ անգլերեն սովորողների, սահուն տիրապետողների և ըստ դպրոցների գրանցված աշակերտների թվի մասին, 2025–26 տարի։ Իմ կողմից ամեն շրջանի կայքի ստուգումը։ Մանրամասները՝ անգլերեն «How it works» էջում։",
  methodLink: "How it works (անգլերեն)",
  notTheWholeStory: "Ծանուցումը ինտերնետում տեղադրելը միակ ձևը չէ, որով շրջանը կարող է այն ուղարկել։",
  skipLink: "Անցնել հիմնական բովանդակությանը",
  englishGuide: "Անգլերեն ուղեցույց",
};

export const GUIDES: Record<GuideCode, GuideMeta> = {
  zh: { code: "zh", dataLanguage: "Chinese", htmlLang: "zh-Hans", nameEn: "Chinese (Simplified)", nameNative: "简体中文", text: ZH },
  vi: { code: "vi", dataLanguage: "Vietnamese", htmlLang: "vi", nameEn: "Vietnamese", nameNative: "Tiếng Việt", text: VI },
  hy: { code: "hy", dataLanguage: "Armenian", htmlLang: "hy", nameEn: "Armenian", nameNative: "Հայերեն", text: HY },
};

/** Fill {name} placeholders. A placeholder with no value is left as written so a test can catch it. */
export function fillGuide(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
}

/** Every string in a guide, flat, for tests. */
export function guideStrings(t: GuideText): string[] {
  return Object.values(t).flatMap((v) => (Array.isArray(v) ? v : [v])).filter((v): v is string => typeof v === "string");
}

/** <link rel="canonical"> and hreflang alternates for one guide page. */
export function guideAlternates(code: GuideCode | "en") {
  const path = (c: GuideCode | "en") => (c === "en" ? "/parents" : `/${c}`);
  return {
    canonical: path(code),
    languages: { en: "/parents", ...Object.fromEntries(GUIDE_CODES.map((c) => [GUIDES[c].htmlLang, path(c)])) },
  };
}
