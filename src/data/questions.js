import { careers } from "./careers.js";

// Assessment questions. The original nine keep their ids, options and points, so saved answers
// stay valid. Questions marked `added` appeared in the final release: a test finished before
// them stays finished, and the results page offers to answer the new ones.
const W = (id, ru, kz, points) => ({ id, label: { ru, kz }, points });

export const questions = [
  {
    id: "grade",
    title: { ru: "В каком ты классе?", kz: "Қай сыныпта оқисың?" },
    max: 1,
    weight: 0,
    options: [7, 8, 9, 10, 11, 12].map((g) => W(String(g), g + "-й класс", g + "-сынып")),
  },
  {
    id: "interests",
    title: { ru: "О чём тебе интересно узнавать больше?", kz: "Не туралы көбірек білгің келеді?" },
    max: 3,
    weight: 3,
    options: [
      W("visual", "Как создают графику и анимацию", "Графика мен анимацияны қалай жасайды?", { design: 3, it: 1 }),
      W("life", "Как устроен организм человека", "Адам ағзасы қалай жұмыс істейді?", { medicine: 3, engineering: 1 }),
      W("market", "Почему меняются цены на товары", "Тауар бағасы неге өзгереді?", { finance: 3, business: 2 }),
      W("machines", "Как работают механизмы", "Механизмдер қалай жұмыс істейді?", { engineering: 3, it: 1 }),
      W("teams", "Как из идеи вырастает компания", "Идея қалай үлкен кәсіпке айналады?", { business: 3, finance: 2 }),
      W("apps", "Как работают сайты и приложения", "Сайттар мен қосымшалар қалай жұмыс істейді?", { it: 3, design: 2 }),
    ],
  },
  {
    id: "subjects",
    title: { ru: "Какие предметы тебе нравятся?", kz: "Саған қай пәндер ұнайды?" },
    max: 3,
    weight: 2,
    options: [
      W("physics", "Физика и черчение", "Физика және сызу", { engineering: 3, design: 2, it: 1 }),
      W("math", "Математика и экономика", "Математика және экономика", { finance: 3, engineering: 2, it: 2, business: 1 }),
      W("art", "Искусство и литература", "Өнер және әдебиет", { design: 3, business: 1 }),
      W("informatics", "Информатика", "Информатика", { it: 3, engineering: 2, finance: 1 }),
      W("history", "История и основы права", "Тарих және құқық негіздері", { business: 3, finance: 1 }),
      W("biology", "Биология и химия", "Биология және химия", { medicine: 3, engineering: 1 }),
    ],
  },
  {
    id: "situation",
    added: true,
    title: {
      ru: "Перед школьным концертом всё пошло не по плану. Что ты возьмёшь на себя?",
      kz: "Мектеп концерті алдында бәрі жоспар бойынша болмай қалды. Қай істі өз мойныңа аласың?",
    },
    max: 1,
    weight: 3,
    options: [
      W("sound", "Разберусь, почему не работают колонки и проектор", "Колонкалар мен проектордың неге істемейтінін анықтаймын", { engineering: 3, it: 2 }),
      W("qr", "Быстро настрою онлайн-регистрацию гостей по QR-коду", "Қонақтарды QR-код арқылы онлайн тіркеуді тез баптаймын", { it: 3, design: 1 }),
      W("redesign", "Переделаю программку и афишу, чтобы всё было понятно", "Барлығы түсінікті болуы үшін бағдарлама мен афишаны қайта жасаймын", { design: 3, business: 1 }),
      W("tickets", "Посчитаю деньги от билетов и проверю расходы", "Билеттен түскен ақшаны санап, шығындарды тексеремін", { finance: 3, business: 1 }),
      W("care", "Помогу участнику, которому стало плохо от волнения", "Толқудан жағдайы нашарлаған қатысушыға көмектесемін", { medicine: 3 }),
      W("sponsors", "Договорюсь с родителями и спонсорами о помощи", "Ата-аналармен және демеушілермен көмек туралы келісемін", { business: 3, finance: 1 }),
    ],
  },
  {
    id: "profession",
    title: { ru: "С кем ты хочешь провести рабочий день?", kz: "Кіммен бірге бір жұмыс күнін өткізгің келеді?" },
    max: 1,
    weight: 4,
    options: [
      W("it", "С разработчиком приложений", "Қосымша әзірлеушімен", { it: 3, design: 1, engineering: 1 }),
      W("medicine", "С врачом", "Дәрігермен", { medicine: 3 }),
      W("finance", "С финансовым аналитиком", "Қаржы талдаушысымен", { finance: 3, business: 1 }),
      W("design", "С дизайнером интерфейсов", "Интерфейс дизайнерімен", { design: 3, it: 1 }),
      W("business", "С основателем стартапа", "Стартаптың негізін қалаушымен", { business: 3, finance: 1 }),
      W("engineering", "С инженером-конструктором", "Инженер-конструктормен", { engineering: 3, design: 1 }),
      W("unsure", "Пока не определился(-ась)", "Әзірге шешпедім", {}),
    ],
  },
  {
    id: "activities",
    title: { ru: "Что тебе хочется делать в школьном проекте?", kz: "Мектеп жобасында немен айналысқың келеді?" },
    max: 3,
    weight: 3,
    options: [
      W("plan", "Собрать команду и найти спонсоров", "Команда жинап, демеушілер табу", { business: 3, finance: 1 }),
      W("health", "Исследовать, как сон влияет на внимание", "Ұйқының зейінге әсерін зерттеу", { medicine: 3, it: 1 }),
      W("model", "Собрать и испытать модель моста", "Көпірдің моделін құрастырып, сынау", { engineering: 3, design: 2 }),
      W("bot", "Написать бота с расписанием", "Сабақ кестесін көрсететін бот жазу", { it: 3, engineering: 1 }),
      W("poster", "Придумать логотип и сделать афишу", "Логотип ойлап тауып, афиша жасау", { design: 3, business: 1 }),
      W("budget", "Составить бюджет и сравнить расходы", "Бюджет құрып, шығындарды салыстыру", { finance: 3, business: 2, it: 1 }),
    ],
  },
  {
    id: "skills",
    title: { ru: "Что у тебя уже хорошо получается?", kz: "Қазірдің өзінде нені жақсы істей аласың?" },
    max: 3,
    weight: 2,
    options: [
      W("numbers", "Работать с числами и таблицами", "Сандармен және кестелермен жұмыс істеу", { finance: 3, it: 2, business: 1 }),
      W("visuals", "Подбирать цвета и оформлять слайды", "Түстерді үйлестіріп, слайдтарды безендіру", { design: 3, business: 1 }),
      W("empathy", "Замечать, когда кому-то нужна помощь", "Біреуге көмек қажет екенін байқау", { medicine: 3, business: 1 }),
      W("details", "Собирать вещи по схеме", "Сызба бойынша заттарды құрастыру", { engineering: 3, design: 2, it: 1 }),
      W("logic", "Находить ошибки в логике решения", "Шешімдегі логикалық қателерді табу", { it: 3, engineering: 2, finance: 1 }),
      W("negotiation", "Договариваться и распределять задачи", "Келіссөз жүргізіп, міндеттерді бөлу", { business: 3, design: 1 }),
    ],
  },
  {
    id: "values",
    added: true,
    title: { ru: "Что для тебя главное в будущей работе?", kz: "Болашақ жұмысыңда сен үшін ең маңыздысы не?" },
    max: 2,
    weight: 2,
    options: [
      W("health", "Помогать людям сохранять здоровье", "Адамдарға денсаулығын сақтауға көмектесу", { medicine: 3 }),
      W("build", "Создавать то, что можно потрогать и проверить", "Қолмен ұстап, тексеруге болатын нәрсе жасау", { engineering: 3, design: 1 }),
      W("freedom", "Запустить своё дело и самому принимать решения", "Өз ісімді ашып, шешімді өзім қабылдау", { business: 3, finance: 1 }),
      W("clarity", "Точные расчёты и понятный результат", "Нақты есеп пен түсінікті нәтиже", { finance: 3, engineering: 1 }),
      W("beauty", "Делать мир удобнее и красивее", "Әлемді ыңғайлы әрі әдемі ету", { design: 3, business: 1 }),
      W("tech", "Новые технологии и сложные задачи", "Жаңа технологиялар мен күрделі есептер", { it: 3, engineering: 1 }),
    ],
  },
  {
    id: "environment",
    added: true,
    title: { ru: "Где тебе было бы комфортнее работать?", kz: "Қай жерде жұмыс істеу саған ыңғайлырақ?" },
    max: 1,
    weight: 2,
    options: [
      W("clinic", "В клинике или лаборатории", "Емханада немесе зертханада", { medicine: 3 }),
      W("plant", "На заводе, шахте или стройплощадке", "Зауытта, шахтада немесе құрылыс алаңында", { engineering: 3 }),
      W("computer", "За компьютером в команде разработчиков", "Әзірлеушілер командасында компьютер алдында", { it: 3, design: 1 }),
      W("studio", "В творческой студии или мастерской", "Шығармашылық студияда немесе шеберханада", { design: 3 }),
      W("meetings", "На встречах и переговорах с людьми", "Адамдармен кездесулер мен келіссөздерде", { business: 3, finance: 1 }),
      W("office", "В офисе с данными и отчётами", "Деректер мен есептер бар кеңседе", { finance: 3, business: 1 }),
    ],
  },
  {
    id: "hours",
    title: {
      ru: "Сколько часов в неделю ты можешь уделить занятиям?",
      kz: "Аптасына қосымша оқуға қанша уақыт бөле аласың?",
    },
    max: 1,
    weight: 0,
    options: [
      W("1", "До 1 часа", "1 сағатқа дейін"),
      W("3", "До 3 часов", "3 сағатқа дейін"),
      W("5", "До 5 часов", "5 сағатқа дейін"),
      W("10", "До 10 часов", "10 сағатқа дейін"),
    ],
  },
  {
    id: "budget",
    title: {
      ru: "Какой бюджет тебе подходит на одну программу?",
      kz: "Бір бағдарламаға қанша қаражат бөле аласың?",
    },
    max: 1,
    weight: 0,
    options: [
      W("0", "Только бесплатно", "Тек тегін"),
      W("5000", "До 5 000 ₸", "5 000 ₸ дейін"),
      W("10000", "До 10 000 ₸", "10 000 ₸ дейін"),
      W("20000", "До 20 000 ₸", "20 000 ₸ дейін"),
      W("custom", "Своя сумма", "Өз сомам"),
      W("unknown", "Пока не знаю", "Әзірге білмеймін"),
    ],
  },
  {
    id: "format",
    title: { ru: "Как тебе удобнее учиться?", kz: "Саған қай форматта оқу ыңғайлы?" },
    max: 1,
    weight: 0,
    options: [
      W("online", "Онлайн из дома", "Үйден онлайн"),
      W("offline", "Очно в Караганде", "Қарағандыда офлайн"),
      W("any", "Подойдут оба формата", "Екі формат та қолайлы"),
    ],
  },
];

