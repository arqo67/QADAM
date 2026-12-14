// Personal career route: Today → 7 days → 30 days.
// Built from the direction, the test preferences, the simulator and real catalog items.
// Some steps are completed automatically from what the app can see (simulator solved,
// opportunity saved, appeal marked as sent); the others are marked by the user.
import { careerById } from "./careers.js";
import { challenges } from "./challenges.js";
import { careerTasks } from "./roadmapTexts.js";
import { opportunities } from "./opportunities.js";
import { statusRank } from "../lib/status.js";
import { todayISO, daysBetween } from "../lib/time.js";

const t = (ru, kz) => ({ ru, kz });

export const PERIODS = ["today", "week", "month"];

function hoursHint(hours) {
  if (hours && hours <= 1) return t("Начни с двух коротких занятий по 20 минут в неделю.", "Аптасына 20 минуттық екі қысқа сабақтан баста.");
  if (hours && hours >= 5)
    return t("Оставь одно занятие в неделю на проверку и доработку проекта.", "Аптасына бір сабақты жобаңа түзету енгізуге және оны тексеруге арна.");
  return t(
    "Выдели по полчаса в два разных дня. Сначала сделай набросок, затем доработай его.",
    "Екі бөлек күнге жарты сағаттан жоспарла. Алғашқы күні нобайын жасап, екінші күні жетілдір.",
  );
}

function formatHint(format) {
  if (format === "online") return t("Покажи работу учителю на видеовстрече.", "Жұмысыңды мұғалімге бейнебайланыс арқылы көрсет.");
  if (format === "offline") return t("После урока покажи работу учителю и попроси один совет.", "Сабақтан соң жұмысыңды мұғалімге көрсетіп, бір кеңес сұра.");
  return t("Сохрани первую версию работы для сравнения.", "Кейін салыстыру үшін жұмысыңның алғашқы нұсқасын сақта.");
}

const careerOpps = (career) => opportunities.filter((o) => o.careers.includes(career)).map((o) => o.id);
const reached = (actions, ids, status) => ids.filter((id) => actions[id]?.status && statusRank(actions[id].status) >= statusRank(status));

/**
 * @param career  direction id
 * @param prefs   test preferences { grade, hours, budget, format }
 * @param ctx     { state, pick } — pick: best recommended opportunity for this career (or undefined)
 */
