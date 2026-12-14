// The user's next step along the main path:
// test → results → simulator → route → opportunities → contact → result → next step.
import { opportunityById } from "../data/opportunities.js";
import { statusRank } from "./status.js";
import { isActual } from "./catalog.js";

const L = {
  ru: {
    test: ["Пройди тест", "12 вопросов — около 5 минут.", "Начать тест"],
    resume: ["Продолжи тест", "Ответы сохранены — можно продолжить с того же вопроса.", "Продолжить тест"],
    sim: ["Попробуй профессию", "Реши рабочую ситуацию в симуляторе по своему направлению.", "Попробовать профессию"],
    route: ["Открой свой маршрут", "План на сегодня, 7 и 30 дней по твоему направлению.", "Открыть маршрут"],
    find: ["Найди возможности рядом", "Программы и консультации организаций Караганды.", "Найти возможности рядом"],
    contact: ["Свяжись с организацией", "Подготовь обращение — отправишь его сам(а).", "Связаться с организацией"],
    report: ["Отметь результат обращения", "Ты открывал(а) контакт. Получилось отправить?", "Отметить результат"],
    next: ["Перейди к следующему шагу", "Обращение отправлено — продолжай маршрут.", "Перейти к следующему шагу"],
    badge: "Продолжить мой путь",
  },
  kz: {
    test: ["Тесттен өт", "12 сұрақ — шамамен 5 минут.", "Тестті бастау"],
    resume: ["Тестті жалғастыр", "Жауаптар сақталған — сол сұрақтан жалғастыруға болады.", "Тестті жалғастыру"],
    sim: ["Мамандықты байқап көр", "Бағытың бойынша симуляторда жұмыс жағдаятын шеш.", "Мамандықты байқап көру"],
    route: ["Жоспарыңды аш", "Бағытың бойынша бүгінге, 7 және 30 күнге жоспар.", "Жоспарды ашу"],
    find: ["Жақын маңдағы мүмкіндіктерді тап", "Қарағанды ұйымдарының бағдарламалары мен кеңестері.", "Мүмкіндіктерді табу"],
    contact: ["Ұйыммен байланыс", "Хабарлама дайында — оны өзің жібересің.", "Ұйыммен байланысу"],
    report: ["Хабарламаның нәтижесін белгіле", "Сен байланысты ашқансың. Жіберу мүмкін болды ма?", "Нәтижені белгілеу"],
    next: ["Келесі қадамға өт", "Хабарлама жіберілді — жоспарды жалғастыр.", "Келесі қадамға өту"],
    badge: "Жолымды жалғастыру",
  },
};

/** { key, title, text, label, to, badge } for the current state. */
export function nextStep(state, current, lang) {
  const t = L[lang] ?? L.ru;
  const make = (key, to) => ({ key, title: t[key][0], text: t[key][1], label: t[key][2], to, badge: t.badge });
  if (!state.finished) return make(Object.keys(state.answers).length ? "resume" : "test", "/assessment");
  if (!state.challenges[current]) return make("sim", "/professions/" + current);
  const entries = Object.entries(state.actions).filter(([id]) => opportunityById[id]);
  const at = (s) => entries.filter(([, a]) => a.status && statusRank(a.status) >= statusRank(s));
  if (at("sent").length) return make("next", "/roadmap");
  const opened = entries.find(([, a]) => a.status === "opened");
  if (opened) return make("report", "/opportunities/" + opened[0]);
  if (!(state.tasks[current] ?? []).length && !entries.length) return make("route", "/roadmap");
  const saved = entries.find(([id, a]) => ["saved", "drafted", "failed"].includes(a.status) && isActual(opportunityById[id]));
  if (saved) return make("contact", "/opportunities/" + saved[0]);
  return make("find", "/opportunities?career=" + current);
}