/** Selected options of a question (bounded by its max). */
export function selectedOptions(question, answers) {
  const ids = answers[question.id];
  return Array.isArray(ids) ? question.options.filter((o) => ids.includes(o.id)).slice(0, question.max) : [];
}

const scored = questions.filter((q) => q.weight > 0);
/** Maximum score when every scored question is answered. */
export const MAX_SCORE = scored.reduce((sum, q) => sum + 3 * q.weight, 0);
/** Questions that existed before the final release (a test is "finished" when they are answered). */
export const CORE_QUESTIONS = questions.filter((q) => !q.added);
/** Custom budget limits, ₸. */
export const CUSTOM_BUDGET_MAX = 1000000;

/** Maximum score over the scored questions the user actually answered. */
export function maxScore(answers) {
  return scored.filter((q) => selectedOptions(q, answers).length).reduce((sum, q) => sum + 3 * q.weight, 0);
}

/** Per-question breakdown for one career (best option of each question counts). */
export function breakdown(answers, career) {
  return scored.map((q) => {
    const [best] = selectedOptions(q, answers)
      .map((o) => ({ option: o, points: o.points?.[career] ?? 0 }))
      .sort((a, b) => b.points - a.points);
    return {
      question: q.id,
      answered: selectedOptions(q, answers).length > 0,
      label: best?.option.label,
      weight: q.weight,
      points: best?.points ?? 0,
      total: (best?.points ?? 0) * q.weight,
    };
  });
}