export function buildRoadmap(career, prefs = {}, { state = { actions: {}, challenges: {} }, pick } = {}) {
  const c = careerById[career];
  const w = careerTasks[career];
  const ch = challenges[career];
  const ids = careerOpps(career);
  const saved = reached(state.actions, ids, "saved");
  const sent = reached(state.actions, ids, "sent");
  const replied = reached(state.actions, ids, "replied");
  const agreed = reached(state.actions, ids, "agreed");

  // Gentle follow-up when an appeal was sent but no reply was recorded for 5+ days.
  let waiting = null;
  for (const id of sent) {
    if (replied.includes(id)) continue;
    const ev = [...(state.actions[id]?.history ?? [])].reverse().find((h) => h.status === "sent");
    if (ev && daysBetween(ev.at.slice(0, 10), todayISO()) >= 5) waiting = id;
  }

  const oppLink = pick ? `/opportunities/${pick.id}?career=${career}` : `/opportunities?career=${career}`;

  return [
    {
      id: "t-sim",
      period: "today",
      title: t(`Реши задачу «${ch.title.ru}»`, `«${ch.title.kz}» тапсырмасын орында`),
      detail: ch.situation,
      result: t("Ты поймёшь, нравится ли тебе типичная задача специалиста.", "Маманның әдеттегі тапсырмасы саған ұнай ма, соны түсінесің."),
      time: t("10 минут", "10 минут"),
      action: { to: "/professions/" + career, label: state.challenges[career] ? t("Пройти ещё раз", "Қайта орындау") : t("Открыть симулятор", "Симуляторды ашу") },
      auto: Boolean(state.challenges[career]),
    },
    {
      id: "t-card",
      period: "today",
      title: t(`Узнай, чем занимается ${c.profession.ru.toLowerCase()}`, `${c.profession.kz} немен айналысатынын біл`),
      detail: t("Прочитай обязанности, навыки и школьные предметы направления.", "Бағыттың міндеттерін, дағдыларын және мектеп пәндерін оқы."),
      result: t("Список из 3 навыков, которые тебе стоит развивать.", "Дамыту керек 3 дағдының тізімі."),
      time: t("10 минут", "10 минут"),
      action: { to: "/professions/" + career, label: t("Открыть профессию", "Мамандықты ашу") },
    },
    {
      id: "d1",
      period: "week",
      title: t("Выбери возможность в Караганде и сохрани её", "Қарағандыдан мүмкіндік таңдап, оны сақта"),
      detail: pick
        ? t(`Подходящий вариант: «${pick.title.ru}». Посмотри условия и сохрани карточку.`, `Сай нұсқа: «${pick.title.kz}». Шарттарын қарап, карточканы сақта.`)
        : t("Открой каталог по своему направлению и сохрани один вариант.", "Бағытың бойынша каталогты ашып, бір нұсқаны сақта."),
      result: t("Сохранённая карточка в «Мой путь».", "«Менің жолым» бөлімінде сақталған карточка."),
      time: t("15 минут", "15 минут"),
      action: { to: oppLink, label: t("Открыть возможность", "Мүмкіндікті ашу") },
      auto: saved.length > 0,
    },
    {
      id: "d2",
      period: "week",
      title: w.week,
      detail: c.nextStep,
      hint: hoursHint(prefs.hours),
      result: t("Готовое мини-задание, которое можно показать учителю.", "Мұғалімге көрсетуге болатын дайын шағын тапсырма."),
      time: t("1–2 часа", "1–2 сағат"),
    },
    {
      id: "d3",
      period: "week",
      title: t("Сравни своё направление с соседним", "Бағытыңды көрші бағытпен салыстыр"),
      detail: t("Сравни обязанности, предметы и результаты симулятора двух профессий.", "Екі мамандықтың міндеттерін, пәндерін және симулятор нәтижелерін салыстыр."),
      result: t("Ты знаешь, чем направления отличаются и какое ближе.", "Бағыттардың айырмашылығын және қайсысы жақын екенін білесің."),
      time: t("15 минут", "15 минут"),
      action: { to: "/compare?a=" + career, label: t("Сравнить профессии", "Мамандықтарды салыстыру") },
    },
    {
      id: "d4",
      period: "week",
      title: t("Посмотри, где учиться в Караганде", "Қарағандыда қайда оқуға болатынын қара"),
      detail: t("Открой путь от школы до первой работы и выпиши 2 программы, которые хочешь уточнить.", "Мектептен алғашқы жұмысқа дейінгі жолды ашып, нақтылағың келетін 2 бағдарламаны жаз."),
      result: t("Список вопросов для приёмной комиссии.", "Қабылдау комиссиясына арналған сұрақтар тізімі."),
      time: t("20 минут", "20 минут"),
      action: { to: "/future/" + career, label: t("Моё будущее в Караганде", "Қарағандыдағы болашағым") },
    },
    {
      id: "d5",
      period: "week",
      title: t("Подготовь и отправь обращение в организацию", "Ұйымға хабарлама дайындап, жібер"),
      detail: t(
        "Выбери цель обращения, проверь текст и отправь его сам через WhatsApp, почту или позвони. После отправки отметь это в карточке.",
        "Хабарласу мақсатын таңда, мәтінді тексеріп, оны WhatsApp, пошта арқылы өзің жібер немесе қоңырау шал. Жібергеннен кейін карточкада белгіле.",
      ),
      hint: prefs.budget === 0 ? t("Уточни, есть ли бесплатные варианты.", "Тегін нұсқалар бар-жоғын біл.") : t("Перед записью уточни стоимость и расписание.", "Жазылар алдында құны мен кестесін нақтыла."),
      result: t("Статус «Обращение отправлено» в «Мой путь».", "«Менің жолым» бөлімінде «Хабарлама жіберілді» мәртебесі."),
      time: t("15 минут", "15 минут"),
      action: { to: oppLink, label: t("Написать обращение", "Хабарлама жазу") },
      auto: sent.length > 0,
    },
    {
      id: "d6",
      period: "week",
      title: t("Запиши, что узнал(а) за неделю", "Апта бойы не білгеніңді жаз"),
      detail: t(
        "Что понравилось в задаче? Что было сложно? Ответила ли организация? Запиши заметку в «Мои действия».",
        "Тапсырманың қай жері ұнады? Не қиын болды? Ұйым жауап берді ме? «Менің әрекеттерім» бөліміне жазба қалдыр.",
      ),
      result: t("Короткий вывод: продолжать направление или попробовать другое.", "Қысқа қорытынды: бағытты жалғастыру ма, әлде басқасын байқау ма."),
      time: t("10 минут", "10 минут"),
      action: { to: "/progress#actions", label: t("Открыть «Мои действия»", "«Менің әрекеттерім» ашу") },
    },
    {
      id: "m-project",
      period: "month",
      title: w.month,
      detail: w.project,
      hint: formatHint(prefs.format),
      result: t("Первый проект для портфолио.", "Портфолиоға арналған алғашқы жоба."),
      time: t("3–5 часов за месяц", "Айына 3–5 сағат"),
    },
    {
      id: "m-join",
      period: "month",
      title: t("Прими участие в возможности", "Мүмкіндікке қатыс"),
      detail: t(
        "Когда организация ответит, договорись о дате и отметь «Участие согласовано», а после — «Возможность пройдена».",
        "Ұйым жауап бергенде, күнін келісіп, «Қатысу келісілді», кейін «Мүмкіндік өтті» деп белгіле.",
      ),
      hint: waiting
        ? t(
            "Ответа нет уже 5+ дней. Это нормально: можно позвонить по официальному телефону или написать во вторую организацию. Отмечать шаг выполненным не нужно.",
            "5+ күн бойы жауап жоқ. Бұл қалыпты жағдай: ресми телефонға қоңырау шалуға немесе екінші ұйымға жазуға болады. Қадамды орындалды деп белгілеудің қажеті жоқ.",
          )
        : null,
      result: t("Личный опыт в выбранной сфере.", "Таңдаған саладағы жеке тәжірибе."),
      time: t("Зависит от организации", "Ұйымға байланысты"),
      action: { to: waiting ? "/opportunities/" + waiting : "/progress#actions", label: t("Мои действия", "Менің әрекеттерім") },
      auto: agreed.length > 0,
    },
    {
      id: "m-second",
      period: "month",
      title: t("Свяжись со второй организацией", "Екінші ұйыммен байланыс"),
      detail: t("Сравни ответы двух организаций: так проще выбрать программу.", "Екі ұйымның жауабын салыстыр: осылай бағдарламаны таңдау оңайырақ."),
      result: t("Два варианта на выбор.", "Таңдауға екі нұсқа."),
      time: t("20 минут", "20 минут"),
      action: { to: "/opportunities?career=" + career, label: t("Все возможности направления", "Бағыттың барлық мүмкіндіктері") },
      auto: sent.length > 1,
    },
    {
      id: "m-review",
      period: "month",
      title: w.future,
      detail: w.growth,
      result: t("Обратная связь от учителя и план на следующий месяц.", "Мұғалімнен кері байланыс және келесі айдың жоспары."),
      time: t("1 час", "1 сағат"),
    },
  ];
}

export function roadmapProgress(tasks, doneIds = []) {
  const done = tasks.filter((x) => x.auto || doneIds.includes(x.id));
  return { done: done.length, total: tasks.length, percent: Math.round((100 * done.length) / tasks.length), next: tasks.find((x) => !(x.auto || doneIds.includes(x.id))) };
}
