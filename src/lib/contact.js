// Contact helpers: message generator and links.
// QADAM never sends anything: every link only opens the user's own app (WhatsApp, mail,
// phone) with the text pre-filled, and the user decides whether to send.

export const APPEAL_GOALS = ["trial", "workshop", "consultation", "excursion", "specialist", "conditions", "programs", "price"];

const ASK = {
  ru: {
    conditions: "Подскажите, пожалуйста, какие условия участия для школьников, когда ближайшие даты и как записаться?",
    trial: "Можно ли записаться на профессиональную пробу и попробовать себя в этой профессии на практике? Что для этого нужно?",
    workshop: "Планируются ли мастер-классы для школьников? Как можно на них записаться?",
    specialist: "Можно ли поговорить со специалистом о том, как устроена работа в этой сфере и какие навыки стоит развивать уже сейчас?",
    programs: "Расскажите, пожалуйста, какие у вас есть программы для поступающих по этому направлению и какие предметы нужны?",
    price: "Подскажите, пожалуйста, сколько стоит участие и есть ли бесплатные варианты для школьников?",
    excursion: "Можно ли прийти на экскурсию для школьников? Как договориться о дате?",
    consultation: "Можно ли получить консультацию о том, какие программы и первые шаги подходят школьнику с интересом к этому направлению? Как на неё записаться?",
  },
  kz: {
    conditions: "Мектеп оқушыларына қатысу шарттары қандай, жақын күндері қашан және қалай жазылуға болады?",
    trial: "Кәсіби сынамаға жазылып, осы мамандықты іс жүзінде байқап көруге бола ма? Ол үшін не қажет?",
    workshop: "Мектеп оқушыларына шеберлік сабақтары жоспарланып жатыр ма? Оларға қалай жазылуға болады?",
    specialist: "Осы саладағы жұмыс қалай ұйымдастырылғаны және қазірдің өзінде қандай дағдыларды дамыту керегі туралы маманмен сөйлесуге бола ма?",
    programs: "Осы бағыт бойынша талапкерлерге арналған қандай бағдарламаларыңыз бар және қай пәндер қажет?",
    price: "Қатысу құны қанша және оқушыларға арналған тегін нұсқалар бар ма?",
    excursion: "Мектеп оқушыларына экскурсияға келуге бола ма? Күнін қалай келісуге болады?",
    consultation: "Осы бағытқа қызығатын оқушыға қандай бағдарламалар мен алғашқы қадамдар сай келетіні туралы кеңес алуға бола ма? Оған қалай жазылуға болады?",
  },
};

/** Suggested appeal goal by opportunity type. */
export function defaultGoal(type) {
  return { trial: "trial", workshop: "workshop", excursion: "excursion", openday: "excursion", consultation: "consultation", course: "conditions", mentoring: "specialist" }[type] ?? "conditions";
}

/**
 * Personal message. Uses only the grade and the direction — never name, school, phone or address.
 * Example (ru): «Здравствуйте! Я учусь в 10 классе в Караганде. Меня интересует направление
 * «Финансы и экономика». Увидел(а) на сайте информацию о «…». Подскажите, пожалуйста, … Спасибо!»
 */
export function buildMessage({ lang, goal, grade, careerName, title, interest, tried }) {
  const ask = ASK[lang]?.[goal] ?? ASK[lang].conditions;
  if (lang === "kz") {
    return [
      "Сәлеметсіз бе!",
      grade ? `Мен Қарағандыда ${grade}-сыныпта оқимын.` : "Мен Қарағандыда мектепте оқимын.",
      careerName ? `Мені «${careerName}» бағыты қызықтырады.` : "",
      interest ? `Әсіресе мына сұрақ қызықтырады: ${lowerFirst(interest)}` : "",
      tried ? "Осы бағыт бойынша практикалық тапсырманы орындап көрдім, маған қызық болды." : "",
      title ? `Сайттан «${title}» туралы ақпаратты көрдім.` : "",
      ask,
      "Алдын ала рақмет!",
    ]
      .filter(Boolean)
      .join(" ");
  }
  return [
    "Здравствуйте!",
    grade ? `Я учусь в ${grade} классе в Караганде.` : "Я учусь в школе в Караганде.",
    careerName ? `Меня интересует направление «${careerName}».` : "",
    interest ? `Мне особенно интересно, ${lowerFirst(interest).replace(/[.?!]$/, "")}.` : "",
    tried ? "Я уже попробовал(а) практическое задание по этому направлению, и мне было интересно." : "",
    title ? `Я увидел(а) на сайте информацию о «${title}».` : "",
    ask,
    "Заранее спасибо!",
  ]
    .filter(Boolean)
    .join(" ");
}

const lowerFirst = (x) => String(x).charAt(0).toLowerCase() + String(x).slice(1);

export const digits = (p) => String(p).replace(/\D/g, "");

/** +77212564422 → +7 7212 56-44-22 ; +77752126685 → +7 775 212-66-85 */
export function formatPhone(p) {
  const d = digits(p);
  if (d.length !== 11) return p;
  const city = d.startsWith("77212");
  return city
    ? `+7 (${d.slice(1, 5)}) ${d.slice(5, 7)}-${d.slice(7, 9)}-${d.slice(9)}`
    : `+7 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9)}`;
}

export const waLink = (phone, text) => `https://wa.me/${digits(phone)}${text ? "?text=" + encodeURIComponent(text) : ""}`;
export const telLink = (phone) => "tel:+" + digits(phone);
export const mailLink = (email, subject, body) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** Route links: 2GIS (primary) and OpenStreetMap (fallback). Never request geolocation. */
export function routeLinks([lat, lon]) {
  return {
    dgis: `https://2gis.kz/karaganda/directions/points/%7C${lon}%2C${lat}`,
    osm: `https://www.openstreetmap.org/directions?to=${lat}%2C${lon}#map=17/${lat}/${lon}`,
  };
}

/** Is the URL safe to open (http/https only)? */
export const safeUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);