/**
 * Career ranking: for each scored question the best answer gives 0–3 points, times the question weight.
 * The sum is divided by the maximum over the questions the user answered, so a test taken before new
 * questions were added is not penalised for them.
 */
export function rankCareers(answers) {
  const max = maxScore(answers) || MAX_SCORE;
  return careers
    .map(({ id }) => {
      const rows = breakdown(answers, id);
      const total = rows.reduce((s, r) => s + r.total, 0);
      const preference = rows.find((r) => r.question === "profession")?.points ?? 0;
      return { id, total, preference };
    })
    .sort((a, b) => b.total - a.total || b.preference - a.preference)
    .map(({ id, total }) => ({ id, score: Math.round((100 * total) / max), total, max }));
}

/**
 * Practical preferences from the test: grade, hours, budget, format.
 * Budget: "unknown" leaves it out (the recommender then ignores price); "custom" uses the typed amount.
 */
export function preferencesFrom(answers, customBudget = null) {
  const prefs = {};
  for (const q of questions) {
    const id = selectedOptions(q, answers)[0]?.id;
    if (id === undefined) continue;
    if (q.id === "format" && ["online", "offline", "any"].includes(id)) prefs.format = id;
    if (q.id === "budget") {
      if (id === "custom") {
        if (Number.isFinite(customBudget) && customBudget >= 0) prefs.budget = customBudget;
      } else if (id !== "unknown") prefs.budget = Number(id);
    }
    if (["hours", "grade"].includes(q.id)) prefs[q.id] = Number(id);
  }
  return prefs;
}

/** Scored questions the user has not answered yet (e.g. added after their test). */
export const unansweredScored = (answers) => scored.filter((q) => !selectedOptions(q, answers).length);

/**
 * Interest profile per career from the "interest-like" questions only
 * (interests, activities, skills). Returns 0..1 per career, or null if the user gave no such answers.
 */
export function interestProfile(answers) {
  const ids = ["interests", "activities", "skills", "situation", "values"];
  const qs = questions.filter((q) => ids.includes(q.id));
  const chosen = qs.flatMap((q) => selectedOptions(q, answers));
  if (!chosen.length) return null;
  const sums = Object.fromEntries(careers.map((c) => [c.id, 0]));
  for (const o of chosen) for (const [c, p] of Object.entries(o.points || {})) sums[c] += p;
  const max = Math.max(...Object.values(sums), 1);
  return Object.fromEntries(Object.entries(sums).map(([c, v]) => [c, v / max]));
}

/** Labels of the interest answers that point to a given career (for explanations). */
export function interestLabels(answers, career, lang) {
  return questions
    .filter((q) => ["interests", "activities", "skills", "situation", "values"].includes(q.id))
    .flatMap((q) => selectedOptions(q, answers))
    .filter((o) => (o.points?.[career] ?? 0) >= 2)
    .map((o) => o.label[lang]);
}
